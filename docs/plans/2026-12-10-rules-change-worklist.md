# The rules change, as a work list: what opens each district B cell, and the smallest change that closes it

**Date:** 2026-12-10. **Status:** a plan. Nothing here changes `firestore.rules`; it is what the rules change (priorities item 12, `docs/plans/2026-12-10-district-rules-enforcement-design.md`) will follow.
**Made by:** `scripts/rules-change-worklist.mjs`, in the Firestore emulator, from the isolation matrix's table (`tests/rules/districtIsolationMatrix.expected.json`; `docs/plans/2026-12-10-rules-isolation-today.md`) and the privacy lane's sort of every permission (docs/plans/2026-12-10-rules-permissions-sorted.md, generated at commit f4893f1d, 252 statements). Generated; regenerate, do not edit.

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

Step 9, the allow statements that need the check on the rule itself: 856, 857, 871, 891, 892, 905, 920, 921, 930, 939, 952, 962, 969, 970, 971, 988, 989, 990, 1011, 1012, 1013, 1026, 1052, 1053, 1084, 1085, 1114, 1127, 1135, 1164, 1172, 1193, 1207, 1237, 1238, 1250, 1258, 1259, 1268, 1281, 1290, 1302, 1420, 1424, 1469, 1473, 1474, 1482, 1492, 1525, 1538, 1543, 1569, 1599, 1612, 1617, 1639, 1652, 1665, 1677, 1687, 1690, 1700, 1711, 1720, 1733, 1745, 1783, 1784, 1785, 1968, 1974, 1977, 1980, 1981, 2007, 2015, 2043, 2083, 2084, 2102, 2155, 2159, 2169, 2198, 2216, 2241, 2250, 2254, 2258, 2271, 2276, 2280, 2286, 2298, 2303, 2307, 2342, 2384, 2397, 2458, 2465, 2481, 2489, 2498, 2539, 2542, 2550 (`firestore.rules` line numbers at this commit). On 25 of them (892, 905, 920, 930, 939, 952, 962, 969, 988, 990, 1013, 1052, 1084, 1085, 1135, 1237, 1238, 1258, 1259, 1281, 1525, 1569, 1785, 1980, 2015) it is needed only because the root administrator's branch (`rootAdmin()`, which sees no record) lets district B's administrator in: how the administrator enters a district (decision Q4, the privacy lane's point 1) decides whether those carry the check on the rule or the administrator's entry carries it.

## Every path, worst first

For each operation with a district B cell open: who ("(other)" is a different person of district B), the allow statements that open it (line: kind and branches from the privacy lane's sort), and the step that closes it.

### `assignments` (25)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1968: MIXED (absent-record, admin, owner, role) | rule, line 1968 |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1974: MIXED (owner, role) | rule, line 1974 |
| create | teacher, teacher (other), admin, admin (other), root admin | 1977: ROLE-WIDE (role) | rule, line 1977 |
| update | teacher, teacher (other), admin, admin (other), root admin | 1981: ROLE-WIDE (admin, role) | rule, line 1981 |
| delete | root admin | 1980: ROLE-WIDE (admin) | rule, line 1980 |

### `examQuestionBank` (25)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, teacher (other), admin, admin (other), root admin | 2465: ROLE-WIDE (role) | rule, line 2465 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2465: ROLE-WIDE (role) | rule, line 2465 |
| create | teacher, teacher (other), admin, admin (other), root admin | 2465: ROLE-WIDE (role) | rule, line 2465 |
| update | teacher, teacher (other), admin, admin (other), root admin | 2465: ROLE-WIDE (role) | rule, line 2465 |
| delete | teacher, teacher (other), admin, admin (other), root admin | 2465: ROLE-WIDE (role) | rule, line 2465 |

### `modelingLabDefinitions` (25)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, teacher (other), admin, admin (other), root admin | 2458: ROLE-WIDE (role) | rule, line 2458 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2458: ROLE-WIDE (role) | rule, line 2458 |
| create | teacher, teacher (other), admin, admin (other), root admin | 2458: ROLE-WIDE (role) | rule, line 2458 |
| update | teacher, teacher (other), admin, admin (other), root admin | 2458: ROLE-WIDE (role) | rule, line 2458 |
| delete | teacher, teacher (other), admin, admin (other), root admin | 2458: ROLE-WIDE (role) | rule, line 2458 |

### `grades` (16)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 856: MIXED (admin, owner) | rule, line 856; 6. `teachesStudent` |
| list | teacher, teacher (other), admin, admin (other), root admin | 856: MIXED (admin, owner) | 6. `teachesStudent`; rule, line 856 |
| create | teacher, teacher (other), admin, admin (other), root admin | 871: MIXED (owner, role) | rule, line 871 |
| update | student, teacher, root admin | 857: MIXED (admin, owner) | rule, line 857; 6. `teachesStudent` |

### `grades/scratchpads` (16)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1011: MIXED (admin, owner) | rule, line 1011; 1. `authorizedTeacher` |
| list | student, teacher, teacher (other), admin, admin (other), root admin | 1011: MIXED (admin, owner) | rule, line 1011; 1. `authorizedTeacher` |
| create | student, root admin | 1012: MIXED (admin, owner) | rule, line 1012 |
| update | student, teacher, root admin | 1012: MIXED (admin, owner) | rule, line 1012; 1. `authorizedTeacher` |
| delete | teacher, root admin | 1013: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1013 |

### `classes` (14)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 2384: ROLE-WIDE (role) | rule, line 2384 |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 2384: ROLE-WIDE (role) | rule, line 2384 |

### `assignmentAuthoringDrafts` (13)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 2254: MIXED (admin, owner) | rule, line 2254 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2254: MIXED (admin, owner) | rule, line 2254 |
| create | teacher, root admin | 2250: MIXED (admin, owner) | rule, line 2250 |
| update | teacher, root admin | 2258: MIXED (admin, owner) | rule, line 2258 |
| delete | teacher, root admin | 2254: MIXED (admin, owner) | rule, line 2254 |

### `assignmentQuestionReviews` (13)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 2276: MIXED (admin, owner) | rule, line 2276 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2276: MIXED (admin, owner) | rule, line 2276 |
| create | teacher, root admin | 2271: MIXED (admin, owner) | rule, line 2271 |
| update | teacher, root admin | 2280: MIXED (admin, owner) | rule, line 2280 |
| delete | teacher, root admin | 2286: MIXED (admin, owner) | rule, line 2286 |

### `assignmentReviewScreenshots` (13)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 2303: MIXED (admin, owner) | rule, line 2303 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2303: MIXED (admin, owner) | rule, line 2303 |
| create | teacher, root admin | 2298: MIXED (admin, owner) | rule, line 2298 |
| update | teacher, root admin | 2307: MIXED (admin, owner) | rule, line 2307 |
| delete | teacher, root admin | 2303: MIXED (admin, owner) | rule, line 2303 |

### `walkthroughSessions` (13)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1469: MIXED (absent-record, admin, owner) | rule, line 1469 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1473: MIXED (admin, owner) | rule, line 1473 |
| create | teacher, root admin | 1474: MIXED (admin, owner) | rule, line 1474 |
| update | teacher, root admin | 1482: MIXED (admin, owner) | rule, line 1482 |
| delete | teacher, root admin | 1492: MIXED (admin, owner) | rule, line 1492 |

### `askTeacherQuestions` (12)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1420: MIXED (admin, owner) | rule, line 1420; 5. `teacherQuestionTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1420: MIXED (admin, owner) | rule, line 1420; 5. `teacherQuestionTeacher` |
| update | student, teacher | 1424: OWNER-TIED (owner) | rule, line 1424; 5. `teacherQuestionTeacher` |

### `liveSpotlightRequests` (12)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1538: MIXED (admin, owner) | rule, line 1538; 4. `spotlightClassTeacher` |
| list | student, student (other), teacher, root admin | 1538: MIXED (admin, owner) | rule, line 1538; 4. `spotlightClassTeacher` |
| create | teacher, root admin | 1525: MIXED (admin, owner) | 4. `spotlightClassTeacher`; rule, line 1525 |
| update | student, teacher, root admin | 1543: MIXED (admin, owner) | rule, line 1543; 4. `spotlightClassTeacher` |

### `pathHistory` (12)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1783: MIXED (admin, owner) | rule, line 1783; 2. `teachesPresenceStudent` |
| list | root admin | 1783: MIXED (admin, owner) | rule, line 1783 |
| create | student, teacher, root admin | 1784: MIXED (admin, owner) | rule, line 1784; 2. `teachesPresenceStudent` |
| update | student, teacher, root admin | 1784: MIXED (admin, owner) | rule, line 1784; 2. `teachesPresenceStudent` |
| delete | teacher, root admin | 1785: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 1785 |

### `grades/supportEvidence` (11)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 920: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 920 |
| list | teacher, teacher (other), admin, admin (other), root admin | 920: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 920 |
| create | student, teacher, root admin | 921: OWNER-TIED (owner) | rule, line 921; 2. `teachesPresenceStudent`; 3. `staffForStudent` |
| update | teacher | 923: OWNER-TIED (owner) | 2. `teachesPresenceStudent` |

### `assignmentKeys` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, teacher (other), admin, admin (other), root admin | 2043: ROLE-WIDE (admin, role) | rule, line 2043 |
| list | teacher, teacher (other), admin, admin (other), root admin | 2043: ROLE-WIDE (admin, role) | rule, line 2043 |

### `classPointAccounts` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1164: MIXED (admin, owner) | rule, line 1164; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1164: MIXED (admin, owner) | rule, line 1164; 1. `authorizedTeacher` |

### `classPointTransactions` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1172: MIXED (admin, owner) | rule, line 1172; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1172: MIXED (admin, owner) | rule, line 1172; 1. `authorizedTeacher` |

### `classRewardRequests` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1268: MIXED (admin, owner) | rule, line 1268; 8. `classRewardClassTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1268: MIXED (admin, owner) | rule, line 1268; 1. `authorizedTeacher` |

### `grades/responseDetail` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 891: MIXED (admin, owner) | rule, line 891; 2. `teachesPresenceStudent` |
| list | student, teacher, root admin | 891: MIXED (admin, owner) | rule, line 891; 2. `teachesPresenceStudent` |
| create | teacher, root admin | 892: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 892 |
| update | teacher, root admin | 892: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 892 |

### `latePassUses` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1250: MIXED (admin, owner) | rule, line 1250; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1250: MIXED (admin, owner) | rule, line 1250; 1. `authorizedTeacher` |

### `rewardGrants` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1207: MIXED (admin, owner) | rule, line 1207; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 1207: MIXED (admin, owner) | rule, line 1207; 1. `authorizedTeacher` |

### `studentAssignmentOverrides` (10)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2007: MIXED (admin, owner) | rule, line 2007; 1. `authorizedTeacher` |
| list | student, student (other), teacher, teacher (other), admin, admin (other), root admin | 2007: MIXED (admin, owner) | rule, line 2007; 1. `authorizedTeacher` |

### `grades/evidenceEvents` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1026: MIXED (admin, owner) | rule, line 1026; 1. `authorizedTeacher` |
| list | student, teacher, teacher (other), admin, admin (other), root admin | 1026: MIXED (admin, owner) | rule, line 1026; 1. `authorizedTeacher` |

### `grades/sisGradebookSnapshots` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 939: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 939 |
| list | teacher, teacher (other), admin, admin (other), root admin | 939: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 939 |
| create | teacher, root admin | 940: OWNER-TIED (owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |

### `grades/supportProfileRevisions` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 905: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 905 |
| list | teacher, teacher (other), admin, admin (other), root admin | 905: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 905 |
| create | teacher, root admin | 906: OWNER-TIED (owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |

### `grades/supportServiceLog` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 930: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 930 |
| list | teacher, teacher (other), admin, admin (other), root admin | 930: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 930 |
| create | teacher, root admin | 931: OWNER-TIED (owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |

### `studentSupportEvents` (9)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1052: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1052 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1052: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1052 |
| create | teacher, root admin | 1053: MIXED (admin, owner) | rule, line 1053 |

### `liveChallengeRooms` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1617: MIXED (admin, owner) | rule, line 1617 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1617: MIXED (admin, owner) | rule, line 1617 |

### `parentContactLogs` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1084: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1084 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1084: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1084 |
| create | root admin | 1085: MIXED (admin, owner) | rule, line 1085 |

### `studentCcmrPlans` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1127: MIXED (admin, owner) | rule, line 1127; 2. `teachesPresenceStudent` |
| list | teacher, teacher (other), admin, admin (other), root admin | 1127: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1127 |

### `studentMasteryHistory` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2489: MIXED (admin, owner) | rule, line 2489; 1. `authorizedTeacher` |
| list | teacher, teacher (other), admin, admin (other), root admin | 2489: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 2489 |

### `studentMasteryProfiles` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2481: MIXED (admin, owner) | rule, line 2481; 1. `authorizedTeacher` |
| list | teacher, teacher (other), admin, admin (other), root admin | 2481: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 2481 |

### `studentRetentionSchedules` (8)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2498: MIXED (admin, owner) | rule, line 2498; 1. `authorizedTeacher` |
| list | teacher, teacher (other), admin, admin (other), root admin | 2498: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 2498 |

### `classPointRewardRedemptions` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1193: MIXED (admin, owner) | rule, line 1193 |
| list | student, student (other), teacher, root admin | 1193: MIXED (admin, owner) | rule, line 1193 |

### `grades/assignmentOverrideEvents` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 962: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 962 |
| list | teacher, teacher (other), admin, admin (other), root admin | 962: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 962 |

### `grades/attemptSignals` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 988: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 988 |
| list | teacher, root admin | 988: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 988 |
| create | student | 989: OWNER-TIED (owner) | rule, line 989 |
| update | teacher, root admin | 990: OWNER-TIED (owner) | 2. `teachesPresenceStudent`; rule, line 990 |

### `grades/attendanceExtensionGrants` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 952: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 952 |
| list | teacher, teacher (other), admin, admin (other), root admin | 952: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 1. `authorizedTeacher`; rule, line 952 |

### `liveChallengeClassMemory` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1745: MIXED (absent-record, admin, owner) | rule, line 1745 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1745: MIXED (absent-record, admin, owner) | rule, line 1745 |

### `liveChallengeReports` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1733: MIXED (absent-record, admin, owner) | rule, line 1733 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1733: MIXED (absent-record, admin, owner) | rule, line 1733 |

### `studentResponseCheckpoints` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2083: MIXED (admin, owner) | rule, line 2083 |
| list | student, student (other), root admin | 2083: MIXED (admin, owner) | rule, line 2083 |
| create | student | 2084: OWNER-TIED (owner) | rule, line 2084 |
| update | student | 2102: OWNER-TIED (owner) | rule, line 2102 |

### `studentSessionSummaries` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1135: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1135 |
| list | teacher, teacher (other), admin, admin (other), root admin | 1135: MIXED (admin, owner) | 1. `authorizedTeacher`; rule, line 1135 |

### `studentWorkspaceDrafts` (7)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2155: MIXED (admin, owner) | rule, line 2155 |
| list | student, student (other), root admin | 2155: MIXED (admin, owner) | rule, line 2155 |
| create | student | 2159: OWNER-TIED (owner) | rule, line 2159 |
| update | student | 2169: OWNER-TIED (owner) | rule, line 2169 |

### `classes/classPointAnnouncements` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 2397: MIXED (admin, owner) | rule, line 2397 |
| list | student, teacher, root admin | 2397: MIXED (admin, owner) | rule, line 2397 |

### `grades/engagementMinutes` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 969: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 969 |
| list | teacher, root admin | 969: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 969 |
| create | student | 970: OWNER-TIED (owner) | rule, line 970 |
| update | student | 971: OWNER-TIED (owner) | rule, line 971 |

### `gradeTransferSnapshots` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 2539: MIXED (admin, owner) | rule, line 2539 |
| list | teacher, root admin | 2539: MIXED (admin, owner) | rule, line 2539 |
| create | teacher | 2542: OWNER-TIED (owner) | rule, line 2542 |
| update | teacher | 2550: OWNER-TIED (owner) | rule, line 2550 |

### `liveChallengeRooms/rounds` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1665: MIXED (admin, owner) | rule, line 1665 |
| list | student, teacher, root admin | 1665: MIXED (admin, owner) | rule, line 1665 |

### `liveChallengeRooms/solutions` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1700: MIXED (admin, owner) | rule, line 1700 |
| list | student, teacher, root admin | 1700: MIXED (admin, owner) | rule, line 1700 |

### `liveChallengeRooms/standings` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1652: MIXED (admin, owner) | rule, line 1652 |
| list | student, teacher, root admin | 1652: MIXED (admin, owner) | rule, line 1652 |

### `liveSpotlightFrames` (6)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1569: MIXED (admin, owner) | 4. `spotlightClassTeacher`; rule, line 1569 |
| list | root admin | 1569: MIXED (admin, owner) | rule, line 1569 |
| delete | student, teacher, root admin | 1599: MIXED (admin, owner) | rule, line 1599; 4. `spotlightClassTeacher` |

### `liveChallengeRooms/players` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1639: MIXED (admin, owner) | rule, line 1639 |
| list | teacher, root admin | 1639: MIXED (admin, owner) | rule, line 1639 |

### `liveChallengeRooms/playerSummaries` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1687: MIXED (admin, owner) | rule, line 1687 |
| list | teacher, root admin | 1690: MIXED (admin, owner) | rule, line 1690 |

### `studentDevicePersistenceReports` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2216: MIXED (admin, owner) | rule, line 2216 |
| list | student, student (other), root admin | 2216: MIXED (admin, owner) | rule, line 2216 |

### `studentPersistenceResolutions` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2241: MIXED (admin, owner) | rule, line 2241 |
| list | student, student (other), root admin | 2241: MIXED (admin, owner) | rule, line 2241 |

### `studentSubmissionReceipts` (5)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, root admin | 2198: MIXED (admin, owner) | rule, line 2198 |
| list | student, student (other), root admin | 2198: MIXED (admin, owner) | rule, line 2198 |

### `classRewardCatalogs` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1237: MIXED (admin, owner) | 7. `classRewardClassStudent`; 8. `classRewardClassTeacher`; rule, line 1237 |
| list | root admin | 1238: ROLE-WIDE (admin) | rule, line 1238 |

### `grades/accommodationAdjustments` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 912: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |
| list | teacher, root admin | 912: MIXED (admin, owner) | 2. `teachesPresenceStudent`; 3. `staffForStudent` |

### `helpAcknowledgements` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1302: MIXED (admin, owner) | rule, line 1302; 2. `teachesPresenceStudent` |
| list | root admin | 1302: MIXED (admin, owner) | rule, line 1302 |

### `latePassClassPolicies` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1258: MIXED (admin, owner) | 7. `classRewardClassStudent`; 8. `classRewardClassTeacher`; rule, line 1258 |
| list | root admin | 1259: ROLE-WIDE (admin) | rule, line 1259 |

### `liveChallengeRooms/diagnostics` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1711: MIXED (admin, owner) | rule, line 1711 |
| list | teacher, root admin | 1711: MIXED (admin, owner) | rule, line 1711 |

### `liveChallengeRooms/hostRounds` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1677: MIXED (admin, owner) | rule, line 1677 |
| list | teacher, root admin | 1677: MIXED (admin, owner) | rule, line 1677 |

### `presence` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1281: MIXED (admin, owner) | 2. `teachesPresenceStudent`; rule, line 1281 |
| list | root admin | 1281: MIXED (admin, owner) | rule, line 1281 |
| delete | student | 1290: OWNER-TIED (owner) | rule, line 1290 |

### `studentPathInterventions` (4)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student, teacher, root admin | 1114: MIXED (admin, owner) | rule, line 1114; 2. `teachesPresenceStudent` |
| list | root admin | 1114: MIXED (admin, owner) | rule, line 1114 |

### `liveChallengeTeacherActive` (3)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher, root admin | 1720: MIXED (admin, owner) | rule, line 1720 |
| list | root admin | 1720: MIXED (admin, owner) | rule, line 1720 |

### `assignmentOverrideArchives` (2)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | root admin | 2015: ROLE-WIDE (admin) | rule, line 2015 |
| list | root admin | 2015: ROLE-WIDE (admin) | rule, line 2015 |

### `liveChallengeInvites` (1)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | student | 1612: OWNER-TIED (owner) | rule, line 1612 |

### `teacherPreferences` (1)

| Operation | Open to, from district B | Allow statements | Closed by |
| --- | --- | --- | --- |
| get | teacher | 2342: OWNER-TIED (owner) | rule, line 2342 |

