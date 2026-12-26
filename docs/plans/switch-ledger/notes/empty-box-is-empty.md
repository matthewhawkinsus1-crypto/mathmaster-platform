# EMPTY-BOX-IS-EMPTY: why the boxes

Box d (always on, a real change): an answer box in a multi-part or graph question is left empty instead of repeating the example that the line above it already gives. The example was a placeholder, never the box's value, so no mark changes. An author's own placeholder is kept word for word. Proof: `tests/platform/answerPlaceholderFits.test.mjs`.

Three tools (Interval Number Line, Polynomial Workshop division, the linear board) had a sample in the box and no line above it. By owner decision Q242 it moves to a "For example …" line. A sample the tool's own grader would mark right is passed over. Proof: `tests/platform/toolBoxExample.test.mjs`.
