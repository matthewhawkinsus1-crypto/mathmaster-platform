# Live Challenge projector: whole names, and a whole lobby

Not applied here. The owner said yes on 30 December 2026 (Q760). It is handed to the after-release lane as step 1 of 4. No words change.

| Patch | Goes on | sha256 | Tree after |
| --- | --- | --- | --- |
| `LC-PROJECTOR-NAMES-AND-LOBBY.patch` (5 commits) | the launch line `c501c212b` | `26a315fd21d0b21b5274dc9facd3132ba26b942c08f258be15926283e30a391d` | `fbcc7e869c082925b27b4da2c585433197e34368` |

## The two faults, seen first in a browser

1. **Names cut short in a round's results.** It happens in the Rush games on a laptop, 1366x768 and 1280x720. The row says points, graphs and a percentage, and the name beside them was cut to "Alg...". See `names-before-and-after.jpg`.
2. **"Waiting for teacher to start" behind Start Challenge.** It happens in a game with rewards, on the same laptops. See `lobby-before-and-after.jpg`.

## What a teacher sees now

- Every name is whole. What the player did goes under the name when both do not fit on one line. As many places are named as before, but for one case: a championship Rush beside its guide at 1366x768 names two places, whole, where it named three, all cut short. Championship names at that size with text at 150% are still cut, as before.
- "Waiting for teacher to start" is whole. In a game with rewards the number of students is a little smaller.
- Three small things on the same screens: "Round results · championship points" stays on one line, the game's title keeps the tails of its letters, and the names line up on the left as they do in the standings.

Students and the teacher's console use the same row, so a long line goes under the name there too.

## Checks

- `projectorLobbyStartJourneys.mjs`, already in CI, now looks at the lobby with rewards and at seven kinds of results on three screens: 83 checks pass. With the old code 10 of them fail, 5 on each laptop, and none on the large screen.
- Whole games in a browser: classic, rush and scoring pass with no findings. Nothing outside this machine was asked.
- 665 related platform tests pass. The ledger is clean from `c501c212b`. No test name was removed or changed.
- First load: 0 bytes more, as built. Not run on this patch alone: the whole platform suite.
