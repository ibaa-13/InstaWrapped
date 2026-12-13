import json
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from rewind.stats import analyze, emoji_counts
from rewind.__main__ import render


class StoryTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.stamp = int(datetime(2024, 2, 28, 12).timestamp())

    def put(self, path, data):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(data), encoding="utf8")

    def test_no_input(self):
        with self.assertRaises(ValueError):
            analyze(self.root)

    def test_formats_and_streak(self):
        self.put("liked_posts.json", [{"timestamp": self.stamp}])
        self.put("stories.json", {"ig_stories": [
            {"creation_timestamp": self.stamp + i * 86400} for i in [1, 2, 4]]})
        self.put("saved_posts.json", {"saved_saved_media": [
            {"string_map_data": {"Saved on": {"timestamp": self.stamp}}}]})
        self.put("posts.json", {"timestamp": self.stamp, "media": []})
        self.put("posts_1.json", {"creation_timestamp": self.stamp, "media": [{}, {}]})
        self.put("videos_watched.json", [{"timestamp": self.stamp - 86400}])
        s = analyze(self.root)
        self.assertEqual((s["actions"], s["days"], s["streak"]), (6, 4, 3))
        self.assertEqual(s["start"], "2024-02-28")
        self.assertEqual(s["videosRange"], ["2024-02-27"] * 2)

    def test_attribution_and_privacy(self):
        for name in ("alpha", "beta"):
            self.put(f"{name}/message_1.json", {
                "participants": [{"name": "private-user"}, {"name": name}],
                "messages": [{"sender_name": sender, "timestamp_ms": self.stamp * 1000,
                              "content": "classified </script> jajaja 😀"}
                             for sender in ["private-user", name]]})
            if name == "alpha":
                self.assertEqual(analyze(self.root)["sent"], 0)
        s = analyze(self.root)
        self.assertEqual((s["sent"], s["messages"], s["laughs"]), (2, 4, 2))
        self.assertEqual(s["emojis"], [("😀", 2)])
        self.assertEqual(emoji_counts("😀".encode().decode("latin1")), {"😀": 1})
        page = render(s)
        for forbidden in ("private-user", "classified", "alpha", "{{data}}", "{{js}}"):
            self.assertNotIn(forbidden, page)
        self.assertNotIn("</script><img", render({"test": "</script><img"}))

    def test_recent_only(self):
        self.put("ads_viewed.json", [{"timestamp": self.stamp}])
        s = analyze(self.root)
        self.assertEqual((s["days"], s["ads"]), (0, 1))

