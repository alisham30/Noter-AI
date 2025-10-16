# Install FFmpeg on Windows - Quick Guide

FFmpeg is required to download audio from YouTube videos using yt-dlp.

## Option 1: Using winget (Easiest - Windows 10/11)

Open PowerShell or Command Prompt and run:

```bash
winget install FFmpeg
```

After installation, **restart your terminal and the Python backend server**.

---

## Option 2: Manual Installation

### Step 1: Download FFmpeg

1. Go to: https://www.gyan.dev/ffmpeg/builds/
2. Download **ffmpeg-release-essentials.zip** (NOT the "full" version, essentials is enough)
3. Extract the ZIP file to a location like: `C:\ffmpeg`

### Step 2: Add to System PATH

1. Open **System Properties**:
   - Press `Windows + R`
   - Type: `sysdm.cpl` and press Enter

2. Click **Advanced** tab → **Environment Variables**

3. Under **System variables**, find and select **Path**, then click **Edit**

4. Click **New** and add: `C:\ffmpeg\bin`
   (Replace `C:\ffmpeg` with wherever you extracted FFmpeg)

5. Click **OK** on all windows

### Step 3: Verify Installation

Open a **new** PowerShell or Command Prompt window and run:

```bash
ffmpeg -version
```

You should see FFmpeg version information. If you see an error, make sure:
- The PATH was added correctly
- You opened a NEW terminal (restart won't pick up PATH changes)
- The `bin` folder contains `ffmpeg.exe`

### Step 4: Restart Backend Server

Stop the Python backend (Ctrl+C) and start it again:

```bash
cd noter.ai/backend
python app.py
```

You should see: **"FFmpeg is installed and available"** in the startup logs.

---

## Option 3: Using Chocolatey (if you have it installed)

```bash
choco install ffmpeg
```

---

## Troubleshooting

### "ffmpeg is not recognized..."
- Make sure you added the `bin` folder to PATH, not the root folder
- Restart your terminal after adding to PATH
- Try logging out and back in to Windows

### "FFmpeg is NOT installed!" in backend logs
- Close and restart the Python backend server after installing FFmpeg
- Run `ffmpeg -version` in the same terminal where you run `python app.py`

### Still not working?
1. Verify PATH: Open Command Prompt and run `echo %PATH%`
2. Check that it includes your FFmpeg bin folder
3. Make sure `ffmpeg.exe` exists in that folder

---

## After Installation

Once FFmpeg is installed:
1. Restart the Python backend server
2. Try uploading a YouTube video URL
3. The app will download the audio and transcribe it

Note: Most educational YouTube videos have captions, so FFmpeg may not always be necessary. However, having it installed ensures all videos will work.

