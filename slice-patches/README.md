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
