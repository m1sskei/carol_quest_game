# Carol Quest v3.3 — Paskong Pinoy Arcade

Run `START_CAROL_QUEST.bat` in the extracted folder. Use the same browser and localhost URL every time for persistent scores. No internet or npm install is required if Node.js or Python is installed. Chrome/Edge + headphones are recommended for real microphone input.

## What's new
- Obstacle approach, collision and exit all fit within the same conservative karaoke-highlight window. All eleven recordings were analyzed at 5 fps from beginning to end; this is a heuristic, not human-verified vocal boundaries.
- Larger Filipino obstacles, brighter ground markers, smoother high-contrast lyric rendering. Joy to the World, Jingle Bells, Twelve Days and Sana Ngayong Pasko use source-specific color masks. Video stays hidden.
- Percent score = correctly sung evaluated time / (correct + confidently incorrect + confirmed missing time). Uncertain readings are reported separately; they do not automatically reduce the percentage. Silent sections and instrumentals are distinguished. Scores only cover candidate notes, not a validated full vocal transcription.
- Every non-demo evaluated run is saved locally. Enter your name after the result, or use ARCADE INPUT for three-button name entry. Completed runs with at least 60% reading certainty appear in ranked scores; other runs appear separately. The leaderboard can filter by song. Scores from estimated charts are explicitly provisional.
- Main menu UP/DOWN/ENTER can select the leaderboard, settings or play. During leaderboard UP/DOWN filters songs and ENTER goes back.
- Same local songs, nine characters, voice lines, Filipino scenery and ESP32 firmware as v3.2. Real microphone echo rejection, hardware and full-song musical accuracy still need testing.
- Local server now streams byte ranges for large media and serves the voice workshop.

## Controls
UP/DOWN: navigate. ENTER/OK: confirm. During the name entry, use UP/DOWN to choose a letter, ENTER to append; select DONE to save (UP from A wraps to DONE). A regular laptop keyboard can type the name directly in the result screen.

## Important
Do not distribute recordings or videos on a public GitHub repo without the necessary permissions. Files provided for this project are retained locally. For accuracy troubleshooting, save a Pitch Report from the results screen. It includes note timings and detected frequencies but not raw voice recordings.


## Earlier notes (v3.2 and prior)
# Carol Quest v3.1 — Paskong Pinoy

Extract the entire ZIP. Double-click START_CAROL_QUEST.bat (Windows). Node.js or Python, if already installed, serves the game locally without internet or npm install. Use Chrome or Edge for microphone and ESP32. Keep the public folder alongside the game. If no server runtime is installed, the launcher opens the standalone HTML; browser permissions for local files can vary.

UP/DOWN selects a character, song or microphone mode; ENTER confirms. The selected character animates and the selected song previews automatically. Select Demo and hold SPACE to simulate correct pitch, or connect your microphone and sing. Five lives, pitch indicator, melody track, obstacle scoring and instrumental countdown are included.

## Karaoke synchronization
All 11 supplied karaoke videos are bundled. The video is the single playback clock and provides both original karaoke audio and moving highlighted lyrics. Original instrumental MP3s are also retained. The All I Want for Christmas Is You video is approximately 271 seconds vs 234 seconds for the original MP3; the video arrangement is authoritative. The vocal MP3 references are analysis inputs, not played or distributed in the game.

## Pitch and scoring
All 11 have provisional pitch charts. Vocal recording harmonic estimates are aligned to karaoke audio via chroma matching, with candidate active intervals based on video highlight analysis. Two harmonic estimators must agree on pitch class before a note is used. This is a heuristic, not true isolated-vocal transcription or human-verified accuracy. Candidate notes are sparse and may be wrong, particularly for differing arrangements. The challenge is enabled by default; disable Beta challenge in Settings to avoid life loss while evaluating charts. Provisional scores are marked beta and not saved as verified high scores. Instrumental intervals are estimates and need review.
Octave-equivalent pitches are accepted. To sing in another musical key use the key adjustment (-5 to +5 semitones); audio and reference notes shift together, and playback speed also changes. Original media timestamps stay synchronized. Pitch detection requires a detectable voice signal, but loudness does not determine score. Headphones are recommended to reduce backing-track leakage.

