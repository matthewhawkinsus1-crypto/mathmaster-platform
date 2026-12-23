# Finding 56: "+ Points" names the student in the new teacher view

- **Base:** `main` `5f52032a5c5c`. Merges cleanly with `44403d0d1`.
- **Patch:** `new-view-points-name.patch`, sha256 `f7b096d60c7b275b0caf9d8103fc8805edad76617e6ec09e0de42ca835a773e6`, resulting tree `38cb3e6e941e`
- **Owner's yes needed:** none. No new words, no switch.

**Before.** In the new teacher view, "+ Points" opened a window that said "Name unavailable · ID …" beside a student whose name was on the screen.

**After.** The new Home and the student page hand the window the name they already show.

**Checks.** Faults planted: 2 of 2 made a test fail, by unit test and walk. `studentNameJourneys.mjs` has a new step, N5, and passes. One line of `newTeacherViewStudentPage.test.mjs` that quoted the old code now quotes the new code. First load: 0 bytes. The new Home: +7 compressed; the student page: +26. The switch ledger exits 0.

**Full test run:** 22,127 tests, 22,125 passed, 0 failed, 2 skipped.

**Audit nine: TAKE.**

**Landing.** #925 also adds a journey called N5 to `studentNameJourneys.mjs`: keep both, and the second to land becomes N6. With #926, one ledger record stops the merge: keep both sides.
