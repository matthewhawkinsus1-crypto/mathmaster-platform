# Pilot report lane: why each box

Branch `claude/lane-report-a-question-design`. Design: `docs/plans/2026-12-11-pilot-results-report-design.md`. Switch: `pilotReport` (`functions/shared/districtFeatures.mjs`), off for every district.

## Box b: behind the `pilotReport` switch, off changes nothing

- `functions/shared/pilotReport.mjs`, `functions/lib/pilotReportGatherer.js`, `functions/lib/pilotSnapshotStore.js`: new files that nothing loads. No callable, trigger or job requires them (`tests/platform/pilotReport.test.mjs`, "nothing under functions/ loads the gatherer or the snapshot store"), and the functions manifest is identical to main. Every write in the store refuses while the district's switch is off (`tests/integration/pilotReport/pilotSnapshotStore.test.mjs`, "switch off").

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

## The test-cycle options on hold (2026-12-13)

The lead's order: the pilot checks' test-cycle options (`gradebook: "none"`, `answersHold: "teacher"`, `followUp: "none"` and `effectiveTeacherControls`, slices 4a and 4b, design decision 17) are a separate feature, not part of the report's three functions. They come back later as their own change, designed with one source of truth for the browser and the server and shown to the owner as a named feature. `testCyclePolicy.mjs`, `testCycleStages.mjs`, `testCycleFunctions.js`, `testCycleAnswersHold.js`, `classroomFunctions.js`, `gradeTransferProjection.js` and `vite.config.js` are back to the spine's bytes, and the two option tests are removed. The code as it was is in commits 37eb37f26 and 266240a8e.

## Live Challenge in two districts, LC3 (2026-12-13)

- **b:** `liveChallengeFunctions.js` and the new `functions/lib/districtRead.js`. Launching for a class, controlling a room, opening a dry run and the host's heartbeat now refuse a record stamped with another district. Before, the host check was by email only, and the administrator's email matches every room. The check (`inAnotherDistrictFor`) is asked only with `requestDistrictFromAccount` on. That switch is off, so nothing is asked and nothing changes. A record that names no district is never another district's.

## LC4: the roster a game invites (2026-12-13)

- **b:** `createLiveChallenge` in `liveChallengeFunctions.js` leaves out a roster row of another district that names the host's email. It filters the rows `loadChallengeRoster` returns, so that function and its pinned call are as on the spine. The filter is `inAnotherDistrictFor`, which leaves out nothing while `requestDistrictFromAccount` is off.

## LC5: an invitation of another district (2026-12-13)

- **b:** the launch in `liveChallengeFunctions.js` reads each roster student's invitation. It is refused, before anything is written, when one is stamped with another district. `districtRead.js` gains `active`, so that read happens only when the check can answer yes. With `requestDistrictFromAccount` off, nothing is read.

## LC1/LC2: the scheduled jobs' district list (2026-12-13)

- **b:** `currentDistrictOnly` in `functions/lib/districtRequest.js` is the list a scheduled job gets when it names none. With `knownDistrictsFromRecords` on, it is every district whose record is active and valid. That switch is off, so the list is the current district, as before. `jobWalksReadiness` names that switch when two or more districts are active; only the readiness script calls it.
- **d:** a district list that cannot be read is now logged before the run fails. Before, it failed without a log line. As shipped the list is the current district, which never fails to read.

## The audit of the jobs' district list (2026-12-14)

