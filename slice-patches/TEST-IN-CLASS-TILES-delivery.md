# While a class sits a Test, teacher Home calls nobody late (Q456)

| | |
|---|---|
| Patch | `slice-patches/TEST-IN-CLASS-TILES.patch` |
| sha256 | `4b5fb5fcc90c7056c8d073fc3a7551af9642a9011b24a6b1d48b5458c8bc31fd` (second cut; the first was `50aad9c336c8`) |
| Goes on | row 459, tree `74b56d01578f` (sha256 `c11f62e07a88`) |
| Resulting tree | `34149c90d9153f344ff8dd46c59b25ea40452d74` |
| Switch | none |
| Owner | yes to build (Q456); **the merge needs his own yes** |

## What a teacher sees

During a Test's class time, in both views:

- A student Home hears nothing from reads "Not in a lesson": plain, no advice, not counted. Before, the tile was red, "Not started", with "Check the device and the sign-in".
- One line above says "Unit 3 Test is open. Home cannot see who is testing. Open the Test to see each student."
- It is the same with a lesson open too. A raised hand still counts, and a student in the lesson shows the lesson.

In the test class of eight, with one hand up, "7 need a look" becomes "1 need a look", and "7 need you, 6 not started" becomes "1 need you, 0 not started".

Home is as it was where the teacher set no class time or "always open", on the Test's other days, and **where the teacher typed times that run over more than one day**: the server allows 21 days, and every lesson in them would read as if nobody were late.

## Changed after audit eleven's first read

- Times typed over several days no longer count (their change 1).
- A damaged saved time is passed over instead of stopping Home (their change 2).
- In the usual view the line is now in a blue notice box, so it is seen (their polish note).

Pictures: `slice-patches/TEST-IN-CLASS-TILES-shots/`, before and after, usual and new view, 1366 and 390 wide.

## First load, as downloaded, against row 459

| | Change |
|---|---|
| Teacher Home | **+312 bytes** (815,347 to 815,659); +311 with the changing file names taken out |
| Student Home | +10 (699,953 to 699,963); 0 with the file names taken out |
| Sign-in | +2; 0 with the file names taken out |

**This is more than the "about 242" the owner was told.** That figure came from the first sketch. The new view now shows the line whenever the Test is open, not only when nobody needs the teacher; the usual view shows it in a box; and the two changes after the audit are in it (18 bytes over the first cut).

## Checks

- New platform test: 6 of 6. 20,000 made-up cases agree with the server's own Test timetable, leaving out typed times over several days.
- Ten planted faults, all caught; eight were tried on the first cut, five (three of them new) on this one. At first one was not: the made-up timetable gave no class a bell time. The test now has real bells and fails if its cases stop reaching them.
- Browser walk `testInClassJourneys.mjs`: 72 of 72. The first cut's 54 checks gave 14 findings without the change; counting typed days again gives 12.
- Row 459's walk 44 of 44 and the walkthrough driver 34 of 34, both on this cut.
- 1,914 related platform tests pass. Lint 0, ledger 0 against row 459, build 0.

## Not checked

- The full suite on this tree.
- Dark colours, and a screen reader. No control was added, so the keyboard order was not walked.
- A school whose computers are set to another time zone: Home reads the Test's day by the computer's clock, as its attendance does.
