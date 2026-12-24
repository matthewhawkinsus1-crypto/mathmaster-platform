# While a class sits a Test, teacher Home calls nobody late (Q456)

| | |
|---|---|
| Patch | `slice-patches/TEST-IN-CLASS-TILES.patch` |
| sha256 | `50aad9c336c89949e0d93c46f388f6f57d0294ca7cb190f73f1b570fa852058f` |
| Goes on | row 459, tree `74b56d01578f` (sha256 `c11f62e07a88`) |
| Resulting tree | `edb042146d0b3f960ae8fc8e3efce1de2d845dcb` |
| Switch | none |
| Owner | yes to build (Q456); **the merge needs his own yes** |

## What a teacher sees

During a Test's class time, in both views:

- A student Home hears nothing from reads "Not in a lesson": plain, no advice, not counted. Before, the tile was red, "Not started", with "Check the device and the sign-in".
- One line above says "Unit 3 Test is open. Home cannot see who is testing. Open the Test to see each student."
- It is the same with a lesson open too. A raised hand still counts, and a student in the lesson shows the lesson.

In the test class of eight, with one hand up, "7 need a look" becomes "1 need a look", and "7 need you, 6 not started" becomes "1 need you, 0 not started".

Home is as it was where the teacher set no class time or "always open", and on the Test's other days.

Pictures: `slice-patches/TEST-IN-CLASS-TILES-shots/`, before and after, usual and new view, 1366 and 390 wide.

## First load, as downloaded, against row 459

| | Change |
|---|---|
| Teacher Home | **+294 bytes** (815,347 to 815,641); +277 with the changing file names taken out |
| Student Home | +16 (699,953 to 699,969); 0 with the file names taken out |
| Sign-in | +2; 0 with the file names taken out |

**This is more than the "about 242" the owner was told.** That figure came from the first sketch. The new view now shows the line whenever the Test is open, not only when nobody needs the teacher, and the usual view has a gap under it. Four ways of writing it were measured. This is the smallest of them, plus 2 bytes for that gap (file names taken out).

## Checks

- New platform test: 5 of 5, in UTC and in Chicago time. 20,000 made-up cases agree with the server's own Test timetable (2,920 open).
- Eight planted faults, all caught. At first one was not: the made-up timetable gave no class a bell time. The test now has real bells and fails if its cases stop reaching them.
- Browser walk `testInClassJourneys.mjs`: 54 of 54; 14 findings without the change.
- Row 459's walk 44 of 44 and the walkthrough driver 34 of 34, both run before the last spacing change (12px under the line).
- 1,913 related platform tests pass. Lint 0, ledger 0 against row 459, build 0.

## Not checked

- The full suite on this tree.
- Dark colours, and a screen reader. No control was added, so the keyboard order was not walked.
- A school whose computers are set to another time zone: Home reads the Test's day by the computer's clock, as its attendance does.
