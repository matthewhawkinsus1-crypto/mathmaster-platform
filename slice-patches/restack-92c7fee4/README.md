# The solver as a support on `92c7fee40ce2` (the second joined set), 25 December: THE CHAIN TO USE, fourteen patches

Base: branch `claude/pr-second-set-25-december`, tree `4332f4695177`: main with #1013, sets A, C and E (the letter pair is in it) and more. The lanes lead's word of 20:00 UTC. The owner's yes: O38 and O9, second half. Hashes and trees, in landing order: `ROWS.txt`. Ledger 0 at every step, and over the whole set in one step with the alternative records. Own tests with the lane's two other patches: 465 of 465 in 32 files.

**No product line of ours changed.** What did, against `../restack-3ddc8150/`:

1. **Three of our own tests went red on this base, and each was right to.** The base has new questions and two lessons fewer.
   - **Patch 1 (`14d7d9a374f7`), the count of question families the rule reaches.** Three new story questions are reached, all "write the equation the story tells, then find n", like the break-even one already there: `8.8C:gen-tank-story` (grade 8: 2 becomes 3), `7.11A:gen-ticket-coupon` and `7.11A:gen-temperature-rise` (grade 7, with the calculator accommodation only: 4 becomes 6). **This is a judgment, for the audit:** the student still writes the equation, and the solver checks moves, not the equation, so they are left in. The test now names every family for grades 7 and 8 instead of counting. Algebra I (16), grade 6 (4) and "none without the accommodation" for grades 6 and 7 are unchanged. **Corrected by audit three, 20:26 UTC: grade 8 without the accommodation also goes from 2 to 3** (the test holds it). The comment "Algebra I and grade 8 are unchanged" above those test lines is therefore not true; it is mended at patch 1's next cut. Also folded in, as planned for this patch's next cut: the "any other family" question carries its alignment key.
   - **Patches 4 (`066a782b445b`) and 1B (`38f4cf65c1a3`): "at least 57 built-in lessons" becomes 55.** The base removed two polynomial lessons on purpose (5-OWN-LESSON-QUESTIONS). The owner's 16 questions are still exactly those 16, by name.
2. **Places and ledger rows only:** 3A `4aad62d14826`, 3B `ec8180264f74`, 5A `a220465147e6`, 5C `f9bf57031b18`, alternative records `901d7cd4367c`. In `vite.config.js` 5C's lines stand after the base's two new switches.
3. **The same files:** 0, 2, 5B, 5D, 5E, 5F, 6.

**Read, not run:** the base's marking now has a "nothing was entered" outcome that returns before anything of ours, and a second call of the marking builder that only asks whether an answer is blank and stores nothing. Neither carries or loses our flag.

**What runs:** `$S/ci/chain25.sh`, log `chain25.progress`: three browser jobs on the end tree `1facf3f5ec5f`, near tests (466 files; 326 on the end tree), tool job, first load, ten emulator suites. **Finished on `3ddc815015ae`:** near tests 5,244 in 456 files and 4,062 in 363, tool job 21 of 21, first load exit 0, browser jobs 3 of 3, one emulator suite (`challenge-finish`), all without a failure.

## The audit's word on this chain

**Audit three, 25 December, 20:26 UTC:** patch 1 `14d7d9a374f7`, patch 4 `066a782b445b` and patch 1B `38f4cf65c1a3` TAKE; the rest CONFIRMED; last tree `42984b78bea9`, one step `cfb77dd834e8`, 306 of 306 tests. The three story questions belong in. No patch waits for an audit.
