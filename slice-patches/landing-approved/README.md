# The part of the landing set the owner has said yes to

**The yes:** Q347, 24 December 2026, 00:37 UTC, in `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`. Every row below is on `docs/commercial/owner-polish-eight-groups.md`. Each may merge once its checks are clean. It is no release.

**Base:** tree `70fba0babe18086961f92151c84ba7f0f1833600`: main once #964, #925, #926, #958, #954, #934, #960, #962 and row 405 are on it. **How:** `git am`, in this order.

| File | Fixes | Rows | sha256 | Tree after it |
| --- | --- | --- | --- | --- |
| `01-BATCH-FIVE.patch` | 1 to 6 | 398, 399, 115, 338, 57, 389 | `7d3b19399d313354f549b0a2e45d9b17e2eceb731eb05caa69f0be3f8af8fac8` | `d9c565cb29df3e87aee0be30ee4c42f8bdb14c91` |
| `02-BATCH-SIX.patch` | 7 to 10 | 404, 398, 380 (the tab name), 241 (My Math Path) | `63781918c9b78d83ee81ece533cdf89d2bacb18e0d70559431251d2dd8aa4c0b` | `5580bcee1e17587a760781911f55a39434e98aa9` |
| `03-BATCH-SEVEN.patch` | 11, 13 | 420 (the teacher's list), 419, and N62's check | `a72ef18e985dac6fcce94dff34fa87dfbbc6b06e992c3a99c1138477e5dd0c90` | `d058c973d58b49d2bf673d8a33637a0ea15bdfd4` |
| `04-BATCH-EIGHT.patch` | 14 to 17 | 436, 406, 449, 164 | `ee9157deaf36543364478d16dda07b88cffd617e23f9dedee0e5706bd632f6ad` | `800f4c3c202386f959f4a75c8626da8518f45fa8` |
| `05-BATCH-NINE.patch` | 18, 19, 21 to 23 | 414, 441, 447 with N5, N59, N75 | `cc5439742e7c1462e8cd34f65321a42a7c63dcc138508488caa483f9a5345a6c` | `2c64cd4c5812d29d5ccbc8c0a516acb7335a09dc` |
| `06-SETUP-TITLE-ONCE.patch` | 74 | 525 | `698b01b527460f278034b3db9d82b1ad369c0992c5a94a111b104fb52ba8fdc2` | `45c5951881a7abedf98fd36b551c6658b0dc1977` |

Files 1 to 4 are the very files audit eight took in `../landing-end-of-queue/`. File 5 is the one it took without fix 20. File 6 is the one it took, moved up.

**Row N62 (fix 12)** needs no change now: the queue mends the empty TEAMS tab. File 3 keeps the check.
**Row 444 (fix 20) is not here.** The owner approved "Welcome back, Oakley Garza!", and the queue has since taken that greeting away for a teacher. It is in `../landing-waiting/`.

These six and then the six in `../landing-waiting/` end at `aee02a257dd3b645286c8ee3c0d2ba28f37d7177`, the tree audit eight checked with all eleven files.

## Checks on the end tree of these six

| Check | Result |
| --- | --- |
| Switch ledger and workflow file, after each file | Clean |
| Full platform run, tool tests, plain checks, first load | Running |
| The browser checks | Running |
| The five shared walks | Run on the whole set, not on these six alone |
