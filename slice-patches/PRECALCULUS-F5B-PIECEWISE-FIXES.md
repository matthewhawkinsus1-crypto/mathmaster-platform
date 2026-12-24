# PRECALCULUS-F5B-PIECEWISE-FIXES: delivery note

The two things audit eight asked for on step and piecewise graphs before `NEW_COURSES` goes on. No verdict changes.

- **Base:** `c3b16ab31eee44940f52de23addaf39e4440dd1e` (the head of PRECALCULUS-F5-PIECEWISE), tree `9ff3f7d2cb4e87757d2e730c4ced5dde281e87f1`.
- **Patch:** `slice-patches/PRECALCULUS-F5B-PIECEWISE-FIXES.patch` (2 commit(s)). `git am` on the base gives the same tree.
- **Head commit:** `3c9df3e4e0f7264a7233dfb613502953500e9212`; **tree:** `2f469011e69afa42505c4805b730bf4b7b8fbe90`.
- **sha256:** `bf65128a150dd53dcef0c7e47bf18404e83251eadb3faedc428c1fb45f6bc8b3`.

1. **"Your graph has two heights at x = …" now names an x that has two.** It could name an open dot. Both pieces are now on the graph at the x named, at different heights. Checked on 4,000 random graphs by the test's own judge. One older assertion had expected an open dot; it is corrected.
2. **The keyboard keeps its place.** "Add a piece" and "Remove piece" send focus to the grid, and the whole grid can be seen there, even if its top was under the task card.

| Check | Result |
|---|---|
| Switch-off build | identical, 783 files |
| `tests/browser/pieceGraph.mjs` | passes, four ways |
| Planted faults | 5 of 5 red |
| Full platform suite | 22,332 tests: 22,330 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |
