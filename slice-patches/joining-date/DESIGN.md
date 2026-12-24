# Lessons due before a student joined: design

Teacher view lane, 24 December 2026. **Design only; nothing is built (Q436).** Read from tree `04ea7fc6b030` and `claude/district-platform-phase2` at `15a4c3094`.

## The problem

"Not finishing enough work" (patch 6) counts lessons that were due before a student joined the class. A student who arrives in January can be named for October's lessons.

## What already exists

This date is not a new idea. The owner decided on 12 December that new joiners count from the next week (decision 65). For that, a field `classJoinedAt` was designed on the student's roster row, `grades/{studentId}`.

| Part | Where it is |
|---|---|
| The rules: only the server may write or change the field | On `main` (`firestore.rules`, `tests/rules/classJoinedAtRules.test.mjs`). Whether the live project has these rules was not checked |
| The server saving the date | Written and tested on `claude/district-platform-phase2`. **Not on `main`**, so nothing saves it today |
| My Path reading it for weekly goals | Same branch, part of P in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`. Not on `main` |

So the proposal is to finish that field, not to add a second one.

## Step 1: save the date (server)

Take only the saving part out of P:

- `functions/shared/classModel.mjs`: `classJoinFields`, with its test `tests/platform/classJoinedAt.test.mjs`.
- `functions/accountsFunctions.js`: `createStudentAccount` and `setStudentClass` use it, one line each.
- `functions/shared/studentAccountMerge.mjs`: undoing an account merge puts the old date back.

What it does:

| Event | Date |
|---|---|
| A new account is placed in a class | Saved |
| A student is moved to a different class | Saved again, with the new time |
| The class is renamed, or gets another teacher | Unchanged |
| A student is removed from a class | Unchanged. If they are put back later, that counts as joining again |
| Two accounts are merged | The kept account's date is unchanged |

Nothing on any screen changes in this step. No new collection, index, server function or rule. The rest of P, including its zeros in Google Classroom, stays out and still needs its own yes. When P lands later, it finds the date already there.

`createStudentAccount` and `setStudentClass` must be deployed before any date is saved.

## Step 2: use it in "Not finishing enough work" (browser)

One condition in `lessonIsDueFor` (`src/platform/teacher/nextView/unfinishedDueWork.js`): a lesson counts only if its due date **for that student** is after the day they joined.

- A lesson left out is in neither number, finished or not, like an excused one.
- A lesson due on the joining day is left out: they may have had an hour for it.
- A student with no saved date is counted as today.
- The screen already loads the full student record, so there is no extra read.

## What it does not fix

- **Students already in a class.** They have no saved date until they are next moved.
- **A student who changes period in the same course.** Moving from Period 1 to Period 3 is saved as joining Period 3, so earlier lessons given to both classes stop counting. A student who is behind drops off the list until three more lessons are due. See question 2.
- **A mistaken removal.** Removing a student and putting them back has the same effect.
- **Other places that count old work**, such as the gradebook and Home. They are not part of this.

## TEAMS

TEAMS sends an entry date for each student in a linked class. MathMaster reads it during a sync and does not keep it. I would not use it now: it covers linked classes only, and it can differ from the day the student could first open MathMaster. It could later fill in dates for students already here, as its own question.

## Checks when it is built

- Step 1: the three tests above, the account-merge tests on the emulator, the switch ledger, the data map, and the first load byte for byte (`classModel.mjs` is loaded at sign-in). The demo-people writer copies what `createStudentAccount` writes, so it needs the same line or a stated reason not to.
- Step 2: tests for due before, on and after the joining day, an extension that runs past it, and no date. Each is broken on purpose once.
- Each step is its own patch, with its own audit and its own yes to merge. Step 1 goes first.

## Questions for the owner

1. **Build step 1 now, apart from the rest of P?** Recommended: yes. Every week without it is a week of joiners with no date.
2. **When a student moves between two classes that were both given a lesson, should it still count?** Recommended: yes, because they had it the whole time. That needs one more saved field, the class they came from, and a rule to protect it. If no, the simple version above is enough, and a move gives a fresh start.
3. **Should a lesson due on the joining day be left out?** Recommended: yes.
