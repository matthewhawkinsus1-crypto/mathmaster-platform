# STAAR mode: the test screen (run B)

Plan and measured spec: `docs/plans/2026-12-04-staar-mode-and-dol5-review.md` (PR #704), section 3.
Branch: `claude/staar-mode-shell-20261205`.

## What it is

A **presentation, not a test lock** (owner decision 3). A V5 assignment, or one section of it, can say
`"presentation": "staar"`. That section is then shown on a screen laid out like the STAAR online test. The
question inside is the student's ordinary question: the same grading, feedback, hints and tries as the
section always had. Without the option nothing changes.

## Turning it on

```jsonc
{
  "schemaVersion": 5,
  "assignment": { "title": "Algebra I — DOL #5 Review", "courseId": "algebra1" },
  "presentation": "staar",            // every section (optional)
  "sections": [
    { "id": "review", "role": "practice", "presentation": "staar", /* … */ "questions": [ /* … */ ] },
    { "id": "dol", "role": "dol", "presentation": "default", /* opts this one out */ "questions": [ /* … */ ] }
  ]
}
```

- Values: `"staar"` or `"default"` (any case). Anything else is refused by the compile and Pre-Flight with a
  sentence an author can act on; `assignment.presentation` (inside `"assignment"`) is refused with where it
  belongs. Absent: off.
- A section's own value wins over the file's.
- Saved with the assignment: the file's value as a top-level `presentation` field (only when set); a section's
  inside its section. `storedAssignmentToV5` round-trips it.
- `node scripts/check-teacher-import.mjs <file>` checks it like any other field.
- For the STAAR look of the calculator on **practice and classwork**, give the assignment the graphing
  calculator with the assignment-level `"toolPolicy": { "calculator": "graphing" }`. Do **not** put a per-question
  `"calculatorPolicy": "graphing"` on a quiz, exit ticket, DOL or test question: on assessment work the graphing
  calculator must not name the number of solutions, the solution point or where two lines meet (graphs, tables,
  intercepts and zoom stay), and a per-question policy is the way that guard has been bypassed before (PR #705,
  review round 2). The toolbar's Calculator opens whatever calculator the question's policy allows, and is faded
  when it allows none.

## Where the code is

| Piece | File |
|---|---|
| The option: values, how a section resolves, what is stored | `src/platform/staar/staarPresentation.js` (on the student's first load: tiny) |
| What an author is told about a wrong value | `src/platform/staar/staarPresentationRules.js`, run from `validateLessonSupportsV5` |
| Moving through the test, marks, notes, zoom, colour schemes | `src/platform/staar/staarTestModel.js` (pure) |
| The screen | `src/components/staar/StaarShell.jsx`, `StaarShell.css`, `staarIcons.jsx` |
| The workspace's values → the screen's props | `src/components/staar/StaarSection.jsx` (the lazy chunk's entry) |
| Screen ↔ question | `src/platform/staar/staarHostContext.js`; `QuestionEngine.jsx` reads it |
| The hand-off | `src/app/student/assignmentWorkspaceView.jsx`, `placeQuestionStage` |
| Algebra I reference sheet | `src/platform/assessment/staarAlgebra1ReferenceSheet.js`, registered as `staarAlgebra1` |

The workspace's question stage (`<main className="mathmaster-question-stage">` with its `QuestionEngine`) is
handed to the screen **unchanged**, as `children`. The screen tells the question it is on the STAAR screen
through `StaarHostContext`; the question then:

- draws no Scratchpad, Calculator or Reference sheet button in its work bar (the toolbar has them), keeps its
  Hint, Undo, Read and More, and tells the toolbar what its calculator and scratchpad can do (`onHostTools`);
- opens its scratchpad on graph paper (Graph/Draw);
- sends its own after-answer "Next" through the screen's Next (warning, review page).

## For run C (new answer types)

- An answer card that can be struck through carries `data-staar-option="<id>"`; the question menu's
  Strikethrough then works on it (it is faded while a question has none).
- The question body carries `data-staar-question-type="<tool type>"`; STAAR-mode styling for a new type goes in
  `StaarShell.css` under that selector (as `graphing2` and `systemsWorkspace` do).
- "Answered" is what the question's record says (`staarTestModel.js` `isAnsweredRecord`, the navigator's own
  rule): any submitted try. A type that can be partly answered is unanswered until it is submitted. The
  navigator's status alone is not enough: a question whose section closed before it was started reads "closed".

## An answer counts only once it is checked

A question's answer reaches MathMaster when the student presses that question's own **Submit** (the check; it
spends a try). Submit Test sends nothing: it finishes the section. So an answer typed or drawn and never checked
is a draft, and on the STAAR screen it is shown as such:

- The question tells the screen (`StaarHostContext` `onDraftState`, set in `QuestionEngine.jsx` `draftUnchecked`):
  `true` when the student changed the answer and it is not the one last sent, `false` once it is sent, emptied or
  the question is locked, `null` when it cannot tell (untouched since it opened). The screen keeps the list for the
  session (`staarTestModel.js` `readUnchecked` / `writeUnchecked`).
- The Items strip and the review page mark it **Not checked yet** (dashed pill, its own glyph), apart from a blank
  question's ▲ **Not answered**. Progress still counts only answers sent.
- Submit Test's warning names each one, with a **Check it** button that goes to the question and puts focus on its
  Submit. The student presses it; the screen never does (tries are limited) and grading is unchanged.

## What the screen covers, and what it must not

The ordinary screen is still drawn behind the STAAR screen, so everything beside it is made `inert`
(`src/platform/staar/staarInert.js`) — except the app's three live regions (`[data-question-announcer]`,
`[data-screen-announcement]`, `[data-classroom-announcement]`): `inert` would silence them, and the first is how a
screen-reader user hears "Practice, question 2 of 5" after Next. A new overlay that must stay usable on the STAAR
screen needs a z-index above `.staar-shell`'s 21500 while `body.mm-staar-active` is set, as the teacher's
Teacher review panel (`[data-teacher-question-review]`) has in `StaarShell.css`.

## Tests

- `tests/platform/staarPresentation.test.mjs` — the option through schema, compile, Pre-Flight, import check,
  persistence and runtime resolution.
- `tests/platform/staarReferenceSheet.test.mjs` — the sheet's sections and formulas, in order.
- `tests/platform/staarTestModel.test.mjs` — Next/Back/warning/review page, Items marks, Submit's words, marks,
  notes, settings, zoom, colour schemes.
- `tests/platform/staarShell.test.mjs` — the screen's markup and measured CSS, the hand-off, the lazy chunk,
  the work bar under the STAAR toolbar.
- `tests/platform/staarScreenReviewFixes.test.mjs` — the review of 2026-12-05: the live regions stay audible,
  "answered" follows the record, the Teacher review panel is above the screen in a preview.
- `tests/platform/staarUncheckedAnswers.test.mjs` — "Not checked yet", Submit Test's warning and Check it, and that
  nothing is submitted for the student.
- `tests/browser/teacherWorkflow/staarModeJourneys.mjs` — the real App (harness, `?questions=staar`,
  `staarLesson.js`) at 1440×900 and 390×844, light and dark. Screenshots:
  `docs/screenshots/claude/staar-mode-shell-20261205/`.

```
npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
node tests/browser/teacherWorkflow/staarModeJourneys.mjs
```
