# The rules-matrix lane's boxes

## Decision 65: My Path F1 and F2 (the owner, 2026-12-12)

The owner's words, as relayed by the lead: "(1) a student who never opened My Path counts as 0 sessions; (2) goal changes and new joiners count from the next week". The owner also said yes to the one new function, the trigger `recordWeeklyPathClassWeekGoals`, and to the two sentences as written (13:39 UTC). The journey doc has each item: `docs/plans/2026-12-11-my-path-journey.md`, F1 and F2.

54 hunks against `main`: a 23, d 31.

**(a): what a student, a teacher or Google Classroom sees**
- Classroom grades, only where weekly Path to Classroom is on for a class:
  - a never-opened student is sent 0 on the class's goal for the week;
  - a joiner is sent nothing that week;
  - a class where nobody opened My Path still gets its post.
  - Tests: `weeklyPathSync.test.mjs`, the journey's `classWeek`.
- A mid-week goal change counts from the next week. This covers the freeze, and the teacher's table for a student who has not opened My Path.
  - Tests: `weeklyPathClassGoal.test.mjs`, `weeklyPathGradebook.test.mjs`, the journey's `classWeek`.
- The student's history:
  - a never-opened closed week shows what Classroom was sent, and only where something was sent;
  - a joined week has no grade and is neither in the streak nor in the counts.
  - Test: `weeklyPathHistory.test.mjs`.
- The two sentences, approved on 2026-12-12: "You joined this class during this week, so this week is not graded." and "Joined this class this week: not graded until next week."
  - Tests: `myMathPathProgress.test.mjs`, `weeklyPathGoal.test.mjs`, and the rendered check `tests/browser/weeklyJoinedThisWeek.mjs` (screenshots in `docs/plans/2026-12-11-my-path-journey-f1f2/`).

**(d): what nobody sees**
- The trigger `recordWeeklyPathClassWeekGoals`, the one new function, and its writer. `weeklyPathClassWeekGoals` is a server-only district record (tenancy inventory, data map, isolation matrix).
  - Tests: `districtStampTriggers.test.mjs` (a stamp-only write touches nothing), `districtRequestCoverage.test.mjs` (every deployed function by name).
- `classJoinedAt`, a new stored field on the roster row. createStudentAccount and setStudentClass write it, on future class changes only. Rows before it have none and count as joined before any week. The rules keep it server-only.
  - Tests: `classJoinedAt.test.mjs`, `classJoinedAtRules.test.mjs`.
- The account merge's way back. It puts the retired account back in its class with setStudentClass, which now stamps `classJoinedAt`. The merge snapshot now keeps the retired account's `classJoinedAt`, and a last undo step sets it back, or deletes it where it was absent, so the restored account is not read as a joiner. The undo steps are stored with each merge record and read only in the console.
  - Tests: `studentAccountMerge.test.mjs`, the account-merge emulator journey `combineStudentAccounts.test.mjs` (red without the step).
- The pure helpers (`weeklyPathClassGoal.mjs`, `weekOpensAt`, `weeklyDueAtFor`, held equal to the browser's `dueAtFor`), the loaders and the parameters that carry them.

## My Math Path: a failing week freeze is not asked for again on every render (the lead's report from the rehearsal lane, 2026-12-12)

7 hunks against `main`, all (d).

- When `resolveWeeklyPathGoalSnapshot` failed, every render that rebuilt the proposed week called it again: 22 calls in 6 seconds against 1 when it answers. The freeze now goes through `weeklyFreezeAttempts.js`: one try per student and week, shared by every render, and after a failure not tried again for a minute.
  - Tests: `weeklyFreezeAttempts.test.mjs` (mutation-checked), and the browser runner `tests/browser/myPathFreezeFailure.mjs`, which is red on the old effect.
- What a student could notice: nothing when the freeze answers. When it fails, the page shows the same unfrozen week as before, and the console logs the failure once instead of on every render. After a brief outage, the week freezes, and its swaps appear, at the first render a minute after the failure rather than at the next render.
