# Slice patches (main-alone sets), for the lead to apply

Each patch is `git format-patch --binary` of one slice against `main` at `644199b57`. Apply it with `git am` on a checkout of that commit, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine; remove it once the slices are open.

`main` has since moved to `7309f4dc9` (C as #781, B as #782). B changed only the rules, the draft, two rules test files, the isolation tables, the draft manifest and the permissions table. F, G and E touch none of those, so they keep the base `644199b57`, and their patches apply on C's branch (`f6088189d`) as they are.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| C | `644199b57` | `9283ab63696a69ed5a3700fe39aef1e217fd64af` | `33462f8360e0c3a10f5ac24575be3931c3b24d99` | `f935dfa4ff747535918869f9f0c36abbb3e1daa70e44aec58a03d2b4403a6a18` | C only (1 commit) |
| F | `644199b57` | `68c6edb52d3d2ed2a667552f7cdf3cb53cc728ac` | `75bb9e8fd509726eb38c1fa05408eb8883361f19` | `9503578184dad2536d4afa68cf92e08927d40d157ec6eda246a58a837c61aa14` | C's commit (9283ab636), then F's: 2 commits |
