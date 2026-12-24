# The Path Simulator's Question bench opens lessons

Patch: `QUESTION-BENCH-LESSONS.patch`, sha256 `d2342c3c29f4fa7e0a5c509ab7c7de688fa842a528f746dbe6e9773f290e8f8f`.
Base: the landing tree with row 405, `312020a39693`. Result tree: `1787e866c663`. It does not apply to today's main: it waits for the landing order.
It needs the owner's own yes. It also goes on top of row 480 (tree `3ed5a8686979`).

## What a teacher sees

- **Before:** Path Simulator, Question bench: "No classroom assignment exists yet", in a school full of lessons. It read an assignment's flat question list; a lesson keeps its questions in its sections.
- **After:** the bench lists the lessons, and the questions of the one chosen. The exam skill search on the same screen can be reached again.
- **A second fault, found on the way:** an answer typed on the bench was never counted for the simulated student, though the screen says it is. It now is. The "Force" buttons always were.

## What it never opens

A Test Cycle; an assignment marked secure; a question in a Test, Retest or Corrections section of another assignment, or one that names such a role for itself; a question the teacher took out.

## What was kept on purpose

**Student experience is unchanged.** It takes the bench's assignment too, so the plain fix made it open on "Nothing assigned yet" in place of My Math Path. It still reads flat assignments only; its words on screen were compared before and after and are the same. Weekly Path's are too.

## Checks

| Check | Result |
|---|---|
| The two new checks on the unchanged code | both fail |
| `questionBenchAssignments.test.mjs` | 4 pass; each of the five guards taken out fails it |
| `questionBenchJourneys.mjs` (new, in CI): laptop and phone, light and dark | 56 pass; with the typed-answer fix taken out, 4 fail |
| Accessibility, the simulator's three screens, both sizes | 0 findings |
| Teacher landmarks | pass |
| Related tests | 174 pass, 0 fail |
| Ledger, lint | exit 0, exit 0 |
| First load, downloaded bytes: sign-in, student Home, teacher Home | -3, -2, -2; as written, 0 on all three |
| Full platform suite | not run yet |

The questions are read with the app's own reader, `getStoredAssignmentQuestions`.

## Not checked

A real server; a screen reader; the CI job on GitHub. A teacher who has only Test Cycles still reads "No classroom assignment exists yet": those words are as they were.

Pictures: `QUESTION-BENCH-shots/`.
