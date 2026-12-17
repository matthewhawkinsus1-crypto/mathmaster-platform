# Restroom pass lane: why each box

Branch `claude/lane-restroom-pass`. Design: `docs/plans/2026-12-16-restroom-pass-district-design.md`, approved by the owner on 2026-12-17 ("Approve restroom design"). Switch: `restroomPass` (`functions/shared/districtFeatures.mjs`), off for every district, the current one included. On is not enough: the pass also needs `DISTRICT_TENANCY.stampNewWrites` and `claimRequired` on (`restroomPassAvailable`), and both are off.

## Step 1: the switch, the setting, the offer, the pure rules and the neutral record

### Box b: loaded by nothing, behind the switch

- **`functions/shared/restroomPass.mjs`** holds the pass's pure rules:
  - availability, and whether a class has it;
  - the timer, the words and the tiers;
  - retention, and the district counts.

  **`functions/shared/hallPassRecord.mjs`** is the neutral pass record.

  Nothing loads either, outside the tests. No function, trigger, job or screen imports them, and no browser file does: `tests/platform/restroomPassStep1.test.mjs`, "step 1 adds no screen, no function and nothing to a first load", which reads every `import`/`export … from` under `src/` and `functions/`.

### Box c: no behaviour change for today's district

- **The switch.** `districtFeatures.mjs` gains `restroomPass`, off for every district (`restroomPassStep1.test.mjs`, "the switch ships off for every district").
  - It shares a hunk with the pilot report's switch, whose box (c) and reason are kept: "the pilotReport switch, off for every district".
  - `districtFeatureGate.mjs` gains its empty list of functions (`districtFeatureGate.test.mjs`).
- **The setting.**
  - `districtProfile.mjs` gains `settings.restroomPass`, default `null`, and checks it with `restroomPassSettingsProblems` from `restroomPassSettings.mjs`. That module imports nothing, so the profile gains no timer, calendar or words.
  - No district stores the setting, the current one included, and `null` has no problems ("the district's setting: null stores none", "the district profile checks the setting").
  - A setting with the switch off is refused, as the conduct form is without the tracker. No stored profile has either.
- **The offer.** `districtRecord.mjs` gains `FEATURE_OFFERS = { restroomPass: 'core' }` and `entitlementProblems`. A core feature needs no entitlement, so every record that is valid today stays valid ("core now, paid by one word"; `districtRecord.test.mjs` and `districtRecords.test.mjs` unchanged and passing).
- **The browser.** `districtLaterScreens.js` gains `SERVER_ASKED_SWITCHES`. It is a list for the tests, and no screen imports it: the switch is in no browser copy, because the pass's screens will ask the server (design 6.4 and 11, the audit's F7).
  - It shares a hunk with the pilot report's copy, whose box (c) is kept.
  - `CURRENT_DISTRICT_SWITCHES`, in the teacher's first load, is unchanged.

### Tests changed, and why each still holds its behaviour

- **`districtRecord.test.mjs`** pinned the newest feature as `pilotReport`; the newest is now `restroomPass`. The behaviour it holds, "a record written before the newest feature existed stays valid and reads it as off", is now checked for both.
- **`districtLaterScreens.test.mjs`, `districtProfile.test.mjs` and `newTeacherViewDistrict.test.mjs`** held that every switch is in one of two browser copies, and that one left out of the first-load copy is asked by a later screen. A third, explicit category, `SERVER_ASKED_SWITCHES`, is added. Every switch is in exactly one of the three. A switch in it must be in neither copy and must never be asked of a copy. It is refused by the new view's `districtSwitchOn`, as a later-only switch is.
- **Mutation-checked.** Putting `restroomPass` into the later copy as well turns two tests red.
- **`functions/shared/classSchedule.mjs` gains `periodWindow`.** It is `resolvePeriodWindow`, asked by the period's name (`period`) rather than `classPeriod`. The restroom pass's timer is about a class period, not a student's single class. It calls this, so no new file names the single-class field: `singleClassGuard.test.mjs`, "no file outside the list names assignedTeacherEmail or classPeriod", caught the first version. Nothing else calls it, and the window it gives is resolvePeriodWindow's, exactly (`restroomPassStep1.test.mjs`, the timer tests).
