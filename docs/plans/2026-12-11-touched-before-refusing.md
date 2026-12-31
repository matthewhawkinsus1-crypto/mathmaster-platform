# What a refused call touched before refusing

The lead, 2026-12-11. A measurement, not a change: nothing under `functions/` changed. It asks one thing of every callable the callable isolation baseline drives (`tests/integration/callableIsolation/`): when the callable refuses a caller, how many database reads, writes and Auth calls happened first?

The rule this measures comes from the audit lane's proposal (`docs/plans/2026-12-11-refused-before-reading-proposal.md` on `claude/lane-rostering-designs`). It says a caller refused for **who they are** is refused before the callable reads or writes anything. "Who they are" means signed out, a student on a teacher's callable, or a teacher on the administrator's. A refusal **by relationship** has to read something to decide, so it is outside the rule. One example is a teacher who is not this student's teacher; another is district B's people sent district A's ids. Those refusals are listed apart below.

## How it was counted, and why there

Every call the baseline makes is counted: district B's teacher, student and administrator; district A's own teacher and student (the control); and now a browser that has not signed in. Only refused calls are kept.

**Where it counts: at the emulator boundary, from the caller's side.** `tests/integration/callableIsolation/touchCounter.mjs` attaches to the two places it needs:

- the database client's single funnel to the emulator, `Firestore.prototype.request` and `requestStream` (`@google-cloud/firestore`, as loaded by the functions). Every document get, query, count, listing, transaction and commit goes through it.
- the admin Auth methods (`BaseAuth.prototype`).

It counts only between sending one call and receiving its answer. The harness calls one at a time, so nothing else is in that window.

**Why not the guard's counting mode** (`functions/lib/districtGuard.js`): it was built for another question and cannot answer this one.

- A signed-out request has no district, so its reads are counted as `noDistrict` without saying what they were.
- A read of a place that is not a district's (settings, flags) is counted as `notADistricts` without its name.
- A callable that the request wrapper does not wrap yet counts nothing per request.
- It does not see Auth.

The funnel sees all of it, names it, and works for any callable without touching `functions/`.

**What is counted:**

- **reads**: one per document asked for by id, and one per query, count or listing;
- **writes**: one per document in a commit;
- **Auth**: one per admin Auth call.

Each is named as a path with ids replaced. `{caller}` is the caller's own uid, email or student id. `{id}`, `{value}` and `{other}` stand for anyone else's. No id or email is kept, and a platform test holds that.

**One thing left out on purpose.** The callable protocol verifies the caller's token before any handler runs. Against the emulator, firebase-admin's `verifyIdToken` then also calls `getUser` on the caller; in production it does that only when asked to check revocation. That call happened on every signed-in call, so it was in every first count. It is not the callable's doing, so token checks and everything they call are not counted.

**Stable.** Two full runs, on separate emulators, gave the same counts and the same named places for all 716 refused calls. The first draft differed in three names, where a generated id happened to contain only letters. Names now keep only camelCase words, so ids like those come out as `{id}`.

## The test

`npm run test:callable-isolation:emulator` now also holds every refused call to `tests/integration/callableIsolation/touchedBeforeRefusing.expected.json`. The test fails when any refused call:

- reads, writes or calls Auth more than the table says;
- touches a place the table does not list;
- is a new refusal that touches anything.

A refused call that touches less passes, and is printed so the table can be regenerated to keep the gain. `tests/platform/touchedBeforeRefusing.test.mjs` (no emulator) checks four things:

- the table has every refusal the isolation table records, with the same outcome;
- nothing it names could be an id or email;
- this page's generated part is the table's;
- the "worse" check fails on a row made worse and not on one made better.

Regenerate both tables and this page together: `node scripts/generate-callable-isolation.mjs --write`, inside the emulators.

## Fixed: the eight check the caller first (the lead, 2026-12-11)

The eight callables found below now check, as the first line of each handler, that the caller is signed in and a teacher (`requireTeacher`, which reads only the token). The check runs before the assignment is loaded. The owner check after the load is unchanged, and it still calls `requireTeacher` itself, so nobody who succeeded before is refused. The table below is regenerated from the fixed code: those 24 rows now touch nothing, and the test holds them there. The findings below describe the code before the fix.

What changed for callers who are refused anyway (nothing else changed): a signed-out caller now gets `unauthenticated` and a student `permission-denied`, where before they could get:
- `not-found` for a missing assignment (all eight);
- `invalid-argument` for an incomplete request (all eight);
- `failed-precondition` from the two Recovery callables' assignment check.

The existence leak is closed. `tests/integration/callableBoundaries/refusedBeforeReading.test.mjs` calls all eight, signed out and as a student, with an assignment id that exists and one that does not. The answer is the same refusal, word for word, and nothing is written.

### A ninth that already checked first: storeLessonNotesPdf

