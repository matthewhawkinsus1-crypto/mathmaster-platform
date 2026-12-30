# The board after a move it refuses

Box **d**, a fix: one hunk of `src/StepByStepAlgebraCore.jsx`.

**What was wrong:** when Step Algebra refused a move the student had placed on both sides (dividing both sides by zero is one), it said why, but left the operation drawn on both sides, each with its "placed" mark, and the line under the box read "Placed on left · null side still needed".

**The fix:** a refused move was never made, so its placements are taken back off the sides. The student still reads why; the operation is still in hand with its value in the box, to change or to cancel; the line under the box says to place it.

**What a student sees that is new:** only the board after a refusal, as above. A move that is not refused is untouched.

**Why no switch:** the old board showed a state that was not so ("null side").

Held in a browser by the `refused` journey of `tests/browser/stepAlgebraFirstOperand.mjs` (red on the old board, on a Chromebook and a phone).
