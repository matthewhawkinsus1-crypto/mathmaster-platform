# Track 14: more questions for "Watch it"

Branch `claude/lane-t14-same-numbers`. Base `ad2e1ba374aa` with the integrator's trial 02 to 60: tree `49ded93b210f`. Auditor: the exams auditor, by the lanes lead's word (the first could not be started).

## Where it stands (30 December 2026)

Three pieces are cut and with the auditor. None is READY. In `slice-patches/lane-t14-same-numbers/`:

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `6eb687277e71e4a10761d5f766c7ce2e1fe106424bcdfb02feefd52cfea9a0d5` | `49ded93b210f` | `6e849c67fbe9` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `bbe1212567471808e6fa34d82c7781a6fa33f5f2ef693654d27fbbba02205c4b` | `6e849c67fbe9` | `2b3c363ee373` |
| `03-OWNER-GATED-PRACTICE-KEEPS-CLEAR.patch` | `d3620071b322a8f38431010a4105682484f667297fa39f3637a006216247ac98` | `2b3c363ee373` | `25173727142a` |

1. One example for everyone, clear of every version; switch off. 67 questions in 12 lessons becomes 96 in 14, with the switch on and the integrator's line. Of today's 67, 7 would lose the button.
2. A worked example is never one of the student's own questions; switch off, OWNER-GATED, NOT APPLIED. Detail with the owner.
3. The same for "Practice one like this"; the same switch. Detail with the owner.

## Run

Pieces 2 and 3 were cut again at the auditor's asking (`ce95df562566` and `22069e2e46ad` are withdrawn). Piece 1 has not changed.

| What | Where | Result |
| --- | --- | --- |
| Own tests of pieces 2 and 3, and the player's two files | tree `25173727142a` | all pass |
| Switch ledger, one step from `9c9f13f819e7` | trees `2b3c363ee373` and `25173727142a` | 0 and 0 |
| Built site, switches off, one fixed build stamp | the base tree and each of the three trees, 745 files each | all four the same, byte for byte; first load unchanged |
| Lint | tree `25173727142a` | no error |
| Whole unit suite, and `tests/tools` | tree `25173727142a` | running. On the withdrawn `98f173360e03`: 25,891 pass, 0 fail, 2 skipped; and 2,169 pass, 0 fail |
| CI's browser job with `afterLastMiss`, student screens 2 | the withdrawn tree `98f173360e03`, switches off: the same built site | passes |
| Looked at on the shared sealed rig ("proved"), as a made-up student, 1366 x 768 and 360 wide | the withdrawn tree `98f173360e03`, switches off, then on with the integrator's line and the note cards' switches in a scratch copy | see below; not looked at again since |

**What was seen, both widths.** Off: the example, and "Practice one like this", as today. On: a note card's "Watch it" plays a system drawn for everyone to its crossing point, which fits the grid, and Close brings the card back; the worked example plays to its answer and closes; one asked for on Practice opens; a practice problem stays the same after an answer is checked, and "Another one like this" gives a new one. No page error, nothing scrolls sideways.

**Not finished:** the second of CI's two browser jobs (running); the auditor's verdict. **Not run**, agreed with the lanes lead: CI's other 84 browser jobs and the emulator suites. With the switches off the built site is the same byte for byte, and no server function, rule or index is touched.

## Questions for the owner

WI1 to WI5, and WI6 for pieces 2 and 3 together, posted by the lanes lead.
