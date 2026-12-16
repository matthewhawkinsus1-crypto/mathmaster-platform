# A browser can set a record's district: what the draft rules refuse

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-12. **For:** the lead (sent first) and the rules work (`firestore.rules.district-draft`, `docs/plans/2026-12-10-district-rules-enforcement-design.md`).
**Found by:** the pilot report re-attack (R3 of `docs/plans/2026-12-12-pilot-report-adversarial-read.md`): a teacher whose sign-in says district `south` created a `grades` row and an assignment stamped `tx-desoto`, and the report counted both. The lead asked whether the draft refuses that everywhere.
**Evidence:** `docs/plans/2026-12-12-client-set-district/` keeps the emulator sweep (`districtClientSetSweep.scratch.test.mjs.txt`, 44 cases, each with the switch off and on, run against the draft and against today's rules; the `RULES` variable picks the file) and both logs. It ran in the emulators on private ports, with made-up data. The switch-on half was run twice, with the same result. No product code changed.

## The answer: no

Each case is a caller whose sign-in claim says `south` writing a record with `district: tx-desoto`, and, where marked, with no district at all.

### With the switch off (as shipped): the same as today, by design

The draft's promise is "switch off is today, cell for cell", and the sweep shows it on every case. A mismatched `district` is refused only where a rule calls `districtKeyIsCallers` (which does not read the switch: `parentContactLogs`, `presence`, `helpAcknowledgements`, `askTeacherQuestions`, `liveSpotlightFrames`, `teacherPreferences`), or where a key allow-list leaves `district` out (most `grades/*` subcollections, and every student update).

It is allowed (each proven in the emulator) on: `grades` create and update by a teacher; `assignments`; `studentSupportEvents`; `walkthroughSessions`; `liveSpotlightRequests` (a class teacher's create, a root update); `pathHistory`; `studentResponseCheckpoints`; `studentWorkspaceDrafts`; `assignmentAuthoringDrafts`, `assignmentQuestionReviews`, `assignmentReviewScreenshots`; `modelingLabDefinitions`; `examQuestionBank`; `gradeTransferSnapshots` create; `grades/*/responseDetail`; `grades/*/scratchpads`. A record with no `district` is accepted on the same paths, and the server treats an unstamped record as the home district.

### With the switch on: closed on every district record, with four gaps

`recordInCallerDistrict` with `districtUnchanged` refuses a mismatch on every top-level district record. Still allowed:

| Path | What gets through | Why |
|---|---|---|
| `grades/{id}/responseDetail` (create, the teacher of record) | `district: tx-desoto` | The parent's district is checked (`rosterInCallerDistrict`); the new document's own `district` key is not. Updates are refused. |
| `grades/{id}/scratchpads` (create, the student) | the same | the same |
| `settings/{the seven teacher-managed documents}` | create, and an update that changes `district` | No district check; shared by design (scope `districtSettings`), already open in the enforced isolation matrix. |
| `pathQuestionBank` | the same | No district check; scope `platform`. |
| `helpAcknowledgements` | a create with **no** district (a mismatch is refused) | The rule has `districtKeyIsCallers` but not `recordInCallerDistrict`. A `set()` without the key also drops an existing stamp. |

## Why it matters

The server takes a record's own `district` as the truth, and a teacher can set it on `grades` and `assignments` today:

- `withRecordDistrict` (`functions/lib/districtRequest.js:305-317`) runs these triggers as requests of the record's district: `syncGradeToClassroom` and `syncSectionGradeToClassroom` on `grades/{id}`; `queueReleasedAssessmentGrades`, `absorbSharedStudentControls`, `expediteCheckpointsOnSectionClose` and `shadowAssignmentKeys` on `assignments/{id}`. An unstamped record runs as the home district (`:314`).
- With `scopeJobWalks` on, scheduled job walks select by `where('district', '==', …)`, the client-writable `studentResponseCheckpoints` and `presence` among them.
- The pilot report gatherer counts a record by its own `district` (R3).

With one district and every switch off, nothing changes today. It becomes real with the second district.

## What the server trusts before the rules are on

The lead's decision (2026-12-12): the draft keeps "switch off is today". The window is closed by order and by counting instead. No second district record is active before the rules go on, and before each switch the readiness report must show zero records whose `district` is not a known district. Below is every reader of a client-writable record's own `district` on this branch at `be4ad4949`, and the worst a teacher or student can do by writing a wrong or missing value while only one district exists.

**Who can write a wrong value today:** a teacher, on `grades` rows (create, or update as teacher of record), `assignments` and the 15 other paths listed above. A student cannot on their own `grades` row, and `presence` takes only the caller's own claim or none. A **missing** value is read as the home district everywhere (`withRecordDistrict`, `functions/lib/districtRequest.js:314`; the stamp; the readiness rule), so leaving it out does nothing while one district exists. Only a **wrong** value matters.

| Reader | What it reads | Switches as shipped (all off) | Once `requestDistrictFromAccount` (and `stampNewWrites`) are on, one district |
|---|---|---|---|
| `withRecordDistrict` (`functions/lib/districtRequest.js:305-319`), on **six triggers over client-writable records**: `syncGradeToClassroom` and `syncSectionGradeToClassroom` (`grades/{id}`); `queueReleasedAssessmentGrades`, `absorbSharedStudentControls`, `expediteCheckpointsOnSectionClose`, `shadowAssignmentKeys` (`assignments/{id}`) | the record's `district` after the write, else before; else home. A value naming no district is taken as is: nothing marks it unknown. | **Nothing.** The request's district is set, but `requestDistrict()` ignores it and answers the home district (`districtTenancy.mjs:405-406`). The district guard only counts the trigger's reads as "another district" in its summary; it refuses nothing. | **A trigger can be made to fail, or to mis-file what it writes, for the teacher's own records only.** The trigger runs as the written district: a derived write is stamped with it (left out of the district's export, which then reports itself incomplete), or is refused as "belongs to another district" where the derived record already holds the home stamp (`stampDistrict`, `districtTenancy.mjs:366-378`). That stops Classroom passback for that student, the released-grade queue or key shadow for that assignment. Settings fall back to the shared document (logged, not refused). |
| The same wrapper on `archiveStudentPresenceSession` (`presence/{id}`) and `updateMyMathPathMasteryFromEvidence` (`grades/{id}/evidenceEvents`) | the same | Nothing. | Not reachable: `presence` accepts only the caller's own claim or none (`districtKeyIsCallers`), and `evidenceEvents` is written by the server only. |
| Scoped job walks (`jobWalkDistrict`, `scopeJobWalks` off as shipped). **Corrected at spine `4863a2162`: 13 walks.** Nine walk server-only collections (`classroomLinks` twice, `liveChallengePrivate`, `liveChallengeMatchResults`, `examSessions`, the classroom push queue, `disciplineIncidents`, `weeklyPathClassroomConfig`, `teamsSyncClasses/*/mirror`). **Four walk collections a browser creates:** `studentResponseCheckpoints` (`finalizeStudentResponseCheckpoints`), `presence` (the presence archive), `askTeacherQuestions` (expiry), `liveSpotlightFrames` (expiry) | `where('district', '==', …)`, which also skips a record with **no** district | Not used. | **A missing value is not harmless here.** The app writes no `district` on any of the four, so every new record a browser creates is unstamped and no scoped pass finds it: no deadline finalize, no presence archive, no question expiry, no frame deletion (a retention problem). `jobWalksReadiness` counts unstamped walked records only when the switch goes on, not afterwards. A wrong value a student writes on their own checkpoint (allowed while the rules switch is off) hides it from finalize too. So `scopeJobWalks` must not go on before client-created records in these four are stamped from their anchor (with the export lane, as decided). |
| The district export and the contract-end purge (`scripts/lib/districtExport.mjs`, `scripts/lib/districtPurge.mjs`) | the record's `district` | **Fails closed.** A record stamped with another district is never taken, and under `--assume-single-district` it proves the assumption false: the export is incomplete, and the purge refuses an incomplete export. So one wrong stamp on a teacher's own row stops the district's export and purge until it is found. Nothing leaks, and nothing is purged wrongly. | The same. |
| The district guard's read counts (`functions/lib/districtGuard.js:189`) | the read record's `district` | A count only: "other district" instead of "same district". | The same. |
| The pilot report gatherer (on the report lane, not on this branch) | the record's own `district` (R3) | Latent: loaded by nothing. | The lead has decided it will trust only the server-written pilot record and rosters. |

**What this decides.** While one district exists, no reader lets a wrong value reach another district's data or another teacher's students. The worst cases are a teacher stopping their own Classroom passback (only once `requestDistrictFromAccount` and `stampNewWrites` are on), and a teacher stalling the district's export and purge (fail closed, visible). Both are caught by the lead's readiness count, if it counts records whose `district` is not a known district, as decided. One cheap hardening before `requestDistrictFromAccount` goes on: `withRecordDistrict` should treat a record naming a district that is not in `districts/` as unknown (refused and logged, as a callable with an unknown claim is), or take the district from the roster row or the class rather than the record. Correction (spine `4863a2162`): four scoped walks read collections a browser creates, and a scoped walk skips unstamped records, so those four need their records stamped from an anchor before `scopeJobWalks` goes on (see the walks row).

## Smallest fixes

1. **`responseDetail` and `scratchpads`:** in `rosterInCallerDistrict`, also require on create that `request.resource.data.get('district', null)` is null or the caller's district. One change covers every `grades/*` subcollection.
2. **`helpAcknowledgements`:** add `&& recordInCallerDistrict()`, as every other district record has.
3. **`settings` and `pathQuestionBank`:** refuse a `district` key there, so no reader can mistake one for a district record, or list them as a reviewed exception.
4. **A standing test:** a client-set district sweep in `tests/rules/` that every client create and update refuses a mismatched `district` with the switch on. No rule calls `districtUnchanged()` directly, so a new rule written without `recordInCallerDistrict` or a parent check reopens this, and the isolation matrix cannot see it: it tests district B acting on district A's records, never district A writing another district's value.
5. **With the switch off (the lead's decision):** refusing there means `districtKeyIsCallers` on every create and update. Today's sign-ins carry no district claim, so that refuses any client write carrying `district`, which breaks `stampNewWrites` until claims are issued. The other way: keep "closed only with the switch on", and until then the server stops treating a client-writable record's `district` as proof (`withRecordDistrict` on `grades` and `assignments`, the pilot gatherer).

**Also:** a student cannot stamp their own `grades` row (`studentCreateFields` has no `district`), so with the switch on a student cannot create their own row at all. Probably intended; to confirm.
