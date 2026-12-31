# The teacher sees who finished the notes (lane: moving explanations and guided notes)

Design: `docs/plans/2026-12-22-guided-notes-design.md`, section 6 ("Not graded: you see who finished"). The switch: `NOTES_PROGRESS` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. The server asks `notesProgressOn`; `vite.config.js` defines `globalThis.__NOTES_PROGRESS__`. Both are true only when `CLASSWORK_NOTES` is on too. The owner said yes on 30 December to building it (Q729) and to showing the teacher Show me and saying so on the cards (Q730). Turning it on is a separate yes.

Every hunk is box **b**.

- `functions/gradingFunctions.js`: one new callable, `getClassNotesProgress`. Off, it asks a signed-out caller to sign in and refuses everyone else before it reads anything. On, it answers the class's teacher of record, and the platform's one administrator in that account's own district, and no one else.
- `functions/lib/notesProgressStore.js` (new): the reads. One query for the class's students, one read for each student's backup. A teacher may not read that backup (`firestore.rules`, unchanged): it holds all of a student's unfinished answers. Only counts leave this file.
- `functions/shared/classworkNotesProgress.mjs` (new): the counting. For each student: not started, started or finished; how many blanks are filled; how many Show me gave.
- `functions/shared/classworkNotes.mjs` (new) and `src/platform/notes/classworkNotes.js`: what a card and a saved record are, moved word for word from the browser's module so both sides count a blank one way. The browser's module hands the same names on.
- `src/components/teacher/NotesProgress.jsx` (new) and `AssignmentHub.jsx`: the panel on the assignment's details page. It asks when the teacher presses the button.
- `ClassworkNotes.jsx`: "Your teacher can see when you finish and how often you use Show me."

Nothing is written, graded or sent. No new collection, rule or index. Turning it on: the server's release first, then the website's.

**A full backup.** A student's backup holds the newest 120 entries, or 400 KB, and drops the oldest. The notes are done first, so a student who finished could have read "Not started yet". `workspaceDraftSchema.mjs` now keeps the notes' one record beside the caps, only in a build with this switch on, so no other work loses its place. A page opened before the switch may still drop it: then the answer is "Not known", never "Not started yet".