The switches lane's ledger found it, on 2026-12-11. In `functions/classroomFunctions.js`, `storeLessonNotesPdf` has had `requireTeacher` as its first statement since 696841cb. That is before its input checks and before the assignment read; whose assignment it is gets checked after the read. The isolation baseline does not drive it, because its success writes to Cloud Storage. So `refusedBeforeReading.test.mjs` holds it with the eight.

That test now also counts what each refused call touched, with `touchCounter.mjs`. All nine come out the same:

| callable | module | signed out | student | existing id and missing id |
|---|---|---|---|---|
| storeLessonNotesPdf | classroomFunctions.js | refused (unauthenticated), 0 reads, 0 writes, 0 Auth calls | refused (permission-denied), 0 reads, 0 writes, 0 Auth calls | the same refusal |
| the eight above | authoringFunctions.js, testCycleFunctions.js | refused (unauthenticated), 0 reads, 0 writes, 0 Auth calls | refused (permission-denied), 0 reads, 0 writes, 0 Auth calls | the same refusal |

Mutation: moving storeLessonNotesPdf's check below the assignment read turns its row red.

## What it found (before the fix)

- **No refused call wrote anything before refusing.** That holds for any caller and any callable.
- **Role refusals.** Of the 558 calls refused for who the caller is, 532 touched nothing. Their role checks read the token alone, which already carries the role.
- **The caller's own record.** Two read only the caller's own record to decide: ensureLiveChallengeFinalStandings reads the student's own Live Challenge invite.
- **The findings.** Twenty-four refused calls, in **eight callables**, read a district record before refusing. In every case it is the assignment named in the request, and every one of them does it **even for a caller who is not signed in**. The pattern is the same throughout: the handler loads `assignments/{id}` first, then checks the caller against what it loaded (`requireContentUpgradeOwner` and its kin). The fix is to check the role before the load; whether the caller is this assignment's teacher still needs the load. What the read costs beyond the read itself: in previewAssignmentContentUpgrade (read in the code, not measured), a missing assignment is answered `not-found` before the caller is checked. Anyone, signed in or not, can therefore tell whether an assignment id exists. The other seven were not read for this.
- **The five worst.** The ranking is by writes, then by how many other places were touched, then by total reads. All eight findings read the same one place. previewAssignmentContentUpgrade reads two assignments (the assigned copy and the target release). The other seven read one, so places 2 to 5 below are a tie, broken alphabetically. The three left out of the five, tied with places 2 to 5: previewRecoveryContentUpgrade, previewTeacherQuestionRepair and previewTestCycleSecureItems.

<!-- generated:touched-before-refusing:start -->
178 driven callables; 745 refused calls, 572 of them refused for who the caller is (signed out, or the wrong role), 173 by relationship.
Of the 572 refused for who the caller is: 570 touched nothing; 2 read only the caller's own record to decide; 0 read or wrote something else first. Writes before a refusal, anywhere: 0.

### The five worst (refused for who the caller is, touching something else first)

None.

### Reads or writes something else first (0 refused calls): the findings

| callable | module | refused to | kind | reads/writes/Auth | what it touched that is not the caller's own |
|---|---|---|---|---|---|

### Reads only its own caller's record to decide (2 refused calls)

- get liveChallengeInvites/{caller}: 2 — ensureLiveChallengeFinalStandings (district B's student), ensureLiveChallengeFinalStandings (district A's student)

### Refused by relationship (out of the proposal's scope): what was read to decide (163 refused calls)

