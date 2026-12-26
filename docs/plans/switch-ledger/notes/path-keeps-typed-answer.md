# Lane review of a student's Chromebook day (finding 3, PATH-KEEPS-TYPED-ANSWER): why each box

Every box is d (a fix to live behaviour, not behind a switch; whether it opens is the integrator's decision).

An ordinary My Math Path question (answer boxes, choices) kept what was typed only in the page, so a refresh or "Back to My
Math Path" emptied it under the line "Your work so far is saved. You can pick this session up again." A Path question
with a tool already kept its work on the device. The ordinary one now does the same: `src/platform/path/pathAnswerDraft.js`
(new), read and written by `PathSessionPlayer.jsx`, asked for by the student's own container. Kept until the question
closes; a miss with tries left keeps it, as the box on the screen does.

Whose it is: the key is the question instance's id, a random id made by the server each time it gives one student one
question. Another student on the same Chromebook has other ids. Demo Experience, whose ids are the same every time, does
not ask for it and keeps nothing.

No grading code, no server code, nothing sent: the kept copy only fills the boxes. Nothing in the first load.

Proof: `tests/platform/pathAnswerDraft.test.mjs` (nine mutations, each red). Driven on the emulators
with the real app, rules and functions, two students taking turns on one browser: seven checks of seven, two of the first
two red on main (chromebook-day review, `rig/journeys/pathKeeps.mjs`).

## Joined to "a wrong choice does not carry a tick" (`path-marked-choice.md`)

That change marks a choice by comparing it with what was on the page when the answer was checked. It knew only what had
been chosen since the page opened. A choice this change brought back after a refresh, checked untouched and wrong, kept
its ✓ beside "Not yet. Try again.": seen in the browser at three widths, light and dark, with both changes and no join.
The one line that remembers what was checked now takes the kept copy too. The grade was correct all along.

Held by the last case of `tests/browser/teacherWorkflow/pathMarkedChoiceJourneys.mjs` (red without the join) and a line in
`tests/platform/pathAnswerDraft.test.mjs`. The page that test drives asks for kept answers only with `?keep=1`; its other
cases are as they were.

## The edit to an existing test

`tests/platform/pathStudentWorkspace.test.mjs`, "student work is kept per question instance, so a second attempt is not a
blank box". The same behaviour is asserted: a new value joins what the question already holds, and other questions' work is
left alone.

Old:

    assert.ok(player.includes('[instanceId]: { ...(current[instanceId] || {}), [fieldId]: value }'),
      'a new value merges into that question\'s existing work');

New:

    assert.ok(player.includes('const next = { ...(current[instanceId] || keptAnswers), [fieldId]: value };')
      && player.includes('return { ...current, [instanceId]: next };'),
      'a new value merges into that question\'s existing work');

Why the old could not stand: it is the text of one source line, in which "existing work" was `current[instanceId] || {}`.
After a reload the existing work is the copy this device kept, so that `{}` had to become `keptAnswers`; with `{}` left
there, the first key typed after a reload would drop every other box. The merged value is also saved, so it has a name. The
new assertion is as strict (it pins both the merge and the write-back by their text) and is no wider.

Broken on purpose, one at a time, each run giving 15 passed, 1 failed:

- `const next = { [fieldId]: value };` (the merge gone): not ok 8 - student work is kept per question instance, so a second
  attempt is not a blank box; error: "a new value merges into that question's existing work"
- `return { [instanceId]: next };` (other questions' work dropped): the same test, the same error.

## How long an unfinished question's copy stays

The other drafts' limit is 45 days, checked when a draft is read again. A Path question's id is never read again once its
session is left, so its copy would have stayed until the browser's data was cleared. The first save for each question now
drops the other `path-…:answers` copies older than that limit. Fresh ones, tool drafts and every other draft are untouched,
and full or blocked storage breaks nothing. A student who never opens another Path question on that device leaves the last
copy there: nothing runs to drop it. The old copies are looked at through the checked read,
as every draft in `src` must be (`tests/platform/moduleDraftDamagedRestore.test.mjs`).

Broken on purpose, each red: no dropping, any old draft dropped, fresh copies dropped too, blocked storage not caught.
