@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js 22 or newer is required. Download it from https://nodejs.org
 pause
 exit /b 1
)
if not exist "tools\yt-dlp.exe" (
 powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\update-engine.ps1"
 if errorlevel 1 (pause & exit /b 1)
)
start "" /b powershell -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process 'http://127.0.0.1:4173/'"
node server.mjs
pause
