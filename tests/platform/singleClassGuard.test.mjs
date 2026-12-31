// NEW CODE ASKS FOR A LIST: the single-class shape may only shrink
// (docs/plans/2026-12-10-memberships-as-records-design.md, "The smallest first
// step"; decided by the lead, 2026-12-10).
//
// Today a student's record names ONE class (`classId`), its period
// (`classPeriod`) and its teacher (`assignedTeacherEmail`), and a class names
// one teacher. A roster feed sends enrolments: a student in two classes, a
// class with a co-teacher. The decided way there keeps those fields as the
// student's PRIMARY class and adds lists beside them; readers then move to the
// lists one at a time. This test keeps new code from adding to what has to
// move. It changes no code. The tables below are where the platform stood on
// 2026-12-10.
//
// TWO RATCHETS, both read with comments left out (comments are not code):
//
//   1. The program files under src/ and functions/ that name
//      `assignedTeacherEmail` or `classPeriod`. A file not in PINNED_FILES may
//      not name either.
//   2. Queries of the student records (`grades`) filtered by `classId`,
//      `classPeriod` or `assignedTeacherEmail`, per file. A file's count may
//      only go down, and a file not in PINNED_QUERIES may have none.
//
// WHEN THIS FAILS on a file you touched, do not add it to a table. Ask
// functions/shared/rosterMembership.mjs instead: `classIdsOfStudent(student)`
// for the classes a student is in, `teachersOfClass(classRecord)` for who
// teaches a class. Both answer with a LIST (today of at most one), and the day
// a student can be in two classes they change and your code does not. If what
// you need is not there yet (the teachers of a student, whether a student is
// in a class, the primary class), add it there, answering from the single
// fields, as the design's step 1 says. A roster query asks the same module for
// the class ids and filters on those.
//
// WHEN YOU MOVE ONE OUT: delete the file's line (a file that no longer names
// either field), or lower its query count (delete the line at 0), and lower
// the total. A table that says more than the truth fails too, so it cannot
// drift above it.

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SINGLE_CLASS_SCANNED_ROOTS, countGradesQueriesByClass, gradesQueriesByClass, namesSingleClassField, singleClassFieldFiles,
} from './helpers/singleClassScan.mjs';

const ASK_INSTEAD = 'Ask functions/shared/rosterMembership.mjs (classIdsOfStudent, teachersOfClass), which answers with a list; '
  + 'see docs/plans/2026-12-10-memberships-as-records-design.md, "The smallest first step", and the top of this test.';

