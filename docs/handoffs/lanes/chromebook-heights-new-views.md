# School Chromebook heights on the new views

Lane `chromebook-heights-new-views`, branch `claude/lane-chromebook-heights-new-views`. Newest entry on top.

## 25 December 2026, 16:23 UTC: first cut, ready for its audit to read

**What was done.** Every tab of the new teacher view; 330 of their buttons, each pressed once (at most nine of one kind on a tab); and the new student view's Home, Assignments, assignment page, Grades, Rewards, Tests, Recovery, Test Cycle card and corrections, and every open question of ten made-up lessons, with the tools opened on the first two of each, at 1366 wide and 768, 681, 633, 600 and 560 tall. In CI's fonts, on main's own made-up school, built as production is, inside the sealed rig (`proved`). Five faults found, all five fixed.

| | |
| --- | --- |
| Patch | `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS.patch`, **OWNER-GATED** (question 1 below) |
| sha256 | `3fb2eadf6b31eadee648af80894abd2d57460b7117ea6a44ec14b5e8b2af6a1e` |
| Base | main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9` |
| Tree after | `ec0df05338fcd3828d16364ec20003d1d58d7759` |
| With it | `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP.patch`: one CI step and its line in `scripts/lib/ciAreas.mjs`. It changes `.github/`, so it waits for the integrator's word. sha256 `b47838eede86b0520243b74fb37ed391bee4d2261df36fee2235c5d184446032`, tree after both `c97c54748055fed31017a0fe14adc5a52783cffa` |
| Audit's word | none yet (audit two) |
| Server functions touched | none |
| First load, by content | sign-in 0, student Home +22 bytes, teacher Home +22 bytes; the budget check passes |
| Switch ledger | `node scripts/switch-ledger.mjs --base origin/main` exit 0, 21 hunks, all box (a); `switchLedger.test.mjs` 14 of 14 |

**What ran**

- `tests/browser/newViewsSchoolHeights.mjs` (new; six journeys at five heights): **0 failures with the patch, 23 failures on main alone.**
- `tests/platform/newViewsSchoolHeights.test.mjs` (new): 4 of 4; 3 of 4 red with the source put back.
- 708 platform test files, 7,166 tests: 7,164 passed. The two reds: a style test that was right (the student sheet named a width of its own; the rule was rewritten) and the ledger test, read while its records were unboxed. The final cut was run on 275 near tests, all green, both of those among them. The 708 were not run again on the final cut, whose only later change is that one style rule.
- Lint, the colour audit, `npm run build` and the first-load budget: pass.
- **Running now, not finished:** 15 of CI's browser jobs, `polish-screens` among them. **Not run:** `tests/tools`, CI's other plain checks, the emulator suites.

**One wrong turn, so the audit can look there.** The first repair of fault 1 gave the whole page more scroll room. It cleared the buttons and left the answer box a student types in half under the tool row. It was withdrawn. The check's "box being typed in" journey holds that; it is green on main.

### Questions for the owner

1. On a short Chromebook screen, may the calculator's keys be a little shorter so its last row shows whole, the calculator stay below the name bar, and the other four repairs below go in with it? Nothing changes on a taller screen except that the calculator can no longer be dragged under the name bar. **Recommended: yes.**

## Polish notes

| Where: screen and how to reach it | What a visitor sees | Embarrassing in a demo | Who sees it | File and line, if known | Made-up data used |
| --- | --- | --- | --- | --- | --- |
| **1.** New student view, any question with tools, 600 to 768 tall: Shift+Tab back up the question ([picture, before and after](chromebook-heights-new-views/shots/01-button-under-the-task-card-600.jpg)) | The button the keyboard is on (here "Check boundary") is hidden under the pinned task card. **Fixed in this cut** | no | student | `src/components/student/next/studentNext.css:23` | Systems lesson, Classwork Q2, student 910002 |
| **2.** A question, Calculator, 600 and 560 tall, both student views ([picture](chromebook-heights-new-views/shots/02-calculator-560.jpg)) | Its top is under the name bar; at 560 the row with 0 and = is cut in half. At any height it could be dragged under the bar, out of reach of the mouse. **Fixed in this cut** | yes | student | `src/components/CalculatorPanel.jsx:588` | Classwork Q1, student 910002 |
| **3.** New student view with "Larger text", every screen (row N35 of the walk) ([picture](chromebook-heights-new-views/shots/03-assignments-on-the-rail.jpg)) | "Assignments" runs off both sides of the rail and loses its first letter. **Fixed in this cut** (N35's phone part is not) | yes | student | `studentNext.css:147` | student 910005 |
| **4.** New teacher view, Setup, Path Simulator, Start as fresh student, every height ([picture](chromebook-heights-new-views/shots/04-path-simulator-560.jpg)) | "Teacher controls" is pinned and about three windows tall: its lower half shows only at the very end of the page. **Fixed in this cut** | yes | teacher | `src/components/teacher/PathSimulator.jsx:645` | the simulator's own learner |
| **5.** Plan, Assignments, More actions, Print / Answer Key, 600 and 560 tall, both teacher views ([picture](chromebook-heights-new-views/shots/05-print-window-560.jpg)) | Cancel and Export are off the bottom. At 560 nothing can bring them into sight. **Fixed in this cut** | yes | teacher | `src/components/teacher/TeacherAssignmentPdfDialog.jsx:53` | Systems lesson 2 |
| STAAR view, a question just opened, 768 to 633 tall | The "Language tools" row is half under the task card until the page is scrolled. Not fixed: the STAAR view is not one of the new views | no | student | not looked for | STAAR lesson, Practice Q4 |
| New student view, all six supports, a question | The tool row wraps to three lines and takes the room. Not ours: gone with pull request #1005 applied (measured) | yes | student | | student 910005 |

**Not looked at:** the secure Test (lane `secure-test-squeeze`), the graphing calculator's room (accessibility lane), My Math Path's own screens (#1003 and #1006 open), Live Challenge as a player (next), and the TEAMS tabs of a class that is linked to TEAMS: the made-up school's classes are not linked there.
