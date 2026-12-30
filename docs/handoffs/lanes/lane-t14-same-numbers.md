# Track 14: more questions for "Watch it"

Branch `claude/lane-t14-same-numbers`. Base `ad2e1ba374aa` with the integrator's trial 02 to 60: tree `49ded93b210f`. Auditor of 01: the exams auditor. Of the rest: track 3's auditor, by the lanes lead's word.

## Where it stands (30 December 2026)

Three pieces and two follow-ups to the first are cut. 01 and 01b have TAKE. **01c, 02 and 03 have no verdict yet.** Nothing is READY. In `slice-patches/lane-t14-same-numbers/`:

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `6eb687277e71e4a10761d5f766c7ce2e1fe106424bcdfb02feefd52cfea9a0d5` | `49ded93b210f` | `6e849c67fbe9` |
| `01b-LINES-GIVEN-IN-WORDS.patch` | `53155c73c516cb041f7d5c18dbf7d092d84287280d65cb32186aab05405ef402` | `6e849c67fbe9` | `135d7059f56c` |
| `01c-PROMPTS-INSIDE-A-QUESTION.patch` | `bde20251f905b61f367ca563ae1d20e34dc962c9363902efc54a754c571832b4` | `135d7059f56c` | `52720b9c1d95` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `da8b71079e47a5a46914f44257cc6a4225864e2c4a1dbb0ce2cf9eaa8a20232d` | `52720b9c1d95` | `87749880ceda` |
| `03-OWNER-GATED-PRACTICE-KEEPS-CLEAR.patch` | `16ce62bae610d19d89d02520c8a66146808370c8c0d6ee8f15deef27cef3b04b` | `87749880ceda` | `605638ae9a13` |

1. One example for everyone, clear of every version; switch off. 67 questions in 12 lessons becomes 95 in 13 (96 in 14 before 01b), with the switch on and the integrator's line. Of today's 67, 7 would lose the button.
   **01b** mends a gap the auditor found: a line another question gives only in words was not seen, so the same line could be drawn. Two points, a slope or an intercept, a row of x and a row of y, and a story's amount and rate are read now. **A line given in any other way is still not seen**, and the files' headers no longer say otherwise. **01c** reads a prompt inside a question the same way.
2. A worked example is never one of the student's own questions; switch off, OWNER-GATED, NOT APPLIED. Detail with the owner.
3. The same for "Practice one like this"; the same switch. Detail with the owner.

## Run

Pieces 2 and 3 were cut again at the auditor's asking (02 as `ce95df562566`, `bbe121256747` and `adb7a51f54cf`, and 03 as `22069e2e46ad`, `d3620071b322` and `2bb2555ee06a`, are withdrawn). 01 has not changed. Where no other example is there to play, nothing plays: the lanes lead's ruling.

| What | Where | Result |
| --- | --- | --- |
| Own tests of 01b, 01c and pieces 2 and 3 | tree `605638ae9a13` | the two tests changed last pass; the rest with the whole suite |
| Breaks made on purpose in 01c and pieces 2 and 3 | 21 on the cut before last, and the 4 that stayed green there again on tree `605638ae9a13`, with tests for them | 25 of 25 red |
| Breaks made on purpose in 01b | tree `135d7059f56c` | 17 of 17 red |
| Switch ledger, one step from `9c9f13f819e7` | trees `135d7059f56c`, `52720b9c1d95`, `87749880ceda` and `605638ae9a13` | 0 each |
| Built site, switches off, one fixed build stamp | the base tree and each of the five trees, 745 files each | all six the same, byte for byte; first load unchanged |
| Lint | tree `605638ae9a13` | no error |
| Whole unit suite, and `tests/tools` | tree `605638ae9a13` | running. On the withdrawn `98f173360e03`: 25,891 pass, 0 fail, 2 skipped; and 2,169 pass, 0 fail |
| CI's two browser jobs: `afterLastMiss` is in one, `workedExamplePlayer` in the other | the withdrawn tree `98f173360e03`, switches off: the same built site | 28 of 29 commands pass, both of those among them. `readAloudTranslate.mjs` stopped: a page took over 8 seconds to open while other checks ran beside it. To be run again alone |
| Looked at on the shared sealed rig ("proved"), as a made-up student, 1366 x 768 and 360 wide | tree `605638ae9a13` with the switches on, the integrator's line and the note cards' switches in a scratch copy; switches off on the withdrawn `98f173360e03`, the same built site | see below |

**What was seen, both widths.** Off: the example, and "Practice one like this", as today. On: a note card's "Watch it" plays a system drawn for everyone to its crossing point, which fits the grid, and Close brings the card back; the worked example plays to its answer and closes; one asked for on Practice opens; a practice problem stays the same after an answer is checked, and "Another one like this" gives a new one. Where a lesson's own example is the only one there is and may not play, no "Try a similar one" button shows; where it may, the button shows and plays it. No page error, nothing scrolls sideways.

**Not finished:** the unit suites, that one browser command, the auditor's verdict. **Not run**, agreed with the lanes lead: CI's other 84 browser jobs and the emulator suites. With the switches off the built site is the same byte for byte, and no server function, rule or index is touched.

## Questions for the owner

WI1 to WI5, and WI6 for pieces 2 and 3 together, posted by the lanes lead.
