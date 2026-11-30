# v3.9 update

See [V3_9_PATCH_NOTES.md](V3_9_PATCH_NOTES.md) for the current fix and test limitations. The notes below refer to historical builds.

# v3.8 update

See [V3_8_PATCH_NOTES.md](V3_8_PATCH_NOTES.md) for current changes and validation. Historical notes below describe earlier builds.

# v3.4 validation

- 28 Node tests passed, including all eleven charts: positive note evidence, silence, unknown samples, at least five obstacles, and full obstacle lifetime inside estimated singing intervals.
- Actual HTML/CSS/JS loaded via inline Chromium harness: Enter advances home → character → map; DOWN traverses five maps; Enter advances to song. Canvas fixture invoked all five map rendering paths without page errors.
- Direct localhost navigation was blocked by the test environment, so actual MP4 playback and physical microphone/ESP32 were not verified. No claims of real singing accuracy.
- Human voices require real recordings. No synthetic clips are shipped. Existing karaoke media unchanged.

## v3.5 verified in this environment
- `npm test`: 30/30 passed (including new moderate detuning and severe sustained
  pitch errors, brief cracks, silence and 8 map metadata/render tests).
- Chromium inline standalone test: navigation through all 8 maps, rendered each
  map at 1000×370 CSS px, no page errors, lyric worker round-trip for test pixels.
- Isolated stage draw calls averaged 2.17–5.11 ms over 60 calls per map in that
  environment. This excludes media playback, microphone and browser compositing;
  it is not a measured end-to-end FPS result.
- Direct local HTTP browser navigation blocked in test environment. Live microphone,
  end-to-end lyric playback, acoustic echo rejection, physical ESP and Windows
  laptop performance not verified. Existing song charts are provisional.


## v3.6
- 32/32 Node automated tests, including all eleven song schedules at three
  latency settings, note-gap splitting (>240ms), actual collision on a target
  note, late-frame protection, correct singing and silence simulation.
- All eleven local video highlight profiles generated at 5 samples/second.
  No exhaustive human review of actual vocal boundaries; estimates may still
  contain errors. Note alignment remains provisional.
- Chromium standalone harness: actual Web Worker round trip with simulated
  microphone analyser detected 440 Hz (440.24 Hz), silence (0 Hz) and rejected
  a synthetic delayed backing-track copy. No page errors in that harness.
- Live laptop microphone, real acoustic echo rejection, full karaoke media
  playback and end-to-end FPS on the target laptop remain unverified.


## v3.7
- `npm test`: includes independent MP4-derived motion audit checks on all 11 tracks, 11 key settings, 3 latency settings (363 schedules); full scheduled obstacle lifetime inside detected singing windows; entry and collision near moving highlights; no damage on late frames, good feedback or rests; sustained silence, large detuning, recovery, mild detuning and octave simulation.
- Source videos analyzed over their full duration at 5 frames per second; visually inspected samples from every track, including early and later selected challenges.
- See `TIMING_AUDIT.md` for exact default schedule counts and synthetic results. This does not establish human-singing pitch accuracy; provisional charts remain.
- 37/37 Node automated tests passed. Standalone JavaScript passed `node --check`. Eleven original karaoke MP4s unchanged (SHA-256). All 11 local HTTP video range requests returned correct 206 responses. Headless Chromium local page navigation was blocked by the environment (`ERR_BLOCKED_BY_ADMINISTRATOR`), so end-to-end browser playback, live microphone and Windows launcher remain unverified.
