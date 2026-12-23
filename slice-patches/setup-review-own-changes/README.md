# Review / Edit Setup: Save is held only by what this review changes

- **Base:** `main` `44403d0d1fe9` with `setup-edit-guard.patch` on it (tree `2633f8b6fa40`). Both merge cleanly with `main` `e9327740c`.
- **Patch:** `setup-review-own-changes.patch`, sha256 `fad93c1039f28b28d5d6dd2c3c4db0821801f3b1068b58b7ae07d523158a8dd7`, resulting tree `efacaa81c0b5`
- **Owner's yes needed:** none. No new words, no switch.
- **What it does, rule by rule, and its limit:** `docs/plans/switch-ledger/notes/setup-review-own-changes.md`, inside the patch

**Reproduced.** With the guard alone, an Honors lesson without depth and with student work says "1 thing still to fix — see step 2" and Save Setup cannot be pressed for a new due date.

**Checks.**

- `setupGuardJourneys.mjs`, steps G5 (the new due date is saved) and G6 (a late date before the due date, set in this review, still holds Save): pass on desktop and phone. The Honors lesson in the walk is a real one whose DOK 3 questions were lowered to DOK 2.
- Faults planted: 9 of 9 make a unit test fail. The walk was run on 3 of them and fails on all 3.
- A saved secure Test is left as it was: Save waits for the server's check. The first cut let the button through; audit eight found that Save asks the server again, so that half was taken out.
- First load: no change. The review's own file: +415 compressed bytes.
- Lint has no errors, the build passes, and the switch ledger exits 0.

**Audit eight: TAKE**, once the full run is clean. A second commit adds only the two tests it asked for. They are for the guard, and sit here so that the guard stays as it was audited and run.

**Full test run:** in progress; the result is added here when it finishes.
