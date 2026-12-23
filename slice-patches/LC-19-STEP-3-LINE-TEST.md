# LC-19 step 3, the still-working line: delivery note

The one test audit eleven's verdict on `LC-19-STEP-3-FOLLOW-UP.patch` still owed. It ships **off**, behind `LIVE_CHALLENGE_PACE`. Nobody sees or reads anything different from that patch.

- **Base:** `LC-19-STEP-3-FOLLOW-UP.patch` (head `c3058b23a820`).
- **Patch:** `slice-patches/LC-19-STEP-3-LINE-TEST.patch` (`git format-patch --base`, 2 commits).
- **Head commit:** `3453cc19db532b396814fef3184916faa256410b`; **tree:** `99990997e0bf27c9e795eb583fad28cedfea321f` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `23d6c790a11e1170e510f8ee19947a0daec6050723dd0920c55f1f31a5b8dadb`.

## What it does

"Still working (2): Ben B., Cy C." belongs only to a round with no clock. The teacher's screen decided that, in a line no test held. The decision now sits in the line itself, and a test draws it:

- **It shows** in an open or paused No clock round.
- **It says nothing** in a timed round, once a closing countdown runs, in a rush game, and in every other stage of a game.
- A second test holds that the teacher's screen draws it once and gives it the room and the stage.

## What ran, on this commit

- **Planted faults:** 5, all red: the clock not asked about, the stage not asked about, the rush not asked about, paused left out, the room not passed.
- **Off build against main `3c11bfcef`:** the same, 782 files of 782.
- **Switch ledger:** exit 0; box (b). **Lint:** exit 0.
- **Full platform suite:** 22,165 tests, 22,163 pass, 0 fail, 2 skipped.
