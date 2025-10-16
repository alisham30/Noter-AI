@echo off
echo ============================================================
echo Starting Noter.ai Backend with FFmpeg Support
echo ============================================================
echo.

cd /d "%~dp0backend"

rem Refresh PATH to include FFmpeg
set PATH=%PATH%;C:\ffmpeg\ffmpeg-8.0-essentials_build\bin

echo Testing FFmpeg...
where ffmpeg >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] FFmpeg is available
) else (
    echo [ERROR] FFmpeg not found!
)

echo.
echo Starting Python backend...
echo ============================================================
echo.

python app.py

