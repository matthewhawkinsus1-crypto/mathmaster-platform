# Finish the example: a worked equation as a note card (lane: moving explanations and guided notes)

Design: `docs/plans/2026-12-22-guided-notes-design.md`, section 3, Card 2. The switch: `NOTES_EXAMPLES` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__NOTES_EXAMPLES__`, true only when `CLASSWORK_NOTES` is on too. The owner said yes on 30 December to building it (Q729). Turning it on is a separate yes.

Every hunk is box **b**.

- `functions/shared/notesExamples.mjs` (new): what is stored, `{ lines }`, how a typed answer is compared, and whether an equation is a problem on the assignment. It solves nothing, and imports nothing.
- `functions/shared/classworkNotes.mjs`: `classworkNotesSetting` keeps `examples`; `notesOf` is the one place that says which cards a lesson has, asked by the student's page and by the server's count.
- `functions/shared/classworkNotesProgress.mjs`: counts from `notesOf`, so these blanks count in "who finished".
- `src/platform/notes/makeExample.js` (new): the equation a teacher types, worked out by `stepAlgebraReplay.js`. Only Pre-Flight loads it.
- `src/components/teacher/NotesExamplesSetup.jsx` (new), `ClassworkNotesSetup.jsx`, `LessonPreflightModal.jsx`: the teacher's side.
- `src/platform/notes/ClassworkNotes.jsx`, `classworkNotes.js`: the student's card, typed into.

**What it takes today:** equations in x, whole numbers, at most one x term and one number on each side, one answer. Anything else is refused, nothing is saved, and the teacher is told which kinds it takes.

**Never a problem on the assignment:** refused in Pre-Flight, and checked again when the card is drawn and when it is counted, so an equation that becomes a problem later takes its card away. Compared as an equation: either way round, terms in any order, any letter. It reads everything a question shows, but not its hints or answers, and the numbers written in the lesson. A question that gives each student different numbers can still, rarely, give one student the same equation.

No grade, attempt or mastery. No new collection, rule, index or callable. Turning it on, with `NOTES_PROGRESS` on: the server's release first, then the website's.

Holds it: `tests/platform/notesExamples.test.mjs`; in a browser, `tests/browser/notesExamples.mjs`.
