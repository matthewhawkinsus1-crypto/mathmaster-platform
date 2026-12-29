# Track 2, "the first day": the one line (Q691)

Finisher: the lane `claude/lane-new-teacher-first-day`. The line is kept here, on that lane's own branch. Base: `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), on `claude/lane-after-release-set`. Apply in number order with `git apply --index`.

| # | Patch | sha256 | Tree after | Switch | Owner | Audit |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | `01-NEW-TEACHER-FIRST-DAY.patch` | `b7df0209a70b154897cbddf4cebdc38c7bf03201e58487b95a6c68a04c83c5cf` | `214bf30d50c39a1721fc79cb913b3120db2b506a` | `TEACHER_FIRST_DAY`, off | FD1 to FD3, waiting | Audit two: TAKE once the owner says yes, on the cut for the old base; this one owed a CONFIRMED (one ledger record cut again, no other line) |
| 02 | `02-VITE-SWITCH-LINE.patch`, **with 01 or not at all** | `32743edb2f549accd7c84619675db7374cd7c9b5fa24f86951d8f2350707f9f0` | `b2730caa2174c1046ab851a83c8b480390da10d4` | the same | the same | the same file the audit took |
| 03 | `03-FD4-LOOK-AROUND-WITH-NO-CLASS.patch` | `709dcf5966a12023e6ef173e0e924856350a5b6248c7ae4fb9d1d9fbeeb7b9a3` | `95728b5e5a36c3bace5e870ea305000bdc031ce3` | `TEACHER_FIRST_DAY`, off | FD4, waiting | owed |
| 04 | `04-NOBODY-LATE-BETWEEN-CLASSES.patch` | `b47e34551a654c66caf73e64212c5118ede417a536973c010c701fb021769cfb` | `cc6005306eb34436ca406b27358c9557cdc1b57b` | **none: every teacher sees it** | FD5, waiting | owed |
| 05 | `05-HIDE-SWITCHED-OFF-TOOLS.patch`, piece 3's (`claude/lane-hide-switched-off-tools`, `d97ba0df6`), as delivered | `4f308a4ead17017d74c85c0330255db527c7d388b7f4d7445fb5c4efcd2ceb26` | `1f41808d0ac9dcb593fb15da848a71c9750efca9` | `HIDE_SWITCHED_OFF_TOOLS`, off | HT1, waiting | Audit three: TAKE once the owner says yes, on the cut for the old base; its word on this cut owed |
| 06 | `06-HIDE-VITE-SWITCH-LINE.patch`, **with 05 or not at all** | `bd3438128c453a80149d439d6663202a4bbf4dc58a9d210ae960f70b95c0fe3a` | `dc96a0a12cae4abee8f94f9bee683bf39b6b68d7` | the same | the same | the same |
| 07 | `07-GRADE-EXPORT-WITHOUT-THE-SYNC.patch`, piece 3's | `80779c26d5b6595690fef70668efd3c692bff4265d60a762d30592a3bf957cf2` | `a523c63a020d518682fad32984a14b1066b1dbe6` | the same | the same | the same |
| 08 | `08-LATE-ANSWERS-CHECKED-AFTER-CLASS.patch` | `eec0817af7bdef14f6880c694ee10e3ff26be88ee75aa5dac68657c06c41af6b` | `c338e7d5349436a6a6cc1ee61230c7c3ec30427f` | **none: every teacher in the new view sees it** | FD6, waiting | owed |
| 09 | `09-OPENED-NO-ANSWER.patch` | `1c7c2cf0cf90b44962f728fee89a860fd050f4287915ef7bdc68c9140f9a84a6` | `72ea797002fd210ef8a128b8ab36594141899551` | **none: every teacher sees it** | FD7, waiting | owed |

FD5 to FD7 are this lane's own numbers until the lanes lead gives others. 04 applies alone on the base. If the owner says no to one of 04, 08 or 09, the line is cut again without it.

For the integrator to place, on any tree that holds 01: `WORKFLOW-01-NEW-TEACHER-FIRST-DAY.patch`, sha256 `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4`.

**Needs the integrator's go-ahead by file:** `vite.config.js`, `src/app/teacher/TeacherWorkspace.jsx`, `src/components/teacher/next/NewTeacherHome.jsx`.

**The line's end, tree `72ea797002fd`** (04 and 09 were cut again smaller, same behaviour; the end before was `2c2edc94cf27`):

- Switch ledger from the base in one step: exit 0.
- First load, `slice-patches/first-load-bytes/measure.mjs`, gzip bytes. Sign-in 138,273 and student Home 663,040 at every step, as on the base. Teacher Home: base 789,205; after 02 and 03, 789,203; after 04 and after 08, 789,246; **after 09, 789,291: 86 more than the base** (04 adds 43, 09 adds 45; the first cuts added 55 and 94). The rest cannot go without risk: the live room is in the teacher Home's first load, and these are its own rule and words.
- The whole unit suite: running on this tree; no result yet.
- CI's browser jobs on this base: not run yet.
- The drives and pictures below were made with the first cuts of 04 and 09, and are not yet driven again on these smaller ones; the unit tests of both pass on them, and are red without the fixes.

**Off:** 01 to 03 and 05 to 07 change nothing a person sees. 04, 08 and 09 change what teachers see.

**What 04 does.** With no class in session, a student in no lesson reads "Not in a lesson", without red. Driven on the sealed rig, made-up school, both teacher views, the live room left open 105 minutes, past the bell: before, "9 need a look" and 8 red cards that said to check the device, beside "No class is in session right now"; after, "1 need a look" (a student who is stuck), no red card. In class the numbers are the same before and after. Pictures: `docs/handoffs/lanes/new-teacher-first-day/after-the-bell-before.jpg` and `after-the-bell-with-the-patch.jpg`; the drive: `after-the-bell-drive.mjs` beside them. The red is more than a colour: such a card also has advice and four quick buttons, and a support note recorded from it stored "not started". They go with it, for that student and that time only. No grade, mark, attendance or student page reads it.

**What 08 does** (polish note P83, a new teacher's first hour). While a class is in session the new Home does not ask for late answers, yet its Grading card said "No review, question or retest waiting" and no more. It now adds "Late answers are checked after class". Nothing new is asked of the server.

**What 09 does** (polish walk, row 108). A student who opened a lesson in this class and left with nothing answered reads "Opened, no answer" in place of "Not started", and the live room no longer says to check a device that works. Still red, and counted exactly as before.

Both seen on the sealed rig, made-up school, before and after: `docs/handoffs/lanes/new-teacher-first-day/home-in-class-before.jpg`, `home-in-class-with-08-and-09.jpg`, `live-room-before.jpg`, `live-room-with-09.jpg`; the drive is `home-in-class-drive.mjs`. Each test is red without its fix. **Existing expectations changed, both on purpose:** `newTeacherViewLateAnswers.test.mjs`, "the card says nothing of late answers in class" is now "it says they are checked after class, and gives no count"; `leftTheLesson.test.mjs`, a visit with nothing answered was one case of "still Not started" and has a test of its own.
