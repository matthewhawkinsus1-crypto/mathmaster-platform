# The export-purge lane: why each box

Branch `claude/lane-district-export-purge`. The boxes are in the records next to this folder (`../functions/…`). This file says why each was given. Against `main` at `7a5d4732a` (pull requests #777 and #778 are on `main`), this lane adds 81 hunks in 14 files: (b) 36, (c) 13, (d) 32, (e) 0.

## (d) a fix: 33

- **`functions/lib/studentSharedRecordScrub.js`: the merge of spine `03329278c`** (the connectors' rehearsal fixes, which change `removeFromDistrictStatus`) re-cut six of the purge's hunks into seven; `main` then moving to `7a5d4732a` re-cut those seven into six. Each keeps the box and reason of the hunk it replaces: the batch (group 2 for several students at once) and the break rehearsal's KG3 (every status copy read as one collection group).

- **The audit's SI4: a Google link is settled, and its alias written, only from a proved row** (`functions/classroomFunctions.js` 2; one re-cuts the KG14/SI2 hunk, boxed (d) because it now carries the alias move). `linkGoogleAccount` checks the row's class code and that it knows no other Google account first; only then does it settle a first sign-in's district from the row (switch on only) and write `studentAliases/<id>`. Before, a new account with one district's class code and another's student id was settled into the second and left an alias and a counter stamped there before being refused. The alias move acts with the switches off too: a refused link no longer leaves an alias, which the comment above the roster lookup already asked for. Answers, claims and every successful link are unchanged. Pinned by `signInUnderClaimRequired.test.mjs` ("SI4", off and on), mutation-checked 3 ways.

- **The checkpoint schedulers, audit items 10 and 11** (decision 63, the lead's): `functions/classroomFunctions.js` (13), `functions/classroomSectionEntry.js` (10) and `functions/lib/classroomCheckpointScan.js` (2).
  - An assignment that is refused or fails is set aside, so it no longer stops the pass. The run then fails at the end and names it.
  - A class's pushes and its state are written in one transaction. A class over 499 keeps the old order.
  - The `walkDistrict` and `withState` pass-throughs are plumbing for this.
  - Tests: `classroomCheckpointScans.test.mjs` and the district-jobs emulator suite.
- **`functions/lib/classroomPushQueue.js` (5):** the same items on the queue side, with the same tests and `tests/integration/classroomPushDrain`.

## (c) no behaviour change for today's district: 13

- **`functions/classroomFunctions.js` (1): the audit's SI2, `linkGoogleAccount`'s id-not-on-the-roster refusal.** Off, it is the same error with the same words; the message is held in a constant so the SI2 refusal below uses the very same one. The `districtSignIn.js` comment, re-cut, keeps its box (c).

- **`functions/lib/districtStamp.js` (1): the audit's SI1, `districtStampFor` takes `{ guessCounter }`.** Only `recordFailedAttempt` (functions/lib/auth.js) passes it; it changes the stamp only while a request awaits its district, which no request does with `requestDistrictFromAccount` off. The re-cut KG14 hunk beside it keeps its box (b).

- **`functions/lib/districtSignIn.js` (1) and `functions/lib/districtGuard.js` (2): KG14, comments only.**
- **`functions/accountsFunctions.js` (1): KG13, the root administrator's staff record is read at sign-in** (the break rehearsal's finding, the lead's item 1 of 2026-12-13). `resolveSignedInRole` reads it like any teacher's, so the claims it would write carry the district the record names once the claim is required. Off, the claims and the answer are what they were (an administrator is never given `assignmentRepairer`), and the one difference is that read. Pinned by `signInUnderClaimRequired.test.mjs`.

- **`functions/lib/districtRequest.js` (6): audit items 8 and 9.** In `withEachDistrict`, a district listed twice runs once, and a district the server does not know gets no pass. As shipped, every job's list is the one current district, known and listed once, so nothing changes. Pinned by `districtRequest.test.mjs`.
- **`functions/shared/districtTenancy.mjs` (1): a comment only.** It says `scopeJobWalks` must not go on yet. Four walked collections are created by the browser with no `district` (`studentResponseCheckpoints`, `presence`, `askTeacherQuestions`, `liveSpotlightFrames`). Until the creation stamps (`stampCreated*`) are deployed with `requestDistrictFromAccount` and `stampNewWrites` on, and readiness line 11 says no record is overdue, their new records would be invisible to a scoped pass. The switch stays `false`, pinned by `districtJobWalksSwitch.test.mjs` ("as shipped the switch is off").

## (b) behind a switch that is off, or loaded by nothing: 36

- **The audit's SI3: no staff record by an unverified email** (`functions/shared/districtTenancy.mjs` 1). `accountRecordPathFor` gives no `teacherDirectory` path for a sign-in whose `email_verified` is `false`, the rule `callerEmail` keeps, so such a sign-in is decided in no district and refused instead of being placed in the district of the teacher whose email it carries. It is asked only by the request wrapper with `requestDistrictFromAccount` on. Pinned by `signInUnderClaimRequired.test.mjs` ("SI3"), mutation-checked 2 ways.

- **The audit's security pass on `e188dfdf5`, SI2: another district's student id is answered as one not on the roster** (`functions/classroomFunctions.js` 1 new, `functions/lib/districtRequest.js` 1 new, and the KG14 hunks they re-cut, which keep their box). With `requestDistrictFromAccount` on, a caller who already has a district and names a row of another district in `linkGoogleAccount` (one naming a district the platform does not know included) is refused with exactly the not-on-the-roster code and words, before the class code, and counted as a wrong guess; an id not on the roster is counted too, so the two cannot be told apart by the lock. `recordOfAnotherDistrict` answers it. Off, nothing more is read and an id not on the roster is not counted, as today. Pinned by `signInUnderClaimRequired.test.mjs` ("SI2"), mutation-checked 6 ways.

- **Finding 4a, `listClasses` in the caller's district** (the lead's item 3 of 2026-12-13): `functions/lib/districtReads.js` (1, new), `functions/functionsCommon.js` (1) and `functions/accountsFunctions.js` (1, plus its import, counted with KG14). With `requestDistrictFromAccount` on, `listClasses` lists only the request's district's classes, by a where on `district`; a sign-in naming an unknown district is refused before any class is read. Off, every class is read whole, as before. The other callers of `loadClasses` pass no district and are unchanged. Pinned by `listClassesInCallerDistrict.test.mjs`, mutation-checked 3 ways.

- **KG14, first sign-ins** (the break rehearsal's finding, the lead's item 2 of 2026-12-13): `functions/lib/districtRequest.js` (7), `functions/lib/districtGuard.js` (4), `functions/accountsFunctions.js` (3), `functions/shared/districtTenancy.mjs` (2), `functions/lib/districtSignIn.js` (2), `functions/classroomFunctions.js` (2) and `functions/lib/districtStamp.js` (1). All of it acts only with `requestDistrictFromAccount` on, which is off as shipped.
  - For exactly two callables (`FIRST_SIGN_IN_CALLABLES`: `resolveSignedInRole`, `linkGoogleAccount`), a sign-in carrying no district and no role is "awaiting its district" instead of being decided.
  - An awaiting request acts in no district. `requestDistrict` refuses it, and a stamp taken early (`districtStampFor`) refuses when used. `currentRequestIdentity` carries `awaitingDistrict: true` only then.
  - The handler settles it from a server record it reads (`settleFirstSignInFromRecord`): the teacher's staff record, or the roster row the Google link names. `linkGoogleAccount` reads that row before its first stamp, so the claim is issued. A district whose record says it is not active is refused there.
  - A request that already has a district is refused a record of another.
  - The `districtStamp.js` hunk, re-cut by the audit's SI1, also writes a guess counter (`authThrottle`) unstamped while the request awaits, so a first sign-in's wrong class codes are counted and locked out as today. Pinned by `signInUnderClaimRequired.test.mjs` ("SI1"), mutation-checked 3 ways.
  - Off: nothing awaits, nothing more is read, and the wrapped-functions proof is unchanged.
  - One `districtTenancy.mjs` hunk is shared: git now cuts `requestIsRunning` (another lane's box b) together with the new `requestAwaitsDistrict`.
  - Pinned by `signInUnderClaimRequired.test.mjs` (12 tests), mutation-checked 11 ways.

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
