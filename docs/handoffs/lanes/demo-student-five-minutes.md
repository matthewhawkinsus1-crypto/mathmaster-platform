# A student's guided first five minutes, in the demo (track 1c of Q691)

Lane of the lanes lead. Branch `claude/lane-demo-student-five-minutes`. Audit: the student polish audit. Finisher: lane 1a, line `claude/track-demo`.

## Now (29 December 2026, about 20:52 UTC): cut, not ready yet

**Owed:** the end of the whole platform suite and of `tests/tools` (both running, no failure so far), the audit's word, the owner's yes to the words (DS1, all of them in `demo-student-five-minutes/STUDENT-FIVE-MINUTES.md`), and the student's name from lane 1b.

Base: `c7d76ab2144fbb693adca84636d7f500e1953a82`. Folder: `slice-patches/demo-student-five-minutes/`.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `1-DEMO-STUDENT-FIRST-FIVE.patch`: new files only, one row in the switch table | `4150d736353009e636559f7aa25f7707024a19d8672e39ef52223e8676f2646f` | `38acc09d1e020576f74742594cf69f80a68ff8b2` |
| `2-VITE-SWITCH-LINE.patch`: `vite.config.js`, two lines and a comment, for the integrator to place | `9bed4d129bfed1a194c4f5cc4f4e342202563670a23299f0535b75ccdb7c6e55` | `56ee4de08bfba62a809b96e0347c4a05385be5fa` |
| `WORKFLOW-DEMO-STUDENT-FIRST-FIVE.patch`: the CI step and its area, for the integrator to place | `144e0aca1d247e56750e39c138b48aa9dcb49c60802cd56ae99ba12099417a94` | not measured |

- **1 and 2 land together:** with 1 alone its own test is red, because it holds the line of 2.
- **Then lane 1a** places the button in `DemoExperience.jsx` (the text is in the folder). Until then the switch opens nothing. With my form of it the tree is `62b11991ac27b38caa0c6ee17ac16c7cd129f88e`.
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
| Patches 1 and 2 | the same | 0 / 0 / 0; the whole build is byte for byte the base's |
| With the button placed, switch off | 138,273 / 663,040 / 789,203 | 0 / 0 / -2; by content only Demo Experience's own file and the manifest differ |
| Switch on, new student view off | 138,386 / 665,059 / 791,224 | +113 / +2,019 / +2,019 |
| Switch on after the new student view | 138,616 / 668,062 / 794,227 | +22 / +162 / +162 over the new view alone |

**The cost when on is the owner's to accept when the switch is asked for.** Recommended order: after the new student view.

**Tried once to bring the 2,019 down:** the demo now fetches the question and Grades only when they open, and no longer shares two small modules. That took it from 2,451 to 2,019. The rest is Home's own code, which the build moves into separate files once a second page uses it. Ending that means changing how the whole app is split into files, for every page. Not done: too much risk for this.

## What ran

- **Own tests:** `demoStudentFirstFive.test.mjs`, 12 of 12, and `switchLedger.test.mjs`, 14 of 14. The change broken in 15 ways, each red; among them the demo condition removed, a student's id let through, and a student screen that names the path.
- **The path in a browser** (`tests/browser/demoStudentFirstFive.mjs`; sealed rig, "proved" first, CI's fonts), at 1366x768 and 390x844: 115 checks, all passed. It compares the school's records and the device's storage before and after: the same, letter for letter. A made-up student who signs in with the switch on meets none of it. Broken in four ways (work kept on the device, the page left covered, the card always in the corner, a student page that carries it), each red.
- `demoPathNamedJourneys.mjs`, the check of main that opens Demo Experience: exit 0 with the button placed.
- Switch ledger from the base in one step: exit 0. CI's own wiring tests (`ci*.test.mjs`) with the WORKFLOW patch: 87 of 87.
- **The secure Test and a student's screens:** with 1 and 2 the build is the base's byte for byte, so no browser job loads a file that differs.
- **No existing check was edited.**

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A new lesson, first question right, then Home | the grade falls (87% to 70%): questions not reached yet count as nothing | yes | student, visitor | today's rule; the path avoids it with a lesson that has one question left | this lane's student |
| A question of type `literal` | the heading "Literal Equations" and "type expression for C" over a question that asks for a number | yes, a little | student, visitor | not looked up | "Cell Phone Plan Modeling Lab" |

## Pictures

In `demo-student-five-minutes/`: `01-entry` to `11-end` at 1366x768, `12-phone-all` at 390x844. In CI's fonts, made-up people only.
