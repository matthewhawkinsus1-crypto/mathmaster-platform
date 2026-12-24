# The winners have names on a teacher's phone: delivery note

Polish walk, row 600. A fix, no switch. The teacher's own screen only.

- **Patch:** `LC-ROW-600-WINNERS-NAMES.patch`, 2 commits, on landing file 3 (tree `6327043075319877c68ba227ea408df5a6870b43`).
- **Head** `f37d493e23f55344f31b91ddfb68a4b4a2405913`, **tree** `a50dcb18a110ea22d840d34a90f6bf3cf5ed469c`, **sha256** `09b6686e9d4ceaca229779e42238dcb63cfa861fab2835963c9d9d020c08fe44`.
- **Order:** after landing files 4, 2 and 3.
- **The owner:** yes to the change (Q466, 24 December). The merge still needs audit eleven's TAKE, a clean full suite and the owner's yes to the merge, by number.

## It is real

A made-up class of six played a whole game on the local test server, with a Practice Pass for the top three. On main's code the teacher's finished screen then showed:

| Phone width | A winner's game name | With the students' names switched on |
|---|---|---|
| 360 | 0 pixels wide | both names 0 pixels wide |
| 390 | 1 pixel wide | both names 0 pixels wide |
| 430 | 41 of 102 to 121 pixels | both cut to a few letters |

At 390 and below, players who won nothing had some names cut too. The "Practice Pass" tag would not give way, so the name did.

## What a teacher sees now

- Every name whole, at every size. A long one takes a second line.
- "Practice Pass" goes under the name when there is no room beside it.
- On the narrowest phones, and at very large text, the points go on a line of their own.
- A laptop looks as it did: one line for each player.
- **New words:** none. **First load:** 0 bytes.
- The same list is used for the standings during a game, so those names are whole too. The class screen and students' screens do not change.

## Checks

- The same whole game with the fix: every name whole at 360, 390, 430, 768 and 1366 wide, and at 200% text.
- New browser check, in CI: 58 of 58, in CI's font and in Inter, down to 320 wide, with long names. On the code before: 24 of 58 failed (two of those only because a row limit was then 2 pixels too strict).
- New fast test: fails on the code before, passes now. It also holds that the class screen's and the student's rows stay one line high.
- 1,399 of 1,399 related tests; ledger and lint pass. No page asked any other machine for anything. The local Firebase test tool itself tried once to reach Google's public notice address and was refused; it reads no project.
- **Full suite:** queued, after the landing files' own.
- **Not checked:** a real phone. These are phone sizes in a desktop browser.
