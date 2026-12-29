# Lane: a new teacher's first day (Q684, piece 2)

Branch `claude/lane-new-teacher-first-day`. Base `9c9f13f819e7` (tree `3e6118ccb1e2`). Audit: audit two. The design: `docs/plans/2026-12-29-new-teacher-first-day.md`.

## 29 December 2026, 17:35 UTC: the first cut. NOT READY: the whole unit suite is running, and the audit's word, CI's browser jobs and the owner's words are owed

| | |
| --- | --- |
| Patch | `slice-patches/new-teacher-first-day/NEW-TEACHER-FIRST-DAY.patch` (**OWNER-GATED**: do you say yes to the words below and to the starter lesson?) |
| sha256 | `0a11df1f298f8f513cb296715abc496a4c9e0a7ea9a6b84a76efeeef662c8543` |
| End tree on `9c9f13f819e7` | `40699355902c4a59ff6dfd93fede530d219f2a4c` |
| Switch | `TEACHER_FIRST_DAY`, false |
| Server functions, rules, indexes | none |
| Ledger from the base in one step | exit 0; 25 hunks, all (b) |

**To land after the walk's Administration button patch** (the lanes lead's ruling: that one goes first, `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS.patch`, sha256 `6d972fd0b1a9…`, tree `952a367b6283`): use `NEW-TEACHER-FIRST-DAY-AFTER-ADMINISTRATION-BUTTON.patch` in place of the one above, sha256 `8001b1b0a5a43a9fa5a0b9c0c86998db6a8e7657cef02a303058cbe8bd8158f4`, end tree `8b190a15c9545b8833b0eac82987b8ccc5b7ce96`. The same code; one ledger file differs. Ledger 0 from that tree and from the base in one step; the two near test files 11 of 11.

**What it does, switched on.** Until a teacher's classes have had a first lesson, Home (both views) shows one next step. The usual view's live room, with its red cards, is not drawn then unless a class is in session. A Library with no lesson at all offers the starter lesson, a file of the website, through the ordinary review.

**What ran**

- **First load, switch off, by content:** 0 bytes on sign-in, student Home and teacher Home. Of the whole build one file differs: `NewTeacherHome`, fetched later, 3 characters. Measured before one line moved within the same element of `TeacherWorkspace.jsx`; to be measured again on the final cut.
- **Own tests:** 13 of 13 (`starterLesson.test.mjs`, `teacherFirstDay.test.mjs`). Seven breaks tried, each red. `switchLedger.test.mjs` 14 of 14 and lint 0, both before that line moved.
- **The lesson:** the authoring validator passes it with no error and no warning. The server's grader marks every key right and a usual slip wrong, over 24 students' versions of each changing question.
- **In a browser, made-up school, sealed rig after "proved", CI's fonts:** both views, laptop and phone, no finding: `tests/browser/teacherFirstDay/journeys.mjs`. Its CI step is a patch of its own, **WORKFLOW**, for the integrator to place: `WORKFLOW-NEW-TEACHER-FIRST-DAY.patch`, sha256 `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4`, in the job `submit-and-finish`, on either form (tree `e585e3597e2c` on the second). The three tests that read the workflows pass with it, 161 of 161; the job itself is not run yet.
- **In a second, made-up district, on the emulators, real sign-in, real rules with the district switch on:** Home showed the step; looking the lesson over stored nothing; creating it stored one lesson with the new district's label; no class of the first district was touched. Google Classroom answered "This is not turned on for your district", as the new-district walk found for every lesson given (its finding 4, piece 3 of Q684). The script: `new-teacher-first-day/second-district-walk.mjs`. Its class was written by hand, since no screen can make one.

**Not run yet:** CI's browser jobs, `tests/tools`, CI's plain checks, the emulator suites. **Not tried:** a student doing the lesson, a screen reader, dark mode, Safari, Firefox.

## Words for the owner

Pictures: `docs/handoffs/lanes/new-teacher-first-day/`, switch on.

1. Home: "Your next step: give your class its first lesson. Nothing is assigned yet, so there is nothing to watch or grade." Button "Open the Library".
2. Library: "Start with a ready lesson. Your Library is empty. This lesson is ready to use: look it over, change what you like, then give it to a class. Nothing is saved until you create it." Button "Look it over". Below: "Have a lesson of your own? Bring it in under Assignments." Button "Open Assignments". If it fails: "The lesson could not be opened. Try again."
3. The starter lesson, all 12 questions with their answers, to read: [`new-teacher-first-day/STARTER-LESSON.md`](new-teacher-first-day/STARTER-LESSON.md).

On the lanes lead's board they are FD1, FD2 and FD3.

## A finding, not cut (the lanes lead's ruling)

Classic Home shows every student red when lessons exist, none is open and no class is in session: `src/components/teacher/LiveClassMonitor.jsx:815` calms the room only when a class is chosen, and outside class time none is. **The new teacher view can show it too, one way:** its own Home draws no student outside class time, but its "Live room" is the classic Home whole, and it stays open when the bell ends the class (`NewTeacherHome.jsx`, `room` is set and nothing closes it). A teacher who leaves the Live room open past the bell then has no class in session and no class chosen for the room, so every student in no lesson turns red until they press Home. From the code; not driven.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it | File and line | Made-up data |
| --- | --- | --- | --- | --- | --- |
| Classic Home, no class in session, lessons exist but none is open | Every student red, "Not started", "Check the device and the sign-in" (read in the code, not driven by this lane) | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx:815` (calm only when a class is chosen) | none |
| Any screen, usual view | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under the title, to a teacher with no class | no | teacher | the header in `src/app/teacher/TeacherWorkspace.jsx` | the harness's school |
