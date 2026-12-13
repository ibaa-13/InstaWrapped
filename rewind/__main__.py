import argparse
import json
from pathlib import Path
import webbrowser

from .stats import analyze


def render(stats):
    here = Path(__file__).parent
    page = (here / "story.html").read_text("utf8")
    for ext in ("css", "js"):
        page = page.replace("{{" + ext + "}}", (here / f"story.{ext}").read_text("utf8"))
    return page.replace("{{data}}", json.dumps(stats).replace("<", "\\u003c"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, nargs="?", default=Path("last year data"))
    parser.add_argument("--no-open", action="store_true")
    args = parser.parse_args()
    try:
        page = render(analyze(args.folder))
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
