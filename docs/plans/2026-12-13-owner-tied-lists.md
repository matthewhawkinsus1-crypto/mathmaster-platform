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
- **owner branches whose owner field a browser can write naming someone else** (the list below).

Every other owner branch accepts a list on its owner tie alone, as today's rules do:
- the student's own id;
- the teacher's own verified address on a server-written access list or room;
- the teacher's own uid.

**Gets, creates, updates and deletes keep the district check everywhere.**

**How it is written:**
- One helper, `ownerTiedInCallerDistrict()`. On a list it returns true; on anything else it is exactly `recordInCallerDistrict()`.
- A statement is rewritten as `(rootAdmin() && recordInCallerDistrict()) || (<owner branches> && ownerTiedInCallerDistrict())`.
- With the switch off, every decision is what it was. The flag-off matrix is unchanged, cell for cell.

**The 25 statements whose list now passes by its owner tie:**
- the student's records:
  - `studentPathInterventions`, `studentCcmrPlans`, `studentSessionSummaries`
  - `studentAssignmentOverrides`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`
  - `studentSubmissionReceipts`, `studentDevicePersistenceReports`, `studentPersistenceResolutions`
  - `studentMasteryProfiles`, `studentMasteryHistory`, `studentRetentionSchedules`
- points and rewards: `classPointAccounts`, `classPointTransactions`, `classPointRewardRedemptions`, `rewardGrants`, `latePassUses`, `classRewardRequests`
- `askTeacherQuestions`: the student's branch only
- live challenge: `liveChallengeInvites`, `liveChallengeRooms`, `liveChallengeTeacherActive`, `liveChallengeReports`, `liveChallengeClassMemory`
- `gradeTransferSnapshots`

`tests/platform/districtRulesCheckCoverage.test.mjs` lists each one with its reason. A new one fails that test until it is added there with a reason.

## The invariant this rests on

A list tied to its owner returns only records whose owner field names the caller. Such a record is the caller's district's only if:

1. **Only the server writes owner fields of these collections.**
   - 21 of the 25 have `allow create, update, delete: if false`.
   - In the other four, the browser can only name itself:
     - `studentResponseCheckpoints`: `ownsStudent(request.resource.data.studentId)`; an update keeps the identity.
     - `studentWorkspaceDrafts`: the same, under an id that names the student.
     - `askTeacherQuestions`, the student's branch: `ownsStudent(data.studentId)`.
     - `gradeTransferSnapshots`: `teacherUid == request.auth.uid`; an update adds only the upload confirmation.
2. **One account, one district.**
   - The server sets a sign-in's district claim from the account's own record (`functions/shared/districtTenancy.mjs` `signInClaims`).
   - It refuses claims that already name another district: "a sign-in never moves an account between districts".
   - A uid, a student id and a verified address each belong to one account.
3. **The server writes an owner field naming a person only in that person's district.**
   - Under enforcement, the server's district guard (`functions/lib/districtGuard.js`, `districtScope` in enforce mode) refuses cross-district reads and writes.
   - A server-written owner field is copied from the person's own records: the roster row's `assignedTeacherEmail`, the class's `teacherOfRecord`, the authorization context in `functions/shared/authorizationContext.mjs`.

**If any of the three fails, the affected statement must take `recordInCallerDistrict()` back.** Its app queries must then ask by district.

## Every place a browser can write an owner field under the draft

These are the reasons the branches above keep the full check. Each is made for real in `tests/rules/districtListQueries.test.mjs` ("owner fields a browser can write across districts…"). There, the victim's app query shows nothing of it, with or without the victim's district filter.

| Collection | Who writes | What they can write | So |
| --- | --- | --- | --- |
| `grades` (create) | any teacher | a new roster row with any `assignedTeacherEmail`, `classId` and `classPeriod` (only server fields are refused on create) | the teacher's roster list (`assignedTeacherEmail ==`) keeps the check. Through the roster row, so does everything that copies `assignedTeacherEmail` (next row) |
| `askTeacherQuestions` (create, follow-up update) | the student | `teacherEmail`, equal to the roster row's `assignedTeacherEmail`, which a teacher's create may have set | the teacher's branch (`teacherQuestionTeacher`) keeps the check |
| `assignments` (create, update) | any teacher | `assignedClassIds`, `teacherEmail` | the student's class list (`assignedClassIds array-contains`) keeps the check. The teacher's list is role-wide anyway |
| `studentSupportEvents` (create) | the root administrator | any `authorizedTeacherEmails` and `studentId`. The teacher's branch may name only themselves | keeps the check |
| `parentContactLogs` (create) | the root administrator | the same | keeps the check |
| `liveSpotlightRequests` (create, update) | the root administrator | any `studentId`, `teacherEmail`, `classId` | keeps the check (the student's and the teacher's lists) |
| `walkthroughSessions` (create, update) | the root administrator | any `ownerUid` | keeps the check |
| `assignmentAuthoringDrafts`, `assignmentQuestionReviews`, `assignmentReviewScreenshots` (create, update) | the root administrator | any `ownerUid` (`authoringReview.ownerUid`) | keep the check |
| `pathHistory`, `presence`, `helpAcknowledgements` (keyed by the student's id) | the root administrator; the student, their own; the teacher, through the roster row (`rosterInCallerDistrict`) | the document id names the owner | keep the check. The app lists none of them |
| `liveSpotlightFrames` (create, update) | the student, their own | `studentId` | keeps the check; the read reads the request, whose rule keeps it |

**Two changes would free more lists. Neither is built: both are the lead's call.**
- **The root administrator's create branch.** It is the only reason `studentSupportEvents`, `parentContactLogs`, `liveSpotlightRequests`, `walkthroughSessions` and the three authoring collections keep the check. If that branch were held to the teacher's constraints (name only yourself), those statements could list by owner, and 15 of the app's 25 asking queries would not need the filter.
- **A teacher's create of a roster row.** It may set `assignedTeacherEmail` to anyone. Holding it to the teacher's own address, or to nothing, would free the roster list and the teacher's Ask-my-teacher lists (3 more queries).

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
- **District A's own people get exactly today's result.** That is the query as sent for the 18 owner-tied queries, and with the district filter for the 25 that must ask.
  - Premise: today, every query returns A's seeded record.
- **The 25 must ask.** Without the filter they are refused, and which queries must ask is exactly the inventory's `asksByDistrict`.
  - rows 1-8;
  - 11 and 12: the teacher's questions;
  - 14: authoring drafts;
  - 15 and 16: spotlight;
  - 26-33 and 36: support events and parent contacts;
  - 41-43.
- **Nobody of district B lists A's record in any shape.** A different person of B (student, teacher, administrator) is refused or gets nothing of A's. B's root administrator is refused without the filter and gets nothing with A's.
- **The one exception, measured:** district A's own sign-in carrying B's claim (the same uid and address) still lists its own records on an owner-tied query. It reaches only what its own district A cell reaches. Invariant 2 says no account has that token.
- **Owner fields a browser can write.** The writes in the table above are made, and none shows across districts.
- **The detector.** Every `collection(…)` reference in `src/` to a district-checked collection is either an inventory row or a declared non-list (a new document's reference, an add). A reference whose name is a parameter must be declared with the rows it builds. A new list query fails the test until it is added.

**The isolation matrix with the switch on** (`districtIsolationMatrix.enforced.expected.json`, regenerated). Only list cells move, on the 25 statements, as follows:
- a different person of district B: `refused` becomes `allowedWithoutTheRecord` (nothing of A's);
- the same sign-in with B's claim: `allowed` exactly where its district A cell is.

`districtIsolationMatrixEnforced.test.mjs` says this and checks it. Every other district B cell is still refused. No district A cell moves.

**Mutation checks** (each turned red, then restored):
- An owner-tied branch put back on `recordInCallerDistrict()` (`studentResponseCheckpoints`): row 9 is refused as the app sends it, the measured `asksByDistrict` no longer matches the inventory, and the coverage list holds a statement that no longer lists by owner.
- `studentSupportEvents` moved to `ownerTiedInCallerDistrict()`: the B root administrator's injected event shows to A's teacher's unfiltered query, and the coverage list names a statement it does not hold.
- The root administrator's branch moved to `ownerTiedInCallerDistrict()` (`classPointTransactions`): their unfiltered list opens, and district B's root administrator lists A's record. The static coverage test does not see this one (the statement still lists by owner); the emulator test does.
- A list query added to `src/`: the detector names it.
