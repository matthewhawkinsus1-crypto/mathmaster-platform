# GRADER-LOG-AFTER-A-LETTER: delivery note

A right answer is marked wrong on main today. For a key typed `xlog(x)`, `log(x)*x` and `x\log(x)` are wrong. The check that a function's value is not a product (82d797931, 23 December) takes the g of `log` for a function g. Grading only, no switch. No stored work is regraded.

**It lands with GRADER-READER-KNOWS-FUNCTIONS-TWO, or not at all.** Alone, it would mark `-ylog(x)` right for `ylog(-x)`, which main refuses today only because of this fault. That patch's own tests need this one. **Marks go from wrong to right, so it needs the owner's own yes.**

- **Base:** main `498674247c569b94e9da6727ccc016f237c7aba6`, tree `74a92766b67d2017054c57452a3e8820ce5b85d5`.
- **Patch:** `slice-patches/GRADER-LOG-AFTER-A-LETTER.patch` (2 commits). `git am` on the base gives the same tree.
- **Head commit:** `46516407da48f0c3459e55d7e631d3d6c32bb38b`; **tree:** `f76dc457bec921e440e02e32854ef63cc532bf4e`.
- **sha256:** `a7d309a4fd0ad7e8e0b4fc42b8f80c7ecd6f59281defdcc12c05755d6d0455ca`.

- **What changes:** `log` with a bracket after it, in any capitals, is a logarithm even when a letter is right before it. One line of `functions/shared/functionNotation.mjs`.
- **Who meets it:** a key with a letter right against `log(`: `xlog(x)`, `nlog(2)`, `y=xlog(2)`. No committed question has one. Lessons that teachers wrote cannot be counted from here. `x log(x)`, `2log(x)`, `xln(x)` and `x\log(x)` were never affected.
- **Tests:** thirteen right answers and six wrong ones, in the plain answer box, on the device and on the server. Red with the fix taken out, with only small letters read, and with any word ending in "og" taken for a logarithm.
- **Ledger, lint:** exit 0, exit 0. **Full suite:** run on the head of the patch above it: 22,579 tests, 22,577 pass, 0 fail, 2 skipped.

**Still wrong, before and after:** `log(x)*x` for a key typed `x\log(x)`, and `log_2(x)*x` for `xlog_2(x)`. Both are right answers. They are older than this fault and are not mended here.
