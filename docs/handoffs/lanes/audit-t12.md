# Audit of track 12: a low-memory Chromebook, five patches

By track 1's auditor, standing in on the lanes lead's word of 30 December 2026. Branch of this page: `claude/lane-audit-t01`.
**Read:** `claude/lane-review-student-chromebook-day` at `91927d1a9`, `slice-patches/low-memory-chromebook/`. Base `225bf1b91d64`, tree `73912a073639`.

## The whole suite on the newest tip, my own run: green

31 December 2026, 11:27 to 12:36 UTC, asked for by the lanes lead. The six files on `4d25218b4`, tree `b7598a0b8ed6`, on a clean `npm ci` of its own, with nothing else running; the checkout was clean at the end. **`tests/platform`: 25,919 tests, 25,917 passed, 0 failed, 2 skipped** (the two that need the database emulator). **`tests/tools`: 2,170 of 2,170.** The line's tip moved while it ran; these counts are for the tip named here. The browser jobs were not run on it.

## READY, on the line's newest tip: nothing is owed

31 December 2026, at `d4106d4da`. The line moved to `4d25218b4`. The same six files I passed go on it unchanged; rebuilt here, end tree `b7598a0b8ed6`, the lane's, ledger 0 in one step. **My TAKE on all six stands.** By the lane's word, not seen by me: the 27 browser jobs passed again on `e42ced6aff76`, and 5,486 of 5,486 near tests pass on the newest tip. The whole suite and the browser jobs were not run on that tip.

## The browser jobs, and file 4 cut for the line's newer tip: TAKE

31 December 2026, at `b11002576`.

- **File 4 on the tip,** `4-ON-THE-TIP-293a25167`, sha256 `8a2c5623410c`: **TAKE.** Its app and test lines, and its ledger rows, are the same as those of the file I passed (`cf6363604e89`). Only the place of the rows moved.
- **All six on `293a25167`** (tree `fed0db34ca8d`), rebuilt here in order, with 5 as cut over the trial: `690c6e28c31c`, `2337f48b62c0`, `bd6a6ae1f4af`, `6596066f596b`, `f0ae4ab15a99`, `e42ced6aff76`. All are the lane's. On the last one: ledger 0; lint, no error; the 372 test files that name a changed file, 4,094 of 4,094, none skipped.
- **Browser jobs, by the lane's word and not seen by me:** 60 of the planner's 84, all passed, on `a1a788f586fc`. The other 24 were not run, and the lane's page names them. They were not run again on this tip.
- **The whole unit suite on the tip** (`e42ced6aff76`), by the lane's word at 05:49 UTC and not seen by me: `tests/platform` 25,749 of 25,751 passed, 0 failed, 2 skipped (they need the database emulator); `tests/tools` 2,165 of 2,165. **Nothing more is owed but 27 of the browser jobs, running again on this tree by the lanes lead's ruling.** I did not rebuild the order over the trial's 34 to 61 (end tree `35e04280973e`).

## Verdicts

| Patch | sha256 | Verdict |
| --- | --- | --- |
| 1 SCRATCHPAD-STROKES-KEPT-ONCE | `56289defbaca` | **TAKE** |
| 2 SCHOOL-CALENDAR-COUNTED-ONCE-A-DAY | `2a377aaa644b` | **TAKE** |
| 3 OPENING-A-SCREEN-LETS-GO | `905ad5a5d208` | **TAKE** |
| 4 STUDENT-LESSON-LIST-ONCE-PER-CHANGE | `cf6363604e89`; over the trial `f26b123a4426` | **TAKE** |
| 5 TEACHER-HOME-LESSONS-ONCE-PER-CHANGE | `f68c3f97697f`; over the trial `d636d02c3d2d` | **TAKE** |

**Owed before READY, by the lane:** CI's browser jobs on `a1a788f586fc`. I ran none.

**Since then (19:35 UTC):** the lane reports its whole unit suite on `a1a788f586fc`: `tests/platform` 25,591 of 25,593 passed, 0 failed, 2 skipped; `tests/tools` 2,165 of 2,165. Its count, not seen by me. Its browser jobs are running.

