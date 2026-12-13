"""Reduce export records to anonymous statistics before rendering."""
from collections import Counter
from datetime import datetime, timedelta
import json
from pathlib import Path
import re


SOURCES = {
    "liked_posts": "likes", "saved_posts": "saves", "story_likes": "hearts",
    "stories": "stories", "posts": "posts", "post_comments": "comments",
    "reels_comments": "comments", "videos_watched": "videos", "ads_viewed": "ads",
}


def records(data):
    if isinstance(data, list):
        return data
    if "creation_timestamp" in data or "timestamp" in data:
        return [data]
    return next((v for v in data.values() if isinstance(v, list)), [])


def timestamp(row):
    mapped = row.get("string_map_data", {}).values()
    return row.get("timestamp") or row.get("creation_timestamp") or next(
        (v["timestamp"] for v in [*mapped, *row.get("string_list_data", [])]
         if v.get("timestamp")), None)


def longest(days):
    run = best = 0
    for day in sorted(days):
        run = run + 1 if day - timedelta(days=1) in days else 1
        best = max(best, run)
    return best


def emoji_counts(text):
    try:
        text = text.encode("latin1").decode("utf8")
    except UnicodeError:
        pass
    return Counter(re.findall(
        r"[\U0001F300-\U0001F3FA\U0001F400-\U0001FAFF\u2600-\u27BF]", text))


def analyze(folder):
    events = {key: [] for key in SOURCES.values()}
    participants, chats = Counter(), {}
    for path in sorted(Path(folder).rglob("*.json")):
        name = re.sub(r"_\d+$", "", path.stem)
        if name not in SOURCES and name != "message":
            continue
        data = json.loads(path.read_bytes())
        if name == "message":
            if path.parent not in chats:
                participants.update({p["name"] for p in data.get("participants", [])})
            chats.setdefault(path.parent, []).extend(data.get("messages", []))
            continue
        for row in records(data):
            # Some exports also include a separate metadata record for a carousel.
            if name == "posts" and not row.get("media"):
                continue
            if stamp := timestamp(row):
                events[SOURCES[name]].append(datetime.fromtimestamp(stamp))

    stats = {key: len(values) for key, values in events.items()}
    for key in ("ads", "videos"):
        dates = events.pop(key)
        if dates:
            stats[key + "Range"] = [min(dates).date().isoformat(), max(dates).date().isoformat()]

    # Only attribute outgoing messages to a unique recurring participant.
    top = participants.most_common(2)
    owner = top[0][0] if top and top[0][1] > max(1, top[1][1] if len(top)>1 else 0) else None
    outgoing, all_messages, sizes = [], [], []
    emojis = Counter()
    shares = voice = laughs = longest_laugh = 0
    for messages in chats.values():
        sizes.append(len(messages))
        for msg in messages:
            dt = datetime.fromtimestamp(msg["timestamp_ms"] / 1000)
            all_messages.append(dt)
            if not owner or msg.get("sender_name") != owner:
                continue
            outgoing.append(dt)
            shares += "share" in msg
            voice += len(msg.get("audio_files", []))
            if "share" not in msg:
                emojis.update(emoji_counts(msg.get("content") or ""))
                runs = re.findall(r"(?:[jh]a){2,}", msg.get("content") or "", re.I)
                if runs:
                    laughs += 1
                    longest_laugh = max(longest_laugh, max(map(len, runs)))
    stats.update(emojis=emojis.most_common(3), messages=len(all_messages), sent=len(outgoing), threads=len(chats),
                 shares=shares, voice=voice, laughs=laughs, laughLength=longest_laugh,
                 topChats=sorted(sizes, reverse=True)[:5])
    activity = [dt for values in events.values() for dt in values] + outgoing
    timeline = activity + all_messages
    if not timeline:
        if stats.get("videosRange") or stats.get("adsRange"):
            timeline = [datetime.fromisoformat(d) for key in ("videosRange", "adsRange")
                        for d in stats.get(key, [])]
        else:
            raise ValueError("No supported dated records. Check the extracted JSON folder.")
    days = Counter(dt.date() for dt in activity)
    stats.update(start=min(timeline).date().isoformat(), end=max(timeline).date().isoformat(),
                 days=len(days), streak=longest(days), actions=len(activity),
                 hours=[0]*24, night=0)
    for dt in activity:
        stats["hours"][dt.hour] += 1
        stats["night"] += dt.hour < 5
    for key, values in (("peak", activity), ("storyPeak", events["stories"]),
                        ("chatPeak", all_messages)):
        if values:
            date, count = Counter(dt.date() for dt in values).most_common(1)[0]
            stats[key] = [date.isoformat(), count]
    return stats
