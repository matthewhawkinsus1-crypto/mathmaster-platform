# The rules-matrix lane's boxes

## Decision 65: My Path F1 and F2 (the owner, 2026-12-12)

The owner's words, as relayed by the lead: "(1) a student who never opened My Path counts as 0 sessions; (2) goal changes and new joiners count from the next week". The owner also said yes to the one new function, the trigger `recordWeeklyPathClassWeekGoals`, and to the two sentences as written (13:39 UTC). The journey doc has each item: `docs/plans/2026-12-11-my-path-journey.md`, F1 and F2.

54 hunks against `main`: a 21, d 33.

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
- The teacher's table and the gradebook get each student's goal for the week as the publisher grades it. The server folds it in, by the one rule both use (`weekGoalAsGraded` and `weekGoalsAsGraded` in `weeklyPathClassGoal.mjs`). It still sends the two fields it folds from.
  - Tests: `weeklyPathGradedGoal.test.mjs` (the publisher and the table agree on a never-opened student and a joiner; both deploy orders), the journey's `classWeek` (the same agreement on the emulator).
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

### Nothing added to the first load (the lead, 2026-12-12)

F1 and F2 had first put the teacher's fold (`teacherWeekGoals`), the joined rows and the teacher's sentence in `weeklyPathGoal.js` and `pathStore.js`. Both are in a student's and a teacher's first load, and the two grew by 157 bytes gzip. They are now the same text as `main`, so they have no ledger records.
- The fold moved to the server, with the lead's OK, as above.
- The joined rows and the sentence moved to the lazy screens that show them:
  - `weeklyPathJoinedWeek.js`, imported only by the gradebook, so it stays inside that screen's chunk;
  - the same rows written in `WeeklyPathControls.jsx`. A module both screens imported would become a chunk of its own, and its name would join the first load's preload lists (33 bytes, measured).
  - `weeklyPathGoal.test.mjs` checks that the two copies agree and that neither is in `weeklyPathGoal.js`.
- Measured with `npm run build && node scripts/check-first-load-budget.mjs`: studentHome 690.4 KB and teacherHome 802.6 KB, as before the F1/F2 merge. The exact gzip totals are 16 and 5 bytes under the old ones, from lazy chunks' hashed names inside first-load files.

## My Math Path: a failing week freeze is not asked for again on every render (the lead's report from the rehearsal lane, 2026-12-12)

7 hunks against `main`, all (d).

- When `resolveWeeklyPathGoalSnapshot` failed, every render that rebuilt the proposed week called it again: 22 calls in 6 seconds against 1 when it answers. The freeze now goes through `weeklyFreezeAttempts.js`: one try per student and week, shared by every render, and after a failure not tried again for a minute.
  - Tests: `weeklyFreezeAttempts.test.mjs` (mutation-checked), and the browser runner `tests/browser/myPathFreezeFailure.mjs`, which is red on the old effect.
- What a student could notice: nothing when the freeze answers. When it fails, the page shows the same unfrozen week as before, and the console logs the failure once instead of on every render. After a brief outage, the week freezes, and its swaps appear, at the first render a minute after the failure rather than at the next render.

## The clock sweep: student wait lines take the year from the instant they are given (the lead, 2026-12-13)

- `src/platform/student/assignmentNavigator.js` and `src/platform/student/lessonSections.js`, nine hunks, all **d**. `describeSectionAccess` and `describeSectionWait` already took `nowValue`, but their default formatters asked the machine's clock whether to print the year. Every caller in the app passes the real clock (or none), so no student reads a different line; only a caller that passes another instant (the tests) sees the change. Found by the clock sweep: NAV-19, P3 and the navigator's class-day test went red on 2027-01-01. Pinned by the year pair in `tests/platform/studentWhen.test.mjs`, which fails on any day if a default reads the clock again.

## The joined note wraps in the Student cell (the lead, 2026-12-13)

On a 390px phone the teacher's "Joined this class this week" note had its own minimum width (min(16em, 60vw)).
That widened the Student column from 73px to 204px and the This week table from 540px to 671px, which pushed
Complete out of view. The lead asked for the minimum width to go: the note now wraps inside the cell and the table
is exactly main's width. The hunk is rewritten, so its old record (913349f7518467d7) is pruned and the new one
(43c53e329beacddc) keeps box a, SEEN: same sentence, same place, narrower. tests/browser/weeklyJoinedThisWeek.mjs
pins the width (the table is equally wide with the note as without it, at both widths; at 390px the Student column
does not widen), and putting the minimum width back, or no-wrap, fails it. The phone screenshot is new; the
laptop one is unchanged.

