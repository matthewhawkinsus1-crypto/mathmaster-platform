# LC-19 step 3, follow-up: delivery note

Audit eleven's two changes to step 3 (verdict: TAKE WITH CHANGES). It ships **off**, behind `LIVE_CHALLENGE_PACE`. It goes on top of the other five patches.

- **Base:** `LC-19-STEP-2-FOLLOW-UP.patch` (head `898eda746da9`), on main `3c11bfcef`.
- **Patch:** `slice-patches/LC-19-STEP-3-FOLLOW-UP.patch` (`git format-patch --base`, 5 commits).
- **Head commit:** `c3058b23a8206ea3190f9ff35a87acf31db60c34`; **tree:** `21346b641f71536062acb033cd3440962db5118e` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `6b06592a1a4e551799d65c813fbb736e06363a5b427de3ed3d561e5689f20a16`.

## The two changes

1. **No clock.** The integrator's ruling: the round may stay open until the teacher ends it, and nobody is left guessing. Already there: how many have answered, "done" or "working" on each name in the list of students, and End Round Now for the whole round. New, with the switch on:
   - **Teacher, beside End Round Now:** "Still working (2): Ben B., Cy C. (no signal)".
   - **Teacher, what ends the round:** "No clock: this round stays open until everyone has answered, or until you press End Round Now." It used to speak of time running out.
   - **Student who has answered:** "Round complete for you. The class is still working, and this round has no clock. The results show when everyone has answered, or when your teacher ends the round." Their elapsed clock keeps counting.
   - The full-screen projector shows the count and End Round Now, and no names, because the class can see it.
   - If the teacher sets the closing cut-off, its countdown starts and the words go back to the ones for a clock.
2. **The missing test.** A page built with the switch off neither keeps a pace in a class's memory nor gives one back. Taking out the inner guard turns it red. Taking out only the outer one does not, because the inner one already removes the pace.

## One more fault, found in the browser look

A student's bar was red, with a pulsing clock, for the whole No clock round. That is the alarm for the last ten seconds: the screen read "no deadline" as "no time left". With the switch on, the bar now stays calm until a deadline is set. Putting the old line back turns the switched-off screens test red. Main has the same fault in a Pace Race; that is `LC-PACE-RACE-BANNER.patch`. Both patches change this line. Keep that patch's line where they meet.

## Words

The three sentences above are new words. The owner has not seen them.

## What ran, on this commit

- **Off build against main `3c11bfcef`:** the same, 782 files of 782.
- **Planted faults:** 10 in the new code, all red, and the memory guard, red.
- **Lint:** exit 0. **Switch ledger:** exit 0; box (b).

- **Full platform suite, on this head:** 22,164 tests, 22,162 pass, 0 fail, 2 skipped.
- **A No clock round in a browser, switch on, before the banner fix:** a made-up class of two, the real server code, local emulator. One student answered. The teacher's screen read "1 of 2 joined students answered" and "Still working (1): Ben Student", beside End Round Now. The student who had answered read the new words, and their clock kept counting. The teacher pressed End Round Now, confirmed, and the round closed. The guard refused 0 requests; all 2,745 went to this machine. The script was a throwaway and is not in the patch.

## What did not run

- The calm bar in a browser. It is held by a test of the built screen only.
