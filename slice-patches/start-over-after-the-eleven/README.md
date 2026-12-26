# Start over asks in our dialog, cut on top of the eleven

`START-OVER-AFTER-THE-ELEVEN.patch` `c4666131b80c`. Base tree `23bc202a86d2` (`a03ea60b50c3` + the question screen lane's `ffce9dddcbb5`), end tree `f17d706a465c`, ledger 0.

**What was joined:** the ledger record of `StepByStepAlgebraCore.jsx` only: both sides' rows, in key order. In the source the eleven's focus line (108) and this patch's import (110) are neighbours; both stay. No added or removed line differs from `0affa8e6c125`, which stays the cut for a base WITHOUT the eleven.

Near tests 1,080 of 1,080. No browser run, by the lead's word. OWNER-GATED (X1).
