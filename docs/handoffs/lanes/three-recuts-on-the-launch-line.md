# Three recuts on the launch line

For the integrator, 30 December 2026. Cut on `claude/lane-after-release-set` at `c24eba13a39c`, tree `9dc2efdff118`. Take them in this order. Files are in `slice-patches/on-c24eba13a/`.

| Patch | sha256 | Tree after it | Owner |
| --- | --- | --- | --- |
| `1a-GRADEBOOK-SAYS-WHAT-IT-FOUND` | `517581c1f4bbf6e3899f47b642f3a9a042e1a0920039bf5e8d240f96aff481a1` | `7fff9edd030ac17b713b08be11a5e08b5e9ded0d` | Yes, Q501 |
| `1b-INSPECT-A-RIGHT-ANSWER` | `f04cafcb7f0f7b30013cb7169d1883f516554ee9a61031c005d101303c22c9f0` | `e94010e7648433dffd9c49fe362d6f9a4f013fe9` | Yes, Q270 |
| `1c-GRAB-THE-GRAPH` | `f6006b38bc592584fce851626ca2f793925df1d286ecc8d675264c92eeb4a031` | `12de42ae1e7de68c3df1b30267c442ca448d4e1e` | Yes, Q718, switch off |

The launch line has since moved to `4be36a3b6949`, which changes one lesson test. All three apply there unchanged. Trees: `e9f59f9cfc1a`, `4451633eca20`, `5e76c93c21af`.

**Audit eight, 30 December 2026: TAKE, all, in order.** It read 1a to 1d. It compared the trial's 1c by its lines and did not apply it.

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

**The failing test** (`recordsWithoutDistrict.test.mjs`) was the line's own, and that lane mended it in `5e8730b0c`. The full run above is from before the mend; the whole suite has not been run again with these patches on it.

**The ledger is counted from `9c9f13f81`.** 1b and the late points change the same line of `StudentResponseInspector.jsx`, so from there they are one hunk. `1d-LEDGER-JOIN.patch` gives it one record: records only, no code. sha256 `b9f0f820fed8f6a98b3b70bef7e2b6a6f8cf814aec8020bd424e61ddb963fcc4`. Take it last; the ledger then exits 0.

| On | 1a | 1b | 1c | 1d |
| --- | --- | --- | --- | --- |
| The tip, `7e54fc738` | `41d5808dc6d4` | `c9a0425bbd9f` | `0a49a55e973f` | `a56d70b3816e` |
| The trial, tree `f8b8b1179028` | `ff502390e010` | `e3f63bc2f138` | `1ec68c9c1512`, from the file below | `84413db6bc67` |

**On the trial only 1c clashes**, on one import line in `vite.config.js`, where patch 11 adds two of its own. Use `on-the-trial/1c-GRAB-THE-GRAPH.patch` there (sha256 `cfa930dbaf9b9be4cbda844cba0eeae09d55c3d1feda459921ac9b1274899645`). It is the same change, placed beside those lines. On that tree: 83 of 83 tests in the files for these patches, the ledger tests included; ledger and lint exit 0; with the switch off, the build is the same with and without 1c. No full suite on the trial.

## Fractions in Grab the Graph's boxes: another lane's patch, read here

`11-GRAB-THE-GRAPH-FRACTIONS.patch` of the tool-sample lane (sha256 `8fbb24a81d06`, at `b6f66d2bb`): nothing to change. Run on `6d31bab28` with the trial's 01 to 25 and that lane's 1 to 8, whose row 556 patch needs one import line joined with 1c. Unit tests 31 of 31. Grab the Graph's browser check 106 of 106, with typed fractions. Two planted faults, both caught. With the switch off, the build is the same with and without it. The full suite was not run.
