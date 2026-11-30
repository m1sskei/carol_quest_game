# v3.3 test report

- `npm test`: 25/25 tests passed, including 11-track full-lifetime obstacle schedule checks (three latency values), correct-octave and silence score simulations, leaderboard ordering and name update.
- All eleven full videos were decoded at 5 fps and moving lyric-color pixels analyzed to produce conservative activity windows. No obstacle enters, collides or leaves during a rest interval in the generated schedule. This does not prove every actual singing/instrumental boundary; some vocal intervals may be omitted or incorrectly classified.
- 33 original video frames (three per song) passed non-empty glyph extraction. The sample contact sheet was visually reviewed; Joy to the World text is substantially clearer with source-specific contrast. Decorative backgrounds can still cause artifacts. This is not an exhaustive readability review of every video frame.
- Chromium injected microphone simulation at 1366x768, 1280x720, 1024x600: matching note = 100%, no lost hearts; silence reduced one heart; result controls fit viewport; name saved and displayed in leaderboard; menu navigation passed. A test storage shim was used because the environment blocked local-file and network browser navigation. Actual persistent browser storage after restart was not verified. Browser rendering used a small WebM sample from user-supplied Jingle Bells karaoke; not a complete live MP4 test.
- Local Node server: HEAD on root/modules/workshops/MP4 returned 200; 1024-byte MP4 range returned 206 and correct byte count. All 11 videos remain local.
- Actual laptop microphone, complete musical accuracy, every lyric frame, Windows launcher and ESP32 hardware remain unverified. Use headphones and export a pitch report if the detected note differs from the sung note.