/** Files that name `assignedTeacherEmail` or `classPeriod` in their code. May only shrink. 171 on 2026-12-10. */
const PINNED_FILES = Object.freeze([
  'functions/accountsFunctions.js',
  'functions/authoringFunctions.js',
  'functions/classroomFunctions.js',
  'functions/classroomSectionEntry.js',
  'functions/classroomSectionForceEntry.js',
  'functions/disciplineFunctions.js',
  'functions/functionsCommon.js',
  'functions/gradingFunctions.js',
  'functions/lib/classTeamsOutlook.js',
  'functions/lib/disciplineFormBatch.js',
  'functions/lib/familyMessageOutbox.js',
  'functions/lib/familyOutreach.js',
  'functions/lib/retroactiveAccommodation.js',
  'functions/lib/studentSessionSummary.js',
  'functions/lib/teamsNoticeOutbox.js',
  'functions/lib/teamsSyncScheduledTargets.js',
  'functions/lib/weeklyPathServerPlan.js',
  'functions/liveChallengeFunctions.js',
  'functions/mathPathFunctions.js',
  'functions/shared/assignmentPrivacy.mjs',
  'functions/shared/attendanceDay.mjs',
  'functions/shared/attendanceExtensionAuthorization.mjs',
  'functions/shared/authorizationContext.mjs',
  'functions/shared/caseReviewEvidence.mjs',
  'functions/shared/ccmrPlan.mjs',
  'functions/shared/classModel.mjs',
  'functions/shared/classPoints.mjs',
  'functions/shared/classSchedule.mjs',
  'functions/shared/conductEvidence.mjs',
  'functions/shared/disciplineTracker.mjs',
  'functions/shared/districtProfile.mjs',
  'functions/shared/districtProfileData.mjs',
  'functions/shared/familyMessages.mjs',
  'functions/shared/familyOutreach.mjs',
  'functions/shared/integrityOverridePrivacy.mjs',
  'functions/shared/liveChallengeBulkInvite.mjs',
  'functions/shared/liveChallengeClassMemory.mjs',
  'functions/shared/liveChallengeClassPoints.mjs',
  'functions/shared/liveChallengeResults.mjs',
  'functions/shared/recoveryAttendance.mjs',
  'functions/shared/responseCheckpointFinalizer.mjs',
  'functions/shared/responseCheckpointSchema.mjs',
  'functions/shared/sectionDeadline.mjs',
  'functions/shared/sectionRecoveryEligibility.mjs',
  'functions/shared/sectionRecoveryService.mjs',
  'functions/shared/studentAccountMerge.mjs',
  'functions/shared/studentAssignmentOverrides.mjs',
  'functions/shared/studentDistrictId.mjs',
  'functions/shared/studentIdentity.mjs',
  'functions/shared/supportEvidenceModel.mjs',
  'functions/shared/teamsAttendance.mjs',
  'functions/shared/teamsNotices.mjs',
  'functions/shared/testCycleAvailability.mjs',
  'functions/testCycleFunctions.js',
  'src/App.jsx',
  'src/ClassesWorkspace.jsx',
  'src/ClassroomManagerV2.jsx',
  'src/SignInAccess.jsx',
  'src/TeacherHome.jsx',
  'src/TexasStandardsDashboard.jsx',
  'src/app/shell/useSchoolClock.js',
  'src/app/student/assignmentRuntimeHelpers.js',
  'src/app/student/assignmentWorkspaceView.jsx',
  'src/app/student/gradingControls.js',
  'src/app/student/questionNavigation.js',
  'src/app/student/studentNavigation.js',
  'src/app/student/studentOutbox.js',
  'src/app/student/studentShellViews.jsx',
  'src/app/student/studentWorksheetExport.js',
  'src/app/student/useDolCheckpointReceipts.js',
  'src/app/student/useTimedSectionReminders.js',
  'src/app/teacher/TeacherWorkspace.jsx',
  'src/app/teacher/controls/attendanceExtensionControls.js',
  'src/app/teacher/controls/classSettingsControls.js',
  'src/app/teacher/controls/dolClassControls.js',
  'src/app/teacher/controls/gradebookNavigation.js',
  'src/app/teacher/controls/pathPacingControls.js',
  'src/app/teacher/controls/warmupSectionControls.js',
  'src/app/teacher/feedbackReleaseHold.js',
  'src/app/teacher/gradebookTabView.jsx',
  'src/app/teacher/newViewScreens.jsx',
  'src/app/teacher/useTeacherActionCenterData.js',
  'src/app/teacher/useTeacherAnalytics.js',
  'src/app/teacher/useTeacherLearningPaths.js',
  'src/app/teacher/weeklyPathProgress.js',
  'src/app/teacher/workspaceAssignmentActions.js',
  'src/assignmentLifecycle.js',
  'src/assignmentSmartViews.js',
  'src/auth/AuthProvider.jsx',
  'src/auth/authService.js',
  'src/classroomRosterMatching.js',
  'src/components/admin/ClassesAdmin.jsx',
  'src/components/assessment/ProctorLiveMonitor.jsx',
  'src/components/assessment/TeacherSecureExamDashboard.jsx',
  'src/components/liveChallenge/LiveChallengeTeacher.jsx',
  'src/components/student/StudentDashboardView.jsx',
  'src/components/student/StudentIdentityBar.jsx',
  'src/components/student/rewards/StudentRewardsCenter.jsx',
  'src/components/teacher/AssignmentHub.jsx',
  'src/components/teacher/AttendanceHistoryPanel.jsx',
  'src/components/teacher/ClassContextBar.jsx',
  'src/components/teacher/ClassLessonControls.jsx',
  'src/components/teacher/DisciplineTracker.jsx',
  'src/components/teacher/GradebookAssignmentBar.jsx',
  'src/components/teacher/LiveClassMonitor.jsx',
  'src/components/teacher/PacingControls.jsx',
  'src/components/teacher/ParentContactCenter.jsx',
  'src/components/teacher/SimulatedStudentExperience.jsx',
  'src/components/teacher/StudentProfileDrawer.jsx',
  'src/components/teacher/StudentSupportDashboard.jsx',
  'src/components/teacher/StudentsRoster.jsx',
  'src/components/teacher/TeacherActionCenter.jsx',
  'src/components/teacher/TeacherAssignmentPdfDialog.jsx',
  'src/components/teacher/next/FamiliesFailureNotices.jsx',
  'src/components/teacher/next/NewTeacherHome.jsx',
  'src/components/teacher/next/PointsAndPasses.jsx',
  'src/components/teacher/next/TeacherTopBar.jsx',
  'src/components/teacher/next/ToReview.jsx',
  'src/livePresence.js',
  'src/masteryEngine.js',
  'src/platform/assessment/assessmentRecovery.js',
  'src/platform/assignments/assignmentAvailability.js',
  'src/platform/attendance/attendanceHistory.js',
  'src/platform/attendance/classMeetings.js',
  'src/platform/attendance/extensionReconciliation.js',
  'src/platform/attendance/returnCheckIn.js',
  'src/platform/attendance/teamsAttendanceMirror.js',
  'src/platform/caseReview/conductRecords.js',
  'src/platform/classroom/automaticClassroomPublishing.js',
  'src/platform/gradeTransfer/gradeTransferModel.js',
  'src/platform/gradeTransfer/gradeTransferProjection.js',
  'src/platform/liveChallenge/challengeReplayModel.js',
  'src/platform/path/pathStore.js',
  'src/platform/recovery/studentRecoveryDiscovery.js',
  'src/platform/recovery/studentRecoveryModel.js',
  'src/platform/recovery/teacherRecoveryRoster.js',
  'src/platform/resources/assignmentWorksheetPdf.js',
  'src/platform/resources/assignmentWorksheetPdfModel.js',
  'src/platform/resources/teacherAssignmentWorksheetExport.js',
  'src/platform/resources/teacherWorksheetEligibility.js',
  'src/platform/rewards/latePassCandidates.js',
  'src/platform/rewards/practicePassClientEligibility.js',
  'src/platform/rigor/courseProfiles.js',
  'src/platform/rigor/courseRigor.js',
  'src/platform/signals/attemptSignalWriter.js',
  'src/platform/signals/classTimeFact.js',
  'src/platform/simulation/simulatedLearner.js',
  'src/platform/student/recoverySummaries.js',
  'src/platform/student/rosterMembership.js',
  'src/platform/student/studentGradeCenterModel.js',
  'src/platform/student/studentWords.js',
  'src/platform/student/whatChangedModel.js',
  'src/platform/studentName.js',
  'src/platform/supportEvidence/supportEvidenceReport.js',
  'src/platform/supports/askTeacher.js',
  'src/platform/supports/useAskMyTeacher.js',
  'src/platform/teacher/classLessonControls.js',
  'src/platform/teacher/dolExtraTimeRoster.js',
  'src/platform/teacher/liveAttendance.js',
  'src/platform/teacher/nextView/homeModel.js',
  'src/platform/teacher/nextView/teacherPlaces.js',
  'src/platform/teacher/nextView/toReviewModel.js',
  'src/platform/teacher/parentContactCenter.js',
  'src/platform/teacher/parentContactStore.js',
  'src/platform/teacher/studentSupportStore.js',
  'src/platform/teacher/teacherActionCenter.js',
  'src/platform/teacher/teacherRosterSummary.js',
  'src/platform/teacher/teacherSearch.js',
  'src/platform/teacher/testCycleTeacherTools.js',
  'src/services/secureExamService.js',
  'src/studentDashboardModel.js',
]);

/** path -> grades queries filtered by classId, classPeriod or assignedTeacherEmail. May only shrink. */
const PINNED_QUERIES = Object.freeze({
  'functions/accountsFunctions.js': 2,
  'functions/authoringFunctions.js': 5,
  'functions/classroomFunctions.js': 1,
  'functions/classroomSectionEntry.js': 1,
  'functions/classroomSectionForceEntry.js': 1,
  'functions/gradingFunctions.js': 4,
  'functions/lib/classTeamsOutlook.js': 2,
  'functions/lib/familyMessageOutbox.js': 2,
  'functions/lib/familyOutreach.js': 1,
  'functions/lib/reviewMyWork.js': 1,
  'functions/lib/teamsNoticeOutbox.js': 1,
  'functions/lib/teamsSyncScheduledTargets.js': 2,
  'functions/liveChallengeFunctions.js': 1,
  'functions/mathPathFunctions.js': 2,
  'functions/testCycleFunctions.js': 3,
  'src/App.jsx': 1,
});

/** The sum of PINNED_QUERIES. May only go down. Was 30 in 16 files on 2026-12-10 (29 on the server, 1 in the browser). */
const PINNED_QUERY_TOTAL = 30;
const FILES_STARTED_AT = 171;
const QUERIES_STARTED_AT = 30;

const foundFiles = singleClassFieldFiles();
const foundQueries = gradesQueriesByClass();

