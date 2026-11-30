# v3.8 — gameplay regression repair

- A neutral or stale mic result cannot trigger a successful jump or green feedback. Confirmed silence at valid obstacles can cost a heart; short breaths and ambiguous mic input remain unjudged.
- Multiple delayed playback reflections are filtered against the backing audio reference. The intro checks for sustained detected pitch while the player is instructed to stay quiet; if detected, return to microphone setup. Headphones are recommended. A single microphone cannot perfectly separate loud speaker sound from singing.
- Browser microphone scoring requires the localhost launcher (Node.js or Python with a supported local server); standalone file mode is not supported for microphone scoring.
- Obstacles are scheduled only within the intersection of sampled moving lyric highlights and provisional melody note runs, with a full second of lyric lead-in, 300 ms after chart-note resumes, and 900 ms minimum travel (at original key). Short uncertain phrases may be skipped.
- Sa May Bahay: 14 additional candidate note segments with estimated confidence >=0.90, within moving-highlight windows, were included. These are not human-verified.
- Scenery uses a monotonic frame-delta animation clock; stable world indexes keep parol, families and carolers from changing abruptly when a strip wraps. Three barangay tile layouts alternate. Lyrics, collisions and music retain the actual playback clock.
- All 8 maps, 9 characters, 11 karaoke recordings, controls, offline assets, percentage score and leaderboard retained. Human voice recordings remain optional; no synthetic fallback added.

## Default schedule audit
Tests use estimated timing data, not independent actual vocal annotations. Silence hits shown are simulated with fresh zero-pitch samples; a real run stops at 0 hearts.

| Song | First obstacle (seconds) | Obstacles | Simulated silence hits |
|---|---:|---:|---:|
| Silent Night | 27.65 | 28 | 25 |
| The Twelve Days of Christmas | 21.57 | 25 | 22 |
| Jingle Bells | 21.34 | 18 | 17 |
| We Wish You a Merry Christmas | 15.40 | 20 | 20 |
| Joy to the World | 19.43 | 20 | 19 |
| Feliz Navidad | 43.30 | 6 | 5 |
| Ang Pasko Ay Sumapit | 12.40 | 16 | 16 |
| Sa May Bahay ang Aming Bati | 19.40 | 5 | 4 |
| All I Want for Christmas Is You | 25.10 | 15 | 14 |
| Star ng Pasko | 55.70 | 36 | 28 |
| Sana Ngayong Pasko | 51.15 | 29 | 26 |

## Validation
- 40 Node automated tests passed, including the 363 key/latency chart combinations, quiet tone, simulated reflected backing audio, silence, mild detuning and timing protection.
- A spot test used an approximately 0.68-second decoded audio reference from each of the 11 bundled karaoke videos near 45 seconds and simulated three delayed speaker paths. All 11 produced no detected pitch for backing-only signals. Mixed voice and loud backing signals still sometimes produced uncertain or wrong pitch readings; this is not an actual microphone test.
- No actual laptop FPS, microphone acoustic test, human singing verification or full-song independent lyric/score verification has been performed for this release. Estimated charts may still contain mistakes.
