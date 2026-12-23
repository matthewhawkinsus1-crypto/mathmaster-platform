# PRECALCULUS-F5-PIECEWISE: delivery note

Step and piecewise graphs (P.2F), behind `NEW_COURSES`, off as shipped. It stands on PRECALCULUS-F3B-KEY-CHECK and needs nothing from PRECALCULUS-F4-WAVES, which is not delivered.

- **Base:** `fa77132fac405d747a5b2ff8f241989a78ed97b3`, tree `43b0f51a0b76de2189708e6173075e875cf5a99a`.
- **Patch:** `slice-patches/PRECALCULUS-F5-PIECEWISE.patch` (3 commits). `git am` on the base gives the same tree.
- **Head commit:** `c3b16ab31eee44940f52de23addaf39e4440dd1e`; **tree:** `9ff3f7d2cb4e87757d2e730c4ced5dde281e87f1`.
- **sha256:** `be5370a07b515e8dd4790abcb1d8d325d31f98a5d36e4aabc1c5532c64f39e91`.

## What it is

Tool `pieceGraph`, mode `drawPieces`, action `drawPieces`. The student places the two ends of each piece, up to six, and makes each end a filled dot, an open dot or an arrow. Straight pieces only; no curves.

- **Marking.** Both graphs are brought to one form with exact fractions and compared as sets of points. A piece drawn in halves is one piece, and an open dot covered by another piece's filled dot counts as filled. Three parts: the lines, where each piece starts and stops, the dots.
- **What travels.** The server sends the prompt, the mode and the grid; never the pieces or how many there are.
- **Paper.** A student's copy has the empty grid. The key draws the pieces and writes the rule.
- **For a teacher:** `docs/plans/new-courses/teacher-import/Step_and_Piecewise_Graphs.json`, ten questions.

## Checks

| Check | Result |
|---|---|
| Switch-off build | identical, file by file, to the build of `COURSES-FIRST-LOAD`, the first patch of this stack: 783 files |
| First load, switch off | unchanged |
| First load, switch on | student home 695.6 KB, teacher home 811.7 KB: over the limits on this base, as every patch since the Unit Circle is, until it stands on a main with #937. This tool adds about 0.4 KB to student home |
| Marker against an independent judge | 12,000 drawn graphs, the same verdict on every one |
| Browser: `tests/browser/pieceGraph.mjs` | passes at 1366x768 and 390x844, as a lesson and as My Math Path sends it |
| Browser: `tests/browser/newCourseWorksheet.mjs` | passes: each printed key is compared with its question |
| Planted faults | 22 of 22 red, after two that were green at first showed gaps in the checks, since closed |
| Full platform suite | 22,332 tests, 22,330 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |

Not checked: a real phone, Safari, a real screen reader.

## Words the owner has not seen

The tool's name, its task line, steps, hints and feedback, and on paper "Draw every piece. Use a filled dot, an open dot or an arrow at each end."
