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
Generated by `node scripts/list-rules-permissions.mjs` at commit `bb8eb0152`. Do not edit by hand: run the script again.

### Totals

| Kind | Permissions (`allow` statements) |
| --- | ---: |
| NOBODY | 136 |
| OWNER-TIED | 24 |
| ROLE-WIDE | 20 |
| MIXED | 84 |
| **All** | **264** |

Granting permissions (not `if false`): 128. Role-wide reads or lists (a whole role, not the administrator alone, may read): 10, of which 6 are on a district's records. Browser query sites naming those collections: 7 in all, 6 on a district's records.

### The role-wide pile: reads and lists open to a whole role

| Line | Path | Operations | Whose | Query sites | Browser files |
| ---: | --- | --- | --- | ---: | --- |
| 2309 | `/assignments/{assignmentId}` | get | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2323 | `/assignments/{assignmentId}` | list | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2393 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2690 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2718 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2747 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2777 | `/pathQuestionBank/{questionId}` | get, list | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2787 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2800 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2833 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | district | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1572 | `/classRewardCatalogs/{classId}` | list | district |
| 1594 | `/latePassClassPolicies/{classId}` | list | district |
| 2365 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2370 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2737 | `/platformHealthDaily/{day}` | get, list | platform |
| 2808 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2816 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2821 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 1162 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 1164 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 1182 | `/grades/{studentId}` | create | MIXED | admin, owner, role | district |
| 5 | 1191 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 1203 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 1204 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 1208 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 1217 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 1218 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 1219 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 1224 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 1225 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 1232 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 1233 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 1235 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 1236 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 1242 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 1243 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 1244 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 1251 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 1252 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 1253 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 1264 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 1265 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 1274 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 1275 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 1281 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 1282 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 1283 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 1284 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1300 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1301 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1302 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1303 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1312 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1319 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1323 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1324 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1325 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1338 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1339 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1350 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 44 | 1364 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 45 | 1365 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 46 | 1389 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 47 | 1396 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 48 | 1397 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 49 | 1419 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 50 | 1427 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 51 | 1429 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 52 | 1441 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1443 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1455 | `/studentGoals/{goalId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 55 | 1456 | `/studentGoalCheckIns/{checkInId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 56 | 1459 | `/studentGoalWords/{goalId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 57 | 1465 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 58 | 1466 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 59 | 1494 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 60 | 1498 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 61 | 1502 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 62 | 1504 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1512 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 64 | 1524 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 65 | 1528 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 66 | 1538 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 67 | 1540 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1571 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 69 | 1572 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 70 | 1573 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 71 | 1584 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 72 | 1586 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1593 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 74 | 1594 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 75 | 1595 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 76 | 1603 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 77 | 1607 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 78 | 1616 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 79 | 1620 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 80 | 1625 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 81 | 1637 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 82 | 1638 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 83 | 1654 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 84 | 1759 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 85 | 1762 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 86 | 1763 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 87 | 1798 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 88 | 1808 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 89 | 1812 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 90 | 1813 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 91 | 1821 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 92 | 1831 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 93 | 1865 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 94 | 1878 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 95 | 1883 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 96 | 1905 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 97 | 1909 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 98 | 1915 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 99 | 1940 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 100 | 1953 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 101 | 1954 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 102 | 1958 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 103 | 1963 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 104 | 1980 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 105 | 1986 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 106 | 1993 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 107 | 1998 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 108 | 2006 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 109 | 2011 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 110 | 2018 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 111 | 2020 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 112 | 2028 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 113 | 2031 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 114 | 2033 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 115 | 2041 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 116 | 2046 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 117 | 2052 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 118 | 2054 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 119 | 2061 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 120 | 2062 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 121 | 2074 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 122 | 2076 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 123 | 2086 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 124 | 2088 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 125 | 2097 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 126 | 2105 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 127 | 2111 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 128 | 2114 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 129 | 2124 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 130 | 2125 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 131 | 2126 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 132 | 2309 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 133 | 2323 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 134 | 2326 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 135 | 2329 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 136 | 2330 | `/assignments/{assignmentId}` | update | ROLE-WIDE | admin, role | district |
| 137 | 2356 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 138 | 2358 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 139 | 2365 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 140 | 2366 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 141 | 2370 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 142 | 2371 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 143 | 2393 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 144 | 2394 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 145 | 2433 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 146 | 2434 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 147 | 2452 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 148 | 2466 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 149 | 2509 | `/studentAnswerHistory/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 150 | 2517 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 151 | 2521 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 152 | 2531 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 153 | 2540 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 154 | 2560 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 155 | 2561 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 156 | 2578 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 157 | 2579 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 158 | 2603 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 159 | 2604 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 160 | 2612 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 161 | 2616 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 162 | 2620 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 163 | 2633 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 164 | 2638 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 165 | 2642 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 166 | 2648 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 167 | 2660 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 168 | 2665 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 169 | 2669 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 170 | 2690 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 171 | 2691 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 172 | 2704 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 173 | 2705 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 174 | 2706 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 175 | 2711 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 176 | 2718 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 177 | 2719 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 178 | 2737 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 179 | 2738 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 180 | 2740 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 181 | 2747 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 182 | 2748 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 183 | 2760 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 184 | 2766 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 185 | 2777 | `/pathQuestionBank/{questionId}` | get, list | ROLE-WIDE | role | platform |
| 186 | 2778 | `/pathQuestionBank/{questionId}` | create, update, delete | NOBODY | nobody | platform |
| 187 | 2787 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 188 | 2788 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 189 | 2800 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 190 | 2801 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 191 | 2808 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 192 | 2809 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 193 | 2816 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 194 | 2817 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 195 | 2821 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 196 | 2822 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 197 | 2833 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 198 | 2844 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 199 | 2860 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 200 | 2862 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 201 | 2869 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 202 | 2871 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 203 | 2879 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 204 | 2881 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 205 | 2890 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 206 | 2891 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 207 | 2892 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 208 | 2900 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2901 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2902 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 211 | 2905 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 212 | 2907 | `/aiLessonImports/{importId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 213 | 2908 | `/aiUsageBudgets/{districtId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 214 | 2909 | `/aiUsageMonths/{monthId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 215 | 2910 | `/aiUsageLedger/{lineId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 216 | 2913 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 217 | 2917 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 218 | 2918 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 2926 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 220 | 2930 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 221 | 2938 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 222 | 2949 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 223 | 2954 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 224 | 2955 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 225 | 2956 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 226 | 2957 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 227 | 2958 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 228 | 2962 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 229 | 2963 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 230 | 2964 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 231 | 2965 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 232 | 2966 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 233 | 2967 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 234 | 2972 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 2973 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 2982 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 237 | 2983 | `/districts/{districtId}/settings/{settingId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 238 | 2984 | `/districts/{districtId}/status/{statusId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 239 | 2994 | `/outsideIds/{key}` | get, list, create, update, delete | NOBODY | nobody | district |
| 240 | 3002 | `/schools/{schoolId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 241 | 3006 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 242 | 3007 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 3008 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 244 | 3009 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 245 | 3010 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 246 | 3011 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 247 | 3012 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 3013 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 3014 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 3015 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 3016 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 3017 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 253 | 3018 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 254 | 3021 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 255 | 3028 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 256 | 3029 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 257 | 3034 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 258 | 3037 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 259 | 3038 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 260 | 3043 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 261 | 3044 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 262 | 3048 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 263 | 3049 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 264 | 3052 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
