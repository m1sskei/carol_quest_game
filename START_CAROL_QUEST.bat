@echo off
setlocal
cd /d "%~dp0"
title Carol Quest - Christmas Arcade
where node >nul 2>nul
if not errorlevel 1 (
  node server.mjs --open
  goto :end
)
where py >nul 2>nul
if not errorlevel 1 (
  start "" "http://127.0.0.1:8765/"
  py -3 -m http.server 8765 --bind 127.0.0.1
  goto :end
)
where python >nul 2>nul
if not errorlevel 1 (
  start "" "http://127.0.0.1:8765/"
  python -m http.server 8765 --bind 127.0.0.1
  goto :end
)
echo Node.js or Python was not found. Opening standalone game instead.
echo For ESP32 USB mode install Node.js LTS and run this launcher again.
start "" "%~dp0CAROL_QUEST_PLAY.html"
:end
pause
