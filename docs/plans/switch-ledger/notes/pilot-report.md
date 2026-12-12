# Pilot report lane: why each box

Branch `claude/lane-report-a-question-design`. Design: `docs/plans/2026-12-11-pilot-results-report-design.md`. Switch: `pilotReport` (`functions/shared/districtFeatures.mjs`), off for every district.

## Box b: behind the `pilotReport` switch, off changes nothing

- `functions/shared/pilotReport.mjs`, `functions/lib/pilotReportGatherer.js`, `functions/lib/pilotSnapshotStore.js`: new files that nothing loads. No callable, trigger or job requires them (`tests/platform/pilotReport.test.mjs`, "nothing under functions/ loads the gatherer or the snapshot store"), and the functions manifest is identical to main. Every write in the store refuses while the district's switch is off (`tests/integration/pilotReport/pilotSnapshotStore.test.mjs`, "switch off").
- `functions/shared/testCyclePolicy.mjs`, `functions/shared/testCycleStages.mjs`, `functions/testCycleFunctions.js`, `functions/lib/testCycleAnswersHold.js`, `functions/classroomFunctions.js`, `src/platform/gradeTransfer/gradeTransferProjection.js`: the two test cycle options of decision 17 (`gradebook: "none"`, the teacher's answers hold). Each option is in a policy only when set, and `updateTestCyclePolicy` refuses to set them while `pilotReport` is off (`requireDistrictFeature`). With them unset every path is as before: `tests/platform/testCycleGradebookNone.test.mjs`, `tests/integration/testCycleAnswersHoldTeacher.test.mjs`.

## Box c: no behaviour change

- `functions/shared/districtFeatures.mjs`: adds the switch itself, off everywhere (`tests/platform/districtProfile.test.mjs` and the other feature-list tests name it and hold it off).
- `functions/shared/districtFeatureGate.mjs`: the switch's empty function list, and `districtFeatureOnFor`, a pure reader that nothing but the store calls.
- `functions/shared/rosterMembership.mjs`: `ROSTER_QUERY_CHUNK` and `rosterFiltersForClasses`, pure helpers that only the gatherer calls (`tests/platform/pilotReport.test.mjs`, "the roster filter").
- `src/platform/district/districtLaterScreens.js`: the switch is listed as off in the later screens' table; nothing drawn changes (`tests/platform/districtLaterScreens.test.mjs`).
