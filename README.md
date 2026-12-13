# Insta Wrapped · Rewind

Turn a year of Instagram activity into an animated, offline story. Find your busiest hour, guess your most-used emoji and see how many times “jaja” made it into your DMs.

The generator runs on Python 3.10+ with **zero required third-party dependencies**. The result is one self-contained HTML file with original SVG illustrations and an optional Web Audio soundtrack. No server, login, tracking or API key is required.

## Get the data

1. From Instagram's Accounts Center, export one profile to your device. Choose **JSON**, select **Last year** or a custom period and use the lowest available media quality. HTML exports are unsupported.
2. Choose the categories below for the chapters you want. Labels vary by export version. Skip Messages if you prefer to keep conversations out of the analysis.
3. Extract your ZIP into `last year data/` next to `run.py`. Keep only one export in that folder. Duplicate copies will inflate counts. If the archive is split into parts, merge the directory trees first.

| Category | What it unlocks |
| --- | --- |
| Likes and Story interactions | Post likes and story hearts |
| Saved and Comments | Bookmarks and comments on posts and reels |
| Media | Published stories and posts with media |
| Messages | Chat volume, outgoing shares, voice clips, laughs and the emoji quiz |
| Ads and topics | A dated sample of video and ad views |

At least one supported dated record is required. Unavailable chapters are skipped. To reproduce the full experience, select all the rows. Some exports include private attachments alongside JSON. Only the optional story soundtrack reads media files.

## Run

From the project directory on Windows, run

```powershell
py -3 run.py
```

On macOS or Linux, use `python3 run.py`. If your interpreter is named `python`, these commands also work.

```sh
python run.py
python run.py "path/to/extracted export" --no-open
python -m rewind --help
```

Each run replaces `output/index.html`. Open that file directly in a modern browser. To install the optional command in a virtual environment, use `python -m pip install .` and run `insta-rewind` from the folder containing your export directory. Packaging uses setuptools.

**Play my year** starts the slideshow. Swipe, use the left and right arrow keys, or select a progress segment. The grid opens the chapter list. Use the play control to pause or resume and **Sound off** to enable music. With reduced motion enabled on your device, the cover starts still. Choose **Play with animations** to opt in, or browse manually with the arrows. The sparkle button switches motion on and off.

## Personalize your recap

Use the download arrow to save the current chapter as a 1080 × 1920 PNG. It pauses playback and creates a portrait layout without controls. A PNG contains no animation or audio. Check names before posting.

Open **♫** to choose music. A local song plays in the current tab only. To include the top display names and a portable soundtrack from the export, install FFmpeg with MP3 encoding support on your PATH, then run

```sh
python -m pip install ".[audio]"
python run.py "last year data" --names --story-audio
```

Both flags are independent. Omit both for an anonymous report with the original synthesized soundtrack. Regenerating the report replaces any previous personalized version.

- **In the DMs** ranks chats by sent and received messages combined, including groups. **Your posting streak** counts consecutive local dates with a story or a media post. Several posts on one day count once. The earliest run wins ties.
- **Sent by you** switches the same chart to outgoing one-to-one messages. Voice notes get their own chapter when present, with different punchlines at 5, 30 and 100 clips. Inbox overload needs at least 100 messages in one day. After hours needs 100 actions from midnight to 5 AM and at least 15% of all actions in that window. **Gossip & Meme Partners** counts outgoing messages with a share object. Group chats, incoming shares and pasted text links are excluded from these rankings. Share type and topic are unknown. Without names the labels are local to each ranking.
- Explicit song titles or nested music titles are counted once per story when present. Story captions never serve as titles. Genres can overlap. Some exports provide genres only.
- With `--story-audio`, the optional NumPy and FFmpeg pipeline compares the first 30 seconds of locally available music-tagged MP4/MOV stories of at least six seconds. It looks for aligned frequency patterns lasting at least five seconds among clips with a common tag. Different passages of a song can be missed, and similar clips may be grouped together. No audio is uploaded for identification.
- The player includes up to ten music-tagged clips. Repeated clips take priority and single-use clips fill any remaining slots at random. Each excerpt lasts up to 22 seconds and may include background voices. Only explicit song titles appear in the song chart. The player lists clips by story dates. Auto mix crossfades every two chapters, keeping an odd final chapter with the preceding pair. More frequent clips play first, with ties shuffled each time the page opens. Going back restores the clip for that chapter. Select a date or local file to loop it across chapters and choose Auto mix to follow the recap again. Clip matches cannot establish your most-used song across all stories.
- Missing audio tools or media leave the built-in beat and local file picker available. For accurate attribution use one profile per export and preserve its original directory layout.

## How to read the numbers

- The story uses the full input period. The cover shows the earliest and latest supported activity or message dates, with the ending year on the record. A rolling year can touch 366 calendar dates. A non-blocking note appears if the first date is earlier than October 1 of the year before the ending year. Partial years are fine. The recap keeps all dates. Dates and hours use the computer's local time zone at generation.
- Recorded actions sum exported post likes, story likes, saves, comments, stories, posts with media and inferred outgoing messages. A share inside a message counts once. A carousel counts as one post. Metadata-only post records are skipped. Views and incoming messages do not extend a streak.
- The busiest hour combines the same clock hour across all dates. Night covers midnight to 04:59. These counts cannot measure screen time.
- Each chat folder is one thread. All numbered message files contribute to the total, including group chats and possible system events. The unique display name appearing in the most thread participant lists is assumed to be yours if present in at least two threads. Ties disable outgoing attribution. Changed or duplicate display names can affect it.
- A share is a message with a share field. Laughs count outgoing non-share messages with at least two consecutive “ja” or “ha” syllables, ignoring case. Emoji counts use individual Unicode symbols in the same messages. Composite emoji can split into multiple symbols. A quiz needs three distinct symbols and a unique winner.
- Video and ad views can have much shorter retention. The sample shows its own dates. Ad counts appear alongside videos only when their date ranges match. Counts describe records in the export and may be incomplete.

## Privacy and GitHub

The generated page contains personal statistics. Keep it private. Raw conversations and source links are excluded. With the optional flags, the HTML contains display names and embedded sound clips. The browser uses embedded assets and a restrictive content security policy.

Git ignores everything except explicitly reviewed source paths. Keep exports, generated pages, screenshots and credentials outside version control. Avoid force-adding files or uploading the working directory as a ZIP. Before publishing, run

```sh
git status --short --untracked-files=all
git ls-files -- "last year data" output .venv
git diff --cached
```

The second command should print nothing. Ignore rules cannot protect files already tracked.

## Development

`rewind/stats.py` reads JSON and computes aggregates. `rewind/__main__.py` builds the HTML from the HTML, CSS and JavaScript in `rewind/`. `music.py` handles audio matching, `art.js` draws charts, `player.js` handles playback and `export.js` creates portrait images. Regenerate the page after editing.

```sh
python -m unittest discover -v
node --check rewind/story.js
```

GitHub Actions runs synthetic tests, JavaScript syntax checks and Git exclusion checks. For the optional browser test, generate a report, install Playwright for Node locally with `npm install --no-save --package-lock=false playwright`, run `npx playwright install chromium`, then run `node tests/browser.cjs`. Set `BROWSER_CHANNEL=msedge` to use installed Edge instead of downloading Chromium.

Independent project. Unaffiliated with Instagram, Meta or Spotify.
