# Slice patches carried on this lane

Each patch is `git format-patch --binary` of the slice's commits against the base named; `git am` onto a clean
worktree of the base gives the tree named. The spine drops this folder when it merges the lane.

| Slice | Base | Slice commit | Tree of slice head | sha256 of patch |
|---|---|---|---|---|
| J | 9865dcece (main, with K and K2 merged; replaces the J row on K ac1b15ee3) | 10b8a53e9bb416f8a28ef8dcba55ff2092786016 | f6a6a11da4315c691c87c3385d1c20b29ec73164 | ed6166b637d76ce40cc2dfb1f44aa4de21c6d2347a238b25f92aea55ccac03bb |
| KG24 | f64ff5c9e34db08c51d4fe7741731d854cb23448 (this lane, spine a24a2bbbc merged); review only, for neither the spine nor main until the lead says | dfa6c9b82 (3 commits: c7916f397 fix, ec0cadb66 count script, dfa6c9b82 ledger records) | b7850763a9b9164b48162cc709090a0baf3af4c7 | 7cd8651a7fe7ef9627d1d4da56241319f0f4daa070626b7934eae895dca4c903 |
