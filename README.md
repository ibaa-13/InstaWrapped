# Insta Wrapped · Rewind

Turn a year of Instagram activity into an animated, offline story. Find your busiest hour, guess your most-used emoji and see how many times “jaja” made it into your DMs.

The generator runs on Python 3.10+ with **zero runtime dependencies**. The result is one self-contained HTML file with original SVG illustrations and an optional Web Audio soundtrack. No server, login, tracking or API key is required.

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

At least one supported dated record is required. Unavailable chapters are skipped. To reproduce the full experience, select all the rows. Some exports include private attachments alongside JSON. The generator never opens those attachments.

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

**Play my year** starts the slideshow. Swipe, use the left and right arrow keys, or select a progress segment. The grid opens the chapter list. Use the play control to pause or resume and **Sound off** to enable music. Reduced motion follows your device settings and starts in manual mode.

## How to read the numbers

- The story uses the full input period. The cover shows the earliest and latest supported activity or message dates, with the ending year on the record. A rolling year can touch 366 calendar dates. Dates and hours use the computer's local time zone at generation.
- Recorded actions sum exported post likes, story likes, saves, comments, stories, posts with media and inferred outgoing messages. A share inside a message counts once. A carousel counts as one post. Metadata-only post records are skipped. Views and incoming messages do not extend a streak.
- The busiest hour combines the same clock hour across all dates. Night covers midnight to 04:59. These counts cannot measure screen time.
- Each chat folder is one thread. All numbered message files contribute to the total, including group chats and possible system events. The unique display name appearing in the most thread participant lists is assumed to be yours if present in at least two threads. Ties disable outgoing attribution. Changed or duplicate display names can affect it.
- A share is a message with a share field. Laughs count outgoing non-share messages with at least two consecutive “ja” or “ha” syllables, ignoring case. Emoji counts use individual Unicode symbols in the same messages. Composite emoji can split into multiple symbols. A quiz needs three distinct symbols and a unique winner.
- Video and ad views can have much shorter retention. The sample shows its own dates. Ad counts appear alongside videos only when their date ranges match. Counts describe records in the export and may be incomplete.

## Privacy and GitHub

The generated page contains personal statistics. Keep it private. Names, raw conversations, links and media are excluded. The browser uses embedded assets and a restrictive content security policy.

Git ignores everything except explicitly reviewed source paths. Keep exports, generated pages, screenshots and credentials outside version control. Avoid force-adding files or uploading the working directory as a ZIP. Before publishing, run

```sh
git status --short --untracked-files=all
git ls-files -- "last year data" output .venv
git diff --cached
```

The second command should print nothing. Ignore rules cannot protect files already tracked.

## Development

`rewind/stats.py` reads JSON and computes aggregates. `rewind/__main__.py` builds the HTML from `story.html`, `story.css` and `story.js`. Regenerate the page after editing.

```sh
python -m unittest discover -v
node --check rewind/story.js
```

GitHub Actions runs synthetic tests, JavaScript syntax checks and Git exclusion checks. For the optional browser test, generate a report, install Playwright for Node locally with `npm install --no-save --package-lock=false playwright`, run `npx playwright install chromium`, then run `node tests/browser.cjs`. Set `BROWSER_CHANNEL=msedge` to use installed Edge instead of downloading Chromium.

Independent project. Unaffiliated with Instagram, Meta or Spotify.
