# Track 14: more questions for "Watch it"

Branch `claude/lane-t14-same-numbers`. Base `ad2e1ba374aa` with the integrator's trial 02 to 60: tree `49ded93b210f`. Auditor of 01: the exams auditor. Of the rest: track 3's auditor, by the lanes lead's word.

## Where it stands (31 December 2026)

Three pieces, two follow-ups to the first and two to the others are cut, and **all are READY**. 01, 01b and 01c have TAKE. **02 to 05 have TAKE from their auditor and a yes from the second one; they are OWNER-GATED (WI6) and NOT APPLIED.** 04 and 05 are both owed before their switch goes on at all; 02 to 04 may be placed switched off without 05. In `slice-patches/lane-t14-same-numbers/`:

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `6eb687277e71e4a10761d5f766c7ce2e1fe106424bcdfb02feefd52cfea9a0d5` | `49ded93b210f` | `6e849c67fbe9` |
| `01b-LINES-GIVEN-IN-WORDS.patch` | `53155c73c516cb041f7d5c18dbf7d092d84287280d65cb32186aab05405ef402` | `6e849c67fbe9` | `135d7059f56c` |
| `01c-PROMPTS-INSIDE-A-QUESTION.patch` | `bde20251f905b61f367ca563ae1d20e34dc962c9363902efc54a754c571832b4` | `135d7059f56c` | `52720b9c1d95` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `257b9ad3ea29db3e3841e18cfffc2d6e1e52b8e11d0f8d18ce6b9ddb7313f233` | `52720b9c1d95` | `616e2661134e` |
| `03-OWNER-GATED-PRACTICE-KEEPS-CLEAR.patch` | `3dc48b8b9093d85c7a3e0075e4a40dfd6f8c7bb1918d6de874997bf25042cc32` | `616e2661134e` | `6a026d90d06a` |
| `04-OWNER-GATED-ONE-SPELLING-AND-WRITTEN-EXAMPLES.patch` | `1394eabd466a5c528c6fc730f13a9b913f355f9a7f203d7541fef59e096a7506` | `6a026d90d06a` | `6e2c1057efa8` |
| `05-OWNER-GATED-MULTIPLES.patch` | `08a9b67c7257e0bc64b41b3f5d7b28e7e771b9ef3d4ba2fe4a2e5083c0341512` | `6e2c1057efa8` | `f9171cf34381` |

1. One example for everyone, clear of every version; switch off. 67 questions in 12 lessons becomes 95 in 13 (96 in 14 before 01b), with the switch on and the integrator's line. Of today's 67, 7 would lose the button.
   **01b** mends a gap the auditor found: a line another question gives only in words was not seen, so the same line could be drawn. Two points, a slope or an intercept, a row of x and a row of y, and a story's amount and rate are read now. **A line given in any other way is still not seen**, and the files' headers no longer say otherwise. **01c** reads a prompt inside a question the same way.
2. A worked example is never one of the student's own questions; switch off, OWNER-GATED, NOT APPLIED. Detail with the owner.
3. The same for "Practice one like this"; the same switch. Detail with the owner.

## Run

Pieces 2 and 3 were cut again at the auditor's asking (02 as `ce95df562566`, `bbe121256747`, `adb7a51f54cf`, `da8b71079e47`, `aabdaa16e564`, `bb83316bfe91`, `f90fbfb44e18` and `1e1ec9b9de8f`, and 03 as `22069e2e46ad`, `d3620071b322`, `2bb2555ee06a`, `16ce62bae610`, `db21bd52fdd8`, `c35029dee346`, `39ebe78f5f65` and `b5ab88c67f06`, are withdrawn). 01 has not changed. Where no other example is there to play, nothing plays: the lanes lead's ruling.

