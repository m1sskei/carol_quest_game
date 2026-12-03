# Carol Quest 5.12.1 — Exhibit Stability & Polish

- Free access: all 17 carolers and 12 maps available immediately. Achievements are informational only; no star gates. A new leaderboard entry starts with PLAYER instead of the previous name. Next player returns to a fresh selection flow.
- Shared shaded vector character renderer, with distinct costumes, props and an airborne pose. Ground/landing animation uses squash and stretch.
- Visible, independent moving parols and walking figures on alternate maps; faster parallax on all worlds. Map preview uses cached static thumbnails and 25 FPS canvas updates after a 260 ms transition.
- Confirmed accepted pitch evidence takes priority over older errors. MISS needs sustained, reliable severe detuning or absence and can only be applied at a displayed obstacle's contact. Green/current matching voice, uncertain input, rests and delayed frames protect lives. Accepted challenges may launch a jump up to 480 ms before contact. Obstacle rendering continues across the launch rather than teleporting.
- Compact results: responsive card with fixed actions and scrollable details if needed.
- Same points, 5 lives, single difficulty and bundled recordings. No ESP32 firmware changes.

Testing: see TESTING_v5.12.1.txt. Audio chart references are provisional; a real mic, ESP32, and full-song exhibit rehearsal are still necessary.

---

# Carol Quest v5.11.1 — Paskong Pinoy Arcade

Latest changes: see `RELEASE_NOTES_v5.11.1.txt` (ESP32 menu navigation, visible song-load errors, karaoke panel without the grey box, live world previews, new results screen).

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

## v5.11.2 — Four-grade scoring and map carousel
- Only PERFECT (+100), GREAT (+75), GOOD (+40) and MISS (-20, one life) are shown.
- The final score is the same net points shown in the HUD; stars and leaderboard rank use the percentage of judged gate points. Pitch diagnostics remain in the optional report.
- Brief slips, breaths, rests and unavailable input are protected without a fifth rating or penalty. Confirmed sustained errors still miss.
- World selection is horizontal, with smaller previous/next cards, a live center preview, clickable side cards, arrows and keyboard left/right (ESP32 UP/DOWN also supported). Wraps at either end.
- New leaderboard/high-score storage keys prevent mixing old percentage scores with the new points. Old data stays in its original local storage keys.

## v5.11.3 — Consistent misses and microphone noise rejection
- A MISS is an obstacle collision event, not a live pitch warning. Each confirmed MISS subtracts exactly 20 points and one heart; points may go below zero. Results retain signed points and percentage/stars remain bounded at zero.
- The game records which obstacles were actually drawn. Unseen, expired, instrumental, or stale-input collisions cannot generate a MISS. No repeat deductions for the same obstacle.
- Live feedback now says SING NOW! when no clear singing is detected, or ADJUST YOUR PITCH for sustained off-key input. Brief slips retain the existing grace period. Short, almost entirely silent obstacle windows can still be judged.
- Browser microphone processing uses requested browser echo cancellation and noise suppression, playback-reference echo cancellation, a 75 Hz high-pass / 3.2 kHz low-pass, an adaptive noise floor, and a periodic pitch-confidence gate. It is not speaker identification or AI vocal separation. Headphones and a close mic remain recommended; other voices or tonal sounds can still be picked up. ESP32 input is not subjected to this browser audio filter.
- v3 leaderboard/high score storage keys isolate signed scoring from earlier releases.


# Carol Quest v5.11.4 — Unified Holiday UI

- Shared forest-green, cream and gold theme, typography, card geometry and navigation across Home, Caroler, Map, Song, Get Ready and results.
- Horizontal selection decks have matching dimensions and visible previous/next cards.
- Results use a responsive action grid and vertical scrolling when necessary; buttons do not overlap.
- Live singing guidance and obstacle awards are separate. A grade is displayed only from the existing obstacle judge, remains visible for its 1.4-second award period, and is not replaced by a rest message.
- Sustained silence prompts Sing now; sustained off-key prompts Adjust your pitch. Brief changes are tolerated; recovery clears the warning quickly.
- Existing scoring, lives, noise filtering, charts, songs, and hardware integration are unchanged.

Verification: 6/6 new Node tests; 95/112 full Node suite. Chromium rendered six screens at 1280x720, 390x844, 800x500: no overlapping buttons or horizontal overflow in tested states. The results card scrolls at short heights. Browser tests used in-memory HTML because localhost navigation was blocked, so media/physical microphones and ESP32 were not tested. Older tests include pitch/scoring and superseded UI assertions.


## v5.12.0 Festive Gameplay Edition
Carol Quest v5.12.0 — Festive Gameplay Edition
- Displayed obstacles resolve once as accepted jump, confirmed hit (-20, -1 life), or protected jump (uncertain/stale input, no grade). Unseen obstacles cannot penalize. A small late-frame allowance avoids missing the collision. Delays >0.35 s do not deduct a life.
- Score points remain PERFECT +100, GREAT +75, GOOD +40, MISS -20. Star thresholds are 10/25/40/60/80 percent, minimum one star for a completed quest with judged obstacles; incomplete quests max three; no judged obstacles = zero.
- Main menu centered CTA, traditional five-point star, gently shimmering Christmas title, dimensionally shaded vector carolers, larger animated in-game sprites, sparkles, streak HUD and festive hit feedback. Reduced-motion settings respected for new decoration.
- Menu music is an original synthesized arrangement of public-domain Jingle Bells (James Lord Pierpont, 1857), 132 BPM. Karaoke tracks unchanged. Fanfare uses effects volume and scales with star count.
- Existing physical mic and ESP32 hardware/full-song playback not tested. Browser navigation blocked by environment. Seven new targeted tests passed; legacy suite includes failing/outdated assertions.


Carol Quest v5.12.0 – Filipino Christmas Adventure
- 17 carolers (8 new original vector characters), including Stella (drag artist) and Noel (nonbinary).
- 12 maps, 4 new; unique scenery and obstacles with ambient animations.
- Christmas Spirit: 10 successful graded obstacles activate a 10-song-second Fever; successful grades during Fever earn 25 separate bonus points. A MISS resets the charge and streak; a protected jump is neutral. Stars collected are separate from result stars.
- Persistent achievements (browser localStorage); demo, free-singing and unjudged runs excluded. 10 earned result stars unlock Lola Puring; 20 unlock Wonderland. Streak, outfit scarf, golden microphone and champion rewards auto-equip. No difficulty selection or extra practice mode.
- Browser mic: one-second quiet noise calibration at connection; existing adaptive noise filter, octave tolerance and manual latency slider retained. True isolation and automatic latency measurement are not implemented; ESP32 firmware unchanged.
- Same base scores, life penalties, star thresholds, song media and leaderboard. Protected jumps now explicitly show SAFE JUMP.
- More celebratory fanfare, animated victory pose, collectible stars, golden trail, dynamic lanterns, fog and ambient crowd.
- Full game launcher: START_CAROL_QUEST.bat. Update-only: extract all patch files over v5.11.5, overwrite when prompted.
- Existing automated suite contains legacy assertions and unresolved chart/scoring failures. Actual microphone, ESP32 and real media playback not verified. Browser UI smoke used embedded HTML due local URL navigation blocked.
