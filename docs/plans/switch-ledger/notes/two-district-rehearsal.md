# The two-district rehearsal lane's notes on its boxes

## The demo school: the balance board's work history (5 hunks, each (c))

`src/StepByStepAlgebraCore.jsx` (4) and the new `src/platform/algebra/committedWorkSteps.js` (1).

The board's description of a committed step ("Subtracted 7 from both sides", words around classroom-notation math) and the entry it keeps in its draft history move unchanged out of the component into `committedWorkSteps.js`, which the board imports. Nothing the board does or saves changes: the same words, the same entry, the same 80-entry cap, the same skip of a step with no complete equation after it. The move lets the demo school's seed (`tests/browser/teacherWorkflow/demoSchoolSeed.js`, `&demo=1` only) write its students' histories through the board's own functions, so the Response Inspector shows exactly what the board would have saved.

No behaviour change, pinned by: `tests/platform/committedWorkSteps.test.mjs` (the wording for each operation, the entry, the cap, the skip, and what the inspector reads back; each broken on purpose and red), the 73 test files that exercise the board (unchanged, passing), and `tests/browser/teacherWorkflow/demoSchoolJourneys.mjs` (a student's solve on the board, then the teacher's view of its steps).
