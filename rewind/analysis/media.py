"""Read only supported media inside the local export."""
import base64
from pathlib import Path


def export_file(root, source, uri, extensions):
    """Try paths relative to the export root, including nested ZIP directories."""
    root = Path(root).resolve()
    relative = Path(uri)
    if (relative.anchor or ".." in relative.parts or
            relative.suffix.lower() not in extensions):
        return None
    for parent in source.resolve().parents:
        if not parent.is_relative_to(root):
            break
        candidate = (parent / relative).resolve()
        if candidate.is_relative_to(root) and candidate.is_file():
            return candidate
    return None


def portrait(root, photos):
    """Choose the newest available profile picture without dating the recap by it."""
    for _, source, uri in sorted(photos, key=lambda entry: entry[0], reverse=True):
        try:
            path = export_file(root, source, uri, (".jpg", ".jpeg", ".png", ".webp"))
            if not path or path.stat().st_size > 10_000_000:
                continue
            raw = path.read_bytes()
        except (OSError, ValueError, RuntimeError):
            continue
        if raw.startswith(b"\xff\xd8\xff") and raw.endswith(b"\xff\xd9"):
            kind = "jpeg"
        elif raw.startswith(b"\x89PNG\r\n\x1a\n") and b"IEND" in raw[-12:]:
            kind = "png"
        elif raw.startswith(b"RIFF") and raw[8:12] == b"WEBP":
            kind = "webp"
        else:
            continue
        return f"data:image/{kind};base64," + base64.b64encode(raw).decode("ascii")
    return None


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
