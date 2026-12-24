# PRECALCULUS-F4B-GRID-ON-A-PHONE: delivery note

What audits eight and ten raised on PRECALCULUS-F4-WAVES, in one patch on top of it. Behind `NEW_COURSES`, which ships **off**.

- **Base:** `8e3a5c541682f4219ffa534dd4cbc9c081865646` (the head of PRECALCULUS-F4), tree `cb3c5e562299fac2f527bc3fa6dc0fee1460b834`.
- **Patch:** `slice-patches/PRECALCULUS-F4B-GRID-ON-A-PHONE.patch` (6 commits). `git am` on the base gives the same tree.
- **Head commit:** `ae648a4d2eac797451c57aa021521616e4e48b83`; **tree:** `47a6247cc8091e860c2619026fb43abc20670be2`.
- **sha256:** `2393a480533ee802bc3884a91575b76b8d5c1179d9a5cc4b8bd96e9b9036a9e8`.

| Raised | What it was | Now |
|---|---|---|
| The numbers on a wave's and a piecewise graph's grid | they shrank with the picture on a phone | 12 px or more at every width, and on a crowded axis fewer of them are printed |
| Three lines no test held | "Not on a DOL, a quiz or a test yet" in both tools, and the two tools' rows in the switch test | each has a test |

**The printed sheet is as it was.** The size is worked out by the screen's own file (`useGridText.js`), which printing does not load.

**Not changed.** The numbers do not grow with the "larger text" setting. That is the platform's rule for its other graphs too (`planeTextScale.js`).

| Check | Result |
|---|---|
| Off build | every file byte for byte the base's |
| Full platform suite | 22353 tests: 22351 pass, 0 fail, 2 skipped, on tree `94e07d079bbe`, one commit before the head |
| Switch ledger, lint | exit 0, exit 0 |
| Planted faults | 19 of 19 red |
| Browser (`tests/browser/waveGraph.mjs`, `pieceGraph.mjs`) | pass at five sizes each, 320x640 the smallest, with a check of the numbers' size |

**One list got shorter.** `pxFontSizeRatchet.test.mjs` held an exception for each graph's fixed 14 px numbers. The fixed sizes are gone, so the test asked for the two exceptions to be removed, and they are. The first full run failed on this; the numbers above are from a new full run on the head.

**Added after audit ten's take, tests only.** Nothing held the line that reads a press in the wider drawing. Both browser drivers now have a question with thousands beside its grid, pressed at the left and a little above a low point. Four faults (across and down, in each tool) are red at 320x640. The full suite was run on the commit before; the tools' own platform tests and both drivers were run again on the head.
