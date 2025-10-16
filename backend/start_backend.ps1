# PowerShell script to start the backend with FFmpeg in PATH

Write-Host "Starting Noter.ai Backend Server..." -ForegroundColor Cyan
Write-Host ""

# Add FFmpeg to PATH for this session
$ffmpegPath = "C:\Users\Alisha Mathias\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.0-full_build\bin"
$env:Path += ";$ffmpegPath"

# Verify FFmpeg is available
Write-Host "Checking FFmpeg installation..." -ForegroundColor Yellow
try {
    $null = ffmpeg -version 2>&1
    Write-Host "FFmpeg found and working!" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "ERROR: FFmpeg not found!" -ForegroundColor Red
    Write-Host "Please run: winget install Gyan.FFmpeg" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Start the Python Flask server
Write-Host "Starting Flask server..." -ForegroundColor Cyan
Write-Host "Backend will be available at: http://localhost:5000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

python app.py

