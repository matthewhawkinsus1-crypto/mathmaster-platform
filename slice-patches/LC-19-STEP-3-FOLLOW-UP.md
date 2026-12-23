# LC-19 step 3, follow-up: delivery note

Audit eleven's two changes to step 3 (verdict: TAKE WITH CHANGES). It ships **off**, behind `LIVE_CHALLENGE_PACE`. It goes on top of the other five patches.

- **Base:** `LC-19-STEP-2-FOLLOW-UP.patch` (head `898eda746da9`), on main `3c11bfcef`.
- **Patch:** `slice-patches/LC-19-STEP-3-FOLLOW-UP.patch` (`git format-patch --base`, 3 commits).
- **Head commit:** `1a70de9ed926046cfae857900baeaa8343f4a82b`; **tree:** `8c1dbcdfa54c2658c16cf53aab4fbf6fbe2c410c` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `ab1da3dff3c1ef33b33d12ce100a37a3178348152a0a3c3dd9a487e7c245e252`.

## The two changes

1. **No clock.** The integrator's ruling: the round may stay open until the teacher ends it, and nobody is left guessing. Already there: how many have answered, "done" or "working" on each name in the list of students, and End Round Now for the whole round. New, with the switch on:
   - **Teacher, beside End Round Now:** "Still working (2): Ben B., Cy C. (no signal)".
   - **Teacher, what ends the round:** "No clock: this round stays open until everyone has answered, or until you press End Round Now." It used to speak of time running out.
   - **Student who has answered:** "Round complete for you. The class is still working, and this round has no clock. The results show when everyone has answered, or when your teacher ends the round." Their elapsed clock keeps counting.
   - The full-screen projector shows the count and End Round Now, and no names, because the class can see it.
   - If the teacher sets the closing cut-off, its countdown starts and the words go back to the ones for a clock.
2. **The missing test.** A page built with the switch off neither keeps a pace in a class's memory nor gives one back. Taking out the inner guard turns it red. Taking out only the outer one does not, because the inner one already removes the pace.

These three sentences are new words. The owner has not seen them.

## What ran, on this commit

- **Off build against main `3c11bfcef`:** the same, 782 files of 782.
- **Planted faults:** 10 in the new code, all red, and the memory guard, red.
- **Lint:** exit 0. **Switch ledger:** exit 0; box (b).

## Still to run

- **The full platform suite.**

## What did not run

- A No clock round in a browser with the switch on.
