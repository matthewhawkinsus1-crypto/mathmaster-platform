# LC-19 step 2, follow-up: delivery note

Audit eleven's two changes to step 2 (verdict: TAKE WITH CHANGES). Both are needed before `LIVE_CHALLENGE_FAIR_GUESSING` may go on. It ships **off**. This is a patch of its own, on top of the others, so the hash the audit read for step 2 still stands.

- **Base:** LC-23 (head `17a1359e4d60`), with steps 1 to 3 under it, on main `3c11bfcef`.
- **Patch:** `slice-patches/LC-19-STEP-2-FOLLOW-UP.patch` (`git format-patch --base`, 1 commit).
- **Head commit:** `898eda746da987f918ad4b600ec03aa8d1731d0f`; **tree:** `a2fb415cde72b7011bc643033d437d05ed626088` (`git am` of all five on main gives the same tree).
- **sha256 of the patch:** `b914c3bf6f3d01e335c1d93b9f358b78efef36cc3a06a16dd4196dafe5357904`.

## The two changes

1. **Graph the Line's live race.** The audit was right. The board counted lines while the class played, and the result paid points, so three second-try lines stood above two first-try lines until the round closed. A room with the rule now writes the round's points on the player's row, as the rush does. A room without the rule is written as on main.
2. **A page built with the switch off, showing a game that has the rule.** I wrote down the order and did not make the page follow the room. Following it would leave new code in the switched-off build, which must stay main's. The order is in `docs/plans/switch-ledger/notes/live-challenge-fair-guessing.md`:
   - **On:** the page first, then the functions. Then each open page needs one reload.
   - **Off:** the functions first, with no game running, then the page.
   - **What stays:** after turning it off, a finished Graph the Line game that had the rule still calls its points "graphs completed". Its scores and places are right.

## What a person sees

- **Switch off:** nothing. Every file of the build is main's.
- **Switch on:** in Graph the Line, the places on the board during a round are the places when it closes.

## What ran, on this commit

- **Full platform suite:** 22,161 tests, 22,159 pass, 0 fail, 2 skipped. **Lint:** exit 0.
- **Emulator:** every integration test, 713 of 713. One is new: a line room with the rule and one without, where the race and the result agree. This ran before one import was added to LC-23's script underneath. Nothing it tests changed.
- **Off build against main:** the same, byte for byte. The 138,189 rush and line outputs: the same hash as step 2.
- **Switch ledger:** exit 0.
- **Planted faults:** 2, both red: the points left out, and the points written in every room.

## What did not run

- A Graph the Line board in a browser with the switch on, or a deploy. The order for turning it on is reasoned from the code, not tried.
