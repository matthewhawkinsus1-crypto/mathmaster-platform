# The student view build, slice 0: today's view, measured

**What this is.** The numbers every later slice is compared with (the build plan, section 2), taken on today's student view on `main` `7001f5fb6`, with the driver as slice 0 changes it (`tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`, commit `d59879a2`). No product code changed.

**How.** A production build of the in-memory harness (`OUT_DIR=dist-harness/runtime npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs`), served by `scripts/serve-static-spa.mjs`, then:

```
PERF_ORIGIN=http://127.0.0.1:5303 PERF_DIST=dist-harness/runtime \
  DEVICES=chromebook,phone,phone-360,phone-430 MODES=timing RUNS=3 \
  node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs
```

The CPU was slowed 4x, in this cloud container on 19 December 2026 (about 19:58 to 20:40 UTC). Each window is the median of three runs. Latency is the Event Timing duration of the press ("<16" means under 16 ms). Ready is the time until the next screen is there. Home's ready is measured from the page load; the other windows are measured from the press.

| Device | Window | Runs | Latency ms (median) | Ready ms (median) |
| --- | --- | --- | --- | --- |
| chromebook | home | 9 | <16 | 3239 |
| chromebook | open-assignment | 3 | 96 | 857 |
| chromebook | basic-submit | 3 | 88 | 253 |
| chromebook | choice-submit | 3 | 64 | 169 |
| chromebook | expression-submit | 3 | 72 | 200 |
| chromebook | open-grades | 3 | 200 | 275 |
| chromebook | open-grades-teams | 3 | 400 | 442 |
| phone | home | 9 | <16 | 4974 |
| phone | open-assignment | 3 | 152 | 1119 |
| phone | basic-submit | 3 | 128 | 334 |
| phone | choice-submit | 3 | 80 | 181 |
| phone | expression-submit | 3 | 88 | 190 |
| phone | open-grades | 3 | 328 | 490 |
| phone | open-grades-teams | 3 | 712 | 855 |
| phone-360 | home | 9 | <16 | 7462 |
| phone-360 | open-assignment | 3 | 136 | 944 |
| phone-360 | basic-submit | 3 | 168 | 448 |
| phone-360 | choice-submit | 3 | 112 | 324 |
| phone-360 | expression-submit | 3 | 96 | 240 |
| phone-360 | open-grades | 3 | 456 | 596 |
| phone-360 | open-grades-teams | 3 | 696 | 903 |
| phone-430 | home | 9 | <16 | 4405 |
| phone-430 | open-assignment | 3 | 224 | 2535 |
| phone-430 | basic-submit | 3 | 200 | 738 |
| phone-430 | choice-submit | 3 | 136 | 377 |
| phone-430 | expression-submit | 3 | 144 | 447 |
| phone-430 | open-grades | 3 | 280 | 362 |
| phone-430 | open-grades-teams | 3 | 224 | 307 |

**Read with care:**
- **Home's row is nine page loads**, not three. Each of the three flows per run starts on Home: the student flow, the Grades flow and the TEAMS Grades flow (`&teamsGrades=1`).
- **The student flow stops at its hint step, on `main` as well.** main's own copy of the driver stops the same way: the tool bar's Hint now opens a panel, and the hint text the driver waits for never appears. So the windows after Work View (hint, Read aloud, offline and back, the clock ticks) were not measured. Each run of the student flow ended there, which is why the driver exits with a finding per run. Slice 0 does not change that step. It is reported to the builder lead, and it is not this lane's to fix.
- **Grades (`open-grades`, `open-grades-teams`) is measured in flows of its own**: a fresh page, Home, then the Grades link, until its rows are drawn or the "My TEAMS grade" block is. So no window of the student flow changed.
- **One container, one afternoon.** These are the base to compare the new view with, taken the same way, not a promise about a real Chromebook. Real production timings need the Cloud Run logs, which are the owner's.
- **Not taken here:** Firestore reads per school day (`sessionReadsProbe.mjs`; this build changes no read), and first-load bytes (`npm run budget:exact` on `7001f5fb6`: `signIn` 136,888 bytes compressed in 19 files, `studentHome` 707,089 in 193, `teacherHome` 820,773 in 232).
