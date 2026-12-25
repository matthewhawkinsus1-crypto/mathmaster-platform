# Cut on main's tip `bbd2fce5a9fd` (tree `6af0a9685736`), 25 December

The contact stack, O76 and O82 are in `../first-hour/on-main/` (table in `../first-hour/README.md`). Here is the rest that is not on main yet. In each the app's code lines are those the audit read before; the ledger's records are new. One exception: in O63 a new neighbour, `PromptLine`, stands in the list its line goes into.

| Patch | sha256 | Stands on | Tree | Owner |
| --- | --- | --- | --- | --- |
| `rows-34-35-36-projector-and-medal.patch` (two patches in one) | `4ac9b3a63a101eff97376bb3fb741d451c5ba8e7b85dacbc6c47507ab4eadd8d` | main | `44076152fb9c2699c246dc4250ee34a9bc97afbb` | **yes, 23 December, group 8** |
| `gradebook-keeps-its-lesson.patch`, row 10 | `1f34114245e9a9cf9ba164853f0d24bba86a5811d10582928f21941d6e074d4b` | main | `cc0eab96a83d5e5638112859e6a207a0ad922045` | yes to build, 25 December, O62 |
| `O63-take-off-the-follow-up-list.patch`, row 6 | `301dd98d58fa9d2aa7e22eadbe05fbf6b29c8a01a88cc5113f3bfe50c7e61bc1` | the contact stack | `28a85662ea0356518ac1c4bb2aa71523073461a8` | yes to build, 25 December, O63 |
| `O65-contact-closes-its-follow-up.patch` | `e65c0596f614ce1fe189884f274f89264f60abc3aa61579a883e3b037a9a8edd` | the contact stack | `e4e61cde953a3595cb3edfa8e3ff1e46fc68e5df` | yes to build, 25 December, O65 |
| `graded-means-finished.patch`, row 374 | `ed79b8c9c8091b8d0717553a48b05f9e9b56dcab421e90ef87c0a1b190993d75` | main | `1cb6f747ef5dfad7b26cb70d736d5e41326c3eea` | OWNER-GATED |
| `reset-pin-looks-off.patch`, row 471 | `6a3e619d6f07fbd90dd66c562cdb5509c8edf9fd1a469e5df4b51284c5135b5f` | main | `3f7679cc0b4e8281f3f442dfcf38d16369231b6c` | OWNER-GATED |

Each: ledger exit 0 on what it stands on; `switchLedger.test.mjs` and its own tests green.

- **O62, O63 and O65 are now in one set with the contact stack:** `../first-hour/on-main/ALL-contacts-and-follow-ups.patch`. Take that one. The three here are for landing one alone.
- **Already on main:** rows 339, 320, 321, 143, 152, 160, 153, 162.
- **Not recut:** row 159 (`classes-before-repairs`): main changed the lines beside its own in two files. Rows 203 and 423 and `google-sign-in-blocked` (473) still apply as they were.
