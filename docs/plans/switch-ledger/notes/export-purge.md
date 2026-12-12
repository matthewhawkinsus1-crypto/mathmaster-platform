# The export-purge lane: why each box

Branch `claude/lane-district-export-purge`. The boxes are in the records next to this folder (`../functions/…`). This file says why each was given. Against `main` at `7a5d4732a` (pull requests #777 and #778 are on `main`), this lane adds 43 hunks in 7 files: (b) 6, (c) 7, (d) 30, (e) 0.

## (d) a fix: 30

- **The checkpoint schedulers, audit items 10 and 11** (decision 63, the lead's): `functions/classroomFunctions.js` (13), `functions/classroomSectionEntry.js` (10) and `functions/lib/classroomCheckpointScan.js` (2).
  - An assignment that is refused or fails is set aside, so it no longer stops the pass. The run then fails at the end and names it.
  - A class's pushes and its state are written in one transaction. A class over 499 keeps the old order.
  - The `walkDistrict` and `withState` pass-throughs are plumbing for this.
  - Tests: `classroomCheckpointScans.test.mjs` and the district-jobs emulator suite.
- **`functions/lib/classroomPushQueue.js` (5):** the same items on the queue side, with the same tests and `tests/integration/classroomPushDrain`.

## (c) no behaviour change for today's district: 7

- **`functions/lib/districtRequest.js` (6): audit items 8 and 9.** In `withEachDistrict`, a district listed twice runs once, and a district the server does not know gets no pass. As shipped, every job's list is the one current district, known and listed once, so nothing changes. Pinned by `districtRequest.test.mjs`.
- **`functions/shared/districtTenancy.mjs` (1): a comment only.** It says `scopeJobWalks` must not go on yet. Four walked collections are created by the browser with no `district` (`studentResponseCheckpoints`, `presence`, `askTeacherQuestions`, `liveSpotlightFrames`). Until the creation stamp is deployed as triggers, which await the owner's yes, their new records would be invisible to a scoped pass. The switch stays `false`, pinned by `districtJobWalksSwitch.test.mjs` ("as shipped the switch is off").

## (b) behind a switch that is off, or loaded by nothing: 6

- **`functions/lib/districtRequest.js` (4): the record's district** (the lead's order of 2026-12-12). These hunks act only with `requestDistrictFromAccount` on, which is off as shipped.
  - A trigger refuses a record whose district is no known active district.
  - A grade is decided by its classes, from `classIdsOfStudent` as a list. A grade in no class has no anchor and is refused: the lead's decision, no fallback to its teacher. Readiness line 12 counts those grades.
  - An assignment is decided by its owner's staff record, kept a minute. A missing or mismatched anchor is refused.
  - With `stampNewWrites` also on, `syncGradeToClassroom` and `absorbSharedStudentControls` stamp an unstamped record from its anchor, and never overwrite.
  - Off, nothing is read and every trigger runs as today. Tests: `districtRequest.test.mjs` and `tests/integration/recordDistrict` (each of the 7 wrapped triggers, shipped against switch on).
- **`functions/lib/creationStamp.js` (1): the creation stamp library** for the four browser-created collections. Nothing loads it: its four triggers (`stampCreated*`) are not exported until the owner says yes, so the functions manifest is unchanged (`node scripts/functions-manifest.mjs --compare origin/main`). Tests: `creationStamp.test.mjs` and the district-jobs emulator suite.
- **`functions/shared/districtTenancy.mjs` (1): `jobWalksReadiness` refuses a count that is not a whole number of zero or more** (audit item 6). Only the readiness script calls it.
