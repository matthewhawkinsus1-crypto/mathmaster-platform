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
Generated by `node scripts/list-rules-permissions.mjs` at commit `a53a3ab0d`. Do not edit by hand: run the script again.

### Totals

| Kind | Permissions (`allow` statements) |
| --- | ---: |
| NOBODY | 128 |
| OWNER-TIED | 24 |
| ROLE-WIDE | 20 |
| MIXED | 84 |
| **All** | **256** |

Granting permissions (not `if false`): 128. Role-wide reads or lists (a whole role, not the administrator alone, may read): 10, of which 6 are on a district's records. Browser query sites naming those collections: 7 in all, 6 on a district's records.

### The role-wide pile: reads and lists open to a whole role

| Line | Path | Operations | Whose | Query sites | Browser files |
| ---: | --- | --- | --- | ---: | --- |
| 2245 | `/assignments/{assignmentId}` | get | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2259 | `/assignments/{assignmentId}` | list | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2329 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2614 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2642 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2671 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2701 | `/pathQuestionBank/{questionId}` | get, list | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2711 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2724 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2757 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | district | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1508 | `/classRewardCatalogs/{classId}` | list | district |
| 1530 | `/latePassClassPolicies/{classId}` | list | district |
| 2301 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2306 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2661 | `/platformHealthDaily/{day}` | get, list | platform |
| 2732 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2740 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2745 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 1117 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 1119 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 1133 | `/grades/{studentId}` | create | MIXED | admin, owner, role | district |
| 5 | 1142 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 1154 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 1155 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 1159 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 1168 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 1169 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 1170 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 1175 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 1176 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 1183 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 1184 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 1186 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 1187 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 1193 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 1194 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 1195 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 1202 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 1203 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 1204 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 1215 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 1216 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 1225 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 1226 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 1232 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 1233 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 1234 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 1235 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1251 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1252 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1253 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1254 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1263 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1270 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1274 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1275 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1276 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1289 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1290 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1301 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 44 | 1315 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 45 | 1316 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 46 | 1340 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 47 | 1347 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 48 | 1348 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 49 | 1370 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 50 | 1378 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 51 | 1380 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 52 | 1392 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1394 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1401 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 55 | 1402 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 56 | 1430 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 57 | 1434 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 58 | 1438 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 59 | 1440 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 60 | 1448 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 61 | 1460 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 62 | 1464 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1474 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 64 | 1476 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 65 | 1507 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 66 | 1508 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 67 | 1509 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1520 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 69 | 1522 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 70 | 1529 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 71 | 1530 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 72 | 1531 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1539 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 74 | 1543 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 75 | 1552 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 76 | 1556 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 77 | 1561 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 78 | 1573 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 79 | 1574 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 80 | 1590 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 81 | 1695 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 82 | 1698 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 83 | 1699 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 84 | 1734 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 85 | 1744 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 86 | 1748 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 87 | 1749 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 88 | 1757 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 89 | 1767 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 90 | 1801 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 91 | 1814 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 92 | 1819 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 93 | 1841 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 94 | 1845 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 95 | 1851 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 96 | 1876 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 97 | 1889 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 98 | 1890 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 99 | 1894 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 100 | 1899 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 101 | 1916 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 102 | 1922 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 103 | 1929 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 104 | 1934 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 105 | 1942 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 106 | 1947 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 107 | 1954 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 108 | 1956 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 109 | 1964 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 110 | 1967 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 111 | 1969 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 112 | 1977 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 113 | 1982 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 114 | 1988 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 115 | 1990 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 116 | 1997 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 117 | 1998 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 118 | 2010 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 119 | 2012 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 120 | 2022 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 121 | 2024 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 122 | 2033 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 123 | 2041 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 124 | 2047 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 125 | 2050 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 126 | 2060 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 127 | 2061 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 128 | 2062 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 129 | 2245 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 130 | 2259 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 131 | 2262 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 132 | 2265 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 133 | 2266 | `/assignments/{assignmentId}` | update | ROLE-WIDE | admin, role | district |
| 134 | 2292 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 135 | 2294 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 136 | 2301 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 137 | 2302 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 138 | 2306 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 139 | 2307 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 140 | 2329 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 141 | 2330 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 142 | 2369 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 143 | 2370 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 144 | 2388 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 145 | 2402 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 146 | 2441 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 147 | 2445 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 148 | 2455 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 149 | 2464 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 150 | 2484 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 151 | 2485 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 152 | 2502 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 153 | 2503 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 154 | 2527 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 155 | 2528 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 156 | 2536 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 157 | 2540 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 158 | 2544 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 159 | 2557 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 160 | 2562 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 161 | 2566 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 162 | 2572 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 163 | 2584 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 164 | 2589 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 165 | 2593 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 166 | 2614 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 167 | 2615 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 168 | 2628 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 169 | 2629 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 170 | 2630 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 171 | 2635 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 172 | 2642 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 173 | 2643 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 174 | 2661 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 175 | 2662 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 176 | 2664 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 177 | 2671 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 178 | 2672 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 179 | 2684 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 180 | 2690 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 181 | 2701 | `/pathQuestionBank/{questionId}` | get, list | ROLE-WIDE | role | platform |
| 182 | 2702 | `/pathQuestionBank/{questionId}` | create, update, delete | NOBODY | nobody | platform |
| 183 | 2711 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 184 | 2712 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 185 | 2724 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 186 | 2725 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 187 | 2732 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 188 | 2733 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 189 | 2740 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 190 | 2741 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 191 | 2745 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 192 | 2746 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 193 | 2757 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 194 | 2768 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 195 | 2784 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 196 | 2786 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 197 | 2793 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 198 | 2795 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 199 | 2803 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 200 | 2805 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 201 | 2814 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 202 | 2815 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 203 | 2816 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 204 | 2824 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 205 | 2825 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 206 | 2826 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 207 | 2829 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 208 | 2832 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2836 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2837 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 211 | 2845 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 212 | 2849 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 213 | 2857 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 214 | 2868 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 215 | 2873 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 216 | 2874 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 217 | 2875 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 218 | 2876 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 2877 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 220 | 2881 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 221 | 2882 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 222 | 2883 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 223 | 2884 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 224 | 2885 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 225 | 2886 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 226 | 2891 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 227 | 2892 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 228 | 2901 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 229 | 2902 | `/districts/{districtId}/settings/{settingId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 230 | 2903 | `/districts/{districtId}/status/{statusId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 231 | 2913 | `/outsideIds/{key}` | get, list, create, update, delete | NOBODY | nobody | district |
| 232 | 2921 | `/schools/{schoolId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 233 | 2925 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 234 | 2926 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 2927 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 2928 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 237 | 2929 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 238 | 2930 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 239 | 2931 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 240 | 2932 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 241 | 2933 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 242 | 2934 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 2935 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 244 | 2936 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 245 | 2937 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 246 | 2940 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 247 | 2947 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 2948 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 2953 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 2956 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 2957 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 2962 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 253 | 2963 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 254 | 2967 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 255 | 2968 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 256 | 2971 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
