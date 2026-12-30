# A student's guided first five minutes, in the demo (track 1c of Q691)

Lane of the lanes lead. Branch `claude/lane-demo-student-five-minutes`. Audit: the student polish audit. Finisher: lane 1a, line `claude/track-demo`.

## Newest (30 December 2026, 01:00 UTC): one small patch more, its suite read to the end

- **The owner said yes to the words (DS1)** and asked for one point first: the teacher and class on the sign-in card. Patches 1 and 2 below are on the demo's joined line as its 4 and 5, with the audit's TAKE. They do not move.
- **The small patch: `4-SIGN-IN-NAMES-FROM-THE-DEMO.patch`**, sha256 `a4b43298af73b21ab01f990c0f3bb13be3349c28a18738ac4479ff7f824e38fa`. It goes after the line's 15: from tree `2a98bc1cfdc7e04e412f73b1a4cad3896b7378d1` to tree `662a749522501e3a3ed89bbbe9cc8fb4a595252b`. Six files, all of them this lane's own. **The student polish audit: TAKE** (30 December, 01:25 UTC).
- **What it does:** the card's student, class and teacher are read from Demo Experience's own data; two checks go red if they differ; "Period 2" leaves the student's account menu. No word of the guide changes.
- **Whole platform suite on that tree: 25,433 passed, 1 failed, 2 skipped, of 25,436.** `tests/tools` 2,165 of 2,165. Lint and the six other plain checks: exit 0.
- **The one red is not this patch's, and it comes and goes with the hour.** `demoSchoolAdministrator.test.mjs`, "no two classes do alike": 12 different middle scores, not 13. The test fixes its own time, but `src/masteryEngine.js:28` weighs a score's age by the real clock. With the clock set to 23:50 UTC on 29 December it is red on the line's end without this patch too; at 23:42 and at 00:20 it is green. It is for the test's own lane to mend. Nothing was edited here.
- **Browser check on the sealed rig:** 117 of 117, laptop and phone.
- **First load, bytes (sign-in / student Home / teacher Home), against the joined end:** switch off 0 / 0 / 0, the build byte for byte the same; on +113 / +2,017 / +2,017.
- **It also applies on the other ends**, own tests and the ledger's 27 of 27 on each: neither owner-gated patch, tree `24c1868f9dee8c72ed437556d321be8481152837`; DM3 only, `51d4f51dc7b8550b8099f4ae739ec3e35659194a`; DM4 only, `3fc4b2062e7ff1c3a4b1c70dc0bc94bcf139270f`. Without DM3 the card says "Alex Rivera", because that end's own data does.
- **The suite on patches 1 and 2 alone was not finished.** It was stopped at 12,801 passed, none failed, for the run above, whose tree holds them.

## Now (29 December 2026, 23:00 UTC): cut once more, not ready yet

