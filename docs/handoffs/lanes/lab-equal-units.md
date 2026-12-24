# The Transformations Lab's graph with equal units

**Landed with pull request 968.** Grab the Graph's current files and trees are in [grab-the-graph-on-df50a21a8.md](grab-the-graph-on-df50a21a8.md). The tables below are for older mains.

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

## The patches, on main `44403d0d1`

The integrator's order: greyed Submit, then the lab, then Grab the Graph. Greyed Submit and the lab both start the ledger record `TransformationsLab.jsx.json`, so three patches have a second form. The code is the same in both forms; only that record differs.

**Without greyed Submit**

| Order | File in `slice-patches/` | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `lab-equal-units/LAB-EQUAL-UNITS.patch` | `e709a99d7d2661050166aaa774d1314792327bd9e76d6d66c7e7482545b3f2c4` | `d6147c4064c891cdd9d792d28c486805ae92e09d` |
| 2 | `lab-equal-units/LAB-EQUAL-UNITS-bar-names-test.patch` | `53ebc31ea676f151efc67b5e7b6368af4f4964963882fee0c91ba1a2549e9881` | `975056ce7fda1221f5997352dece788af7d87fbd` |
| 3 | `01-grab-the-graph.patch` | `c881ba3e1a59ffb97a8a2aae7434fb4bcf26198d2583d1dcdbe766a3e80585ae` | `430991e93a2a5f9a3cd7df536a0169fb0bb90f21` |
| 4 | `02-grab-the-graph-in-ci.patch` | `35f2d278e973e2d5596837ea8f7eec0492f8d992c03347ea40f07f1366ea8a6d` | `f482e1b73b94b7d391e0b982387ac261570d0a9d` |
| 5 | `03-grab-the-graph-message-and-hints.patch` | `75ce6a2a36591e3511331263ee7332cee2088470deb7a12bee7eb3a8ddc25535` | `54eb8446cd4c0c549f5367205903e331c0c5fcbd` |
| 6 | `04-grab-the-graph-arrow-keys-do-not-scroll.patch` | `c47b180284d141c9745b0bb5925a1d3a0727a353d77127f6b8b44de113dbcc4f` | `4997261f0d22638af7c41c77fe93c38e76a48f29` |
| 7 | `05-grab-the-graph-equal-units.patch` | `0efda4d7e61a8b64f7b9394ac25d9eab370e4a78b16c189796c27cd682cbd0f0` | `a58b75771e15a39505f24cea6aac93adf6d024ce` |

**After greyed Submit**, the order planned

| Order | File in `slice-patches/` | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `after-greyed-submit/LAB-EQUAL-UNITS.patch` | `f5d4695d579f1ed460765c9fdd6ffae86bb54b5aa2812a236c6ff5a835a1d1cc` | `751a8e6fbef40332b96ce1d67a267e2eead942ce` |
| 2 | `lab-equal-units/LAB-EQUAL-UNITS-bar-names-test.patch` | `53ebc31ea676f151efc67b5e7b6368af4f4964963882fee0c91ba1a2549e9881` | `c077528b085e7b6fdbeb29056d647592868fc68e` |
| 3 | `after-greyed-submit/01-grab-the-graph.patch` | `9a809caf435d2f40858d1d3bba8fa16ea076eb62359115e9eb8643e4acc9338b` | `75d38db1dddc14ce9dbf38c02b17fbefb96372c5` |
| 4 | `02-grab-the-graph-in-ci.patch` | `35f2d278e973e2d5596837ea8f7eec0492f8d992c03347ea40f07f1366ea8a6d` | `4c1dc8dbe1a853440069a18943099de6ded45be8` |
| 5 | `after-greyed-submit/03-grab-the-graph-message-and-hints.patch` | `df1d3ad3d6cfb326ada818864f099c137e8780143d6dd5ff4b01c252a57734ad` | `83966a6aeff6265c4fa0d6f38974323717445fe4` |
| 6 | `04-grab-the-graph-arrow-keys-do-not-scroll.patch` | `c47b180284d141c9745b0bb5925a1d3a0727a353d77127f6b8b44de113dbcc4f` | `ff6f9de0122258c339b02ced5d1bf7cf5100e7b6` |
| 7 | `05-grab-the-graph-equal-units.patch` | `0efda4d7e61a8b64f7b9394ac25d9eab370e4a78b16c189796c27cd682cbd0f0` | `a7b60e151e145e466044762757e49ac36681510f` |

The joined record for the lab on top of greyed Submit is `after-greyed-submit/TransformationsLab.jsx.json`, sha256 `074a18adac6752ae18bc997ef1108eee1cf12600801b40a7a000605c2ba16a1b`. The first patch of the second table writes the same file.

**The trees in the second table are for a stand-in,** tree `12716226a6eebafb60b1b9fb418bcdcbc9fe634f`: main `44403d0d1` with only greyed Submit's change to this lab and its record. The whole of greyed Submit sits on patches that are not on main and does not apply to `44403d0d1` as it is. None of the patches under it that I could read touches this lab. On the real merge the tree will differ, but these files should apply as they are if greyed Submit's part in this lab does not change.

What changed in this cut: patches 01 and 03, for the ledger record and one documentation table. The code is what audit eight accepted. The switch ledger exits 0 after every step of both tables.

### The earlier cut

The checks below ran on main `06dfdc163`. On this cut I ran again, with everything in the first table applied: the tests that name a changed file (732 of 732), Grab the Graph's browser check (83 of 83), lint, the writing standard, and two exact builds (with the switch off, Grab the Graph adds nothing to the lab patch's build). The full platform suite was not run again on `44403d0d1`, and the second table was checked for its trees and ledger only.

### One more test, asked for by audit eight

Audit eight's verdict on A and on patch 5 of Grab the Graph is TAKE, A with the owner's yes. It misspelt one of the measured bars' names and every test stayed green. `lab-equal-units/LAB-EQUAL-UNITS-bar-names-test.patch` closes that. It changes one test file and goes on straight after either form of A.

| | |
| --- | --- |
| sha256 | `53ebc31ea676f151efc67b5e7b6368af4f4964963882fee0c91ba1a2549e9881` |

The file's 4 tests pass, and each of the three names misspelt, or the setting renamed in `App.css`, turns it red. The full suites were not run again for it.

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
