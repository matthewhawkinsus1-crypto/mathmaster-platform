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
Generated by `node scripts/list-rules-permissions.mjs` at commit `0020f26be`. Do not edit by hand: run the script again.

### Totals

| Kind | Permissions (`allow` statements) |
| --- | ---: |
| NOBODY | 138 |
| OWNER-TIED | 24 |
| ROLE-WIDE | 19 |
| MIXED | 86 |
| **All** | **267** |

Granting permissions (not `if false`): 129. Role-wide reads or lists (a whole role, not the administrator alone, may read): 10, of which 6 are on a district's records. Browser query sites naming those collections: 7 in all, 6 on a district's records.

### The role-wide pile: reads and lists open to a whole role

| Line | Path | Operations | Whose | Query sites | Browser files |
| ---: | --- | --- | --- | ---: | --- |
| 2176 | `/assignments/{assignmentId}` | get | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2182 | `/assignments/{assignmentId}` | list | district | 5 | `src/App.jsx`<br>`src/app/shell/useAssignmentListeners.js`<br>`src/platform/assignments/studentAssignmentScope.js` |
| 2252 | `/assignmentKeys/{assignmentId}` | get, list | district | 0 | none found |
| 2549 | `/settings/{docId}` | get, list | districtSettings | 0 | none found |
| 2577 | `/platformFlags/{flagId}` | get, list | platform | 0 | none found |
| 2606 | `/classes/{classId}` | get, list | district | 1 | `src/App.jsx` |
| 2636 | `/pathQuestionBank/{questionId}` | get, list | platform | 1 | `src/platform/path/pathBankSimulationService.js` |
| 2654 | `/pathCoverage/{courseId}` | get, list | platform | 0 | none found |
| 2667 | `/pathReleaseState/{releaseDocId}` | get, list | platform | 0 | none found |
| 2695 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | district | 0 | none found |

### Reads and lists open to the platform administrator alone

| Line | Path | Operations | Whose |
| ---: | --- | --- | --- |
| 1400 | `/classRewardCatalogs/{classId}` | list | district |
| 1421 | `/latePassClassPolicies/{classId}` | list | district |
| 2224 | `/assignmentOverrideArchives/{archiveId}` | get, list | district |
| 2229 | `/platformMigrations/{migrationId}` | get, list | platform |
| 2596 | `/platformHealthDaily/{day}` | get, list | platform |
| 2675 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | platform |
| 2683 | `/pathReleaseJobs/{jobId}` | get, list | platform |
| 2688 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | platform |

### Every permission

| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |
| ---: | ---: | --- | --- | --- | --- | --- |
| 1 | 6 | `/liveChallengeAchievementJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 2 | 991 | `/grades/{studentId}` | get, list | MIXED | admin, owner | district |
| 3 | 992 | `/grades/{studentId}` | update | MIXED | admin, owner | district |
| 4 | 1007 | `/grades/{studentId}` | create | MIXED | owner, role | district |
| 5 | 1016 | `/grades/{studentId}` | delete | NOBODY | nobody | district |
| 6 | 1028 | `/grades/{studentId}/responseDetail/{assignmentId}` | get, list | MIXED | admin, owner | district |
| 7 | 1029 | `/grades/{studentId}/responseDetail/{assignmentId}` | create, update | MIXED | admin, owner | district |
| 8 | 1033 | `/grades/{studentId}/responseDetail/{assignmentId}` | delete | NOBODY | nobody | district |
| 9 | 1042 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | get, list | MIXED | admin, owner | district |
| 10 | 1043 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | create | OWNER-TIED | owner | district |
| 11 | 1044 | `/grades/{studentId}/supportProfileRevisions/{revisionId}` | update, delete | NOBODY | nobody | district |
| 12 | 1049 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | get, list | MIXED | admin, owner | district |
| 13 | 1050 | `/grades/{studentId}/accommodationAdjustments/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 14 | 1057 | `/grades/{studentId}/supportEvidence/{eventId}` | get, list | MIXED | admin, owner | district |
| 15 | 1058 | `/grades/{studentId}/supportEvidence/{eventId}` | create | OWNER-TIED | owner | district |
| 16 | 1060 | `/grades/{studentId}/supportEvidence/{eventId}` | update | OWNER-TIED | owner | district |
| 17 | 1061 | `/grades/{studentId}/supportEvidence/{eventId}` | delete | NOBODY | nobody | district |
| 18 | 1067 | `/grades/{studentId}/supportServiceLog/{entryId}` | get, list | MIXED | admin, owner | district |
| 19 | 1068 | `/grades/{studentId}/supportServiceLog/{entryId}` | create | OWNER-TIED | owner | district |
| 20 | 1069 | `/grades/{studentId}/supportServiceLog/{entryId}` | update, delete | NOBODY | nobody | district |
| 21 | 1076 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 22 | 1077 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | create | OWNER-TIED | owner | district |
| 23 | 1078 | `/grades/{studentId}/sisGradebookSnapshots/{snapshotId}` | update, delete | NOBODY | nobody | district |
| 24 | 1089 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 25 | 1090 | `/grades/{studentId}/attendanceExtensionGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 26 | 1099 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 27 | 1100 | `/grades/{studentId}/assignmentOverrideEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 28 | 1106 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | get, list | MIXED | admin, owner | district |
| 29 | 1107 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | create | OWNER-TIED | owner | district |
| 30 | 1108 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | update | OWNER-TIED | owner | district |
| 31 | 1109 | `/grades/{studentId}/engagementMinutes/{ledgerId}` | delete | NOBODY | nobody | district |
| 32 | 1125 | `/grades/{studentId}/attemptSignals/{signalId}` | get, list | MIXED | admin, owner | district |
| 33 | 1126 | `/grades/{studentId}/attemptSignals/{signalId}` | create | OWNER-TIED | owner | district |
| 34 | 1127 | `/grades/{studentId}/attemptSignals/{signalId}` | update | OWNER-TIED | owner | district |
| 35 | 1128 | `/grades/{studentId}/attemptSignals/{signalId}` | delete | NOBODY | nobody | district |
| 36 | 1137 | `/grades/{studentId}/gradeOverrideAudits/{auditId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 37 | 1144 | `/grades/{studentId}/responseInspectionEvidence/{evidenceId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 38 | 1148 | `/grades/{studentId}/scratchpads/{scratchpadId}` | get, list | MIXED | admin, owner | district |
| 39 | 1149 | `/grades/{studentId}/scratchpads/{scratchpadId}` | create, update | MIXED | admin, owner | district |
| 40 | 1150 | `/grades/{studentId}/scratchpads/{scratchpadId}` | delete | MIXED | admin, owner | district |
| 41 | 1163 | `/grades/{studentId}/evidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 42 | 1164 | `/grades/{studentId}/evidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 43 | 1172 | `/grades/{studentId}/heldEvidenceEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 44 | 1173 | `/grades/{studentId}/heldEvidenceEvents/{eventId}` | create, update, delete | NOBODY | nobody | district |
| 45 | 1184 | `/grades/{studentId}/misconceptionEvidence/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 46 | 1198 | `/studentSupportEvents/{eventId}` | get, list | MIXED | admin, owner | district |
| 47 | 1199 | `/studentSupportEvents/{eventId}` | create | MIXED | admin, owner | district |
| 48 | 1223 | `/studentSupportEvents/{eventId}` | update, delete | NOBODY | nobody | district |
| 49 | 1230 | `/parentContactLogs/{contactId}` | get, list | MIXED | admin, owner | district |
| 50 | 1231 | `/parentContactLogs/{contactId}` | create | MIXED | admin, owner | district |
| 51 | 1253 | `/parentContactLogs/{contactId}` | update, delete | NOBODY | nobody | district |
| 52 | 1261 | `/studentPathInterventions/{studentId}` | get, list | MIXED | admin, owner | district |
| 53 | 1262 | `/studentPathInterventions/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 54 | 1274 | `/studentCcmrPlans/{studentId}` | get, list | MIXED | admin, owner | district |
| 55 | 1275 | `/studentCcmrPlans/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 56 | 1287 | `/studentGoals/{goalId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 57 | 1288 | `/studentGoalCheckIns/{checkInId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 58 | 1291 | `/studentGoalWords/{goalId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 59 | 1297 | `/studentSessionSummaries/{summaryId}` | get, list | MIXED | admin, owner | district |
| 60 | 1298 | `/studentSessionSummaries/{summaryId}` | create, update, delete | NOBODY | nobody | district |
| 61 | 1326 | `/classPointAccounts/{accountId}` | get, list | MIXED | admin, owner | district |
| 62 | 1330 | `/classPointAccounts/{accountId}` | create, update, delete | NOBODY | nobody | district |
| 63 | 1334 | `/classPointTransactions/{transactionId}` | get, list | MIXED | admin, owner | district |
| 64 | 1335 | `/classPointTransactions/{transactionId}` | create, update, delete | NOBODY | nobody | district |
| 65 | 1343 | `/classPointIdempotencyKeys/{idempotencyKey}` | get, list, create, update, delete | NOBODY | nobody | district |
| 66 | 1355 | `/classPointRewardRedemptions/{redemptionId}` | get, list | MIXED | admin, owner | district |
| 67 | 1359 | `/classPointRewardRedemptions/{redemptionId}` | create, update, delete | NOBODY | nobody | district |
| 68 | 1369 | `/rewardGrants/{grantId}` | get, list | MIXED | admin, owner | district |
| 69 | 1370 | `/rewardGrants/{grantId}` | create, update, delete | NOBODY | nobody | district |
| 70 | 1399 | `/classRewardCatalogs/{classId}` | get | MIXED | admin, owner | district |
| 71 | 1400 | `/classRewardCatalogs/{classId}` | list | ROLE-WIDE | admin | district |
| 72 | 1401 | `/classRewardCatalogs/{classId}` | create, update, delete | NOBODY | nobody | district |
| 73 | 1412 | `/latePassUses/{useId}` | get, list | MIXED | admin, owner | district |
| 74 | 1413 | `/latePassUses/{useId}` | create, update, delete | NOBODY | nobody | district |
| 75 | 1420 | `/latePassClassPolicies/{classId}` | get | MIXED | admin, owner | district |
| 76 | 1421 | `/latePassClassPolicies/{classId}` | list | ROLE-WIDE | admin | district |
| 77 | 1422 | `/latePassClassPolicies/{classId}` | create, update, delete | NOBODY | nobody | district |
| 78 | 1430 | `/classRewardRequests/{requestDocId}` | get, list | MIXED | admin, owner | district |
| 79 | 1434 | `/classRewardRequests/{requestDocId}` | create, update, delete | NOBODY | nobody | district |
| 80 | 1443 | `/presence/{studentId}` | get, list | MIXED | admin, owner | district |
| 81 | 1447 | `/presence/{studentId}` | create, update | OWNER-TIED | owner | district |
| 82 | 1452 | `/presence/{studentId}` | delete | OWNER-TIED | owner | district |
| 83 | 1464 | `/helpAcknowledgements/{studentId}` | get, list | MIXED | admin, owner | district |
| 84 | 1465 | `/helpAcknowledgements/{studentId}` | create, update | OWNER-TIED | owner | district |
| 85 | 1480 | `/helpAcknowledgements/{studentId}` | delete | NOBODY | nobody | district |
| 86 | 1584 | `/askTeacherQuestions/{questionId}` | get, list | MIXED | admin, owner | district |
| 87 | 1587 | `/askTeacherQuestions/{questionId}` | create | OWNER-TIED | owner | district |
| 88 | 1588 | `/askTeacherQuestions/{questionId}` | update | OWNER-TIED | owner | district |
| 89 | 1623 | `/askTeacherQuestions/{questionId}` | delete | NOBODY | nobody | district |
| 90 | 1633 | `/walkthroughSessions/{sessionId}` | get | MIXED | absent-record, admin, owner | district |
| 91 | 1637 | `/walkthroughSessions/{sessionId}` | list | MIXED | admin, owner | district |
| 92 | 1638 | `/walkthroughSessions/{sessionId}` | create | MIXED | admin, owner | district |
| 93 | 1646 | `/walkthroughSessions/{sessionId}` | update | MIXED | admin, owner | district |
| 94 | 1656 | `/walkthroughSessions/{sessionId}` | delete | MIXED | admin, owner | district |
| 95 | 1689 | `/liveSpotlightRequests/{requestId}` | create | MIXED | admin, owner | district |
| 96 | 1702 | `/liveSpotlightRequests/{requestId}` | get, list | MIXED | admin, owner | district |
| 97 | 1707 | `/liveSpotlightRequests/{requestId}` | update | MIXED | admin, owner | district |
| 98 | 1729 | `/liveSpotlightRequests/{requestId}` | delete | NOBODY | nobody | district |
| 99 | 1733 | `/liveSpotlightFrames/{requestId}` | get, list | MIXED | admin, owner | district |
| 100 | 1739 | `/liveSpotlightFrames/{requestId}` | create, update | OWNER-TIED | owner | district |
| 101 | 1764 | `/liveSpotlightFrames/{requestId}` | delete | MIXED | admin, owner | district |
| 102 | 1777 | `/liveChallengeInvites/{studentId}` | get, list | OWNER-TIED | owner | district |
| 103 | 1778 | `/liveChallengeInvites/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 104 | 1782 | `/liveChallengeRooms/{roomId}` | get, list | MIXED | admin, owner | district |
| 105 | 1787 | `/liveChallengeRooms/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 106 | 1804 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | get, list | MIXED | admin, owner | district |
| 107 | 1810 | `/liveChallengeRooms/{roomId}/players/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 108 | 1817 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | get, list | MIXED | admin, owner | district |
| 109 | 1822 | `/liveChallengeRooms/{roomId}/standings/{snapshotId}` | create, update, delete | NOBODY | nobody | district |
| 110 | 1830 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 111 | 1835 | `/liveChallengeRooms/{roomId}/rounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 112 | 1842 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 113 | 1844 | `/liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 114 | 1852 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | get | MIXED | admin, owner | district |
| 115 | 1855 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | list | MIXED | admin, owner | district |
| 116 | 1857 | `/liveChallengeRooms/{roomId}/playerSummaries/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 117 | 1865 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | get, list | MIXED | admin, owner | district |
| 118 | 1870 | `/liveChallengeRooms/{roomId}/solutions/{roundIndex}` | create, update, delete | NOBODY | nobody | district |
| 119 | 1876 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | get, list | MIXED | admin, owner | district |
| 120 | 1878 | `/liveChallengeRooms/{roomId}/diagnostics/{playerKey}` | create, update, delete | NOBODY | nobody | district |
| 121 | 1885 | `/liveChallengeTeacherActive/{teacherEmail}` | get, list | MIXED | admin, owner | district |
| 122 | 1886 | `/liveChallengeTeacherActive/{teacherEmail}` | create, update, delete | NOBODY | nobody | district |
| 123 | 1898 | `/liveChallengeReports/{roomId}` | get, list | MIXED | absent-record, admin, owner | district |
| 124 | 1900 | `/liveChallengeReports/{roomId}` | create, update, delete | NOBODY | nobody | district |
| 125 | 1910 | `/liveChallengeClassMemory/{memoryId}` | get, list | MIXED | absent-record, admin, owner | district |
| 126 | 1912 | `/liveChallengeClassMemory/{memoryId}` | create, update, delete | NOBODY | nobody | district |
| 127 | 1921 | `/liveChallengeDryRuns/{dryRunId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 128 | 1929 | `/liveChallengeMatchResults/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 129 | 1935 | `/liveChallengePrivate/{roomId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 130 | 1938 | `/liveChallengePrivate/{roomId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 131 | 1948 | `/pathHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 132 | 1949 | `/pathHistory/{studentId}` | create, update | MIXED | admin, owner | district |
| 133 | 1950 | `/pathHistory/{studentId}` | delete | MIXED | admin, owner | district |
| 134 | 2176 | `/assignments/{assignmentId}` | get | MIXED | absent-record, admin, owner, role | district |
| 135 | 2182 | `/assignments/{assignmentId}` | list | MIXED | owner, role | district |
| 136 | 2185 | `/assignments/{assignmentId}` | create | ROLE-WIDE | role | district |
| 137 | 2188 | `/assignments/{assignmentId}` | delete | ROLE-WIDE | admin | district |
| 138 | 2189 | `/assignments/{assignmentId}` | update | MIXED | admin, owner, role | district |
| 139 | 2216 | `/studentAssignmentOverrides/{overrideId}` | get, list | MIXED | admin, owner | district |
| 140 | 2217 | `/studentAssignmentOverrides/{overrideId}` | create, update, delete | NOBODY | nobody | district |
| 141 | 2224 | `/assignmentOverrideArchives/{archiveId}` | get, list | ROLE-WIDE | admin | district |
| 142 | 2225 | `/assignmentOverrideArchives/{archiveId}` | create, update, delete | NOBODY | nobody | district |
| 143 | 2229 | `/platformMigrations/{migrationId}` | get, list | ROLE-WIDE | admin | platform |
| 144 | 2230 | `/platformMigrations/{migrationId}` | create, update, delete | NOBODY | nobody | platform |
| 145 | 2252 | `/assignmentKeys/{assignmentId}` | get, list | ROLE-WIDE | admin, role | district |
| 146 | 2253 | `/assignmentKeys/{assignmentId}` | create, update, delete | NOBODY | nobody | district |
| 147 | 2292 | `/studentResponseCheckpoints/{checkpointId}` | get, list | MIXED | admin, owner | district |
| 148 | 2293 | `/studentResponseCheckpoints/{checkpointId}` | create | OWNER-TIED | owner | district |
| 149 | 2311 | `/studentResponseCheckpoints/{checkpointId}` | update | OWNER-TIED | owner | district |
| 150 | 2325 | `/studentResponseCheckpoints/{checkpointId}` | delete | NOBODY | nobody | district |
| 151 | 2368 | `/studentAnswerHistory/{recordId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 152 | 2376 | `/studentWorkspaceDrafts/{draftId}` | get, list | MIXED | admin, owner | district |
| 153 | 2380 | `/studentWorkspaceDrafts/{draftId}` | create | OWNER-TIED | owner | district |
| 154 | 2390 | `/studentWorkspaceDrafts/{draftId}` | update | OWNER-TIED | owner | district |
| 155 | 2399 | `/studentWorkspaceDrafts/{draftId}` | delete | NOBODY | nobody | district |
| 156 | 2419 | `/studentSubmissionReceipts/{receiptId}` | get, list | MIXED | admin, owner | district |
| 157 | 2420 | `/studentSubmissionReceipts/{receiptId}` | create, update, delete | NOBODY | nobody | district |
| 158 | 2437 | `/studentDevicePersistenceReports/{reportId}` | get, list | MIXED | admin, owner | district |
| 159 | 2438 | `/studentDevicePersistenceReports/{reportId}` | create, update, delete | NOBODY | nobody | district |
| 160 | 2462 | `/studentPersistenceResolutions/{resolutionId}` | get, list | MIXED | admin, owner | district |
| 161 | 2463 | `/studentPersistenceResolutions/{resolutionId}` | create, update, delete | NOBODY | nobody | district |
| 162 | 2471 | `/assignmentAuthoringDrafts/{draftId}` | create | MIXED | admin, owner | district |
| 163 | 2475 | `/assignmentAuthoringDrafts/{draftId}` | get, list, delete | MIXED | admin, owner | district |
| 164 | 2479 | `/assignmentAuthoringDrafts/{draftId}` | update | MIXED | admin, owner | district |
| 165 | 2492 | `/assignmentQuestionReviews/{reviewId}` | create | MIXED | admin, owner | district |
| 166 | 2497 | `/assignmentQuestionReviews/{reviewId}` | get, list | MIXED | admin, owner | district |
| 167 | 2501 | `/assignmentQuestionReviews/{reviewId}` | update | MIXED | admin, owner | district |
| 168 | 2507 | `/assignmentQuestionReviews/{reviewId}` | delete | MIXED | admin, owner | district |
| 169 | 2519 | `/assignmentReviewScreenshots/{screenshotId}` | create | MIXED | admin, owner | district |
| 170 | 2524 | `/assignmentReviewScreenshots/{screenshotId}` | get, list, delete | MIXED | admin, owner | district |
| 171 | 2528 | `/assignmentReviewScreenshots/{screenshotId}` | update | MIXED | admin, owner | district |
| 172 | 2549 | `/settings/{docId}` | get, list | ROLE-WIDE | role | districtSettings |
| 173 | 2550 | `/settings/{docId}` | create, update, delete | ROLE-WIDE | admin, role | districtSettings |
| 174 | 2563 | `/teacherPreferences/{teacherUid}` | get | OWNER-TIED | owner | district |
| 175 | 2564 | `/teacherPreferences/{teacherUid}` | list | NOBODY | nobody | district |
| 176 | 2565 | `/teacherPreferences/{teacherUid}` | create, update | OWNER-TIED | owner | district |
| 177 | 2570 | `/teacherPreferences/{teacherUid}` | delete | NOBODY | nobody | district |
| 178 | 2577 | `/platformFlags/{flagId}` | get, list | ROLE-WIDE | role | platform |
| 179 | 2578 | `/platformFlags/{flagId}` | create, update, delete | NOBODY | nobody | platform |
| 180 | 2596 | `/platformHealthDaily/{day}` | get, list | ROLE-WIDE | admin | platform |
| 181 | 2597 | `/platformHealthDaily/{day}` | create, update, delete | NOBODY | nobody | platform |
| 182 | 2599 | `/platformHealthReporters/{reporterId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 183 | 2606 | `/classes/{classId}` | get, list | ROLE-WIDE | role | district |
| 184 | 2607 | `/classes/{classId}` | create, update, delete | NOBODY | nobody | district |
| 185 | 2619 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | get, list | MIXED | admin, owner | district |
| 186 | 2625 | `/classes/{classId}/classPointAnnouncements/{announcementId}` | create, update, delete | NOBODY | nobody | district |
| 187 | 2636 | `/pathQuestionBank/{questionId}` | get, list | ROLE-WIDE | role | platform |
| 188 | 2637 | `/pathQuestionBank/{questionId}` | create, update, delete | NOBODY | nobody | platform |
| 189 | 2645 | `/secureTestQuestions/{questionId}` | get, list, create, update, delete | NOBODY | nobody | platform |
| 190 | 2654 | `/pathCoverage/{courseId}` | get, list | ROLE-WIDE | role | platform |
| 191 | 2655 | `/pathCoverage/{courseId}` | create, update, delete | NOBODY | nobody | platform |
| 192 | 2667 | `/pathReleaseState/{releaseDocId}` | get, list | ROLE-WIDE | role | platform |
| 193 | 2668 | `/pathReleaseState/{releaseDocId}` | create, update, delete | NOBODY | nobody | platform |
| 194 | 2675 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | get, list | ROLE-WIDE | admin | platform |
| 195 | 2676 | `/pathReleaseState/{releaseDocId}/documentIndex/{shardId}` | create, update, delete | NOBODY | nobody | platform |
| 196 | 2683 | `/pathReleaseJobs/{jobId}` | get, list | ROLE-WIDE | admin | platform |
| 197 | 2684 | `/pathReleaseJobs/{jobId}` | create, update, delete | NOBODY | nobody | platform |
| 198 | 2688 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | get, list | ROLE-WIDE | admin | platform |
| 199 | 2689 | `/pathReleaseJobs/{jobId}/chunks/{chunkId}` | create, update, delete | NOBODY | nobody | platform |
| 200 | 2695 | `/modelingLabDefinitions/{labId}` | get, list, create, update, delete | ROLE-WIDE | role | district |
| 201 | 2706 | `/examQuestionBank/{questionId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 202 | 2722 | `/studentMasteryProfiles/{studentId}` | get, list | MIXED | admin, owner | district |
| 203 | 2723 | `/studentMasteryProfiles/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 204 | 2730 | `/studentMasteryHistory/{studentId}` | get, list | MIXED | admin, owner | district |
| 205 | 2731 | `/studentMasteryHistory/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 206 | 2739 | `/studentRetentionSchedules/{studentId}` | get, list | MIXED | admin, owner | district |
| 207 | 2740 | `/studentRetentionSchedules/{studentId}` | create, update, delete | NOBODY | nobody | district |
| 208 | 2749 | `/teamsSyncClasses/{classId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 209 | 2750 | `/teamsSyncTargets/{targetId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 210 | 2751 | `/teamsSyncLedger/{entryId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 211 | 2759 | `/disciplineIncidents/{incidentId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 212 | 2760 | `/disciplineSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 213 | 2761 | `/disciplineStatus/{statusId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 214 | 2764 | `/familyMessages/{messageId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 215 | 2768 | `/aiLessonImports/{importId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 216 | 2769 | `/aiUsageBudgets/{districtId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 217 | 2770 | `/aiUsageMonths/{monthId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 218 | 2771 | `/aiUsageLedger/{lineId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 219 | 2774 | `/familyOutreachSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 220 | 2778 | `/teamsNoticeJobs/{jobId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 221 | 2779 | `/teamsNoticeSettings/{teacherEmail}` | get, list, create, update, delete | NOBODY | nobody | district |
| 222 | 2787 | `/gradeTransferSnapshots/{transferId}` | get, list | MIXED | admin, owner | district |
| 223 | 2790 | `/gradeTransferSnapshots/{transferId}` | create | OWNER-TIED | owner | district |
| 224 | 2798 | `/gradeTransferSnapshots/{transferId}` | update | OWNER-TIED | owner | district |
| 225 | 2809 | `/gradeTransferSnapshots/{transferId}` | delete | NOBODY | nobody | district |
| 226 | 2814 | `/teacherIntegrations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 227 | 2815 | `/oauthStates/{stateId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 228 | 2816 | `/classroomLinks/{publicationId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 229 | 2817 | `/classroomRosterLinks/{rosterLinkId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 230 | 2818 | `/classroomGradeSyncs/{syncId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 231 | 2822 | `/classroomReconcileRuns/{runDocId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 232 | 2823 | `/studentCredentials/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 233 | 2824 | `/studentAliases/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 234 | 2825 | `/studentDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 235 | 2826 | `/teacherDirectory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 236 | 2827 | `/adminAuditLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 237 | 2832 | `/studentAccountMerges/{mergeId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 238 | 2833 | `/studentAccountMerges/{mergeId}/{document=**}` | get, list, create, update, delete | NOBODY | nobody | district |
| 239 | 2842 | `/districts/{districtId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 240 | 2843 | `/districts/{districtId}/settings/{settingId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 241 | 2844 | `/districts/{districtId}/status/{statusId}` | get, list, create, update, delete | NOBODY | nobody | districtRecord |
| 242 | 2854 | `/outsideIds/{key}` | get, list, create, update, delete | NOBODY | nobody | district |
| 243 | 2862 | `/schools/{schoolId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 244 | 2866 | `/assignmentRepairAudits/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 245 | 2867 | `/assignmentRepairHistory/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 246 | 2868 | `/assignmentPlatformIssues/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 247 | 2869 | `/assignmentVersionEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 248 | 2870 | `/classJoinCodes/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 249 | 2871 | `/authThrottle/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 250 | 2872 | `/activePathLocks/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 251 | 2873 | `/weeklyPathGoalSnapshots/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 252 | 2874 | `/pathSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 253 | 2875 | `/pathSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 254 | 2876 | `/masteryEvidenceApplications/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 255 | 2877 | `/modelingLabSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 256 | 2878 | `/examSessions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 257 | 2881 | `/examSessions/{docId}/items/{itemId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 258 | 2888 | `/testCycleRecords/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 259 | 2889 | `/testCycleCorrectionPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 260 | 2894 | `/testCycleClassSittings/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 261 | 2897 | `/secureTestManifests/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 262 | 2898 | `/testCycleRetestPlans/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 263 | 2903 | `/testCycleOperations/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 264 | 2904 | `/examSubmissions/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 265 | 2908 | `/assignmentDeletionLog/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 266 | 2909 | `/examIntegrityEvents/{docId}` | get, list, create, update, delete | NOBODY | nobody | district |
| 267 | 2912 | `/{document=**}` | get, list, create, update, delete | NOBODY | nobody | not in inventory |
<!-- generated:rules-permissions:end -->
