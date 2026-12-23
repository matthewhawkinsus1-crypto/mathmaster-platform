# Review / Edit Setup: Save is held only by what this review changes

- **Base:** `main` `44403d0d1fe9` with `setup-edit-guard.patch` on it (tree `f6ab9c662382`). Both merge cleanly with `main` `e9327740c`.
- **Patch:** `setup-review-own-changes.patch`, sha256 `04563ac0f4adef6e56e064623ac9fe7a1497e3661aac7de811530fbc0eb11e6d`, resulting tree `3234834969ad`
- **Owner's yes needed:** none. No new words, no switch.
- **What it does, rule by rule, and its limit:** `docs/plans/switch-ledger/notes/setup-review-own-changes.md`, inside the patch

**Reproduced.** With the guard alone, an Honors lesson without depth and with student work says "1 thing still to fix — see step 2" and Save Setup cannot be pressed for a new due date.

**Checks.**

- `setupGuardJourneys.mjs`, steps G5 (the new due date is saved) and G6 (a late date before the due date, set in this review, still holds Save): pass on desktop and phone. The Honors lesson in the walk is a real one whose DOK 3 questions were lowered to DOK 2.
- Faults planted: 8 of 8 make a unit test fail. The walk was run on 3 of them and fails on all 3.
- The secure Test rule is held by unit tests only; no walk drives a saved Test through this review.
- First load: no change. The review's own files: +500 compressed bytes.
- Lint has no errors, the build passes, and the switch ledger exits 0.

**Full test run:** in progress; the result is added here when it finishes.
