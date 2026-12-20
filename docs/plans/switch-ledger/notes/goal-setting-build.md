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
- **`districtLaterScreens.js`** (c): `studentGoals: false` as the profile
  has it (`districtLaterScreens.test.mjs` holds the copy equal and requires
  every switch in exactly one of the two copies). The goal screens are added
  by S3, the first slice that draws one (the integrator, recut of GOALS-0).
  This file is in no first load.