- **b:** with `knownDistrictsFromRecords` on, `currentDistrictOnly` in `functions/lib/districtRequest.js` fails the run, logged, when a district of the program's own list has no active, valid record. That covers no record, "setup", suspended, ended and malformed. No other district's pass runs alone. The records marked active but left out (`listDistrictRecordProblems`) are logged. The switch is off, so the list is the current district, and nothing is read.
- **b:** `jobWalksReadiness` in `functions/shared/districtTenancy.mjs` names the same condition (readiness line 9). Only the readiness script calls it.
- **c:** `programDistrictIds()` in `functions/shared/districtProfile.mjs` gives the program's own districts as a sorted list. Only the two above call it. It is a function, not a value computed when the module loads (the lead, 2026-12-14): the browser imports that module, and the value shipped to every browser (first load +6 bytes for students, +4 for teachers). Uncalled there, the function is left out; a fixed-stamp build is byte for byte the spine's.
- **b (N2):** `currentDistrictOnly` reads the program's own list through `readProgramDistrictIds`. Tests may stand in for it (`standInProgramDistrictIdsForTest`), so a two-district list can be proved: the district that is not current, missing its record, fails the run. The switch is off, so nothing is read.
- **d (the audit's whole-spine finding, the lead's decision, 2026-12-14):** `districtRecordProblems` in `functions/shared/districtRecord.mjs` no longer requires every feature to be stored. A feature the record does not store reads as off (the profile's default), and the record stays valid. Adding a feature (`pilotReport`) had made every record written before it invalid. An unknown key, or a stored value that is not true or false, is still refused. `unstoredDistrictFeatures` names the unstored ones for readiness, which notes them and never fails on them. Today's district is unchanged: the writer stores every feature, and nothing reads records while the switches are off. The first load is byte for byte the spine's.

## Finding P1 of the switch-on outage hunt: whose weekly-goal record it is (2026-12-16)

- **c:** `functions/shared/districtTenancy.mjs`: `knownDistrictIds`, a pure list of the districts the server knows, and its import. Only the weekly goals writer asks it, with `stampNewWrites` on; the district records are read only by the request wrapper, as before (`districtRecords.test.mjs`). Test: `weeklyPathClassWeekGoals.test.mjs` (the list; a mutation that drops the records' part is red).
- **d (the file's one hunk, P's writer):** `functions/lib/weeklyPathClassWeekGoals.js`. Against `main` the whole file is one added hunk (P is not on `main`), so it keeps P's box d; the change inside it is behind `stampNewWrites`.
  - Off (as shipped): the records are exactly what the writer made before, and no class is read.
  - On: each record takes its own class's district; a class not yet stamped, the current district; with `requestDistrictFromAccount` on, a class naming no known active district is not written; a key that is no class (a period) takes the current district only while it is the one district known, else is not written. Each record on its own, create only.
  - Tests: `tests/platform/weeklyPathClassWeekGoals.test.mjs` (the off case also passes against the writer before the change; mutations: no class lookup, no off short-circuit, a period stamped with two districts, each red), and the record-district emulator suite's last case (red against the writer before the change).

## Finding A2 of the real-shape sweep: a staff record is not stamped from a district decided by its absence (2026-12-16)

- **b:** `functions/lib/districtStamp.js`, `districtStampFor`'s `storedDecides`: the record is stamped only when the stored record (`options.stored`) or the record written names a district, or `claimRequired` is on; else it is written as given. With `stampNewWrites` off (as shipped) the stamp returns the record as given anyway. On this branch the lines sit inside L's KG14 hunk, so that entry is re-keyed with L's reason kept; on `main` after L they are a hunk of their own.
- **c:** the signature (`{ storedDecides }`, beside L's `{ guessCounter }`), and `storedDistrictOf` exported from `functions/shared/districtTenancy.mjs`.
- `resolveSignedInRole` asks for it (`functions/accountsFunctions.js`, the `const stamp` line, which the ledger reads with the stamp taken out).
- Tests: `tests/platform/staffRecordStampAtSignIn.test.mjs`, on a staff record written by `setTeacherAccess` (the real writer). The switches as shipped: the record as before (also against the code before the change). `stampNewWrites` on: not stamped from its absence (red against the code before the change). The option's table. Mutations: no option at sign-in; no `claimRequired` clause; the stored record not read. Each is red.
- The two-district rehearsal measured the old behaviour (step 2b: an existing staff record stamped at sign-in). It now measures the new one (not stamped from its absence); the step is red against the code before the change. A set with merge on other records still stamps them (2b2, unchanged).

## The scheduled jobs' scoped walks need the browser to carry its district (2026-12-16)

- **b:** `functions/shared/districtTenancy.mjs` `jobWalksReadiness`. With `scopeJobWalks` on, it is not ready while `BROWSER_CARRIES_DISTRICT` or `issueDistrictClaim` is off, each named. Why: presence, studentResponseCheckpoints and liveSpotlightFrames are saved whole by the browser, so only a browser that carries its district (from a token that carries one) keeps them stamped. The audit confirmed that with scoped walks on and the browser's switch off, the finalizer never sees a re-saved draft. It is called by the readiness script only, which now hands in the browser's switch (`scripts/lib/districtReadiness.mjs`, outside the ledger's scope). The hunk also holds audit item 6's count check, as before.
- **c:** two comments. The switch's own comment now says what is true: one creation stamp, for ask-teacher questions; the three whole-saved collections keep their district only from the browser. The rule's parameter list names the browser's switch.
- Tests: `districtJobWalksSwitch.test.mjs` (each one off is named, both off names both, a value that is not `true` is off, all on is ready, as shipped unchanged; the scoped fixtures now carry the two switches) and `districtReadiness.test.mjs` (line 9 names the browser's switch while it is off or absent, not once on, and not while the walks are unscoped). Mutations, each red: no browser condition; no claim condition; the readiness script not handing it in; a value that is not `true` read as on.
