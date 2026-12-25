# On the head of #1013, `3ddc815015ae` (tree `5093e2820604`), 25 December

Two commits, in order (`git am`). They replace every earlier cut of the same patches. **The app's code lines are those the audits took, line for line;** only the switch ledger's records are written anew.

| # | Patch | sha256 | Tree after | Owner's yes |
| --- | --- | --- | --- | --- |
| 1 | `1-contacts-and-follow-ups.patch` (was `3ee3e99925c4`) | `c01f18eaad5c2338e358a0f321a2537dd199ba8bae5e807ec5a6cf327c9f1561` | `ffaa825cff36c27a90cafa76ea79d0a3ec16530f` | to build: 25 December, 16:00 UTC, group 3: O62, O63, O65, O76, O82 |
| 2 | `2-rows-34-35-36-projector-and-medal.patch` (was `4ac9b3a63a10`) | `a9a4302e2e0c5c3ac6696eb837f6460cd66fa852c5fa8d12b5f49fca390fab5c` | `aaa30a58bd40b39e87b6d82c66b9788761ef8951` | 23 December, group 8 |

- Ledger: exit 0 for each on the one before it, and for both from the base in one step. `oxlint` clean. 2,060 platform tests that read these files pass on the end tree. No test is lost.
- No server function, rule or index: nothing to release but the site.
- Neither touches the other's files; each can also go alone.

Rows 374 (`../on-main/graded-means-finished.patch`, tree `491ac60127eb`) and 471 (`../on-main/reset-pin-looks-off.patch`, tree `d9182d192e89`) apply here unchanged. Both still wait for the owner's yes.
