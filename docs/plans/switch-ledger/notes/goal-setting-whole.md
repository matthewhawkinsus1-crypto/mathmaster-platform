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
