#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
if command -v node >/dev/null 2>&1; then
  node server.mjs --open
elif command -v python3 >/dev/null 2>&1; then
  echo "Open http://127.0.0.1:8765/ in Chrome or Edge"
  python3 -m http.server 8765 --bind 127.0.0.1
else
  echo "Install Node.js LTS or open CAROL_QUEST_PLAY.html for demo mode."
fi
