# The rules promotion, re-cut on main `ac7449653` (2026-12-21)

Every commit was rebuilt from these files with `git am --committer-date-is-author-date` on a fresh worktree of `ac7449653` (tree `616132513d75`, full history), and gave the commit and tree below.

| Patch | Applies on | Commit | Tree | sha256 |
|---|---|---|---|---|
| `DRAFTROSTER-as-applied.patch` (the readiness lane's patch, unchanged: same patch-id `c1a6032b8`; only the index abbreviations differ) | `ac7449653` | `b1ecbbdaee1af5733c42c90359b571f349faa0ec` | `d4e5e2750f41aca863a9ef76f9b3fdfa5ce45905` | `d0fb607ac367569f5d4bc4d3e614be34d08e9887c6b2279ed92cca0e7e83f77f` |
| `RULESPROMO-3-ON-DRAFTROSTER.patch` (the promotion) | `b1ecbbdae` | `e2262311dacb369ab54224d56881aca9baf4840d` | `ed34bb3b9d4652f6c172a1754d7ba5fa4e882601` | `a0357e47332327f26c859f41744ea3bf2b5b49954d1277a4a3dd38e37745f044` |
| `RULESPROMO-3-ON-DRAFTROSTER-DISTRICT-TESTS.patch` (two commits, test only) | `e2262311d` | `c218859df88a61052c07569b98f8ac43a470e21a` | `cff9e0e100faa51cc4ea20a9846617654a17c2e8` | `f8c362a8280efba5e4d91a695c395b29467a6564dc226d712de6ce457edf9a60` |
| `RULESPROMO-3.patch` (the promotion on main alone, without DRAFTROSTER) | `ac7449653` | `cfd7e13f850a4de80cbdbc39dbccd92928129d1e` | `2c7c2ebf8938b587626f7624dfd9e8345701c7ca` | `070d397ce0504c852df4be5efe8a883e4f065f0e8506eef7ef324c03321c5865` |
| `RULESPROMO-3-DISTRICT-TESTS.patch` (two commits, test only) | `cfd7e13f8` | `b7a8697bad08033bf6b59e7ef48bd8adaad7a9b7` | `98010c5bfcced4f06ad8c7dd1530505f769108cd` | `efe57d5d5f0400a5c24533a93e15f629ee135929ceaba71d791cd4806635d341` |

The landing order is DRAFTROSTER, then the promotion, then the tests: final tree `cff9e0e10`.

**The invariant, checked byte for byte on both promotion versions:** `firestore.rules` after the patch is the base's `firestore.rules.district-draft` without lines 116 to 118 (the "A DRAFT FOR REVIEW" comment), and the draft file is deleted:
`git show <base>:firestore.rules.district-draft | sed '116,118d' | cmp - firestore.rules`

**State:** cut. The gate on `cff9e0e10` is running, and its results go here when it finishes.
