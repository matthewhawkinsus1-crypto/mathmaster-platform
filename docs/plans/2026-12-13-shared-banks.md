# No client writes the shared question banks

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-13. **Lane:** rules matrix.
**Found by:** the pilot lane. **Asked for by:** the lead.
**Changes:** `firestore.rules`, the rules in force today, and the draft the same way.

## For the owner

**The problem.** Any signed-in teacher could write two collections directly from a browser:
- `pathQuestionBank` is the platform's shared question bank. The server reads it for every district's My Math Path questions and Live Challenge rounds. So any teacher could rewrite a question or its answer, or delete it, for every student on the platform.
- `examQuestionBank` holds exam answer keys. Any teacher could read or rewrite them.

**The fix.**
- **`pathQuestionBank`:** a teacher (and an administrator, and the root administrator) still reads it. No client creates, changes or deletes it. The bank changes only through its releases and the root administrator's callables, which run on the server and are not bound by these rules.
- **`examQuestionBank`:** no client reads or writes it, the root administrator included. Nothing in the app reads or writes it.

**Nothing changes for anyone using the app:**
- No browser code writes either collection.
- The only browser read is the path simulator's: a teacher reads the whole shared bank (`src/platform/path/pathBankSimulationService.js`). It is still allowed, and a test makes that read.
- The preproduction reset screen only names both collections; the server's reset keeps them.

**One look for you in production (Firebase console, Firestore):**
- Open the collection `examQuestionBank` and count its documents.
- If there are any, note the newest by its timestamp field and whether it has `examTypes` and `responseFields` (an answer key).
- Nothing in the app has read or written it, so anything there was written straight from a browser under the old rule. With the fix it stays as it is; the server can still read it, and nobody else can.

## What it is

- **Rules (both files):**
  - `pathQuestionBank`: `allow read: if teacher()` (in the draft, `teacher() && noDistrictKey()`), and `allow create, update, delete: if false`.
  - `examQuestionBank`: `allow read, write: if false`.
- **Checked by hand that nothing writes them from a browser:** every reference in `src/`, `public/`, `scripts/`, `functions/` and `functions-path-admin/`:
  - `src/` reads `pathQuestionBank` once (the simulator) and names both collections on the reset screen. It writes neither.
  - `scripts/` and `functions/` write `pathQuestionBank` with the Admin SDK (releases, seeding, withdrawing a question, a profiling script). The rules do not apply to those writes.
  - Nothing reads or writes `examQuestionBank` except the server's reset list, which keeps it.
- **Test:** `tests/rules/sharedBankRules.test.mjs`, in the emulator:
  - Every operation on both banks by a student, a teacher, a district administrator and the root administrator, against today's rules and against the draft with its switch off and on. The result is the same in all three: teachers and both administrators read the shared bank; nobody writes it; nobody reads or writes the exam bank.
  - The simulator's whole-bank read as a teacher, allowed; a browser batch writing the bank, refused.
  - Both isolation tables say the same of both banks in every column.
  - `src/` names either bank only in the simulator's read and on the reset screen, and the simulator writes nothing. A new reader or writer turns it red.
- **Mutation checks**, each turned red, then restored:
  - the shared bank's writes reopened to teachers in today's rules;
  - a teacher's read of the exam bank reopened;
  - the shared bank's writes reopened in the draft;
  - a write to the shared bank added to `src/`.
- **Tables:** all moved cells are on the two banks, allowed to refused.
  - Today's table, 64 cells:
    - `pathQuestionBank` create, update and delete by a teacher, a district administrator and the root administrator, in every column;
    - `examQuestionBank` get, list, create, update and delete by the same people, in every column.
  - The enforced table, 39 cells:
    - `pathQuestionBank` create, update and delete, in every column;
    - `examQuestionBank` in district A's column only (district B's cells were already refused there).
  - The rows are pinned in full by `sharedBankRules.test.mjs`.
- **Tests that changed with it:**
  - `tests/firestore-rules.test.mjs`: "teacher reads secure exam question bank" is now refused, by intent. Added checks that a teacher cannot rewrite, add or delete a shared question, that the root administrator cannot write the bank from a browser, and that a teacher cannot write, nor the root administrator read, the exam bank.
  - `tests/rules/districtKeyOnEveryWrite.test.mjs` checked that its probe tries writing the shared bank, and counted at least 30 writable places. Now no client may write the shared bank, so there is nothing to try. It now checks instead that every place the enforced table lets district A create into or update is tried, and that the table refuses every write on the shared bank.
  - `tests/platform/districtRulesDraft.manifest.json` was regenerated.

## `modelingLabDefinitions`: not changed here (a proposal for the lead)

*2026-12-14:* built with decision 74's fix, except the no-read half. A teacher still reads definitions, because a copy carries the source's definition over (`docs/plans/2026-12-13-modeling-lab-evaluation-lost.md`, "Built"). Duplicate now writes its copy's labs.

Today any teacher can read, rewrite or delete any lab definition: `allow read, create, update, delete: if teacher() && browserDistrictKeyAllowed()`.

**There is no "assignment's teacher" to tie a lab to.**
- The only browser writer is the publish (`src/app/teacher/workspaceAssignmentActions.js:601`). It sets each lab in the same batch as the new assignment, under a fresh id (`<lab>-<course>-<level>-<first 8 of the assignment id>`).
- But an assignment records no teacher: the publish payload has no `teacherEmail` or owner field.
- Every teacher lists every assignment, and today's rules let any teacher update any assignment.

**What a rule can tie instead: a lab is created only together with its assignment.** Checked in the emulator, in a scratch test that is not committed:

```
allow create: if teacher()
  && request.resource.data.labId == labId
  && request.resource.data.assignmentId is string
  && !exists(/databases/$(database)/documents/assignments/$(request.resource.data.assignmentId))
  && existsAfter(/databases/$(database)/documents/assignments/$(request.resource.data.assignmentId))
  && browserDistrictKeyAllowed();
allow read, update, delete: if false;
```

- **Passes:** the publish batch (the assignment and its labs in one commit).
- **Refuses:**
  - rewriting or deleting any lab;
  - reading any lab from a browser (no browser code reads one; the server reads them with the Admin SDK);
  - creating a lab for an assignment that already exists, anyone's;
  - creating a lab with no assignment in the same commit.
- **Would change:** `tests/firestore-rules.test.mjs` "teacher reads private modeling-lab definition", by intent.
- **Found on the way:** Duplicate assignment copies the questions, whose lab ids point at the source's labs, but writes no lab. The server then refuses the copy's modeling lab ("The modeling lab is not attached to this assignment", `functions/mathPathFunctions.js`). That bug is on main and not changed here.
