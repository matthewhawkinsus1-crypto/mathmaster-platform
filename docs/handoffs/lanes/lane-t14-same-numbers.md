# Track 14: more questions for "Watch it"

Branch `claude/lane-t14-same-numbers`. Base `ad2e1ba374aa` with the integrator's trial 02 to 60: tree `49ded93b210f`. Auditor of 01: the exams auditor. Of the rest: track 3's auditor, by the lanes lead's word.

## Where it stands (30 December 2026)

Three pieces and two follow-ups to the first are cut. 01, 01b and 01c have TAKE and are reported READY by themselves. **02 and 03 are cut again and have no verdict on this cut:** the TAKE on the one before was withdrawn, and both auditors read this one. 02 and 03 are not READY. In `slice-patches/lane-t14-same-numbers/`:

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `6eb687277e71e4a10761d5f766c7ce2e1fe106424bcdfb02feefd52cfea9a0d5` | `49ded93b210f` | `6e849c67fbe9` |
| `01b-LINES-GIVEN-IN-WORDS.patch` | `53155c73c516cb041f7d5c18dbf7d092d84287280d65cb32186aab05405ef402` | `6e849c67fbe9` | `135d7059f56c` |
| `01c-PROMPTS-INSIDE-A-QUESTION.patch` | `bde20251f905b61f367ca563ae1d20e34dc962c9363902efc54a754c571832b4` | `135d7059f56c` | `52720b9c1d95` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `f90fbfb44e185cbaa97b4ceb98156c35b81414506d7f053411d91f3f83fce616` | `52720b9c1d95` | `f69dbbfc63dd` |
| `03-OWNER-GATED-PRACTICE-KEEPS-CLEAR.patch` | `39ebe78f5f6598abbc0872eb492b00af797ab21e528014221a7030782ba7bdd8` | `f69dbbfc63dd` | `dcc38ae1d770` |

1. One example for everyone, clear of every version; switch off. 67 questions in 12 lessons becomes 95 in 13 (96 in 14 before 01b), with the switch on and the integrator's line. Of today's 67, 7 would lose the button.
   **01b** mends a gap the auditor found: a line another question gives only in words was not seen, so the same line could be drawn. Two points, a slope or an intercept, a row of x and a row of y, and a story's amount and rate are read now. **A line given in any other way is still not seen**, and the files' headers no longer say otherwise. **01c** reads a prompt inside a question the same way.
2. A worked example is never one of the student's own questions; switch off, OWNER-GATED, NOT APPLIED. Detail with the owner.
3. The same for "Practice one like this"; the same switch. Detail with the owner.

## Run

Pieces 2 and 3 were cut again at the auditor's asking (02 as `ce95df562566`, `bbe121256747`, `adb7a51f54cf`, `da8b71079e47`, `aabdaa16e564` and `bb83316bfe91`, and 03 as `22069e2e46ad`, `d3620071b322`, `2bb2555ee06a`, `16ce62bae610`, `db21bd52fdd8` and `c35029dee346`, are withdrawn). 01 has not changed. Where no other example is there to play, nothing plays: the lanes lead's ruling.

| What | Where | Result |
| --- | --- | --- |
| Own tests of pieces 2 and 3, and the switch ledger's | tree `dcc38ae1d770` | 51 of 51 pass |
| Breaks made on purpose in 01c, and in pieces 2 and 3 | 01c as it is; the code of pieces 2 and 3 as in tree `dcc38ae1d770` | 3 of 3; 53 of 53 red, some of them only after a test was added or mended |
| Breaks made on purpose in 01b | tree `135d7059f56c` | 17 of 17 red |
| Switch ledger, one step from `9c9f13f819e7` | trees `135d7059f56c`, `52720b9c1d95`, `f69dbbfc63dd` and `dcc38ae1d770` | 0 each |
| Built site, switches off, one fixed build stamp | the base tree and each of the five trees, 745 files each | all six the same, byte for byte; first load unchanged |
| Lint | tree `dcc38ae1d770` | no error |
| Whole unit suite, and `tests/tools` | tree `dcc38ae1d770` | running. On the cut before, `36fd64a55300`, which has 01, 01b and 01c as they are: 25,907 tests, 25,905 pass, 0 fail, 2 skipped; and 2,169 of 2,169 |
| CI's two browser jobs: `afterLastMiss` is in one, `workedExamplePlayer` in the other | earlier cuts, switches off: the same built site as this one. The first on `98f173360e03`, the second on `605638ae9a13` | both pass, 29 of 29 commands. The second failed once before, on `98f173360e03`: in `readAloudTranslate.mjs` a page took over 8 seconds to open while other checks ran beside it |
| Looked at on the shared sealed rig ("proved"), as a made-up student, 1366 x 768 and 360 wide | tree `dcc38ae1d770` with the switches on, the integrator's line and the note cards' switches in a scratch copy; "Watch it" on the earlier cut `605638ae9a13`, not again since; switches off on the withdrawn `98f173360e03`, the same built site | see below |

**What was seen, both widths.** Off: the example, and "Practice one like this", as today. On: a note card's "Watch it" plays a system drawn for everyone to its crossing point, which fits the grid, and Close brings the card back; the worked example plays to its answer and closes; one asked for on Practice opens; a practice problem stays the same after an answer is checked, and "Another one like this" gives a new one. Where a lesson's own example is the only one there is and may not play, no "Try a similar one" button shows; where it may, the button shows and plays it. No page error, nothing scrolls sideways.

**Not finished:** the unit suites for this cut; the verdicts on 02 and 03. **Not run**, agreed with the lanes lead: CI's other 84 browser jobs and the emulator suites. With the switches off the built site is the same byte for byte, and no server function, rule or index is touched.

## Questions for the owner

WI1 to WI5, and WI6 for pieces 2 and 3 together, posted by the lanes lead.
