"""Reduce export records to statistics before rendering."""
from collections import Counter
from datetime import date as calendar_date, datetime, timedelta
import json
from pathlib import Path
import re

from .places import location, map_summary
from .media import export_file, portrait
from .music import clean, metadata, mix


SOURCES = {
    "liked_posts": "likes", "saved_posts": "saves", "story_likes": "hearts",
    "stories": "stories", "posts": "posts", "post_comments": "comments",
    "reels_comments": "comments",
}


def records(data):
    if isinstance(data, list):
        return data
    if not isinstance(data, dict):
        return []
    if "creation_timestamp" in data or "timestamp" in data:
        return [data]
    return next((v for v in data.values() if isinstance(v, list)), [])


def timestamp(row):
    mapped = row.get("string_map_data", {}).values()
    raw = row.get("timestamp") or row.get("creation_timestamp") or next(
        (v["timestamp"] for v in [*mapped, *row.get("string_list_data", [])]
         if isinstance(v, dict) and v.get("timestamp")), None)
    try:
        value = int(raw)
        return value // 1000 if value > 100_000_000_000 else value
    except (ValueError, TypeError):
        return None


def longest_span(days):
    run = best = 0
    for day in sorted(days):
        run = run + 1 if day - timedelta(days=1) in days else 1
        if run > best:
            best, end = run, day
    if not best:
        return None
    return [best, (end - timedelta(days=best - 1)).isoformat(), end.isoformat()]


def longest(days):
    span = longest_span(days)
    return span[0] if span else 0


def emoji_counts(text):
    try:
        text = text.encode("latin1").decode("utf8")
    except UnicodeError:
        pass
    return Counter(re.findall(
        r"[\U0001F300-\U0001F3FA\U0001F400-\U0001FAFF\u2600-\u27BF]", text))


def profile_handles(data):
    """Read only the account handle, never a display name or a DM participant."""
    if not isinstance(data, dict):
        return
    rows = data.get("profile_user", [data])
    for row in rows if isinstance(rows, list) else []:
        if not isinstance(row, dict):
            continue
        fields = row.get("string_map_data")
        field = fields.get("Username") if isinstance(fields, dict) else None
        values = [field.get("value")] if isinstance(field, dict) else []
        labels = row.get("label_values")
        if isinstance(labels, list):
            values.extend(v.get("value") for v in labels
                          if isinstance(v, dict) and v.get("label") == "Username")
        for value in values:
            if isinstance(value, str) and re.fullmatch(r"@?[A-Za-z0-9_.]{1,30}", value.strip()):
                yield value.strip().removeprefix("@").lower()