test('the scan finds the two field names in code, and not in a comment or inside a longer name', () => {
  assert.equal(namesSingleClassField('const email = student.assignedTeacherEmail;'), true, 'a property read');
  assert.equal(namesSingleClassField("const { classPeriod } = row;"), true, 'a destructuring');
  assert.equal(namesSingleClassField("query.where('classPeriod', '==', period);"), true, 'a field named in a query');
  assert.equal(namesSingleClassField("const row = { assignedTeacherEmail: email };"), true, 'a record being built');
  assert.equal(namesSingleClassField('// student.assignedTeacherEmail is the teacher\n/* classPeriod */\nconst a = 1;'), false, 'a comment');
  assert.equal(namesSingleClassField('const originClassPeriodLabel = 1; const classPeriods = [];'), false, 'a longer name');
  assert.equal(namesSingleClassField('const previous_classPeriod = 1; const $assignedTeacherEmail = 2;'), false, 'a name that ends with one');
  assert.equal(namesSingleClassField('const id = student.classId;'), false, 'classId is not measured by name');
});

test('the scan counts a grades query filtered by one of the three fields, server or browser, and nothing else', () => {
  assert.equal(countGradesQueriesByClass('db.collection("grades").where("classId", "==", id).get();'), 1, 'the server, by class');
  assert.equal(countGradesQueriesByClass('db.collection("grades")\n    .where("assignedTeacherEmail", "==", email)\n    .select("sisStudentId").get();'), 1, 'over several lines');
  assert.equal(countGradesQueriesByClass("query(collection(db, 'grades'), where('assignedTeacherEmail', '==', viewer.email));"), 1, 'the browser');
  assert.equal(countGradesQueriesByClass('db.collection("grades").where("status", "==", "active").where("classPeriod", "==", p);'), 1, 'after another filter');
  assert.equal(countGradesQueriesByClass('db.collection("grades").where("classId", "in", ids.slice(0, 30));'), 1, 'by a list of classes');
  assert.equal(countGradesQueriesByClass('db.collection("grades").where("sisStudentId", "==", id);'), 0, 'another field');
  assert.equal(countGradesQueriesByClass('db.collection("classPointAccounts").where("classId", "==", id);'), 0, 'another collection');
  assert.equal(countGradesQueriesByClass('// db.collection("grades").where("classId", "==", id)\nconst a = 1;'), 0, 'a comment');
  assert.equal(countGradesQueriesByClass('db.collection("grades").doc(id).get(); x.where("classId", "==", id);'), 0, 'a later query of something else');
});

test('the scan reads the program under src/ and functions/, and finds the single-class shape there today', () => {
  assert.deepEqual(SINGLE_CLASS_SCANNED_ROOTS, ['src', 'functions']);
  assert.ok(foundFiles.includes('functions/shared/classModel.mjs'), 'the one writer of the three fields is read and found (otherwise an empty table would pass)');
  assert.ok((foundQueries['src/App.jsx'] || 0) > 0, "the browser's roster query is found");
});

test('no file outside the list names assignedTeacherEmail or classPeriod', () => {
  const added = foundFiles.filter((path) => !PINNED_FILES.includes(path));
  assert.deepEqual(added, [], `These files now name assignedTeacherEmail or classPeriod, the single-class shape. ${ASK_INSTEAD}\n  ${added.join('\n  ')}\n`);
});

test('the list is a ratchet: every listed file still names one of the fields, and the list never grows', () => {
  const gone = PINNED_FILES.filter((path) => !foundFiles.includes(path));
  assert.deepEqual(gone, [], `These files no longer name either field: delete their lines from PINNED_FILES.\n  ${gone.join('\n  ')}\n`);
  assert.ok(PINNED_FILES.length <= FILES_STARTED_AT, `the list may only shrink from where it started (${FILES_STARTED_AT}, 2026-12-10)`);
});

test('no new query of the student records filters by classId, classPeriod or assignedTeacherEmail', () => {
  const added = Object.keys(foundQueries).filter((path) => !PINNED_QUERIES[path]);
  assert.deepEqual(added, [], `These files now query grades by the single class or its teacher. ${ASK_INSTEAD}\n  ${added.map((path) => `${path} (${foundQueries[path]})`).join('\n  ')}\n`);
  for (const [path, pinned] of Object.entries(PINNED_QUERIES)) {
    const actual = foundQueries[path] || 0;
    assert.ok(actual <= pinned, `${path} queries grades by the single class ${actual} times; its pinned count is ${pinned}. ${ASK_INSTEAD}`);
    assert.equal(actual, pinned, `${path} now queries grades by the single class ${actual} times, fewer than its pinned ${pinned}: lower the count here (delete the line at 0) and lower PINNED_QUERY_TOTAL.`);
  }
  const total = Object.values(PINNED_QUERIES).reduce((sum, count) => sum + count, 0);
  assert.equal(total, PINNED_QUERY_TOTAL, 'PINNED_QUERY_TOTAL is the sum of the pinned counts');
  assert.ok(PINNED_QUERY_TOTAL <= QUERIES_STARTED_AT, `the total may only go down from where it started (${QUERIES_STARTED_AT}, 2026-12-10)`);
});
