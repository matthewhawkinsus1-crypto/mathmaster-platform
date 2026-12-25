# GRADER-LOG-AFTER-A-LETTER: the box

One hunk, in `functions/shared/functionNotation.mjs`, box **(d), a fix**, with no switch. For a key written `xlog(x)`, the check that a function's value is not a product took the g of `log` for a function g, so `log(x)*x` and `x\log(x)` were marked wrong. Marks move one way, from wrong to right. No stored work is regraded.

It lands with GRADER-READER-KNOWS-FUNCTIONS or not at all: alone, it would mark `-ylog(x)` right for `ylog(-x)`, which main refuses today only because of this fault.
