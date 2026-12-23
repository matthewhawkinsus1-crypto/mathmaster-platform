# The Transformations Lab's graph with equal units

The lanes lead's finding on its board (00:39 UTC, 23 Dec), given to this lane by the integrator. Built on main `06dfdc163`. Nothing is merged or deployed, and nothing was written to production data.

**What was wrong:** the lab drew a unit up shorter than a unit across. On its usual window it was 54%, so y = |x| did not stand at 45 degrees. A student reads steepness off this graph.

## For the owner

1. **May the lab's graph change for students?** There is no switch, so they see it as soon as it merges. I recommend yes. [Chromebook](../../../slice-patches/lab-equal-units/pictures/match-1366x768.jpg), [short window](../../../slice-patches/lab-equal-units/pictures/match-1366x633.jpg), [phone](../../../slice-patches/lab-equal-units/pictures/match-phone.jpg).

What it costs:

- On a Chromebook the graph keeps its height but is about 60% as wide.
- On a phone held upright the graph is taller (357 px, was 219), so Submit is a short scroll further down.

The other way was to keep the width and let the graph grow. At 1366 by 768 that needs 528 px, and there are 480 between the bars, so the graph would never be seen whole.

## The two changes

**A. The lab as students see it today** (`lab-equal-units/LAB-EQUAL-UNITS.patch`). All six modes. No words change.

**B. The same for Grab the Graph** (`05-grab-the-graph-equal-units.patch`), behind its switch, which stays off. [Before and after](../../../slice-patches/lab-equal-units/pictures/grab-the-graph-1366x768.jpg).

What stays the same: the window, the grid snap, the answer sent, the grading, and `CoordinatePlane.jsx`. A window whose axes measure different things (0 to 100 against 10 across) is drawn as before.

## Measured, usual window, one unit across and up

| Screen | Before | After | Whole graph between the bars |
| --- | --- | --- | --- |
| 1366 by 768 | 33.8 and 18.4 px | 18.4 and 18.4 | yes, with the a, h and k boxes |
| 1366 by 633 | 33.8 and 18.4 | 16.4 and 16.4 | yes; the boxes are not in view with it, as before |
| 1920 by 1080 | 33.8 and 18.4 | 30.1 and 30.1 | yes, with the boxes |
| Phone, upright | 19.4 and 10.6 | 17.3 and 17.3 | yes, with the boxes |
| Phone, sideways | 19.5 and 10.6 | 11.6 and 11.6 | not measured; the graph is 240 px tall, was 220 |
| Grab the Graph, 1366 by 768 | 33.8 and 15.9 | 15.9 and 15.9 | yes, with the boxes and Submit |

## The patches, on main `06dfdc163`

The four Grab the Graph patches are re-cut on this main. Only the first changed; the other three are the same files as before.

| Order | File in `slice-patches/` | sha256 | Tree after |
| --- | --- | --- | --- |
| A alone | `lab-equal-units/LAB-EQUAL-UNITS.patch` | `e709a99d7d2661050166aaa774d1314792327bd9e76d6d66c7e7482545b3f2c4` | `69b4c19d3250128975b00be84c2ded9393e19a0b` |
| 1 | `01-grab-the-graph.patch` | `69910ab9b8e5f7d2bec36c78d2fc2659fe574baae7b9fd0a5eee0b97b4e118a6` | `57476ff3a6ea6db07f5560694402bf6e7e6623ee` |
| 2 | `02-grab-the-graph-in-ci.patch` | `35f2d278e973e2d5596837ea8f7eec0492f8d992c03347ea40f07f1366ea8a6d` | `2efa41d142abf826e6ced77c1bb804666e10e85f` |
| 3 | `03-grab-the-graph-message-and-hints.patch` | `2350efb2d4fcd8e182b35696edcabd5c679458828e0ac5ad9848769e304542f7` | `dc4aeee4e1951122acaf2bbcc8b6ff3643c61ec8` |
| 4 | `04-grab-the-graph-arrow-keys-do-not-scroll.patch` | `c47b180284d141c9745b0bb5925a1d3a0727a353d77127f6b8b44de113dbcc4f` | `bda55aa9a86201b5c951ed34b79c1e4a42259ecc` |
| 5 | `lab-equal-units/LAB-EQUAL-UNITS-after-grab.patch` | `a28611430eb58487f46acbc033b75d13be248550f7f3f24cc6b15d5564f1f2df` | `0afa3ff2e52a7d222ecbe33a85ff5159e7074869` |
| 6 | `05-grab-the-graph-equal-units.patch` | `0efda4d7e61a8b64f7b9394ac25d9eab370e4a78b16c189796c27cd682cbd0f0` | `ae215adec27189fecdac18226ddbd80400fdfdfa` |

