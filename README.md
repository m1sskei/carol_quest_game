# Carol Quest v5.11.0 — Paskong Pinoy Arcade

Latest changes: see `RELEASE_NOTES_v5.11.0.txt` (ESP32 menu navigation, visible song-load errors, karaoke panel without the grey box, live world previews, new results screen).

## Start on Windows
1. Extract this ZIP into a new folder. Do not merge it with an older Carol Quest folder.
2. Close any older Carol Quest game/server windows.
3. Double-click `START_CAROL_QUEST.bat`.
4. Keep the launcher window open while playing.

The launcher uses Windows PowerShell by default, with Python and Node.js fallbacks. No npm install or internet connection is required. There is one visible Windows launcher: `START_CAROL_QUEST.bat`.

## v5.5 final audit fixes
- Removed the top microphone badge; the input choice remains on the setup screen.
- Compact character, map and song cards with consistent readable text.
- Removed the decorative symbol from the Start button; all buttons share a restrained hover/focus glow.
- World selection changes only the map atmosphere. Filipino barangay, parol, sari-sari store, bibingka/puto-bumbong stalls, children and family remain visible in every world.
- Song preview uses the bundled MP3 files rather than attempting to play an MP4 container as audio-only.
- Song loading tries the karaoke MP4 first and falls back to the matching MP3 if the video cannot be opened.
- Start can initiate microphone connection instead of silently doing nothing when the mic is not connected; audio initialization errors are shown on screen.
- Media is muted-pre-rolled before the countdown, then reset to zero and unmuted on the game clock.
- The karaoke video element reuses its cached Web Audio media source on retries and subsequent songs; browsers reject creating a second source for the same element.
- Microphone pitch detection still works if optional playback-reference analysis is unavailable.
- Lives counter is constrained to its HUD box and cannot spill across its border.
- Preserved 11 karaoke videos, 12 MP3 files including the menu soundtrack, 9 character voice recordings, all 8 map themes, song charts and ESP32 controls.
- PowerShell, Python and Node local servers retain HTTP byte-range support.

## Controls
Use UP / DOWN to select and ENTER to confirm. On the input screen, Start can request microphone access if it has not already been connected. Headphones help prevent backing-track leakage into the microphone. Demo mode is for practice and is not ranked.

## Validation
- `npm test` runs the core and regression tests.
- `node build-standalone.mjs` rebuilds the playable HTML from source.
- Actual microphone permission, browser autoplay, Windows launcher and ESP32 still require on-device testing.
