# Track 14: more questions for "Watch it"

Branch `claude/lane-t14-same-numbers`. Base `ad2e1ba374aa` with the integrator's trial 02 to 60: tree `49ded93b210f`. Auditor: the exams auditor, by the lanes lead's word (the first could not be started).

## Where it stands (30 December 2026)

Three pieces are cut and with the auditor. None is READY. In `slice-patches/lane-t14-same-numbers/`:

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `6eb687277e71e4a10761d5f766c7ce2e1fe106424bcdfb02feefd52cfea9a0d5` | `49ded93b210f` | `6e849c67fbe9` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `ce95df562566fff76a60286d24f396eba1721b5fa62caad80d36249f279ef866` | `6e849c67fbe9` | `db37a20ceece` |
| `03-OWNER-GATED-PRACTICE-KEEPS-CLEAR.patch` | `22069e2e46adc07170ffc6ecceccf4a4237d4a0b72be9ba501d44c48ab3630cd` | `db37a20ceece` | `98f173360e03` |

1. One example for everyone, clear of every version; switch off. 67 questions in 12 lessons becomes 96 in 14, with the switch on and the integrator's line. Of today's 67, 7 would lose the button.
2. A worked example is never one of the student's own questions; switch off, OWNER-GATED, NOT APPLIED. Detail with the owner.
3. The same for "Practice one like this"; the same switch. Detail with the owner.

## Run

| What | Where | Result |
| --- | --- | --- |
| Own tests of the three pieces | the files as cut, before the switch table's rows | all pass |
| `switchLedger.test.mjs` | each of the three trees | 14 of 14 each |
| Switch ledger, one step | from piece 1, and from `9c9f13f819e7` | 0 and 0; from piece 2 alone it asks for piece 3's records again |
| Breaks made on purpose | pieces 1 and 2 before their last shape, piece 3 on its last | 17 tried, 16 red (the last changes nothing); 9 of 9; 7 of 7 |
| Built site, switches off | the base tree and each of the three trees, 745 files each, one fixed build stamp | all four the same, byte for byte; first load unchanged |
| Whole unit suite | tree `98f173360e03`, all three pieces | 25,893 tests: 25,891 pass, 0 fail, 2 skipped |
| `tests/tools`, which the unit suite's own command leaves out | the same tree, with CI's command | 2,169 tests: 2,169 pass, 0 fail, 0 skipped |
| Looked at on the shared sealed rig ("proved"), as a made-up student, 1366 x 768 and 360 wide | the same tree, switches off, then on with the integrator's line and the note cards' switches in a scratch copy | see below |

**What was seen, both widths.** Off: the example, and "Practice one like this", as today. On: a note card's "Watch it" plays a system drawn for everyone to its crossing point, which fits the grid, and Close brings the card back; the worked example plays to its answer and closes; one asked for on Practice opens; a practice problem stays the same after an answer is checked, and "Another one like this" gives a new one. No page error, nothing scrolls sideways.

**Not finished:** two of CI's browser jobs, the ones with `workedExamplePlayer` and `afterLastMiss` (running). **Not run**, agreed with the lanes lead: CI's other 84 browser jobs and the emulator suites. With the switches off the built site is the same byte for byte, and no server function, rule or index is touched.

## Questions for the owner

WI1 to WI5, and WI6 for pieces 2 and 3 together, posted by the lanes lead.
