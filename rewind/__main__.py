import argparse
import json
from pathlib import Path
import webbrowser

from .stats import analyze


def render(stats):
    here = Path(__file__).parent
    page = (here / "story.html").read_text("utf8")
    for ext in ("css", "js", "art", "export", "player", "motion"):
        path = here / (f"{ext}.js" if ext in ("art", "export", "player", "motion") else f"story.{ext}")
        page = page.replace("{{" + ext + "}}", path.read_text("utf8"))
    map_script = ""
    if stats.get("places"):
        world = (here / "world.json").read_text("utf8")
        map_script = (here / "map.js").read_text("utf8").replace("/*world*/[]", world)
    page = page.replace("{{map}}", map_script)
    return page.replace("{{data}}", json.dumps(stats).replace("<", "\\u003c"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, nargs="?", default=Path("data"))
    parser.add_argument("--no-open", action="store_true")
    parser.add_argument("--names", action="store_true", help="Include top DM display names")
    parser.add_argument("--no-username", action="store_true",
                        help="Omit your Instagram handle from the recap and saved images")
    parser.add_argument("--no-profile-photo", action="store_true",
                        help="Omit your profile picture from the recap and saved images")
    parser.add_argument("--story-audio", action=argparse.BooleanOptionalAction, default=True,
                        help="Include audio from music-tagged stories (default: enabled)")
    parser.add_argument("--offline", action="store_true",
                        help="Use installed audio tools only. Skip dependency downloads.")
    args = parser.parse_args()
    try:
        if not args.folder.is_dir():
            parser.error(f"Folder '{args.folder}' missing. Extract the Instagram JSON export into data first.")
        stats = analyze(args.folder, names=args.names, profile_photo=not args.no_profile_photo,
                        username=not args.no_username, story_audio=args.story_audio,
                        auto_install=not args.offline)
        if args.story_audio and not stats.get("tracks"):
            print("No usable story clips. The built-in beat and local file picker are available.")
        if stats.get("tracks"):
            count = len(stats["tracks"])
            print(f"Embedded {count} story clip{'s' if count != 1 else ''}. Keep the HTML private.")
        page = render(stats)
        target = Path("output/index.html").resolve()
        target.parent.mkdir(exist_ok=True)
        target.write_text(page, encoding="utf8")
    except (ValueError, OSError) as error:
        parser.error(str(error))
    print(target)
    if not args.no_open:
        webbrowser.open(target.as_uri())


if __name__ == "__main__":
    main()