| callable | refused to | reads/writes/Auth | touched |
|---|---|---|---|
| adjustTestCycleGrade | district B's teacher | 6/0/0 | get assignments/{id}, get classes/{id}, get grades/{id}, get testCycleRecords/{id} |
| advanceLiveChallenge | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| advanceSectionRecovery | district B's student | 9/0/0 | get assignments/{id}, get classes/{id}, get grades/{caller}, get settings/classSchedule, get studentAssignmentOverrides/{id}, query grades/{caller}/evidenceEvents where source.assignmentId EQUAL {value}, query grades/{caller}/misconceptionEvidence where source.assignmentId EQUAL {value} |
| allowLatePassAfterSolutions | district B's teacher | 4/0/0 | get classes/{id}, get grades/{id}, get grades/{id}/latePassSolutionUnlocks/{id}, get grades/{id}/reviewMyWorkOpens/{id} |
| applyStudentAttendanceExtension | district B's teacher | 5/0/0 | get assignments/{id}, get classes/{id}, get grades/{id}, get platformFlags/assignmentOverrideStorage, get studentAssignmentOverrides/{id} |
| applyWorkspaceDraftRecovery | district B's teacher | 1/0/0 | get classes/{id} |
| assignTestCycleSessions | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| attachTestCycleContract | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| awardClassPoints | district B's teacher | 4/0/0 | get classPointAccounts/{id}, get classPointIdempotencyKeys/{id}, get classes/{id}, get grades/{id} |
| awardRewardGrant | district B's teacher | 3/0/0 | get classes/{id}, get grades/{id}, get rewardGrants/{id} |
| cancelLiveChallenge | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| closeLiveChallengeRound | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| commitAssignmentContentUpgrade | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| commitRecoveryContentUpgrade | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| commitTeacherQuestionRepair | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| configureLiveChallengeExperience | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| configureLiveChallengeExperience | the administrator (district B) | 1/0/0 | get liveChallengeRooms/{id} |
| confirmGradeTransferUploaded | district B's teacher | 2/0/0 | get classes/{id}, get gradeTransferSnapshots/{id} |
| createLiveChallenge | district B's teacher | 1/0/0 | get classes/{id} |
| createLiveChallenge | the administrator (district B) | 3/0/0 | get classes/{id}, get liveChallengeTeacherActive/{caller}, query grades where assignedTeacherEmail EQUAL {caller} |
| createSecureExamSession | district B's teacher | 2/0/0 | get classes/{id}, get grades/{id} |
| discardChallengeDryRun | district B's teacher | 1/0/0 | get liveChallengeDryRuns/{id} |
| ensureLiveChallengeFinalStandings | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| familyMessageOutbox | district B's teacher | 1/0/0 | get familyMessages/{id} |
| familyMessageOutbox | the administrator (district B) | 1/0/0 | get familyMessages/{id} |
| familyOutreach | district B's teacher | 1/0/0 | get classes/{id} |
| familyOutreach | the administrator (district B) | 1/0/0 | get classes/{id} |
| finalizeSecureExam | district B's student | 1/0/0 | get examSessions/{id} |
| finishLiveChallenge | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| getAssignmentEvidenceSummary | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| getClassTeamsOutlook | district B's teacher | 1/0/0 | get classes/{id} |
| getGraphFeatureRushRound | district B's student | 4/0/0 | get liveChallengeInvites/{caller}, get liveChallengePrivate/{id}, get liveChallengePrivate/{id}/players/{caller}, get liveChallengeRooms/{id} |
| getLatePassClassSummary | district B's teacher | 2/0/0 | get classes/{id}, get settings/gradingPeriods |
| getLineGraphRound | district B's student | 4/0/0 | get liveChallengeInvites/{caller}, get liveChallengePrivate/{id}, get liveChallengePrivate/{id}/players/{caller}, get liveChallengeRooms/{id} |
| getLiveChallengeExperience | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| getLiveChallengeExperience | the administrator (district B) | 1/0/0 | get liveChallengeRooms/{id} |
| getLiveChallengeHostRoster | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| getLiveChallengeMatchRecap | district B's student | 1/0/0 | get liveChallengeMatchResults/{id} |
| getMyPathSessionRecap | district B's student | 1/0/0 | get pathSessions/{id} |
| getStudentPersistenceRecoveryReport | district B's teacher | 1/0/0 | get classes/{id} |
| getStudentRewards | district B's teacher | 2/0/0 | get classes/{id}, get grades/{id} |
| getStudentSecureExamReview | district B's student | 1/0/0 | get examSessions/{id} |
| getStudentTeamsGrades | district B's teacher | 1/0/0 | get classes/{id} |
| getStudentTestCycle | district B's student | 3/0/0 | get assignments/{id}, get grades/{caller}, get testCycleRecords/{id} |
| getTeacherTestCyclePlans | district B's teacher | 6/0/0 | get assignments/{id}, get classes/{id}, get grades/{id}, get testCycleRecords/{id} |
| getTeacherWeeklyPathCompletions | district B's teacher | 1/0/0 | get classes/{id} |
| getTeamsSyncMirror | district B's teacher | 1/0/0 | get classes/{id} |
| getTeamsSyncState | district B's teacher | 1/0/0 | get classes/{id} |
| getTestCycleOperation | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| getWeeklyPathClassroomSync | district B's teacher | 1/0/0 | get classes/{id} |
| gradeTestCyclePreviewItem | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| gradeTestCyclePreviewItem | the administrator (district B) | 2/0/0 | get assignments/{id} |
| inspectStudentResponse | district B's teacher | 3/0/0 | get assignments/{id}, get classes/{id}, get grades/{id} |
| issueClassJoinCode | district B's teacher | 1/0/0 | get classes/{id} |
| issueNextQuestion | district B's student | 1/0/0 | get pathSessions/{id} |
| issueSecureExamQuestion | district B's student | 1/0/0 | get examSessions/{id} |
| issueTestCycleCorrectionQuestion | district B's student | 3/0/0 | get assignments/{id}, get testCycleCorrectionPlans/{id}, get testCycleRecords/{id} |
| joinLiveChallenge | district B's student | 4/0/0 | get grades/{caller}, get liveChallengeInvites/{caller}, get liveChallengePrivate/{id}/players/{caller}, get liveChallengeRooms/{id} |
| linkClassroomRosterBatch | district B's teacher | 1/0/0 | get classroomCourseMappings/{id} |
| linkClassroomRosterBatch | the administrator (district B) | 1/0/0 | get classroomCourseMappings/{id} |
| linkStudentToClassroom | district B's teacher | 2/0/0 | get classroomCourseMappings/{id} |
| linkStudentToClassroom | the administrator (district B) | 2/0/0 | get classroomCourseMappings/{id} |
| listDisciplineIncidents | district B's teacher | 1/0/0 | get classes/{id} |
| listGradeTransferState | district B's teacher | 1/0/0 | get classes/{id} |
| listTeacherTestCycleRecords | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| loadMyReviewWork | district B's student | 3/0/0 | get assignments/{id}, get grades/{caller}, get studentAssignmentOverrides/{id} |
| loadStudentCaseEvidence | district B's teacher | 2/0/0 | get classes/{id}, get grades/{id} |
| loadStudentConductEvidence | district B's teacher | 2/0/0 | get classes/{id}, get grades/{id} |
| makeStudentSetupCodes | district B's teacher | 2/0/0 | get classes/{id}, get platformFlags/studentSetupCodes |
| manageAssignmentLifecycle | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| overrideStudentAssignmentGrade | district B's teacher | 3/0/0 | get assignments/{id}, get classes/{id}, get grades/{id} |
| overrideStudentResponseGrade | district B's teacher | 4/0/0 | get assignments/{id}, get classes/{id}, get grades/{id}, get grades/{id}/responseInspectionEvidence/{id} |
| persistGradeTransferSnapshot | district B's teacher | 1/0/0 | get classes/{id} |
| postTeamsReportCards | district B's teacher | 1/0/0 | get classes/{id} |
| preflightTestCycleAssignment | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| prepareTeamsNotices | district B's teacher | 1/0/0 | get classes/{id} |
| prepareTeamsNotices | the administrator (district B) | 1/0/0 | get classes/{id} |
| previewAssignmentContentUpgrade | district B's teacher | 3/0/0 | get assignments/{id}, get classes/{id} |
| previewRecoveryContentUpgrade | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| previewTeacherQuestionRepair | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| previewTestCycleSecureItems | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| proctorExamAction | district B's teacher | 3/0/0 | get classes/{id}, get examSessions/{id}, get grades/{id} |
| publishAssignmentToClassroom | district B's teacher | 2/0/0 | get assignments/{id}, get classroomCourseMappings/{id} |
| publishAssignmentToClassroom | the administrator (district B) | 2/0/0 | get assignments/{id}, get classroomCourseMappings/{id} |
| publishLiveChallengeStandings | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| publishTeamsSyncTargets | district B's teacher | 1/0/0 | get classes/{id} |
| queueFamilyMessages | district B's teacher | 1/0/0 | get classes/{id} |
| queueFamilyMessages | the administrator (district B) | 1/0/0 | get classes/{id} |
| queueTeamsNotices | district B's teacher | 1/0/0 | get classes/{id} |
| queueTeamsNotices | the administrator (district B) | 1/0/0 | get classes/{id} |
| reconcileClassroomSectionGrades | district B's teacher | 2/0/0 | get assignments/{id}, query classroomLinks where assignmentId EQUAL {value} |
| reconcileClassroomSectionGrades | the administrator (district B) | 2/0/0 | get assignments/{id}, query classroomLinks where assignmentId EQUAL {value} |
| recordClosedPractice | district B's student | 2/0/0 | get assignments/{id}, get grades/{caller} |
| recordDisciplineIncident | district B's teacher | 1/0/0 | get classes/{id} |
| recordSecureExamIntegrityEvent | district B's student | 2/0/0 | get examIntegrityEvents/{id}, get examSessions/{id} |
| redeemPracticePass | district B's student | 11/0/0 | get assignments/{id}, get classPointAccounts/{id}, get classPointRewardRedemptions/{id}, get classes/{id}, get grades/{caller}, get latePassUses/{id}, get settings/gradingPeriods, get studentAssignmentOverrides/{id}, get teamsSyncClasses/{id}, query classPointRewardRedemptions where studentId EQUAL {caller} and classId EQUAL {value} |
| releaseTestCycleAnswers | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| releaseTestCycleResults | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| repairCollapsedQuestions | district B's teacher | 3/0/0 | get assignments/{id}, get classes/{id} |
| reportLiveChallengeProgress | district B's student | 4/0/0 | get liveChallengeInvites/{caller}, get liveChallengePrivate/{id}, get liveChallengePrivate/{id}/players/{caller}, get liveChallengeRooms/{id} |
| resetStudentPasscode | district B's teacher | 2/0/0 | get classes/{id}, get grades/{id} |
| resolveClassRewardRequest | district B's teacher | 5/0/0 | get classRewardRequests/{id}, get classes/{id}, get grades/{id} |
| resolveDisciplineFormState | district B's teacher | 2/0/0 | get classes/{id}, get disciplineIncidents/{id} |
| resolveFamilyMessage | district B's teacher | 1/0/0 | get familyMessages/{id} |
| resolveFamilyMessage | the administrator (district B) | 1/0/0 | get familyMessages/{id} |
| resolveHeldSectionRecovery | district B's teacher | 7/0/0 | get assignments/{id}, get classes/{id}, get grades/{id}, get settings/classSchedule, get studentAssignmentOverrides/{id} |
| resolveStudentPersistenceHold | district B's teacher | 1/0/0 | get classes/{id} |
| resolveTeamsNotice | district B's teacher | 1/0/0 | get teamsNoticeJobs/{id} |
| resolveTeamsNotice | the administrator (district B) | 1/0/0 | get teamsNoticeJobs/{id} |
| retryClassroomGradeSync | district B's teacher | 3/0/0 | get assignments/{id}, get classes/{id}, get classroomLinks/{id} |
| reverseClassPointAward | district B's teacher | 5/0/0 | get classPointAccounts/{id}, get classPointTransactions/{id}, get classes/{id}, get grades/{id} |
| reviewLateAnswers | district B's teacher | 1/0/0 | get classes/{id} |
| reviewRetroactiveAccommodation | district B's teacher | 3/0/0 | get assignments/{id}, get classes/{id}, get grades/{id} |
| revokeRewardGrant | district B's teacher | 3/0/0 | get classes/{id}, get grades/{id}, get rewardGrants/{id} |
| runTestCycleBulkAction | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| runWeeklyPathClassroomSyncNow | district B's teacher | 1/0/0 | get classes/{id} |
| saveClassRewardCatalog | district B's teacher | 2/0/0 | get classRewardCatalogs/{id}, get classes/{id} |
| saveClassroomCourseMapping | district B's teacher | 1/0/0 | get classes/{id} |
| saveSecureExamDraft | district B's student | 1/0/0 | get examSessions/{id} |
| setDisciplineIncidentDetail | district B's teacher | 2/0/0 | get classes/{id}, get disciplineIncidents/{id} |
| setLatePassClassPolicy | district B's teacher | 2/0/0 | get classes/{id}, get latePassClassPolicies/{id} |
| setStudentAssignmentControls | district B's teacher | 5/0/0 | get assignments/{id}, get classes/{id}, get grades/{id}, get platformFlags/assignmentOverrideStorage, get studentAssignmentOverrides/{id} |
| setStudentName | district B's teacher | 2/0/0 | get classes/{id}, get grades/{id} |
| setStudentPathIntervention | district B's teacher | 1/0/0 | get grades/{id} |
| setStudentSisId | district B's teacher | 2/0/0 | get classes/{id}, get grades/{id} |
| setTeamsLongGameNotices | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncCategory | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncMakeup | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncMakeupRule | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncMatches | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncPracticePass | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncRemoval | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncRoute | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncSections | district B's teacher | 1/0/0 | get classes/{id} |
| setTeamsSyncSelection | district B's teacher | 1/0/0 | get classes/{id} |
| setTestCycleReducedItems | district B's teacher | 6/0/0 | get assignments/{id}, get classes/{id}, get grades/{id}, get testCycleRecords/{id} |
| setWeeklyPathClassroomSync | district B's teacher | 1/0/0 | get classes/{id} |
| startLiveChallenge | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| startSecureExamSession | district B's student | 1/0/0 | get examSessions/{id} |
| submitDisciplineFormsNow | district B's teacher | 1/0/0 | get classes/{id} |
| submitGraphFeatureRushAttempts | district B's student | 4/0/0 | get liveChallengeInvites/{caller}, get liveChallengePrivate/{id}, get liveChallengePrivate/{id}/players/{caller}, get liveChallengeRooms/{id} |
| submitLineGraphAttempts | district B's student | 4/0/0 | get liveChallengeInvites/{caller}, get liveChallengePrivate/{id}, get liveChallengePrivate/{id}/players/{caller}, get liveChallengeRooms/{id} |
| submitModelingLab | district B's student | 5/0/0 | get assignments/{id}, get grades/{caller}, get modelingLabDefinitions/{id}, get modelingLabSubmissions/{id}, get studentAssignmentOverrides/{id} |
| submitPathResponse | district B's student | 11/0/0 | get classes/{id}, get grades/{caller}, get pathCoverage/{id}, get pathSessions/{id}, get pathSubmissions/{id}, get studentMasteryProfiles/{caller}, get studentRetentionSchedules/{caller} |
| submitSecureExamResponse | district B's student | 2/0/0 | get examSessions/{id}, get examSubmissions/{id} |
| submitTestCycleCorrectionResponse | district B's student | 2/0/0 | get assignments/{id}, get testCycleCorrectionPlans/{id} |
| swapChallengeDryRunRound | district B's teacher | 1/0/0 | get liveChallengeDryRuns/{id} |
| sweepStudentResponseCheckpoints | district B's teacher | 1/0/0 | get classes/{id} |
| teacherTestCycleAction | district B's teacher | 6/0/0 | get assignments/{id}, get classes/{id}, get grades/{id}, get testCycleRecords/{id} |
| teachingSettings | district B's teacher | 1/0/0 | get classes/{id} |
| teachingSettings | the administrator (district B) | 1/0/0 | get classes/{id} |
| teamsNoticeOutbox | district B's teacher | 1/0/0 | get teamsNoticeJobs/{id} |
| teamsNoticeOutbox | the administrator (district B) | 1/0/0 | get teamsNoticeJobs/{id} |
| teamsSyncStep | district B's teacher | 1/0/0 | get classes/{id} |
| undoLatePassUse | district B's teacher | 3/0/0 | get classes/{id}, get grades/{id}, get latePassUses/{id} |
| undoPracticePassRedemption | district B's teacher | 3/0/0 | get classPointRewardRedemptions/{id}, get classes/{id}, get grades/{id} |
| unlinkStudentAccount | district B's teacher | 2/0/0 | get classes/{id}, get grades/{id} |
| updateLiveChallengePacing | district B's teacher | 1/0/0 | get liveChallengeRooms/{id} |
| updateTestCycleAudience | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| updateTestCycleAvailability | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| updateTestCyclePolicy | district B's teacher | 2/0/0 | get assignments/{id}, get classes/{id} |
| useLatePass | district B's student | 18/0/0 | get assignments/{id}, get classPointRewardRedemptions/{id}, get classes/{id}, get grades/{caller}, get grades/{caller}/reviewMyWorkOpens/{id}, get latePassClassPolicies/{id}, get latePassUses/{id}, get platformFlags/assignmentOverrideStorage, get settings/gradingPeriods, get studentAssignmentOverrides/{id}, get teamsSyncClasses/{id}, query latePassUses where studentId EQUAL {caller} and classId EQUAL {value}, query rewardGrants where studentId EQUAL {caller} and classId EQUAL {value} and rewardCode EQUAL {value} and status EQUAL {value}, query studentSupportEvents where classId EQUAL {value} and kind EQUAL {value} |
| voidDisciplineIncident | district B's teacher | 2/0/0 | get classes/{id}, get disciplineIncidents/{id} |

