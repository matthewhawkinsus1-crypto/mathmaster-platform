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
Generated by `node scripts/list-rules-permissions.mjs` on `claude/lane-restroom-pass` (the restroom pass, build step 2). Do not edit by hand: run the script again.

### Totals

| Kind | Permissions (`allow` statements) |
| --- | ---: |
| NOBODY | 139 |
| OWNER-TIED | 30 |
| ROLE-WIDE | 21 |
| MIXED | 84 |
| **All** | **274** |

Granting permissions (not `if false`): 135. Role-wide reads or lists (a whole role, not the administrator alone, may read): 10, of which 6 are on a district's records. Browser query sites naming those collections: 7 in all, 6 on a district's records.

### The role-wide pile: reads and lists open to a whole role

| Line | Path | Operations | Whose | Query sites | Browser files |
| ---: | --- | --- | --- | ---: | --- |
| 2046 | `/assignments/{assignmentId}` | get | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2052 | `/assignments/{assignmentId}` | list | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2121 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2406 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2434 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2463 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2493 | `/pathQuestionBank/{questionId}` | get, list | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2503 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2516 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2549 | `/modelingLabDefinitions/{labId}` | get, list | district | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1313 | `/classRewardCatalogs/{classId}` | list | district |
| 1334 | `/latePassClassPolicies/{classId}` | list | district |
| 2093 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2098 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2453 | `/platformHealthDaily/{day}` | get, list | platform |
| 2524 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2532 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2537 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 929 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 930 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 944 | `/grades/{studentId}` | create | MIXED | owner, role | district |
| 5 | 953 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 965 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 966 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 970 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 979 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 980 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 981 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 986 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 987 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 994 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 995 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 997 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 998 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 1004 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 1005 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 1006 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 1013 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 1014 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 1015 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 1026 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 1027 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 1036 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 1037 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 1043 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 1044 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 1045 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 1046 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1062 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1063 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1064 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1065 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1074 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1081 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1085 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1086 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1087 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1100 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1101 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1112 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 44 | 1126 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 45 | 1127 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 46 | 1151 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 47 | 1158 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 48 | 1159 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 49 | 1181 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 50 | 1189 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 51 | 1190 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 52 | 1202 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1203 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1210 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 55 | 1211 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 56 | 1239 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 57 | 1243 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 58 | 1247 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 59 | 1248 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 60 | 1256 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 61 | 1268 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 62 | 1272 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1282 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 64 | 1283 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 65 | 1312 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 66 | 1313 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 67 | 1314 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1325 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 69 | 1326 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 70 | 1333 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 71 | 1334 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 72 | 1335 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1343 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 74 | 1347 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 75 | 1356 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 76 | 1360 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 77 | 1365 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 78 | 1377 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 79 | 1378 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 80 | 1393 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 81 | 1497 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 82 | 1500 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 83 | 1501 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 84 | 1536 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 85 | 1546 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 86 | 1550 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 87 | 1551 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 88 | 1559 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 89 | 1569 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 90 | 1602 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 91 | 1615 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 92 | 1620 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 93 | 1642 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 94 | 1646 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 95 | 1652 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 96 | 1677 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 97 | 1690 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 98 | 1691 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 99 | 1695 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 100 | 1700 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 101 | 1717 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 102 | 1723 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 103 | 1730 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 104 | 1735 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 105 | 1743 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 106 | 1748 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 107 | 1755 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 108 | 1757 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 109 | 1765 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 110 | 1768 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 111 | 1770 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 112 | 1778 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 113 | 1783 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 114 | 1789 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 115 | 1791 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 116 | 1798 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 117 | 1799 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 118 | 1811 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 119 | 1813 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 120 | 1823 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 121 | 1825 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 122 | 1834 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 123 | 1842 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 124 | 1848 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 125 | 1851 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 126 | 1861 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 127 | 1862 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 128 | 1863 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 129 | 2046 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 130 | 2052 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 131 | 2055 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 132 | 2058 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 133 | 2059 | `/assignments/{assignmentId}` | update | ROLE-WIDE | admin, role | district |
| 134 | 2085 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 135 | 2086 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 136 | 2093 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 137 | 2094 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 138 | 2098 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 139 | 2099 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 140 | 2121 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 141 | 2122 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 142 | 2161 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 143 | 2162 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 144 | 2180 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 145 | 2194 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 146 | 2233 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 147 | 2237 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 148 | 2247 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 149 | 2256 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 150 | 2276 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 151 | 2277 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 152 | 2294 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 153 | 2295 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 154 | 2319 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 155 | 2320 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 156 | 2328 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 157 | 2332 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 158 | 2336 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 159 | 2349 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 160 | 2354 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 161 | 2358 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 162 | 2364 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 163 | 2376 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 164 | 2381 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 165 | 2385 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 166 | 2406 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 167 | 2407 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 168 | 2420 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 169 | 2421 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 170 | 2422 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 171 | 2427 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 172 | 2434 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 173 | 2435 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 174 | 2453 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 175 | 2454 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 176 | 2456 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 177 | 2463 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 178 | 2464 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 179 | 2476 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 180 | 2482 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 181 | 2493 | `/pathQuestionBank/{questionId}` | get, list | ROLE-WIDE | role | platform |
| 182 | 2494 | `/pathQuestionBank/{questionId}` | create, update, delete | NOBODY | nobody | platform |
| 183 | 2503 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 184 | 2504 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 185 | 2516 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 186 | 2517 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 187 | 2524 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 188 | 2525 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 189 | 2532 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 190 | 2533 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 191 | 2537 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 192 | 2538 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 193 | 2549 | `/modelingLabDefinitions/{labId}` | get, list | ROLE-WIDE | role | district |
| 194 | 2550 | `/modelingLabDefinitions/{labId}` | create | ROLE-WIDE | role | district |
| 195 | 2556 | `/modelingLabDefinitions/{labId}` | update, delete | NOBODY | nobody | district |
| 196 | 2567 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 197 | 2583 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 198 | 2584 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 199 | 2591 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 200 | 2592 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 201 | 2600 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 202 | 2601 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 203 | 2610 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 204 | 2611 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 205 | 2612 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 206 | 2620 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 207 | 2621 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 208 | 2622 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2625 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2628 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 211 | 2632 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 212 | 2633 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 213 | 2641 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 214 | 2644 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 215 | 2652 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 216 | 2663 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 217 | 2668 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 218 | 2669 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 2670 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 220 | 2671 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 221 | 2672 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 222 | 2676 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 223 | 2677 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 224 | 2678 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 225 | 2679 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 226 | 2680 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 227 | 2681 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 228 | 2686 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 229 | 2687 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 230 | 2696 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 231 | 2697 | `/districts/{districtId}/settings/{settingId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 232 | 2698 | `/districts/{districtId}/status/{statusId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 233 | 2708 | `/outsideIds/{key}` | get, list, create, update, delete | NOBODY | nobody | district |
| 234 | 2716 | `/schools/{schoolId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 2720 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 2721 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 237 | 2722 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 238 | 2723 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 239 | 2724 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 240 | 2725 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 241 | 2726 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 242 | 2727 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 2728 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 244 | 2729 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 245 | 2730 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 246 | 2731 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 247 | 2732 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 2735 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 2742 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 2743 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 2748 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 2751 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 253 | 2752 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 254 | 2757 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 255 | 2758 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 256 | 2762 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 257 | 2763 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 258 | 2775 | `/restroomPassClassPolicies/{classId}` | get | OWNER-TIED | owner | district |
| 259 | 2776 | `/restroomPassClassPolicies/{classId}` | list | NOBODY | nobody | district |
| 260 | 2777 | `/restroomPassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 261 | 2780 | `/restroomPassBoards/{classId}` | get | OWNER-TIED | owner | district |
| 262 | 2781 | `/restroomPassBoards/{classId}` | list | NOBODY | nobody | district |
| 263 | 2782 | `/restroomPassBoards/{classId}` | create, update, delete | NOBODY | nobody | district |
| 264 | 2789 | `/restroomPassRequests/{requestId}` | get, list | OWNER-TIED | owner | district |
| 265 | 2790 | `/restroomPassRequests/{requestId}` | create, update, delete | NOBODY | nobody | district |
| 266 | 2798 | `/restroomPassTickets/{requestId}` | get, list | OWNER-TIED | owner | district |
| 267 | 2799 | `/restroomPassTickets/{requestId}` | create, update, delete | NOBODY | nobody | district |
| 268 | 2805 | `/restroomPassStudentStatus/{statusId}` | get, list | OWNER-TIED | owner | district |
| 269 | 2806 | `/restroomPassStudentStatus/{statusId}` | create, update, delete | NOBODY | nobody | district |
| 270 | 2809 | `/restroomPassMarks/{markId}` | get, list | OWNER-TIED | owner | district |
| 271 | 2810 | `/restroomPassMarks/{markId}` | create, update, delete | NOBODY | nobody | district |
| 272 | 2815 | `/restroomPassShares/{shareId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 273 | 2816 | `/hallPassOutbox/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 274 | 2820 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
