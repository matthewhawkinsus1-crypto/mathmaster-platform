# The rules promotion on main of 26 December: every collection, and what the switch does

**Date:** 2026-12-26. **For:** the lead, then the owner. **By:** the rules promotion lane. **Status: the promotion of 21 December (`docs/plans/2026-12-19-rules-promotion.md`) with `main` `7205e19b4` merged in. Not merged, not deployed, nothing run against production.** The numbers here replace that page's sections 2 and 3; its order of the day and its undo stand.

"The switch" is `platformFlags/districtTenancy`, field `enforced`. It ships off.

## 1. What main had gained, and that all of it is in the promoted file

`firestore.rules` holds main's 271 `allow` statements, the same paths and operations in the same order, and one more. With the district checks set aside each condition is main's, except these, on purpose:

- A teacher's create of a roster row also asks about its class, only while the switch is on (audited in December).
- A district's own copy of the seven settings is read and saved by its own people. Main refuses it to everybody; here one statement became a read and a save ([the shared settings](2026-12-26-shared-settings-by-district.md)).
- A student's create of a support record is asked only a student's questions, and the functions that check its fields are written anew to do less work (section 6). What they accept and refuse is main's: audit four sent 21,000 random requests to both files, and nothing main accepts is refused.

It also gained, from main:

- `heldEvidenceEvents`, `secureTestQuestions` and the four teaching-settings paths.
- An assignment is changed only by a teacher of one of its classes, with the district check beside it.
- `linkedEmail` on a roster row and `questionRepairs` on a lesson are the server's to write.
- A student's current teacher reads their scratchpads, evidence events, waiting evidence events, mastery profile, mastery history and retention schedule. **Main's rules had this read and main's draft did not**, so promoting the draft's text as it stood would have refused teachers six reads they have today. The promoted file has all six, each with its district check.

## 2. With the switch off, nothing changes

The isolation matrix is 178 collection paths, 14,240 requests. With no switch document, and with `enforced: false`, the promoted file gives main's own checked-in table: **0 differences** in either run when the promotion was made (26 December). One thing has been opened since, with the switch off as well as on: a district's own copy of the seven settings, which no screen reads yet. The table was edited for it, 17 cells, all of district A's own people; no other cell moved.

The matrix's records name their teacher, so it cannot see a read that opens by the roster row alone. `tests/rules/currentTeacherReadsByDistrict.test.mjs` holds those with the switch absent, off and on.

## 3. With the switch on, collection by collection

495 of the 14,240 decisions change (39 of them on the shared settings documents, a later patch). In every case the matrix holds, no one signed in to district B opens, creates, changes or deletes a record of district A in any of a district's collections, and no different person of district B lists one. A new path history is refused unless its student's roster row is in the caller's district, and a district that is null, blank or not text matches nothing (`tests/rules/districtAuditFour.test.mjs`, from audit four's reading of 27 December). The counts below are requests that today's rules allow a sign-in carrying district B (the same person, or a different one).

**District A's own people keep every decision but 20:** three creates of a roster row in the browser are refused (an administrator, a district administrator and the root administrator, for a class they do not teach or a row naming another teacher; the app creates rows through the server), and 17 lists by a district administrator open, because they ask by district.

### 33 collections checked on every read, list and write

| Collection | Requests from district B allowed today | With the switch on |
| --- | ---: | --- |
| `assignmentKeys` | 14 | Refused, all |
| `assignmentOverrideArchives` | 2 | Refused, all |
| `assignments` | 21 | Refused, all |
| `classRewardCatalogs` | 4 | Refused, all |
| `classes` | 18 | Refused, all |
| `classes/classPointAnnouncements` | 6 | Refused, all |
| `grades/accommodationAdjustments` | 4 | Refused, all |
| `grades/assignmentOverrideEvents` | 9 | Refused, all |
| `grades/attemptSignals` | 7 | Refused, all |
| `grades/attendanceExtensionGrants` | 9 | Refused, all |
| `grades/engagementMinutes` | 6 | Refused, all |
| `grades/evidenceEvents` | 11 | Refused, all |
| `grades/heldEvidenceEvents` (new) | 9 | Refused, all |
| `grades/responseDetail` | 10 | Refused, all |
| `grades/scratchpads` | 18 | Refused, all |
| `grades/sisGradebookSnapshots` | 11 | Refused, all |
| `grades/supportEvidence` | 13 | Refused, all |
| `grades/supportProfileRevisions` | 11 | Refused, all |
| `grades/supportServiceLog` | 11 | Refused, all |
| `helpAcknowledgements` | 4 | Refused, all |
| `latePassClassPolicies` | 4 | Refused, all |
| `liveChallengeRooms/diagnostics` | 4 | Refused, all |
| `liveChallengeRooms/hostRounds` | 4 | Refused, all |
| `liveChallengeRooms/playerSummaries` | 5 | Refused, all |
| `liveChallengeRooms/players` | 5 | Refused, all |
| `liveChallengeRooms/rounds` | 6 | Refused, all |
| `liveChallengeRooms/solutions` | 6 | Refused, all |
| `liveChallengeRooms/standings` | 6 | Refused, all |
| `liveSpotlightFrames` | 6 | Refused, all |
| `modelingLabDefinitions` | 28 | Refused, all |
| `pathHistory` | 9 | Refused, all |
| `presence` | 4 | Refused, all |
| `teacherPreferences` | 1 | Refused, all |

### 33 collections whose lists go by their owner

Every get, create, change and delete is refused as above. A list tied to the caller's own address, sign-in or student id is not asked its district (the lead's ruling, 2026-12-13): it returns a person their own records, and a different person of district B gets none of district A's.

| Collection | Requests from district B allowed today | With the switch on |
| --- | ---: | --- |
| `askTeacherQuestions` | 14 | Refused; own lists hold none of A |
| `assignmentAuthoringDrafts` | 13 | Refused; own lists hold none of A |
| `assignmentQuestionReviews` | 13 | Refused; own lists hold none of A |
| `assignmentReviewScreenshots` | 13 | Refused; own lists hold none of A |
| `classPointAccounts` | 12 | Refused; own lists hold none of A |
| `classPointRewardRedemptions` | 7 | Refused; own lists hold none of A |
| `classPointTransactions` | 12 | Refused; own lists hold none of A |
| `classRewardRequests` | 12 | Refused; own lists hold none of A |
| `gradeTransferSnapshots` | 6 | Refused; own lists hold none of A |
| `grades` | 20 | Refused; own lists hold none of A |
| `latePassUses` | 12 | Refused; own lists hold none of A |
| `liveChallengeClassMemory` | 9 | Refused; own lists hold none of A |
| `liveChallengeInvites` | 1 | Refused; own lists hold none of A |
| `liveChallengeReports` | 9 | Refused; own lists hold none of A |
| `liveChallengeRooms` | 10 | Refused; own lists hold none of A |
| `liveChallengeTeacherActive` | 3 | Refused; own lists hold none of A |
| `liveSpotlightRequests` | 10 | Refused; own lists hold none of A |
| `parentContactLogs` | 10 | Refused; own lists hold none of A |
| `rewardGrants` | 12 | Refused; own lists hold none of A |
| `studentAssignmentOverrides` | 12 | Refused; own lists hold none of A |
| `studentCcmrPlans` | 10 | Refused; own lists hold none of A |
| `studentDevicePersistenceReports` | 5 | Refused; own lists hold none of A |
| `studentMasteryHistory` | 10 | Refused; own lists hold none of A |
| `studentMasteryProfiles` | 10 | Refused; own lists hold none of A |
| `studentPathInterventions` | 4 | Refused; own lists hold none of A |
| `studentPersistenceResolutions` | 5 | Refused; own lists hold none of A |
| `studentResponseCheckpoints` | 6 | Refused; own lists hold none of A |
| `studentRetentionSchedules` | 10 | Refused; own lists hold none of A |
| `studentSessionSummaries` | 9 | Refused; own lists hold none of A |
| `studentSubmissionReceipts` | 5 | Refused; own lists hold none of A |
| `studentSupportEvents` | 9 | Refused; own lists hold none of A |
| `studentWorkspaceDrafts` | 6 | Refused; own lists hold none of A |
| `walkthroughSessions` | 13 | Refused; own lists hold none of A |

### 101 collections no browser reads or writes, switch on or off

`accessMoves` (new), `activePathLocks`, `adminAuditLog`, `adminControl`, `aiLessonImports`, `aiUsageBudgets`, `aiUsageLedger`, `aiUsageMonths`, `assignmentAiAudit`, `assignmentAiUsage`, `assignmentCcmrHydrationAudit`, `assignmentDeletionLog`, `assignmentPlatformIssues`, `assignmentRepairAudits`, `assignmentRepairHistory`, `assignmentVersionEvents`, `authThrottle`, `classJoinCodes`, `classPointIdempotencyKeys`, `classTeachingSettings` (new), `classTeachingSettings/changes` (new), `classroomCourseMappings`, `classroomGradeCheckpointState`, `classroomGradeSyncs`, `classroomLinks`, `classroomMaterialLinks`, `classroomPushQueue`, `classroomPushQueueState`, `classroomReconcileRuns`, `classroomRosterLinks`, `classroomSectionGradeCheckpointState`, `disciplineIncidents`, `disciplineSettings`, `disciplineStatus`, `districts`, `districts/status`, `examIntegrityEvents`, `examQuestionBank`, `examSessions`, `examSessions/items`, `examSubmissions`, `familyMessages`, `familyOutreachSettings`, `grades/ccmrProgress`, `grades/gradeOverrideAudits`, `grades/latePassSolutionUnlocks`, `grades/misconceptionEvidence`, `grades/questionRepairCopies` (new), `grades/responseInspectionEvidence`, `grades/reviewMyWorkOpens`, `growthRewardState`, `liveChallengeAchievementJobs`, `liveChallengeDryRuns`, `liveChallengeExperience`, `liveChallengeMatchResults`, `liveChallengePrivate`, `liveChallengePrivate/players`, `liveChallengePrivate/rounds`, `masteryEvidenceApplications`, `modelingLabSubmissions`, `oauthStates`, `outsideIds`, `pathBankReleases`, `pathContentReleases`, `pathSessions`, `pathSubmissions`, `platformHealthReporters`, `schools`, `secureTestManifests`, `secureTestQuestions` (new), `studentAccountMerges`, `studentAccountMerges/parts`, `studentAliases`, `studentAnswerHistory`, `studentCredentials`, `studentDirectory`, `studentGoalCheckIns`, `studentGoalWords`, `studentGoals`, `studentPathInterventionAudit`, `teacherDirectory`, `teacherIntegrations`, `teacherTeachingSettings` (new), `teacherTeachingSettings/changes` (new), `teamsNoticeJobs`, `teamsNoticeSettings`, `teamsSyncClasses`, `teamsSyncClasses/gradebook`, `teamsSyncClasses/mirror`, `teamsSyncClasses/reportCard`, `teamsSyncLedger`, `teamsSyncTargets`, `testCycleAnswerReleases`, `testCycleClassSittings`, `testCycleCorrectionPlans`, `testCycleOperations`, `testCycleRecords`, `testCycleRetestPlans`, `weeklyPathClassroomConfig`, `weeklyPathClassroomSyncs`, `weeklyPathGoalSnapshots`.

`districts/settings` left this list on 27 December: a district's own copy of the seven settings is read and saved by its own people, switch on or off ([the shared settings](2026-12-26-shared-settings-by-district.md)).

Student goals, lesson imports and the AI usage records are among them: the server alone reads and writes them. `questionRepairs` is a field on a lesson, not a collection; no teacher's browser may add, change or drop it, switch on or off.

### 10 collections that are not one district's, unchanged by the switch

`pathCoverage`, `pathQuestionBank`, `pathReleaseJobs`, `pathReleaseJobs/chunks`, `pathReleaseState`, `pathReleaseState/documentIndex`, `platformFlags`, `platformHealthDaily`, `platformMigrations`, `settings`.

Nine are the platform's own and the same for every district. **`settings` is the exception to know about:** its documents are one set for the whole deployment today, and belong to one district. A later patch refuses them to every other district under the same switch: [the shared settings documents, one district's](2026-12-26-shared-settings-by-district.md). The rules refuse a district label on them.

## 4. What the switch does to a record with no label

Measured on every labelled collection the rules open (`tests/rules/districtUnlabelledRecords.test.mjs`):

- **Nobody opens it, changes it or deletes it from a browser**, the root administrator included. The server still can.
- **A list that asks by district leaves it out**, with no error: a lesson or a class with no label is missing from its teacher's screen.
- **A list tied to its owner still shows it** to its owner, who is refused when they open it.
- **A roster row with no label closes everything under it**, evidence and scratchpads included.
- **A browser cannot add the label.** Only the server's labelling does.
- **A browser's new record with no label is refused** in a collection whose records carry one. `BROWSER_CARRIES_DISTRICT` is off on main, so those saves are refused until it is on. A new record under a labelled roster row, class or live game goes by that parent's label.
- **A sign-in with no district label is refused every one of a district's records.** `issueDistrictClaim` is off on main.

Turning the switch off gives back every one of these at once. So the labelling (readiness lines 1, 3 and 6) comes before the switch.

## 5. The browser's lists that would be refused without R4

`QUERIES_ASK_BY_DISTRICT` is off on main. If the switch were turned on like that, seven of the browser's 45 lists of a district's collections are refused whole; the other 38 are allowed. With R4 on, all 45 are allowed.

| List | Where | Who | What they would meet |
| --- | --- | --- | --- |
| Every lesson | `src/App.jsx`, `fetchAssignments` | teacher | no lessons |
| Every lesson, held at sign-in | `src/App.jsx` | teacher | no lessons |
| Every lesson, live | `src/app/shell/useAssignmentListeners.js` | teacher | no lessons |
| Every class | `src/App.jsx`, `fetchClasses` | teacher | no classes |
| The whole roster | `src/App.jsx` | root administrator | no students |
| Students' controls of a class | `src/platform/teacher/teacherClassControls.js` | root administrator | no controls |
| A class's lessons | `src/platform/assignments/studentAssignmentScope.js` | student | no lessons |

`tests/rules/districtListQueries.test.mjs` holds all 45, finds any new one in `src/`, and `tests/rules/queriesAskByDistrict.test.mjs` runs these seven with R4 off and on.

## 6. Size and limits

| Limit | Allowed | Main | Promoted |
| --- | ---: | ---: | ---: |
| Rules file | 262,144 bytes | 163,090 | 181,152 |
| Records one request may look up | 10 | 7 | 8 (a change to a lesson of six classes) |
| Depth of function calls | 20 | 6 | 6 |
| Expressions evaluated for one request | 1,000 | about 980 | about 805 |

The heaviest request is a student's own reduced-work support record, not the change to a lesson of six classes this page named before (about 590 on main, 735 promoted). Audit four found it on 27 December: with the switch on it had passed the limit and was refused. The rule now reads each field once, checks the reduced-work and the language fields only when one is there, and asks a student's record only the student's questions; what it accepts and refuses is the same. On main it is accepted with about 20 to 40 expressions left.

| Heaviest request, switch on, every record filled in | Main | Promoted |
| --- | ---: | ---: |
| Support record: reduced work | 980 | 805 |
| Support record: translation, a profile from before versions | 920 | 785 |
| Support record: translation | 900 | 740 |
| A lesson of six classes changed | 590 | 735 |
| Support record: a provider's, every field | 545 | 730 |
| A service minutes entry | 525 | 680 |
| A new version of a support profile | 485 | 650 |

Every other collection's heaviest request is 600 or less. The figures come from adding known work to every rule in the emulator until the request is refused, and are good to about 20. `tests/rules/heaviestRequests.test.mjs` fails when any request of any collection passes 850; `tests/rules/helpers/measureRulesWork.mjs` prints them all. The service's own limit on the compiled file (250 KB) cannot be measured here: nothing was uploaded.
