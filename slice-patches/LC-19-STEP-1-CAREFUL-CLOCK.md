# LC-19 step 1, the clock repair: delivery note

A timed Live Challenge gives each question the time it needs. Behind a new switch, `LIVE_CHALLENGE_CAREFUL_CLOCK`, that ships **off**. The owner accepted LC-2 and LC-19 on 2026-12-22, through the integrator. That was not a yes to merging it or turning it on.

- **Base:** main `32a5b9bb4` (after the sound patch, #899, and #900).
- **Patch:** `slice-patches/LC-19-STEP-1-CAREFUL-CLOCK.patch` (`git format-patch --base`, 1 commit).
- **Head commit:** `fa02a3984fe36b5782be90ed35c663267e01541c`; **tree:** `253bf8adaeb23150b6b9ca146d5fe35893037510` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `5df6767481e006675767b5c7c8d8f5bb617773a0c9c92b05f866f2459877e753`.

## What a person sees

- **Switch off:** nothing. Every file of the build is main's.
- **Switch on, a teacher:** "Time per round" offers 45, 60 and 90. The help line says 45 is the usual time, 60 gives a third more, 90 half as much again. A dry run shows each round's own seconds. The multi-step (DOK 3) Algebra II questions, 97 of them, can now be played in a timed game.
- **Switch on, a student:** the lobby says each question has its own time. A clock of 60 or 120 seconds where it was 25.

## The rule

The platform works out the seconds a careful student needs, from the version it just issued: reading, steps, answering. Nobody types them. **The clock is twice that**, rounded up to 5, never under 20, never under 90 for a DOK 3 question.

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

## On today's main (3c11bfcef)

Main moved by five merges after this was cut. All the code still applies. One **record file** conflicts, `docs/plans/switch-ledger/functions/functionsCommon.js.json`, because main now has a list there too. Keep both lists in key order, then run `node scripts/switch-ledger.mjs --write-pending --prune`; the check then passes. Tried with both steps: ledger exit 0, and all 1,942 Live Challenge and ledger tests pass. The full suite was not run there.

## What ran, on this commit

- **Full platform suite:** 22,115 tests, 22,113 pass, 0 fail, 2 skipped. **Lint:** exit 0.
- **Off build against main:** all 782 files the same, byte for byte.
- **Off server against main:** every playable seed question (3,200) and 49 races, at every setting: 39,114 outputs, the same hash.
- **Switch ledger:** exit 0. 27 hunks behind the switch, 5 with no change in behaviour.

## What ran on the same code one main earlier (4d3a1e29f)

- **Emulator:** the Live Challenge and Graph Feature Rush integration tests, 206 of 206.
- **Planted faults:** 29, all red.
- **First load:** within baseline.

## Tests edited

Four existing test files: one names a new function where the test asks for it, and four assertions hold the new text of a line this patch changes. None was removed or loosened. The note lists each.

## What did not run

- No real browser. The screens were drawn on the server and read.
- The rest of the emulator suites, a deploy, or any production project.
- No teacher or student has tried it.
