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

The measuring scripts are not kept here, because this repository is public.

## Checks

- The 134 files in `tests/platform` that read documents: 1,458 tests, 1,458 pass. Run with both pages and this one in place.
- The full platform suite was not run: only documents change.

## Files this lane would need the integrator's go-ahead for

None now. If the owner says yes, the list by slice is in page 1, section 4. Slice 1 first: `functions/gradingFunctions.js`, `src/services/submissionIngestionService.js`, `src/app/student/gradingControls.js`, `src/app/student/assignmentWorkspaceView.jsx`, `src/QuestionEngine.jsx`, `vite.config.js`.

## Verdicts and rulings

- **2026-12-22, lanes lead, standing instruction from the owner:** note anything that lacks commercial polish under `## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Exit Ticket, a choice question, after a wrong answer. Signed in as a student, question opened by its link, 1366 by 768 | All three options get a red outline, not only the one chosen, so it is unclear what was wrong. Picture: `answer-keys-design/dol-choice-wrong.png` | yes | student | not known | One made-up lesson, "Pick one." with three options |
| The same screen, and a Quiz question after Submit | The "Exit ticket (DOL) is open, start now" notice covers part of the result, even when the student is already in the Exit Ticket. Pictures: `dol-choice-wrong.png`, `quiz-right.png` | yes | student | not known | The same made-up lesson and a made-up quiz |
