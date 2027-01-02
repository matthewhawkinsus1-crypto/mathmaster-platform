# Goal setting, whole: why each hunk is in its box

Lane branch `claude/lane-goal-setting-whole`. The earlier goal lane's hunks (E1 to E3) keep their own notes,
`goal-setting-build.md`; this page is for what this lane adds after them.

## The switch

`GOAL_CYCLES` in `functions/shared/goalCycles.mjs`, `{ on: false }`, read only through `goalCyclesOn()`. It sits
beside the district feature `studentGoals`, which is also off. A goal cycle function runs only with both on.

- With `studentGoals` off, every goal cycle callable is refused by `requireDistrictFeature` before any read, as the
  other goal callables are (`tests/platform/districtFeatureGate.test.mjs` runs each one).
- With `studentGoals` on and `GOAL_CYCLES` off, a teacher's call reads the class's own record (to tell its teacher of
  record from anyone else) and is then refused, before any goal or cycle record is read or written
  (`tests/integration/goalCycles.test.mjs`, "as shipped").
- No record of the new collection `classGoalCycles` exists while the switch is off: only the callables write it.

## Box (b), behind a switch that is off

- `functions/shared/goalCycles.mjs`, `functions/lib/goalCycleStore.js`: new files, loaded only by the callables below.
- `functions/mathPathFunctions.js`: the goal cycle callables, appended at the end of the module so no earlier
  function's lines move.
- `functions/shared/districtFeatureGate.mjs`: the callables' names in the `studentGoals` list.

## Not in the ledger's scope, said here

- `firestore.rules`: one deny-all block for `classGoalCycles`. The catch-all already refused it; the block says so.
- The root administrator's test-data reset does NOT clear `classGoalCycles`: adding it would show one more line in
  the reset's preview with the switches off, which is a visible change and so a question for the owner.

## Patch 02: a student's goal in the class cycle

New: `functions/shared/goalKinds.mjs`, `functions/lib/goalFigureStore.js`, the student half of
`functions/lib/goalCycleStore.js`, and two callables appended to `functions/mathPathFunctions.js`
(`getMyGoalCycle`, `setMyCycleGoal`). All box b: each callable is refused while `studentGoals` is off and again
while the goal cycles switch is off.

Three edits touch code that existed before, all reached only behind `studentGoals` (off), box b:

- `functions/lib/studentGoalStore.js` and `functions/lib/goalEvidenceStore.js` leave a goal that carries a
  `cycleId` to its cycle. No goal carries one while the goal cycles switch is off, so every answer is as it was.
  Combining two accounts still ends such a goal like any other.
- `setMyGoal` refuses when the goal cycles switch is on, so a class has one way to set goals. Off as shipped.

Held by `tests/integration/goalCycleStudent.test.mjs` (the switch-off refusal writes nothing; the earlier
functions ignore cycle goals) and by the earlier goal tests, which run with the switch off and are unchanged.

## Patch 03: conferring and the look back

New: `functions/shared/goalConferring.mjs`, `functions/lib/goalConferStore.js`, two callables appended to
`functions/mathPathFunctions.js` (`conferOnClassGoal`, `reflectOnMyGoal`); `getMyGoalCycle` (patch 02) also
sends the student what was agreed at each conference and their own look back. All box b: every one of these
callables is refused while `studentGoals` is off and again while the goal cycles switch is off. No function that
existed on the base changes. The records go to `studentGoalCheckIns`, a collection the base already had rules,
deletion and an inventory entry for, and that no function wrote.

## Patch 04: the teacher's class view and the record

New: `functions/lib/goalClassStore.js`, `functions/shared/goalCycleRecord.mjs`, one callable appended to
`functions/mathPathFunctions.js` (`getClassGoalProgress`). Box b: the callable is refused while `studentGoals`
is off and again while the goal cycles switch is off; the record rule is pure and is imported only by the
goal cycle screens. No function that existed on the base changes.

## Patch 05: the student's panel and the teacher's screen

New, all box b: `src/components/student/goals/MyCycleGoalPanel.jsx`, `cycleGoalModel.js`, `cycleGoalService.js`;
`src/components/teacher/goals/ClassGoalCycle.jsx`, `goalCycleModel.js`, `goalCycleService.js`.

The switch for screens is one build constant, `globalThis.__GOAL_CYCLES__` (`vite.config.js`): student goals AND
the server's own `GOAL_CYCLES.on`, read, never typed. Both are off. Two earlier goal files read it, each choosing
between the cycle screen and the earlier one: `goalPanelSlot.js` (student) and the last line of
`GoalEvidencePage.jsx` (teacher). With it off the cycle screens are in no built file, and the whole built site is
file for file what the base builds.

Held by `tests/platform/goalCycleScreensFold.test.mjs` (the constant; My Progress and the Standards dashboard
built with cycles off equal the same screens with the cycle code taken out of the source; who imports what) and
`tests/platform/goalCycleScreensFirstLoad.test.mjs` (with everything on, the three first loads are the same
files with the same contents).

Server, box b: `getClassGoalProgress` also sends what a conference may say (`conferring`), and `getMyGoalCycle`
offers the choices again to a student whose class lets them change their goal once. Both are refused while either
switch is off. `functions/shared/goalCycleRecord.mjs` now imports nothing and carries the plan's words.
