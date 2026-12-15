# Slice patches (temporary)

Each file here is `git format-patch --binary` output, one file per slice, against
the base named below. Apply with `git am <letter>.patch` on that base, then check
that `git rev-parse HEAD^{tree}` equals the tree below. Main is 644199b57; slice C
is pull request #781 (branch claude/pr-c-ledger-records, f6088189d, on main
644199b57). This folder is removed once the pull requests are open.

| Slice | Base | Slice commit | Tree of slice head | sha256 of patch |
|---|---|---|---|---|
| H | f6088189de8779b94b1f364d8af291b66ba7803a (C on main) | 120c8038f7ba119870742385ba9f65cc16dfcccd | 24a3807f687fd5b28c04792de39f668660269a2b | b6f3ffd5544e42105ecded1ac4747315a08772053794e92d6f128d87795c5beb |
| H2 | 1cb24b0c3017303147b155bb825a81924d719ff8 (H as pushed, PR #783) | 9f6d25aa30625025750d6621bada623d72e37fbc (2 commits: b40c6b79e, 9f6d25aa3) | ea3dcaa39f7efa70ca11018d13dd6bec179ec116 | a52c0951cdc785b2dc13394dee2e5b00f49e7d1387697b9756af8a28429e2a62 |
| K | 589f09e14582e63695f3a8747225f7c9fb7fa009 (H with H2, #783; main 7309f4dc9 + C) | f1501cc660da976e109fedd4f213c55668dff4d6 | cd18c3943991cbf9340794504228d959d8caf922 | 145b65ae1d39ba19b8fc4da8664f2de5a78dd411e23a4af1cf6d93502626d7dd |
| J | f1501cc660da976e109fedd4f213c55668dff4d6 (K, above) | 49723cf3d254f2bc304bcd5dbb884da13d905896 | ddaccc75f57fb8308cb6069d09df0e54d0642e41 | 36269f4eef6a7548831011beb9fc1a170ba7e7eb1c04e2e7051fc3e63befae44 |
| H3 | 589f09e14582e63695f3a8747225f7c9fb7fa009 (H with H2, #783) | c5063ff97ba93ee8e368ba4ac28fa4982defb2f4 | 704223cc7804d52ae2081dc9fd5d37ed58ff9ce3 | 770edfcef2f647681e7f1d325c0c99b58016f653a4605a7d959aa6e5969deff0 |
