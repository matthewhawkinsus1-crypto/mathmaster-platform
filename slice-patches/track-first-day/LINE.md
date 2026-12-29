# Track 2, "the first day": the one line (Q691)

Finisher: the lane `claude/lane-new-teacher-first-day`. The line is kept here, on that lane's own branch. Base: `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), on `claude/lane-after-release-set`. Apply in number order with `git apply --index`.

| # | Patch | sha256 | Tree after | Switch | Owner | Audit |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | `01-NEW-TEACHER-FIRST-DAY.patch` | `b7df0209a70b154897cbddf4cebdc38c7bf03201e58487b95a6c68a04c83c5cf` | `214bf30d50c39a1721fc79cb913b3120db2b506a` | `TEACHER_FIRST_DAY`, off | FD1 to FD3, waiting | Audit two: TAKE once the owner says yes, on the cut for the old base; this one owed a CONFIRMED (one ledger record cut again, no other line) |
| 02 | `02-VITE-SWITCH-LINE.patch`, **with 01 or not at all** | `32743edb2f549accd7c84619675db7374cd7c9b5fa24f86951d8f2350707f9f0` | `b2730caa2174c1046ab851a83c8b480390da10d4` | the same | the same | the same file the audit took |

For the integrator to place, on any tree that holds 01: `WORKFLOW-01-NEW-TEACHER-FIRST-DAY.patch`, sha256 `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4`.

**Needs the integrator's go-ahead by file:** `vite.config.js`, `src/app/teacher/TeacherWorkspace.jsx`, `src/components/teacher/next/NewTeacherHome.jsx`.

**The line's end, tree `b2730caa2174`:**

- Switch ledger from the base in one step: exit 0. `switchLedger.test.mjs` 14 of 14.
- First load, `slice-patches/first-load-bytes/measure.mjs`, gzip bytes, sign-in / student Home / teacher Home: before 138,273 / 663,040 / 789,205; after 138,273 / 663,040 / 789,203.
- The whole unit suite: running since 20:33 UTC, 29 December.

**Off:** nothing a person sees changes.

**To come, in this order:** FD4 (a sentence and two links for a person with no class); the red students outside class time (no switch, so every teacher sees it; the owner's yes first); piece 3's patches (tools a district has switched off); polish of the new teacher Home, as claimed.