## The wait lines' year plumbing, undone (the lead, 2026-12-13)

The nine hunks above (assignmentNavigator.js and lessonSections.js, box d) cost 27 bytes of
studentHome's first load and 14 of teacherHome's. Every caller hands in the machine's clock, so
the defaults reading the clock decide the year exactly as the instant would: the code is back to
the spine's and the records are pruned (not on main: undone). The three suites expect the run's
year instead (studentWhen NAV-19, studentHomeTimedCard P3, assignmentNavigator).

## Decision 74: a modeling lab's target is kept, privately (the owner, 2026-12-14)

Thirty hunks, all **d**: a fix that acts with every switch off. Since 2026-08-29 the compile has left a lab's target out of the package. That is right, because the teacher and any AI see the package. But publish then rebuilt the lab's private definition from that public half. Every lab was stored with no target, and the grader gave any model full marks for accuracy.

Now:
- The compile hands each target back beside the package, keyed by lab id.
- Publish writes it to `modelingLabDefinitions`, which no student reads, in the same batch as the assignment.
- A library item given to classes, a class added to an assignment, and Duplicate carry the source's own definition over through one helper (`src/platform/labs/privateLabDefinitions.js`).

**What a teacher or student sees change:**
- A lab published from now on is graded against the teacher's target. A wrong model with complete writing scores 50, not 100, and is not marked mastered.
- A lab authored with no target, and every lab published before this fix, grades exactly as before.
- No recorded grade and no stored definition is touched: no regrade, no backfill (the owner's decision 74 (b)).
- The ids, the assignment record and everything a student reads are as before.

`tests/platform/modelingLabPrivateEvaluation.test.mjs`. The ledger moved two of the switches lane's boxed hunks into these records: publish's assignment write and Duplicate's create. Their district still waits behind `BROWSER_CARRIES_DISTRICT`, as `browserCarriesDistrict.test.mjs` holds.

**The audit's fixes (2026-12-15).**
- **(A)** A lab's answer is taken off any question that still carries one, on every route:
  - an import the compile refused, opened as written;
  - an answer pasted into a review;
  - a source saved before 2026-08-29 being copied;
  - the Honors version.
  The answer is held, and the review, its AI repair request and the published assignment see only the public half. A lab whose answer is found nowhere (not on its question, not from its import, not in the source's own definition) is refused, never published without it. A setup or question edit that would add an answer to a saved assignment is refused.
- **(B)** Two labs that compile to one id with different answers refuse the import, naming both questions.
- **Wording:** the four refusals a teacher can read are in `src/platform/labs/privateLabDefinitions.js`, each marked `OWNER-WORDING`. One is the lead's exact text, and three are proposed for the owner.


**The audit's two lows (2026-12-15).** Box (d), with every switch off, like the rest of decision 74.
- **(i)** An Honors version that still carries a lab's answer (one typed onto the lab in the review) is refused in its own sentence, `LAB_ANSWER_IN_HONORS_VERSION`, a fifth `OWNER-WORDING` sentence, proposed. Before, it was refused as a lab changed after its import.
- **(ii)** Labs are compared regardless of key order. Before, the same lab written back with its keys in another order read as an added answer (an edit refused) or as a second lab (an import refused).

**The stale flat questions copy (2026-12-15).** The audit found that a V5 assignment can keep the flat `questions` of the older assignment it was (a V5 save never deletes them), with a lab's answer on it, and Duplicate copied that list. Box (d), decision 74: Duplicate writes no flat questions on a copy; the setup and question editors write a stale copy back with only each lab's three private fields deleted, and nothing when it carries none. The copy is kept, because today's mastery, late-pass, path and rigor readers read it on assignments with student work; they compute the same with or without the answer (`staleFlatQuestionsReaders.test.mjs`). What those readers do with an old copy is a finding for the owner (`docs/plans/2026-12-15-stale-flat-questions-finding.md`), with no code.
