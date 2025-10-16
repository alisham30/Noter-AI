@echo off
echo Starting Noter.ai Backend Server...
echo.

REM Add FFmpeg to PATH
set "PATH=%PATH%;C:\Users\Alisha Mathias\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.0-full_build\bin"

REM Verify FFmpeg is available
echo Checking FFmpeg installation...
ffmpeg -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: FFmpeg not found!
    echo Please run: winget install Gyan.FFmpeg
    pause
    exit /b 1
)

echo FFmpeg found!
echo.
echo Starting Flask server...
echo.

REM Start the Python Flask server
python app.py

pause

