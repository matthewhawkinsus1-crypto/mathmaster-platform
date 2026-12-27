# The database rules' permissions, sorted by who they let in

**Date:** 2026-12-10. **For:** the district platform lead, for priorities item 10 and the rules-enforcement design (`docs/plans/2026-12-10-district-rules-enforcement-design.md`, "A way to make the browser's part much smaller").
**Made by:** `node scripts/list-rules-permissions.mjs` (read-only; logic in `scripts/lib/rulesPermissions.mjs`), checked a second way by hand (below). `tests/platform/rulesPermissions.test.mjs` fails when `firestore.rules` gains or loses an `allow` that the table at the end does not have.

## The conclusions first

1. **The role-wide pile is small.** Of 253 `allow` statements, 124 let nobody in. Of the 129 that grant, only **11 let a whole role (not the administrator alone) read or list**, and only **7 of those are on a district's records**: `assignments` (get, list), `assignmentKeys`, `settings`, `classes`, `modelingLabDefinitions`, `examQuestionBank`. The other four (`platformFlags`, `pathQuestionBank`, `pathCoverage`, `pathReleaseState`) are the platform's, the same for every district, and need no district at all.
2. **Only 5 browser query sites touch the district part of that pile**, in 4 files: `assignments` in `src/App.jsx:1820` and `:2244`, `src/app/shell/useAssignmentListeners.js:66`, `src/platform/assignments/studentAssignmentScope.js:59`; and `classes` in `src/App.jsx:1979`. (A sixth, `src/platform/path/pathBankSimulationService.js:20`, reads the platform's question bank and needs no district.) **That is the size of item 10's query work**: five queries that must ask by district, not "every query".
3. **Three role-wide reads have no browser query at all:** `assignmentKeys` (any teacher may read every answer key; the browser never does), `examQuestionBank` and `modelingLabDefinitions` (the browser only writes single records). They can be narrowed, or given the district check, with no browser change.
4. **Everything else that grants is tied to an owner, or to the platform administrator.** 24 permissions are owner-tied only. 84 are mixed; in 78 of them the only other branch is the platform administrator (`rootAdmin()`), which is a decision about how the administrator enters a district (decision Q4), not a browser query. Nine permissions are open to the administrator alone.
5. **Five points are for the lead to decide** (below), the biggest being that the administrator branch appears in 94 permissions.

## How it was sorted

For every `allow`: the collection path, the operations (`read` split into get and list, `write` into create, update and delete), and a kind.

- **NOBODY**: `if false`.
- **OWNER-TIED**: every way the condition can be true compares the caller's identity (uid, email or student id, directly or through a record looked up by it) with the record, its path, or its parent (its class, its room, the student's roster row).
- **ROLE-WIDE**: no way of passing ties the caller to the record: any teacher, any signed-in user, or the administrator.
- **MIXED**: some ways are owner-tied and some are not. The "Branches" column says which: `owner`, `role` (a whole role), `admin` (the platform administrator alone), `absent-record` (only a record that does not exist yet).

The script expands every helper function a condition calls, with its arguments, down to `request.auth`, splits the condition into its alternatives (including both sides of a `? :`), and reads each alternative's identity checks. Data checks (field shapes, sizes) do not change who gets in and are ignored.

**The second check, by hand.** Every comparison that made a permission owner-tied was listed and read (58 distinct forms). Each compares the caller's uid, email or student id with a record field, a path variable, or a field of a record looked up by path (for example `get(.../grades/$(studentId)).data.assignedTeacherEmail == request.auth.token.email`, or `get(.../liveChallengeInvites/$(request.auth.token.studentId)).data.roomId == roomId`). None is a role check in disguise. Every role-wide and administrator-only permission was then read in `firestore.rules` with its helpers: `teacher()` and `signedIn()` check only the sign-in's role (`firestore.rules:9-15`), and `rootAdmin()` only the administrator claims (`:17-21`). The six browser query sites were read line by line; searches for queries split over several lines, and for constants holding these collection names in `src/` and `functions/shared/`, found no others.