## Offline and development
All playback assets are local. No streaming/API/CDN needed. Voice announcement needs a local English system voice. ESP32 firmware remains included and requires physical-board testing.
Run `node --test` for core tests, `node build-standalone.mjs` to rebuild, and `node server.mjs --open` to launch. Chart files and batch analysis report are under public/songs; CHART_WORKSHOP.html can help review or replace charts.

## Rights
The uploaded media are included for local use. Do not distribute or push third-party songs/videos to a public repository without permission. The menu music is a locally rendered public-domain melody.


## v2.7 — Gameplay-first arcade layout
- The world fills the playable area. The original MP4 is hidden and provides the audio clock; only its foreground lyric glyphs are extracted and recolored on an independent karaoke rail. The original video, graphics and logos are not intentionally shown. This method preserves the source's timing but can miss dim letters or retain fragments of decorative graphics; it is not an editable text transcription.
- Six original short character lines are bundled as local WAV files generated using eSpeak with different voice variants, pitches and rates. No network voice service is required. Changing selection interrupts the previous clip.
- Provisional obstacle groups are clipped at estimated instrumental boundaries. They can be seen approaching before the collision; actual melody and rest charts remain provisional. The nine core tests and the sampled Jingle Bells lyric rendering are not a live vocal calibration.
- Use START_CAROL_QUEST.bat (Node or Python recommended) with all folders intact, including public/voices and public/songs.

## v2.8 — fairer pitch and obstacle update
- Only the 11 existing recordings remain. The original hidden karaoke source and lyric rail are unchanged.
- Settings is available on the main menu; the global header is hidden during the quest.
- Christmas light strand: green for a matching pitch, red after a sustained detected mismatch, gold/neutral for a rest or uncertain input.
- Octave matching follows the Settings toggle. Neighbouring notes are accepted briefly at transitions; configurable latency remains in Settings. New installs default to 110 ms; saved settings are retained.
- Obstacle collision uses time-weighted evidence instead of an average of all per-note hit ratios. Short errors and unclear mic input do not consume lives; unknown input earns no score points. A sustained in-tune run protects the player. Provisional charts require stronger evidence to remove a life. A green light at judgment protects the player.
- Obstacles are spaced at least 2.35 source seconds apart, have five new layered designs and move at a fixed speed; the character jumps near a successful collision.
- IMPORTANT: Reference charts and instrumental regions are still the same automatically estimated charts from v2.7, not independently verified note by note. A wrong reference can still give a wrong judgment. Use headphones to reduce backing track bleed; adjust latency/key in Settings if needed. The actual human singing/ESP32 test remains pending.

## v2.9 — Paskong Pinoy
Original offline vector scenery: capiz houses, barangay sari-sari store, church, palms, animated parol, banderitas and caroling children. Gameplay uses parallax layers and warm sparkles, with the same v2.8 pitch/obstacle engine, eleven songs and local voices. No new external assets or dependencies.

## v2.9 — Paskong Pinoy
- Original animated barangay scenes in main menu, character and song select, ready screen and gameplay: capiz windows, church, palms, sari-sari store, bibingka stall, banderitas, swinging parol, and children caroling. Gameplay parallax and lantern glow respond to pitch feedback.
- Three additional heroes: Tala (parol maker), Junjun (caroler), and Aling Belen (bibingka vendor). Nine heroes in total; Tala is the initial selection. Original pixel sprites and distinct locally synthesized WAV voice lines. Filipino speech pronunciation is approximate (eSpeak Indonesian-based phonetic voices), not native voice acting.
- Bayong and coconut replace winter-themed ice and snowball artwork; obstacle timing and scoring are unchanged from v2.8.
- All 11 recordings, lyric rail, pitch charts, keyboard controls, settings and ESP32 firmware retained. Visual-only update; no new claim of pitch accuracy.

