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
Generated by `node scripts/list-rules-permissions.mjs` at commit `dced52e2`. Do not edit by hand: run the script again.

### Totals

| Kind | Permissions (`allow` statements) |
| --- | ---: |
| NOBODY | 126 |
| OWNER-TIED | 24 |
| ROLE-WIDE | 21 |
| MIXED | 84 |
| **All** | **255** |

Granting permissions (not `if false`): 129. Role-wide reads or lists (a whole role, not the administrator alone, may read): 11, of which 7 are on a district's records. Browser query sites naming those collections: 6 in all, 5 on a district's records.

### The role-wide pile: reads and lists open to a whole role

| Line | Path | Operations | Whose | Query sites | Browser files |
| ---: | --- | --- | --- | ---: | --- |
| 1994 | `/assignments/{assignmentId}` | get | district | 4 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2000 | `/assignments/{assignmentId}` | list | district | 4 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2069 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2354 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2382 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2411 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2435 | `/pathQuestionBank/{questionId}` | get, list, create, update, delete | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2444 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2457 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2485 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | district | 0 | none found |
| 2492 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | district | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1261 | `/classRewardCatalogs/{classId}` | list | district |
| 1282 | `/latePassClassPolicies/{classId}` | list | district |
| 2041 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2046 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2401 | `/platformHealthDaily/{day}` | get, list | platform |
| 2465 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2473 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2478 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 878 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 879 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 893 | `/grades/{studentId}` | create | MIXED | owner, role | district |
| 5 | 901 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 913 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 914 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 918 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 927 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 928 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 929 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 934 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 935 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 942 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 943 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 945 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 946 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 952 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 953 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 954 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 961 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 962 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 963 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 974 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 975 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 984 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 985 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 991 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 992 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 993 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 994 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1010 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1011 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1012 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1013 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1022 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1029 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1033 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1034 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1035 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1048 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1049 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1060 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 44 | 1074 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 45 | 1075 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 46 | 1099 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 47 | 1106 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 48 | 1107 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 49 | 1129 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 50 | 1137 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 51 | 1138 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 52 | 1150 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1151 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1158 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 55 | 1159 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 56 | 1187 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 57 | 1191 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 58 | 1195 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 59 | 1196 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 60 | 1204 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 61 | 1216 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 62 | 1220 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1230 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 64 | 1231 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 65 | 1260 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 66 | 1261 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 67 | 1262 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1273 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 69 | 1274 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 70 | 1281 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 71 | 1282 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 72 | 1283 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1291 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 74 | 1295 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 75 | 1304 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 76 | 1308 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 77 | 1313 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 78 | 1325 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 79 | 1326 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 80 | 1341 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 81 | 1445 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 82 | 1448 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 83 | 1449 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 84 | 1484 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 85 | 1494 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 86 | 1498 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 87 | 1499 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 88 | 1507 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 89 | 1517 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 90 | 1550 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 91 | 1563 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 92 | 1568 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 93 | 1590 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 94 | 1594 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 95 | 1600 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 96 | 1625 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 97 | 1638 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 98 | 1639 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 99 | 1643 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 100 | 1648 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 101 | 1665 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 102 | 1671 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 103 | 1678 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 104 | 1683 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 105 | 1691 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 106 | 1696 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 107 | 1703 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 108 | 1705 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 109 | 1713 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 110 | 1716 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 111 | 1718 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 112 | 1726 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 113 | 1731 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 114 | 1737 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 115 | 1739 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 116 | 1746 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 117 | 1747 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 118 | 1759 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 119 | 1761 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 120 | 1771 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 121 | 1773 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 122 | 1782 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 123 | 1790 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 124 | 1796 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 125 | 1799 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 126 | 1809 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 127 | 1810 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 128 | 1811 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 129 | 1994 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 130 | 2000 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 131 | 2003 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 132 | 2006 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 133 | 2007 | `/assignments/{assignmentId}` | update | ROLE-WIDE | admin, role | district |
| 134 | 2033 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 135 | 2034 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 136 | 2041 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 137 | 2042 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 138 | 2046 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 139 | 2047 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 140 | 2069 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 141 | 2070 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 142 | 2109 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 143 | 2110 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 144 | 2128 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 145 | 2142 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 146 | 2181 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 147 | 2185 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 148 | 2195 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 149 | 2204 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 150 | 2224 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 151 | 2225 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 152 | 2242 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 153 | 2243 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 154 | 2267 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 155 | 2268 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 156 | 2276 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 157 | 2280 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 158 | 2284 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 159 | 2297 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 160 | 2302 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 161 | 2306 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 162 | 2312 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 163 | 2324 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 164 | 2329 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 165 | 2333 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 166 | 2354 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 167 | 2355 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 168 | 2368 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 169 | 2369 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 170 | 2370 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 171 | 2375 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 172 | 2382 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 173 | 2383 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 174 | 2401 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 175 | 2402 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 176 | 2404 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 177 | 2411 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 178 | 2412 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 179 | 2424 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 180 | 2430 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 181 | 2435 | `/pathQuestionBank/{questionId}` | get, list, create, update, delete | ROLE-WIDE | role | platform |
| 182 | 2444 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 183 | 2445 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 184 | 2457 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 185 | 2458 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 186 | 2465 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 187 | 2466 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 188 | 2473 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 189 | 2474 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 190 | 2478 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 191 | 2479 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 192 | 2485 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 193 | 2492 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 194 | 2508 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 195 | 2509 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 196 | 2516 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 197 | 2517 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 198 | 2525 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 199 | 2526 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 200 | 2535 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 201 | 2536 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 202 | 2537 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 203 | 2545 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 204 | 2546 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 205 | 2547 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 206 | 2550 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 207 | 2553 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 208 | 2557 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2558 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2566 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 211 | 2569 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 212 | 2577 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 213 | 2588 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 214 | 2593 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 215 | 2594 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 216 | 2595 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 217 | 2596 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 218 | 2597 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 2601 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 220 | 2602 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 221 | 2603 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 222 | 2604 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 223 | 2605 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 224 | 2606 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 225 | 2611 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 226 | 2612 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 227 | 2621 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 228 | 2622 | `/districts/{districtId}/settings/{settingId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 229 | 2623 | `/districts/{districtId}/status/{statusId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 230 | 2633 | `/outsideIds/{key}` | get, list, create, update, delete | NOBODY | nobody | district |
| 231 | 2641 | `/schools/{schoolId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 232 | 2645 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 233 | 2646 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 234 | 2647 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 2648 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 2649 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 237 | 2650 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 238 | 2651 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 239 | 2652 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 240 | 2653 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 241 | 2654 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 242 | 2655 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 2656 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 244 | 2657 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 245 | 2660 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 246 | 2667 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 247 | 2668 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 2673 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 2676 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 2677 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 2682 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 2683 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 253 | 2687 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 254 | 2688 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 255 | 2691 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
