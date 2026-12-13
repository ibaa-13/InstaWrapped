"""Optional local mix of repeated musical story clips. No online recognition."""
from collections import Counter
from datetime import datetime
import base64
from pathlib import Path
import random
import subprocess

from .audio_tools import resolve_audio


def clean(text):
    try:
        return text.encode("latin1").decode("utf8")
    except UnicodeError:
        return text


def metadata(row):
    """Read explicit music fields only. A story title is usually a caption."""
    genres, titles = set(), set()

    def visit(item, musical=False):
        if isinstance(item, list):
            for child in item:
                visit(child, musical)
        if not isinstance(item, dict):
            return
        for key, value in item.items():
            key = key.lower()
            if isinstance(value, str) and value.strip():
                if key in ("music_genre", "music_genres") or (musical and key == "genre"):
                    genres.update(clean(g.strip()) for g in value.split(",") if g.strip())
                if key in ("track_title", "song_title", "music_title", "song_name", "track_name") or (
                        musical and key == "title"):
                    titles.add(clean(value.strip())[:120])
            visit(value, musical or key in ("song", "music", "track", "music_info",
                                             "music_metadata", "music_asset_info", "music_sticker"))
    visit(row)
    return sorted(genres), sorted(titles)


def decode(ffmpeg, path, rate, seconds):
    try:
        result = subprocess.run([
            ffmpeg, "-v", "error", "-nostdin", "-protocol_whitelist", "file",
            "-f", "mov", "-i", str(path), "-t", str(seconds), "-vn", "-ac", "1",
            "-ar", str(rate), "-f", "s16le", "-"
        ], capture_output=True, timeout=20)
        return result.stdout if not result.returncode else b""
    except (OSError, subprocess.TimeoutExpired):
        return b""


def signature(np, samples):
    frames = np.lib.stride_tricks.sliding_window_view(samples, 1024)[::400]
    fft = abs(np.fft.rfft(frames * np.hanning(1024)))[:, 10:410]
    bands = np.log1p(fft.reshape(len(frames), 80, 5).mean(2))
    bands -= bands.mean(0)
    bands -= bands.mean(1, keepdims=True)
    return (bands / (np.linalg.norm(bands, axis=1, keepdims=True) + .001)).astype("f")


def similar(np, a, b):
    # Find a common time offset, then check the entire overlap.
    r, c = np.where(a[::4] @ b.T > .62)
    for offset, votes in Counter(c - r * 4).most_common(1):
        if votes < 15:
            return False
        x, y = a[max(0, -offset):], b[max(0, offset):]
        n = min(len(x), len(y))
        return n >= 100 and (x[:n] * y[:n]).sum(1).mean() > .72
    return False


def story_video(root, source, uri):
    """Try paths relative to the export root, including nested ZIP directories."""
    root = Path(root).resolve()
    relative = Path(uri)
    if (relative.anchor or ".." in relative.parts or
            relative.suffix.lower() not in (".mp4", ".mov")):
        return None
    for parent in source.resolve().parents:
        if not parent.is_relative_to(root):
            break
        candidate = (parent / relative).resolve()
        if candidate.is_relative_to(root) and candidate.is_file():
            return candidate
    return None


def mix(candidates, *, auto_install=False):
    if not candidates:
        return {}
    # Keep the optional audio path isolated from the core report generator.
    try:
        tools = resolve_audio(auto_install)
        if tools:
            return build_mix(*tools, candidates)
    except (ImportError, OSError, RuntimeError, ValueError, subprocess.SubprocessError) as error:
        print(f"Audio setup or processing failed ({type(error).__name__}). "
              "Check Python, pip and your connection. Continuing without story clips.")
    return {}


def build_mix(np, ffmpeg, candidates):
    groups = []
    seen = set()
    for path, stamp, tags in candidates:
        if path in seen:
            continue
        seen.add(path)
        raw = np.frombuffer(decode(ffmpeg, path, 8000, 30), "<i2")
        if len(raw) < 48000:
            continue
        sig = signature(np, raw)
        for group in groups:
            if tags.intersection(group["tags"]) and similar(np, sig, group["sig"]):
                group["dates"].append(stamp)
                break
        else:
            groups.append(dict(sig=sig, path=path, dates=[stamp], tags=tags))

    # Randomize ties before truncation so one-off stories can rotate across builds.
    random.shuffle(groups)
    groups.sort(key=lambda g: len(g["dates"]), reverse=True)
    rate = 32000
    fade = np.linspace(0, 1, rate)
    tracks = []
    for group in groups:
        if len(tracks) >= 10:
            break
        part = np.frombuffer(decode(ffmpeg, group["path"], rate, 22), "<i2").astype(float)
        if len(part) < rate * 5:
            continue
        part *= 26000 / (abs(part).max() + 1)
        part[:rate] *= fade
        part[-rate:] *= fade[::-1]
        encoded = subprocess.run([
            ffmpeg, "-v", "error", "-f", "s16le", "-ar", str(rate), "-ac", "1",
            "-i", "-", "-b:a", "96k", "-f", "mp3", "-"
        ], input=part.astype("<i2").tobytes(), capture_output=True, timeout=30)
        if encoded.returncode or not encoded.stdout:
            continue
        dates = sorted(datetime.fromtimestamp(t).date().isoformat() for t in group["dates"])
        tracks.append(dict(dates=dates, count=len(dates),
                           audio=base64.b64encode(encoded.stdout).decode("ascii")))
    return {"tracks": tracks} if tracks else {}
