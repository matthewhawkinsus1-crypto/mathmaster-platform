# A browser can set a record's district: what the draft rules refuse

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

## Smallest fixes

1. **`responseDetail` and `scratchpads`:** in `rosterInCallerDistrict`, also require on create that `request.resource.data.get('district', null)` is null or the caller's district. One change covers every `grades/*` subcollection.
2. **`helpAcknowledgements`:** add `&& recordInCallerDistrict()`, as every other district record has.
3. **`settings` and `pathQuestionBank`:** refuse a `district` key there, so no reader can mistake one for a district record, or list them as a reviewed exception.
4. **A standing test:** a client-set district sweep in `tests/rules/` that every client create and update refuses a mismatched `district` with the switch on. No rule calls `districtUnchanged()` directly, so a new rule written without `recordInCallerDistrict` or a parent check reopens this, and the isolation matrix cannot see it: it tests district B acting on district A's records, never district A writing another district's value.
5. **With the switch off (the lead's decision):** refusing there means `districtKeyIsCallers` on every create and update. Today's sign-ins carry no district claim, so that refuses any client write carrying `district`, which breaks `stampNewWrites` until claims are issued. The other way: keep "closed only with the switch on", and until then the server stops treating a client-writable record's `district` as proof (`withRecordDistrict` on `grades` and `assignments`, the pilot gatherer).

**Also:** a student cannot stamp their own `grades` row (`studentCreateFields` has no `district`), so with the switch on a student cannot create their own row at all. Probably intended; to confirm.
