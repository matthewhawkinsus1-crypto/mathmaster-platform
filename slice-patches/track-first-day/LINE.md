# Track 2, "the first day": the one line (Q691)

Finisher: the lane `claude/lane-new-teacher-first-day`. The line is kept here, on that lane's own branch. Base: `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), on `claude/lane-after-release-set`. Apply in number order with `git apply --index`.

| # | Patch | sha256 | Tree after | Switch | Owner | Audit |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | `01-NEW-TEACHER-FIRST-DAY.patch` | `b7df0209a70b154897cbddf4cebdc38c7bf03201e58487b95a6c68a04c83c5cf` | `214bf30d50c39a1721fc79cb913b3120db2b506a` | `TEACHER_FIRST_DAY`, off | FD1 to FD3, waiting | Audit two: TAKE once the owner says yes, on the cut for the old base; this one owed a CONFIRMED (one ledger record cut again, no other line) |
| 02 | `02-VITE-SWITCH-LINE.patch`, **with 01 or not at all** | `32743edb2f549accd7c84619675db7374cd7c9b5fa24f86951d8f2350707f9f0` | `b2730caa2174c1046ab851a83c8b480390da10d4` | the same | the same | the same file the audit took |
| 03 | `03-FD4-LOOK-AROUND-WITH-NO-CLASS.patch` | `709dcf5966a12023e6ef173e0e924856350a5b6248c7ae4fb9d1d9fbeeb7b9a3` | `95728b5e5a36c3bace5e870ea305000bdc031ce3` | `TEACHER_FIRST_DAY`, off | FD4, waiting | owed |
| 04 | `04-NOBODY-LATE-BETWEEN-CLASSES.patch` | `18360009c880fbea72b388c4fd7c0964cb8e29105120949ce5599bd282aa738f` | `78f0e0246c8626baea9ef17f5e14357673c2e286` | **none: every teacher sees it** | FD5, waiting | owed |

04 does not need 01 to 03: it applies alone on the base.

For the integrator to place, on any tree that holds 01: `WORKFLOW-01-NEW-TEACHER-FIRST-DAY.patch`, sha256 `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4`.

**Needs the integrator's go-ahead by file:** `vite.config.js`, `src/app/teacher/TeacherWorkspace.jsx`, `src/components/teacher/next/NewTeacherHome.jsx`.

**The line's end, tree `78f0e0246c86`:**

- Switch ledger from the base in one step: exit 0 (27 hunks (b), 4 hunks (a), all of 04). `switchLedger.test.mjs` 14 of 14.
- First load, `slice-patches/first-load-bytes/measure.mjs`, gzip bytes, sign-in / student Home / teacher Home. Base: 138,273 / 663,040 / 789,205. After 02 and after 03: 138,273 / 663,040 / 789,203. **After 04: 138,273 / 663,040 / 789,258, which is 53 more than the base on teacher Home.**
- The whole unit suite: running on this tree since 20:32 UTC, 29 December.
- CI's browser jobs on this base: not run yet.

**Off:** 01 to 03 change nothing a person sees. 04 changes the live room for every teacher.

**What 04 does.** With no class in session, a student in no lesson reads "Not in a lesson", without red. Driven on the sealed rig, made-up school, both teacher views, the live room left open 105 minutes, past the bell: before, "9 need a look" and 8 red cards that said to check the device, beside "No class is in session right now"; after, "1 need a look" (a student who is stuck), no red card. In class the numbers are the same before and after. Pictures: `docs/handoffs/lanes/new-teacher-first-day/after-the-bell-before.jpg` and `after-the-bell-with-the-patch.jpg`; the drive: `after-the-bell-drive.mjs` beside them. The red is more than a colour: such a card also has advice and four quick buttons, and a support note recorded from it stored "not started". They go with it, for that student and that time only. No grade, mark, attendance or student page reads it.

**To come:** piece 3's patches (tools a district has switched off); polish of the new teacher Home, as claimed.