| What | Where | Result |
| --- | --- | --- |
| 05: every test file the patches touch, and the switch ledger's | tree `f9171cf34381` | 136 of 136 pass |
| 05: breaks made on purpose, 04's among them, each only after the clean copy passes | tree `f9171cf34381` | 108 of 108 red |
| 05: switch ledger in one step; built site, switches off; first load; lint | tree `f9171cf34381` | 0; the base's byte for byte, 745 files; unchanged; no error |
| 05: whole unit suite, and `tests/tools` | tree `f9171cf34381` | 25,961 tests, 25,959 pass, 0 fail, 2 skipped (the base's own, for the emulator); and 2,169 of 2,169 |
| 05: looked at on the shared sealed rig ("proved"), switches on, 1366 x 768 and 360 wide | tree `f9171cf34381` in a scratch copy with real packages | as with 04, the whole walk at both widths; no page error, nothing scrolls sideways |
| 04: every test file the patches touch, and the switch ledger's | tree `6e2c1057efa8` | 131 of 131 pass |
| 04: breaks made on purpose, each only after the clean copy passes | tree `6e2c1057efa8` | 74 of 74 red; the five gaps named below are among them |
| 04: switch ledger in one step; built site, switches off; first load; lint | tree `6e2c1057efa8` | 0; the base's byte for byte, 745 files; unchanged; no error |
| 04: whole unit suite, and `tests/tools` | tree `6e2c1057efa8` | 25,956 tests, 25,954 pass, 0 fail, 2 skipped (the base's own, for the emulator); and 2,169 of 2,169 |
| 04: looked at on the shared sealed rig ("proved"), switches on, 1366 x 768 and 360 wide | tree `6e2c1057efa8` in a scratch copy with real packages | as on the cut before: "Watch it", the similar example, no button where it may not play, practice and another one. No page error, nothing scrolls sideways. At 360 the walk through drawn questions was stopped by the lane's own time limit after the first; the same was seen there on two other questions |
| 02 to 05 together with track 13's 01 to 27, with the joining lines (written examples on their own switch, `WRITTEN_EXAMPLES`) | tree `ade4fcb5b594`, a scratch copy | both lanes' near tests, 223 of 223, no test of either lane changed; breaks made on purpose in the join, 12 of 12 red; switch ledger 0; lint no error; every switch off, `WRITTEN_EXAMPLES` alone, the moving pictures alone, and the moving pictures with `EXAMPLES_KEEP_CLEAR`: 745 files each, the same as without the join; both on, over their lessons: no button that opens nothing, and no example of today lost |
| The same tree looked at on the shared sealed rig ("proved"), all switches on, 1366 x 768 and 360 wide, on one of track 13's lessons as a teacher imports it | tree `ade4fcb5b594` in a scratch copy with real packages | a written example that may play is offered, plays and moves; one that may not gives way to the built-in one of today; where there is none behind it, no button shows. No page error, nothing scrolls sideways |
| The same tree: whole unit suite, and `tests/tools` | tree `ade4fcb5b594` | 26,037 tests, 26,035 pass, 0 fail, 2 skipped (the base's own, for the emulator); and 2,169 of 2,169 |
| The same tree: browser jobs and emulator suites | | not run |
| The join: verdicts | tree `ade4fcb5b594` | track 6's auditor: TAKE, no condition; they also drew it on the rig, both switches on, and the example is built again when the lesson changes under a question. Track 13's first lane: the same trees from the published files, 228 of 228 near tests. The lane's own auditor: TAKE, nothing owed; their own breaks 12 of 12 red, and the whole suite and `tests/tools` run again with the same counts. **The join is READY** |
| Every test file the patches touch, and the switch ledger's | tree `6a026d90d06a`, by a script that refuses any other tree or a changed file | 99 tests, 99 pass. On the cut before, `e21ca72d8a7e`, one FAILED (98 of 99), and this page said "75 of 75": that count was a run on the cut before that one |
| Breaks made on purpose in 01c, and in pieces 2 and 3 | 01c as it is; tree `6a026d90d06a`, each only after the clean copy passes | 3 of 3; 113, of which 111 red. The 2 others, and 3 more the auditor found, are gaps in the tests, not faults found in the code: they go with a later piece |
| Breaks made on purpose in 01b | tree `135d7059f56c` | 17 of 17 red |
| Switch ledger, one step from `9c9f13f819e7` | trees `135d7059f56c`, `52720b9c1d95`, `616e2661134e` and `6a026d90d06a` | 0 each |
| Built site, switches off, one fixed build stamp | the base tree and each of the five trees, 745 files each | all six the same, byte for byte; first load unchanged |
| Time, processor slowed six times, on the rig: how long the choice of an example takes more than today | the withdrawn cut `e21ca72d8a7e` but for two small mendings, not measured again since, switch on | the first in a lesson 105 to 320 ms, once for each load of the page, or in pieces of 35 ms at most where a question is on screen before it; every later one 11 to 90 ms, most under 30 |
| Lint | tree `6a026d90d06a` | no error |
| Whole unit suite, and `tests/tools` | tree `6a026d90d06a` | 25,924 tests, 25,922 pass, 0 fail, 2 skipped (the base's own, for the emulator: `retroactiveAccommodationEmulator.test.mjs`); and 2,169 of 2,169 |
| CI's two browser jobs: `afterLastMiss` is in one, `workedExamplePlayer` in the other | earlier cuts, switches off: the same built site as this one. The first on `98f173360e03`, the second on `605638ae9a13` | both pass, 29 of 29 commands. The second failed once before, on `98f173360e03`: in `readAloudTranslate.mjs` a page took over 8 seconds to open while other checks ran beside it |
| Looked at on the shared sealed rig ("proved"), as a made-up student, 1366 x 768 and 360 wide | tree `6a026d90d06a` with the switches on, the integrator's line and the note cards' switches in a scratch copy; switches off on the withdrawn `98f173360e03`, the same built site | see below |

**What was seen, both widths.** Off: the example, and "Practice one like this", as today. On: a note card's "Watch it" plays a system drawn for everyone to its crossing point, which fits the grid, and Close brings the card back; the worked example plays to its answer and closes; one asked for on Practice opens; a practice problem stays the same after an answer is checked, and "Another one like this" gives a new one. Where a lesson's own example is the only one there is and may not play, no "Try a similar one" button shows; where it may, the button shows and plays it. No page error, nothing scrolls sideways. Walked once more on this cut with the fonts looked at: the mathematics fonts were served and drawn (KaTeX), and the worked example was stepped to its end at both widths. The app's words are in the machine's own sans-serif, as its styles ask.

**Not measured again on 04:** the time on a slowed processor; on 03 the auditor timed the first opening in one lesson: 0 to 0.4 s more, on about 3 s. **Not run**, agreed with the lanes lead: CI's other 84 browser jobs and the emulator suites. With the switches off the built site is the same byte for byte, and no server function, rule or index is touched.

## Questions for the owner

WI1 to WI5, and WI6 for pieces 2 and 3 together, posted by the lanes lead.
