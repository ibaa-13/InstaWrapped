"""Assemble the browser assets into one self-contained HTML file."""
import json
from pathlib import Path


def render(stats):
    web = Path(__file__).parent
    page = (web / "story.html").read_text("utf8")
    for asset in ("story.css", "art.js", "motion.js", "story.js", "player.js", "export.js"):
        page = page.replace("{{" + asset + "}}", (web / asset).read_text("utf8"))

    map_script = ""
    if stats.get("places"):
        world = (web.parent / "geography" / "world.json").read_text("utf8")
        map_script = (web / "map.js").read_text("utf8").replace("/*world*/[]", world)
    page = page.replace("{{map.js}}", map_script)
    # Insert untrusted export data last, escaping HTML script terminators.
    return page.replace("{{data}}", json.dumps(stats).replace("<", r"\u003c"))
