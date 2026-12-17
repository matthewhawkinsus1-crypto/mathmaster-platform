# Real-shape sweep: what decides a district, against what the app really writes

**Status:** findings only. Read-only; nothing here is fixed. Fixes are proposed, not written, until the lead answers.
**Asked by:** the spine lead, 2026-12-15, after the bot review of #791 found that `anchorsOf` read `ownerEmail` /
`teacherEmail` on assignments while the publish path writes neither (being fixed as K2; assignments' own anchors
are left out here).
**Read on:** the spine, `claude/district-platform-phase2` at `92b450059`. Every `file:line` below is at that commit.

## The question

For every place the server or a script decides a district, a scope or an anchor from a record's fields with a
tenancy switch on, which fields does it read, and does every REAL record carry them? Real means what the browser
write sites in `src/`, the callables and triggers in `functions/`, the scripts, and the rules' allowed keys
produce, not what the test fixtures hold.

Sites covered: `withRecordDistrict`, `withCallerDistrict` and the sign-in paths, `listingDistrictFor`, the stamp
(`districtStampFor`) and the creation stamps, the scoped job walks, `scripts/lib/districtAnchors.mjs` and the
backfill and readiness tools, and the export, purge and account-purge scopes.

**How it was checked.** Four read-only passes, one per area, each tracing every field to its writers. The findings
marked **(re-read)** were then read again at the lines given, by hand, before this page was written; the others
rest on one pass's reading and should be re-read before they are fixed.

## The ranking, by what would break first

"First" means the earliest switch or step at which it bites. Four groups, in that order:

- A. With **one district**, as soon as `requestDistrictFromAccount` / `stampNewWrites` go on.
- B. A **plan precondition** that cannot be met as designed. Readiness fails safe; nothing breaks, but a switch
  can never go on.
- C. With a **second district**.
- D. In the **operator tools**: the backfill from anchors, the export and the purges.

Inside each group, a wrong district or a wrong deletion ranks above a refusal, and a refusal above a silent
leftover.

### A. One district, the first switches

**A1. Unstamped classes vanish from a teacher's class list, and their grade triggers are refused (re-read).**
- **What it reads:** with `requestDistrictFromAccount` on, `listClasses` asks `loadClasses(db, district)`, which
  is a `where("district", "==", …)` (`functions/functionsCommon.js:646-650`, `functions/lib/districtReads.js:21-29`).
  The grade triggers take a student's district from `grades.classId → classes/{id}.district`
  (`functions/lib/districtRequest.js:440-446, 530-539`).
- **Who writes it:** `classes.district` is written only by the server, and only with `stampNewWrites` on
  (`functions/accountsFunctions.js:1133, 1218, 1262`). Every class saved before then has none until the backfill.
- **Absent:**
  - The class is silently left out of the listing.
  - The grade trigger is refused and logged, not run (`districtRequest.js:535-539`). There is no single-district
    fallback.
- **Readiness does not cover it.** Line 13 judges unstamped classes only under `claimRequired`
  (`scripts/lib/districtReadiness.mjs:391-407`). Line 3's count is judged only for `stampNewWrites`,
  `scopeJobWalks` and the rules' flag (`:36-41`). Nothing ties `requestDistrictFromAccount` to stamped classes.
- **Proposed fix:**
  - Readiness: classes (and `classJoinCodes`) with no district are NOT READY once `requestDistrictFromAccount` is
    to go on.
  - Runbook: backfill `classes` and `teacherDirectory` before that switch.

**A2. A teacher's own staff record is stamped from its own absence.**
- **What happens:** `resolveSignedInRole` re-writes `teacherDirectory/{email}` through `stamp(...)`
  (`functions/accountsFunctions.js:376`). The request district it stamps was decided from that same record
  (`accountDistrictId`, `functions/shared/districtTenancy.mjs:280-284`). A record with no district gives the
  current district (re-read).
- **Effect:** with one district that is right. A teacher who belongs to a later district and signs in before their
  record is stamped gets the current district written onto their record for good.
- **Proposed fix:** do not stamp a staff record from a district decided by that record's own absence. Leave it
  unstamped and count it, or refuse until the record is stamped.

### B. A plan precondition the design cannot meet

