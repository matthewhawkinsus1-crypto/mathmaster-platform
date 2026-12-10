# The database rules' permissions, sorted by who they let in

**Date:** 2026-12-10. **For:** the district platform lead, for priorities item 10 and the rules-enforcement design (`docs/plans/2026-12-10-district-rules-enforcement-design.md`, "A way to make the browser's part much smaller").
**Made by:** `node scripts/list-rules-permissions.mjs` (read-only; logic in `scripts/lib/rulesPermissions.mjs`), checked a second way by hand (below). `tests/platform/rulesPermissions.test.mjs` fails when `firestore.rules` gains or loses an `allow` that the table at the end does not have.

## The conclusions first

1. **The role-wide pile is small.** Of 252 `allow` statements, 123 let nobody in. Of the 129 that grant, only **11 let a whole role (not the administrator alone) read or list**, and only **7 of those are on a district's records**: `assignments` (get, list), `assignmentKeys`, `settings`, `classes`, `modelingLabDefinitions`, `examQuestionBank`. The other four (`platformFlags`, `pathQuestionBank`, `pathCoverage`, `pathReleaseState`) are the platform's, the same for every district, and need no district at all.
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
Generated by `node scripts/list-rules-permissions.mjs` at commit `80e27e33`. Do not edit by hand: run the script again.

### Totals

| Kind | Permissions (`allow` statements) |
| --- | ---: |
| NOBODY | 123 |
| OWNER-TIED | 24 |
| ROLE-WIDE | 21 |
| MIXED | 84 |
| **All** | **252** |

Granting permissions (not `if false`): 129. Role-wide reads or lists (a whole role, not the administrator alone, may read): 11, of which 7 are on a district's records. Browser query sites naming those collections: 6 in all, 5 on a district's records.

### The role-wide pile: reads and lists open to a whole role

