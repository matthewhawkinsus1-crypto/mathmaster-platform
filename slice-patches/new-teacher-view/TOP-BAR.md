# The top bar follows its own width (polish row N73), OWNER-GATED

`TOP-BAR-FOLLOWS-ITS-OWN-WIDTH.patch`, sha256 `dc93437f9f2e7231514a625cf1af8627f3eacdb522b8a513d9cd11d50d0bb94c`. One commit, to land after the fourth set.

- **Trees:** on the fourth set (`a03ea60b50c3`) `3b3ea27f18cf87a7f40e9cbb2b3cfbb461004077`; on it with the settings guard `ae3817c9d05a`; on the guard, the not-read patch, the co-teacher patch and the questions patch `210e0217fba4`. Ledger 0 on each. On bare main it does not apply, by one ledger record.
- **Files:** `src/components/teacher/next/teacherNext.css`; one journey, `barRoom`, in `newTeacherViewParityJourneys.mjs` (CI job `teacher-new-view`). No server function, rule, index or workflow. No word changes.

**The question for the owner:** when the new teacher view's top bar has no room for one line, may its tabs take a line of their own, as they already do on a smaller window? It comes beside the help panel (not on main yet), and for a teacher whose browser text is a tenth larger or more on a 1280 or 1366 screen. Today, from a quarter larger, tabs are cut there. Where a place has few tabs they would still have fitted on one line (Grading, at a tenth and at a quarter larger): the bar takes two lines there too, 113 pixels in place of 73, so that it does not change height from place to place. Recommended: yes. Before and after: `pictures/top-bar-…`.

**Audit one: TAKE on the owner's yes** (16:04 UTC, 26 December), with the correction above.

**Limits:** with text at 150% and 200% the bar is 119 and 145 pixels high, and the page keeps 116 clear for a control reached with Tab: better than today's 80, not enough. Safari before version 16 keeps today's bar. The room the help panel takes was imitated (420 pixels, its own figure); the panel itself is the teacher guides lane's second patch and was not opened.

## What ran

`barRoom`: passes at 1366 by 768; red with main's stylesheet, red without the clearance for Tab, red with pixels in place of the text's size. 

| What | Result, on `3b3ea27f18cf` |
| --- | --- |
| Near platform tests | 2,783 of 2,783 in 276 files; theme colours audit passed |
| First load | +0, +0, +0 bytes |
| Browser jobs, rig `308fa23a5`, base the fourth set | 8 asked, 8 ran, 8 passed, no alarm: `teacher-new-view`, `polish-screens`, `polish-screens-2`, the teacher's larger-text jobs 1 to 3, `browser-focus-not-obscured`, `browser-accessibility-new-teacher-view` |
| Not run | CI's other jobs (its planner names about 75 for this stylesheet); emulator suites; Safari and Firefox |
