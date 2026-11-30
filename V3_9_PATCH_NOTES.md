# Carol Quest v3.9 — Instrumental protection

## What was actually found
In the original Sana Ngayong Pasko video, the centered `(Instrumental)` label
itself changes highlight color. The v3.8 obstacle #8 was visible from about
105.21 s, collided at 106.38 s and cleared at 106.60 s. The source video still
shows the instrumental label at all three times. Therefore the old
highlight-motion test was not an independent verification of singing.

All 218 previous default collision frames and full-duration contact sheets
sampled at approximately three-second intervals from the 11 bundled MP4s
were visually reviewed. For Sana, the transition surrounding the marked
instrumental and the late static-lyric section were inspected at 0.5 s
intervals using direct video seeks. A conservative veto covers 101.5–111.5 s
and 208.8–222.0 s in that recording. Other masks are conservative boundaries
based on the sampled source frames and prior highlight data. This is not
a human note-by-note annotation or guarantee of every vocal breath.

## Implementation
- Source-media rest exclusions override estimated lyrics and melody data.
- Schedule, live note evidence, obstacle drawing (including stale exit
  animation), collision and feedback share the rest veto. A rest cannot award
  a dodge or remove a heart from a stale gate.
- Full obstacle approach must not cross a highlight-motion gap > 610 ms.
- The existing allowance, octave tolerance, mic detection and score rules
  remain in place outside protected sections.
- No map, character, karaoke file, leaderboard or offline asset removed.

## Default obstacle counts (normal key / 110 ms input latency)
| Track | Before | After |
|---|---:|---:|
| silent | 28 | 28 |
| twelve | 25 | 25 |
| jingle | 18 | 17 |
| wish | 20 | 20 |
| joy | 20 | 20 |
| feliz | 6 | 5 |
| pasko | 16 | 13 |
| bahay | 5 | 5 |
| all-i-want | 15 | 15 |
| star | 36 | 36 |
| sana | 29 | 26 |
| Total | 218 | 210 |

## Tests and limitations
43/43 Node tests passed, including new deliberate false-note/false-highlight
fixtures at the visible instrumental cue, every song/key/latency combination,
stale obstacle visibility and damage, and preservation of default obstacles.
The tests validate the implementation against the protected intervals, not
the full musical accuracy of estimated charts. Actual laptop microphone,
full live browser playback and FPS were not tested in this release.
