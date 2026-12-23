# 3×3 Systems lesson: the test checks every worked line

**What reaches students:** nothing. Only a test file changes.

- **Patch:** `slice-patches/SYSTEMS-3X3-LESSON-TEST.patch`, on top of `LESSON-FILES-NO-DISTRICT-NAME`. It needs only `SYSTEMS-3X3-LESSON`.
- **Why:** audits ten and eight planted wrong lines in the worked examples and the test stayed green. It checked three lines of one example.
- **Now:** every equation printed in both examples is worked out at the solution. Each combined line is checked against the two equations it comes from, and the final point is checked. The terms quoted in the hints of `pr-2`, `pr-3`, `pr-5` and `pr-6` are checked against their equations.
- **Proof:** seven wrong lines planted one at a time, and each turned the test red. Three are audit eight's: `so $z = 9$`, `so $y = 6$` and `$4x = 32$`. One is a wrong term in the `pr-3` hint.
- **Checks run:** the file's 12 tests pass, lint is clean and the ledger exits 0. A full run with it, on the tree of content patches 3 to 5, is clean: 22,292 tests, 22,290 pass, 0 fail, 2 skipped as on `main`.
