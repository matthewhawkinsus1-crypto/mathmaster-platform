# "Watch it" on a note card (lane: moving explanations and guided notes)

Design: `docs/plans/2026-12-22-guided-notes-design.md`, section 3, Card 2. The switch: `NOTES_WATCH_IT` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__NOTES_WATCH_IT__`, true only when `CLASSWORK_NOTES` and `MOVING_EXPLANATIONS` are on too: it plays a moving example on a note card, so it means nothing without either.

Every hunk is box **b**. Off, the built files are the same, file for file and byte for byte (measured with the commit and time held still), and so they are with only this switch on.

- `src/platform/notes/noteExamples.js` (new): the example a card plays. It is the worked example of a question of the lesson, by `workedExampleFor`, with its guard: never an item on the assignment, never a DOL, quiz or test question's. Pre-Flight and the student's card both ask here.
- `src/platform/notes/NotesWatch.jsx` (new): the player in the card's place. Loaded by the press.
- `src/components/teacher/NotesWatchSetup.jsx` (new) and the hunks in `ClassworkNotesSetup.jsx` and `LessonPreflightModal.jsx`: the teacher picks which cards have it, from the questions whose example moves and whose numbers are the same for every student. None has it until picked. A pick whose question was since edited, moved or removed is dropped there, and the teacher is told which card.
- `ClassworkNotes.jsx`, `ClassworkNotesOpening.jsx`, `QuestionEngine.jsx`, `assignmentWorkspaceView.jsx`: the button, and the lesson's questions handed to it, nowhere hints are withheld.
- `classworkNotes.js`: `classworkNotes` on the assignment gains `watch`, one question id or '' for each card, only where one was picked. It is the teacher's setting, not student data.
- `WorkedExamplePlayer.jsx`: on a note card its last button says "Back to the note".

Watching is not graded and not kept. No collection, rule or server change.

**Does it count as help?** (The owner's yes to Q726, 30 December.) At the start of Classwork no question is open, and nothing is marked. Opened from the Notes button on a question, `QuestionEngine.jsx` sets the same `workedExampleUsed` that asking for an example sets, so the next try is a supported one.
