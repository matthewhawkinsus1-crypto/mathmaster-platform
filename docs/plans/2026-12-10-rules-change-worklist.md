# The rules change, as a work list: what opens each district B cell, and the smallest change that closes it

**Date:** 2026-12-10. **Status:** a plan. Nothing here changes `firestore.rules`; it is what the rules change (priorities item 12, `docs/plans/2026-12-10-district-rules-enforcement-design.md`) will follow.
**Made by:** `scripts/rules-change-worklist.mjs`, in the Firestore emulator, from the isolation matrix's table (`tests/rules/districtIsolationMatrix.expected.json`; `docs/plans/2026-12-10-rules-isolation-today.md`) and the privacy lane's sort of every permission (docs/plans/2026-12-10-rules-permissions-sorted.md, generated at commit 5411ea36, 252 statements). Generated; regenerate, do not edit.

## How it was made

Every district B cell the matrix found open on a district's records (562 cells on 66 collection paths: the same sign-in carrying district B, and, for a student, a teacher and an administrator, a different person of district B) was traced to the allow statements that open it. The smallest change was then **measured**: the matrix was run 20 times against copies of the rules held in memory, each with a district check added in one more place, and every run was checked to leave every district A cell exactly as it is.

The check used for measuring is a stand-in, `request.auth.token.get('district', '') == 'district-a'`: every record in the matrix is district A's, so there it decides exactly as "the caller's district is the record's district" would. **It is not the check to ship.** Each step below names the real one, written with the design's three helpers:

- `callerDistrict()`: the caller's district: `request.auth.token.get('district', '')`; empty refuses.
- `recordInCallerDistrict()`: `resource.data.get('district', '') == callerDistrict()` for a read, update or delete; `request.resource.data.district == callerDistrict()` for a create.
- `districtUnchanged()`: `request.resource.data.get('district', '') == resource.data.get('district', '')` on an update.

A district check can be put **inside a helper** only where that helper sees the record it guards (the roster row, the class, the record itself). Helpers that see only the caller (`signedIn`, `teacher`, `rootAdmin`, `ownsStudent`) cannot carry it: those permissions get it **on the rule**.

## The result

| | Cells |
| --- | ---: |
| District B cells open on a district's records today | 562 |
| Step 1: inside `authorizedTeacher` | 93 |
| Step 2: inside `teachesPresenceStudent` | 36 |
| Step 3: inside `staffForStudent` | 6 |
| Step 4: inside `spotlightClassTeacher` | 6 |
| Step 5: inside `teacherQuestionTeacher` | 6 |
| Step 6: inside `teachesStudent` | 6 |
| Step 7: inside `classRewardClassStudent` | 2 |
| Step 8: inside `classRewardClassTeacher` | 3 |
| Step 9: on the rule, 108 allow statements | 404 |
| ... of them, by who: student 93, teacher 96, administrator 52, rootAdministrator 163 | |
| ... allow statements where step 9 is needed for the root administrator alone | 25 |
| **Still open after the whole plan** | **0** |
| District A cells moved by any run | 0 |
| Cells any run opened | 0 |

## The steps, in order

Each helper was first measured alone (the cells it closes by itself), then the helpers were applied one after another, most cells first. A helper that closes nothing beyond the ones before it is left out.

