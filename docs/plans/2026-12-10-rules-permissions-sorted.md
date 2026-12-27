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
Generated by `node scripts/list-rules-permissions.mjs` at commit `de8e7c634`. Do not edit by hand: run the script again.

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
| 2387 | `/assignments/{assignmentId}` | get | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2401 | `/assignments/{assignmentId}` | list | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2472 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2786 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2814 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2843 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2873 | `/pathQuestionBank/{questionId}` | get, list | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2891 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2904 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2937 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | district | 0 | none found |
| 3102 | `/districts/{districtId}/settings/{settingId}` | get | districtRecord | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1601 | `/classRewardCatalogs/{classId}` | list | district |
| 1623 | `/latePassClassPolicies/{classId}` | list | district |
| 2444 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2449 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2833 | `/platformHealthDaily/{day}` | get, list | platform |
| 2912 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2920 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2925 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 1182 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 1184 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 1202 | `/grades/{studentId}` | create | MIXED | admin, owner, role | district |
| 5 | 1211 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 1223 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 1224 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 1228 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 1237 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 1238 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 1239 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 1244 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 1245 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 1252 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 1253 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 1255 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 1256 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 1262 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 1263 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 1264 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 1271 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 1272 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 1273 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 1284 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 1285 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 1294 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 1295 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 1301 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 1302 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 1303 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 1304 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1320 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1321 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1322 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1323 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1332 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1339 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1343 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1344 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1345 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1358 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1359 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1367 | `/grades/{studentId}/heldEvidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 44 | 1368 | `/grades/{studentId}/heldEvidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 45 | 1379 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 46 | 1393 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 47 | 1394 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 48 | 1418 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 49 | 1425 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 50 | 1426 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 51 | 1448 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 52 | 1456 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1458 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1470 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 55 | 1472 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 56 | 1484 | `/studentGoals/{goalId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 57 | 1485 | `/studentGoalCheckIns/{checkInId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 58 | 1488 | `/studentGoalWords/{goalId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 59 | 1494 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 60 | 1495 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 61 | 1523 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 62 | 1527 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1531 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 64 | 1533 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 65 | 1541 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 66 | 1553 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 67 | 1557 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1567 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 69 | 1569 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 70 | 1600 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 71 | 1601 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 72 | 1602 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1613 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 74 | 1615 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 75 | 1622 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 76 | 1623 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 77 | 1624 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 78 | 1632 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 79 | 1636 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 80 | 1645 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 81 | 1649 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 82 | 1654 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 83 | 1666 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 84 | 1667 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 85 | 1683 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 86 | 1788 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 87 | 1791 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 88 | 1792 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 89 | 1827 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 90 | 1837 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 91 | 1841 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 92 | 1842 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 93 | 1850 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 94 | 1860 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 95 | 1894 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 96 | 1907 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 97 | 1912 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 98 | 1934 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 99 | 1938 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 100 | 1944 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 101 | 1969 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 102 | 1982 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 103 | 1983 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 104 | 1987 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 105 | 1992 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 106 | 2009 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 107 | 2015 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 108 | 2022 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 109 | 2027 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 110 | 2035 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 111 | 2040 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 112 | 2047 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 113 | 2049 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 114 | 2057 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 115 | 2060 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 116 | 2062 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 117 | 2070 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 118 | 2075 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 119 | 2081 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 120 | 2083 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 121 | 2090 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 122 | 2091 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 123 | 2103 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 124 | 2105 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 125 | 2115 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 126 | 2117 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 127 | 2126 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 128 | 2134 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 129 | 2140 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 130 | 2143 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 131 | 2153 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 132 | 2154 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 133 | 2155 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 134 | 2387 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 135 | 2401 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 136 | 2404 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 137 | 2407 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 138 | 2408 | `/assignments/{assignmentId}` | update | MIXED | admin, owner, role | district |
| 139 | 2435 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 140 | 2437 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 141 | 2444 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 142 | 2445 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 143 | 2449 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 144 | 2450 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 145 | 2472 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 146 | 2473 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 147 | 2512 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 148 | 2513 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 149 | 2531 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 150 | 2545 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 151 | 2588 | `/studentAnswerHistory/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 152 | 2596 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 153 | 2600 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 154 | 2610 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 155 | 2619 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 156 | 2639 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 157 | 2640 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 158 | 2657 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 159 | 2658 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 160 | 2682 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 161 | 2683 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 162 | 2691 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 163 | 2695 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 164 | 2699 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 165 | 2712 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 166 | 2717 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 167 | 2721 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 168 | 2727 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 169 | 2739 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 170 | 2744 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 171 | 2748 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 172 | 2786 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 173 | 2787 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 174 | 2800 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 175 | 2801 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 176 | 2802 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 177 | 2807 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 178 | 2814 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 179 | 2815 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 180 | 2833 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 181 | 2834 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 182 | 2836 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 183 | 2843 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 184 | 2844 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 185 | 2856 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 186 | 2862 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 187 | 2873 | `/pathQuestionBank/{questionId}` | get, list | ROLE-WIDE | role | platform |
| 188 | 2874 | `/pathQuestionBank/{questionId}` | create, update, delete | NOBODY | nobody | platform |
| 189 | 2882 | `/secureTestQuestions/{questionId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 190 | 2891 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 191 | 2892 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 192 | 2904 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 193 | 2905 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 194 | 2912 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 195 | 2913 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 196 | 2920 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 197 | 2921 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 198 | 2925 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 199 | 2926 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 200 | 2937 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 201 | 2948 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 202 | 2964 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 203 | 2966 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 204 | 2973 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 205 | 2975 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 206 | 2983 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 207 | 2985 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 208 | 2994 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2995 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2996 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 211 | 3004 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 212 | 3005 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 213 | 3006 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 214 | 3009 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 215 | 3011 | `/aiLessonImports/{importId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 216 | 3012 | `/aiUsageBudgets/{districtId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 217 | 3013 | `/aiUsageMonths/{monthId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 218 | 3014 | `/aiUsageLedger/{lineId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 3017 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 220 | 3021 | `/classTeachingSettings/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 221 | 3022 | `/classTeachingSettings/{classId}/changes/{changeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 222 | 3023 | `/teacherTeachingSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 223 | 3024 | `/teacherTeachingSettings/{teacherEmail}/changes/{changeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 224 | 3028 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 225 | 3029 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 226 | 3037 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 227 | 3041 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 228 | 3049 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 229 | 3060 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 230 | 3065 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 231 | 3066 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 232 | 3067 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 233 | 3068 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 234 | 3069 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 3073 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 3074 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 237 | 3075 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 238 | 3076 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 239 | 3077 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 240 | 3078 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 241 | 3083 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 242 | 3084 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 3100 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 244 | 3102 | `/districts/{districtId}/settings/{settingId}` | get | ROLE-WIDE | role | districtRecord |
| 245 | 3103 | `/districts/{districtId}/settings/{settingId}` | create, update, delete | ROLE-WIDE | role | districtRecord |
| 246 | 3105 | `/districts/{districtId}/status/{statusId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 247 | 3115 | `/outsideIds/{key}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 3123 | `/schools/{schoolId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 3127 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 3128 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 3129 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 3130 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 253 | 3131 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 254 | 3132 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 255 | 3133 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 256 | 3134 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 257 | 3135 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 258 | 3136 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 259 | 3137 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 260 | 3138 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 261 | 3139 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 262 | 3142 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 263 | 3149 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 264 | 3150 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 265 | 3155 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 266 | 3158 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 267 | 3159 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 268 | 3164 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 269 | 3165 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 270 | 3169 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 271 | 3170 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 272 | 3173 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
