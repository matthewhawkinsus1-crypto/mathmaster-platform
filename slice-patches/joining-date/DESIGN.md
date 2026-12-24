# Lessons due before a student joined: design

Teacher view lane, 24 December 2026. **The owner said yes to all three questions below (Q444, Q445, Q446). Audit eleven read the design and its points are in. Step 1 is built: `step-1-server-saves-joining-date.patch`. Step 2 is not; its design is in [STEP-2.md](STEP-2.md).** Read from tree `04ea7fc6b030` and `claude/district-platform-phase2` at `15a4c3094`.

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
- A lesson due on the joining day is left out (Q446). "Day" is the school's day, in the district's time zone; the saved value is an instant.
- No saved date means they joined before everything: nothing is left out for them.
- The screen already loads the full student record, so there is no extra read.

## What it does not fix

- **Students already in a class.** They have no saved date until they are next moved.
- **A move in a school still on periods.** `assignStudentToTeacher` changes the period and teacher with no class, so no date is saved.
- **A student switched off and on again.** They keep their old date, so after months away they can be named for lessons due while they could not sign in. For step 2 to decide.
- **Other places that count old work**, such as the gradebook and Home. They are not part of this.

## Moves between classes (for step 2)

A lesson both classes were given must still count after a move (Q445). The date alone cannot say that. `setStudentClass` already writes an admin audit entry with the old and the new class for every move, so the history is being kept now, with no new field and no rule. How a teacher's screen can use it is step 2's question, because teachers cannot be assumed to read that log. It also covers a wrong move put right the same day, and a removal followed by a return.

**Step 2 must not go out without this.** With the date alone, a student who changes period would drop off the list.

## TEAMS

TEAMS sends an entry date for each student in a linked class. MathMaster reads it during a sync and does not keep it. I would not use it now: it covers linked classes only, and it can differ from the day the student could first open MathMaster. It could later fill in dates for students already here, as its own question.

## Checks when it is built

- Step 1: the three tests above, the account-merge tests on the emulator, the switch ledger, the data map, and the first load byte for byte (`classModel.mjs` is loaded at sign-in). The demo-people writer copies what `createStudentAccount` writes, so it needs the same line or a stated reason not to.
- Step 2: tests for due before, on and after the joining day, an extension that runs past it, and no date. Each is broken on purpose once.
- Each step is its own patch, with its own audit and its own yes to merge. Step 1 goes first.

## Questions the owner answered

1. Build step 1 now, apart from the rest of P? **Yes** (Q444), live only with a functions release the owner approves.
2. When a student moves between two classes that were both given a lesson, should it still count? **Yes** (Q445).
3. Should a lesson due on the joining day be left out? **Yes** (Q446).

## Step 1 as built

Base: main `df50a21a8c9c`, tree `1219022437d2`. Tree after: `0a75f311ef3065bfe96852a3ee942c69e7382ed4`. File sha256 starts `578d641c173928a9`. It also applies after the eight teacher patches (tree `5244eedc88bb`), ledger exit 0 there too.

- The two functions run as written in five new tests; a fault planted for each rule was caught.
- Emulator: account merge 14 passed, demo-people writer 21 passed, 0 failed.
- 3,470 related tests passed, 0 failed. Ledger 0, lint 0, build 0. Data map up to date. First load: 0 bytes, as written and as downloaded.
- The demo-people writer saves the date too, because it copies what `createStudentAccount` writes.
- Audit eleven: take with one change, a test that the merge's last undo step is there and comes after the student is back in the class. Made, with a comment they asked for in the migration. **Take when the full suite on this tree is clean.**
- The two emulator suites and the 3,470 tests ran before that change, which added only the test, the comment and its record. After it: 3,183 related tests passed, 0 failed.
- **Not done: the full suite.**