**Owed:** the audit's word on what moved, the whole suite once on the line's end (lane 1a runs it after lane 1b's patches), and the owner's yes to the words (DS1, all of them in `demo-student-five-minutes/STUDENT-FIVE-MINUTES.md`).

**Why once more:** `singleClassGuard.test.mjs` was red with patch 1 (`e05962f27af9`, dead). My made-up student named `classPeriod`, which new code may not. My whole suite and the audit found it at about the same time, and the audit took back its TAKE. Its exact change is in: the student's field is `period`, and the screens are asked by class alone. What Home, Assignments and Grades are given is the same (compared field by field, times aside). No test edited.

**The whole suite on the cut before this one** (tree `1d294c51f3a2`), read before its end: 24,511 passed, two red. That one, and `pxFontSizeRatchet`, which was lane 1a's guide and is mended on its line. Both are green on this cut.

**The student polish audit on an earlier cut (`22ae4d6c1cdc`): TAKE WITH CHANGE.** All four are done:

1. The guide's ring pulses three times, not without end. `marksStopBlinking.test.mjs` was red.
2. **One existing check is edited:** `tests/platform/studentQuestionFrame.test.mjs`, "no file of today's imports the frame but the workspace". Old: the workspace alone. New: the workspace and `src/components/demo/firstFive/FirstFiveQuestion.jsx`, those two and no other. It holds the build still while the new student view is off, and with this switch off that file is in no build. The audit wrote the edit.
3. "Nothing was saved" now also reads cookies, IndexedDB, and what the school's database and server were asked. The harness's own 15-second refresh is turned off instead of being left out. Mine: a cookie and a server call planted, each red; the audit planted four.
4. Cut again on the end of the track's line.

Also mine, because lane 1a's Demo Experience now draws itself: my test asks who else draws or loads it. A student page that draws it, or a second file that loads it, is red.

**Base:** `c7d76ab2144fbb693adca84636d7f500e1953a82`, then track 2's nine patches, then lane 1a's three: tree `3e74f0161214be3d202ff541087a7efd50d0f34a`. **These patches no longer apply on the bare base.** Folder: `slice-patches/demo-student-five-minutes/`.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `1-DEMO-STUDENT-FIRST-FIVE.patch`: new files, one row in the switch table, one existing check edited (named above) | `11906abdc779f641d1f99e7da1cf7b5674b0095735682bcd8ba006ae00a5e922` | `f069e23b7554cc4c8a552c7c609b6b9029ca793f` |
| `2-VITE-SWITCH-LINE.patch`: `vite.config.js`, two lines and a comment, for the integrator to place | `6a6bfc7259567259e933196cf944f395cd4d40d64f0778b15befc4552c69b597` | `1298f889101920a0c75deb40a24bb97908164318` |
| `WORKFLOW-DEMO-STUDENT-FIRST-FIVE.patch`: the CI step and its area, for the integrator to place | `144e0aca1d247e56750e39c138b48aa9dcb49c60802cd56ae99ba12099417a94` | not measured |

- **1 and 2 land together:** with 1 alone its own test is red, because it holds the line of 2.
- **Then lane 1a's own two,** its line's 6 (the button in Demo Experience) and 7 (the button on the teacher's guide's last card, OWNER-GATED, DM4). As lane 1a has them they apply unchanged after these: trees `3faf8d2f65ec` and `1bfa6728027e`.
- **The WORKFLOW patch comes last,** after the button: its browser check starts from it.

## What it is

**The switch:** `DEMO_STUDENT_FIRST_FIVE` (`src/demo/firstFive/demoStudentFirstFiveSwitch.js`), off as shipped.

A teacher in Demo Experience presses "See what a student sees". The new student view's real screens open for a made-up student:

1. A sign-in card. One press, no password.
2. Home. One question is left in a lesson.
3. The question. The guide points at Hint, then at the answer.
4. The feedback, for a wrong try and for a right one.
5. Home again. The lesson is finished and the grade has gone from 85% to 90%.
6. Grades, then an end card.

At every step the guide can be left, by its button or by Escape.

**Not changed:** no student screen, no server function, no rule, no stored record. The screens are the real ones, not copies, and none was edited. Grades is today's, because the new view has none of its own.

**Limits:** on a phone the question keeps today's button bar, because `NEW_STUDENT_VIEW` stays off. My Math Path, Rewards and Tests say they are not in this short demo.

## First load (`measure.mjs`; sign-in / student Home / teacher Home)

| | Bytes | Change |
| --- | --- | --- |
| Base | 138,273 / 663,040 / 789,205 | |
| The line's end before these (track 2 and lane 1a) | 138,273 / 663,040 / 789,298 | |
| Patches 1 and 2 | the same | 0 / 0 / 0; the whole build is byte for byte the line's |
| With the button placed, switch off | 138,273 / 663,040 / 789,300 | 0 / 0 / +2 |
| Measured on the bare base: switch on, new student view off | 138,386 / 665,059 / 791,224 | +113 / +2,019 / +2,019 |
| Switch on after the new student view | 138,616 / 668,062 / 794,227 | +22 / +162 / +162 over the new view alone |

**Expected once track 4's cut 1 lands** (measured by track 4, not by this lane; its cut is not ready yet): switch off 0 / 0 / 0, switch on 0 / +389 / +410.

**The cost when on is the owner's to accept when the switch is asked for.** Recommended order: after the new student view.

**Tried once to bring the 2,019 down:** the demo now fetches the question and Grades only when they open, and no longer shares two small modules. That took it from 2,451 to 2,019. The rest is Home's own code, which the build moves into separate files once a second page uses it. Ending that means changing how the whole app is split into files, for every page. Not done: too much risk for this.

## What ran

- **Own tests:** `demoStudentFirstFive.test.mjs`, 12 of 12, and `switchLedger.test.mjs`, 14 of 14. The change broken in 19 ways, each red; among them the demo condition removed, a student's id let through, and a student screen that names the path.
- **The path in a browser** (`tests/browser/demoStudentFirstFive.mjs`; sealed rig, "proved" first, CI's fonts), at 1366x768 and 390x844: 115 checks, all passed on this cut with lane 1a's 6 and 7 in. It compares the school's records and the device's storage before and after: the same. A made-up student who signs in with the switch on meets none of it. Broken in six ways (a cookie, a server call, work kept on the device, the page left covered, the card always in the corner, a student page that carries it), each red.
- `demoPathNamedJourneys.mjs`, the check of main that opens Demo Experience: exit 0 with the button placed.
- Switch ledger from the base in one step: exit 0. CI's own wiring tests (`ci*.test.mjs`) with the WORKFLOW patch: 87 of 87.
- **The secure Test and a student's screens:** with 1 and 2 the build is the base's byte for byte, so no browser job loads a file that differs.
- `tests/tools` on the first cut's tree with 1 and 2: 2,165 of 2,165. CI's plain checks, lint and both builds there: exit 0.
- **One existing check was edited:** named above.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A new lesson, first question right, then Home | the grade falls (87% to 70%): questions not reached yet count as nothing | yes | student, visitor | today's rule; the path avoids it with a lesson that has one question left | this lane's student |
| A question of type `literal` | the heading "Literal Equations" and "type expression for C" over a question that asks for a number | yes, a little | student, visitor | not looked up | "Cell Phone Plan Modeling Lab" |

## Pictures

In `demo-student-five-minutes/`: `01-entry` to `11-end` at 1366x768, `12-phone-all` at 390x844. In CI's fonts, made-up people only.