def analyze(folder, *, names=False, profile_photo=True, username=True,
            story_audio=False, auto_install=False):
    people, candidates, titles_by_thread = {}, [], {}
    handles = set()
    photos = []
    locations, post_metadata, located_posts = [], [], set()
    genres, songs = Counter(), Counter()
    events = {key: [] for key in SOURCES.values()}
    participants, chats = Counter(), {}
    for path in sorted(Path(folder).rglob("*.json")):
        name = re.sub(r"_\d+$", "", path.stem)
        if username and name in ("personal_information", "instagram_profile_information"):
            try:
                handles.update(profile_handles(json.loads(path.read_bytes())))
            except (ValueError, OSError):
                pass
            continue
        if profile_photo and name == "profile_photos":
            try:
                entries = records(json.loads(path.read_bytes()))
            except (ValueError, OSError):
                continue
            for row in entries:
                if isinstance(row, dict) and isinstance(row.get("uri"), str):
                    photos.append((timestamp(row) or 0, path, row["uri"]))
            continue
        if name not in SOURCES and name != "message":
            continue
        data = json.loads(path.read_bytes())
        if name == "message":
            if not isinstance(data, dict):
                continue
            if path.parent not in chats:
                titles_by_thread[path.parent] = data.get("title") or "Group chat"
                people[path.parent] = {p["name"] for p in data.get("participants", [])
                                       if isinstance(p, dict) and p.get("name")}
                participants.update(people[path.parent])
            chats.setdefault(path.parent, []).extend(data.get("messages", []))
            continue
        for row in records(data):
            if not isinstance(row, dict):
                continue
            if stamp := timestamp(row):
                point = location(row) if name in ("stories", "posts") else None
                # Carousel metadata can be in a second file, one second apart.
                if name == "posts" and not row.get("media"):
                    if point:
                        post_metadata.append((stamp, point))
                    continue
                events[SOURCES[name]].append(datetime.fromtimestamp(stamp))
                if point:
                    locations.append((stamp, point))
                    if name == "posts":
                        located_posts.add(stamp)
                if name == "stories":
                    tags, titles = metadata(row)
                    genres.update(tags)
                    songs.update(titles)
                    if story_audio and (tags or titles) and isinstance(row.get("uri"), str):
                        video = export_file(folder, path, row["uri"], (".mp4", ".mov"))
                        if video:
                            candidates.append((video, stamp, set(tags + titles)))

    stats = {key: len(values) for key, values in events.items()}
    if len(handles) == 1:
        stats["username"] = handles.pop()
    if photo := portrait(folder, photos):
        stats["portrait"] = photo
    stats.update(genres=genres.most_common(5), songs=songs.most_common(5))
    metadata_only = not events['posts']
    for stamp, point in post_metadata:
        if located_posts.isdisjoint((stamp-1, stamp, stamp+1)):
            locations.append((stamp, point))
            located_posts.add(stamp)
            if metadata_only:
                events["posts"].append(datetime.fromtimestamp(stamp))
                stats["posts"] += 1
    if places := map_summary(locations):
        stats["places"] = places
    if candidates:
        stats.update(mix(candidates, auto_install=auto_install))
    # Only attribute outgoing messages to a unique recurring participant.
    top = participants.most_common(2)
    owner = top[0][0] if top and top[0][1] > max(1, top[1][1] if len(top)>1 else 0) else None
    outgoing, all_messages, sizes = [], [], []
    emojis = Counter()
    shares = voice = laughs = longest_laugh = 0
    sent_to, shared_to, combined = Counter(), Counter(), Counter()
    for thread, messages in chats.items():
        other = people[thread] - {owner}
        direct = owner in people[thread] and len(other) == 1
        messages = [m for m in messages if isinstance(m, dict) and m.get("timestamp_ms")]
        sizes.append(len(messages))
        if messages:
            combined[thread] = len(messages)
        for msg in messages:
            dt = datetime.fromtimestamp(msg["timestamp_ms"] / 1000)
            all_messages.append(dt)
            if not owner or msg.get("sender_name") != owner:
                continue
            outgoing.append(dt)
            shared = isinstance(msg.get("share"), dict)
            shares += shared
            if direct:
                sent_to[thread] += 1
                if shared:
                    shared_to[thread] += 1
            voice += len(msg.get("audio_files", []))
            if "share" not in msg:
                emojis.update(emoji_counts(msg.get("content") or ""))
                runs = re.findall(r"(?:[jh]a){2,}", msg.get("content") or "", re.I)
                if runs:
                    laughs += 1
                    longest_laugh = max(longest_laugh, max(map(len, runs)))

    def display(key, i):
        if not names or not owner:
            return f"Chat {i}"
        others = people[key] - {owner}
        if owner in people[key] and len(others) == 1:
            return clean(next(iter(others)))
        return clean(str(titles_by_thread[key])) + " (group)"

    def ranking(counts):
        return [[display(key, i), count]
                for i, (key, count) in enumerate(counts.most_common(5), 1)]

    stats["combined"] = ranking(combined)
    stats["posting"] = longest_span({dt.date() for key in ("stories", "posts") for dt in events[key]})
    stats.update(sentTo=ranking(sent_to), sharedTo=ranking(shared_to), named=names)
    stats.update(emojis=emojis.most_common(3), messages=len(all_messages), sent=len(outgoing), threads=len(chats),
                 shares=shares, voice=voice, laughs=laughs, laughLength=longest_laugh,
                 topChats=sorted(sizes, reverse=True)[:5])
    activity = [dt for values in events.values() for dt in values] + outgoing
    timeline = activity + all_messages
    if not timeline:
        raise ValueError("No supported dated records. Check the extracted JSON folder.")
    days = Counter(dt.date() for dt in activity)
    first_date, last_date = min(timeline).date(), max(timeline).date()
    stats["year"] = last_date.year
    stats["wideRange"] = first_date < calendar_date(last_date.year - 1, 10, 1)
    stats.update(start=min(timeline).date().isoformat(), end=max(timeline).date().isoformat(),
                 days=len(days), streak=longest(days), actions=len(activity),
                 hours=[0]*24, night=0)
    first = min(days, default=None)
    stats["calendar"] = [days.get(first + timedelta(days=i), 0)
                         for i in range((max(days) - min(days)).days + 1)] if days else []
    for dt in activity:
        stats["hours"][dt.hour] += 1
        stats["night"] += dt.hour < 5
    for key, values in (("peak", activity), ("storyPeak", events["stories"]),
                        ("chatPeak", all_messages)):
        if values:
            date, count = Counter(dt.date() for dt in values).most_common(1)[0]
            stats[key] = [date.isoformat(), count]
    return stats
