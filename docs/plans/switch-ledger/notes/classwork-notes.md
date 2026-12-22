# Classwork notes (lane: moving explanations and guided notes)

Design: `docs/plans/2026-12-22-guided-notes-design.md`, slice 1; the owner accepted its recommendations on 22 December 2026. The switch: `CLASSWORK_NOTES` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__CLASSWORK_NOTES__` from it.

Every hunk is box **b**. Off, Pre-Flight does not offer notes, nothing about them is saved, and a student sees none whatever an assignment says (`tests/platform/classworkNotes.test.mjs`, the last test). On, they are still off for every assignment until its teacher ticks them.

- `src/platform/notes/` (new), and `ClassworkNotesSetup.jsx` (new): the cards, the opening, the teacher's setup.
- `QuestionEngine.jsx`: the cards stand before the first Classwork question, outside the engine's body, so no grade, attempt, progress or mastery code can see them; and the same cards behind the Notes button, on Classwork and Practice.
- `assignmentWorkspaceView.jsx`: works out which lines, if any, go with a question. By the section's own role and the role it runs as, so a DOL practised late has none.
- `TeacherWorkspace.jsx`, `workspaceAssignmentActions.js`, `LessonPreflightModal.jsx`: the teacher's setting, `classworkNotes: { on, cards }` on the assignment.

What a student fills in is kept with that student's drafts for the assignment (`studentWorkspaceDrafts`): no new collection and no rule change.
