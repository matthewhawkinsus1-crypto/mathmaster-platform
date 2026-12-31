# Track 12: a low-memory Chromebook

Lane `claude/lane-review-student-chromebook-day`. Base `225bf1b91d64`, tree `73912a073639`. No switch: nothing a person sees changes. Box **d** for every hunk.

Apply in number order with `git apply --index`; each also applies alone. Over the integrator's trial (at `78bd469b42b6`, tree `69e988a3885d`) use the two `-OVER-THE-TRIAL` files in place of 4 and 5. Sums: `SHA256SUMS`.

| Patch | Tree, in order | Tree, alone | Tree, over the trial |
| --- | --- | --- | --- |
| 1 SCRATCHPAD-STROKES-KEPT-ONCE | `0510f2d5bf54` | `0510f2d5bf54` | |
| 2 SCHOOL-CALENDAR-COUNTED-ONCE-A-DAY | `f6b022bae826` | `3b9c98badda0` | |
| 3 OPENING-A-SCREEN-LETS-GO | `142bc09f97b2` | `2dc6b3c9d97d` | `6bdfc191d0c8` |
| 4 STUDENT-LESSON-LIST-ONCE-PER-CHANGE | `6041fb97d1e5` | `b2ef3c196703` | `6712ef18663d` |
| 5 TEACHER-HOME-LESSONS-ONCE-PER-CHANGE | `a1a788f586fc` | `83c7586b6940` | `a39cc1e40e96` |

## What each one does, and every app file it touches

None of these files is on rule 10's ask-first list.

1. **Undo on the scratchpad kept up to sixty copies of every stroke.** It keeps the strokes themselves; a finished stroke never changes. `src/ScratchpadOverlay.jsx`, `src/useUndoHistory.js` (a new option only the scratchpad asks for).
2. **The school calendar was counted again for every student, and again at every tick of the clock.** Once a day now. `src/platform/path/curriculumCalendar.js`, `curriculumPacing.js`, `studentPathOptions.js`, `staticMapProvider.js` (new: moved out so that no student downloads it), `src/components/teacher/PathSimulator.jsx` (its import).
3. **Every screen a teacher opened stayed in memory, records and all, until the tab was closed.** `src/app/teacher/useScreenOpening.js`.
4. **A student's lesson list was built again each time the app was drawn:** 17 times on opening Home, 5 now. `src/App.jsx`, one list's inputs and one call. Track 11 may touch other lines of this file.
5. **Every move of a student had a teacher's Home describe all its lessons again.** 10 times a minute at rest, 2 now; more in a class at work. `src/TeacherHome.jsx`, `src/platform/teacher/classLessonControls.js`.

## Before and after

| Screen | What | Before | After | Patch |
| --- | --- | --- | --- | --- |
| Lesson, scratchpad | JS memory after 5 minutes' drawing, about 500 strokes | 210 MB (191 to 214) | **37 MB** (37 to 37) | 1 |
| Teacher Gradebook | JS memory after 5 minutes' use | 174 MB (174 to 174) | **34 MB** (34 to 35) | 3 |
| Teacher Live class (Home) | JS memory after 5 minutes' use | 39 MB (38 to 39) | **29 MB** (29 to 29) | 3 |
| Teacher Gradebook | a class opened, until usable | 3.3 s (2.9 to 3.5) | **1.8 s** (1.8 to 2.0) | 2 |
| Teacher Gradebook | page blocked, in 95 s left alone | 2.7 s (2.7 to 2.8) | **2.0 s** (1.5 to 2.1) | 2 |
| Teacher Live class (Home) | page blocked, in 95 s left alone | 4.6 s (4.1 to 5.1) | **2.1 s** (2.0 to 2.4) | 5 |
| Student Home | page blocked, in 95 s left alone | 1.6 s (1.5 to 1.9) | **1.0 s** (0.9 to 1.1) | 4 |
| Student Assignments | until usable | 531 ms (518 to 557) | **247 ms** (181 to 261) | 4 |
| Student Grades | until usable | 775 ms (752 to 783) | **397 ms** (383 to 448) | 4 |

"Blocked" is the sum of the tasks over 50 ms. **No gain claimed:** how soon student Home and teacher Home first open; both are inside their own spread. The memory runs and the student rows were made on patches 1 to 4 with an earlier cut of 2; the teacher's times and blocked times on the finished five.

First load, `slice-patches/first-load-bytes/measure.mjs`, sign-in / student Home / teacher Home: on the base **0 / -110 / -99**; over the trial **0 / -21 / -30**. Nothing new loads late.

## The lead's four questions

