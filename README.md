<div align="center">

# InstaWrapped

**Your year on Instagram, told in stories.**

Inspired by Spotify Wrapped. Built from your own Instagram download. Played offline in your browser.

[Get started](#1-get-the-project) · [Run on Windows](#windows--double-click) · [Ask a local assistant](#ask-a-coding-assistant-on-your-computer) · [Troubleshooting](#if-something-goes-wrong)

![InstaWrapped opening screen with a pink background and a lime instant camera printing the year](docs/ready.png)

</div>

## What did your year sound like?

Maybe you recorded enough voice notes to start a podcast. Maybe you had a six-month conversation conducted entirely in memes. InstaWrapped turns the numbers into an animated recap, with a soundtrack you can change as you go.

<p align="center">
  <img src="docs/streak.png" width="31%" alt="An eight-day posting streak with a smiling flame">
  <img src="docs/voice.png" width="31%" alt="A playful microphone celebrating 80 voice notes">
  <img src="docs/finale.png" width="31%" alt="A sleeping phone surrounded by four highlights from a fictional year">
</p>

<p align="center"><em>All screenshots use fictional demo data. Your chapters and jokes depend on your activity.</em></p>

| Find out | Try it in your recap |
| --- | --- |
| Who got the most memes? | See your top recipients and compare two views of your inbox. |
| Which emoji carried your conversations? | Guess before the answer appears. |
| What was on repeat? | Play clips from music-tagged stories or choose a song on your device. |
| What’s worth sharing? | Save any chapter as a vertical image, including a final recap without names. |

## Ready?

**First time here?** You need Python 3.10 or newer and a computer. Download the project, extract your Instagram JSON export into `data`, then open **Start Rewind.cmd** on Windows or [run one command](#mac-linux-or-windows--run-one-command). The basic recap needs no extra packages.

**Already made one?** Double-click `output/index.html`. Everything needed to play it is inside that file.

> [!IMPORTANT]
> Keep your Instagram ZIP, `data` and `output` on your computer. Your download can contain private conversations, media and account information. The recap can include names and audio if you opt in. Review each image before sharing it.

## 1. Get the project

1. On the GitHub page, click **Code → Download ZIP**.
2. Extract that ZIP. On Windows, right-click it and choose **Extract All**. On a Mac, double-click the ZIP.
3. Open the extracted folder until you see `run.py`, `Start Rewind.cmd` and the `rewind` folder together. This is the **project folder**.
4. Create a new folder here called **data**. The Windows launcher can also create it for you.

## 2. Request your Instagram download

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

## 3. Put your data in the right place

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

## 4. Make your Wrapped

Pick **one** of the following methods.

### Windows · Double-click

1. Install [Python for Windows](https://www.python.org/downloads/) if needed. Choose a current Python 3 release. If the installer offers **Add Python to PATH**, tick it.
2. Double-click **Start Rewind.cmd**. Windows may hide the `.cmd` extension.
3. Press **Y** to show the names of people in your private rankings, or **N** for anonymous labels.
4. Press **Y** to try music from your stories, or **N** for the built-in soundtrack. Story music needs the optional tools below. You can still pick a song from your computer without them.
5. Leave the window open while InstaWrapped works. Your browser opens automatically. If it does not, open **output → index.html**.

### Ask a coding assistant on your computer

Open the **project folder** in a desktop coding assistant with permission to run local commands, such as Codex. Paste this request into the assistant. You do not need to attach the ZIP or paste any private records.

```text
Run InstaWrapped from this project folder. My extracted Instagram export is
in data/. Check for Python 3.10 or newer. Ask me whether I want names
and story audio. Use run.py with the options I choose. If music tools
are missing, explain the optional installation or use the built-in beat.
Run the generator locally. Do not read private messages into the chat,
upload my data, change the source code, commit files or publish anything.
Verify that output/index.html was created and give me a link to open it.
```

An assistant needs access to your computer to do this. Use a tool you trust and review its file permissions. A chat without local access cannot run the project on your computer.

### Mac, Linux or Windows · Run one command

Install [Python](https://www.python.org/downloads/) if needed. Open a terminal in the project folder. On Windows you can type `powershell` in the folder's address bar and press Enter. On macOS open Terminal, type `cd ` with a trailing space, drag the project folder into the window and press Return.

**Mac or Linux**

```sh
python3 run.py
```

**Windows**

```powershell
py -3 run.py
```

These commands use anonymous labels and the built-in music option. Add `--names` to show display names. Add `--story-audio` for story clips. Add `--no-open` to create the file without opening a browser.

## 5. Play, choose music and save a Story

- **Play my year** starts the recap. If your device requests reduced motion, the cover starts still. **Play with animations** opts in. Use the sparkle button to turn motion off again.
- **Choose music** appears immediately after the cover. The **♫** button opens the same menu at any time. Closing it resumes a running slideshow.
- **Auto mix** changes clips every two or three chapters. Select a clip by date to loop it or choose an audio file on your device. A local file selection lasts for the current browser tab.
- Use the arrows, swipe or select a progress segment to move. Hover over a progress segment to see the chapter name. The InstaWrapped logo opens the project on GitHub. The play button pauses or resumes the slideshow.
- In **In the DMs**, switch between **All messages** and **Sent by you**.
- The download arrow saves a **1080 × 1920 PNG** of the current chapter. This is a still image without music or controls. Review any names before posting it. The final screen has a compact recap without chat names and a link to [the project](https://github.com/ibaa-13/InstaWrapped). Every PNG includes the repository address at the bottom.
- **Replay** starts over. To revisit later, open `output/index.html` directly.

**Next year**, move the old export out of `data` before extracting the new one. Save a private copy of the old HTML first if you want to keep it. Running InstaWrapped again replaces `output/index.html`.

## Optional · Use audio from your stories

<details>
<summary><strong>Set up local audio matching on Windows, Mac or Linux</strong></summary>


Skip this section for the built-in beat or a song from your device. For embedded story clips, install [FFmpeg](https://ffmpeg.org/download.html) with MP3 support. Open a new terminal and run `ffmpeg -version`. If you see a version number, the program is available. Then run the following commands in the project folder. These install NumPy in an isolated folder called `.venv`.

**Windows**

```powershell
py -3 -m venv .venv
.venv\Scripts\python.exe -m pip install ".[audio]"
.venv\Scripts\python.exe run.py --names --story-audio
```

**Mac or Linux**

```sh
python3 -m venv .venv
.venv/bin/python -m pip install ".[audio]"
.venv/bin/python run.py --names --story-audio
```

Remove `--names` to keep rankings anonymous. Installing tools requires internet access. The analysis runs locally. The Windows launcher uses the project virtual environment when available.

The exported videos must still be in their original locations. The generator checks music-tagged MP4 and MOV stories of at least six seconds. It compares the first 30 seconds and looks for five seconds of matching sound in clips with a common tag. It includes up to ten clips of at most 22 seconds each. Repeated clips come first, with random choices for ties and unused slots. Clips can include background voices.

Audio matching is approximate. Different sections of a song can be missed. Only explicit song titles appear in the song ranking. No recordings or acoustic fingerprints are sent to an identification service.

</details>

## If something goes wrong

| What you see | What to try |
| --- | --- |
| Python is missing | Install Python 3.10 or newer, close the terminal and reopen it. |
| Folder missing or no supported records | Check that `data` is beside `run.py`, contains extracted JSON files and includes a supported category. |
| No names | Run again with names enabled. If the owner cannot be inferred, labels stay anonymous. |
| No story music | Check FFmpeg, NumPy and the original video files. Some exports have no music tags. Choose a local song with **♫**. |
| Fewer chapters than expected | Chapters depend on your categories and activity. Some need a clear winner or enough records. |
| Unexpectedly large numbers | Check for duplicate exports, overlapping downloads or multiple profiles in `data`. |
| Old results | Run InstaWrapped again and reload the browser tab. Check that you opened the new `output/index.html`. |

## What the numbers mean

<details>
<summary><strong>Dates, streaks, chat rankings and how the jokes are chosen</strong></summary>


- **Dates.** The ending year comes from the latest supported record. Dates use your computer's time zone. A warning appears if the first date is earlier than October 1 of the preceding year. All dates are kept. A rolling year can touch 366 calendar dates.
- **Activity and posting.** Actions include likes, saves, comments, stories, posts with media and inferred outgoing messages. Views and incoming messages do not extend your active streak. A posting day needs a story or media post. Several posts on the same day count once. These numbers cannot measure screen time.
- **Chats.** Each conversation folder counts as a thread. All messages includes both directions and groups. Sent by you and Gossip & Meme Partners rank one-to-one chats. A share needs an exported share object. The app infers your identity from the most frequent participant across at least two conversations. A tie disables outgoing attribution. Duplicate or changed names can affect results.
- **Humor and highlights.** Typed laughs need two consecutive “ja” or “ha” syllables. Emoji counts use individual symbols in outgoing text without shares. The quiz needs three symbols and a clear winner. Voice-note jokes vary with the count. Inbox overload needs 100 messages on one day. After hours needs at least 100 actions between midnight and 5 AM and at least 15% of all actions. The closing card selects up to four available highlights. Jokes are playful interpretations.

</details>

## For contributors

Only explicitly reviewed source paths are allowed by `.gitignore`. Keep exports, generated pages, screenshots and credentials private. The HTML can include personal names and audio. Never publish the entire working folder. Check the following before a commit. The second command should print nothing.

```sh
git status --short --untracked-files=all
git ls-files -- data output .venv
git diff --cached
```

Python tests use synthetic records. Run `python -m unittest discover -v`. GitHub Actions also checks JavaScript syntax and ignored files. For optional browser tests, generate a report, install Playwright with `npm install --no-save --package-lock=false playwright`, run `npx playwright install chromium`, then `node tests/browser.cjs`. Set `BROWSER_CHANNEL=msedge` to use installed Edge.

Independent project. Unaffiliated with Instagram, Meta or Spotify.
