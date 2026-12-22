# LC-19 step 1, the clock repair: delivery note

A timed Live Challenge gives each question the time it needs. Behind a new switch, `LIVE_CHALLENGE_CAREFUL_CLOCK`, that ships **off**. The owner accepted LC-2 and LC-19 on 2026-12-22, through the integrator. That was not a yes to merging it or turning it on.

- **Second cut,** after audit eleven's TAKE WITH CHANGES. What changed is just below.
- **Base:** main `3c11bfcef` (after #917).
- **Patch:** `slice-patches/LC-19-STEP-1-CAREFUL-CLOCK.patch` (`git format-patch --base`, 1 commit).
- **Head commit:** `97cc47e79f3e66c3e7bd8ad64fb024e868c8b524`; **tree:** `f1a40d19015960cc398ff2a3744f6400c872f22e` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `ac7c837594e655a1de7a6f46ade40ba1cc79a3b14971ff874ef9b777068e2372`. The first cut was `5df67674…`.

## Changed since the first cut

1. **No round runs longer than five minutes** (300 seconds). The opened round is the one that is scored, so scoring stops there too. The import check refuses a question that needs more than that at the usual setting. **The number is my proposal; the owner chooses it** (LC-21 in the design). One bank question is held back, by 10 seconds, at the 90 setting only.
2. **A test now holds the screens still while the switch is off:** `liveChallengeSwitchedOffScreens.test.mjs`. It compiles the five changed files under `src/` with the switch off and on. The auditor's two planted faults, and two more like them, go red.
3. **Words and game length** are not in this patch. They are LC-22 and LC-23 in the design, for step 3. I recommend the switch waits for the words.

## What a person sees

- **Switch off:** nothing. Every file of the build is main's.
- **Switch on, a teacher:** "Time per round" offers 45, 60 and 90. The help line says 45 is the usual time, 60 gives a third more, 90 half as much again. A dry run shows each round's own seconds. The multi-step (DOK 3) Algebra II questions, 97 of them, can now be played in a timed game.
- **Switch on, a student:** the lobby says each question has its own time. A clock of 60 or 120 seconds where it was 25.

## The rule

The platform works out the seconds a careful student needs, from the version it just issued: reading, steps, answering. Nobody types them. **The clock is twice that**, rounded up to 5, never under 20, never under 90 for a DOK 3 question, never over 300.

**What "45 seconds" means while both exist:** 45, or less, is twice careful. 60 is a third more. 90 or more is half as much again. A question of 30 careful seconds runs 60, 80 or 90.

**Before and after, middle clock at the default:** Algebra I level 1, 25 to 45 seconds; level 2, 25 to 60. Algebra II level 2, 25 to 105; level 3, never drawn to 120. The full table, by course and level, is in the patch: `docs/plans/switch-ledger/notes/live-challenge-careful-clock.md`.

These are estimates. No class has been timed. **A game gets longer:** ten Algebra II rounds had about 4 minutes of clock and now have about 18 to 20. A round still ends early when enough of the class has answered.

## Server

- Functions source changed: `liveChallengeFunctions.js`, `functionsCommon.js`, and five shared modules.
- One change is not behind the switch, and changes nothing today: a submission is timed on the round's own stored length. It was cut to 120 first. No round on main runs over 120.
- No stored game, score or record is rewritten.

## Beside the other patches

- **LIVE-CHALLENGE-LEVEL-NOT-ASKED:** the clock reads the version that was issued, so a DOK 3 version gets its 90 seconds. With both, 813 such draws all did. The code applies in either order. Both add the same new record file, `docs/plans/switch-ledger/functions/liveChallengeFunctions.js.json`: the second to merge keeps both lists of entries.
- **Sound (#899):** in the base.
- **The next merge that touches `functionsCommon.js` or `liveChallengeFunctions.js`** will clash with this patch in that file's ledger record, not in the code. Keep both lists of entries in key order, then run `node scripts/switch-ledger.mjs --write-pending --prune`.

## What ran, on this commit

- **Full platform suite:** 22,123 tests, 22,121 pass, 0 fail, 2 skipped. **Lint:** exit 0.
- **Off build against main:** the same, byte for byte: 782 files, and the build's own list (`.vite/manifest.json`), which the first note did not count. That makes the auditor's 783.
- **Off server against main:** every playable seed question (3,200) and 49 races, at every setting: 39,114 outputs, the same hash.
- **Switch ledger:** exit 0.
- **Planted faults:** 8 for the two changes, all red. The first cut's 29 were not run again.
- **Emulator:** every integration test, 706 of 706, with step 2 on top.

## Tests edited

Four existing test files: one names a new function where the test asks for it, and four assertions hold the new text of a line this patch changes. None was removed or loosened. The note lists each.

## What did not run

- No real browser by me. Audit eleven played the first cut in one, switch on: 66 checks passed.
- A deploy, or any production project.
- No teacher or student has tried it.
