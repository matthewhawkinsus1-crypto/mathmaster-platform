# Lane: a new teacher's first day (Q684, piece 2)

Branch `claude/lane-new-teacher-first-day`. Base `9c9f13f819e7` (tree `3e6118ccb1e2`). Audit: audit two. The design: `docs/plans/2026-12-29-new-teacher-first-day.md`.

## 29 December 2026: patch 10, the starter lesson mended

The owner said yes to FD3 with two points mended first, and to FD3a (the lanes lead's board). Both are built as a patch after 09; 01 to 09 do not change. Audit two read the first cut: TAKE WITH CHANGES, one line; the cut in `LINE.md` has it, every run green, end tree `90162b98cc7e`. Audit two: CONFIRMED, TAKE. **Waiting on others only: the integrator's go-ahead for three files, and the base's own test cure.** `STARTER-LESSON.md` already shows the mended lesson.

## 29 December 2026, 23:27 UTC: where it stands

Nine patches, end tree `e5b67bb346d0` on `c7d76ab2144f`, all in `slice-patches/track-first-day/LINE.md`. Both audits: TAKE. Whole unit suite, tools, plain checks and ledger green; 20 of 20 browser jobs green once the base has its own one-line test cure. The owner's yes (words and building; no merge, release or switch): FD1, FD2, FD4, FD5, FD6, FD7, HT1, HT2 and the 95 bytes on the teacher Home. **Waiting (FD3 since answered, see above): the integrator's go-ahead for three files; the cure in the base.**

## 29 December 2026: on the new base (Q691). The line is `slice-patches/track-first-day/LINE.md`

**Audit two on the fourth cut below: TAKE once the owner says yes** (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two`, `c284d9fff`). The patch is cut again on `c7d76ab2144f`: one ledger record, no other line. The walk's button patch is in that base, so one form is left; the files in `slice-patches/new-teacher-first-day/` are for the old base only.

## 29 December 2026, 18:40 UTC: the fourth cut, after the whole unit suite found four faults in the third. every run green, audit two's TAKE once the owner says yes; replaced by the cut on the new base

**The order, all in `slice-patches/new-teacher-first-day/` but the first:**

| | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | the walk's `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS.patch` | `6d972fd0b1a9dd5da24e81f3fb6afc19d95fa2e68df1a7d2f9981e1adb48c1d3` | `952a367b62834c757f39b4571d9f49240448af2f` |
| 2 | `NEW-TEACHER-FIRST-DAY-AFTER-ADMINISTRATION-BUTTON.patch` | `dcb967fc9e672b72080934defb3a84f73b1ffb6d14d93c11161376ed9c4b93bb` | `bde184f3449eeee815fa287738eaee21ee1e17d6` |
| 3 | `VITE-SWITCH-LINE.patch` | `32743edb2f549accd7c84619675db7374cd7c9b5fa24f86951d8f2350707f9f0` | `dee4e7d03df15a924903262c14d70b6e0a210f9a` |
| 4 | `WORKFLOW-NEW-TEACHER-FIRST-DAY.patch`, for the integrator to place | `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4` | |

**2 and 3 land together, never 2 alone.** Without 3 the screens draw as before, but nothing folds away: teacher Home's first load grows by 859 bytes and student Home's by 31 (measured on the third cut). With both, 0 on all three (by content).

Without the walk's patch, on `9c9f13f819e7`: `NEW-TEACHER-FIRST-DAY.patch`, sha256 `ab7bd93692d8446d30e3b095fcb5bd4e2f0787f7806ce4362d8edb4ebc4baf5a`, tree `e91c5c69fa6f7ce7a551a38c8a676d86349bee63`; then the same file 3, tree `e66c24211fa7d0eac9d9fc6f77b412c2857de585`. One ledger file differs between the two forms.

**OWNER-GATED** on FD1 to FD3. Switch `TEACHER_FIRST_DAY`, false. No server function, rule or index. Ledger from `9c9f13f819e7` in one step: 0 on each of the four trees above that hold this patch. The earlier cuts are void.

**Changed for audit two:** the exit ticket's second question is now one the lesson teaches (a two-step equation with parentheses; before, a check with the variable on both sides); each question names its own standard first; a teacher who taught a lesson last year is not "new" in August; attendance has a way in when a class has no bell times; no step with no connection; the percent story is now liters.

**The whole unit suite on the third cut** (tree `20b06f6abe9e`, 17:50 to 18:28 UTC): 25,070 tests, 25,061 pass, 7 fail, 2 skipped.

- **Four were this patch's,** green on the bare base: `firstLoadBudget`, `newTeacherView`, `singleClassGuard`, `studentSupportMonitoring`. Each holds a rule of the repository's. The code was changed to keep the rule; no existing test was edited.
- **Three were this machine's:** `myTeamsGradeRender` and `hintPanelRoom` ran out of a 60-second limit for loading a file, and `districtWrappedTestCycle` was killed when memory ran out (sixteen test files at once on four cores). All three pass alone, on that tree and on the bare base.

**What ran on this cut**

- **The whole unit suite,** tree `dee4e7d03df1`, 18:32 to 19:13 UTC, four shards with one file at a time in each: 25,075 tests, 25,073 pass, 0 fail, 2 skipped (the two callable tests that need the emulators).
- **CI's plain checks:** 20 of 20 exit 0, build, first-load check and lint among them.
- **`tests/tools`:** 2,165 of 2,165.
- **CI's browser jobs,** sealed rig, two at a time, 19:16 to 20:23 UTC, on tree `b93fb4e67a86` (the WORKFLOW file on top): **13 of 13 pass, 123 commands, every exit 0, no alarm.** `teacher`, `teacher-new-view`, `submit-and-finish` (with this patch's own step), `app-urls`, both halves of `polish-screens` and of `pass3-student-journeys`, `real-rules-browser`, `browser-accessibility-new-teacher-view`, the three `browser-teacher-a11y-sweep`. The other jobs CI would run, because a workflow file changes, were not run: with the switch off one built file differs, by 3 characters.
- **Emulator suites:** none reads a file this patch changes (looked for by name in `tests/integration`), so none was run. The rules journeys that open the app are among the browser jobs.

- **First load, switch off, by content:** 0 bytes on sign-in, student Home and teacher Home.
- **Own tests, and the seven files above:** 81 of 81. Twelve breaks were tried on the earlier cuts, each red. Lint 0.
- **The lesson,** unchanged since the second cut: the authoring validator passes it with no error and no warning; every key marked right by the server's grader, usual slips wrong. The dollar amounts of question 2 draw as money in the student preview.
- **In a browser,** made-up school, sealed rig after "proved", CI's fonts: `tests/browser/teacherFirstDay/journeys.mjs`, both views, laptop and phone, 54 checks, no finding.
- **In a second, made-up district on the emulators,** real sign-in, the rules' district switch on: looking the lesson over stored nothing, creating it stored one lesson with the new district's label, no class of the first district was touched. The script's last line is red: Google Classroom answered "This is not turned on for your district", as the new-district walk found for every lesson given (piece 3 of Q684). The script: `new-teacher-first-day/second-district-walk.mjs`.

**The CI step is a patch of its own, WORKFLOW,** for the integrator to place: `WORKFLOW-NEW-TEACHER-FIRST-DAY.patch`, sha256 `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4`, in the job `submit-and-finish`, on either form. The three tests that read the workflows passed with it on the first cut, 161 of 161. The job, run on the fourth cut, takes 209 seconds of its 20 minutes and passes.

**Needs the integrator's go-ahead by file:** `vite.config.js`, `src/app/teacher/TeacherWorkspace.jsx`, `src/components/teacher/next/NewTeacherHome.jsx`.

**Not tried:** a student doing the lesson from start to end, a screen reader, dark mode, Safari, Firefox.

## Words for the owner

Pictures: `docs/handoffs/lanes/new-teacher-first-day/`, switch on.

1. Home: "Your next step: give your class its first lesson. Nothing is assigned yet, so there is nothing to watch or grade." Button "Open the Library". Under it, "Attendance:" and the teacher's classes by name (usual view only). `no-lesson-laptop-usual.jpg`, `no-lesson-laptop-new.jpg`, `attendance-laptop-usual.jpg`.
2. Library: "Start with a ready lesson. Your Library is empty. This lesson is ready to use: look it over, change what you like, then give it to a class. Nothing is saved until you create it." Button "Look it over". Below: "Have a lesson of your own? Bring it in under Assignments." Button "Open Assignments". If it fails: "The lesson could not be opened. Try again."
3. The starter lesson, all 12 questions with their answers, to read: [`new-teacher-first-day/STARTER-LESSON.md`](new-teacher-first-day/STARTER-LESSON.md).

On the lanes lead's board they are FD1, FD2 and FD3. FD4, a sentence and two links for a person with no class, is a patch of its own after this one: 03 in `slice-patches/track-first-day/LINE.md`, where the whole track's line and its state are kept.

## A finding, not cut (the lanes lead's ruling)

Classic Home shows every student red when lessons exist, none is open and no class is in session: `src/components/teacher/LiveClassMonitor.jsx:815` calms the room only when a class is chosen, and outside class time none is. **The new teacher view can show it too, one way:** its own Home draws no student outside class time, but its "Live room" is the classic Home whole, and it stays open when the bell ends the class (`NewTeacherHome.jsx`, `room` is set and nothing closes it). A teacher who leaves the Live room open past the bell then has no class in session and no class chosen for the room, so every student in no lesson turns red until they press Home. From the code; not driven.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it | File and line | Made-up data |
| --- | --- | --- | --- | --- | --- |
| Classic Home, no class in session, lessons exist but none is open | Every student red, "Not started", "Check the device and the sign-in" (read in the code, not driven by this lane) | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx:815` (calm only when a class is chosen) | none |
| Any screen, usual view | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under the title, to a teacher with no class | no | teacher | the header in `src/app/teacher/TeacherWorkspace.jsx` | the harness's school |
