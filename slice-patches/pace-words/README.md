# Live Challenge's pace words, put right

**Not applied here.** The owner said yes on 30 December 2026 (Q762). It is handed to the after-release lane as step 3 of 4. The pictures are in the [switch-on's report](../switch-on/REPORT.md).

| Patch | Goes on | sha256 | Tree after |
| --- | --- | --- | --- |
| `LC-PACE-WORDS.patch` (4 commits) | the launch line `c501c212b`, then the [display patch](../projector-names-and-lobby/README.md), then the [switch-on](../switch-on/README.md) | `280584b0c8f3d0f8bd1e1d5bec7daf4919756e97cbaf82e88b2a063f81d360d4` | `6b59c51d060a3ea739229244df69a815f911e16a` |

| Where | Words before | Words now |
| --- | --- | --- |
| Setup, under Rounds | "About 5 minutes of questions, 10 at most." | "About 5 minutes of questions. About 10 if every clock runs out." |
| Setup, Quick | "Each question gets the time it needs." | "Each question gets the time it needs, a little less than at Regular." |
| Setup, More time | "Each question gets the time it needs." | "Each question gets the time it needs, and more than at Regular." |
| No clock, student's lobby | "Answer fast"; "Solve it fast" in a Solver Race | "Get it right" |
| No clock round, students and projector | a running time | "No clock". A closing countdown still shows. |
| Practice run, the button | "Restart clock" or "Restart timer" | "Restart round" |
| Practice run, No clock | "... until everyone who joined has answered." | "... until everyone who joined has answered or you press End Round Now." |

- The teacher's own screen keeps the running time, to judge when to end a round.
- The podium's names on the projector keep the tails of their letters. No words change there.
- With the pace setting off, only "Restart round" and the podium change.
- **Not in it:** a No clock game still pays points for speed. That is the owner's choice, and [its own patch](../no-clock-speed/README.md).

**Checks.** The full made-up game passes with all three patches on, with no findings and nothing outside this machine asked for. Whole Live Challenge games, the teaching screens and the projector's privacy check pass. Server tests of the pace and the clock: 12 of 12. The whole platform suite: 25,565 of 25,567 pass, 2 are skipped, none fails.

**First load.** On top of the switch-on: no bytes more as built. Zipped, sign-in 5 more, student Home 31 fewer, teacher Home 20 fewer.

One test was added and none removed. Tests that quoted the old words now quote the new ones. The ledger passes from `c501c212b`.