**B1. The creation stamps do not survive the browser's next save. `scopeJobWalks` can never go on as planned
(re-read). This bears on slice J.**
- **The writes:** three of the four browser-created collections are rewritten whole on every save, with no merge:
  - presence: a heartbeat `setDoc` (`src/App.jsx:3294-3304`);
  - checkpoints: a `transaction.set` on every revision (`src/app/student/studentOutbox.js:124-134`);
  - spotlight frames: a `setDoc` on every frame (`src/app/student/useStudentSpotlight.js:49-56`).
- **Why the stamp is lost:** the rules accept a whole save with no `district` key
  (`firestore.rules:77-83`, `browserDistrictKeyAllowed`). So the district `stampCreatedRecord` put there on create
  is gone at the next heartbeat, revision or frame. The saves carry `district` only behind
  `__BROWSER_CARRIES_DISTRICT__` (off, `src/platform/district/browserCarriesDistrict.js:43`), and only when the
  token has the claim (`issueDistrictClaim`, off).
- **askTeacherQuestions** is updated, never rewritten, so its stamp holds.
- **What the plan assumes:** the `scopeJobWalks` comment names the creation stamps as what makes the switch safe
  (`functions/shared/districtTenancy.mjs:112-119`). The backfill already lists these collections as written whole
  (`scripts/lib/districtBackfill.mjs:110-113`), and runbook line 15 has their backfill wait for the browser to
  carry its district. The creation stamp was added later, without that.
- **What protects production today:** readiness line 11 counts a record with no district older than its job's
  period as overdue (`scripts/lib/districtUnwalkedRecords.mjs:72-93`). A live presence, a revised checkpoint and a
  republished frame all count, so the line fails safe and stays NOT READY while students work. Nothing is lost
  silently; the switch simply cannot go on.
- **If it went on anyway:**
  - a revised checkpoint is never finalized (`functions/gradingFunctions.js:425`);
  - a killed tab's presence is never expired or archived (`functions/platformFunctions.js:163`);
  - a spotlight frame is never deleted, and it carries a student's work (`functions/lib/liveSpotlight.js:18`).
- **For J:** on its own, J does not unlock `scopeJobWalks` for presence, checkpoints or frames. It does for
  askTeacherQuestions. The owner's decision on function list 1 should be made knowing that.
- **Proposed fix, one of:**
  - (a) the stamp triggers fire on `onDocumentWritten` and re-stamp when `district` is missing (more invocations,
    so more billing, than J's create-only triggers);
  - (b) `jobWalksReadiness` requires `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim` before `scopeJobWalks`,
    and the plan moves the switch after the browser carries its district;
  - (c) the three writes become merges, which keep a stamp the browser does not send.
  - (b) is the smallest and matches runbook line 15. (c) changes what a teacher's screen shows only if a field is
    ever removed by a save; it needs its own check.

### C. A second district

**C1. The Math Path mastery trigger always runs as the current district (re-read).**
- **What it reads:** `updateMyMathPathMasteryFromEvidence` fires on `grades/{studentId}/evidenceEvents/{eventId}`
  under `withRecordDistrict` (`functions/mathPathFunctions.js:3608-3610`).
- **Why it is never there:** an evidence event is a subcollection document, so it is never stamped
  (`placeIsStamped`, `functions/shared/districtTenancy.mjs:364-368`). Its writers all go through `stamp(...)`
  (`functions/gradingFunctions.js:395, 947`), which skips it, and `liveChallengeFunctions.js:2541`. Browsers cannot
  write it (`firestore.rules:1099`). `anchorsOf` answers only two-segment paths
  (`functions/lib/districtRequest.js:440-442`).
- **Absent:** the wrapper falls back to the current district (`districtRequest.js:514`).
- **Effect:** for a second district's student, the mastery profile, history and applications are either stamped
  as the first district's, or the stamp refuses a stored record of the other district and the update is lost.
- **Fixtures that hide it:** they seed the event with a `district` no writer produces:
  - `tests/integration/recordDistrict/recordDistrict.test.mjs:155-157` (the case expects `ranAs` the other
    district, `:324`);
  - `tests/platform/districtWrappedMathPath.test.mjs:141-142`.
- **Proposed fix:** anchor `grades/{id}/**` triggers through the parent `grades/{id}` row's class, as `anchorsOf`
  does for `grades/{id}`.

**C2. The presence archive takes its district from the presence record.**
- **What happens:** `archiveStudentPresenceSession` runs under `withRecordDistrict` on a deleted presence record
  (`functions/platformFunctions.js:137`). Per B1, that record has no district after any heartbeat, so the
  session summary is stamped as the current district's (`:110, :125`).
- **Fixtures:** `recordDistrict.test.mjs:160-162` and `tests/platform/districtWrappedFunctions.test.mjs:167-168`
  seed a stamped deleted presence.
- **Proposed fix:** anchor presence by its student: document id → `grades` → class.

**C3. A student caller and the same student's triggers are decided by different fields.**
- **Caller:** decided by the roster row's own `grades.district` (`accountRecordPathFor` / `accountDistrictId`,
  `functions/shared/districtTenancy.mjs:471-478, 280`), current when absent.
