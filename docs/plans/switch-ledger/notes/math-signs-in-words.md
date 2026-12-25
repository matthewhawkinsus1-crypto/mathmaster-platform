# Math signs read as signs, not code (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** some places cannot draw a formula and write it as words and signs: a student's tile in the Live room, and the names a screen reader reads for an answer choice, an answer box and a point on a graph. A few signs came out as code there. A tile said "Is x\ge0 true?" or "The angle is 40^\circ".

**What changes:**
- For a teacher, the tile says "Is x≥0 true?" and "The angle is 40°". Of the 10,283 question texts in our files, 227 showed code on a tile; now one does, a word cut in half at the end.
- A table or a matrix does not fit on one line. The tile leaves it out and shows "…", as it already does for a formula that is too tall.
- For a student who uses a screen reader, a choice such as x ≥ 0 is read as a sign, not as "backslash g e".

**What does not:** formulas that are drawn, how an answer is marked, and every text that already read well. A cube root or a fraction inside a fraction is still read as code in a few names (23 of 15,137).

Held by `tests/platform/mathSignsInWords.test.mjs` and `tests/browser/teacherWorkflow/liveTileMathJourneys.mjs`.
