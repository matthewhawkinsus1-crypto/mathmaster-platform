# Track 2, "the first day": the one line (Q691)

Finisher: the lane `claude/lane-new-teacher-first-day`. The line is kept here, on that lane's own branch. Base: `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), on `claude/lane-after-release-set`. Apply in number order with `git apply --index`.

| # | Patch | sha256 | Tree after | Switch | Owner | Audit |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | `01-NEW-TEACHER-FIRST-DAY.patch` | `b7df0209a70b154897cbddf4cebdc38c7bf03201e58487b95a6c68a04c83c5cf` | `214bf30d50c39a1721fc79cb913b3120db2b506a` | `TEACHER_FIRST_DAY`, off | FD1, FD2: yes to the words and to building, 2026-12-29 (lanes lead's board). **FD3 waiting: OWNER-GATED** | Audit two: TAKE once the owner says yes, CONFIRMED on this cut |
| 02 | `02-VITE-SWITCH-LINE.patch`, **with 01 or not at all** | `32743edb2f549accd7c84619675db7374cd7c9b5fa24f86951d8f2350707f9f0` | `b2730caa2174c1046ab851a83c8b480390da10d4` | the same | the same | the same file the audit took |
| 03 | `03-FD4-LOOK-AROUND-WITH-NO-CLASS.patch` | `afc90ec31027980bd3050347cb0da136531d604f6ca83cde14d92f11d33aa61b` | `a272939f8bf725b353a5466ab0e64f387e42dba1` | `TEACHER_FIRST_DAY`, off | FD4: yes to the words and to building, 2026-12-29 (lanes lead's board) | Audit two: TAKE, once the owner says yes and the whole suite and browser jobs are green on the line's end |
| 04 | `04-NOBODY-LATE-BETWEEN-CLASSES.patch` | `4f020f7ca818526a6067f8444fe39cc39ade064553786e24daa195480cd6c451` | `66d50f0251cadaeb0290795c9cf8353ebdeaa2ff` | **none: every teacher sees it** | FD5 waiting: **OWNER-GATED** | Audit two: TAKE, once the owner says yes and the whole suite and browser jobs are green on the line's end |
| 05 | `05-HIDE-SWITCHED-OFF-TOOLS.patch`, piece 3's (`claude/lane-hide-switched-off-tools`, `d97ba0df6`), as delivered | `4f308a4ead17017d74c85c0330255db527c7d388b7f4d7445fb5c4efcd2ceb26` | `6210841c8c2303e7bafaaae170865830ff8ddad5` | `HIDE_SWITCHED_OFF_TOOLS`, off | HT1, HT2: yes to the words and to building, 2026-12-29 (lanes lead's board) | Audit three: CONFIRMED, TAKE, on this line. If the line moves under 05 to 07 and they do not change, its word stands while the ledger exits 0 and the build with the switch off is the line's |
| 06 | `06-HIDE-VITE-SWITCH-LINE.patch`, **with 05 or not at all** | `bd3438128c453a80149d439d6663202a4bbf4dc58a9d210ae960f70b95c0fe3a` | `995d7c32b6b38e6b06b0ee0331e71b5aacaaab27` | the same | the same | the same |
| 07 | `07-GRADE-EXPORT-WITHOUT-THE-SYNC.patch`, piece 3's | `80779c26d5b6595690fef70668efd3c692bff4265d60a762d30592a3bf957cf2` | `963fba04c65b2bd15da8e084a63ef662b59596b6` | the same | the same | the same |
| 08 | `08-LATE-ANSWERS-CHECKED-AFTER-CLASS.patch` | `5fa1d371d0e9c0e646c2a6340ae55680b100e94af233445b6ae004e594816cab` | `c0285a11f835d59f55e5c4e740d097c60aa87091` | **none: every teacher in the new view sees it** | FD6 waiting: **OWNER-GATED** | Audit two: TAKE, once the owner says yes and the whole suite and browser jobs are green on the line's end |
| 09 | `09-OPENED-THEN-LEFT.patch` | `b2b48c0db59ba5182e7a2d3926f97d3c5b1dfd76076d13535ab5e0b182deff1e` | `e5b67bb346d00a47420ae89b5a1e5b8194704459` | **none: every teacher sees it** | FD7 waiting: **OWNER-GATED** | Audit two: TAKE, once the owner says yes and the whole suite and browser jobs are green on the line's end |