- **Track 6** (`slice-patches/t06-district-calendar/`): no file in common with any of its patches. Its piece A before these five or after them gives one tree, `e2a37e39a356`. Patch 2 is about the course calendar behind My Math Path, not a district's closed days for due dates and lateness.
- **"Once a day" across midnight, and when closed days change:** the answer is kept by the day, the calendar and its closed days. Held on the last millisecond before and the first of twelve of the calendar's own first days, and for closed days changed while the page is open, on a new calendar and on the same one.
- **Undo restores exactly:** after each of 60 Undos the paper holds, line for line and colour for colour, what it held before that stroke. Red when Undo skips a step, when a kept step is written into, and with one step fewer.
- **Nothing is lost on coming back to a screen:** words typed and not saved, how far a part is scrolled, its element and its live listener are untouched over twelve screens. A screen that is itself closed when another opens is closed as it was before: this patch does not touch that.

## Tests changed, not only added

- `ccmrPathways`, `prerequisiteGraph`, `recommendationEngine`, `studentPanel`: one import line each, `staticMapProvider`'s new place.
- `classLessonControls` TT30: it held Home to a variable's name, `roster: supportRoster`. It now holds Home to the class in session's own list. As strict.

22 breaks by hand, each red on the finished tests.

## How it was measured

The shared rig `8590bdb9345e`, "proved" before any page. The built demo school (5420) at a teacher's full load: 8 classes, 170 students, 110 lessons. The student has about 40 lessons. 1366 x 768. Times: CPU slowed 6 times, one page at a time, base and patched in turn. Memory: after a forced clean-up, runs side by side, CPU not slowed. Three runs each; the middle one, then the lowest and highest.