| Line | Path | Operations | Whose | Query sites | Browser files |
| ---: | --- | --- | --- | ---: | --- |
| 2068 | `/assignments/{assignmentId}` | get | district | 4 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2074 | `/assignments/{assignmentId}` | list | district | 4 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2143 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2428 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2456 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2485 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2509 | `/pathQuestionBank/{questionId}` | get, list, create, update, delete | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2518 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2531 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2559 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | district | 0 | none found |
| 2566 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | district | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1333 | `/classRewardCatalogs/{classId}` | list | district |
| 1354 | `/latePassClassPolicies/{classId}` | list | district |
| 2115 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2120 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2475 | `/platformHealthDaily/{day}` | get, list | platform |
| 2539 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2547 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2552 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 948 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 949 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 963 | `/grades/{studentId}` | create | MIXED | owner, role | district |
| 5 | 971 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 983 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 984 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 988 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 997 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 998 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 999 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 1004 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 1005 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 1012 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 1013 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 1015 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 1016 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 1022 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 1023 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 1024 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 1031 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 1032 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 1033 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 1044 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 1045 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 1054 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 1055 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 1061 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 1062 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 1063 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 1064 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1080 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1081 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1082 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1083 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1092 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1099 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1103 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1104 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1105 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1118 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1119 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1130 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 44 | 1144 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 45 | 1145 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 46 | 1169 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 47 | 1176 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 48 | 1177 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 49 | 1199 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 50 | 1207 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 51 | 1208 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 52 | 1220 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1221 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1228 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 55 | 1229 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 56 | 1257 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 57 | 1261 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 58 | 1265 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 59 | 1266 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 60 | 1274 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 61 | 1286 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 62 | 1290 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1300 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 64 | 1301 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 65 | 1332 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 66 | 1333 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 67 | 1334 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1345 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 69 | 1346 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 70 | 1353 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 71 | 1354 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 72 | 1355 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1363 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 74 | 1367 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 75 | 1376 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 76 | 1380 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 77 | 1385 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 78 | 1397 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 79 | 1398 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 80 | 1413 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 81 | 1518 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 82 | 1521 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 83 | 1522 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 84 | 1557 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 85 | 1567 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 86 | 1571 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 87 | 1572 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 88 | 1580 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 89 | 1590 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 90 | 1624 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 91 | 1637 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 92 | 1642 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 93 | 1664 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 94 | 1668 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 95 | 1674 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 96 | 1699 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 97 | 1712 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 98 | 1713 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 99 | 1717 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 100 | 1722 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 101 | 1739 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 102 | 1745 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 103 | 1752 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 104 | 1757 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 105 | 1765 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 106 | 1770 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 107 | 1777 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 108 | 1779 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 109 | 1787 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 110 | 1790 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 111 | 1792 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 112 | 1800 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 113 | 1805 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 114 | 1811 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 115 | 1813 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 116 | 1820 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 117 | 1821 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 118 | 1833 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 119 | 1835 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 120 | 1845 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 121 | 1847 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 122 | 1856 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 123 | 1864 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 124 | 1870 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 125 | 1873 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 126 | 1883 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 127 | 1884 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 128 | 1885 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 129 | 2068 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 130 | 2074 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 131 | 2077 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 132 | 2080 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 133 | 2081 | `/assignments/{assignmentId}` | update | ROLE-WIDE | admin, role | district |
| 134 | 2107 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 135 | 2108 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 136 | 2115 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 137 | 2116 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 138 | 2120 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 139 | 2121 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 140 | 2143 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 141 | 2144 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 142 | 2183 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 143 | 2184 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 144 | 2202 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 145 | 2216 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 146 | 2255 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 147 | 2259 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 148 | 2269 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 149 | 2278 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 150 | 2298 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 151 | 2299 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 152 | 2316 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 153 | 2317 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 154 | 2341 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 155 | 2342 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 156 | 2350 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 157 | 2354 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 158 | 2358 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 159 | 2371 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 160 | 2376 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 161 | 2380 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 162 | 2386 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 163 | 2398 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 164 | 2403 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 165 | 2407 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 166 | 2428 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 167 | 2429 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 168 | 2442 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 169 | 2443 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 170 | 2444 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 171 | 2449 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 172 | 2456 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 173 | 2457 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 174 | 2475 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 175 | 2476 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 176 | 2478 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 177 | 2485 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 178 | 2486 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 179 | 2498 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 180 | 2504 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 181 | 2509 | `/pathQuestionBank/{questionId}` | get, list, create, update, delete | ROLE-WIDE | role | platform |
| 182 | 2518 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 183 | 2519 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 184 | 2531 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 185 | 2532 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 186 | 2539 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 187 | 2540 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 188 | 2547 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 189 | 2548 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 190 | 2552 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 191 | 2553 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 192 | 2559 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 193 | 2566 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 194 | 2582 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 195 | 2583 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 196 | 2590 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 197 | 2591 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 198 | 2599 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 199 | 2600 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 200 | 2609 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 201 | 2610 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 202 | 2611 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 203 | 2619 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 204 | 2620 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 205 | 2621 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 206 | 2624 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 207 | 2627 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 208 | 2631 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2632 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2640 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 211 | 2643 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 212 | 2651 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 213 | 2662 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 214 | 2667 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 215 | 2668 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 216 | 2669 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 217 | 2670 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 218 | 2671 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 2675 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 220 | 2676 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 221 | 2677 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 222 | 2678 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 223 | 2679 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 224 | 2680 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 225 | 2685 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 226 | 2686 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 227 | 2695 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 228 | 2696 | `/districts/{districtId}/settings/{settingId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 229 | 2701 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 230 | 2702 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 231 | 2703 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 232 | 2704 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 233 | 2705 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 234 | 2706 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 2707 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 2708 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 237 | 2709 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 238 | 2710 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 239 | 2711 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 240 | 2712 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 241 | 2713 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 242 | 2716 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 2723 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 244 | 2724 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 245 | 2729 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 246 | 2732 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 247 | 2733 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 2738 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 2739 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 2743 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 2744 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 2747 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