- **Triggers:** decided by the class anchor.
- **Who writes `grades.district`:** a teacher's or the root administrator's browser can write it today. The grades
  update rule has no district guard (`firestore.rules:928-938`, re-read); the guard is in the rules draft's later
  step.
- **Proposed fix:** decide a student caller from `classIdsOfStudent → classes.district`, as the triggers do. Keep
  `grades.district` as a cross-check that refuses on disagreement.

**C4. Weekly Path goals are stamped as the current district.**
- **What happens:** `recordWeeklyPathClassWeekGoals` runs on `settings/weeklyPathGoals`, a singleton that is never
  stamped (`functions/mathPathFunctions.js:3597`). Each class's goal is therefore stamped as the current district.
  This is documented as intended for one district, and wrong for a second district's classes.
- **Proposed fix:** stamp each goal with its class's district.

### D. Operator tools

**D1. Wrong deletion: `purge-students --assume-current-district` takes every unstamped roster row as the named
district's (re-read).**
- **What it does:** `studentsInScope` keeps an unstamped row whenever `assumeCurrent` is set
  (`scripts/lib/studentPurge.mjs:137-145`). `districtCheck` checks only that the district is in the program's list
  and that its record is active or missing (`:179-191`). Nothing checks that the named district IS the current one,
  or that no other district has a record.
- **Why nothing else catches it:** `checkClasses` catches a student only when their class is stamped as another
  district (`:150-158`), and with stamping off no class is. A row with no `classId` gives no class at all.
- **Effect:** naming a second district with the flag, once its record exists, would plan the first district's
  unstamped students for deletion.
- **Compare:** the district purge does refuse this (`scripts/lib/districtPurge.mjs:172, 298-301`).
- **Proposed fix:** refuse `--assume-current-district` unless the named district is `resolveDistrictProfile().id`
  and no other district has a record.

**D2. Conditional wrong deletion.**
- **What happens:** writers that call `districtStampFor()` with no caller stamp the current district whenever
  `requestDistrictFromAccount` is off (`functions/shared/districtTenancy.mjs:259-264`). Examples are
  `adminAuditLog` (`functions/functionsCommon.js:653`) and `studentAliases` (`functions/accountsFunctions.js:315`).
- **Effect:** if `stampNewWrites` were on with two districts and `requestDistrictFromAccount` off, the first
  district's purge would take the second's audit entries and aliases. Only the readiness report stands in the way.
- **Proposed fix:** the district record writer refuses a second active district while that combination holds.

**D3. The backfill from anchors lists every assignment authoring draft as missing (re-read). This is K2's class
exactly.**
- **What it reads:** `ANCHOR_ROWS.assignmentAuthoringDrafts` reads top-level `ownerEmail` and `ownerUid`
  (`scripts/lib/districtAnchors.mjs:95`).
- **Who writes it:** the only writer nests both under `authoringReview`
  (`src/platform/preflight/incompleteAssignmentDraft.js:101-105`). The rules check the nested path
  (`firestore.rules:2327-2340`).
- **On every real record?** No real record has ever had the top-level fields.
- **The test that hides it:** `tests/platform/districtBackfillAnchors.test.mjs:84-93` builds each record from
  `ANCHOR_ROWS` itself, so a wrong field name cannot fail it.
- **Proposed fix:** read `authoringReview.ownerEmail` / `authoringReview.ownerUid`, and build the test records with
  the real builder (`buildIncompleteAssignmentDraftRecord`).

