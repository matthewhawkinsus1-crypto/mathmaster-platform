# A No clock game pays nothing for speed

**Not applied here.** The owner said yes on 30 December 2026 (Q763). It joins the other three as step 4 of 4 once audit nine has read it.

| Patch | Goes on | sha256 | Tree after |
| --- | --- | --- | --- |
| `LC-NO-CLOCK-NO-SPEED-POINTS.patch` (2 commits) | the launch line `c501c212b`, then the [display patch](../projector-names-and-lobby/README.md), the [switch-on](../switch-on/README.md) and the [pace words](../pace-words/README.md) | `11e27646450e7af2abc740062f03666a3d16b84e392ed741425d861a9ba3931b` | `baa676ac0b9bfb33ff6c7a582f1430e387bca19f` |

**What it does**

- A new game with No clock pays for right answers, streaks and comebacks, as before, and nothing for speed. The server decides it, whatever the page sends.
- A game already made keeps the rule it was made with. No stored game or score is changed.
- The setup screen no longer offers Speed influence with No clock. The points card says "Speed: no points, there is no clock" ([picture](points-card.jpg)). Accuracy First says "with a little extra for streaks and comebacks".
- Games with a pace are the same as before. With the pace setting off, nothing changes.

**Not in it, and worth a word from the owner.** In Grand Prix, students who are equally right are still placed by who was first, and places earn championship points. The setup says so: "placed by how right they were, then how fast". My advice is to leave it, because a race needs an order. The "First to answer" award at the end of a game also stays; it pays no points.

**Checks**

- The test was written first and failed: the server stored the page's 35% for a No clock game. With the rule it passes.
- Three server tests were added: No clock pays nothing for speed; a game with a pace still pays; a No clock game made before the rule still pays. Taking out either half of the lobby rule turns one of them red.
- One unit test was added. No test name was changed or removed. Two source tests were restated for the new setup lines.
- Live Challenge server tests: 205 of 205. Related platform tests: 3,155 of 3,155. The setup and the No clock game were played in a browser with no findings, and nothing outside this machine was asked. The ledger passes from `c501c212b`.
- On the after-release lane's trial list, after its 60 (tree `374de85ae3c2`), this same file applies unchanged with `git apply --index` and gives tree `734cb53f94aa`. There the 3,201 related platform tests and 32 server tests of the pace, scoring and clock pass, and the ledger passes from that list's base.
- First load: no bytes more as built. Zipped, sign-in 2 more, student Home 8 and teacher Home 20.
- Not run: the whole platform suite on this patch.
