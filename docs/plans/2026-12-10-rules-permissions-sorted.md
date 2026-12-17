# The database rules' permissions, sorted by who they let in

**Date:** 2026-12-10. **For:** the district platform lead, for priorities item 10 and the rules-enforcement design (`docs/plans/2026-12-10-district-rules-enforcement-design.md`, "A way to make the browser's part much smaller").
**Made by:** `node scripts/list-rules-permissions.mjs` (read-only; logic in `scripts/lib/rulesPermissions.mjs`), checked a second way by hand (below). `tests/platform/rulesPermissions.test.mjs` fails when `firestore.rules` gains or loses an `allow` that the table at the end does not have.

## The conclusions first

1. **The role-wide pile is small.** Of 253 `allow` statements, 124 let nobody in. Of the 129 that grant, only **11 let a whole role (not the administrator alone) read or list**, and only **7 of those are on a district's records**: `assignments` (get, list), `assignmentKeys`, `settings`, `classes`, `modelingLabDefinitions`, `examQuestionBank`. The other four (`platformFlags`, `pathQuestionBank`, `pathCoverage`, `pathReleaseState`) are the platform's, the same for every district, and need no district at all.
2. **Only 5 browser query sites touch the district part of that pile**, in 4 files: `assignments` in `src/App.jsx:1820` and `:2244`, `src/app/shell/useAssignmentListeners.js:66`, `src/platform/assignments/studentAssignmentScope.js:59`; and `classes` in `src/App.jsx:1979`. (A sixth, `src/platform/path/pathBankSimulationService.js:20`, reads the platform's question bank and needs no district.) **That is the size of item 10's query work**: five queries that must ask by district, not "every query".
3. **Three role-wide reads have no browser query at all:** `assignmentKeys` (any teacher may read every answer key; the browser never does), `examQuestionBank` and `modelingLabDefinitions` (the browser only writes single records). They can be narrowed, or given the district check, with no browser change.
   *2026-12-13:* `examQuestionBank` is now closed to every browser (read and write), and `pathQuestionBank` is read-only for teachers, with no browser writes (`docs/plans/2026-12-13-shared-banks.md`). The table below is regenerated; the counts in these conclusions are those of 2026-12-10.

*2026-12-14:* `modelingLabDefinitions` is read by teachers as before. A browser creates a definition only in the same commit as its new assignment, and updates or deletes none (decision 74, `docs/plans/2026-12-13-modeling-lab-evaluation-lost.md`). The table below is regenerated again.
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
Generated by `node scripts/list-rules-permissions.mjs` at commit `1a706491a`. Do not edit by hand: run the script again.

### Totals

| Kind | Permissions (`allow` statements) |
| --- | ---: |
| NOBODY | 130 |
| OWNER-TIED | 24 |
| ROLE-WIDE | 21 |
| MIXED | 84 |
| **All** | **259** |

Granting permissions (not `if false`): 129. Role-wide reads or lists (a whole role, not the administrator alone, may read): 10, of which 6 are on a district's records. Browser query sites naming those collections: 7 in all, 6 on a district's records.

### The role-wide pile: reads and lists open to a whole role

| Line | Path | Operations | Whose | Query sites | Browser files |
| ---: | --- | --- | --- | ---: | --- |
| 2103 | `/assignments/{assignmentId}` | get | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2109 | `/assignments/{assignmentId}` | list | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2184 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2469 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2497 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2526 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2556 | `/pathQuestionBank/{questionId}` | get, list | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2566 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2579 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2612 | `/modelingLabDefinitions/{labId}` | get, list | district | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1370 | `/classRewardCatalogs/{classId}` | list | district |
| 1391 | `/latePassClassPolicies/{classId}` | list | district |
| 2150 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2161 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2516 | `/platformHealthDaily/{day}` | get, list | platform |
| 2587 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2595 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2600 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 986 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 987 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 1001 | `/grades/{studentId}` | create | MIXED | owner, role | district |
| 5 | 1010 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 1022 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 1023 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 1027 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 1036 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 1037 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 1038 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 1043 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 1044 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 1051 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 1052 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 1054 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 1055 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 1061 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 1062 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 1063 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 1070 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 1071 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 1072 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 1083 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 1084 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 1093 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 1094 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 1100 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 1101 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 1102 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 1103 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1119 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1120 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1121 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1122 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1131 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1138 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1142 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1143 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1144 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1157 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1158 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1169 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 44 | 1183 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 45 | 1184 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 46 | 1208 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 47 | 1215 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 48 | 1216 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 49 | 1238 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 50 | 1246 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 51 | 1247 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 52 | 1259 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1260 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1267 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 55 | 1268 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 56 | 1296 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 57 | 1300 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 58 | 1304 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 59 | 1305 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 60 | 1313 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 61 | 1325 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 62 | 1329 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1339 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 64 | 1340 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 65 | 1369 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 66 | 1370 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 67 | 1371 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1382 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 69 | 1383 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 70 | 1390 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 71 | 1391 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 72 | 1392 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1400 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 74 | 1404 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 75 | 1413 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 76 | 1417 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 77 | 1422 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 78 | 1434 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 79 | 1435 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 80 | 1450 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 81 | 1554 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 82 | 1557 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 83 | 1558 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 84 | 1593 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 85 | 1603 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 86 | 1607 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 87 | 1608 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 88 | 1616 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 89 | 1626 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 90 | 1659 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 91 | 1672 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 92 | 1677 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 93 | 1699 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 94 | 1703 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 95 | 1709 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 96 | 1734 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 97 | 1747 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 98 | 1748 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 99 | 1752 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 100 | 1757 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 101 | 1774 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 102 | 1780 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 103 | 1787 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 104 | 1792 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 105 | 1800 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 106 | 1805 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 107 | 1812 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 108 | 1814 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 109 | 1822 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 110 | 1825 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 111 | 1827 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 112 | 1835 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 113 | 1840 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 114 | 1846 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 115 | 1848 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 116 | 1855 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 117 | 1856 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 118 | 1868 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 119 | 1870 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 120 | 1880 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 121 | 1882 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 122 | 1891 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 123 | 1899 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 124 | 1905 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 125 | 1908 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 126 | 1918 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 127 | 1919 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 128 | 1920 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 129 | 2103 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 130 | 2109 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 131 | 2112 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 132 | 2115 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 133 | 2116 | `/assignments/{assignmentId}` | update | ROLE-WIDE | admin, role | district |
| 134 | 2142 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 135 | 2143 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 136 | 2150 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 137 | 2151 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 138 | 2157 | `/platformAuditLog/{entryId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 139 | 2161 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 140 | 2162 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 141 | 2184 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 142 | 2185 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 143 | 2224 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 144 | 2225 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 145 | 2243 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 146 | 2257 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 147 | 2296 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 148 | 2300 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 149 | 2310 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 150 | 2319 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 151 | 2339 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 152 | 2340 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 153 | 2357 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 154 | 2358 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 155 | 2382 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 156 | 2383 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 157 | 2391 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 158 | 2395 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 159 | 2399 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 160 | 2412 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 161 | 2417 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 162 | 2421 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 163 | 2427 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 164 | 2439 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 165 | 2444 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 166 | 2448 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 167 | 2469 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 168 | 2470 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 169 | 2483 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 170 | 2484 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 171 | 2485 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 172 | 2490 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 173 | 2497 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 174 | 2498 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 175 | 2516 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 176 | 2517 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 177 | 2519 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 178 | 2526 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 179 | 2527 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 180 | 2539 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 181 | 2545 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 182 | 2556 | `/pathQuestionBank/{questionId}` | get, list | ROLE-WIDE | role | platform |
| 183 | 2557 | `/pathQuestionBank/{questionId}` | create, update, delete | NOBODY | nobody | platform |
| 184 | 2566 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 185 | 2567 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 186 | 2579 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 187 | 2580 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 188 | 2587 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 189 | 2588 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 190 | 2595 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 191 | 2596 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 192 | 2600 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 193 | 2601 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 194 | 2612 | `/modelingLabDefinitions/{labId}` | get, list | ROLE-WIDE | role | district |
| 195 | 2613 | `/modelingLabDefinitions/{labId}` | create | ROLE-WIDE | role | district |
| 196 | 2619 | `/modelingLabDefinitions/{labId}` | update, delete | NOBODY | nobody | district |
| 197 | 2630 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 198 | 2646 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 199 | 2647 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 200 | 2654 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 201 | 2655 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 202 | 2663 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 203 | 2664 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 204 | 2673 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 205 | 2674 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 206 | 2675 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 207 | 2683 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 208 | 2684 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2685 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2688 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 211 | 2691 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 212 | 2695 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 213 | 2696 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 214 | 2704 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 215 | 2707 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 216 | 2715 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 217 | 2726 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 218 | 2731 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 2732 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 220 | 2733 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 221 | 2734 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 222 | 2735 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 223 | 2739 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 224 | 2740 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 225 | 2741 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 226 | 2742 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 227 | 2743 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 228 | 2744 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 229 | 2749 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 230 | 2750 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 231 | 2759 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 232 | 2760 | `/districts/{districtId}/settings/{settingId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 233 | 2761 | `/districts/{districtId}/status/{statusId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 234 | 2771 | `/outsideIds/{key}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 2779 | `/schools/{schoolId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 2783 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 237 | 2784 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 238 | 2785 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 239 | 2786 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 240 | 2787 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 241 | 2788 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 242 | 2789 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 2790 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 244 | 2791 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 245 | 2792 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 246 | 2793 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 247 | 2794 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 2795 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 2798 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 2805 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 2806 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 2811 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 253 | 2814 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 254 | 2815 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 255 | 2820 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 256 | 2821 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 257 | 2825 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 258 | 2826 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 259 | 2829 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
