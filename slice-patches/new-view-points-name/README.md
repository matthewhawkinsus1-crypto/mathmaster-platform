# Finding 56: "+ Points" names the student in the new teacher view

- **Base:** `main` `c9734b4b6bbe`. Recut on 23 December; the code is what was audited.
- **Patch:** `new-view-points-name.patch`, sha256 `777ab675ef933fbdf670ff3be8ee07a18fba8378c9f0228b4a398e9c36ab0ac7`, resulting tree `3f8b68f3e946`
- **Owner's yes needed:** none. No new words, no switch.

**Before.** In the new teacher view, "+ Points" opened a window that said "Name unavailable · ID …" beside a student whose name was on the screen.

**After.** The new Home and the student page hand the window the name they already show.

**Checks.** Faults planted: 2 of 2 made a test fail, by unit test and walk. `studentNameJourneys.mjs` has a new step, N5, and passes. One line of `newTeacherViewStudentPage.test.mjs` that quoted the old code now quotes the new code. First load: 0 bytes. The new Home: +7 compressed; the student page: +26. The switch ledger exits 0.

**Full test run:** on the earlier base, 22,127 tests, 22,125 passed, 0 failed, 2 skipped. On this one: 22,219 tests, 22,217 passed, 0 failed, 2 skipped.

**Audit nine: TAKE.**

**Landing.** #925 also adds a journey called N5 to `studentNameJourneys.mjs`: keep both, and the second to land becomes N6. With #926, one ledger record stops the merge: keep both sides.
