# The solver chain on main `498674247c56` (24 December 2026): THE CHAIN TO USE

Main took #964, #925 and #926 since `5083a3cd6aac`. Ten of the thirteen, the alternative records and both letter files are the same files. **Three no longer applied and are cut again:**

| Cut | sha256 | What stood in the way | What changed in ours |
|---|---|---|---|
| 4, the teacher's setting | `145b720223d9e4966d07f6bd3299770c6a7b80016a3dbf1d4ee2cd05241ab9fb` | #926 added an import beside ours in `LessonPreflightModal.jsx` | nothing: every added and removed line is the same |
| 5C, the button | `1917594013c6512d7b6b0eca015997d300ea68a799b8a0a855a429e9a7ddbb96` | #925 added rows to the ledger record of `QuestionEngine.jsx` | one record row is written a few places lower, in key order; no line of code |
| 5D, the student's lesson | `88fc633ec70884b5dd3b6ccae1325689c1ffa5c7d3bf58096252e153256c6ac6` | #925 added rows to the ledger record of `assignmentWorkspaceView.jsx` | nothing: every added and removed line is the same |

With audit three; not yet read. Each cut's ledger exits 0 on its parent; the whole stack exits 0 with the alternative records, with and without the letter pair.

Trees and full hashes: `ROWS.txt`. Last trees: thirteen `6fded1aa4b9f`; with the alternative records `69c29d6e8108`. Letter pair (files in `../letter-alone/`): on main `c2b9f034c277`, `730f290e9853`; on the thirteen `4bd6d719351a`, `a61bf104774d`; all with the alternative records `e3cc9a84bdbb`.

Order and landing forms: `../restack-c9734b4b/README.md`. The setting once students have work: `../restack-0d0883f2/README.md`. Existing checks the cuts edit: `../restack-2e9ff54b/EDITED-CHECKS.md`.

## What runs on this main (the lead's rule, 00:55 UTC: only what had not started, once)

Near tests, CI's tool-test job, first load, our own check, all 38 emulator suites and the platform suite, for the thirteen and for the letter pair. Browser jobs:

- **The thirteen, 5 jobs:** those that open Pre-Flight, and the new files that draw Pre-Flight, the lesson-making screens or a question's calculator: `teacher-case-review`, `question-editor`, `honors-ccmr`, `pass3-student-journeys`, `teacher-new-view`. Their whole list of 76 runs on `5083a3cd6aac`.
- **The letter pair, 38 of 75 jobs:** those whose drivers, read, draw a step-algebra board, and the keypad's.

**The risk, in one line:** the thirteen's other jobs are seen on `5083a3cd6aac` only, and the letter pair's other 37 jobs are not run here at all; CI on the pull request is the last word for both. Neither main's own CI on `498674247c56` nor these runs had finished at the push.
