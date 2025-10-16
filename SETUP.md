# Setup Guide for Noter.ai

## Environment Variables

To use the AI notes generation feature, you need to set up API keys.

### Frontend Setup (.env file)

1. **Create a `.env` file** in the `noter.ai` directory (at the root level, same location as `package.json`)

2. **Add the following content** to your `.env` file:

```env
# OpenAI API Key for AI notes generation
# Get your API key from: https://platform.openai.com/api-keys
VITE_OPENAI_API_KEY=your_actual_openai_api_key_here

# AssemblyAI API Key for transcription
# Get your API key from: https://www.assemblyai.com/
VITE_ASSEMBLYAI_API_KEY=your_actual_assemblyai_api_key_here
```

3. **Get your API Keys**:
   - **OpenAI**: Visit https://platform.openai.com/api-keys
   - **AssemblyAI**: Visit https://www.assemblyai.com/
   - Sign in or create accounts
   - Create new API keys
   - Copy the keys and paste them in your `.env` file

4. **Restart the development server** after creating the `.env` file

### Backend Setup

The backend requires Python 3.7+ and several packages. The OpenAI API key is currently hardcoded in `backend/app.py` but should be moved to environment variables.

#### Install Backend Dependencies:

```bash
cd noter.ai/backend
pip install -r requirements.txt
```

#### Run the Backend Server:

```bash
python app.py
```

The server will start on `http://localhost:5000`

## Optional: FFmpeg Installation (for YouTube audio download)

**Note**: FFmpeg is only needed if you want to download YouTube videos as audio when transcripts aren't available. The app will try to fetch transcripts directly first (which is faster and doesn't require FFmpeg).

### Windows:
1. Download FFmpeg from: https://www.gyan.dev/ffmpeg/builds/
2. Extract the ZIP file
3. Add the `bin` folder to your system PATH
4. Verify installation: `ffmpeg -version`

### macOS:
```bash
brew install ffmpeg
```

### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install ffmpeg
```

## Running the Application

1. **Start the Backend**:
```bash
cd noter.ai/backend
python app.py
```

2. **Start the Frontend** (in a new terminal):
```bash
cd noter.ai
npm install  # if you haven't already
npm run dev
```

3. **Access the App**:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000

## Important Notes

- The `.env` file should **NOT** be committed to version control (it's already in `.gitignore`)
- Make sure to use the `VITE_` prefix for frontend environment variables in Vite projects
- The development server must be restarted after changing environment variables
- YouTube transcription will try to fetch transcripts directly first (faster) before downloading audio

## Fixed Issues

This setup resolves the following errors:
- ✅ "Multiple GoTrueClient instances detected" - Fixed by using a single Supabase client instance
- ✅ "process is not defined" - Fixed by using `import.meta.env` instead of `process.env`
- ✅ Source map errors - Fixed by removing corrupted source maps and updating Vite config
- ✅ "Invalid Refresh Token" - Fixed by properly configuring the Supabase client with unique storage key
- ✅ "Failed to download YouTube audio" - Fixed by using YouTube Transcript API first, with audio download as fallback

