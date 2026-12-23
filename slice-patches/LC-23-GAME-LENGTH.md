# LC-23, how long the game is: delivery note

One line on the teacher's setup, under the number of questions: **"About 10 minutes of questions, 19 at most."** Behind step 3's switch, `LIVE_CHALLENGE_PACE`, which ships **off**. The owner said yes to LC-23 on 2026-12-22, through the integrator. That was not a yes to merging it or turning it on.

- **Base:** step 3 (head `9ecdd68e7cb9`), with steps 1 and 2 under it, on main `3c11bfcef`.
- **Patch:** `slice-patches/LC-23-GAME-LENGTH.patch` (`git format-patch --base`, 1 commit).
- **Head commit:** `17a1359e4d60f911764ba0cb30f686eb9fc67b30`; **tree:** `0ce3159028a3176c59aa4b16125baadb2b7ecc93` (`git am` of all four on main gives the same tree).
- **sha256 of the patch:** `a1e5141418914e7ad383f88fb30d28997416d332b0205485ba3ca1a108fbd73d`.

## What a person sees

- **Switch off:** nothing. Every file of the build is main's.
- **Switch on, a teacher:** the line. It changes with the course, the topic, the number of questions and the pace. A Solver Race follows its own focus and difficulty.
- **Switch on, a student:** nothing.

## How the numbers are made

- **The larger** is the average clock for what the teacher chose, times the number of questions.
- **The smaller** is half of that at Regular, the careful time. It stays the same at every pace, because a pace changes the clock and not the work.
- The averages are a table of about 4 KB, worked out from the seed question banks by the rule the server times a round with. `scripts/build-live-challenge-lengths.mjs` writes it. A test fails if it is out of date.

## Look hardest at

1. **"At most" is an average, not a promise.** A game that draws many long questions can run past it, and Second Chance rounds are not counted. This is the wording the owner accepted.
2. **With No clock there is no larger number,** so the line ends at "About 10 minutes of questions." The design page did not cover that case. It is listed there for the owner.
3. The table comes from the seed files. The live bank could differ.
4. "Interactive tools only" and "Typed answers only" do not change the line.

## What ran

- **Full platform suite, this patch and the next one together:** 22,161 tests, 22,159 pass, 0 fail, 2 skipped. **Lint:** exit 0.
- **On its own, before one last line:** 22,161 tests, 22,158 pass, **1 fail**, 2 skipped. The new script did not load the repository's guard first (`operatorLoadGuard.test.mjs`). It does now. That one import is the only change since. The full suite was not run again on this patch alone.
- **Off build against main:** the same, byte for byte. My first cut left three characters behind; this one does not.
- **Switch ledger:** exit 0.
- **Planted faults:** 8, all red.
- **Real browser:** the setup at 1366x768 and 390x844, on the repository's Firebase stand-ins and behind the AI lane's local-only guard. All 2,070 requests went to this machine and none was refused.
- No file under `functions/` that runs changed, so the emulator tests were not run again. They passed on step 3.

## What did not run

- A whole game in a browser, a screen reader, or a deploy. No teacher has read the line.
