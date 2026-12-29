# Track 2, "the first day": the one line (Q691)

Finisher: the lane `claude/lane-new-teacher-first-day`. The line is kept here, on that lane's own branch. Base: `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), on `claude/lane-after-release-set`. Apply in number order with `git apply --index`.

| # | Patch | sha256 | Tree after | Switch | Owner | Audit |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | `01-NEW-TEACHER-FIRST-DAY.patch` | `b7df0209a70b154897cbddf4cebdc38c7bf03201e58487b95a6c68a04c83c5cf` | `214bf30d50c39a1721fc79cb913b3120db2b506a` | `TEACHER_FIRST_DAY`, off | FD1 to FD3, waiting | Audit two: TAKE once the owner says yes, on the cut for the old base; this one owed a CONFIRMED (one ledger record cut again, no other line) |
| 02 | `02-VITE-SWITCH-LINE.patch`, **with 01 or not at all** | `32743edb2f549accd7c84619675db7374cd7c9b5fa24f86951d8f2350707f9f0` | `b2730caa2174c1046ab851a83c8b480390da10d4` | the same | the same | the same file the audit took |
| 03 | `03-FD4-LOOK-AROUND-WITH-NO-CLASS.patch` | `709dcf5966a12023e6ef173e0e924856350a5b6248c7ae4fb9d1d9fbeeb7b9a3` | `95728b5e5a36c3bace5e870ea305000bdc031ce3` | `TEACHER_FIRST_DAY`, off | FD4, waiting | owed |
| 04 | `04-NOBODY-LATE-BETWEEN-CLASSES.patch` | `18360009c880fbea72b388c4fd7c0964cb8e29105120949ce5599bd282aa738f` | `78f0e0246c8626baea9ef17f5e14357673c2e286` | **none: every teacher sees it** | FD5, waiting | owed |
| 05 | `05-HIDE-SWITCHED-OFF-TOOLS.patch`, piece 3's (`claude/lane-hide-switched-off-tools`, `ec679055d`), as delivered | `3c192c3eb601dd31e03ff96dd6f0f5d1bede6287606abbe0b22e69351730f54e` | `57a721c8c983892493da1a9e9e6338ac4b80b914` | `HIDE_SWITCHED_OFF_TOOLS`, off | HT1, waiting | Audit three: TAKE once the owner says yes, on the cut for the old base; its word on this cut owed |
| 06 | `06-HIDE-VITE-SWITCH-LINE.patch`, **with 05 or not at all** | `bd3438128c453a80149d439d6663202a4bbf4dc58a9d210ae960f70b95c0fe3a` | `e3865c5d845d964b320636ce0576777ce7ef7a53` | the same | the same | the same |
| 07 | `07-GRADE-EXPORT-WITHOUT-THE-SYNC.patch`, piece 3's | `80779c26d5b6595690fef70668efd3c692bff4265d60a762d30592a3bf957cf2` | `52129c8e3dc37d334884b4c4ea6ecda3482ee113` | the same | the same | the same |
| 08 | `08-LATE-ANSWERS-CHECKED-AFTER-CLASS.patch` | `eec0817af7bdef14f6880c694ee10e3ff26be88ee75aa5dac68657c06c41af6b` | `d58571cf661bdb20677e9baf8f4fa9411f50ade7` | **none: every teacher in the new view sees it** | FD6, waiting | owed |
| 09 | `09-OPENED-NO-ANSWER.patch` | `485f12447719a7069ff4c6b3763e9bb912ca7d4b57a4dd5deebfdc8e44e57696` | `2c2edc94cf277cd40d346fc02783ed0864c6bfec` | **none: every teacher sees it** | FD7, waiting | owed |

FD5 to FD7 are this lane's own numbers until the lanes lead gives others. 04 applies alone on the base. If the owner says no to one of 04, 08 or 09, the line is cut again without it.

For the integrator to place, on any tree that holds 01: `WORKFLOW-01-NEW-TEACHER-FIRST-DAY.patch`, sha256 `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4`.

**Needs the integrator's go-ahead by file:** `vite.config.js`, `src/app/teacher/TeacherWorkspace.jsx`, `src/components/teacher/next/NewTeacherHome.jsx`.

**The line's end, tree `2c2edc94cf27`:**

- Switch ledger from the base in one step: exit 0.
- First load, `slice-patches/first-load-bytes/measure.mjs`, gzip bytes. Sign-in 138,273 and student Home 663,040 at every step, as on the base. Teacher Home: base 789,205; after 02 and 03, 789,203; after 04 to 07, 789,258; after 08, 789,256; **after 09, 789,350: 145 more than the base** (04 adds 55, 08 takes 2, 09 adds 94).
- The whole unit suite: running on this tree since 20:39 UTC, 29 December.
- CI's browser jobs on this base: not run yet.

**Off:** 01 to 03 and 05 to 07 change nothing a person sees. 04, 08 and 09 change what teachers see.

**What 04 does.** With no class in session, a student in no lesson reads "Not in a lesson", without red. Driven on the sealed rig, made-up school, both teacher views, the live room left open 105 minutes, past the bell: before, "9 need a look" and 8 red cards that said to check the device, beside "No class is in session right now"; after, "1 need a look" (a student who is stuck), no red card. In class the numbers are the same before and after. Pictures: `docs/handoffs/lanes/new-teacher-first-day/after-the-bell-before.jpg` and `after-the-bell-with-the-patch.jpg`; the drive: `after-the-bell-drive.mjs` beside them. The red is more than a colour: such a card also has advice and four quick buttons, and a support note recorded from it stored "not started". They go with it, for that student and that time only. No grade, mark, attendance or student page reads it.

**What 08 does** (polish note P83, a new teacher's first hour). While a class is in session the new Home does not ask for late answers, yet its Grading card said "No review, question or retest waiting" and no more. It now adds "Late answers are checked after class". Nothing new is asked of the server.

**What 09 does** (polish walk, row 108). A student who opened a lesson in this class and left with nothing answered reads "Opened, no answer" in place of "Not started", and the live room no longer says to check a device that works. Still red, and counted exactly as before.

Both seen on the sealed rig, made-up school, before and after: `docs/handoffs/lanes/new-teacher-first-day/home-in-class-before.jpg`, `home-in-class-with-08-and-09.jpg`, `live-room-before.jpg`, `live-room-with-09.jpg`; the drive is `home-in-class-drive.mjs`. Each test is red without its fix. **Existing expectations changed, both on purpose:** `newTeacherViewLateAnswers.test.mjs`, "the card says nothing of late answers in class" is now "it says they are checked after class, and gives no count"; `leftTheLesson.test.mjs`, a visit with nothing answered was one case of "still Not started" and has a test of its own.
