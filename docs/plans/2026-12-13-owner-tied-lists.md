# A list tied to its owner is not asked its district (the draft rules)

**Date:** 2026-12-13. **Lane:** rules matrix. **Decided by:** the lead (option B of the switches lane's plan, `docs/plans/2026-12-13-district-queries-plan.md` on `claude/lane-district-switches`).
**Changes:** `firestore.rules.district-draft` only. The deployed `firestore.rules` is untouched, and nothing deploys the draft.
**Next:** the audit lane attacks it.

## What changed

**Under enforcement, the draft refused almost every list the app sends.** Every read rule of a district's collection ended in `&& recordInCallerDistrict()`. On a list, that check reads `resource.data.district`. A rule is not a filter, so a list was accepted only if the query itself asked `where('district', '==', <claim>)`. The switches lane measured this:
- a teacher's assignments and classes were refused;
- a student's own `studentResponseCheckpoints` query, sent exactly as the app sends it today, was refused.

**Now the draft separates two kinds of branch.** It asks for the district on a list only in:
- **role-wide branches**: any that let a role list a whole collection (the root administrator, any teacher, any signed-in user);
- **owner branches whose owner field a district's browser can write naming someone else.** There is one: an assignment's `assignedClassIds`, which a teacher's browser writes naming any class (the list below). The roster's `assignedTeacherEmail` was the second, and the teacher's Ask-my-teacher list, which copies it, the third, until a browser's roster-row create was held to its creator (below).

Every other owner branch accepts a list on its owner tie alone, as today's rules do:
- the student's own id;
- the teacher's own verified address on a server-written access list or room;
- the teacher's own uid.

**Gets, creates, updates and deletes keep the district check everywhere.**

**How it is written:**
- One helper, `ownerTiedInCallerDistrict()`. On a list it returns true; on anything else it is exactly `recordInCallerDistrict()`.
- A statement is rewritten as `(rootAdmin() && recordInCallerDistrict()) || (<owner branches> && ownerTiedInCallerDistrict())`.
- With the switch off, every decision is what it was. The flag-off matrix is unchanged, cell for cell.

**The 33 statements whose list now passes by its owner tie:**
- the student's records:
  - `studentPathInterventions`, `studentCcmrPlans`, `studentSessionSummaries`
  - `studentAssignmentOverrides`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`
  - `studentSubmissionReceipts`, `studentDevicePersistenceReports`, `studentPersistenceResolutions`
  - `studentMasteryProfiles`, `studentMasteryHistory`, `studentRetentionSchedules`
- points and rewards: `classPointAccounts`, `classPointTransactions`, `classPointRewardRedemptions`, `rewardGrants`, `latePassUses`, `classRewardRequests`
- `askTeacherQuestions`: the student's branch only
- live challenge: `liveChallengeInvites`, `liveChallengeRooms`, `liveChallengeTeacherActive`, `liveChallengeReports`, `liveChallengeClassMemory`
- `gradeTransferSnapshots`
- `grades` (the student's own row, the teacher's roster) and `askTeacherQuestions` (both branches): see the roster row's create below
- the records whose root-administrator create branch may name anyone (the lead, 2026-12-13: the root administrator is one platform-wide account, not a district's): `studentSupportEvents`, `parentContactLogs`, `liveSpotlightRequests`, `walkthroughSessions` (list), `assignmentAuthoringDrafts`, `assignmentQuestionReviews`, `assignmentReviewScreenshots`

`tests/platform/districtRulesCheckCoverage.test.mjs` lists each one with its reason. A new one fails that test until it is added there with a reason.

## The invariant this rests on

A list tied to its owner returns only records whose owner field names the caller. Such a record is the caller's district's only if:

1. **Owner fields are written by the server, by the owner-tied user under their own constraints, or by the platform administrator.**
   - 21 of the 33 have `allow create, update, delete: if false`.
   - **The platform administrator.** The root administrator is ONE platform-wide account, the owner's, not a district's (the lead, 2026-12-13). Its create branches in the seven collections above may name anyone, but they give no district's user a way to name someone in another district. A district administrator role (an admin claim without `rootAdmin`), if one is ever added, must not inherit those branches. `tests/rules/districtListQueries.test.mjs` pins it: a district administrator's create naming someone else is refused in all seven, the root administrator's is allowed, and the seven are exactly the owner-tied collections with a root-administrator create branch.
   - In those seven, a teacher names only themselves: `authorizedTeacherEmails` is their address, for their own roster's student; `teacherUid` and `teacherEmail` are their own; `ownerUid` is their own and an update keeps it.
   - In the other four, the browser can only name itself:
     - `studentResponseCheckpoints`: `ownsStudent(request.resource.data.studentId)`; an update keeps the identity.
     - `studentWorkspaceDrafts`: the same, under an id that names the student.
     - `askTeacherQuestions`, the student's branch: `ownsStudent(data.studentId)`.
     - `gradeTransferSnapshots`: `teacherUid == request.auth.uid`; an update adds only the upload confirmation.
   - **The write half is pinned, for every browser write (the audit, 2026-12-13).** `tests/rules/districtListQueries.test.mjs`, "an owner field a district's browser writes names only the writer". It computes from the draft every create and update a browser can make on a collection listed by its owner tie: 22 writes in 12 collections, the `grades` roster row's among them. The test fails if that set and its table differ.
     - For each write, a teacher or student of district A makes the write the isolation matrix knows to be valid, and it is allowed.
     - Then they make the same write naming someone of district B in each owner field (`authorizedTeacherEmails`, `teacherEmail`, `teacherUid`, `ownerUid`, `authoringReview.ownerUid`, `assignedTeacherEmail`, `studentId`). Each is refused.
     - District B's teacher or student, asking by their own owner field with and without their district, lists none of it.
   - Mutations, each turned red, then restored:
     - B1: `studentSupportEvents` without `authorizedTeacherEmails.size() == 1`;
     - B2: `parentContactLogs` with `authorizedTeacherEmails is list` in place of `== [verifiedEmail()]`. Under B2, district B's teacher also lists A's contact log by their own address;
     - B3: a `walkthroughSessions` update that may move `ownerUid`;
     - B4: a `liveSpotlightRequests` create without `teacherEmail == verifiedEmail()`.
2. **One account, one district.**
   - The server sets a sign-in's district claim from the account's own record (`functions/shared/districtTenancy.mjs` `signInClaims`).
   - It refuses claims that already name another district: "a sign-in never moves an account between districts".
   - A uid, a student id and a verified address each belong to one account.
   - **This holds only while no account's record moves between districts** (the audit, 2026-12-13). A teacher who changes district gets a NEW account. Their directory record is never moved; a console edit is the only way to move one today. If a record were moved, the old district's records would still name that person in their owner fields, and their owner-tied lists would return them under the new claim.
   - `signInClaims`' "already names another district" check sees only the claims object a call site hands it. It is not a check of every claim the account has ever carried.
3. **The server writes an owner field naming a person only in that person's district.**
   - Under enforcement, the server's district guard (`functions/lib/districtGuard.js`, `districtScope` in enforce mode) refuses cross-district reads and writes.
   - A server-written owner field is copied from the person's own records: the roster row's `assignedTeacherEmail`, the class's `teacherOfRecord`, the authorization context in `functions/shared/authorizationContext.mjs`.

**If any of the three fails, the affected statement must take `recordInCallerDistrict()` back.** Its app queries must then ask by district.

## Every place a browser can write an owner field under the draft

The assignment's row is the reason the student's class list keeps the full check. The first and third are made for real in `tests/rules/districtListQueries.test.mjs` ("owner fields a district's browser can write…"); every browser write on an owner-tied collection is tried naming district B's people in "an owner field a district's browser writes names only the writer" (invariant 1). There, the victim's app query in district B shows nothing of it, with or without the victim's district filter. The platform administrator's creates are not here (invariant 1).

| Collection | Who writes | What they can write | So |
| --- | --- | --- | --- |
| `grades` (create) | a teacher or district administrator | with the switch on, `assignedTeacherEmail` only as their own verified address or unset (`rosterCreateNamesOnlyItsCreator`); the root administrator, any | closed: the roster list goes by the owner tie. A test makes the create naming B's teacher and sees it refused |
| `grades` (update) | the student, their teacher, the root administrator | never `classId`, `classPeriod`, `assignedTeacherEmail` or `classJoinedAt` (`rosterAuthorizationUnchanged`, on every update branch) | proven in the test for all three, for each field |
| `askTeacherQuestions` (create, follow-up update) | the student | `teacherEmail`, equal to the roster row's `assignedTeacherEmail` | closed with the roster: the teacher's branch goes by the owner tie |
| `assignments` (create, update) | any teacher | `assignedClassIds`, `teacherEmail` | the student's class list (`assignedClassIds array-contains`) keeps the check. The teacher's list is role-wide anyway |
| `pathHistory`, `presence`, `helpAcknowledgements` (keyed by the student's id) | the root administrator; the student, their own; the teacher, through the roster row (`rosterInCallerDistrict`) | the document id names the owner | keep the check. The app lists none of them |
| `liveSpotlightFrames` (create, update) | the student, their own | `studentId` | keeps the check; the read reads the request, whose rule keeps it |

**The roster row's create (built on the lead's word, 2026-12-13).** The draft lets any teacher create a top-level `grades` row with any `assignedTeacherEmail`. On main the browser never creates one. It reads rows and changes existing ones with `updateDoc`, `transaction.update` and `batch.update`. Every row is created by the server: `createStudentAccount` (`src/auth/authService.js` calls the callable), the roster import, and merges onto existing rows. So the draft holds it, with the switch on: a teacher or district administrator names only themselves or leaves it unset; the root administrator, one platform-wide account, any teacher (`rosterCreateNamesOnlyItsCreator`). `teachesStudent()` and `teacherQuestionTeacher()` take the owner tie. An unset address names no one: no teacher's roster list returns such a row, and asking for `assignedTeacherEmail == null` is refused (tested). That freed the roster list (row 6) and the teacher's Ask-my-teacher lists (rows 11 and 12). One district A cell moves, named in the enforced test: a district administrator's create of the matrix's row, which names teacher.a, is now refused.

**Row 8, a student's class assignments.** It keeps the district check, because of the assignment's `assignedClassIds` above. Enforcement presumes `platformFlags/assignmentReadScope.studentListScoped` on, which the draft's comment states: with it off, every signed-in account lists every assignment through the role-wide branch. So under enforcement row 8 is the student's class query, asking by district.

## Measured

**The queries.** `tests/rules/districtListQueries.test.mjs` runs every list query the app sends to a district-checked collection, built as `helpers/districtListQueries.mjs` holds them:
- the plan's rows 1-40;
- rows 41-43, which the switches lane's inventory missed. They are `src/platform/teacher/nextView/waitingReads.js` `readWaiting`: three queries through one `collection(db, name)`.

**How it runs:**
- Every person of the isolation matrix asks: student, teacher, administrator, root administrator and signed out. Each asks as district A's own, as the same sign-in with district B's claim, and as a different person of district B.
- Each asks in six shapes:
  - as the app sends it, with their own identity;
  - the same plus their own district's filter;
  - the whole collection;
  - the whole collection filtered to district A;
  - with district A's owner (A's teacher's address, A's student's id);
  - with district A's owner, filtered to district A.
- The rules are the draft with the switch on, and today's `firestore.rules`.

**What it holds:**
- **District A's own people get exactly today's result.** That is the query as sent for the 36 owner-tied queries, and with the district filter for the 7 that must ask.
  - Premise: today, every query returns A's seeded record.
- **The 7 must ask.** Without the filter they are refused, and which queries must ask is exactly the inventory's `asksByDistrict`:
  - rows 1-5 and 7: the whole collections, and the root administrator's two. With `district ==` these are a single equality, or equalities merged from single-field indexes. Row 7's `classId in [...]` form gets a precautionary composite (classId, district), deployed and built before its switch, unless shown unnecessary on a non-production project;
  - row 8: the student's class assignments (`assignedClassIds array-contains` plus `district ==`). Composite (assignedClassIds CONTAINS, district ASC), to be deployed before its switch.
- **Nobody of district B lists A's record in any shape.** A different person of B (student, teacher, administrator) is refused or gets nothing of A's. The root administrator (one account) is refused without the filter, gets A's with A's claim and filter, and nothing with B's claim.
- **The one exception, measured:** district A's own sign-in carrying B's claim (the same uid and address) still lists its own records on an owner-tied query. It reaches only what its own district A cell reaches; not every owner-tied query has it (the teacher's spotlight list also reads the class, whose district its rule checks). Invariant 2 says no account has that token.
- **Owner fields a district's browser can write.** A teacher of A cannot create a roster row naming B's teacher (refused), nor can a district administrator; no browser update moves a roster row's owner fields. A teacher of A's assignment for B's class shows to no student of B. A district administrator cannot make the platform administrator's creates.
- **The detector.** Every `collection(…)` reference in `src/` to a district-checked collection is either an inventory row or a declared non-list (a new document's reference, an add). A reference whose name is a parameter must be declared with the rows it builds. A new list query fails the test until it is added.

**The isolation matrix with the switch on** (`districtIsolationMatrix.enforced.expected.json`, regenerated). 118 list cells move against the spine's table, on the 33 statements, and one district A create cell (above):
- 58, a different person of district B: `refused` becomes `allowedWithoutTheRecord`;
- 22, the same sign-in with B's claim (the administrator): `refused` becomes `allowedWithoutTheRecord`;
- 38, the same sign-in with B's claim: `refused` becomes `allowed`, each exactly where that sign-in's own district A cell is.

`districtIsolationMatrixEnforced.test.mjs` holds the carve-out on the lead's conditions (2026-12-13):
- **The 33 statements are named in the test.** A statement that joins or leaves the owner-tied lists fails "the statements whose list goes by the owner tie are exactly the named ones".
- **"Nothing of A's" is the result set, counted.** The matrix runner records how many of district A's records each accepted list returned (the record, or any document stamped district A), and every `allowedWithoutTheRecord` cell in the carve-out must have returned none.
- **The same sign-in's `allowed` cells equal its own district A cells.**
- **The premise is pinned where it lives:** `tests/platform/districtSignInClaims.test.mjs`, "an account whose record is in one district is never issued a claim for another". Whatever claims a sign-in path hands in, the account's record decides the district, and claims naming another district are refused. Mutation: a `signInClaims` that keeps the incoming district turns it red.
- Every other district B cell is still refused. No district A cell moves.

**Mutation checks** (each turned red, then restored):
- An owner-tied branch put back on `recordInCallerDistrict()` (`studentResponseCheckpoints`): row 9 is refused as the app sends it, the measured `asksByDistrict` no longer matches the inventory, and the coverage list holds a statement that no longer lists by owner.
- The roster's teacher branch made owner-tied (`teachesStudent()` with `ownerTiedInCallerDistrict()`): the roster row a teacher of A made for B's teacher shows to B's teacher's unfiltered roster list.
- The root administrator's branch moved to `ownerTiedInCallerDistrict()` (`classPointTransactions`): their unfiltered list opens, and with B's claim they list A's record. The static coverage test does not see this one (the statement still lists by owner); the emulator test does.
- A district administrator given the root administrator's create in `studentSupportEvents`: the pin is red.
- A list query added to `src/`: the detector names it.
