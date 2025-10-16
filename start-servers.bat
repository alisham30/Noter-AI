@echo off
echo Starting Noter.ai Application...
echo.

REM Add FFmpeg to PATH
set PATH=%PATH%;C:\Users\Alisha Mathias\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.0-full_build\bin

REM Start Backend
echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && python app.py"

REM Wait a bit for backend to start
timeout /t 5 /nobreak

REM Start Frontend
echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo Both servers are starting!
echo Backend: http://localhost:5000
echo Frontend: Will open automatically
echo.
pause

