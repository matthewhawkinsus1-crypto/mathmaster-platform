# Switch ledger notes: DOL-QUIZ-SERVER-MARKED-ONLY

Box (a), the owner's Q235 (yes relayed by the lead, 2026-12-22), in
`src/platform/preflight/questionGenerationPreflight.js`. The rule and its sentence are in
`functions/shared/serverGrading/serverMarkedSections.mjs`, moved there from Pre-Flight so the server can read them.

A teacher who puts a question MathMaster cannot mark itself into a DOL or a Quiz is stopped in Assignment
Review, with the question named and what to use instead. In every other section it stays the note it was.
Students see no change, and no stored assignment or grade is touched. An older assignment that already
holds such a question is stopped the next time a teacher edits and saves it.
