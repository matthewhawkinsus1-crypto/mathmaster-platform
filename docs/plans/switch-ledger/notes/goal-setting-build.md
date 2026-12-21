# Student goal setting (build): why each hunk has its box

Lane `claude/lane-goal-setting-build`. The design is
`docs/plans/2026-12-20-student-goal-setting-design.md` on
`claude/lane-goal-setting-design`, accepted by the owner (Q48: "Pick, plan,
look back", built switched off, one audited slice at a time).

## GOALS-0 (the integrator's territory, a proposal)

- **`studentGoals` in `DISTRICT_FEATURES`** (c): a new switch, off for every
  district including the current one. A record that does not store it reads
  it as off and stays valid (`tests/platform/districtRecord.test.mjs`, "a
  feature a record does not store reads as off…"); the current district's
  profile has it off (`tests/platform/districtProfile.test.mjs`,
  `OFF_UNTIL_THE_OWNER_TURNS_IT_ON`).
- **`studentGoals: []` in `DISTRICT_FEATURE_FUNCTIONS`** (c): the switch
  guards no function yet; S1 adds its callables.
- **The setting `studentGoalOwnWords`** (c, three hunks): default false; only
  true or false; on needs `studentGoals` on. No checked-in profile and no
  record stores it, so every one stays valid and reads it as off
  (`districtProfile.test.mjs`).
- **`districtLaterScreens.js`** (c for the copy of the switch, b for the two
  screens): `studentGoals: false` as the profile has it
  (`districtLaterScreens.test.mjs` holds the copy equal); `student.goals` and
  `teacher.goals` are off for every district and nothing imports or asks them
  yet. This file is in no first load.

## S1 (records and the student's three functions)

New functions, each named to the owner when its pull request is put to him:
`suggestMyGoals`, `setMyGoal`, `getMyGoal` (all in `functions/mathPathFunctions.js`).

- **The three callables** (b): behind `studentGoals`, off for every district,
  so each is refused before any read (`studentGoalsCallables.test.mjs`, "as
  shipped…"; `districtFeatureGate.test.mjs` for every gated callable). With
  the switch on they are still refused unless the district is known: stamping
  on, a district on the sign-in, and the class naming the same district. As
  shipped stamping is off, so even a district that turned the switch on gets
  nothing written.
- **`studentGoalStore.js` and `studentGoals.mjs`** (b): loaded only by those
  callables.
- **`DISTRICT_FEATURE_FUNCTIONS.studentGoals`** (b): the integrator's file; the
  list S1 fills.
- **`STUDENT_QUERY_COLLECTIONS` in `functions/lib/admin.js`** (c): a student's
  deletion also deletes their goals, look-backs and words. With none present,
  as today, three more queries find nothing; `recursiveDeleteQuery` adds no
  key for an empty query, so `permanentlyDeleteStudent`'s answer and writes
  are unchanged. Deletion suite: 46 of 46 with the three seeded; removing one
  from the list turns 24 red.
- **`Timestamp` in the import** (c): for the words' time-to-live date only.

Not changed, on purpose, so two existing functions answer byte for byte as
today: `COLLECTIONS_THAT_STAY` (`combineStudentAccounts` returns it) and
`PREPRODUCTION_RESET_COLLECTIONS` (`resetPreproductionTestData`'s preview
lists every one, at zero too). A merge already leaves goals with the retired
account, since it never touches them. Naming them in both lists is for the
slice that turns the switch on.

### S1 recut (the integrator's audit: TAKE WITH CHANGES)

The three hunks were re-boxed after the fixes (new keys; the same boxes). What
changed, and why "off" still changes nothing: the callables' gates only grew
(a deactivated roster row refused; setMyGoal refused while
`GOAL_WRITES_UNLOCKED` is false, which `studentGoalsMergeReset.test.mjs` holds
equal to whether merges and resets handle the goal collections); the store
now stamps with the caller's own sign-in, reads running goals by status and
past goals by the new index, and reads only what a call needs.

### S1b (merges and resets handle goal records; the integrator's rulings Q1 and Q2)

- **`resetPreproductionTestData`** (a, Q75 on the questions page; not yet answered): the three goal
  collections join `PREPRODUCTION_RESET_COLLECTIONS` unconditionally (ruling
  Q1 (a): a root-only pre-production tool, with no district to key a condition
  on). This is an existing function whose answer changes with the switch off:
  the root-only reset preview shows three more lines, each at zero. The
  integrator names it to the owner with the pull request.
- **`combineStudentAccounts`, the dry run** (b): its list of what stays names
  the goal collections only when `studentGoals` is on for the caller's
  district (ruling Q1 (b)). Off, it returns `COLLECTIONS_THAT_STAY` itself, so
  the answer is byte for byte today's.
- **`combineStudentAccounts`, the merge** (c): in its own transaction, before
  its first write, it reads the retired account's running goals and goal words
  (`goalsAtMerge`). It ends those goals as switched and deletes those words
  (ruling Q2: the goals stay with the retired account and are never re-keyed).
  With no goal records, as today, this is two empty queries and no write. The
  merge's record and answer gain `goalsAtMerge` only when it did something.
  The snapshot does not hold goals or words, so undoing a merge (`UNDO_STEPS`)
  leaves the words deleted and the goals ended.
- **`GOAL_WRITES_UNLOCKED`** (b): on. Every goal function stays behind
  `studentGoals`, which is off for every district.

### S1b: the owner's condition on Q76 (the lanes lead's ruling, 2026-12-21 19:45 UTC)

- **The combine screen's sentence** (a, Q76): `CombineAccountsDialog.jsx`, a
  lazy admin screen, draws "{retired account} has words the student typed on
  N goal(s). Combining deletes those words, and they do not come back, even if
  the combine is undone later." after the unfinished-answers warning and before
  the confirm, only when the dry run counts some. With none, as for every
  account today, nothing is drawn.
- **The dry run's count** (c): one read added to every dry run, whatever the
  switch, root administrator only (`studentGoalWords` where `studentId` equals
  the retired id, `select()`, `limit(50)`: Firestore's automatic single-field
  index, no new index, no rules change). With no word documents the answer is
  byte for byte as before.
- **The digest and the merge** (c): the count is part of the plan's digest
  only when it is above 0. The merge checks the digest with the count of words
  it would delete, so words that appear after the dry run refuse it, with
  nothing written. 50 or more refuse the plan in the dry run, which states no
  number, and refuse the merge too.

### S1c (the S1b audit's two notes)

- **The comment above `UNDO_STEPS`** (c): it says the undo steps do not undo
  the goals' handling at a merge. It is a comment only; `UNDO_STEPS`, which is
  stored in every merge record, is unchanged.
- No other product change. The emulator test of the reset is a test file only.