**D4. Rows that point at an assignment fail on library and deleted assignments.**
- **The rule:** an assignment anchor with `assignedClassIds: []` gives no classes (`districtAnchors.mjs:237-239`),
  and the record's own owner anchors are not used instead (`ownerOnlyWhenNotFound` covers not-found only, `:252`).
- **Collections it hits:**
  - `assignmentQuestionReviews`: for library assignments by the rules' own comment, `firestore.rules:2343-2346`.
  - `modelingLabDefinitions`: duplicated for unassigned library items, `src/app/teacher/workspaceAssignmentActions.js:1341,
    1358`; immutable and undeletable, `firestore.rules:2550-2556`.
  - `assignmentReviewScreenshots`.
  - Every one of these, plus drafts and checkpoints, once its assignment is deleted: the delete cascade does not
    remove them (`functions/authoringFunctions.js:2050-2095`).
- **Effect:** most of these collections would be listed missing.
- **Proposed fix:** where the row carries an owner, take an assignment's no-classes or not-found as owner-only;
  report library labs as their own category.

**D4, as written (the lead's rules and option 2, 2026-12-16).** In `scripts/lib/districtAnchors.mjs`:
- **Library or deleted assignments:** such an assignment, carrying no district of its own, is set aside.
  - Reviews and screenshots are decided by their owner (`ownerOnly`).
  - Checkpoints, drafts and frames are decided by their student (`assignmentGone`).
  - Labs are listed apart (`labWithoutClasses`) and never stamped. The run does not stop on them, but each one still
    blocks the completeness count before a second district: `modelingLabDefinitions` is in `backfillPlan()`, so
    `countAllCollections` counts the lab as `none`; readiness reads "backfill modelingLabDefinitions: NOT READY";
    `completenessProblems` ("Records without a district remain", `districtCompleteness.mjs:67-68`) makes
    `districtRecordWriter` refuse the second district's record at step 8; and after enforcement no teacher's browser
    can read an unstamped lab. To clear one: delete the lab, or give its library assignment a district and re-run.
- **A library assignment that carries its own district** decides with it (`libraryOwnDistrict`).
  - This rests on the rules holding a browser to its own district on that field, on create and on update:
    `firestore.rules`, `match /assignments/{assignmentId}`, `allow create` and `allow update` each end in
    `browserDistrictKeyAllowed()`. That check takes the caller's claim (`callerDistrict()`) and lets an update keep
    only the stored value; enforcement freezes it.
  - It rests on F1 as well as on the rule: `browserDistrictKeyAllowed` pins the WRITER's district, not the owner's,
    and before enforcement any teacher may update any assignment. So the reading holds only because no second
    district's records exist before step 6; after it, `recordInCallerDistrict` closes the gap.
  - It never overrides an owner or a placed student who disagrees.
- **The fallbacks never chain:** a student in no class with a gone assignment, or one following only a library
  district, is listed with a note.

**D5. A student in no class lists every one of their records in all ten student-anchored rows.**
- **What it reads:** the student anchor is the roster row's current `classId` only
  (`functions/shared/rosterMembership.mjs:22-25`, `districtAnchors.mjs:146-151`). It returns before the record's
  own `classId` / `originClassId` / `originTeacherEmail` are tried (`:232-233`).
- **Real rows with no class:**
  - students removed from their class (`functions/shared/classModel.mjs:197-201`);
  - accounts retired by a merge (`functions/shared/studentAccountMerge.mjs:750, 780`);
  - rows a teacher creates before placing the student (`firestore.rules:939-940`);
  - legacy period-only rows (`functions/accountsFunctions.js:489-492`).
- **Largest share:** `studentSupportEvents` and `parentContactLogs`, the history of withdrawn students.
- **Proposed fix:** when the student gives no classes, fall back to the record's own class or staff anchors, and
  count those separately.

**D6. Smaller anchor findings.**
- **The connection probe:** `grades/test_connection` is never skipped in anchors mode, so the `grades` run can
  never say COMPLETE. The typed run skips it (`scripts/lib/districtBackfill.mjs:192-194`).
- **Revoked teachers:** a revoked teacher's disabled account gives no anchor (`districtAnchors.mjs:176`).
  `teacherPreferences` and `assignmentReviewScreenshots` would list it, while the staff anchor still resolves the
  same teacher.
- **The root administrator:** work done in another district gives "anchors disagree", because there is one root
  record for every district.
- **The anchors themselves:** `classes` and `teacherDirectory` have no anchor row. Once a second district's record
  exists, both runs refuse them, so any class or staff record left unstamped then can never be stamped by the
  tools.
- **Proposed fix:** skip the probe as the typed run does. Look up `teacherDirectory` by its stored `uid` for
  revoked teachers. Make "classes and staff fully typed-backfilled" a hard step before the second district's
  record.

**D7. A purge matched by stamped district can never finish.**
- **Never stamped:**
  - District `settings/*` documents (written by the browser with no district by design,
    `src/platform/district/districtSettings.js:67-68`).
  - `disciplineStatus/*` (`functions/lib/disciplineFormBatch.js:205`).
  - Unstamped `authThrottle` counters.
  - `rewardGrants` created by `scripts/grant-late-passes.mjs:157`.
  - Orphaned subcollection documents.
- **Effect:** each makes the stamped export incomplete (`scripts/lib/districtExport.mjs:296-307, 320-329`), and
  the purge then refuses (`scripts/lib/districtPurge.mjs:166, 308`). An unstamped record anywhere blocks every
  district's purge.
- **The completeness count disagrees:** `districtCompleteness` counts `backfillPlan()` only, which leaves out
  `settings` and `disciplineStatus` (`scripts/lib/districtCompleteness.mjs:42-46`). So it can say "no records
  without a district" while the export would refuse.
- **Proposed fix:**
  - Walk a district's own settings copies.
  - Classify the shared singletons as left behind on purpose.
  - Stamp what the late-pass script creates.
  - Report orphans on their own.
  - Build the completeness count from the export walk's own skip report.

**D8. Silent leftovers in the account purge and the class-scoped student purge.**
- **Account purge:** it matches a student's account as `student:` + the upper-cased roster id
  (`scripts/lib/districtAccountPurge.mjs:111-115, 146-151`). Students who sign in through an alias, or with a linked
  Google account, have other uids and are left (`functions/accountsFunctions.js:306-318, 542`).
- **Class-scoped student purge:** `--class` leaves out roster rows with no `classId` without saying so
  (`scripts/lib/studentPurge.mjs:145`).
- **Proposed fix:** match accounts on `claims.studentId` and the exported `studentAliases`. Refuse, or list, the
  in-scope rows with no class.

## Per collection: field read, writer, present on every real record, behaviour when absent

| Collection: field | Read by | Real writers | On every real record? | Switch on, absent |
|---|---|---|---|---|
| classes: `district` | listing, grade triggers, creation stamp, first link | server, with `stampNewWrites` | no, until the backfill | hidden from list; trigger refused; record left unstamped |
| grades: `classId` | grade triggers, creation stamp, anchors, readiness 12 | server only (rules freeze it on update) | no: removed, retired, unplaced, period-only rows | trigger refused; anchors list it missing |
| grades: `district` | student caller, sign-in | server stamp; teacher and root browser, unguarded | no | current district |
| teacherDirectory: `district` (id: lower-cased email) | staff caller, sign-in | server; ids consistent everywhere (`normalizeEmail`) | no, until the backfill | current district, then stamped permanently (A2) |
| presence / checkpoints / spotlight frames: `district` | scoped walks, presence archive | creation stamp, then a whole browser save with none | **no, lost at the next save** | walk skips; archive stamped current (B1, C2) |
| askTeacherQuestions: `district` | scoped walk | creation stamp; later updates keep it | yes, once stamped | — |
| grades/*/evidenceEvents: `district` | mastery trigger | **nobody** (subcollection) | **never** | current district (C1) |
| settings/weeklyPathGoals | weekly goals trigger | singleton, never stamped | never | current district, by design (C4) |
| assignmentAuthoringDrafts: `ownerEmail`, `ownerUid` | anchors | nested under `authoringReview` | **never at top level** | all listed missing (D3) |
| assignmentQuestionReviews, modelingLabDefinitions, assignmentReviewScreenshots: `assignmentId` | anchors | written reliably | yes, but library and deleted assignments | listed missing (D4) |
| studentSupportEvents, parentContactLogs, and 8 more: `studentId` | anchors | written reliably | yes; the student may be in no class | listed missing (D5) |
| teacherPreferences, assignmentReviewScreenshots: uid | anchors | written reliably | yes; revoked accounts disabled | listed missing (D6) |
| settings/*, disciplineStatus/*, authThrottle, rewardGrants (script) | stamped export and purge | never stamped | never | export incomplete; purge refuses (D7) |
| grades: `district` (purge) | `purge-students` | stamp only | no | taken as the named district's with the flag (D1) |

**Checked and found sound (negative results):**
- `teacherDirectory` ids are consistent across every writer and reader.
- Every `studentId` the anchors read is the roster id, not an Auth uid.
- `classIdsOfStudent` takes both string and number class ids.
- The four creation-stamped collections give their student id reliably: presence by document id; the others by
  `studentId`, which the create rules require and check.
- `askTeacherQuestions`, `helpAcknowledgements`, `liveSpotlightRequests`, `walkthroughSessions` and `pathHistory`
  are written with the fields their anchor rows read.
- The jobs that walk server-created collections all filter on a `district` every server create stamps. Records
  older than stamping are counted by readiness.
- `districts/{id}` records are written only by the record writer and are reliable.
- The data map's inventory covers every collection written in `src/`, `functions/` and `scripts/`.
- The account purge's teacher matching (`teacherDirectory.uid`) and its Classroom resource paths match their
  writers.

## Test fixtures no real write could produce

| Fixture | What it holds that no writer makes | Hides |
|---|---|---|
| `tests/platform/districtBackfillAnchors.test.mjs:84-93` | records built from `ANCHOR_ROWS` itself | D3, and any wrong field name in a row |
| `tests/integration/recordDistrict/recordDistrict.test.mjs:155-157`; `tests/platform/districtWrappedMathPath.test.mjs:141-142` | an evidence event with `district` | C1 |
| `recordDistrict.test.mjs:160-162`; `tests/platform/districtWrappedFunctions.test.mjs:167-168` | a deleted presence with `district` | C2 |
| `recordDistrict.test.mjs:451-454` | creation-stamp records with keys the rules refuse (`presence {status}`, `checkpoint {answers}`, `frame {frame}`, `question {question}`), never re-saved after the stamp | B1 |
| `tests/integration/districtJobs/districtJobs.test.mjs:287-300` | a stale presence, an expired frame (with a `classId` the rules refuse) and an active checkpoint, all carrying `district` | B1 |
| `districtJobs.test.mjs:869-889` | "browser creation" simulated as a delete of `district` plus a direct stamp, with no later save | B1 |
| `scripts/lib/districtTestFixture.mjs:108` | a subcollection document (`studentAccountMerges/…/parts/p-1`) with `district` | D7 (`districtExportPurge.test.mjs:107, 123` pass "complete" because of it) |
| `districtTestFixture.mjs` (missing) | no district `settings/*`, `disciplineStatus/*`, `authThrottle` or script-created `rewardGrants` record | D7 |
| `districtTestFixture.mjs:76, 78, 79, 80, 97, 98` | `classes.teacherEmail` (real: `teacherOfRecord`); an assignment with `classId` (real: `assignedClassIds`); `teacherDirectory` keyed by a non-email; `teacherPreferences` keyed by a non-uid with a key the rules refuse; `studentDirectory` keyed by id with `districtId`; `studentCredentials` with `pinHash`/`salt` | none of today's results, but each would give all-missing if reused for anchors |
| `tests/platform/creationStamp.test.mjs` | shapes fine; no case re-saves after the stamp | B1 |

**The common cause.** In every case the fixture was written from the reader's point of view: the field the code
reads was put on the record. Each fixture is fixed the same way: build it with the real writer's own function,
or copy a record shape the rules accept.

## What to decide

1. **B1 before function list 1.** Is J still wanted if it does not unlock `scopeJobWalks` for three of its four
   collections, and which of (a), (b) or (c)?
2. **A1's order.** Classes and staff typed-backfilled before `requestDistrictFromAccount`, with readiness judging
   it.
3. **D1 now.** It is the one finding where a tool could delete another district's records, and its fix is a
   refusal.
4. Who takes C1 to C4 (request path) and D3 to D8 (tools), and whether each fixture fix travels with its finding's
   fix.
