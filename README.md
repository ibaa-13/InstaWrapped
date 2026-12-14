<div align="center">

# InstaWrapped

**Your year on Instagram, told in stories.**

Inspired by Spotify Wrapped, InstaWrapped turns your Instagram activity into an animated recap you can watch offline.

</div>

> [!IMPORTANT]
> **Your Instagram data stays on your computer.** InstaWrapped processes your export and builds your recap locally. It never uploads your messages, photos, videos, audio or results. There’s no account to create and no tracking.
>
> First-time setup may download missing audio tools. To skip these downloads, run with `--offline`. Once generated, your recap plays entirely offline.

First, you’ll need to request and download your Instagram data in **JSON format**. An [AI agent](#use-an-ai-agent) can guide you through the process, or you can follow the [step-by-step download guide](#2-request-your-instagram-download) in the manual setup section.

<div align="center">

[Use an AI agent](#use-an-ai-agent) · [Manual setup](#manual-setup) · [Troubleshooting](#troubleshooting)

![InstaWrapped opening screen with a pink background and a lime instant camera printing 2026](docs/ready.png)

</div>

## Use an AI agent

Use a desktop agent that can download files and run commands locally, such as Codex. Paste the entire prompt into a new chat. The agent downloads the repository and handles setup for you. **Give the agent only the local folder path. Never attach your Instagram ZIP, messages or recap to the chat.** If you haven’t downloaded your data yet, the agent can guide you.

An AI assistant may send chat content or tool output to its provider. If you want to keep the assistant out of the process entirely, follow [Manual setup](#manual-setup).

```text
Please create and open my InstaWrapped from start to finish on this computer.
The public project is https://github.com/ibaa-13/InstaWrapped.

1. Download the repository into a new local folder using Git or GitHub’s ZIP
   download. If a local copy already exists, preserve its files and my work.
   Check the README and the launcher before running anything.
2. Find a working Python 3.10+ interpreter. If missing, install a supported
   Python with pip using an official installer or the OS package manager.
   Request any required permissions. Keep project packages local.
3. Use the Instagram export path I provide. If I haven't provided one, ask
   for its local location. If I don't have an export yet, guide me through
   requesting one Instagram profile in JSON format with Media, Messages,
   Likes, Saved, Comments and Story interactions. Let me handle sign-in and
   resume when the download is ready. Never ask for passwords or codes.
4. Prepare data/ in the project. Extract the ZIP parts safely or copy the
   extracted export there. Keep the media and JSON folders together.
   Preserve the originals, reject unsafe archive paths, avoid duplicates,
   and never merge different profiles or overwrite earlier recaps.
5. Run run.py with the Python interpreter you found. Keep rankings anonymous
   unless I request --names. Story audio is enabled automatically. Allow
   missing audio tools to install locally. If setup fails, diagnose it,
   retry when possible, and still make the recap with --offline or
   --no-story-audio if needed.
6. Verify output/index.html exists, opens and plays. Check whether story
   clips were embedded and tell me if the fallback was used. Open the
   finished page in my browser and give me a clickable local file link.

Keep the export and results in a local folder outside cloud sync.
Run the generator locally. Verify it using local checks that return only
pass/fail results. Do not send files, screenshots, message contents,
personal statistics, audio or fingerprints to the chat or any external
service. Do not commit, push or publish anything.
```

The agent can handle setup and generation with your permission. Instagram may require you to sign in, request the export and wait for it. A chat without access to your computer cannot perform these steps locally.

## Manual setup

You need a computer and [Python 3.10 or newer](https://www.python.org/downloads/). If you already have a generated recap, double-click `output/index.html` to watch it offline. You only need Python to create a new one.

> [!IMPORTANT]
> Choose a local folder outside cloud sync so other apps won’t automatically upload your files. Keep your Instagram download, `data` and `output` private. The HTML can include your username, profile photo, approximate map locations, display names and audio, including background voices. Review images before sharing them. Use `--no-story-audio` to exclude recordings.

### 1. Get the project

1. On the [InstaWrapped repository](https://github.com/ibaa-13/InstaWrapped), click **Code → Download ZIP**.
2. Extract that ZIP. On Windows, right-click it and choose **Extract All**. On a Mac, double-click the ZIP.
3. Open the extracted folder until you see `run.py`, `Start Rewind.cmd` and the `rewind` folder together. This is the **project folder**.
4. Create a new folder here called **data**. The Windows launcher can also create it for you.

### 2. Request your Instagram download

In Instagram, open your profile menu and look for **Accounts Center → Your information and permissions → Export your information**. The wording may vary by app version.

1. Create an export for **one Instagram profile** and choose the option to export to your device.
2. Select **Last year** or enter the dates you want. A partial year works too.
3. Set the format to **JSON**. These are files the app can read directly. An HTML export will not work.
4. Select the categories you want from the table. Low media quality is sufficient. Select all six for the widest coverage.
5. Request the export. When Instagram says it is ready, download all ZIP parts to your computer.

| Select in Instagram | What it adds |
| --- | --- |
| Likes | Hearts on posts |
| Story interactions | Hearts on stories |
| Saved | Bookmarks |
| Comments | Comments on posts and reels |
| Media | Your published stories, posts, posting streak and possible soundtrack clips |
| Messages | Chat rankings, shares, voice notes, typed laughs and the emoji quiz |

You can skip Messages if you prefer to leave your inbox out. You can leave Ads and topics, contacts, location and login records unchecked. The app needs at least one supported record with a date.

### 3. Put your data in the right place

Extract the **Instagram ZIP** into **data**. Keep the original folders and their contents together. The app looks inside nested folders automatically. If you received several parts, combine them under the same `data` folder while preserving their structure. Keep only one copy of each file.

A typical project looks like this. Your download may have additional folders.

```text
InstaWrapped/
├── Start Rewind.cmd
├── run.py
├── rewind/
├── data/
│   └── your_instagram_activity/
│       ├── likes/
│       ├── media/
│       └── messages/
└── output/                 created after your first run
    └── index.html          open this to play your Wrapped
```

If you only see a ZIP inside `data`, extract it first. If the export contains files ending in `.html` instead of `.json`, request a new download in JSON format.

### 4. Make your Wrapped

Choose the Windows launcher or one terminal command. Both enable story music automatically.

#### Windows · Double-click

1. Install [Python for Windows](https://www.python.org/downloads/) if needed. Choose a current Python 3 release. If the installer offers **Add Python to PATH**, tick it.
2. Double-click **Start Rewind.cmd**. Windows may hide the `.cmd` extension.
3. Press **Y** to show the names of people in your private rankings, or **N** for anonymous labels.
4. Story music starts setting up automatically if your export includes eligible videos. The first run can take longer while the app downloads missing tools.
5. Leave the window open while InstaWrapped works. Your browser opens automatically. If it does not, open **output → index.html**.

#### Mac, Linux or Windows · Run one command

Install [Python](https://www.python.org/downloads/) if needed. Open a terminal in the project folder. On Windows you can type `powershell` in the folder's address bar and press Enter. On macOS open Terminal, type `cd ` with a trailing space, drag the project folder into the window and press Return.

**Mac or Linux**

```sh
python3 run.py
```

**Windows**

```powershell
py -3 run.py
```

These commands use anonymous labels and try story audio automatically. No `pip install` command is needed for a normal run.

| Optional setting | What it does |
| --- | --- |
| `--no-username` | Hide your @username on the cover and closing slide, including their PNGs. |
| `--no-profile-photo` | Leave your profile photo out of the HTML and saved images. |
| `--names` | Show display names in private rankings. |
| `--offline` | Use installed or cached tools only. Never download packages. |
| `--no-story-audio` | Skip video processing and audio downloads entirely. |
| `--no-open` | Create the file without opening the browser. |

For example, `py -3 run.py --offline --names` on Windows uses names and avoids downloading anything. The `--story-audio` option is still supported, but you no longer need to add it.

### 5. Play, choose music and save a Story

- **Play my year** starts the recap. If your device requests reduced motion, the cover starts still. **Play with animations** opts in. Use the sparkle button to turn motion off again.
- **Choose music** appears immediately after the cover. The **♫** button opens the same menu at any time. Closing it resumes a running slideshow.
- **Auto mix** changes clips every two or three chapters. Select a clip by date to loop it or choose an audio file on your device. A local file selection lasts for the current browser tab.
- Use the arrows, swipe or select a progress segment to move. Hover over a progress segment to see the chapter name. The InstaWrapped logo opens the project on GitHub. The play button pauses or resumes the slideshow.
- In **In the DMs**, switch between **All messages** and **Sent by you**.
- In **Rush hour**, hover over a bar or tap it to see the exact count. You can also focus the clock with Tab and use the arrow keys.
- After the plane lands, hover over a dot or tap it to see the nearby city and country code. Tap again to cycle through overlapping dots. You can also focus the map with Tab and use the up and down arrows. Exploring pauses the slideshow. Press Play to resume.
- Your @username appears on the camera and the closing illustration when the export identifies a single account. These two images also show it when downloaded. Use `--no-username` to omit it. The `--names` option only controls chat rankings.
- If Instagram included your profile picture, it appears in the camera lens and the closing dream bubble, including in the two downloaded images. InstaWrapped uses the newest available local profile photo, which may differ from your current picture. Use `--no-profile-photo` to keep the original illustrations.
- The download arrow saves a **1080 × 1920 PNG** of the current chapter. This is a still image without music or controls. Review any names before posting it. The final screen has a compact recap without chat names and a link to [the project](https://github.com/ibaa-13/InstaWrapped). Every PNG includes the repository address at the bottom.
- **Replay** starts over. To revisit later, open `output/index.html` directly.

**Next year**, move the old export out of `data` before extracting the new one. Save a private copy of the old HTML first if you want to keep it. Running InstaWrapped again replaces `output/index.html`.

<p align="center">
  <img src="docs/streak.png" width="31%" alt="An eight-day posting streak with a smiling flame">
  <img src="docs/voice.png" width="31%" alt="A playful microphone celebrating 80 voice notes">
  <img src="docs/finale.png" width="31%" alt="A sleeping phone surrounded by four highlights from a fictional year">
</p>

<p align="center"><em>All screenshots use fictional demo data. Your chapters and jokes depend on your activity.</em></p>

## Troubleshooting

<details>
<summary><strong>Why didn’t I get a map?</strong></summary>

**On the map** appears when at least four stories or posts include usable coordinates and at least three areas are 50 km or more apart. Nearby locations are grouped around the first pin in each area. One country is enough. Instagram sometimes leaves coordinates out of the export.

The lines follow the order in which areas first appear in your posts and stories. They don’t show your actual route. For a busy map, the animation highlights up to 14 stops and shows the remaining areas as dots.

Each stop shows the nearest city in the local directory within 35 km, or a numbered pin if there’s no match. Country totals use all geotagged uploads, even when several fall in one area. “At least” means some countries couldn’t be identified. Estimates can be off near borders and coastlines.

The app rounds coordinates to one decimal place before saving the recap. The map can still reveal places you know, so check it before sharing. The [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) world map is bundled with the app. It uses simplified 1:110m country outlines, so small islands and coastlines may be missing or approximate. No map service receives your coordinates.

City names come from [GeoNames](https://www.geonames.org/export/) ([cities15000](https://download.geonames.org/export/dump/cities15000.zip), CC BY). The bundled directory keeps only names, country codes and rounded coordinates, excluding historical places, abandoned settlements and subdivisions.

</details>


| What you see | What to try |
| --- | --- |
| Python is missing | Install Python 3.10 or newer, close the terminal and reopen it. |
| Folder missing or no supported records | Check that `data` is beside `run.py`, contains extracted JSON files and includes a supported category. |
| Audio setup failed | The recap still works. Open **♫** for the built-in beat or a local song. Restore your internet connection and run the same command again to retry. |
| No names | Run again with names enabled. If the owner cannot be inferred, labels stay anonymous. |
| No story music | Keep the original video files beside the JSON folders. If setup failed, check your connection and rerun. Some exports have no music tags. Choose a local song with **♫**. |
| Fewer chapters than expected | Chapters depend on your categories and activity. Some need a clear winner or enough records. |
| Unexpectedly large numbers | Check for duplicate exports, overlapping downloads or multiple profiles in `data`. |
| Old results | Run InstaWrapped again and reload the browser tab. Check that you opened the new `output/index.html`. |

<details>
<summary><strong>Do I need to install audio packages myself?</strong></summary>

**Python 3.10 or newer** is the only requirement for the basic recap. Python runs the generator. You only need a browser to play an HTML file that has already been generated.

- **First run with music-tagged videos.** The app checks for NumPy, which compares audio patterns, and FFmpeg, which reads the clips. If either is missing, it uses pip to download prebuilt packages from PyPI into `.rewind-tools` in the working folder. The `imageio-ffmpeg` package supplies the FFmpeg executable on supported platforms. No global package installation is needed.
- **Later runs.** The same Python version and platform reuse the downloaded tools. Keep the folder for offline use. Removing it may trigger another download.
- **Missing packages or no internet.** If pip is missing the app tries a temporary Python environment. If setup still fails, the terminal shows an audio warning. The normal recap continues with the built-in beat and local file picker available. Restore your connection and run the same command again to retry. You can also install the optional tools with `python -m pip install ".[audio]"` in a virtual environment.
- **No suitable media.** A JSON-only export, missing files or unsupported audio can leave the player without story clips. No tools are downloaded when no matching video files are found.

For story clips, keep the original MP4 or MOV files in the export. The app checks music-tagged stories of at least six seconds. Matching is approximate. No audio or fingerprints are sent to a recognition service.

</details>

Independent project. Unaffiliated with Instagram, Meta or Spotify.
