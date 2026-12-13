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

## The functions, wired (2026-12-13)

- **b:** `functions/pilotReportFunctions.js` (createPilot, storePilotWeeks, getPilotReport), its line in `functions/index.js`, the switch's list in `districtFeatureGate.mjs` and the two root-administrator names in `rolePolicy.mjs`. Each callable checks the `pilotReport` switch before it reads or writes anything, and the switch is off for every district. The gatherer and the store are loaded only through them (and the store's `forgetStudent` by the deletion, below).
- **c:** the deletion's new stage `pilotMembers` (`accountsFunctions.js`, `studentDeletionStages.js`) and the dry run's collection name (`dryRunWrites.js`). The hook runs whatever the switch, so that a pilot stored while it was on is still forgotten. Today's district has no pilot record, so it finds none and changes nothing, and no collection two levels down is written.
- **d (unchanged):** the deletion regrouping's own hunks in `accountsFunctions.js`, re-keyed because the hook's lines sit inside them. Same boxes and reasons as before.

## The audit's pass on the wired functions (2026-12-13)

- **c:** the deletion hook now forgets the student in every district's pilots (audit F1). Today's district has no pilot record, so it lists the districts, finds no pilot and changes nothing. The comment on the report's screen id in `districtLaterScreens.js`, comment only.
- **b:** the callables (the refusal for a teacher of no pilot class) and the store (classIds a list of at most 200 classes). Both are refused while the pilotReport switch is off, as it is for every district.
- **d (unchanged):** the deletion regrouping's hunks in `accountsFunctions.js`, re-keyed again because the hook's lines moved. Same boxes and reasons as before.

## The first load back to the spine's bytes (2026-12-13)

- **c:** `rolePolicy.mjs`. The pilot report's two root-only callables move to `PILOT_REPORT_ADMIN_OPERATIONS`, a list of their own marked pure, and `ADMIN_ONLY_OPERATIONS` is marked pure too. `requiresRootAdmin` reads both, so the same callables need the root administrator as before. Only the server and the tests read either list. The browser never did, but downloaded both on the student's and the teacher's first load. Now it downloads neither (`tests/platform/pilotReportNotInBrowser.test.mjs`).
- **b:** `testCyclePolicy.mjs` and `testCycleStages.mjs`. The pilot checks' three options and `effectiveTeacherControls` are still behind the off switch. The server alone sets, reads and acts on them, so the browser's build folds every use away (`globalThis.__BROWSER_LEAVES_OUT_PILOT_CHECK_OPTIONS__`, defined as true by a small plugin in `vite.config.js`). Both chunks are now byte for byte the spine's, apart from hashed names. In node nothing defines the constant, so the server and every test behave as before. The gap, for the day a screen sets these options: the teacher's preview would still show Corrections and a Retest for a check with followUp "none".
