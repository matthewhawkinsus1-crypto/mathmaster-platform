# LITERAL-SAME-ALGEBRA: why the boxes

Box d (always on, a real change to a mark): an answer to a "solve for w" question that is the same formula as the key, written another way, is right. Nothing marked right before is marked wrong. Device and server call the one function, `gradeLiteralResponse`. Nothing stored is read again or marked again.

It runs only when the question names the letter solved for and the key has a letter in it. A key that is a number is marked as before; every literal question committed in this repository is one of those.

`solveLiteral` must stay off in the authoring cards until this is on main: without it a right formula is marked wrong for the way it is written. No lesson committed here uses the action. Whether a teacher has published one is not known from the repository; the owner's read-only count is `scripts/report-literal-questions-without-a-key.mjs`.

Proof: `tests/platform/literalSameAlgebra.test.mjs`.

One existing assertion changed: `tests/platform/responseInspectorReasons.test.mjs` had `2(x+1)` refused for the key `2x+2` on a question solved for h. That answer is now right. The teacher's "right in another form" reason is still held there, on a question that names no letter.
