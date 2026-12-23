# The STAAR walk waits for its question

`STAAR-WALK-WAITS-FOR-ITS-QUESTION.patch`: sha256 `0fae14defaa98dd5a4c8204172f26d7e22b3b5c6245ae00d6cc720482a4c39e8`, on main `c9734b4b6`; with it, tree `ffd3ca4583bf54522fdc4581c4e9da3666c50af7`. One test file, two lines. No product code, so no switch-ledger row.

**The fault, on main:** `staarModeJourneys.mjs` now and then reports "question 4 draws a plane". The walk took question 3's plane, still on screen, for question 4's, then looked again 0.7 s later while question 4 was opening. The plane was there when the test looked again, 9 times of 9.

**The fix:** the walk waits until the question's number is on screen, then looks for its plane. Nothing it checks is dropped.

**Checked,** five walks side by side on four cores: main, 9 failures; with the patch, none, 279 checks in each walk.
