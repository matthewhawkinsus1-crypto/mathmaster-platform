# Three recuts on the launch line

For the integrator, 30 December 2026. Cut on `claude/lane-after-release-set` at `c24eba13a39c`, tree `9dc2efdff118`. Take them in this order. Files are in `slice-patches/on-c24eba13a/`.

| Patch | sha256 | Tree after it | Owner |
| --- | --- | --- | --- |
| `1a-GRADEBOOK-SAYS-WHAT-IT-FOUND` | `517581c1f4bbf6e3899f47b642f3a9a042e1a0920039bf5e8d240f96aff481a1` | `7fff9edd030ac17b713b08be11a5e08b5e9ded0d` | Yes, Q501 |
| `1b-INSPECT-A-RIGHT-ANSWER` | `f04cafcb7f0f7b30013cb7169d1883f516554ee9a61031c005d101303c22c9f0` | `e94010e7648433dffd9c49fe362d6f9a4f013fe9` | Yes, Q270 |
| `1c-GRAB-THE-GRAPH` | `f6006b38bc592584fce851626ca2f793925df1d286ecc8d675264c92eeb4a031` | `12de42ae1e7de68c3df1b30267c442ca448d4e1e` | Asked when audited |

The launch line has since moved to `4be36a3b6949`, which changes one lesson test. All three apply there unchanged. Trees: `e9f59f9cfc1a`, `4451633eca20`, `5e76c93c21af`.

## What differs from the versions already audited

**1a.** The read function has a new name on main. The change to what is kept is the same.

**1b.** The test helper needed no change: main's already takes `plugins`. The heading, the hidden id and the tests are the same.

**1c.** The five patches are now one, with two repairs. Both faults were found in this recut.

- **A finger could not drag the graph.** The browser took the drag as a scroll and cancelled it. The panel relied on `touch-action` on a part of a drawing, and Chromium did not honour it. The panel now claims a touch that lands on a handle or an arm.
- **Submit went under the bottom bar at 1366 by 768.** Its new words, "Submit — enter an answer first", are longer and dropped to a second line. The key now stands in two short lines beside it ([picture](recuts/grab-app-1366.png)).

## Touch, in Chromium's device emulation

Phone 390 by 844, phone sideways 844 by 390, tablet 820 by 1180 ([phone](recuts/grab-phone.png)). On each:

- a finger drags the vertex and the arm, and the equation follows before it lifts;
- nothing scrolls under a drag;
- a second finger resting on the grid does not take the handle;
- a swipe on the empty grid still scrolls.

These are now a scene in `tests/browser/grabTheGraph.mjs`. **No real device was used, and no Safari.**

## Checks

All three together, tree `12de42ae1e7d`.

| Check | Result |
| --- | --- |
| Whole platform suite | 25,594 tests: 25,591 pass, 1 fails, 2 skipped. The failure is the launch line's own, below |
| Tools tests, `tests/tools` | 2,165 tests: 2,165 pass, 0 fail, 0 skipped |
| Grab the Graph's browser check, switch on | 101 of 101 |
| Gradebook walk: both views, laptop and phone, light and dark | 65 of 65 |
| `responseInspectorJourneys`, `gradebookTableJourneys`, `gradesOpensOnWorkJourneys` | All pass |
| Ledger of each patch against the one before, lint, writing | Exit 0 |
| Builds, with a fixed stamp | Four, all pass. With its switch off, 1c's build is the same as 1b's, file for file |
| First load, sign-in / student Home / teacher Home | 1a: 0 / 0 / -16. 1b and 1c add 0 |

**Not run:** the emulator suites. No server code changes.

## For the after-release lane

**One platform test fails on your tip without my patches.** `recordsWithoutDistrict.test.mjs`, "every kind the server writes without a district is on the list, and the list names no other": it cannot see the kind of two counters, `setupKey` in `functions/accountsFunctions.js` and `pinKey` in `functions/classroomFunctions.js`. I ran that file on `c24eba13a39c` alone: the same failure.

**Ledger.** Read against main `7ee7fe4b1ead`, the ledger exits 1 on your own tip `c24eba13a39c`, before my patches: 4 hunks have no box and 8 records are gone. 1b adds one more to join: in `StudentResponseInspector.jsx`, the summary line is changed by your late points (box b) and by 1b (box a), so against main it is one hunk, `e953c388660504e6`, which replaces `4500bda53cdc4f48` and `b826058fdbe58443`.