## v3.0 — Paskong Pinoy gameplay polish
- Per-recording lyric masks and connected-component filtering, with brighter foreground and a responsive 126–166px lyric panel. The source video remains hidden and its playback clock controls the displayed glyphs. Estimated instrumental intervals no longer hide visible lyrics.
- Majority-based gate decisions: a short correct streak no longer overrides predominantly off-key evidence. Unclear input alone does not remove lives. The challenge option must be enabled (default). The provisional melody charts are unchanged.
- A continuous 0.62-second jump after each safe/resolved obstacle and continued obstacle movement through the lane.
- Filipino obstacle designs: lechon, bayong, bilao of bibingka, puto bumbong steamer, aguinaldo. Background adds a puto bumbong stall, more prominent church and varied parol silhouettes.
- Three Filipino heroes now use Tagalog-only lines and bundled offline synthesized WAV voices. Pronunciation is approximate, not native voice acting.
- Audited 33 sampled video frames across the 11 songs; this is not an exhaustive review, and individual glyphs/decorations may still be imperfect.


## v3.1 — microphone and score fix
- Use `START_CAROL_QUEST.bat` and Chrome/Edge on localhost. No internet needed.
- Select Computer microphone (not Demo and not Stereo Mix). Use headphones or earphones to avoid speaker bleed. Echo cancellation and noise suppression are requested from the browser. For local HTTP video, a playback reference analyser also rejects/subtracts strongly correlated sound captured by the microphone. This is not guaranteed vocal isolation; room acoustics and device behavior vary.
- Singing windows now distinguish valid pitch, sustained off-key pitch, missing voice, and disconnected input. Sustained silence loses lives; no points for silence. Instrumental windows are safe. Disconnection returns to input setup rather than recording a fake result. Gameplay hit/dodge tones are muted in laptop microphone mode to prevent their own pitches from being scored.
- Both HUD and results use the same time-weighted in-tune fraction across evaluated singing windows. Within-tolerance notes receive full credit. Results show voiced pitch accuracy and voice coverage separately; early-ended games show partial performance. A complete 100% in-tune performance against the candidate chart scores 100. Merely keeping five lives does not imply every note was correct.
- The eleven pitch charts remain provisional; this update fixes input and scoring, not the underlying melody transcription. A real singer can still disagree with an incorrect candidate note.
- Filipino lines are now shorter and use a local Filipino/Tagalog speech voice if one is installed. Otherwise the bundled WAVs are stress-adjusted synthesized approximations, not native recordings. Settings → Filipino voice recording studio lets you record authentic voices offline and save them for this browser or download the WAVs. Recordings are local to the browser origin. No upload to the Internet.

## v3.2 — vocal detection and fair collisions
- The eleven melody charts remain provisional. This version does not pretend to correct an inaccurate melody transcription. No new external dependencies or assets.
- A quiet periodic voice is accepted down to a lower signal floor; browser noise suppression is disabled to avoid suppressing singing, while echo cancellation and playback rejection remain enabled. Use wired headphones or earphones to minimize acoustic bleed.
- A non-silent but unrecognized signal is classified as uncertain, not confirmed silence. Uncertain input earns zero score credit but cannot alone cause a hit. Sustained confirmed silence and sustained clear off-key pitch can still remove lives.
- Candidate chart transitions have a wider timing margin (260 ms, compared with 140 ms previously), and at least 85 cents tolerance; sustained semitone errors outside the transition window remain wrong. Octave matching remains enabled by default. The current in-tune run protects against an earlier miss when the lights are green at the collision. Damage now requires more sustained evidence, and is more conservative for provisional charts. This is deliberately less punitive, not proof of correct melody transcription.
- On the results screen, Save Pitch Report exports a local JSON file with timestamps, expected and detected notes/frequencies, microphone confidence, echo flags, and gate decisions. It does not contain recorded voice audio. Share that file to diagnose chart or input errors if they persist. The report works offline.
- Score still credits matching evaluated time; uncertain and silent time receive no credit. Reading certainty is also displayed. A perfect run against the chart scores 100. All 11 original tracks, visuals and hardware files remain.

- Noche Buena family scenery includes parents, lola, children, bibingka and puto bumbong, with animated waves. Banderitas have individual spacing and follow the hanging cord. Both menu and gameplay render these local assets behind the playable lane.