## The role-wide pile, one by one

| Collection (rule line) | Who may read | Whose | Browser queries | What item 10 needs |
| --- | --- | --- | --- | --- |
| `assignments` (`firestore.rules:1968`, `:1974`) | Any teacher gets and lists every assignment; a student too while the scoping flags are off | district | `src/App.jsx:1820`, `:2244`; `src/app/shell/useAssignmentListeners.js:66`; `src/platform/assignments/studentAssignmentScope.js:59` | The teacher and unscoped lists ask by district. The student's scoped list (by class) is owner-tied already. |
| `classes` (`:2384`) | Any signed-in user reads every class | district | `src/App.jsx:1979` | That one list asks by district. |
| `assignmentKeys` (`:2043`) | Any teacher reads every answer key | district | none | No browser change: narrow it or add the district check. |
| `settings` (`:2328`) | Any signed-in user reads every settings document | per district (a new path per district, `tests/platform/tenancy/tenancyInventory.mjs`) | none (single-record reads only) | Moves with the per-district settings path; no query. |
| `examQuestionBank`, `modelingLabDefinitions` (`:2465`, `:2458`) | Any teacher reads and writes every record | district (decision Q3) | none (single-record writes only) | District check on single records and writes; no query. |
| `platformFlags`, `pathQuestionBank`, `pathCoverage`, `pathReleaseState` | Any signed-in user or teacher | platform | `pathQuestionBank` only, `src/platform/path/pathBankSimulationService.js:20` | Nothing: the same for every district. |

## For the lead to decide

1. **The administrator branch.** `rootAdmin()` is a branch of 94 permissions: 78 where the only other branch is an owner, 9 administrator-only, 4 that also have a whole-role branch, 3 that also have an absent-record branch. Under decision Q4 the administrator enters one district at a time; whether the rules then check the administrator's district (and so these 90 change) or the entry function alone does is the design's choice. Administrator-only reads and lists are in the table "Reads and lists open to the platform administrator alone".
2. **Reads of a record that does not exist yet.** Four permissions let any teacher read only an absent record: `walkthroughSessions` get (`!exists(.../walkthroughSessions/$(sessionId))`, `firestore.rules:1469`), `liveChallengeReports` and `liveChallengeClassMemory` get and list (`resource == null`, `:1733`, `:1745`), and `assignments` get (`resource == null`, `:1968`). They are counted with owner-tied, since an absent record holds nothing; confirm.
3. **Writes open to any teacher on a district's records:** `assignments` create and update (`:1977`, `:1981`), `grades` create (`teacher() || ownsStudent(studentId) ...`, `:871`), `examQuestionBank` and `modelingLabDefinitions` (all writes), `settings` writes through `teacherManagedSettingsDoc` (`:2329`). The design adds the district check to every write; listed so none is missed.
4. **`assignmentKeys` is readable by any teacher and the browser never reads it.** Closing the read to the server alone needs no browser change; that is a rules change for the lead, not this lane.
5. **The count.** The design speaks of "81 granting permissions"; this sort counts 129, because it counts every `allow` statement that is not `if false`, one per statement, including administrator-only ones. The kind of a statement does not depend on how they are counted.

**Limits.** The sort reads the rules' text: it recognises an identity tie by its shape (the caller's uid, email or student id on one side of `==`, `in` or `hasAny`, a record or path on the other). A rule written in a new shape is sorted by the same test and may need the same hand check; the table is regenerated, not edited.

## The generated tables

<!-- generated:rules-permissions:start -->
Generated by `node scripts/list-rules-permissions.mjs` at commit `a235da635`. Do not edit by hand: run the script again.

### Totals

| Kind | Permissions (`allow` statements) |
| --- | ---: |
| NOBODY | 141 |
| OWNER-TIED | 24 |
| ROLE-WIDE | 21 |
| MIXED | 86 |
| **All** | **272** |

