# An assignment's district when it is in no class (design only, 2026-12-21)

**In short.** Readiness line 22 holds R7 (`knownDistrictsFromRecords`) while any assignment is in no class. An assignment in no class is a library item, a server content release, or one whose classes were all removed. Under R7, the four assignment triggers refuse it, because nothing the server trusts says its district. There are three ways out. This note recommends the third: **once the two-district rules are enforced, the assignment's own `district` field is that proof.** The enforced rules let a browser create an assignment only with the caller's own district, and update one only if it already carries the caller's district and keeps it. The server stamps its own writes. That needs no new trigger type, no new field and no change in the browser. It changes one function, behind R7, which is off as shipped. Enforcement (January order step 6) already comes before R7 (step 8).

Line numbers are at R4 `ae595a3c3a` (R1′–R4 on main `e281c2f33`, with LINE23).

## 1. Every path that writes an assignment, and who the server can prove wrote it

**No path writes an owner onto an assignment.** No browser or server write puts `teacherEmail` or `ownerEmail` there (`functions/shared/assignmentAnchors.mjs:36`). Ownership comes only through `assignedClassIds` and the class. The rules check no email on create or update. Any account whose role claim is teacher may create or update any assignment (`firestore.rules:2117-2124`).

**Browser writes.** The rules know the signed-in caller. An `onDocumentWritten` trigger does not.

| Where | What | Can leave it in no class |
| --- | --- | --- |
| `src/app/teacher/workspaceAssignmentActions.js:600` | create: Pre-Flight save. Imports, AI-authored drafts and assigning a library item all end here | yes: library mode (`:580`) writes `assignedClassIds: []` |
| `…workspaceAssignmentActions.js:1244` | create: Duplicate | always (`assignedClassIds: []`) |
| `…:886` (edit setup), `:1501` (Dates & Classes) | update | can save `[]` (no guard found) |
| `…:1166`, `:1191` (question editor), `:1337` (repair from library); `dolClassControls.js:43, 160, 203, 371`; `assignmentLibraryControls.js:37, 59, 134, 268`; `warmupSectionControls.js:135, 209`; `liveChallengeService.js:67` | update | keep what is there |
| `src/app/teacher/useTeacherRosterData.js:161`, `src/platform/assignments/assignmentRuntimeRepairPersistenceStore.js:73` | update, automatic (no click) | keep |

**Server callables.** The function knows `request.auth`.
- `functions/authoringFunctions.js`:
  - `createAssignmentContentVersion` creates a content release at `:1640`, always with `assignedClassIds: []` (`functions/lib/assignmentContentVersion.js:47`). It is stamped with the request's district (`districtStamp`).
  - Updates: `:378`, `:866`, `:1150`, `:1462`, `:1655`, `:1661`.
  - `manageAssignmentLifecycle` archives at `:1987` and `:1999` (the only writer of `archivedBy`) and deletes at `:2086`. For an item in no class, any teacher passes (`functions/functionsCommon.js:1380`).
- `functions/testCycleFunctions.js:4580, 4899, 5045, 5083, 5390`. The two audience updates at `:5045` and `:5083` only add classes.
- `functions/classroomFunctions.js:1267`, `functions/gradingFunctions.js:168`, `functions/accountsFunctions.js:1536, 2325`. The student-controls and late-pass stores in `functions/shared/` write per-student fields only.

**Triggers, scheduled jobs and scripts.** These are the server itself, with no user.
- `absorbSharedStudentControls` (`functions/accountsFunctions.js:1990`) mirrors per-student fields. With stamping on, it stamps a missing district from the classes (`functions/lib/districtRequest.js`, `stampFromAnchor`).
- The search found no scheduled job that writes assignments.
- Scripts: `scripts/recovery-v2-upgrade.mjs:254`, the district backfill (`scripts/lib/districtBackfill.mjs:413`) and the purge.

## 2. The three ways out

**(A) Triggers that see their writer (`onDocumentWrittenWithAuthContext`).** The family is named this way in firebase-functions 5.1.1, not "WithAuthData" as R2's notes say; that is corrected at the re-cut.
- *What changes:* the four triggers move to the auth-context form. A function's event type cannot be changed in place (not verified here), so in practice that means four new functions and four deleted ones in one release.
- *What a library item gets:* its writer's district, if the event names a Firebase user. The SDK's declared principal types are `service_account`, `api_key`, `system`, `unauthenticated` and `unknown` (`firestore.d.ts:19`). None is a signed-in end user, so it is not shown that a teacher's uid arrives at all. A server write arrives as a service account and says nothing about any district.
- *Existing records:* an unstamped assignment in no class still needs its district from the backfill before R7. That is the same one-collection job as (C).
- *Cost per write:* an Auth lookup and a staff-record read for each trigger run, cached a minute. It is four triggers on every assignment write.
- *What could go wrong:* the end user is not identified, and an emulator may not supply the auth context (neither is verified). A redeploy that renames four triggers has a window in which old and new both run, or neither does.

**(B) A server-written or rules-pinned author on every save.**
- *What changes:* a new field, for example `createdByUid`. On create it is pinned by the rules to the caller, kept unchanged on update, and written by each server create. A truly server-written author would mean moving the two browser creates and about twenty browser updates into callables.
- *What a library item gets:* its author's staff record's district, one more read.
- *Existing records:* their author cannot be told for an item in no class: `archivedBy`, `lifecycleHistory` and `recoveryContent.history` are sometimes there, never always. So the same backfill with `--district` is still needed, plus a field that old records never get.
- *Cost per write:* nothing in the rules. A staff-record read per trigger run, cached.
- *What could go wrong:* a save path left out writes no author, and every trigger on it is refused. It takes rules, browser, server and data together.

