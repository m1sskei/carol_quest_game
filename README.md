# v3.9 update

See [V3_9_PATCH_NOTES.md](V3_9_PATCH_NOTES.md) for the current fix and test limitations. The notes below refer to historical builds.

# v3.8 update

See [V3_8_PATCH_NOTES.md](V3_8_PATCH_NOTES.md) for current changes and validation. Historical notes below describe earlier builds.

# Carol Quest v3.4 — Christmas Worlds

Offline Windows arcade game. Start with `START_CAROL_QUEST.bat` (Node.js or Python already installed), open Chrome/Edge on localhost. No npm install or network required. Existing 11 recordings, lyric extractor, nine heroes, five hearts, percentage scoring and local leaderboard retained.

## Controls
UP/DOWN/ENTER select hero, map, song and confirm. Paskong Pinoy is reset as the default when the main menu opens. Five maps: Paskong Pinoy, Snowy Village, Santa's Workshop, Candy Cane Lane and Christmas City. Each has distinct obstacle art. The warning appears with the obstacle 2.5 song seconds before collision (wall-clock time changes with song key/speed). Appearance through exit stays within estimated singing windows. 

## Microphone
Choose Computer microphone and use headphones or a close-talk microphone to prevent speakers from being mistaken for a singer. Echo cancellation, noise suppression and the local playback-reference subtraction are enabled where available. During a scheduled challenge, absence of sufficient confirmed voiced samples is now a miss; confirmed correct octave-equivalent notes still earn full credit. A disconnected mic suspends judging and returns to the input screen. The old experimental bypass checkbox is hidden and no longer disables challenge penalties. Demo is for keyboard simulation only and cannot enter the leaderboard. All 11 charts remain estimated rather than manually verified; false judgments can still occur. Use Save Pitch Report to capture the reason for a collision, not your voice.

## Human voices only
Synthetic character and result speech has been removed. The game shows each hero's line as text and plays a human clip only after it has been recorded/imported in `VOICE_WORKSHOP.html` (Settings → Human character voice recording studio). Use a native Filipino speaker for Tala, Junjun and Aling Belen. Record different actors for distinct character voices. Save via Use in game; clips are stored on this browser's local server origin, so always use the same localhost address/port. If there is no recording, there is no spoken line. Result fanfare and written result are retained; no robotic announcer. No human recordings were supplied or included.

## Music
Bundled 58-second upbeat original arrangement of the public-domain Jingle Bells melody, with celesta, piano, guitar, bass, strings and percussion. Locally rendered to MP3; no music service needed.

## Known limitations
Simulated pitch tests cannot establish accuracy of live human singing, acoustic echo rejection, or exact timing of all chart notes. Lyrics extraction remains the v3.3 method, not a complete review of every lyric frame. The Windows launcher and actual ESP32 hardware were not executed in this environment. Use recordings you have rights to redistribute; the user-supplied karaoke media is retained for local use.

## Developer
`npm test` runs the automated tests with no dependencies. `node build-standalone.mjs` rebuilds the standalone HTML (local media assets are still required). `node server.mjs --open` starts the local game.

## v3.5 – Forgiving pitch and smoother Christmas Worlds

- Pinoy remains default; 8 maps with exclusive obstacles. New: Simbang Gabi Plaza,
  Paskong Baybayin, Enchanted Pine Forest.
- Provisional target pitch tolerance is ±115 cents; other charts minimum ±90 cents.
  A voiced deviation below 165 cents does not cause damage. A large error must
  accumulate at least 0.64 seconds, including a sustained run of 0.44 seconds and
  sufficient evidence; recovered in-tune singing is protected. Silence or no
  confirmed voiced pitch in an actual singing challenge still costs a life.
- Glyph processing runs in a Web Worker with a one-frame queue; sync fallback
  if workers are unavailable. Pitch track refresh limited to ~30 Hz; world rendering
  continues on requestAnimationFrame. Cached obstacle art and lower canvas pixel
  density cap reduce main-thread workload. No full FPS guarantee on target hardware.
- Human voice recordings can now be bundled as WAV or MP3 in public/voices/; no TTS
  or synthetic fallback. Existing personal recordings are preserved. No new actual
  spoken recordings included.
- Existing 11 karaoke recordings, leaderboard, ESP32 and offline launcher retained.
- Estimated melody charts unchanged. Actual human singing and full media playback
  must still be tested on target laptop; use headphones and Save Pitch Report if needed.


## v3.6 – Vocal-break timing and live microphone performance
- All 11 karaoke videos reprocessed at 5 samples/s for estimated moving-highlight
  intervals. The scheduler intersects these with candidate note runs; gaps longer
  than 240 ms split runs. Very short phrases may have no obstacles. Candidate
  note timing and highlight detection are estimates, not manually verified.
- A gate's complete lifetime fits inside a supported singing interval. Collision
  must be on an active target note, and current playback must still be singing.
  A frame arriving over 200 ms late cannot deduct a heart. Brief gaps do not show
  the large instrumental banner. Silence on a valid sustained challenge remains
  punishable; no deduction for insufficient collected microphone evidence.
- Pitch estimation and backing-track correlation run in a dedicated Web Worker
  with a one-request queue; capture timestamps compensate for processing delay.
  A sync fallback is retained if workers are unavailable. Lyrics are captured
  at 5 Hz, max 960px source width; pitch graph refreshes at ~12 Hz. The world
  still renders via requestAnimationFrame, at lower pixel density.
- Offline functionality, 11 videos, maps, characters and leaderboard retained.
- Tested on synthetic samples in Chromium, not real singing on target hardware.


## v3.7 – Audited source timing and fair collision rules
- All 11 original karaoke MP4s were sampled at 5 Hz. The new motion audit detects advancing highlights on pre-existing letter shapes, rather than simply detecting visible lyrics. `public/songs/*-motion-audit.json` contains the measured events and conservative intervals. The runtime intersects these with earlier highlight intervals and candidate-note windows.
- At least 1.0 real second of phrase lead-in and 1.1 real seconds of obstacle travel, including key-adjusted playback. An obstacle must enter and collide near actual measured highlight movement; no gate extends into an audited rest.
- Correct singing in either octave is accepted within ±145 cents on provisional charts. A severe pitch penalty requires at least 220 cents of error sustained with sufficient reliable evidence. Brief wrong notes, recovered pitch, chart breaths, uncertain microphone readings, and stale frames do not independently take hearts. A fully silent challenge can still take a life.
- The chart and actual vocal reference are not fully validated by human singers; uncertain windows intentionally have no obstacle. Feliz Navidad and Sa May Bahay have sparse valid obstacles, and very high adjusted keys can have none. The game still plays the full song.
- See `TIMING_AUDIT.md` for per-song counts and timestamps at default settings; `public/songs/timing-audit-v37.json` stores machine-readable schedule details. The existing offline media, maps, lyrics, characters, and leaderboard remain.
