# PRECALCULUS-F4B-GRID-ON-A-PHONE: delivery note

What audits eight and ten raised on PRECALCULUS-F4-WAVES, in one patch on top of it. Behind `NEW_COURSES`, which ships **off**.

- **Base:** `8e3a5c541682f4219ffa534dd4cbc9c081865646` (the head of PRECALCULUS-F4), tree `cb3c5e562299fac2f527bc3fa6dc0fee1460b834`.
- **Patch:** `slice-patches/PRECALCULUS-F4B-GRID-ON-A-PHONE.patch` (5 commits). `git am` on the base gives the same tree.
- **Head commit:** `07ca2155499ca8c4292c15593fe75023b4790e9f`; **tree:** `94e07d079bbeb3ac852861fcb75ab7005bcce227`.
- **sha256:** `b8c6e0b7818a868c6ed62e5f7d7f617b800fcc82a71a5675093e36d52ba5bc14`.

| Raised | What it was | Now |
|---|---|---|
| The numbers on a wave's and a piecewise graph's grid | they shrank with the picture on a phone | 12 px or more at every width, and on a crowded axis fewer of them are printed |
| Three lines no test held | "Not on a DOL, a quiz or a test yet" in both tools, and the two tools' rows in the switch test | each has a test |

**The printed sheet is as it was.** The size is worked out by the screen's own file (`useGridText.js`), which printing does not load.

**Not changed.** The numbers do not grow with the "larger text" setting. That is the platform's rule for its other graphs too (`planeTextScale.js`).

| Check | Result |
|---|---|
| Off build | every file byte for byte the base's |
| Full platform suite | 22353 tests: 22351 pass, 0 fail, 2 skipped, at the head commit above |
| Switch ledger, lint | exit 0, exit 0 |
| Planted faults | 15 of 15 red |
| Browser (`tests/browser/waveGraph.mjs`, `pieceGraph.mjs`) | pass at five sizes each, 320x640 the smallest, with a check of the numbers' size |

**One list got shorter.** `pxFontSizeRatchet.test.mjs` held an exception for each graph's fixed 14 px numbers. The fixed sizes are gone, so the test asked for the two exceptions to be removed, and they are. The first full run failed on this; the numbers above are from a new full run on the head.