`measure/`: `screens.mjs` (each screen's steps are in it), `rest.mjs` (left alone for 95 s), `count.mjs` (how often a function runs), `kept.mjs` (what holds memory, and by which way). They need `RIG=<the rig's folder>` and `TREE=<a checkout>`, inside the rig's `in.sh`.

## NOT measured

- **A real 4 GB Chromebook.** Slowing the CPU does not limit memory: these runs do not say whether a tab would survive there.
- **A Live Challenge round:** its page needs a server bridge.
- **The live app on the emulators:** these are the demo school's builds, whose stand-ins and lessons add to every total. The differences are the app's own.
- A Path practice question and a secure Test were measured on their own test pages, not inside the app.

## 6, a test only, cut after the audit

`6-CALENDAR-DAY-ON-A-US-CLOCK-TEST-ONLY.patch`: one new test file, no app code. The auditor found that keeping the calendar's day by the laptop's own midnight would pass on a machine set to UTC, as CI is. This test sets two US clocks, so it goes red there too. Green on patch 2, on the base alone (tree `3ac1a7687de1`) and after the five (`4f482cc32a7d`); lint and ledger exit 0. 2 breaks by hand, both red on a UTC machine. The whole suite and the browser jobs below are on the five without it. The auditor says TAKE; the five do not need it.

## Which files to apply now

**The newest tip, `4d25218b4` (tree `5e08a99e2313`), the trial's second step on it: apply 1, 2, 3, `4-ON-THE-TIP-293a25167`, `5-OVER-THE-TRIAL`, 6.** Trees `532afe4c721a`, `c87086d5c5b4`, `2e89148024ea`, `ac17e88042c4`, `a43013563646`, **`b7598a0b8ed6`**. One landing of all six there, `node scripts/switch-ledger.mjs --base 4d25218b4`: exit 0. Lint exit 0; the 518 test files that name one of the changed files: 5,486 of 5,486. The whole unit suite and the browser jobs were not run on this tip.
Over what is left of the trial there (54 to 61, 42 files, tree `4b8a1f409089`): the same, but `4-OVER-THE-TRIAL` for 4. End tree `1753963bc42c`, one landing exit 0.

The rest of this part is about the tip before it.


The line moved after these were cut. Its tip is `293a25167` (tree `fed0db34ca8d`), with the trial's first step on it.

| Step | On the tip | Tree after | Over the trial's 34 to 61, all 72 on the tip (`aa6bf0cc8267`) | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `1-SCRATCHPAD...` | `690c6e28c31c` | the same file | `a5392f6acd63` |
| 2 | `2-SCHOOL-CALENDAR...` | `2337f48b62c0` | the same file | `72e04b18180c` |
| 3 | `3-OPENING-A-SCREEN...` | `bd6a6ae1f4af` | the same file | `8fa928054e58` |
| 4 | **`4-ON-THE-TIP-293a25167`** | `6596066f596b` | `4-OVER-THE-TRIAL` | `76063941c1e7` |
| 5 | **`5-OVER-THE-TRIAL`** | `f0ae4ab15a99` | `5-OVER-THE-TRIAL` | `8a9c619d7526` |
| 6 | `6-CALENDAR-DAY...` | `e42ced6aff76` | the same file | `35e04280973e` |

- `4-ON-THE-TIP-293a25167` is new. Its app and test lines are file 4's, line for line; only the place of its rows in the shared ledger record differs. The auditor says TAKE, and got the same six trees on the tip by its own build; it did not rebuild the order over the trial.
- **Ledger, all six in ONE landing** (one commit of the end tree on its base, `node scripts/switch-ledger.mjs --base <base>`):
  - on the tip, `--base 293a25167`, tree `e42ced6aff76`: **exit 0**; also 0 after each file.
  - over the trial's 34 to 61, `--base` the trial's end `aa6bf0cc8267`, tree `35e04280973e`: **exit 0**. From `23f5bdcca`, the base the trial's page names: **exit 0**.
  - the trial and these six landed together on the tip, `--base 293a25167`: exit 1, 19 with no box and 13 gone. The same 32 without these six, and none is in a file of theirs: it is the trial's own.
- The tests named here pass on both, 44 of 44; lint exit 0 on both. **Whole unit suite on the tip with the six (`e42ced6aff76`): `tests/platform` exit 0, 25,751 tests, 25,749 passed, 0 failed, 2 skipped (the same two); `tests/tools` exit 0, 2,165 passed.**
- **Browser jobs, which ran on which tree.** All 60: the first base with the five, `a1a788f586fc`, 60 passed, 0 red. 27 of them again on this tip with the six, `e42ced6aff76`, 27 passed, 0 red: those whose page loads `src/App.jsx` or `src/TeacherHome.jsx`, the two app files changed both here and on the line. The other 33 did not run on this tip. On both trees `node_modules` was a real folder and "outside of Vite" counts 0, so the mathematics was drawn in its own fonts.
  The 27: `accessibility-certification`: `browser-accessibility-keyboard-and-names`, `browser-focus-not-obscured`, `browser-accessibility-new-teacher-view`; `student-runtime-browser-gates`: `student-runtime`, `student-runtime-4`, `pass3-student-screens`, `pass3-student-screens-2`; `student-teacher-journeys`: `teacher`, `teacher-case-review`, `teacher-drafts`, `question-editor`, `district-id`, `honors-ccmr`, `radical-server-grading`, `submit-and-finish`, `private-controls`, `restored-draft-focus`, `step-algebra-operand`, `polish-screens`, `polish-screens-2`, `app-urls`, `student-teaching`, `student-grade-journeys`, `pass3-student-journeys`, `pass3-student-journeys-2`, `teacher-new-view`; `work-view-browser-matrix`: `work-view-opener-cover`.

### The built site, with and without the six

| | Files | First load, sign-in / student Home / teacher Home | Whole site, bytes | Whole site, gzip |
| --- | --- | --- | --- | --- |
| Old base, the five (`a1a788f586fc`) | 829, 0 more | 0 / -110 / -99 | -97 | +68 |
| The tip, the six (`e42ced6aff76`) | 743, 0 more | 0 / -54 / -2 | -76 | +100 |

Near each other, not the same. The tip joins small files into shared ones. A shared file that changes gives its parts new short names, so there 134 files differ: 127 only in those machine-made names of one to three letters, 7 in content. On the old base 8 files differ, all in content.

## Suites and browser jobs, tree `a1a788f586fc`

- Whole unit suite, finished: `tests/platform` exit 0, 25,593 tests, 25,591 passed, 0 failed, 2 skipped; `tests/tools` exit 0, 2,165 passed. The 2 skipped are the repository's own: they run only beside the database emulator (`{ skip: !process.env.FIRESTORE_EMULATOR_HOST }`).
- CI's planner names 84 browser jobs for these files, because `src/App.jsx` is one of them. 60 were chosen with the lead: **all 60 passed, 0 red, none run twice to get there.** (A two-hour limit cut the run four times; the job it cut was run again from its start.)
- Emulator suites not run: no file here is server code.

**The other 24 are NOT RUN:**

- `accessibility-certification`: `browser-accessibility-ratchet`, `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `browser-large-text/1`, `browser-large-text/2`, `browser-large-text/3`, `browser-teacher-large-text/1`, `browser-teacher-large-text/2`, `browser-teacher-large-text/3`, `browser-teacher-a11y-sweep/1`, `browser-teacher-a11y-sweep/2`, `browser-teacher-a11y-sweep/3`, `browser-keyboard-sweep/phone-1`, `browser-keyboard-sweep/phone-2`, `browser-keyboard-sweep/phone-3`, `browser-accessibility-math-tools-lab`, `browser-accessibility-math-tools-lab-contrast`, `browser-accessibility-math-tools-lab-contrast-dark`.
- `interactive-capability-certification`: `certify/capabilities`.
- `theme-certification`: `browser-readability`, `forced-colours/desktop`, `forced-colours/phone`, `forced-colours-lab/desktop`, `forced-colours-lab/phone`.
