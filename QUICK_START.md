# 🚀 Quick Start Guide - Noter.ai

## Current Issues Fixed ✅

1. ✅ Multiple GoTrueClient instances
2. ✅ "process is not defined" error  
3. ✅ Source map errors
4. ✅ Invalid Refresh Token
5. ✅ YouTube conversion (simplified to yt-dlp only)
6. ✅ Connection refused errors

## To Use YouTube Processing: Install FFmpeg

### Windows (Choose ONE method):

**Option 1 - Easiest (Windows 10/11):**
```bash
winget install FFmpeg
```

**Option 2 - Manual:**
1. Download: https://www.gyan.dev/ffmpeg/builds/ (get essentials.zip)
2. Extract to `C:\ffmpeg`
3. Add `C:\ffmpeg\bin` to System PATH
4. Restart terminal

**Option 3 - Chocolatey:**
```bash
choco install ffmpeg
```

### Verify Installation:
```bash
ffmpeg -version
```

You should see version information, not an error.

---

## Start the Application

### 1. Start Backend (Required)
```bash
cd noter.ai/backend
python app.py
```

**Look for this message:**
```
FFmpeg is installed and available
* Running on http://0.0.0.0:5000/
```

If you see "FFmpeg is NOT installed!" warning, install FFmpeg first (see above).

### 2. Start Frontend (Required)
Open a **new terminal**:
```bash
cd noter.ai
npm run dev
```

**Look for:**
```
Local: http://localhost:5173/
```

### 3. Open Browser
Go to: http://localhost:5173

---

## Test YouTube Processing

1. **Login** to your account
2. Go to **"Transcribe Service"** page
3. Paste any YouTube URL (e.g., `https://youtube.com/watch?v=...`)
4. Click **"Generate"**
5. Wait for processing (may take 1-2 minutes)
6. Check **"History"** page for your notes

---

## Common Errors & Solutions

### ❌ "Cannot connect to backend server"
**Solution:** Make sure Python backend is running:
```bash
cd noter.ai/backend
python app.py
```

### ❌ "FFmpeg is required..."
**Solution:** Install FFmpeg (see above), then restart backend:
```bash
# Press Ctrl+C to stop
python app.py  # Start again
```

### ❌ "process is not defined"
**Solution:** Create `.env` file in `noter.ai/` folder:
```env
VITE_OPENAI_API_KEY=your_key_here
VITE_ASSEMBLYAI_API_KEY=your_key_here
```
Then restart frontend (`npm run dev`).

### ❌ Source map errors on startup
**Solution:** Already fixed! If you still see them, run:
```bash
cd noter.ai
npm run dev
```

---

## API Keys Required

Create `.env` file in `noter.ai/` directory:

```env
# Get from: https://platform.openai.com/api-keys
VITE_OPENAI_API_KEY=sk-proj-...

# Get from: https://www.assemblyai.com/
VITE_ASSEMBLYAI_API_KEY=...
```

**Then restart frontend server!**

---

## Troubleshooting Checklist

Before asking for help, verify:

- [ ] Backend is running (`python app.py` in `noter.ai/backend`)
- [ ] Frontend is running (`npm run dev` in `noter.ai`)
- [ ] FFmpeg is installed (`ffmpeg -version` works)
- [ ] Backend shows "FFmpeg is installed and available"
- [ ] `.env` file exists with API keys
- [ ] Frontend restarted after creating `.env`
- [ ] You're logged into the app
- [ ] YouTube URL is valid and public

---

## File Structure Overview

```
noter.ai/
├── .env                          # ⚠️ CREATE THIS (API keys)
├── backend/
│   ├── app.py                    # Python Flask server
│   └── requirements.txt          # Python dependencies
├── src/
│   ├── pages/
│   │   └── TranscribeService.jsx # YouTube processing UI
│   ├── components/
│   │   └── OpenAIChat/
│   │       └── OpenAI.jsx        # AI notes generation
│   └── supabaseClient.js         # Supabase config (FIXED)
│
└── Documentation:
    ├── QUICK_START.md           # ← You are here
    ├── INSTALL_FFMPEG_WINDOWS.md # Detailed FFmpeg guide
    ├── YOUTUBE_SETUP.md          # YouTube processing details
    ├── SETUP.md                  # Full setup guide
    └── FIXES_APPLIED.md          # What was fixed
```

---

## Need More Help?

📖 **Detailed Guides:**
- FFmpeg installation: `INSTALL_FFMPEG_WINDOWS.md`
- YouTube setup: `YOUTUBE_SETUP.md`
- Complete setup: `SETUP.md`
- What was fixed: `FIXES_APPLIED.md`

🐛 **Still having issues?**
1. Check backend terminal for error logs
2. Check browser console (F12) for frontend errors
3. Verify all checklist items above
4. Try restarting both servers

---

## Success! 🎉

When everything is working, you should be able to:
- Upload video files and get transcriptions
- Process YouTube videos (with FFmpeg installed)
- Generate AI notes automatically
- View all your transcriptions in History
- No more console errors!

**Happy note-taking! 📝**