The owner's yes was given in the lanes lead's chat at 20:59 UTC, 29 December 2026; the words are on that board under OWNER'S ANSWERS. It is a yes to the words and to building, not to any merge, release or switch. Not answered: FD3 (`STARTER-LESSON.md` is read first), FD5, FD6, FD7 and the 95 bytes on the teacher Home. 03 stands on 01, so it waits for FD3 with it. 04 applies alone on the base. If the owner says no to one of 04, 08 or 09, the line is cut again without it.

For the integrator to place, on any tree that holds 01: `WORKFLOW-01-NEW-TEACHER-FIRST-DAY.patch`, sha256 `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4`.

**Needs the integrator's go-ahead by file:** `vite.config.js`, `src/app/teacher/TeacherWorkspace.jsx`, `src/components/teacher/next/NewTeacherHome.jsx`.

**The line's end, tree `e5b67bb346d0`** (03, 04, 08 and 09 cut again after audit two's first read; the ends before were `2c2edc94cf27` and `72ea797002fd`):

- Switch ledger from the base in one step: exit 0.
- First load, `slice-patches/first-load-bytes/measure.mjs`, gzip bytes. Sign-in 138,273 and student Home 663,040 at every step, as on the base. Teacher Home: base 789,205; after 04 and after 08, 789,254; **after 09, 789,300: 95 more than the base** (04 adds about 50, 09 adds 46). The first cuts added 145. The rest cannot go without risk: the live room is in the teacher Home's first load, and these are its own rule and words.
- The whole unit suite on this tree, 29 December: 25,372 tests, 25,370 pass, 0 fail, 2 skipped.
- CI's browser jobs on this tree, 20, each once: 13 by this lane (WORKFLOW-01 on top), 7 by piece 3's lane; no result yet. The same for tests/tools and the plain checks.
- Audit two drove 04, 08 and 09 on this cut, both views. The pictures below were made with the first cuts of 04 and 09.
- For a later patch, not a condition: audit two gave two more cases for `nobodyLateBetweenClasses.test.mjs` (a class with nothing it can open; a class sitting a Test), rules older than 04 that no test holds.

**Off:** 01 to 03 and 05 to 07 change nothing a person sees. 04, 08 and 09 change what teachers see.

**What 04 does.** With no class in session, a student in no lesson reads "Not in a lesson", without red. Driven on the sealed rig, made-up school, both teacher views, the live room left open 105 minutes, past the bell: before, "9 need a look" and 8 red cards that said to check the device, beside "No class is in session right now"; after, "1 need a look" (a student who is stuck), no red card. In class the numbers are the same before and after. Pictures: `docs/handoffs/lanes/new-teacher-first-day/after-the-bell-before.jpg` and `after-the-bell-with-the-patch.jpg`; the drive: `after-the-bell-drive.mjs` beside them. The red is more than a colour: such a card also has advice and four quick buttons, and a support note recorded from it stored "not started". They go with it, for that student and that time only. No grade, mark, attendance or student page reads it.

In a school with no bell times, a period the teacher picks by hand is watched as before: no clock can say it is over (audit two's case).

**What 08 does** (polish note P83, a new teacher's first hour). While a class is in session the new Home does not ask for late answers, yet its Grading card said "No review, question or retest waiting" and no more. It now adds "Late answers are checked after class". Nothing new is asked of the server. In a class that is not the teacher's own it says nothing, since no check would come.

**What 09 does** (polish walk, row 108). A student who opened a lesson in this class and left with no question finished reads "Opened, then left" in place of "Not started", and the live room no longer says to check a device that works. Still red, and counted exactly as before. In Walkthrough the same student's reason changes from "Not started" to "No assignment open". The first cut said "Opened, no answer"; audit two showed that untrue of a student with a wrong try and tries left, whom the record counts as nothing finished, so the words are changed.

Both seen on the sealed rig, made-up school, before and after (the picture of 09 still shows the first cut's words, "Opened, no answer"): `docs/handoffs/lanes/new-teacher-first-day/home-in-class-before.jpg`, `home-in-class-with-08-and-09.jpg`, `live-room-before.jpg`, `live-room-with-09.jpg`; the drive is `home-in-class-drive.mjs`. Each test is red without its fix. **Existing expectations changed, both on purpose:** `newTeacherViewLateAnswers.test.mjs`, "the card says nothing of late answers in class" is now "it says they are checked after class, and gives no count"; `leftTheLesson.test.mjs`, a visit with nothing finished was one case of "still Not started" and has a test of its own.
