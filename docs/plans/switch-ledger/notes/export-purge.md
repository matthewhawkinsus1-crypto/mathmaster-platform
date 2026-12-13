# The export-purge lane: why each box

Branch `claude/lane-district-export-purge`. The boxes are in the records next to this folder (`../functions/…`). This file says why each was given. Against `main` at `7a5d4732a` (pull requests #777 and #778 are on `main`), this lane adds 49 hunks in 9 files: (b) 10, (c) 9, (d) 30, (e) 0.

## (d) a fix: 30

- **The checkpoint schedulers, audit items 10 and 11** (decision 63, the lead's): `functions/classroomFunctions.js` (13), `functions/classroomSectionEntry.js` (10) and `functions/lib/classroomCheckpointScan.js` (2).
  - An assignment that is refused or fails is set aside, so it no longer stops the pass. The run then fails at the end and names it.
  - A class's pushes and its state are written in one transaction. A class over 499 keeps the old order.
  - The `walkDistrict` and `withState` pass-throughs are plumbing for this.
  - Tests: `classroomCheckpointScans.test.mjs` and the district-jobs emulator suite.
- **`functions/lib/classroomPushQueue.js` (5):** the same items on the queue side, with the same tests and `tests/integration/classroomPushDrain`.

## (c) no behaviour change for today's district: 9

- **`functions/accountsFunctions.js` (2): KG13, the root administrator's staff record is read at sign-in** (the break rehearsal's finding, the lead's item 1 of 2026-12-13). `resolveSignedInRole` reads it like any teacher's, so the claims it would write carry the district the record names once the claim is required. Off, the claims and the answer are what they were (an administrator is never given `assignmentRepairer`), and the one difference is that read. Pinned by `signInUnderClaimRequired.test.mjs`.

- **`functions/lib/districtRequest.js` (6): audit items 8 and 9.** In `withEachDistrict`, a district listed twice runs once, and a district the server does not know gets no pass. As shipped, every job's list is the one current district, known and listed once, so nothing changes. Pinned by `districtRequest.test.mjs`.
- **`functions/shared/districtTenancy.mjs` (1): a comment only.** It says `scopeJobWalks` must not go on yet. Four walked collections are created by the browser with no `district` (`studentResponseCheckpoints`, `presence`, `askTeacherQuestions`, `liveSpotlightFrames`). Until the creation stamps (`stampCreated*`) are deployed with `requestDistrictFromAccount` and `stampNewWrites` on, and readiness line 11 says no record is overdue, their new records would be invisible to a scoped pass. The switch stays `false`, pinned by `districtJobWalksSwitch.test.mjs` ("as shipped the switch is off").

## (b) behind a switch that is off, or loaded by nothing: 10

- **`functions/accountsFunctions.js` (1): a sign-in never moves an account between districts** (KG13). A teacher's or the administrator's record naming another district than the one their token carries is refused before any claim is written. It acts only with `issueDistrictClaim` on: off, `wanted` names no district. Pinned by `signInUnderClaimRequired.test.mjs`, mutation-checked.

- **`functions/lib/districtRequest.js` (4): the record's district** (the lead's order of 2026-12-12). These hunks act only with `requestDistrictFromAccount` on, which is off as shipped.
  - A trigger refuses a record whose district is no known active district.
  - A grade is decided by its classes, from `classIdsOfStudent` as a list. A grade in no class has no anchor and is refused: the lead's decision, no fallback to its teacher. Readiness line 12 counts those grades.
  - An assignment is decided by its owner's staff record, kept a minute. A missing or mismatched anchor is refused.
  - With `stampNewWrites` also on, `syncGradeToClassroom` and `absorbSharedStudentControls` stamp an unstamped record from its anchor, and never overwrite.
  - Off, nothing is read and every trigger runs as today. Tests: `districtRequest.test.mjs` and `tests/integration/recordDistrict` (each of the 7 wrapped triggers, shipped against switch on).
- **`functions/lib/creationStamp.js` (1) and `functions/platformFunctions.js` (3): the creation stamps** for the four browser-created collections. With the owner's yes of 2026-12-12, four `onDocumentCreated` triggers are exported, one per collection: `stampCreatedResponseCheckpoint`, `stampCreatedPresence`, `stampCreatedAskTeacherQuestion` and `stampCreatedSpotlightFrame`.
  - Each stamps a new record from its student's class (`grades/{studentId}.classId`, then `classes/{classId}.district`). A district the browser wrote is overwritten and logged, never trusted.
  - With `requestDistrictFromAccount` or `stampNewWrites` off, as shipped, each returns at once and reads and writes nothing. They are four new deployed functions, invoked on every create (about 26,000 a day for 600 students; the assumption is in the lane's status file).
  - They are deliberately not under `withRecordDistrict`, because that wrapper refuses a record naming an unknown district, which is exactly what the stamp must correct.
  - Tests: `tests/integration/recordDistrict` fires each as exported, shipped, one switch only and on, against no district, another, an unknown one and no class. It also shows none runs under `withRecordDistrict`. Mutation-checked: no stamp is red, and wrapping is red. Also `creationStamp.test.mjs` and the district-jobs suite.
- **`functions/shared/districtTenancy.mjs` (1): `jobWalksReadiness` refuses a count that is not a whole number of zero or more** (audit item 6). Only the readiness script calls it.
