# Lane: answer keys design

Branch `claude/lane-answer-keys-design`, on `main` `3c11bfce`. Two design pages for the owner. No product file, rule, function or test is changed.

## Done (2026-12-22)

1. `docs/plans/2026-12-22-answer-keys-off-the-browser-design.md`
2. `docs/plans/2026-12-22-question-banks-in-a-public-repository-options.md`

**Three findings that change earlier pages:**

- **An Exit Ticket shows right or wrong at once**, online and offline (`src/app/student/assignmentWorkspaceView.jsx:185`; seen on screen, 1366 by 768). The October plan and the review both say students would notice nothing. That holds for the Quiz only.
- **The October method breaks 54 of the 90 Exit Ticket questions with different numbers per student.** Building each student's version on the server and then removing the key breaks none: 126 of 136 open the same, 10 differ.
- **Making the repository private has a monthly bill:** about 94,000 check minutes last week, sampled from 25 of 200 runs.

## What ran

- The built app, `firestore.rules` and the functions on emulators (project `demo-chromebook-day`), with the Chromebook lane's rig and a made-up school.
- 136 Exit Ticket questions drawn whole, whole again as a control, and sealed; then opened with every part and filled in.
- Counts over the 57 lesson files, the Path banks and the 2 secure banks.
- **Not run:** any test suite except the ones named under "Checks" below, a real Chromebook, the new student view, production.

The drivers are in `docs/handoffs/lanes/answer-keys-design/` as `.txt`, so nothing runs them by accident. `keys*.mjs` go in the Chromebook rig's folder (branch `claude/lane-review-student-chromebook-day`): run `keys.mjs` to seed, then one of the others. `sealcheck.mjs` and `fillcheck.mjs` go at the repository root, with the `.diff.txt` applied and a dev server on port 5213.

## Checks

- The 134 files in `tests/platform` that read documents: 1,458 tests, 1,458 pass. Run with both pages and this one in place.
- The full platform suite was not run: only documents change.

## Files this lane would need the integrator's go-ahead for

None now. If the owner says yes, the list by slice is in page 1, section 4. Slice 1 first: `functions/gradingFunctions.js`, `src/services/submissionIngestionService.js`, `src/app/student/gradingControls.js`, `src/app/student/assignmentWorkspaceView.jsx`, `src/QuestionEngine.jsx`, `vite.config.js`.

## Verdicts and rulings

None received yet.

## Questions for the owner

Page 1, section 6 (five) and page 2, section 5 (four). Each has a recommendation, and the recommended answer to every one is yes.

## Polish notes (raised only)

- **After Log Out, the lesson with its answers stays on the device**, readable by the next person at a shared Chromebook. Page 1 fixes it for Exit Tickets and Quizzes only.
- On an incorrect choice question, all three options get a red outline, not only the one chosen (`answer-keys-design/dol-choice-wrong.png`).
- The "Exit ticket is open" notice covers part of the question's result on a 1366 by 768 screen (same picture).
- A student's own grade record says whether a Quiz answer was right before the teacher releases it. The screen hides it; the record in the browser does not.
