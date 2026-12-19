import json
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from rewind.geography.places import map_summary
from rewind.analysis.stats import analyze, emoji_counts
from rewind.web import render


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

    def test_map_needs_variety(self):
        for pairs in [
            [(1, 1), (3, 3), (6, 6)],
            [(0, 0), (91, 5), ("NaN", 10), (1, 1), (5, 5), (1, 1), (1, 1)],
            [(0, 179.95), (0, -179.95), (0, 179.9), (1, 175)],
        ]:
            self.put("stories.json", [
                {"timestamp": self.stamp+i, "location": {"latitude": lat, "longitude": lon}}
                for i, (lat, lon) in enumerate(pairs)])
            stats = analyze(self.root)
            self.assertNotIn("places", stats)
            self.assertNotIn("const outlines=", render(stats))

    def test_map_from_posts_only(self):
        self.put("posts.json", [{"timestamp": self.stamp+10*i,
            "label_values": [{"media": [{"latitude": 20, "longitude": i}]}]}
            for i in range(4)])
        stats = analyze(self.root)
        self.assertEqual(stats["posts"], 4)
        self.assertEqual(len(stats["places"]["areas"]), 4)

    def test_worldwide_places(self):
        points = [(40.7, -74), (35.7, 139.7), (-33.9, 151.2), (-33.9, 18.4),
                  (-34.6, -58.4), (51.507, -.13), (40.7, -74)]
        result = map_summary(list(enumerate(points)))
        self.assertEqual(result["countries"], 6)
        self.assertFalse(result["partial"])
        self.assertEqual([code for _, code in result["labels"]], ["US", "JP", "AU", "ZA", "AR", "GB"])
        self.assertEqual(result["labels"][1][0], "Tokyo")
        remote = map_summary(list(enumerate(points+[(0, -145)])))
        self.assertTrue(remote["partial"])
        self.assertEqual(remote["countries"], 6)
        self.assertEqual(remote["labels"][-1], ("", ""))

    def test_local_map(self):
        def media(lat, kind="photo"):
            return {"media_metadata": {kind+"_metadata": {"exif_data": [
                {"latitude": str(lat), "longitude": "0"}]}}}
        self.put("stories_1.json", {"ig_stories": [
            {"creation_timestamp": self.stamp+i, **media(lat, "video")}
            for i, lat in enumerate([1.123456, 1.13, 4])]})
        self.put("posts.json", [
            {"timestamp": self.stamp+i, "label_values": [{"media": [media(i)]}]}
            for i in (7, 10)])
        self.put("posts_1.json", [{"timestamp": self.stamp+8, "media": [media(7), media(11)]}])
        stats = analyze(self.root)
        self.assertEqual(stats["places"]["total"], 5)
        self.assertEqual(stats["places"]["areas"], [[1.1, 0], [4, 0], [7, 0], [10, 0]])
        self.assertEqual(stats["posts"], 1)
        html = render(stats)
        self.assertIn("const outlines=[", html)
        self.assertNotIn("1.123456", html)

    def test_account_handle(self):
        self.put("stories.json", [{"creation_timestamp": self.stamp}])
        self.put("account/personal_information.json", {"profile_user": [{"string_map_data": {
            "Username": {"value": "@Example_Name.23"}, "Name": {"value": "Private Name"}}}]})
        stats = analyze(self.root)
        self.assertEqual(stats["username"], "example_name.23")
        self.assertNotIn("Private Name", render(stats))
        self.assertNotIn("username", analyze(self.root, username=False))
        self.put("account/personal_information.json", {"profile_user": [{"string_map_data": {
            "Username": {"value": "<script>"}}}]})
        self.assertNotIn("username", analyze(self.root))
        self.put("instagram_profile_information.json",
                 {"label_values": [{"label": "Username", "value": "w"*30}]})
        self.assertEqual(analyze(self.root)["username"], "w"*30)
        self.put("other/personal_information.json",
                 {"label_values": [{"label": "Username", "value": "second_account"}]})
        self.assertNotIn("username", analyze(self.root))

    def test_latest_available_profile_photo(self):
        import base64
        self.put("export/stories.json", [{"creation_timestamp": self.stamp}])
        pixel = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
        (self.root / "export/avatar.png").write_bytes(base64.b64decode(pixel))
        (self.root / "export/bad.jpg").write_bytes(b"not a photo")
        self.put("export/activity/media/profile_photos.json", {"ig_profile_picture": [
            {"creation_timestamp": 123, "uri": "avatar.png"},
            {"creation_timestamp": 456, "uri": "missing.jpg"},
            {"creation_timestamp": 789, "uri": "bad.jpg"}]})
        stats = analyze(self.root)
        self.assertEqual(stats["portrait"], "data:image/png;base64," + pixel)
        self.assertEqual(stats["year"], 2024)
        self.assertFalse(stats["wideRange"])
        self.assertNotIn("portrait", analyze(self.root, profile_photo=False))
        self.put("export/activity/media/profile_photos.json", [{"uri": "../../avatar.png"}])
        self.assertNotIn("portrait", analyze(self.root))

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
        self.assertEqual(s["posting"], [3, "2024-02-28", "2024-03-01"])
        self.assertNotIn("videos", s)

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
        for forbidden in ("private-user", "classified", "alpha", "{{data}}", "{{story.js}}"):
            self.assertNotIn(forbidden, page)
        self.assertNotIn("</script><img", render({"test": "</script><img"}))

    def test_view_history_is_ignored(self):
        self.put("ads_viewed.json", [{"timestamp": self.stamp}])
        with self.assertRaises(ValueError):
            analyze(self.root)

    def test_named_direct_chats_only(self):
        for i, names in enumerate((["me", "friend"], ["me", "other"], ["me", "a", "b"])):
            self.put(f"thread{i}/message_1.json", {
                "participants": [{"name": name} for name in names],
                "messages": [{"sender_name": sender, "timestamp_ms": self.stamp * 1000,
                              "share": {"link": "private-address"}} for sender in names]})
        s = analyze(self.root, names=True)
        self.assertEqual(s["sentTo"], [["friend", 1], ["other", 1]])
        self.assertEqual(s["sharedTo"], s["sentTo"])
        self.assertEqual(s["combined"][0], ["Group chat (group)", 3])
        self.assertIn(["friend", 2], s["combined"])
        self.assertNotIn("private-address", render(s))
        self.assertEqual(analyze(self.root)["sentTo"][0][0], "Chat 1")

    def test_track_fields_and_missing_audio(self):
        self.put("stories.json", {"ig_stories": [
            {"creation_timestamp": self.stamp, "title": "Private caption",
             "media_metadata": {"video_metadata": {"music_genre": "Pop, Rock"}}},
            {"creation_timestamp": self.stamp, "music": {"title": "Song A"}},
            {"creation_timestamp": self.stamp, "track_title": "Song A"}]})
        s = analyze(self.root, story_audio=True)
        self.assertEqual(s["songs"], [("Song A", 2)])
        self.assertEqual(s["genres"], [("Pop", 1), ("Rock", 1)])
        self.assertNotIn("tracks", s)
        self.assertNotIn("Private caption", render(s))

    def test_year_grace_period(self):
        for month, day, warning in [(10, 1, False), (9, 30, True), (12, 15, False)]:
            self.put("stories.json", {"ig_stories": [
                {"creation_timestamp": datetime(2029, month, day).timestamp()},
                {"creation_timestamp": datetime(2030, 3, 5).timestamp()}]})
            report = analyze(self.root)
            self.assertEqual(report["year"], 2030)
            self.assertEqual(report["wideRange"], warning)

    def test_default_data_folder(self):
        import os
        from unittest.mock import patch
        from rewind.__main__ import main

        self.put("data/export/stories.json", {"ig_stories": [{"creation_timestamp": self.stamp}]})
        previous = Path.cwd()
        try:
            os.chdir(self.root)
            with patch("sys.argv", ["run.py", "--no-open"]):
                main()
            self.assertTrue(Path("output/index.html").is_file())
        finally:
            os.chdir(previous)

    def test_nested_video_and_default_audio(self):
        import os
        from unittest.mock import patch
        from rewind.__main__ import main

        self.put("data/export/your_instagram_activity/media/stories.json", {"ig_stories": [
            {"creation_timestamp": self.stamp, "music_genre": "Pop", "uri": "media/clip.mp4"}]})
        video = self.root / "data/export/media/clip.mp4"
        video.parent.mkdir()
        video.touch()
        previous = Path.cwd()
        try:
            os.chdir(self.root)
            with patch("rewind.analysis.stats.mix", return_value={}) as mixer:
                for options, install in (([], True), (["--offline"], False)):
                    with patch("sys.argv", ["run.py", "--no-open", *options]):
                        main()
                    mixer.assert_called_once_with([(video.resolve(), self.stamp, {"Pop"})],
                                                  auto_install=install)
                    mixer.reset_mock()
                with patch("sys.argv", ["run.py", "--no-open", "--no-story-audio"]):
                    main()
                mixer.assert_not_called()
        finally:
            os.chdir(previous)

    def test_download_failure_keeps_recap(self):
        from unittest.mock import patch
        from subprocess import CalledProcessError

        self.put("stories.json", [{"creation_timestamp": self.stamp,
                                   "music_genre": "Pop", "uri": "story.mp4"}])
        (self.root / "story.mp4").touch()
        with patch("rewind.audio.audio_tools.importlib.util.find_spec", return_value=None), \
                patch("rewind.audio.audio_tools.install_wheels", side_effect=CalledProcessError(1, "pip")) as install:
            s = analyze(self.root, story_audio=True, auto_install=True)
            install.assert_called_once()
            self.assertEqual(s["stories"], 1)
            self.assertNotIn("tracks", s)
            self.assertIn("Rewind", render(s))
            install.reset_mock()
            analyze(self.root, story_audio=True, auto_install=False)
            install.assert_not_called()

    def test_missing_video_never_installs(self):
        from unittest.mock import patch
        self.put("stories.json", [{"creation_timestamp": self.stamp,
                                   "music_genre": "Pop", "uri": "missing.mp4"}])
        with patch("rewind.audio.music.resolve_audio") as resolver:
            analyze(self.root, story_audio=True, auto_install=True)
            resolver.assert_not_called()
