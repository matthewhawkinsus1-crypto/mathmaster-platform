# The winners have names on a teacher's phone: delivery note

Polish walk, row 600. A fix, no switch. The teacher's own screen only.

- **Patch:** `LC-ROW-600-WINNERS-NAMES.patch`, 4 commits, on landing file 3 (tree `6327043075319877c68ba227ea408df5a6870b43`).
- **Head** `14f2c58e7ba4e11ae68a5d8de8c34ede0f338314`, **tree** `346597f52cbb12d6d1e41120ff3da84a1832c987`, **sha256** `d778ae8626f724c38eb5c2879dfc2e6595776c88fcfa1b3ea37e486e76454199`. This is the second cut.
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
- Where a usual game name does not fit beside the points, the points go on a line of their own.
- A laptop looks as it did: one line for each player.
- **New words:** none. **First load:** 0 bytes.
- The same list is used for the standings during a game, so those names are whole too. The class screen and students' screens do not change.

## Checks

- The same whole game with the fix: every name whole at 360, 390, 430, 768 and 1366 wide, and at 200% text.
- New browser check, in CI: 72 of 72, in CI's font and in Inter, down to 320 wide, with long names. Its first form (58 checks) failed 24 on the code before; two of those were only a row limit set 2 pixels too strict.
- New fast test: fails on the code before, passes now. It also holds that the class screen's and the student's rows stay one line high.
- 1,399 of 1,399 related tests; ledger and lint pass. No page asked any other machine for anything. The local Firebase test tool itself tried once to reach Google's public notice address and was refused; it reads no project.
- **Full suite on the second cut's tree:** 22,983 tests, 22,981 pass, 0 fail, 2 skipped.
- **Not checked:** a real phone. These are phone sizes in a desktop browser.

## After the audit (second cut)

Audit eleven read the first cut (`09b6686e9d4c`): TAKE with one change. They also drew the class screen's and students' lists before and after, 32 pictures: all the same, pixel for pixel.

- **The change:** nothing held those screens' four columns. Now both the fast test and the browser check do. With the audit's own fault put in, both fail.
- **Their remark:** at 360 a short name such as "Bright Eagle 36" could break in two. It now stays on one line, with the points under it. The browser check holds this at every size except 200% text.
- **Audit eleven has read the second cut:** TAKE once its full suite is clean. It is.
- The whole-game run above was made on the first cut. The second cut was checked with the browser check, not with another whole game.
