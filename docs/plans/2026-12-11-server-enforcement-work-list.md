# Server enforcement: the work list, from the callable isolation baseline

**Date:** 2026-12-11. **Status:** a document only (the lead, 2026-12-11, items B and C); nothing under `functions/` changes. **From:** the checked-in table `tests/integration/callableIsolation/callableIsolation.expected.json` (branch `claude/lane-rules-matrix`), measured in the emulators: what a district B teacher, student and the platform's administrator can do through each callable with district A's ids. **Reads with:** `docs/plans/2026-12-10-callable-isolation-today.md` (the baseline), `docs/plans/2026-12-10-district-server-enforcement-design.md` (the request wrapper and the guard under the database library).

## True today, in one district

Three rows need no second district: they let a teacher act beyond their own students now. Measured in the emulators (`scripts/measure-same-district-rows.mjs`, on the baseline's world) as two teachers of the **same** district: district A's teacher of record of the student and the classes, and a second district A teacher who teaches none of them; and A's student. Measurements only: whether each is intended is the owner's to say.

- **`listClasses`: yes, any teacher sees every class.** The second teacher was **accepted** and got the same answer the teacher of record gets: every class (3 here, another district's included), each with `classId`, `course`, `district`, `name`, `period`, `status`, `teacherOfRecord` — the class's name, period, course, status and **its teacher of record's email**. Nothing about students (no student's name, id or district id in the answer) and **no join code** (join codes are `listClassJoinCodes`, which lists only the caller's own classes).
- **`createSecureExamSession`: yes, a teacher who does not teach the student could set them a practice test. CLOSED (the owner approved, 2026-12-11):** only the student's own staff now may, as the next commit after this document's first measured it; the row is now `onlyAdministrator` (the administrator, not yet held to its own district). What was measured before the change: The second teacher was **accepted** for A's student (a TSIA2 practice test, one question). It writes one `examSessions` record. Then:
  - **the student sees it** in their list of practice tests (`listStudentSecureExamSessions`), as an ordinary TSIA2 practice test: the list does not say who set it;
  - the student can start it and answer it (accepted; accepted); answering writes the submission and **an evidence event on the student's own record** (`grades/{student}/evidenceEvents`); the roster row itself is unchanged;
  - **the student's teacher sees it** in proctoring (`listProctorExamSessions`) and **can proctor it** (lock: accepted); **so can the teacher who set it** (it sees it in proctoring, and lock: accepted), though it teaches the student nothing.
- **`withdrawQuestionFromPathBank`: yes, any teacher could deactivate a platform bank question for everyone. CLOSED (the owner approved, 2026-12-11):** now the root administrator's (`ADMIN_ONLY_OPERATIONS`), refused with a sentence naming the skill and the count when it would leave a skill short unless confirmed on purpose, and audited. What was measured before the change: The second teacher was **accepted** withdrawing an Algebra I A.2A question: the bank document became `active: false` with `withdrawnAt`, and the bank's coverage was rebuilt for every course (`pathCoverage/algebra1`, `pathCoverage/algebra2`, `pathCoverage/grade6`, `pathCoverage/grade7`, `pathCoverage/grade8`). There is one bank for every district. **The skill closed for every student:** before, A's student started an A.2A session (accepted); after, refused: failed-precondition: "A.2A has 4 of the 5 practice question families a session needs, so it is not open to students yet."

- **`withdrawQuestionFromPathBank` was the only change to the shared bank open to any teacher** (now closed, above). Measured the same way before the change, a teacher who teaches nothing calling every other callable that writes the bank or reads it whole: `seedPathQuestionBank` (adds or edits questions, and so reactivates one), `initializeStarterPathQuestionBank`, `refreshBuiltInCoursePathBank`, `refreshReleasedAsvabPathBank`, `refreshReleasedCcmrPathBanks`, `rebuildPathCoverage`, `diagnosePathSkill` and `getPathRuntimeStatus` are each refused (permission-denied: the root administrator's only), and `promoteQuestionToPathBank` is retired (failed-precondition for everyone); none wrote the bank or its coverage. No other function writes `pathQuestionBank`. No screen calls `withdrawQuestionFromPathBank`.

**`listClasses`: who calls it in the browser, and what a screen would lose.** The callable has **no caller** in `src/` or `extensions/` (`src/auth/authService.js:297` defines a wrapper nobody calls; the extensions' `listClasses` is a page bridge that lists the teacher's own classes). The teacher app reads every class **straight from Firestore** instead (`fetchClasses`, `src/App.jsx:1977`, at a teacher's sign-in), which the rules allow any signed-in person (`classes`: `allow read: if signedIn()`). So restricting the callable alone changes no screen; restricting what a teacher reads of other teachers' classes means that read (and the rules' `classes` read). Traced through every consumer of that class list, if teachers saw only their own classes:
  - **would lose:** the assignment pre-flight's "Assign to MathMaster classes" list could no longer offer a colleague's class (`src/components/teacher/LessonPreflightModal.jsx:507`); **editing an assignment that already targets a colleague's class would fail** in `buildDestinationGroups` ("One or more selected MathMaster classes no longer exist or are archived", `src/assignmentDestinations.js:52-63`, from `src/app/teacher/workspaceAssignmentActions.js`) and needs a code change before any restriction ships; the Assignment Hub's list of an assignment's classes would leave out a colleague's class (`src/components/teacher/AssignmentHub.jsx:322`); the Classroom mapping picker could no longer map a Google course to a colleague's class (`src/ClassroomManagerV2.jsx:702`);
  - **would lose only empty entries** (classes with none of the teacher's students): the top bar, rail and context-bar class choosers, the Gradebook, Pacing, Weekly Path, Attendance History and Action Center class lists, and Home's "today's classes"; that also stops a `classes[0]` default from landing on a colleague's class (`src/app/teacher/useTeacherLearningPaths.js:70`), and makes the feedback-release hold correct: today it counts a colleague's class as checked though the teacher has none of its students (`src/app/teacher/feedbackReleaseHold.js:112`);
  - **unaffected:** the roster, profile and reports, Live Challenge, the TEKS dashboard, To Review, families, the student page, Grade Transfer, Discipline, the Test Cycle audience, the TEAMS bridges (all already filter to the teacher's own classes or students); Admin Classes and Sign-in Access (they load classes through `listSignInAccess`); students (they read one class, their own).
  - **The root administrator** uses every class inside the teacher workspace (moving a student between classes, Grade Transfer, Discipline, the Test Cycle audience), so a restriction must leave the administrator its own path (question 40: one district at a time).

## What can be built now behind switches that are off

Nothing below changes behaviour while its switch is off, and each can be tested now with the switches stood in (`functions/shared/districtTenancy.mjs`, `standInDistrictTenancyForTest`), as the rules draft is tested with its own switch on.

**Kind (1), the request wrapper (111 rows).**
- **A declaration per callable** of the request field that names a district's record and the record's collection (the middle column below), beside the wrapper's list of wrapped functions (`tests/platform/districtRequestCoverage.test.mjs`), with a platform test that every kind-(1) row of this table is declared and nothing else. Pure data: no behaviour.
- **The check inside the wrapper**, behind a new switch in `DISTRICT_TENANCY` (off as shipped): read the declared record once, compare its `district` with the caller's, refuse with `permission-denied` when they differ. Off: the wrapper reads nothing and refuses nothing, exactly as today (`functions/lib/districtRequest.js`, "IT NEVER REFUSES ANYONE"). A counting mode (switch on, refusing off) can report mismatches without refusing, once records are stamped.
- **The proof**, before any switch is on: the callable isolation baseline run with the switches stood in (stamping, district claims and the check on), as an "enforced" table beside today's, like the rules' enforced matrix: every district B cell of a kind-(1) row refused, every district A control unchanged. One thing to build first: a sign-in naming district B needs a district profile for it in the harness, since a claim with no profile is refused at every stamping write (the finding of this baseline's first module).
- **Order:** this needs records stamped (backfill) and sign-ins carrying their district before its switch can go on; the declarations, the check and the proof do not.

**Kind (3), a query that asks by district (3 rows).**
- `listClasses`, `listClassJoinCodes`, `listSignInAccess`: add `district == <the caller's>` to the query when the switch is on, off unchanged. `listClasses` and `listClassJoinCodes` query on no other field, so no new index; `listSignInAccess` adds the equality to its own (an index check in `firestore.indexes.json` first).
- **The browser's own read of every class** (`fetchClasses`, above) is the same work on the browser's side: it must ask by district before the rules' district check is on (the rules draft's item 10); it can be written now and run with the district absent from the query until the switch is on.
- Proved the same way: the enforced table, the three listings returning nothing of district A's to district B.

## What closes each row

For every driven callable that is not refused to all three district B people (130 of the 172 driven), below: its class, the record whose district must be the caller's (the id the request carries and the collection it names), and which of these closes it:

1. **The request wrapper** (`functions/lib/districtRequest.js`: the callable's wrapper, refusing at the start when the record the request names is not of the caller's district; the lead's "withRecordDistrict"): where the request names a district's top-level record (a class, a student's roster row, an assignment, a live game, a teacher's directory entry) that the function reads by that id.
2. **The guard under the database library** (the design's option C, enforcing): where the record is reached through another record's id (a ledger entry, a session, a job, a message, a dry run, a course mapping, a transfer), so the district is known only once the record is read.
3. **A query that must ask by district**: a listing that takes no id (`listClasses` and its kind).
4. **Open by design**, with the reason.

| Class | (1) wrapper | (2) guard | (3) query by district | (4) open by design | Rows |
| --- | ---: | ---: | ---: | ---: | ---: |
| crossDistrictByNonAdmin | 3 | 0 | 1 | 2 | 6 |
| nonAdminAnswerDependsOnA | 5 | 0 | 0 | 0 | 5 |
| onlyAdministrator | 99 | 12 | 2 | 0 | 113 |
| acceptedNothingOfA | 4 | 2 | 0 | 0 | 6 |
| **Total** | **111** | **14** | **3** | **2** | **130** |

**The 113 `onlyAdministrator` rows.** The owner decided on 2026-12-10 (question 40, verbatim "yes to question 40 too"): once the district checks are on, the platform administrator is held to the district on its own sign-in like anyone else, and staff reach another district only through a deliberate, audited server path (`docs/plans/2026-12-10-roles-and-staff-access-design.md`, priorities item 17). So each of these closes by (1), (2) or (3) exactly as any other caller's request would; **none needs an exception of its own**, and none is listed as one. So each of these closes by (1), (2) or (3) as any other caller's would; **none needs an exception of its own**, and none is listed as one.

**The `acceptedNothingOfA` rows** reach nothing of district A's today (the caller's own Google course mapping, a heartbeat written only where the caller has a seat, the caller's own settings, the caller's own notices, a student with nothing linked to unlink); they are listed so the guard keeps it so.

**Not in this list:** the 42 rows refused to all three (each function's own check already refuses district B; the guard is the second net), the 63 that take no district record id, and the 7 not yet driven (`callableIsolation.expected.json`, "notYetDriven", each with why).

### crossDistrictByNonAdmin (6)

| Function | Module | The record whose district must be the caller's (the id it takes → its collection) | Closes by |
| --- | --- | --- | --- |
| `listClasses` | `accountsFunctions.js` | none: it lists | (3) a query that asks by district |
| `studentSignIn` | `accountsFunctions.js` | `studentId` → grades; `classCode` → classJoinCodes | (4) open by design — the class join code and the student id are the secret; whoever holds them sets up a not-yet-set-up student's PIN |
| `forceRepublishAssignmentToClassrooms` | `classroomFunctions.js` | `assignmentId` → assignments; `courseIds` → classroomCourseMappings | (1) the request wrapper |
| `getAssignmentByLaunchId` | `classroomFunctions.js` | `assignmentId` → assignments | (4) open by design — a Classroom launch link: answers anyone, signed in or not, with an assignment's title and due date |
| `publishAssignmentToClassrooms` | `classroomFunctions.js` | `assignmentId` → assignments; `courseIds` → classroomCourseMappings | (1) the request wrapper |
| `repairClassroomAssignmentPublications` | `classroomFunctions.js` | `assignmentId` → assignments | (1) the request wrapper |

### nonAdminAnswerDependsOnA (5)

| Function | Module | The record whose district must be the caller's (the id it takes → its collection) | Closes by |
| --- | --- | --- | --- |
| `updateAssignmentClassroomPublications` | `classroomFunctions.js` | `assignmentId` → assignments | (1) the request wrapper |
| `ingestStudentSubmissions` | `gradingFunctions.js` | `submissions[].assignmentId` → assignments | (1) the request wrapper |
| `reconcileAssignmentActivityProjection` | `gradingFunctions.js` | `assignmentId` → assignments | (1) the request wrapper |
| `checkLatePassUse` | `rewardsFunctions.js` | `assignmentId` → assignments | (1) the request wrapper |
| `checkPracticePassUse` | `rewardsFunctions.js` | `assignmentId` → assignments | (1) the request wrapper |

### onlyAdministrator (113)

| Function | Module | The record whose district must be the caller's (the id it takes → its collection) | Closes by |
| --- | --- | --- | --- |
| `assignStudentToTeacher` | `accountsFunctions.js` | `studentId` → grades; `teacherEmail` → teacherDirectory | (1) the request wrapper — the administrator held to its own district (Q40) |
| `combineStudentAccounts` | `accountsFunctions.js` | `keepStudentId` → grades; `retireStudentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `createStudentAccount` | `accountsFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `issueClassJoinCode` | `accountsFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `listClassJoinCodes` | `accountsFunctions.js` | none: it lists | (3) a query that asks by district — the administrator held to its own district (Q40) |
| `listSignInAccess` | `accountsFunctions.js` | none: it lists | (3) a query that asks by district — the administrator held to its own district (Q40) |
| `permanentlyDeleteStudent` | `accountsFunctions.js` | `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `resetStudentPasscode` | `accountsFunctions.js` | `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `saveClass` | `accountsFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setAssignmentRepairerAccess` | `accountsFunctions.js` | `email` → teacherDirectory | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setClassStatus` | `accountsFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setStudentAccountStatus` | `accountsFunctions.js` | `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setStudentAssignmentControls` | `accountsFunctions.js` | `assignmentId` → assignments; `classId` → classes; `studentIds` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setStudentClass` | `accountsFunctions.js` | `studentId` → grades; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setStudentName` | `accountsFunctions.js` | `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setStudentSisId` | `accountsFunctions.js` | `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeacherAccess` | `accountsFunctions.js` | `email` → teacherDirectory | (1) the request wrapper — the administrator held to its own district (Q40) |
| `commitAssignmentContentUpgrade` | `authoringFunctions.js` | `assignmentId` → assignments; `targetAssignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `commitRecoveryContentUpgrade` | `authoringFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `commitTeacherQuestionRepair` | `authoringFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getAssignmentEvidenceSummary` | `authoringFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `manageAssignmentLifecycle` | `authoringFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `previewAssignmentContentUpgrade` | `authoringFunctions.js` | `assignmentId` → assignments; `targetAssignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `previewRecoveryContentUpgrade` | `authoringFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `previewTeacherQuestionRepair` | `authoringFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `inspectClassroomPublication` | `classroomFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `removeAssignmentClassroomPackage` | `classroomFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `retryClassroomGradeSync` | `classroomFunctions.js` | `publicationId` → classroomLinks; `studentId` → grades; `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `saveClassroomCourseMapping` | `classroomFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `listDisciplineIncidents` | `disciplineFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `loadStudentConductEvidence` | `disciplineFunctions.js` | `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `recordDisciplineIncident` | `disciplineFunctions.js` | `classId` → classes; `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `resolveDisciplineFormState` | `disciplineFunctions.js` | `incidentIds` → disciplineIncidents | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `setDisciplineIncidentDetail` | `disciplineFunctions.js` | `incidentId` → disciplineIncidents | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `submitDisciplineFormsNow` | `disciplineFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `voidDisciplineIncident` | `disciplineFunctions.js` | `incidentId` → disciplineIncidents | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `applyStudentAttendanceExtension` | `gradingFunctions.js` | `classId` → classes; `studentId` → grades; `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `applyWorkspaceDraftRecovery` | `gradingFunctions.js` | `assignmentId` → assignments; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `confirmGradeTransferUploaded` | `gradingFunctions.js` | `transferId` → gradeTransferSnapshots | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `getClassTeamsOutlook` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getStudentPersistenceRecoveryReport` | `gradingFunctions.js` | `assignmentId` → assignments; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getStudentTeamsGrades` | `gradingFunctions.js` | `classId` → classes; `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getTeamsSyncMirror` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getTeamsSyncState` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `inspectStudentResponse` | `gradingFunctions.js` | `studentId` → grades; `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `listGradeTransferState` | `gradingFunctions.js` | `classIds` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `loadStudentCaseEvidence` | `gradingFunctions.js` | `studentId` → grades; `assignmentIds` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `overrideStudentAssignmentGrade` | `gradingFunctions.js` | `studentId` → grades; `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `overrideStudentResponseGrade` | `gradingFunctions.js` | `studentId` → grades; `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `persistGradeTransferSnapshot` | `gradingFunctions.js` | `snapshot.classId` → classes; `snapshot.assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `postTeamsReportCards` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `publishTeamsSyncTargets` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `resolveHeldSectionRecovery` | `gradingFunctions.js` | `studentId` → grades; `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `resolveStudentPersistenceHold` | `gradingFunctions.js` | `studentId` → grades; `assignmentId` → assignments; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `reviewRetroactiveAccommodation` | `gradingFunctions.js` | `studentId` → grades; `assignmentIds` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsLongGameNotices` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncCategory` | `gradingFunctions.js` | `classId` → classes; `targetKey` → teamsSyncTargets | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncMakeup` | `gradingFunctions.js` | `classId` → classes; `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncMakeupRule` | `gradingFunctions.js` | `classId` → classes; `rule.options[].assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncMatches` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncPracticePass` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncRemoval` | `gradingFunctions.js` | `classId` → classes; `targetKey` → teamsSyncTargets | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncRoute` | `gradingFunctions.js` | `classId` → classes; `targetKey` → teamsSyncTargets | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncSections` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTeamsSyncSelection` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `sweepStudentResponseCheckpoints` | `gradingFunctions.js` | `assignmentId` → assignments; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `teamsSyncStep` | `gradingFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `advanceLiveChallenge` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `cancelLiveChallenge` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `closeLiveChallengeRound` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `discardChallengeDryRun` | `liveChallengeFunctions.js` | `dryRunId` → liveChallengeDryRuns | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `ensureLiveChallengeFinalStandings` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `finishLiveChallenge` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getLiveChallengeHostRoster` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `publishLiveChallengeStandings` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `startLiveChallenge` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `swapChallengeDryRunRound` | `liveChallengeFunctions.js` | `dryRunId` → liveChallengeDryRuns | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `updateLiveChallengePacing` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getTeacherWeeklyPathCompletions` | `mathPathFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getWeeklyPathClassroomSync` | `mathPathFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `runWeeklyPathClassroomSyncNow` | `mathPathFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setStudentPathIntervention` | `mathPathFunctions.js` | `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setWeeklyPathClassroomSync` | `mathPathFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `allowLatePassAfterSolutions` | `rewardsFunctions.js` | `studentId` → grades; `classId` → classes; `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `awardClassPoints` | `rewardsFunctions.js` | `studentId` → grades; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `awardRewardGrant` | `rewardsFunctions.js` | `studentId` → grades; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getLatePassClassSummary` | `rewardsFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getStudentRewards` | `rewardsFunctions.js` | `studentId` → grades; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `resolveClassRewardRequest` | `rewardsFunctions.js` | `requestDocId` → classRewardRequests | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `reverseClassPointAward` | `rewardsFunctions.js` | `transactionId` → classPointTransactions | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `revokeRewardGrant` | `rewardsFunctions.js` | `grantId` → rewardGrants | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `saveClassRewardCatalog` | `rewardsFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setLatePassClassPolicy` | `rewardsFunctions.js` | `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `undoLatePassUse` | `rewardsFunctions.js` | `useId` → latePassUses | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `undoPracticePassRedemption` | `rewardsFunctions.js` | `redemptionId` → classPointRewardRedemptions | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `adjustTestCycleGrade` | `testCycleFunctions.js` | `assignmentId` → assignments; `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `assignTestCycleSessions` | `testCycleFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `attachTestCycleContract` | `testCycleFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `createSecureExamSession` | `testCycleFunctions.js` | `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getTeacherTestCyclePlans` | `testCycleFunctions.js` | `assignmentId` → assignments; `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `getTestCycleOperation` | `testCycleFunctions.js` | `assignmentId` → assignments; `operationId` → testCycleOperations | (1) the request wrapper — the administrator held to its own district (Q40) |
| `listTeacherTestCycleRecords` | `testCycleFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `preflightTestCycleAssignment` | `testCycleFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `previewTestCycleSecureItems` | `testCycleFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `proctorExamAction` | `testCycleFunctions.js` | `examSessionId` → examSessions | (2) the guard under the database library — the administrator held to its own district (Q40) |
| `releaseTestCycleAnswers` | `testCycleFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `releaseTestCycleResults` | `testCycleFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |
| `runTestCycleBulkAction` | `testCycleFunctions.js` | `assignmentId` → assignments; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `setTestCycleReducedItems` | `testCycleFunctions.js` | `assignmentId` → assignments; `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `teacherTestCycleAction` | `testCycleFunctions.js` | `assignmentId` → assignments; `studentId` → grades | (1) the request wrapper — the administrator held to its own district (Q40) |
| `updateTestCycleAudience` | `testCycleFunctions.js` | `assignmentId` → assignments; `addClassIds` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `updateTestCycleAvailability` | `testCycleFunctions.js` | `assignmentId` → assignments; `classId` → classes | (1) the request wrapper — the administrator held to its own district (Q40) |
| `updateTestCyclePolicy` | `testCycleFunctions.js` | `assignmentId` → assignments | (1) the request wrapper — the administrator held to its own district (Q40) |

### acceptedNothingOfA (6)

| Function | Module | The record whose district must be the caller's (the id it takes → its collection) | Closes by |
| --- | --- | --- | --- |
| `unlinkStudentAccount` | `accountsFunctions.js` | `studentId` → grades | (1) the request wrapper — nothing of district A's is reached today; the guard keeps it so |
| `ensureClassroomTopics` | `classroomFunctions.js` | `courseIds` → classroomCourseMappings | (2) the guard under the database library — nothing of district A's is reached today; the guard keeps it so |
| `publishClassroomMaterial` | `classroomFunctions.js` | `courseIds` → classroomCourseMappings | (2) the guard under the database library — nothing of district A's is reached today; the guard keeps it so |
| `recordPrincipalReportSent` | `disciplineFunctions.js` | `students[].studentId` → grades | (1) the request wrapper — nothing of district A's is reached today; the guard keeps it so |
| `calibrateLiveChallengeClock` | `liveChallengeFunctions.js` | `roomId` → liveChallengeRooms | (1) the request wrapper — nothing of district A's is reached today; the guard keeps it so |
| `listTeamsNotices` | `parentNoticeFunctions.js` | `classId` → classes | (1) the request wrapper — nothing of district A's is reached today; the guard keeps it so |