| Step | Where | The record that carries the district | Alone | Added in order | Allow statements that reach it |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | inside `authorizedTeacher` | the record it reads (`resource.data`): stamped on a top-level record; on a record under grades/{studentId}, which is not stamped, the roster row instead (design point 3) | 93 | 93 | 23 |
| 2 | inside `teachesPresenceStudent` | the roster row it already reads, grades/{studentId}: `rosterRow(studentId).get('district', '') == callerDistrict()` (the same document, no extra read) | 23 | 36 | 27 |
| 3 | inside `staffForStudent` | the roster row its teachesPresenceStudent branch reads; its rootAdmin branch sees no record | 13 | 6 | 6 |
| 4 | inside `spotlightClassTeacher` | the class it already reads, classes/{classId} | 6 | 6 | 5 |
| 5 | inside `teacherQuestionTeacher` | the question it reads (`resource.data.district`) | 6 | 6 | 2 |
| 6 | inside `teachesStudent` | the record it reads, the roster row itself (`resource.data.district`) | 6 | 6 | 2 |
| 7 | inside `classRewardClassStudent` | the class record (classes/{classId}); the roster row it reads is the caller's own, which says the caller's district, not the record's | 2 | 2 | 2 |
| 8 | inside `classRewardClassTeacher` | the class it already reads, classes/{classId} | 2 | 3 | 3 |
| 9 | on the rule: `&& recordInCallerDistrict()` (or the roster row's district, under grades/{studentId}) | the record itself, or its parent | | 404 | 108 |

Measured and left out (they close nothing the steps before them do not): `studentListsOwnClassAssignments` (alone 0), `studentMayOpenAssignment` (alone 0), `missingClassPointAccountIsOwn` (alone 0).

Step 9, the allow statements that need the check on the rule itself: 878, 879, 893, 913, 914, 927, 942, 943, 952, 961, 974, 984, 991, 992, 993, 1010, 1011, 1012, 1033, 1034, 1035, 1048, 1074, 1075, 1106, 1107, 1137, 1150, 1158, 1187, 1195, 1216, 1230, 1260, 1261, 1273, 1281, 1282, 1291, 1304, 1313, 1325, 1445, 1449, 1494, 1498, 1499, 1507, 1517, 1550, 1563, 1568, 1594, 1625, 1638, 1643, 1665, 1678, 1691, 1703, 1713, 1716, 1726, 1737, 1746, 1759, 1771, 1809, 1810, 1811, 1994, 2000, 2003, 2006, 2007, 2033, 2041, 2069, 2109, 2110, 2128, 2181, 2185, 2195, 2224, 2242, 2267, 2276, 2280, 2284, 2297, 2302, 2306, 2312, 2324, 2329, 2333, 2368, 2411, 2424, 2485, 2492, 2508, 2516, 2525, 2566, 2569, 2577 (`firestore.rules` line numbers at this commit). On 25 of them (914, 927, 942, 952, 961, 974, 984, 991, 1010, 1012, 1035, 1074, 1106, 1107, 1158, 1260, 1261, 1281, 1282, 1304, 1550, 1594, 1811, 2006, 2041) it is needed only because the root administrator's branch (`rootAdmin()`, which sees no record) lets district B's administrator in: how the administrator enters a district (decision Q4, the privacy lane's point 1) decides whether those carry the check on the rule or the administrator's entry carries it.

## Every path, worst first

For each operation with a district B cell open: who ("(other)" is a different person of district B), the allow statements that open it (line: kind and branches from the privacy lane's sort), and the step that closes it.

### `assignments` (25)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1994: MIXED (absent-record, admin, owner, role) | rule, line 1994 |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 2000: MIXED (owner, role) | rule, line 2000 |
| create | teacher, teacher (other), admin, admin (other), root admin | 2003: ROLE-WIDE (role) | rule, line 2003 |
| update | teacher, teacher (other), admin, admin (other), root admin | 2007: ROLE-WIDE (admin, role) | rule, line 2007 |
| delete | root admin | 2006: ROLE-WIDE (admin) | rule, line 2006 |

### `examQuestionBank` (25)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, teacher (other), admin, admin (other), root admin | 2492: ROLE-WIDE (role) | rule, line 2492 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2492: ROLE-WIDE (role) | rule, line 2492 |
| create | teacher, teacher (other), admin, admin (other), root admin | 2492: ROLE-WIDE (role) | rule, line 2492 |
| update | teacher, teacher (other), admin, admin (other), root admin | 2492: ROLE-WIDE (role) | rule, line 2492 |
| delete | teacher, teacher (other), admin, admin (other), root admin | 2492: ROLE-WIDE (role) | rule, line 2492 |

### `modelingLabDefinitions` (25)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, teacher (other), admin, admin (other), root admin | 2485: ROLE-WIDE (role) | rule, line 2485 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2485: ROLE-WIDE (role) | rule, line 2485 |
| create | teacher, teacher (other), admin, admin (other), root admin | 2485: ROLE-WIDE (role) | rule, line 2485 |
| update | teacher, teacher (other), admin, admin (other), root admin | 2485: ROLE-WIDE (role) | rule, line 2485 |
| delete | teacher, teacher (other), admin, admin (other), root admin | 2485: ROLE-WIDE (role) | rule, line 2485 |

### `grades` (16)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 878: MIXED (admin, owner) | rule, line 878; 6. `teachesStudent` |
| list | teacher, teacher (other), admin, admin (other), root admin | 878: MIXED (admin, owner) | 6. `teachesStudent`; rule, line 878 |
| create | teacher, teacher (other), admin, admin (other), root admin | 893: MIXED (owner, role) | rule, line 893 |
| update | student, teacher, root admin | 879: MIXED (admin, owner) | rule, line 879; 6. `teachesStudent` |

### `grades/scratchpads` (16)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1033: MIXED (admin, owner) | rule, line 1033; 1. `authorizedTeacher` |
| list | student, teacher, teacher (other), admin, admin (other), root admin | 1033: MIXED (admin, owner) | rule, line 1033; 1. `authorizedTeacher` |
| create | student, root admin | 1034: MIXED (admin, owner) | rule, line 1034 |
| update | student, teacher, root admin | 1034: MIXED (admin, owner) | rule, line 1034; 1. `authorizedTeacher` |
| delete | teacher, root admin | 1035: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1035 |

### `classes` (14)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 2411: ROLE-WIDE (role) | rule, line 2411 |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 2411: ROLE-WIDE (role) | rule, line 2411 |

### `assignmentAuthoringDrafts` (13)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 2280: MIXED (admin, owner) | rule, line 2280 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2280: MIXED (admin, owner) | rule, line 2280 |
| create | teacher, root admin | 2276: MIXED (admin, owner) | rule, line 2276 |
| update | teacher, root admin | 2284: MIXED (admin, owner) | rule, line 2284 |
| delete | teacher, root admin | 2280: MIXED (admin, owner) | rule, line 2280 |

### `assignmentQuestionReviews` (13)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 2302: MIXED (admin, owner) | rule, line 2302 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2302: MIXED (admin, owner) | rule, line 2302 |
| create | teacher, root admin | 2297: MIXED (admin, owner) | rule, line 2297 |
| update | teacher, root admin | 2306: MIXED (admin, owner) | rule, line 2306 |
| delete | teacher, root admin | 2312: MIXED (admin, owner) | rule, line 2312 |

### `assignmentReviewScreenshots` (13)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 2329: MIXED (admin, owner) | rule, line 2329 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2329: MIXED (admin, owner) | rule, line 2329 |
| create | teacher, root admin | 2324: MIXED (admin, owner) | rule, line 2324 |
| update | teacher, root admin | 2333: MIXED (admin, owner) | rule, line 2333 |
| delete | teacher, root admin | 2329: MIXED (admin, owner) | rule, line 2329 |

### `walkthroughSessions` (13)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1494: MIXED (absent-record, admin, owner) | rule, line 1494 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1498: MIXED (admin, owner) | rule, line 1498 |
| create | teacher, root admin | 1499: MIXED (admin, owner) | rule, line 1499 |
| update | teacher, root admin | 1507: MIXED (admin, owner) | rule, line 1507 |
| delete | teacher, root admin | 1517: MIXED (admin, owner) | rule, line 1517 |

### `askTeacherQuestions` (12)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1445: MIXED (admin, owner) | rule, line 1445; 5. `teacherQuestionTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1445: MIXED (admin, owner) | rule, line 1445; 5. `teacherQuestionTeacher` |
| update | student, teacher | 1449: OWNER-TIED (owner) | rule, line 1449; 5. `teacherQuestionTeacher` |

### `liveSpotlightRequests` (12)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1563: MIXED (admin, owner) | rule, line 1563; 4. `spotlightClassTeacher` |
| list | student, student (other), teacher, root admin | 1563: MIXED (admin, owner) | rule, line 1563; 4. `spotlightClassTeacher` |
| create | teacher, root admin | 1550: MIXED (admin, owner) | 4. `spotlightClassTeacher`; rule, line 1550 |
| update | student, teacher, root admin | 1568: MIXED (admin, owner) | rule, line 1568; 4. `spotlightClassTeacher` |

### `pathHistory` (12)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1809: MIXED (admin, owner) | rule, line 1809; 2. `teachesPresenceStudent` |
| list | root admin | 1809: MIXED (admin, owner) | rule, line 1809 |
| create | student, teacher, root admin | 1810: MIXED (admin, owner) | rule, line 1810; 2. `teachesPresenceStudent` |
| update | student, teacher, root admin | 1810: MIXED (admin, owner) | rule, line 1810; 2. `teachesPresenceStudent` |
| delete | teacher, root admin | 1811: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 1811 |

### `grades/supportEvidence` (11)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 942: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 942 |
| list | teacher, teacher (other), admin, admin (other), root admin | 942: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 942 |
| create | student, teacher, root admin | 943: OWNER-TIED (owner) | rule, line 943; 2. `teachesPresenceStudent`; 3. `staffForStudent` |
| update | teacher | 945: OWNER-TIED (owner) | 2. `teachesPresenceStudent` |

### `assignmentKeys` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, teacher (other), admin, admin (other), root admin | 2069: ROLE-WIDE (admin, role) | rule, line 2069 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2069: ROLE-WIDE (admin, role) | rule, line 2069 |

### `classPointAccounts` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1187: MIXED (admin, owner) | rule, line 1187; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1187: MIXED (admin, owner) | rule, line 1187; 1. `authorizedTeacher` |

### `classPointTransactions` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1195: MIXED (admin, owner) | rule, line 1195; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1195: MIXED (admin, owner) | rule, line 1195; 1. `authorizedTeacher` |

### `classRewardRequests` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1291: MIXED (admin, owner) | rule, line 1291; 8. `classRewardClassTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1291: MIXED (admin, owner) | rule, line 1291; 1. `authorizedTeacher` |

### `grades/responseDetail` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 913: MIXED (admin, owner) | rule, line 913; 2. `teachesPresenceStudent` |
| list | student, teacher, root admin | 913: MIXED (admin, owner) | rule, line 913; 2. `teachesPresenceStudent` |
| create | teacher, root admin | 914: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 914 |
| update | teacher, root admin | 914: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 914 |

### `latePassUses` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1273: MIXED (admin, owner) | rule, line 1273; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1273: MIXED (admin, owner) | rule, line 1273; 1. `authorizedTeacher` |

### `rewardGrants` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1230: MIXED (admin, owner) | rule, line 1230; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1230: MIXED (admin, owner) | rule, line 1230; 1. `authorizedTeacher` |

### `studentAssignmentOverrides` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2033: MIXED (admin, owner) | rule, line 2033; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 2033: MIXED (admin, owner) | rule, line 2033; 1. `authorizedTeacher` |

### `grades/evidenceEvents` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1048: MIXED (admin, owner) | rule, line 1048; 1. `authorizedTeacher` |
| list | student, teacher, teacher (other), admin, admin (other), root admin | 1048: MIXED (admin, owner) | rule, line 1048; 1. `authorizedTeacher` |

### `grades/sisGradebookSnapshots` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 961: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 961 |
| list | teacher, teacher (other), admin, admin (other), root admin | 961: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 961 |
| create | teacher, root admin | 962: OWNER-TIED (owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |

### `grades/supportProfileRevisions` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 927: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 927 |
| list | teacher, teacher (other), admin, admin (other), root admin | 927: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 927 |
| create | teacher, root admin | 928: OWNER-TIED (owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |

### `grades/supportServiceLog` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 952: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 952 |
| list | teacher, teacher (other), admin, admin (other), root admin | 952: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 952 |
| create | teacher, root admin | 953: OWNER-TIED (owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |

### `studentSupportEvents` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1074: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1074 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1074: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1074 |
| create | teacher, root admin | 1075: MIXED (admin, owner) | rule, line 1075 |

### `liveChallengeRooms` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1643: MIXED (admin, owner) | rule, line 1643 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1643: MIXED (admin, owner) | rule, line 1643 |

### `parentContactLogs` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1106: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1106 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1106: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1106 |
| create | root admin | 1107: MIXED (admin, owner) | rule, line 1107 |

### `studentCcmrPlans` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1150: MIXED (admin, owner) | rule, line 1150; 2. `teachesPresenceStudent` |
| list | teacher, teacher (other), admin, admin (other), root admin | 1150: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1150 |

### `studentMasteryHistory` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2516: MIXED (admin, owner) | rule, line 2516; 1. `authorizedTeacher` |
| list | teacher, teacher (other), admin, admin (other), root admin | 2516: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 2516 |

### `studentMasteryProfiles` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2508: MIXED (admin, owner) | rule, line 2508; 1. `authorizedTeacher` |
| list | teacher, teacher (other), admin, admin (other), root admin | 2508: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 2508 |

### `studentRetentionSchedules` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2525: MIXED (admin, owner) | rule, line 2525; 1. `authorizedTeacher` |
| list | teacher, teacher (other), admin, admin (other), root admin | 2525: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 2525 |

### `classPointRewardRedemptions` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1216: MIXED (admin, owner) | rule, line 1216 |
| list | student, student (other), teacher, root admin | 1216: MIXED (admin, owner) | rule, line 1216 |

### `grades/assignmentOverrideEvents` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 984: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 984 |
| list | teacher, teacher (other), admin, admin (other), root admin | 984: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 984 |

### `grades/attemptSignals` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1010: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 1010 |
| list | teacher, root admin | 1010: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 1010 |
| create | student | 1011: OWNER-TIED (owner) | rule, line 1011 |
| update | teacher, root admin | 1012: OWNER-TIED (owner) | 2. `teachesPresenceStudent`; rule, line 1012 |

### `grades/attendanceExtensionGrants` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 974: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 974 |
| list | teacher, teacher (other), admin, admin (other), root admin | 974: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 974 |

### `liveChallengeClassMemory` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1771: MIXED (absent-record, admin, owner) | rule, line 1771 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1771: MIXED (absent-record, admin, owner) | rule, line 1771 |

### `liveChallengeReports` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1759: MIXED (absent-record, admin, owner) | rule, line 1759 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1759: MIXED (absent-record, admin, owner) | rule, line 1759 |

### `studentResponseCheckpoints` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2109: MIXED (admin, owner) | rule, line 2109 |
| list | student, student (other), root admin | 2109: MIXED (admin, owner) | rule, line 2109 |
| create | student | 2110: OWNER-TIED (owner) | rule, line 2110 |
| update | student | 2128: OWNER-TIED (owner) | rule, line 2128 |

### `studentSessionSummaries` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1158: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1158 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1158: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1158 |

### `studentWorkspaceDrafts` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2181: MIXED (admin, owner) | rule, line 2181 |
| list | student, student (other), root admin | 2181: MIXED (admin, owner) | rule, line 2181 |
| create | student | 2185: OWNER-TIED (owner) | rule, line 2185 |
| update | student | 2195: OWNER-TIED (owner) | rule, line 2195 |

### `classes/classPointAnnouncements` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2424: MIXED (admin, owner) | rule, line 2424 |
| list | student, teacher, root admin | 2424: MIXED (admin, owner) | rule, line 2424 |

### `grades/engagementMinutes` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 991: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 991 |
| list | teacher, root admin | 991: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 991 |
| create | student | 992: OWNER-TIED (owner) | rule, line 992 |
| update | student | 993: OWNER-TIED (owner) | rule, line 993 |

### `gradeTransferSnapshots` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 2566: MIXED (admin, owner) | rule, line 2566 |
| list | teacher, root admin | 2566: MIXED (admin, owner) | rule, line 2566 |
| create | teacher | 2569: OWNER-TIED (owner) | rule, line 2569 |
| update | teacher | 2577: OWNER-TIED (owner) | rule, line 2577 |

### `liveChallengeRooms/rounds` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1691: MIXED (admin, owner) | rule, line 1691 |
| list | student, teacher, root admin | 1691: MIXED (admin, owner) | rule, line 1691 |

### `liveChallengeRooms/solutions` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1726: MIXED (admin, owner) | rule, line 1726 |
| list | student, teacher, root admin | 1726: MIXED (admin, owner) | rule, line 1726 |

### `liveChallengeRooms/standings` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1678: MIXED (admin, owner) | rule, line 1678 |
| list | student, teacher, root admin | 1678: MIXED (admin, owner) | rule, line 1678 |

### `liveSpotlightFrames` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1594: MIXED (admin, owner) | 4. `spotlightClassTeacher`; rule, line 1594 |
| list | root admin | 1594: MIXED (admin, owner) | rule, line 1594 |
| delete | student, teacher, root admin | 1625: MIXED (admin, owner) | rule, line 1625; 4. `spotlightClassTeacher` |

### `liveChallengeRooms/players` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1665: MIXED (admin, owner) | rule, line 1665 |
| list | teacher, root admin | 1665: MIXED (admin, owner) | rule, line 1665 |

### `liveChallengeRooms/playerSummaries` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1713: MIXED (admin, owner) | rule, line 1713 |
| list | teacher, root admin | 1716: MIXED (admin, owner) | rule, line 1716 |

### `studentDevicePersistenceReports` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2242: MIXED (admin, owner) | rule, line 2242 |
| list | student, student (other), root admin | 2242: MIXED (admin, owner) | rule, line 2242 |

### `studentPersistenceResolutions` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2267: MIXED (admin, owner) | rule, line 2267 |
| list | student, student (other), root admin | 2267: MIXED (admin, owner) | rule, line 2267 |

### `studentSubmissionReceipts` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2224: MIXED (admin, owner) | rule, line 2224 |
| list | student, student (other), root admin | 2224: MIXED (admin, owner) | rule, line 2224 |

### `classRewardCatalogs` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1260: MIXED (admin, owner) | 7. `classRewardClassStudent`; 8. `classRewardClassTeacher`; rule, line 1260 |
| list | root admin | 1261: ROLE-WIDE (admin) | rule, line 1261 |

### `grades/accommodationAdjustments` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 934: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |
| list | teacher, root admin | 934: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |

### `helpAcknowledgements` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1325: MIXED (admin, owner) | rule, line 1325; 2. `teachesPresenceStudent` |
| list | root admin | 1325: MIXED (admin, owner) | rule, line 1325 |

### `latePassClassPolicies` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1281: MIXED (admin, owner) | 7. `classRewardClassStudent`; 8. `classRewardClassTeacher`; rule, line 1281 |
| list | root admin | 1282: ROLE-WIDE (admin) | rule, line 1282 |

### `liveChallengeRooms/diagnostics` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1737: MIXED (admin, owner) | rule, line 1737 |
| list | teacher, root admin | 1737: MIXED (admin, owner) | rule, line 1737 |

### `liveChallengeRooms/hostRounds` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1703: MIXED (admin, owner) | rule, line 1703 |
| list | teacher, root admin | 1703: MIXED (admin, owner) | rule, line 1703 |

### `presence` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1304: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 1304 |
| list | root admin | 1304: MIXED (admin, owner) | rule, line 1304 |
| delete | student | 1313: OWNER-TIED (owner) | rule, line 1313 |

### `studentPathInterventions` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1137: MIXED (admin, owner) | rule, line 1137; 2. `teachesPresenceStudent` |
| list | root admin | 1137: MIXED (admin, owner) | rule, line 1137 |

### `liveChallengeTeacherActive` (3)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1746: MIXED (admin, owner) | rule, line 1746 |
| list | root admin | 1746: MIXED (admin, owner) | rule, line 1746 |

### `assignmentOverrideArchives` (2)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | root admin | 2041: ROLE-WIDE (admin) | rule, line 2041 |
| list | root admin | 2041: ROLE-WIDE (admin) | rule, line 2041 |

### `liveChallengeInvites` (1)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student | 1638: OWNER-TIED (owner) | rule, line 1638 |

### `teacherPreferences` (1)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher | 2368: OWNER-TIED (owner) | rule, line 2368 |

