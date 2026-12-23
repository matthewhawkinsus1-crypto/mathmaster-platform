# Review / Edit Setup: Save is held only by what this review changes

- **Base:** `main` `c9734b4b6bbe` with `setup-edit-guard.patch` on it (tree `490ac156e5aa`). Recut on 23 December; the code is what was audited.
- **Patch:** `setup-review-own-changes.patch`, sha256 `1ac10b730c8a03bc8cfd9003e6992a72871962d0ce7fc5ca879c11e44c9b9e0a`, resulting tree `4e1b70564488`
- **Owner's yes needed:** none. No new words, no switch.
- **What it does, rule by rule, and its limit:** `docs/plans/switch-ledger/notes/setup-review-own-changes.md`, inside the patch

**Reproduced.** With the guard alone, an Honors lesson without depth and with student work says "1 thing still to fix — see step 2" and Save Setup cannot be pressed for a new due date.

**Checks.**

- `setupGuardJourneys.mjs`, steps G5 (the new due date is saved) and G6 (a late date before the due date, set in this review, still holds Save): pass on desktop and phone. The Honors lesson in the walk is a real one whose DOK 3 questions were lowered to DOK 2.
- Faults planted: 9 of 9 make a unit test fail. The walk was run on 3 of them and fails on all 3.
- A saved secure Test is left as it was: Save waits for the server's check. The first cut let the button through; audit eight found that Save asks the server again, so that half was taken out.
- First load: no change. The review's own file: +415 compressed bytes.
- Lint has no errors, the build passes, and the switch ledger exits 0.

**Audit eight: TAKE.** A second commit adds only the two tests it asked for. They are for the guard, and sit here so that the guard stays as it was audited and run.

**Full test run:** on the earlier base, 22,176 tests, 22,174 passed, 0 failed, 2 skipped, on tree `efacaa81c0b5`. On this one: 22,234 tests, 22,232 passed, 0 failed, 2 skipped.