Granting permissions (not `if false`): 131. Role-wide reads or lists (a whole role, not the administrator alone, may read): 11, of which 7 are on a district's records. Browser query sites naming those collections: 7 in all, 6 on a district's records.

### The role-wide pile: reads and lists open to a whole role

| Line | Path | Operations | Whose | Query sites | Browser files |
| ---: | --- | --- | --- | ---: | --- |
| 2368 | `/assignments/{assignmentId}` | get | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2382 | `/assignments/{assignmentId}` | list | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2453 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2767 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2795 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2824 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2854 | `/pathQuestionBank/{questionId}` | get, list | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2872 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2885 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2918 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | district | 0 | none found |
| 3083 | `/districts/{districtId}/settings/{settingId}` | get | districtRecord | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1582 | `/classRewardCatalogs/{classId}` | list | district |
| 1604 | `/latePassClassPolicies/{classId}` | list | district |
| 2425 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2430 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2814 | `/platformHealthDaily/{day}` | get, list | platform |
| 2893 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2901 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2906 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 1163 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 1165 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 1183 | `/grades/{studentId}` | create | MIXED | admin, owner, role | district |
| 5 | 1192 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 1204 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 1205 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 1209 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 1218 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 1219 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 1220 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 1225 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 1226 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 1233 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 1234 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 1236 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 1237 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 1243 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 1244 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 1245 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 1252 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 1253 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 1254 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 1265 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 1266 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 1275 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 1276 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 1282 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 1283 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 1284 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 1285 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1301 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1302 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1303 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1304 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1313 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1320 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1324 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1325 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1326 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1339 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1340 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1348 | `/grades/{studentId}/heldEvidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 44 | 1349 | `/grades/{studentId}/heldEvidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 45 | 1360 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 46 | 1374 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 47 | 1375 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 48 | 1399 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 49 | 1406 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 50 | 1407 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 51 | 1429 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 52 | 1437 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1439 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1451 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 55 | 1453 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 56 | 1465 | `/studentGoals/{goalId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 57 | 1466 | `/studentGoalCheckIns/{checkInId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 58 | 1469 | `/studentGoalWords/{goalId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 59 | 1475 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 60 | 1476 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 61 | 1504 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 62 | 1508 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1512 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 64 | 1514 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 65 | 1522 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 66 | 1534 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 67 | 1538 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1548 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 69 | 1550 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 70 | 1581 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 71 | 1582 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 72 | 1583 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1594 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 74 | 1596 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 75 | 1603 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 76 | 1604 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 77 | 1605 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 78 | 1613 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 79 | 1617 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 80 | 1626 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 81 | 1630 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 82 | 1635 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 83 | 1647 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 84 | 1648 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 85 | 1664 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 86 | 1769 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 87 | 1772 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 88 | 1773 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 89 | 1808 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 90 | 1818 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 91 | 1822 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 92 | 1823 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 93 | 1831 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 94 | 1841 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 95 | 1875 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 96 | 1888 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 97 | 1893 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 98 | 1915 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 99 | 1919 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 100 | 1925 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 101 | 1950 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 102 | 1963 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 103 | 1964 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 104 | 1968 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 105 | 1973 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 106 | 1990 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 107 | 1996 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 108 | 2003 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 109 | 2008 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 110 | 2016 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 111 | 2021 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 112 | 2028 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 113 | 2030 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 114 | 2038 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 115 | 2041 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 116 | 2043 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 117 | 2051 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 118 | 2056 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 119 | 2062 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 120 | 2064 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 121 | 2071 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 122 | 2072 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 123 | 2084 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 124 | 2086 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 125 | 2096 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 126 | 2098 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 127 | 2107 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 128 | 2115 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 129 | 2121 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 130 | 2124 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 131 | 2134 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 132 | 2135 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 133 | 2136 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 134 | 2368 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 135 | 2382 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 136 | 2385 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 137 | 2388 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 138 | 2389 | `/assignments/{assignmentId}` | update | MIXED | admin, owner, role | district |
| 139 | 2416 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 140 | 2418 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 141 | 2425 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 142 | 2426 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 143 | 2430 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 144 | 2431 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 145 | 2453 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 146 | 2454 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 147 | 2493 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 148 | 2494 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 149 | 2512 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 150 | 2526 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 151 | 2569 | `/studentAnswerHistory/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 152 | 2577 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 153 | 2581 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 154 | 2591 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 155 | 2600 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 156 | 2620 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 157 | 2621 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 158 | 2638 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 159 | 2639 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 160 | 2663 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 161 | 2664 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 162 | 2672 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 163 | 2676 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 164 | 2680 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 165 | 2693 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 166 | 2698 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 167 | 2702 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 168 | 2708 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 169 | 2720 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 170 | 2725 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 171 | 2729 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 172 | 2767 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 173 | 2768 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 174 | 2781 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 175 | 2782 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 176 | 2783 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 177 | 2788 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 178 | 2795 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 179 | 2796 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 180 | 2814 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 181 | 2815 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 182 | 2817 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 183 | 2824 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 184 | 2825 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 185 | 2837 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 186 | 2843 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 187 | 2854 | `/pathQuestionBank/{questionId}` | get, list | ROLE-WIDE | role | platform |
| 188 | 2855 | `/pathQuestionBank/{questionId}` | create, update, delete | NOBODY | nobody | platform |
| 189 | 2863 | `/secureTestQuestions/{questionId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 190 | 2872 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 191 | 2873 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 192 | 2885 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 193 | 2886 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 194 | 2893 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 195 | 2894 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 196 | 2901 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 197 | 2902 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 198 | 2906 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 199 | 2907 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 200 | 2918 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 201 | 2929 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 202 | 2945 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 203 | 2947 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 204 | 2954 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 205 | 2956 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 206 | 2964 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 207 | 2966 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 208 | 2975 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2976 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2977 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 211 | 2985 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 212 | 2986 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 213 | 2987 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 214 | 2990 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 215 | 2992 | `/aiLessonImports/{importId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 216 | 2993 | `/aiUsageBudgets/{districtId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 217 | 2994 | `/aiUsageMonths/{monthId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 218 | 2995 | `/aiUsageLedger/{lineId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 2998 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 220 | 3002 | `/classTeachingSettings/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 221 | 3003 | `/classTeachingSettings/{classId}/changes/{changeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 222 | 3004 | `/teacherTeachingSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 223 | 3005 | `/teacherTeachingSettings/{teacherEmail}/changes/{changeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 224 | 3009 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 225 | 3010 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 226 | 3018 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 227 | 3022 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 228 | 3030 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 229 | 3041 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 230 | 3046 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 231 | 3047 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 232 | 3048 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 233 | 3049 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 234 | 3050 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 3054 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 3055 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 237 | 3056 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 238 | 3057 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 239 | 3058 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 240 | 3059 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 241 | 3064 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 242 | 3065 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 3081 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 244 | 3083 | `/districts/{districtId}/settings/{settingId}` | get | ROLE-WIDE | role | districtRecord |
| 245 | 3084 | `/districts/{districtId}/settings/{settingId}` | create, update, delete | ROLE-WIDE | role | districtRecord |
| 246 | 3086 | `/districts/{districtId}/status/{statusId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 247 | 3096 | `/outsideIds/{key}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 3104 | `/schools/{schoolId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 3108 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 3109 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 3110 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 3111 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 253 | 3112 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 254 | 3113 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 255 | 3114 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 256 | 3115 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 257 | 3116 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 258 | 3117 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 259 | 3118 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 260 | 3119 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 261 | 3120 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 262 | 3123 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 263 | 3130 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 264 | 3131 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 265 | 3136 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 266 | 3139 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 267 | 3140 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 268 | 3145 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 269 | 3146 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 270 | 3150 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 271 | 3151 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 272 | 3154 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
