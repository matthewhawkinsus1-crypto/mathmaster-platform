# Item Analysis shows a dash where nobody has answered (lane: polish fixes, teacher data)

Box **a**, a visible change with no switch. It waits for the owner's own yes, by number, to merge.

**What was wrong:** on TEKS & Mastery, a question nobody had answered read 0% on the first attempt, 0% in the end and 0 attempts, as if everyone had missed it.

**What changes:** those three cells show a dash until someone answers. A question everyone missed still says 0%.

**What does not:** the exports, which keep their numbers and their Responses column, and every word.

Held by `tests/platform/teksItemAnalysisNoFalseZero.test.mjs`.
