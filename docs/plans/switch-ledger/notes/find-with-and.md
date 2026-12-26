# Find finds "TEKS & Mastery" (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** in the new teacher view, a teacher or coordinator who typed "TEKS & Mastery" in Find was told "Nothing matches that." Find looked for the "&" as if it were a word.

**What changes, for a teacher in the new teacher view:** a mark on its own is not looked for, so the page is found by that name.

**What does not:** every real word typed must still match. Today's teacher view is the same.

Held by `tests/browser/teacherWorkflow/findWithAndJourneys.mjs` and `tests/platform/findIgnoresLoneMarks.test.mjs`.
