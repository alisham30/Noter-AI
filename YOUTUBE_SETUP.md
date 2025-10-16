# YouTube Video Processing Setup

## Current Status

✅ **Backend simplified to use yt-dlp only** (as requested)  
⚠️ **FFmpeg is REQUIRED** for YouTube audio download with yt-dlp  
✅ **Backend will check for FFmpeg on startup and show clear warnings**

---

## Quick Start

### 1. Install FFmpeg (REQUIRED)

**Easiest method** - Run this in PowerShell:
```bash
winget install FFmpeg
```

**Alternative**: See `INSTALL_FFMPEG_WINDOWS.md` for detailed manual installation steps.

### 2. Restart Backend Server

After installing FFmpeg:
```bash
# Stop current server (Ctrl+C in the backend terminal)
cd noter.ai/backend
python app.py
```

You should see:
```
FFmpeg is installed and available
```

If you see warnings about FFmpeg not being installed, follow the installation guide.

### 3. Test YouTube Processing

1. Go to your app: http://localhost:5173
2. Navigate to "Transcribe Service"
3. Paste any YouTube URL
4. Click "Generate"

The app will:
- Download audio using yt-dlp + FFmpeg
- Upload to your storage
- Transcribe using AssemblyAI
- Generate notes using OpenAI
- Save everything to your account

---

## How It Works Now

### YouTube Processing Flow (yt-dlp only):

```
YouTube URL
    ↓
Check FFmpeg installed?
    ↓ YES
Download audio (yt-dlp + FFmpeg)
    ↓
Upload to Supabase (audio-files bucket)
    ↓
Transcribe with AssemblyAI
    ↓
Save transcript (summarized-text bucket)
    ↓
Generate notes with OpenAI
    ↓
Save notes (notes bucket)
    ↓
Redirect to History page
```

---

## Error Messages You Might See

### "Cannot connect to backend server"
**Solution**: Make sure the Python backend is running:
```bash
cd noter.ai/backend
python app.py
```

### "FFmpeg is required to download audio from YouTube videos"
**Solution**: Install FFmpeg using one of the methods in `INSTALL_FFMPEG_WINDOWS.md`, then restart the backend server.

### "Failed to process YouTube video"
**Possible causes**:
- FFmpeg not in PATH
- Invalid YouTube URL
- Video is private/unavailable
- Network issues

**Solution**: 
1. Verify FFmpeg: Open terminal and run `ffmpeg -version`
2. Restart backend server after installing FFmpeg
3. Try a different YouTube URL
4. Check backend terminal for detailed error logs

---

## Backend API Endpoint

### POST `/convert-youtube`

**Request**:
```json
{
  "url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

**Headers**:
```
Authorization: Bearer <supabase_token>
Content-Type: application/json
```

**Success Response**:
```json
{
  "success": true,
  "message": "Successfully converted YouTube video to audio!",
  "url": "https://...supabase.co/.../audio.mp3",
  "filename": "video_title.mp3"
}
```

**Error Response** (FFmpeg not installed):
```json
{
  "error": "FFmpeg is required...",
  "ffmpeg_required": true
}
```

---

## Dependencies

The backend requires these Python packages (already in `requirements.txt`):

- `yt-dlp==2024.12.23` - YouTube video download
- `openai==1.12.0` - AI note generation
- `flask` - Web server
- `supabase` - Cloud storage
- `moviepy` - Video processing
- `youtube-transcript-api` - Fallback transcript fetching

**System dependency**:
- **FFmpeg** - Required by yt-dlp for audio extraction

---

## Troubleshooting Checklist

- [ ] Backend server is running (`python app.py`)
- [ ] Frontend dev server is running (`npm run dev`)
- [ ] FFmpeg is installed (`ffmpeg -version` works)
- [ ] Backend shows "FFmpeg is installed and available" on startup
- [ ] `.env` file has `VITE_ASSEMBLYAI_API_KEY` and `VITE_OPENAI_API_KEY`
- [ ] You're logged into the app
- [ ] YouTube URL is valid and video is public

---

## For Developers

### To test if FFmpeg is available in Python:
```python
import shutil
if shutil.which('ffmpeg'):
    print("FFmpeg found!")
else:
    print("FFmpeg not found")
```

### Backend startup checks:
The backend now automatically checks for FFmpeg on startup and logs a warning if it's missing. This helps catch the issue before users try to process videos.

### Simplified architecture:
- Removed dual-tier transcript approach
- Single path: yt-dlp → audio → transcription
- Clear error messages when FFmpeg is missing
- No fallback confusion

---

## Next Steps

1. **Install FFmpeg** - See `INSTALL_FFMPEG_WINDOWS.md`
2. **Restart backend** - `python app.py` in `noter.ai/backend`
3. **Try a YouTube video** - Any public video URL
4. **Check your History** - Notes will appear there after processing

If you still have issues, check the backend terminal logs for detailed error messages.