### The table by module

Each cell: reads/writes/Auth calls before the refusal; blank where the caller was accepted. `*` marks a refusal for who the caller is (signed out or the wrong role).

#### accountsFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| assignStudentToTeacher | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| combineStudentAccounts | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| createStudentAccount | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| issueClassJoinCode | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| listClasses | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| listClassJoinCodes | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| listSignInAccess | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| makeStudentSetupCodes | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| permanentlyDeleteStudent | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| resetStudentPasscode | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| saveClass | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| setAssignmentRepairerAccess | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| setClassStatus | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| setStudentAccountStatus | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| setStudentAssignmentControls | teacher | 0/0/0* | 5/0/0 | 0/0/0* |  |  | 0/0/0* |
| setStudentClass | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| setStudentName | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| setStudentSisId | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeacherAccess | administrator | 0/0/0* | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |
| studentSignIn | teacher or student |  |  |  |  |  |  |
| unlinkStudentAccount | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |

#### authoringFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| commitAssignmentContentUpgrade | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| commitRecoveryContentUpgrade | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| commitTeacherQuestionRepair | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| getAssignmentEvidenceSummary | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| manageAssignmentLifecycle | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| previewAssignmentContentUpgrade | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| previewRecoveryContentUpgrade | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| previewTeacherQuestionRepair | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| repairCollapsedQuestions | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |

#### classroomFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| ensureClassroomTopics | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| forceRepublishAssignmentToClassrooms | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| getAssignmentByLaunchId | teacher or student |  |  |  |  |  |  |
| inspectClassroomPublication | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| linkClassroomRosterBatch | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| linkStudentToClassroom | teacher | 0/0/0* | 2/0/0 | 0/0/0* | 2/0/0 |  | 0/0/0* |
| publishAssignmentToClassroom | teacher | 0/0/0* | 2/0/0 | 0/0/0* | 2/0/0 |  | 0/0/0* |
| publishAssignmentToClassrooms | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| publishClassroomMaterial | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| removeAssignmentClassroomPackage | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| repairClassroomAssignmentPublications | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| retryClassroomGradeSync | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| saveClassroomCourseMapping | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| updateAssignmentClassroomPublications | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |

#### classroomSectionEntry.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| reconcileClassroomSectionGrades | teacher | 0/0/0* | 2/0/0 | 0/0/0* | 2/0/0 |  | 0/0/0* |

#### disciplineFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| familyMessageOutbox | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| listDisciplineIncidents | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| loadStudentConductEvidence | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| queueFamilyMessages | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| recordDisciplineIncident | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| recordPrincipalReportSent | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| resolveDisciplineFormState | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| resolveFamilyMessage | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| setDisciplineIncidentDetail | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| submitDisciplineFormsNow | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| voidDisciplineIncident | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |

#### entry.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| configureLiveChallengeExperience | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| getLiveChallengeExperience | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |

#### gradingFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| advanceSectionRecovery | student | 0/0/0* | 0/0/0* | 9/0/0 | 0/0/0* | 0/0/0* |  |
| applyStudentAttendanceExtension | teacher | 0/0/0* | 5/0/0 | 0/0/0* |  |  | 0/0/0* |
| applyWorkspaceDraftRecovery | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| confirmGradeTransferUploaded | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| familyOutreach | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| getClassTeamsOutlook | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| getStudentPersistenceRecoveryReport | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| getStudentTeamsGrades | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| getTeamsSyncMirror | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| getTeamsSyncState | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| ingestStudentSubmissions | student | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |  |
| inspectStudentResponse | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| getClassNotesProgress | no one reached | 0/0/0* | 0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| listClassTechniqueStages | no one reached | 0/0/0* | 0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| listGradeTransferState | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| loadMyReviewWork | student | 0/0/0* | 0/0/0* | 3/0/0 | 0/0/0* | 0/0/0* |  |
| loadStudentCaseEvidence | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| overrideStudentAssignmentGrade | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| overrideStudentResponseGrade | teacher | 0/0/0* | 4/0/0 | 0/0/0* |  |  | 0/0/0* |
| persistGradeTransferSnapshot | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| postTeamsReportCards | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| publishTeamsSyncTargets | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| reconcileAssignmentActivityProjection | student | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |  |
| recordClosedPractice | student | 0/0/0* | 0/0/0* | 2/0/0 | 0/0/0* | 0/0/0* |  |
| resolveHeldSectionRecovery | teacher | 0/0/0* | 7/0/0 | 0/0/0* |  |  | 0/0/0* |
| resolveStudentPersistenceHold | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| reviewLateAnswers | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| reviewRetroactiveAccommodation | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsLongGameNotices | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncCategory | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncMakeup | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncMakeupRule | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncMatches | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncPracticePass | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncRemoval | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncRoute | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncSections | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setTeamsSyncSelection | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| sweepStudentResponseCheckpoints | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| teamsSyncStep | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |

#### liveChallengeFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| advanceLiveChallenge | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| calibrateLiveChallengeClock | teacher or student | 0/0/0* |  |  |  |  |  |
| cancelLiveChallenge | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| closeLiveChallengeRound | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| createLiveChallenge | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 3/0/0 |  | 0/0/0* |
| discardChallengeDryRun | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| ensureLiveChallengeFinalStandings | teacher | 0/0/0* | 1/0/0 | 1/0/0* |  |  | 1/0/0* |
| finishLiveChallenge | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| getGraphFeatureRushRound | student | 0/0/0* | 0/0/0* | 4/0/0 | 0/0/0* | 0/0/0* |  |
| getLineGraphRound | student | 0/0/0* | 0/0/0* | 4/0/0 | 0/0/0* | 0/0/0* |  |
| getLiveChallengeHostRoster | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| getLiveChallengeMatchRecap | student | 0/0/0* | 0/0/0* | 1/0/0 | 0/0/0* | 0/0/0* |  |
| joinLiveChallenge | student | 0/0/0* | 0/0/0* | 4/0/0 | 0/0/0* | 0/0/0* |  |
| publishLiveChallengeStandings | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| reportLiveChallengeProgress | student | 0/0/0* | 0/0/0* | 4/0/0 | 0/0/0* | 0/0/0* |  |
| startLiveChallenge | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| submitGraphFeatureRushAttempts | student | 0/0/0* | 0/0/0* | 4/0/0 | 0/0/0* | 0/0/0* |  |
| submitLineGraphAttempts | student | 0/0/0* | 0/0/0* | 4/0/0 | 0/0/0* | 0/0/0* |  |
| swapChallengeDryRunRound | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| updateLiveChallengePacing | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |

#### mathPathFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| getMyPathSessionRecap | student | 0/0/0* | 0/0/0* | 1/0/0 | 0/0/0* | 0/0/0* |  |
| getTeacherWeeklyPathCompletions | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| getWeeklyPathClassroomSync | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| issueNextQuestion | student | 0/0/0* | 0/0/0* | 1/0/0 | 0/0/0* | 0/0/0* |  |
| runWeeklyPathClassroomSyncNow | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setStudentPathIntervention | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| setWeeklyPathClassroomSync | teacher | 0/0/0* | 1/0/0 | 0/0/0* |  |  | 0/0/0* |
| submitModelingLab | student | 0/0/0* | 0/0/0* | 5/0/0 | 0/0/0* | 0/0/0* |  |
| submitPathResponse | student | 0/0/0* | 0/0/0* | 11/0/0 | 0/0/0* | 0/0/0* |  |

#### parentNoticeFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| listTeamsNotices | teacher | 0/0/0* |  | 0/0/0* |  |  | 0/0/0* |
| prepareTeamsNotices | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| queueTeamsNotices | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| resolveTeamsNotice | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |
| teamsNoticeOutbox | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |

#### rewardsFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| allowLatePassAfterSolutions | teacher | 0/0/0* | 4/0/0 | 0/0/0* |  |  | 0/0/0* |
| awardClassPoints | teacher | 0/0/0* | 4/0/0 | 0/0/0* |  |  | 0/0/0* |
| awardRewardGrant | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| checkLatePassUse | student | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |  |
| checkPracticePassUse | student | 0/0/0* | 0/0/0* |  | 0/0/0* | 0/0/0* |  |
| getLatePassClassSummary | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| getStudentRewards | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| redeemPracticePass | student | 0/0/0* | 0/0/0* | 11/0/0 | 0/0/0* | 0/0/0* |  |
| resolveClassRewardRequest | teacher | 0/0/0* | 5/0/0 | 0/0/0* |  |  | 0/0/0* |
| reverseClassPointAward | teacher | 0/0/0* | 5/0/0 | 0/0/0* |  |  | 0/0/0* |
| revokeRewardGrant | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| saveClassRewardCatalog | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| setLatePassClassPolicy | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| undoLatePassUse | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| undoPracticePassRedemption | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| useLatePass | student | 0/0/0* | 0/0/0* | 18/0/0 | 0/0/0* | 0/0/0* |  |

#### teachingSettingsFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| teachingSettings | teacher | 0/0/0* | 1/0/0 | 0/0/0* | 1/0/0 |  | 0/0/0* |

#### testCycleFunctions.js

| callable | for | signed out | district B's teacher | district B's student | the administrator (district B) | district A's teacher | district A's student |
|---|---|---|---|---|---|---|---|
| adjustTestCycleGrade | teacher | 0/0/0* | 6/0/0 | 0/0/0* |  |  | 0/0/0* |
| assignTestCycleSessions | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| attachTestCycleContract | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| createSecureExamSession | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| finalizeSecureExam | student | 0/0/0* | 0/0/0* | 1/0/0 | 0/0/0* | 0/0/0* |  |
| getStudentSecureExamReview | student | 0/0/0* | 0/0/0* | 1/0/0 | 0/0/0* | 0/0/0* |  |
| getStudentTestCycle | student | 0/0/0* | 0/0/0* | 3/0/0 | 0/0/0* | 0/0/0* |  |
| getTeacherTestCyclePlans | teacher | 0/0/0* | 6/0/0 | 0/0/0* |  |  | 0/0/0* |
| getTestCycleOperation | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| gradeTestCyclePreviewItem | teacher | 0/0/0* | 2/0/0 | 0/0/0* | 2/0/0 |  | 0/0/0* |
| issueSecureExamQuestion | student | 0/0/0* | 0/0/0* | 1/0/0 | 0/0/0* | 0/0/0* |  |
| issueTestCycleCorrectionQuestion | student | 0/0/0* | 0/0/0* | 3/0/0 | 0/0/0* | 0/0/0* |  |
| listTeacherTestCycleRecords | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| preflightTestCycleAssignment | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| previewTestCycleSecureItems | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| proctorExamAction | teacher | 0/0/0* | 3/0/0 | 0/0/0* |  |  | 0/0/0* |
| recordSecureExamIntegrityEvent | student | 0/0/0* | 0/0/0* | 2/0/0 | 0/0/0* | 0/0/0* |  |
| releaseTestCycleAnswers | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| releaseTestCycleResults | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| runTestCycleBulkAction | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| saveSecureExamDraft | student | 0/0/0* | 0/0/0* | 1/0/0 | 0/0/0* | 0/0/0* |  |
| setTestCycleReducedItems | teacher | 0/0/0* | 6/0/0 | 0/0/0* |  |  | 0/0/0* |
| startSecureExamSession | student | 0/0/0* | 0/0/0* | 1/0/0 | 0/0/0* | 0/0/0* |  |
| submitSecureExamResponse | student | 0/0/0* | 0/0/0* | 2/0/0 | 0/0/0* | 0/0/0* |  |
| submitTestCycleCorrectionResponse | student | 0/0/0* | 0/0/0* | 2/0/0 | 0/0/0* | 0/0/0* |  |
| teacherTestCycleAction | teacher | 0/0/0* | 6/0/0 | 0/0/0* |  |  | 0/0/0* |
| updateTestCycleAudience | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| updateTestCycleAvailability | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
| updateTestCyclePolicy | teacher | 0/0/0* | 2/0/0 | 0/0/0* |  |  | 0/0/0* |
<!-- generated:touched-before-refusing:end -->
