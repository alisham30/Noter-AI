# Refresh environment PATH to include FFmpeg
$env:Path = [Environment]::GetEnvironmentVariable("Path", "User") + ";" + [Environment]::GetEnvironmentVariable("Path", "Machine")

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "Starting Noter.ai Backend Server with FFmpeg" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

# Test if FFmpeg is available
$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
if ($ffmpeg) {
    Write-Host "✓ FFmpeg found at:" $ffmpeg.Source -ForegroundColor Green
} else {
    Write-Host "✗ WARNING: FFmpeg not found in PATH!" -ForegroundColor Red
    Write-Host "  YouTube audio processing will not work!" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Starting Python backend..." -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Start the backend
python app.py