**File 6, CALENDAR-DAY-ON-A-US-CLOCK-TEST-ONLY** (`f268417e01a4`, commit `a1f20ee40`): **TAKE.** One new test file, no app code, for the gap named under "My own breaks" below. Tree `3ac1a7687de1` alone, `4f482cc32a7d` after the five. It passes with the machine on UTC, US Central and Tokyo time. Three breaks of mine, all red on a UTC machine: the day kept by local midnight, by the local date's words, and not compared at all. Ledger 0, lint 0. Files 1 to 5 are byte for byte as audited.

No change is asked. The over-the-trial files of 4 and 5 have the same code and test lines as the others; only the ledger's rows differ.

## Does anything change for a person?

There is no switch, so this is what I tried hardest to break.

- **Every kept answer against a fresh one.** I built the made-up school with my own check in it: each time a kept answer was used it was worked out afresh and compared, and the kept lists were frozen, so that any code writing into one would stop with an error.
  - Patch 4, the student's list: more than 200 comparisons over six screens, a clock tick, a lesson renamed by the teacher, an answer submitted and the way back. None differed.
  - Patch 5, teacher Home's lessons: 39, over students moving, a lesson renamed, extra time taken away and a clock tick. None differed.
  - Patch 2, the calendar: used 15,120 times, one in forty compared, 378. None differed.
  - No page error.
- **Patch 2, the whole year.** Every skill of every course that has a calendar, every seven hours from August to the end of June: 222,324 answers, the same before and after, with the machine's clock on UTC and on US Central.
- **Patch 3, the same walk on both builds side by side:** 21 steps through a teacher's screens, with words typed and not saved, a scrolled page, Live Challenge opened, left and opened again, Secure Exams, two screens pressed at once, and a class chosen while a screen was opening. At each step the words on the page, what was typed, the scroll, the focus and the number of live listeners were the same. (Words typed and not saved in Parent Contacts are lost on leaving it, before the patch and after.)
- **Patch 1.** A finished stroke is let go by the pen before it is recorded, and nothing writes into it after.
- **Patch 4's inputs.** I followed each thing the build is handed to what it reads. All of it is in the key, but for a question dealt again under the same key, which changes no count of tries until an answer is given, and an answer is in the key.

## The savings, measured again

The lane's own script, on my own builds of the base and of the five together. Middle of three runs, then lowest and highest.

| Screen | What | Before | After |
| --- | --- | --- | --- |
| Lesson, scratchpad | JS memory after 5 minutes' use | 148 MB (144 to 168) | **35 MB** (35 to 35) |
| Teacher Gradebook | JS memory after 5 minutes' use | 171 MB (169 to 174) | **34 MB** (34 to 34) |
| Teacher Gradebook | a class opened, until usable | 4.7 s (4.4 to 5.3) | **3.4 s** (3.0 to 3.5) |
| Student Assignments | until usable | 1.08 s (0.80 to 2.11) | **0.29 s** (0.28 to 0.31) |
| Student Grades | until usable | 1.30 s (1.08 to 1.36) | **0.79 s** (0.64 to 0.82) |

My times are longer than the lane's on both sides: another machine. Every run after is faster than every run before. My scratchpad figure before is lower than the lane's 210 MB; fewer strokes in the five minutes would explain it.

## Also run

- **Trees rebuilt from the files, all equal:** five in order, five alone, three over the trial's end (`69e988a3885d`). Sums right.
- **First load:** 138,273 / 663,035 / 789,202 before, 138,273 / 662,925 / 789,103 after.
- **Ledger 0** in one step; **lint 0.**
- **My own breaks: 20.** 19 go red. The other, keeping the calendar's day by local midnight and not UTC's, goes red only where the machine's clock is not UTC, and CI's is UTC. The patch is right; one test with a US clock would hold it. Named, not asked.
- **TT30** in `classLessonControls`, the one test changed in substance, is as strict: it asks for the class in session's own list, spelled out, where it asked for the name of a variable that held it.
- **Near tests,** every file of `tests/platform` that names a changed source file but `App.jsx`: 367 files, 4,049 of 4,049.

## Not run

- The whole unit suite, CI's browser jobs, the emulator suites, the app on the emulators.
- The two Homes' blocked time (`rest.mjs`) and Home's memory: the lane's figures, not repeated.
- A Live Challenge round being played, a secure Test being sat. Patch 3 changes only how a teacher's screen is opened; I opened both screens and played neither.
- A real 4 GB Chromebook. A new bell schedule reaching an open student page: the made-up school did not pass it on; the schedule is in patch 4's key.
- Patch 2 with track 6's patches: the lane says no file is shared. Not checked.
