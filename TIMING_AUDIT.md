# Carol Quest v3.7 — Timing audit

All eleven original bundled karaoke MP4s were decoded and sampled at 5 Hz (320×180). Motion events are actual detected colour changes at previously visible glyph positions. The final source windows intersect the new motion audit, prior highlight intervals and the estimated reference-note envelope. Sample frames from each recording were visually inspected, including the beginning and later portions. This is an automated source-based audit, not a manually transcribed full-song vocal chart.

Default settings: original key, microphone latency 110 ms, scheduling delay 130 ms. Times are seconds on the original MP4 playback clock. Counts are planned challenges, not guaranteed damage events.

| Song | Source frames sampled | Gates | First entry | First collision | Simulated silence hits | Simulated correct-pitch hits |
|---|---:|---:|---:|---:|---:|---:|
| Silent Night | 1148 | 16 | 32.40 | 33.80 | 15 | 0 |
| The Twelve Days of Christmas | 1354 | 10 | 28.91 | 30.07 | 9 | 0 |
| Jingle Bells | 593 | 14 | 22.20 | 23.56 | 13 | 0 |
| We Wish You a Merry Christmas | 626 | 14 | 15.40 | 16.71 | 14 | 0 |
| Joy to the World | 620 | 17 | 20.13 | 21.63 | 17 | 0 |
| Feliz Navidad | 1027 | 1 | 115.24 | 116.70 | 1 | 0 |
| Ang Pasko Ay Sumapit | 624 | 13 | 12.40 | 13.83 | 13 | 0 |
| Sa May Bahay ang Aming Bati | 477 | 1 | 49.25 | 50.66 | 1 | 0 |
| All I Want for Christmas Is You | 1355 | 7 | 47.49 | 48.99 | 7 | 0 |
| Star ng Pasko | 1646 | 24 | 56.40 | 57.60 | 22 | 0 |
| Sana Ngayong Pasko | 1194 | 17 | 59.65 | 61.06 | 17 | 0 |

All eleven default schedules have at least one confirmed-silence hit in the simulation. Some gates are intentionally neutral for insufficient evidence or a protected breath. Feliz Navidad and Sa May Bahay each have just one reliable default gate under the conservative rules; some high-key/latency combinations have zero. No fabricated obstacles are added to fill the gaps. Pitch references remain provisional and actual microphone performance, exact vocal boundaries, and entire-song gameplay have not been human-verified. Matching-note simulation only verifies the rules against the reference, not the reference's musical accuracy.