Patch A comes in two forms, because it and patch 1 both start the lab's switch ledger record. The code is the same. Use the first on main and the second after the four Grab the Graph patches. Patch 1 does not apply after the first form; if A merges first, I re-cut it. `05-grab-the-graph-equal-units.patch` needs A.

Main has since moved to `44403d0d1`. A still applies there. Patch 1 needs a small re-cut in one table of `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`; no code conflicts.

### One more test, asked for by audit eight

Audit eight's verdict on A and on patch 5 of Grab the Graph is TAKE, A with the owner's yes. It misspelt one of the measured bars' names and every test stayed green. `lab-equal-units/LAB-EQUAL-UNITS-bar-names-test.patch` closes that. It changes one test file and goes on after either form of A.

| | |
| --- | --- |
| sha256 | `53ebc31ea676f151efc67b5e7b6368af4f4964963882fee0c91ba1a2549e9881` |
| Tree after, on A alone | `de6550bd2795bedbf0b9fe40281d406b1a046753` |
| Tree after, on everything | `3ca260dfc7b6189507b849933ff9432dc5f4ccc9` |

The file's 4 tests pass, and each of the three names misspelt, or the setting renamed in `App.css`, turns it red. The full suites were not run again for it.

**When merging:** A and the patch GREYED-SUBMIT-IS-REACHABLE both start the ledger record `TransformationsLab.jsx.json`. The code does not clash; whichever lands second needs the two records joined (audit eight).

## Checks

| Check | Result |
| --- | --- |
| Full platform suite, everything applied, switch off | 22,168 tests: 22,166 pass, 0 fail, 2 skipped |
| Tools suite | A alone: 2,032 of 2,032. Grab the Graph's four alone: 2,029 of 2,029 |
| Tests that name a changed file, A alone | 299 of 299 |
| New tests for A | 3; 10 faults planted, all 10 red |
| Grab the Graph's browser check, switch on | 83 of 83, 13 of them new. 6 faults planted, 5 red; the sixth does not change the screen, because the height limit still holds |
| Exact builds, switch off | The four Grab patches: no difference from main. Everything: no difference from A |
| First load | 0 bytes added on sign-in, student home and teacher home, with file names held still. Within the budget |
| Lint, writing standard, switch ledger | Exit 0 |
| Accessibility and forced colours walks (Math Tools Lab and its Work View, assignment tools) | Pass, nothing new |
| Large text walk (assignment tools) | Passes; it has no scene with this lab |
| Work View matrix, tool focus and Undo | Pass; both open this lab |
| Keyboard sweep | Both scenes of this lab pass. 18 scenes of other question types did not open in my run; I did not find out why or compare with main. The run ended at my 25-minute limit, after its report was written |
| Work View opener walk (Math Tools Lab, assignment) | Passes, on a phone and a laptop |
| My own check in the made-up school: light, dark, forced colours, 200% text | axe finds nothing before or after; no sideways scroll; a click still plots on its grid point; every request stayed on this machine |

**Not checked:** a real Chromebook, phone or screen reader; dragging by touch; the emulator suites (no server file changes); the full platform suite on A alone or on the four alone; the 18 keyboard sweep scenes that did not open.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it |
| --- | --- | --- | --- |
| Grab the Graph, at the start | The names "vertex" and "arm" cover the axis number 2; a little more so now the graph is narrower | no | student |
| Transformations Lab, 1366 wide | The task card and the panel's title overlap the edge of the pinned bar while scrolling | no | student |
| Transformations Lab, every size | An axis number under a graph line is hard to read | no | student |
