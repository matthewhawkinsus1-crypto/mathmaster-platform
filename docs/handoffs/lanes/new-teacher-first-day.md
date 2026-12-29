# Lane: a new teacher's first day (Q684, piece 2)

Branch `claude/lane-new-teacher-first-day`. Base `9c9f13f819e7` (tree `3e6118ccb1e2`). Audit: audit two. The design: `docs/plans/2026-12-29-new-teacher-first-day.md`.

## 29 December 2026, 17:55 UTC: the second cut, after audit two's first read. NOT READY: the whole unit suite is running on it

| | On `9c9f13f819e7` alone | After the walk's Administration button patch, which lands first |
| --- | --- | --- |
| Patch, in `slice-patches/new-teacher-first-day/` | `NEW-TEACHER-FIRST-DAY.patch` | `NEW-TEACHER-FIRST-DAY-AFTER-ADMINISTRATION-BUTTON.patch` |
| sha256 | `d5bcabce40648fcdf573047dceba4e417e4d8fdf9e25ed742f105605ac1ab849` | `df7691413bcae47e90412ba17539bbd95b7fb47014c5a19b2aa99286ab316293` |
| End tree | `a8053f6e5f70bb5477f810162e28f57f512dd766` | `3560e5c211086652cb43c76ec59b2a7453063873` (on tree `952a367b6283`) |
| Ledger in one step | 0 | 0, from both |

**OWNER-GATED** on FD1 to FD3. Switch `TEACHER_FIRST_DAY`, false. No server function, rule or index. The two forms differ in one ledger file. The first cut (`0a11df1f298f`, `8001b1b0a5a4`) is void.

**Changed for audit two:** the exit ticket's second question is now one the lesson teaches (a two-step equation with parentheses; before, a check with the variable on both sides); each question names its own standard first; a teacher who taught a lesson last year is not "new" in August; attendance has a way in when a class has no bell times; no step with no connection; the percent story is now liters.

**What ran on this cut**

- **First load, switch off, by content:** 0 bytes on sign-in, student Home and teacher Home.
- **Own tests:** 15 of 15. Twelve breaks tried in all, seven of them on the first cut; each red. Lint 0.
- **The lesson:** the authoring validator passes it with no error and no warning; every key marked right by the server's grader, usual slips wrong. The dollar amounts of question 2 draw as money in the student preview.
- **In a browser,** made-up school, sealed rig after "proved", CI's fonts: `tests/browser/teacherFirstDay/journeys.mjs`, both views, laptop and phone, 54 checks, no finding, attendance with no bell times among them.
- **On the first cut only:** the walk in a second, made-up district on the emulators, real sign-in, the rules' district switch on: looking the lesson over stored nothing, creating it stored one lesson with the new district's label, no class of the first district was touched. Google Classroom answered "This is not turned on for your district" (piece 3 of Q684). The script: `new-teacher-first-day/second-district-walk.mjs`. The way the lesson is saved has not changed since.

**The CI step is a patch of its own, WORKFLOW,** for the integrator to place: `WORKFLOW-NEW-TEACHER-FIRST-DAY.patch`, sha256 `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4`, in the job `submit-and-finish`, on either form. The three tests that read the workflows passed with it on the first cut, 161 of 161; the job itself is not run yet.

**Needs the integrator's go-ahead by file:** `vite.config.js`, `src/app/teacher/TeacherWorkspace.jsx`, `src/components/teacher/next/NewTeacherHome.jsx`.

**Not run yet:** the whole unit suite (running), `tests/tools`, CI's plain checks, the emulator suites, CI's browser jobs. **Not tried:** a student doing the lesson from start to end, a screen reader, dark mode, Safari, Firefox.

## Words for the owner

Pictures: `docs/handoffs/lanes/new-teacher-first-day/`, switch on.

1. Home: "Your next step: give your class its first lesson. Nothing is assigned yet, so there is nothing to watch or grade." Button "Open the Library". Under it, "Attendance:" and the teacher's classes by name (usual view only). `no-lesson-laptop-usual.jpg`, `no-lesson-laptop-new.jpg`, `attendance-laptop-usual.jpg`.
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