**(C) The record's own district, proved by the enforced rules (recommended).**
- *What changes:* only `assignmentAnchorsDistrict` (`functions/lib/districtRequest.js`). With R7 on, an assignment in no class runs as its own `district` when all of these hold:
  - the rules' flag reads enforced;
  - that district is known to the server;
  - every named teacher who gives a district agrees.
  Otherwise it is refused, as now. With R7 off, nothing changes.
- *Why it is proof:* under the enforced rules (`firestore.rules.district-draft:132-151, 2270-2277`):
  - a browser create must carry the caller's district;
  - an update must find the caller's district already stored and keep it unchanged (which also closes the gap where a `district: deleteField()` passes the shipped rules);
  - a server write is stamped from its request (R1).

  Before enforcement only one district is active (line 20), and even the shipped rules accept a `district` key only if it equals the caller's claim (`firestore.rules:134-141`).
- *What a library item gets:* the district its creator wrote under.
- *Existing records:* one collection, `assignments`. While there is one district, the backfill run with `--district` stamps every assignment in no class (`scripts/lib/districtAnchors.mjs` lists them; R2's notes). It is proved complete when line 3 reads none without a district for `assignments` and line 22 reads 0 for "with no district either", both in a report counted after enforcement.
- *Cost per write:* no browser cost (the enforced rules already read the flag). One read of the flag for each trigger run, which can be cached for a minute.
- *What could go wrong:*
  - The flag turned off after R7: the trigger must read it every time (or within its cache), and refuse when it is not enforced.
  - A server path that rewrites a whole assignment without stamping would drop its district, and the trigger would then refuse it, as now. Each server create is believed stamped, but that is not verified path by path.
  - A record written wrongly before enforcement could carry a wrong district. Only one district is active then, so that is the active one.

## 3. Recommendation, and the slices

Take (C). Each slice is identical to main while its switch is off.
1. **The server reads the record's own district under R7** (`assignmentAnchorsDistrict`, behind `knownDistrictsFromRecords`, plus the flag read, cached). Tests:
   - each of the four triggers, through their twins with main's switches;
   - enforced and not enforced;
   - a district unknown to the server;
   - a disagreeing teacher still refused;
   - mutations.
2. **Line 22 judges what R7 then needs.** Under R7 it is NOT READY while the flag does not read enforced, or while any assignment in no class has no district. An assignment in no class that carries a district no longer holds R7. Readiness tool only.
3. **The runbook.** At January step 8(b), before the second district's record, the backfill is run with `--district` for `assignments`, then counted again until line 22 reads 0. Docs only.

(A) and (B) are not needed for R7, because (C) gives the same proof with less. Keep (B) in mind if the owner ever wants an author shown on an item.

## 4. What is verified, and what is not

**Verified in code here:**
- the rules text (shipped and draft) quoted above;
- the January order (enforcement at step 6, R7 at step 8);
- that no path writes `teacherEmail` or `ownerEmail`;
- the library and duplicate creates with `[]`;
- the content release with `[]`, stamped;
- `manageAssignmentLifecycle`'s rule for an item in no class;
- the SDK's declared principal types;
- R2's current refusal under R7.

**Not verified:**
- whether an auth-context event names a Firebase user, and whether the emulator supplies one;
- whether a function's event type can change in place;
- that every server write keeps or stamps the district;
- whether Dates & Classes or edit setup can really save an assignment that had classes with none (the UI was not traced);
- that the content release carries none of its source's `archivedBy`/`lifecycleHistory`;
- every file under `functions/lib/`. The inventory came from searches, so a write through a reference passed from elsewhere could be missing.

Nothing here was run against any Firebase project.

## Also asked: with R5 (`claimRequired`) on, can an administrator with no staff record sign in?

**No.** `isAuthorizedTeacher` lets the root administrator's address through with or without a staff record (`functions/accountsFunctions.js:82`). `resolveSignedInRole` then reads the record and asks it for a district (`accountDistrictId`, `functions/shared/districtTenancy.mjs:297`). With claimRequired on, no record, a record with no district, or one naming another district is refused: "This account is not assigned to a district." The district on their token is not consulted. `tests/platform/signInUnderClaimRequired.test.mjs:115` pins it. The same holds for any address on `INITIAL_TEACHER_EMAILS` with no staff record (`functions/lib/auth.js:153`).

**Line 6 does not cover it.** The claims pass counts an account whose claim already names the district as labelled before it reads the record (`accountClaimVerdict`, `scripts/lib/districtClaimsBackfill.mjs:86`). An account with no claim and no record is counted "no record", which never makes line 6 NOT READY.

**The readiness line belongs in this tool, and is built:** line 23, "the root administrator's staff record exists and carries this district" (in R2 of `slice-patches/recut-f3156b0b3/`). It is NOT READY once claimRequired will be on, and the address is never printed. The bootstrap addresses (`INITIAL_TEACHER_EMAILS`, an environment variable of the deployed functions, which the tool cannot read) are covered two ways: once signed in, each is a staff account, and line 24 ("every staff account's own staff record carries this district") judges its own record; before a first sign-in, January step 7's hand check confirms each has a stamped staff record.
