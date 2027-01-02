// THE CALLABLE ISOLATION BASELINE: EVERY CALLABLE, AND WHAT IS DONE WITH IT
// (callableIsolation.test.mjs; docs/plans/2026-12-10-callable-isolation-today.md).
//
// Each deployed callable is, exactly once, one of:
//
//   drive({ takes, data })  it takes the id of a district's record. `takes`
//                           names the fields of request.data that carry one;
//                           `data(A)` is the request a district B person
//                           sends with district A's ids (callableIsolationWorld.mjs).
//                           A listing that takes no id is driven too when it
//                           could hand back another district's records
//                           (`takes: []`, with a note saying so). A platform
//                           administrator's tool (`control: 'administrator'`)
//                           has no district owner: the administrator is its
//                           control.
//                           `prepare({ call, A })`, when the request needs
//                           what another call returns (a preview's plan
//                           hash), makes that call as district A's own
//                           teacher first; `data(A, prepared)` then uses it.
//   noRecordId(why)         it takes no id of a district's record (it works on
//                           the caller's own records only, or the platform's).
//   notYetDriven(why)       it takes one, but the harness cannot call it yet;
//                           why not. Never a silent skip.
//   PENDING_MODULES         a domain module not reached yet, by name: the
//                           baseline is built a module at a time, smallest
//                           first (the lead, 2026-12-10).
//
// tests/platform/callableIsolationCoverage.test.mjs fails when a deployed
// callable is in none of them, or in two. Pure: no Firebase here.

import { disciplineDateKey } from '../../../functions/shared/disciplineTracker.mjs';
import { A_PUBLICATION, TEST_CYCLE_CONTRACT } from './callableIsolationWorld.mjs';

export const drive = ({ takes, data, prepare = null, note = null, control = null }) => Object.freeze({ kind: 'drive', takes, data, prepare, note, control });
// A platform administrator's tool (requireRootAdmin): no district person owns it, so the administrator is the control.
const ADMIN_TOOL = Object.freeze({ control: 'administrator', note: 'The platform administrator\'s tool: no district person may call it, so the administrator is the control.' });
export const noRecordId = (why) => Object.freeze({ kind: 'noRecordId', why });
export const notYetDriven = (why) => Object.freeze({ kind: 'notYetDriven', why });

// A clarified prompt for question w1 of district A's assignment: a valid teacher repair.
const CLARIFIED_W1 = [{ questionId: 'w1', question: { questionId: 'w1', type: 'literal', prompt: 'Add 1/2 and 1/4. Write the sum as a fraction.', answer: '3/4', acceptedAnswers: ['3/4'] } }];

// Discipline's days, in the district's time zone: today, and a window that holds today and the week before.
// Both from the call's own "now" (the runner passes it to `data` as { nowMs }), the one the world is seeded from.
const today = (nowMs) => disciplineDateKey(nowMs);
const lastWeek = (nowMs) => disciplineDateKey(nowMs - 7 * 86400000);

// A class reward, as a teacher writes one into their class's catalog.
const REWARD_ITEM = Object.freeze({ itemId: 'seat-day', label: 'Choose your seat for a day', description: '', cost: 50, active: true, weeklyLimitPerStudent: 1 });

// A teacher is named on the row only for a student in no class; otherwise the class sets their teacher.
const outOfClass = ({ callAsAdministrator, A }) => callAsAdministrator('setStudentClass', { studentId: A.student, classId: null });

// District A's teacher maps A's class to its Google Classroom course first: a mapping is the caller's own (by uid).
const mapCourse = ({ call, A }) => call('saveClassroomCourseMapping', { courseId: A.course, courseName: 'District A Algebra (Classroom)', classId: A.class });

// A Graph Feature Rush of A's class: a Live Challenge that needs no question bank.
const RUSH = Object.freeze({ challengeMode: 'graphFeatureRush', graphFeatureRush: { presetId: 'algebra1Quick' }, roundCount: 2 });

// A teacher's own rehearsal of a Solver Race, made first by district A's teacher.
const dryRun = ({ call }) => call('createChallengeDryRun', { challengeMode: 'solverRace', courseId: 'algebra1' });

// Live Challenge games of A's class, of three kinds (the rush and line games need no question bank).
const LINE = Object.freeze({ challengeMode: 'lineGraphRush', lineGraph: {}, roundCount: 2 });
const SOLVER = Object.freeze({ challengeMode: 'solverRace', roundCount: 2 });
const STAGES = ['created', 'joined', 'started', 'go', 'closed', 'finished'];
const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
/** District A's teacher makes a game of A's class and A's student plays it, up to `stage`; what the calls returned. */
const game = (settings, stage) => async ({ call, callAsStudent, A }) => {
  const upTo = (s) => STAGES.indexOf(stage) >= STAGES.indexOf(s);
  const created = await call('createLiveChallenge', { classId: A.class, ...settings });
  const g = { roomId: created.roomId };
  if (upTo('joined')) Object.assign(g, { playerKey: (await callAsStudent('joinLiveChallenge', { roomId: g.roomId })).playerKey });
  if (upTo('started')) Object.assign(g, await call('startLiveChallenge', { roomId: g.roomId }));
  if (upTo('go')) await pause(3700); // a round opens 3.5 s after start (the countdown)
  if (upTo('closed') && stage !== 'finished') await call('closeLiveChallengeRound', { roomId: g.roomId, force: true });
  if (stage === 'finished') await call('finishLiveChallenge', { roomId: g.roomId });
  return g;
};
const round = (g) => ({ roomId: g?.roomId, roundIndex: g?.roundIndex ?? 0, roundVersion: g?.roundVersion, roundToken: g?.roundToken });

// This week's Monday (UTC): a Weekly Path week.
const thisMonday = () => {
  const day = new Date();
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
};
// A's student starts a Math Path session on the A.2A skill first; what comes back names its id.
const pathSession = async ({ callAsStudent }) => {
  const started = await callAsStudent('startMyMathPathSession', { targetAlignmentKey: 'A.2A', requiredQuestions: 2 });
  return { sessionId: started?.session?.sessionId ?? started?.sessionId };
};

// A's teacher sets A's student a practice TSIA2 test (one untimed question), and A's student takes it up to `stage`.
const EXAM_STAGES = ['created', 'started', 'issued', 'submitted'];
const practiceTest = (stage) => async ({ call, callAsStudent, A }) => {
  const upTo = (s) => EXAM_STAGES.indexOf(stage) >= EXAM_STAGES.indexOf(s);
  const created = await call('createSecureExamSession', { studentId: A.student, examType: 'tsia2', questionCount: 1 });
  const e = { examSessionId: created?.session?.examSessionId ?? created?.examSessionId };
  if (upTo('started')) await callAsStudent('startSecureExamSession', { examSessionId: e.examSessionId });
  if (upTo('issued')) e.questionInstanceId = (await callAsStudent('issueSecureExamQuestion', { examSessionId: e.examSessionId, position: 0 }))?.questionInstance?.questionInstanceId;
  if (upTo('submitted')) {
    await callAsStudent('submitSecureExamResponse', {
      examSessionId: e.examSessionId, questionInstanceId: e.questionInstanceId, submissionId: 'iso-prepare-submission', responsePayload: { responses: { answer: '0' } },
    });
  }
  return e;
};
// A's Test Cycle, as far as `stage`: A's teacher assigns it, A's student takes the Test (one wrong answer), A's teacher
// releases the results (below 70, so Corrections are planned), and A's student opens a Correction.
const COURSE_STAGES = ['assigned', 'submitted', 'corrections', 'correctionIssued'];
const courseTest = (stage) => async ({ call, callAsStudent, A }) => {
  const upTo = (s) => COURSE_STAGES.indexOf(stage) >= COURSE_STAGES.indexOf(s);
  const assigned = await call('assignTestCycleSessions', { assignmentId: A.testCycle });
  const examSessionId = assigned?.students?.[0]?.examSessionId;
  const c = { examSessionId };
  if (upTo('submitted')) {
    await callAsStudent('startSecureExamSession', { examSessionId });
    const issued = await callAsStudent('issueSecureExamQuestion', { examSessionId, position: 0 });
    await callAsStudent('submitSecureExamResponse', {
      examSessionId, questionInstanceId: issued?.questionInstance?.questionInstanceId, submissionId: 'iso-prepare-test', responsePayload: { responses: { answer: '0' } },
    });
  }
  if (upTo('corrections')) {
    await call('releaseTestCycleResults', { assignmentId: A.testCycle, stage: 'test' });
    c.correctionId = (await callAsStudent('getStudentTestCycle', { assignmentId: A.testCycle }))?.corrections?.targets?.[0]?.correctionId;
  }
  if (upTo('correctionIssued')) {
    c.questionInstanceId = (await callAsStudent('issueTestCycleCorrectionQuestion', { assignmentId: A.testCycle, correctionId: c.correctionId }))?.questionInstance?.questionInstanceId;
  }
  return c;
};

// A's student's answer to Warm-Up question w1 of A's assignment, as the browser sends it.
const warmUpAnswer = (A, actionId) => ({
  kind: 'ordinarySubmission', actionId, assignmentId: A.assignment, questionIndex: 0, questionId: 'w1', activityRole: 'warmup',
  variantIndex: 0, previousTotalAttempts: 0, capturedAt: Date.now(), response: { kind: 'scalar', type: 'literal', value: '3/4' },
});
const answerWarmUp = ({ callAsStudent, A }) => callAsStudent('ingestStudentSubmissions', { submissions: [warmUpAnswer(A, 'iso-act-prepare')] });
// A Grade Transfer of A's assignment for A's class, and a TEAMS target of it.
const transferSnapshot = (A, transferId) => ({
  transferId, classId: A.class, assignmentId: A.assignment, sectionKey: 'classwork', rows: [{ studentId: A.student, sisStudentId: '1234567', grade: 80 }],
});
const teamsTarget = (A) => ({
  key: `${A.class}__${A.assignment}__classwork`, name: 'District A Fractions', category: 'Daily', dueDate: '2026-12-08', closed: true,
  rows: [{ studentId: A.student, sisStudentId: '1234567', grade: 80 }],
});
const publishTarget = ({ call, A }) => call('publishTeamsSyncTargets', { classId: A.class, targets: [teamsTarget(A)] });

/** Callable -> its module and what is done with it. */
export const CALLABLES = Object.freeze({
  // ---- platformFunctions.js: the platform's own health reporting ----
  platformBuildInfo: { module: 'platformFunctions.js', ...noRecordId('Says which build is deployed; reads and names no district record.') },
  reportClientCrashes: { module: 'platformFunctions.js', ...noRecordId('Counts crashes into the platform\'s health counters (closed-shape buckets); takes no record id.') },
  managePlatformHealthReporting: { module: 'platformFunctions.js', ...noRecordId('The platform\'s crash-reporting switch (status, set, purge); takes no record id.') },
  setStudentDataCaptureSwitch: { module: 'platformFunctions.js', ...noRecordId('The platform\'s student data capture switches (one capture, on or off); root administrator only; takes no record id.') },

  // ---- entry.js ----
  getLiveChallengeExperience: { module: 'entry.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room }) }) },
  configureLiveChallengeExperience: { module: 'entry.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room, speedInfluencePercent: 40, playerDisplayMode: 'realName' }) }) },
  authorHonorsAssignmentWithGemini: { module: 'entry.js', ...noRecordId('Takes a repair prompt only (and the caller\'s own build counter); names no district record. Its AI call is refused by the harness.') },

  // ---- parentNoticeFunctions.js: failure notices sent to families through TEAMS ----
  prepareTeamsNotices: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, kind: 'failure' }) }) },
  queueTeamsNotices: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['classId', 'studentIds'], data: (A) => ({ classId: A.class, kind: 'failure', studentIds: [A.student], subject: '', body: 'Your student is failing.', familyCount: 1 }) }) },
  listTeamsNotices: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.noticeClass }) }) },
  resolveTeamsNotice: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['jobId'], data: (A) => ({ jobId: A.queuedNoticeJob, action: 'cancel' }) }) },
  teamsNoticeOutbox: { module: 'parentNoticeFunctions.js', ...drive({ takes: ['jobId'], data: (A) => ({ action: 'release', jobId: A.claimedNoticeJob, attemptId: A.noticeAttempt, runnerId: 'iso-b-runner', reason: 'not used' }) }) },
  // ---- authoringFunctions.js: authoring, repair and content upgrades of an assignment ----
  getAssignmentEvidenceSummary: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment }) }) },
  manageAssignmentLifecycle: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment, action: 'archive' }) }) },
  previewAssignmentContentUpgrade: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId', 'targetAssignmentId'], data: (A) => ({ assignmentId: A.assignment, targetAssignmentId: A.release }) }) },
  commitAssignmentContentUpgrade: { module: 'authoringFunctions.js', ...drive({
    takes: ['assignmentId', 'targetAssignmentId'],
    prepare: ({ call, A }) => call('previewAssignmentContentUpgrade', { assignmentId: A.assignment, targetAssignmentId: A.release }),
    data: (A, preview) => ({
      assignmentId: A.assignment, targetAssignmentId: A.release, expectedPlanHash: preview?.planHash,
      expectedAssignmentRevision: preview?.liveAssignmentRevision, expectedTargetRevision: preview?.targetAssignmentRevision, fundamentalChoices: {},
    }),
  }) },
  previewRecoveryContentUpgrade: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.recoveryLesson }) }) },
  commitRecoveryContentUpgrade: { module: 'authoringFunctions.js', ...drive({
    takes: ['assignmentId'],
    prepare: ({ call, A }) => call('previewRecoveryContentUpgrade', { assignmentId: A.recoveryLesson }),
    data: (A, preview) => ({ assignmentId: A.recoveryLesson, expectedPlanHash: preview?.planHash }),
  }) },
  previewTeacherQuestionRepair: { module: 'authoringFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment, baseRevision: 1, replacements: CLARIFIED_W1 }) }) },
  commitTeacherQuestionRepair: { module: 'authoringFunctions.js', ...drive({
    takes: ['assignmentId'],
    prepare: ({ call, A }) => call('previewTeacherQuestionRepair', { assignmentId: A.assignment, baseRevision: 1, replacements: CLARIFIED_W1 }),
    data: (A, preview) => ({ assignmentId: A.assignment, baseRevision: 1, replacements: CLARIFIED_W1, expectedPlanHash: preview?.planHash }),
  }) },
  repairCollapsedQuestions: { module: 'authoringFunctions.js', ...drive({
    takes: ['assignmentId', 'sourceAssignmentId'],
    data: (A) => ({ assignmentId: A.collapsedLesson, sourceAssignmentId: A.collapsedSource }),
  }) },
  commitFullAssignmentRepair: { module: 'authoringFunctions.js', ...notYetDriven('Takes assignmentId. Only the platform administrator and designated repairers may call it (its own check; a platform tool, tied to no class), so no district owner can be the control; a valid request is a version-2 Full Assignment Audit packet, which this harness does not build yet. Tried: district B\'s teacher and student are refused (permission-denied).') },
  createAssignmentContentVersion: { module: 'authoringFunctions.js', ...notYetDriven('As commitFullAssignmentRepair: takes assignmentId; administrator and designated repairers only; needs a version-2 Full Assignment Audit packet. Tried: district B\'s teacher and student are refused (permission-denied).') },
  authorAssignmentWithAI: { module: 'authoringFunctions.js', ...noRecordId('Takes a prompt (and an optional enrichment request); writes a new draft of the caller\'s own. Its AI call is refused by the harness.') },
  repairAssignmentQuestionWithAI: { module: 'authoringFunctions.js', ...noRecordId('Takes a repair prompt only; returns a suggestion and names no record. Its AI call is refused by the harness.') },
  assignmentAiSelfTest: { module: 'authoringFunctions.js', ...noRecordId('The platform administrator\'s check that the AI service answers; takes no record id.') },
  saveTeamsNoticeDefault: { module: 'parentNoticeFunctions.js', ...noRecordId('Saves the caller\'s own default text (teamsNoticeSettings/{the caller\'s email}); takes no other record\'s id.') },
  setTeamsNoticeSwitch: { module: 'parentNoticeFunctions.js', ...noRecordId('The platform administrator\'s switch for the whole feature; takes no record id.') },

  // ---- disciplineFunctions.js: the Discipline Tracker, and messages to families through SchoolStatus ----
  recordDisciplineIncident: { module: 'disciplineFunctions.js', ...drive({ takes: ['classId', 'studentId'], data: (A) => ({ classId: A.class, studentId: A.student, tapId: 'isoTapRecord01', type: 'tardy' }) }) },
  voidDisciplineIncident: { module: 'disciplineFunctions.js', ...drive({ takes: ['incidentId'], data: (A) => ({ incidentId: A.unknownIncident }) }) },
  setDisciplineIncidentDetail: { module: 'disciplineFunctions.js', ...drive({ takes: ['incidentId'], data: (A) => ({ incidentId: A.unknownIncident, detail: 'noLanyard' }) }) },
  listDisciplineIncidents: { module: 'disciplineFunctions.js', ...drive({ takes: ['classId'], data: (A, _extras, { nowMs }) => ({ classId: A.class, fromDateKey: lastWeek(nowMs), toDateKey: today(nowMs) }) }) },
  loadStudentConductEvidence: { module: 'disciplineFunctions.js', ...drive({ takes: ['studentId'], data: (A, _extras, { nowMs }) => ({ studentId: A.student, fromDateKey: lastWeek(nowMs), toDateKey: today(nowMs) }) }) },
  submitDisciplineFormsNow: { module: 'disciplineFunctions.js', ...drive({ takes: ['classId'], data: (A, _extras, { nowMs }) => ({ classId: A.class, dateKey: today(nowMs) }) }) },
  resolveDisciplineFormState: { module: 'disciplineFunctions.js', ...drive({ takes: ['incidentIds'], data: (A) => ({ action: 'markSubmitted', incidentIds: [A.unknownIncident] }) }) },
  queueFamilyMessages: { module: 'disciplineFunctions.js', ...drive({ takes: ['classId', 'studentIds'], data: (A, _extras, { nowMs }) => ({ classId: A.class, dateKey: today(nowMs), studentIds: [A.student] }) }) },
  resolveFamilyMessage: { module: 'disciplineFunctions.js', ...drive({ takes: ['messageId'], data: (A) => ({ messageId: A.queuedFamilyMessage, action: 'cancel' }) }) },
  familyMessageOutbox: { module: 'disciplineFunctions.js', ...drive({
    takes: ['messageId', 'attemptId'],
    data: (A) => ({ action: 'release', messageId: A.claimedFamilyMessage, attemptId: A.familyAttempt, runnerId: 'iso-a-runner', reason: 'isolation check' }),
  }) },
  recordPrincipalReportSent: { module: 'disciplineFunctions.js', ...drive({
    takes: ['students[].studentId'],
    data: (A) => ({ students: [{ studentId: A.student, coveredThroughMs: Date.now() - 3600000 }] }),
    note: 'Writes only to the caller\'s own settings (disciplineSettings/{the caller\'s email}), naming the student ids it was sent.',
  }) },
  getDisciplineSettings: { module: 'disciplineFunctions.js', ...noRecordId('Reads the caller\'s own settings (disciplineSettings/{the caller\'s email}); takes no record id.') },
  saveDisciplineSettings: { module: 'disciplineFunctions.js', ...noRecordId('Saves the caller\'s own settings (the principal\'s address and names); takes no record id.') },
  setFamilyMessagingMode: { module: 'disciplineFunctions.js', ...noRecordId('The platform administrator\'s switch for the whole feature (off, test, live, with test students\' district ids); takes no record\'s id.') },

  // ---- rewardsFunctions.js: Class Points, reward grants, Practice and Late Passes, class rewards ----
  getLatePassClassSummary: { module: 'rewardsFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class }) }) },
  getStudentRewards: { module: 'rewardsFunctions.js', ...drive({ takes: ['studentId', 'classId'], data: (A) => ({ studentId: A.student, classId: A.class }) }) },
  // A teacher's starting values for a new lesson: behind TEACHING_SETTINGS, on as shipped; the runner holds it on, so the class check is what is measured.
  teachingSettings: { module: 'teachingSettingsFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ action: 'save', level: 'class', classId: A.class, values: { dueDays: 3 }, baseRevision: 0 }) }) },
  setLatePassClassPolicy: { module: 'rewardsFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, enabled: true, openAtOnce: 1, perWeek: 4 }) }) },
  saveClassRewardCatalog: { module: 'rewardsFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, items: [REWARD_ITEM], baseRevision: null }) }) },
  awardClassPoints: { module: 'rewardsFunctions.js', ...drive({
    takes: ['studentId', 'classId'],
    data: (A) => ({ studentId: A.student, classId: A.class, amount: 20, reasonCode: 'participation', requestId: 'iso-award-0001', announce: false }),
  }) },
  awardRewardGrant: { module: 'rewardsFunctions.js', ...drive({
    takes: ['studentId', 'classId'],
    data: (A) => ({ studentId: A.student, classId: A.class, rewardCode: 'badge', label: 'Great explainer', requestId: 'iso-grant-0001' }),
  }) },
  revokeRewardGrant: { module: 'rewardsFunctions.js', ...drive({
    takes: ['grantId'],
    prepare: ({ call, A }) => call('awardRewardGrant', { studentId: A.student, classId: A.class, rewardCode: 'practicePass', requestId: 'iso-grant-0002', expiresInDays: 30 }),
    data: (A, awarded) => ({ grantId: awarded?.grantId, reason: 'Given by mistake' }),
  }) },
  reverseClassPointAward: { module: 'rewardsFunctions.js', ...drive({
    takes: ['transactionId'],
    prepare: ({ call, A }) => call('awardClassPoints', { studentId: A.student, classId: A.class, amount: 10, reasonCode: 'participation', requestId: 'iso-award-0002', announce: false }),
    data: (A, awarded) => ({ transactionId: awarded?.transactionId, requestId: 'iso-reverse-0001', reason: 'Given by mistake' }),
  }) },
  allowLatePassAfterSolutions: { module: 'rewardsFunctions.js', ...drive({ takes: ['studentId', 'classId', 'assignmentId'], data: (A) => ({ studentId: A.student, classId: A.class, assignmentId: A.assignment }) }) },
  undoPracticePassRedemption: { module: 'rewardsFunctions.js', ...drive({
    takes: ['redemptionId'],
    prepare: ({ callAsStudent, A }) => callAsStudent('redeemPracticePass', { assignmentId: A.assignment, payWith: 'classPoints' }),
    data: (A, redeemed) => ({ redemptionId: redeemed?.redemptionId, reason: 'Undone by the teacher' }),
  }) },
  resolveClassRewardRequest: { module: 'rewardsFunctions.js', ...drive({
    takes: ['requestDocId'],
    prepare: async ({ call, callAsStudent, A }) => {
      await call('saveClassRewardCatalog', { classId: A.class, items: [REWARD_ITEM], baseRevision: null });
      return callAsStudent('redeemClassReward', { itemId: REWARD_ITEM.itemId, requestId: 'iso-reward-0001', expectedCost: REWARD_ITEM.cost });
    },
    data: (A, requested) => ({ requestDocId: requested?.requestDocId, resolution: 'fulfilled' }),
  }) },
  undoLatePassUse: { module: 'rewardsFunctions.js', ...drive({ takes: ['useId'], data: (A) => ({ useId: A.latePassUse, reason: 'Undone by the teacher' }) }) },
  checkPracticePassUse: { module: 'rewardsFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment, payWith: 'classPoints' }) }) },
  redeemPracticePass: { module: 'rewardsFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment, payWith: 'classPoints' }) }) },
  checkLatePassUse: { module: 'rewardsFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.lateAssignment }) }) },
  useLatePass: { module: 'rewardsFunctions.js', ...drive({
    takes: ['assignmentId'],
    prepare: ({ call, A }) => call('awardRewardGrant', { studentId: A.student, classId: A.class, rewardCode: 'latePass', requestId: 'iso-grant-0003', expiresInDays: 30 }),
    data: (A) => ({ assignmentId: A.lateAssignment }),
    note: 'District A\'s teacher first gives A\'s student a Late Pass.',
  }) },
  startLessonImport: { module: 'lessonImportFunctions.js', ...notYetDriven('Takes course, kind, contentType, sizeBytes, fileName. Behind aiLessonImport, a switch only the server reads and off for every district as shipped: every teacher, district A\'s included, is refused (failed-precondition) before anything is read, so no owner can be the control. Turned on, drive it as A\'s teacher and check district B\'s teacher cannot read or discard the import. Its isolation is held in tests/integration/lessonImport (emulator) and tests/platform/lessonImportFunctions.test.mjs.') },
  draftAssignmentFromLesson: { module: 'lessonImportFunctions.js', ...notYetDriven('Takes importId, which only startLessonImport (behind aiLessonImport, off as shipped) makes; every caller is refused (failed-precondition) before anything is read, so no owner can be the control. Its isolation (another teacher\'s, another district\'s and a missing import all answer not-found, before the file or the model is touched) is held in tests/platform/lessonDraftFunction.test.mjs.') },
  discardLessonImport: { module: 'lessonImportFunctions.js', ...notYetDriven('Takes importId, which only startLessonImport (behind aiLessonImport, off as shipped) makes. Its isolation (another teacher\'s, another district\'s and a missing import all answer not-found, and nothing is deleted) is held in tests/integration/lessonImport (emulator).') },
  finishLatePass: { module: 'rewardsFunctions.js', ...notYetDriven('Takes assignmentId (the caller\'s own Late Pass use; the student comes from the token). LP2, behind LATE_PASS_FINISH, off as shipped: every caller, district A\'s own student included, is refused (failed-precondition) before anything is read, so no owner can be the control. Turned on, drive it as useLatePass, after A\'s student uses a pass. The store\'s own checks (another student\'s use is not found) are in tests/platform/latePassFinish.test.mjs.') },
  syncStudentGrowthRewards: { module: 'rewardsFunctions.js', ...noRecordId('Takes nothing: the student is the caller (a different studentId is refused), and only their own records are read.') },
  redeemClassReward: { module: 'rewardsFunctions.js', ...noRecordId('Names only an item of the caller\'s own class\'s catalog (the class comes from the caller\'s own record); takes no other record\'s id.') },

  // ---- classroomFunctions.js (with platformEntry.js's two and classroomSectionEntry.js's one): Google Classroom ----
  // Google Classroom is the harness's recording stub; its calls are counted as outside calls.
  getAssignmentByLaunchId: { module: 'classroomFunctions.js', ...drive({
    takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment }),
    note: 'A Classroom launch link: open to anyone signed in or not, by design; the owner is whoever opens it.',
  }) },
  saveClassroomCourseMapping: { module: 'classroomFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ courseId: A.course, courseName: 'District A Algebra (Classroom)', classId: A.class }) }) },
  linkStudentToClassroom: { module: 'classroomFunctions.js', ...drive({
    takes: ['studentId', 'classId'], prepare: mapCourse,
    data: (A) => ({ courseId: A.course, classId: A.class, studentId: A.student, googleUserId: 'google-one', name: 'Aurelia Alphaworth', email: 'student.alpha@district-a.test' }),
  }) },
  linkClassroomRosterBatch: { module: 'classroomFunctions.js', ...drive({
    takes: ['classId', 'links[].studentId'], prepare: mapCourse,
    data: (A) => ({ courseId: A.course, classId: A.class, links: [{ studentId: A.student, googleUserId: 'google-one' }] }),
  }) },
  retryClassroomGradeSync: { module: 'classroomFunctions.js', ...drive({
    takes: ['publicationId', 'studentId', 'assignmentId'], data: (A) => ({ publicationId: A_PUBLICATION, studentId: A.student, assignmentId: A.classroomAssignment }),
  }) },
  reconcileClassroomSectionGrades: { module: 'classroomSectionEntry.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.classroomAssignment }) }) },
  inspectClassroomPublication: { module: 'classroomFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.classroomAssignment, repairAudience: false }) }) },
  removeAssignmentClassroomPackage: { module: 'classroomFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.classroomAssignment }) }) },
  updateAssignmentClassroomPublications: { module: 'classroomFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.classroomAssignment }) }) },
  ensureClassroomTopics: { module: 'classroomFunctions.js', ...drive({ takes: ['courseIds'], prepare: mapCourse, data: (A) => ({ courseIds: [A.course], topicNames: ['Unit 1'] }) }) },
  publishClassroomMaterial: { module: 'classroomFunctions.js', ...drive({
    takes: ['courseIds'], prepare: mapCourse,
    data: (A) => ({ title: 'District A notes', courseIds: [A.course], materialKey: 'iso-a-notes', materials: [{ title: 'Notes', url: 'https://example.invalid/notes' }] }),
  }) },
  repairClassroomAssignmentPublications: { module: 'classroomFunctions.js', ...drive({ takes: ['assignmentId'], prepare: mapCourse, data: (A) => ({ assignmentId: A.classroomAssignment }) }) },
  publishAssignmentToClassroom: { module: 'classroomFunctions.js', ...drive({ takes: ['assignmentId', 'courseId'], prepare: mapCourse, data: (A) => ({ assignmentId: A.classroomAssignment, courseId: A.course }) }) },
  publishAssignmentToClassrooms: { module: 'classroomFunctions.js', ...drive({
    takes: ['assignmentId', 'courseIds'], prepare: mapCourse, data: (A) => ({ assignmentId: A.classroomAssignment, courseIds: [A.course], sectionKeys: ['whole'] }),
  }) },
  forceRepublishAssignmentToClassrooms: { module: 'classroomFunctions.js', ...drive({
    takes: ['assignmentId', 'courseIds'], prepare: mapCourse, data: (A) => ({ assignmentId: A.classroomAssignment, courseIds: [A.course], forceRequestId: 'iso-force-0001' }),
  }) },
  linkGoogleAccount: { module: 'classroomFunctions.js', ...notYetDriven('Takes studentId and a class join code. It replaces the CALLER\'s own sign-in claims with a student\'s (role student, that studentId), so calling it as the harness\'s people would turn each into a student for every call after; driving it needs a fresh account per call, which the harness does not make yet.') },
  storeLessonNotesPdf: { module: 'classroomFunctions.js', ...notYetDriven('Takes assignmentId (the teacher of record of every assigned class, or the platform administrator). Its success writes the PDF to Cloud Storage (firebase-admin Storage), and the harness runs only the Firestore and Auth emulators, so district A\'s own teacher cannot succeed and is no control.') },
  getGoogleClassroomDiagnostics: { module: 'classroomFunctions.js', ...noRecordId('The caller\'s own Google connection and the platform\'s configuration; takes nothing.') },
  getClassroomConnectionStatus: { module: 'classroomFunctions.js', ...noRecordId('The caller\'s own Google connection; takes nothing.') },
  getGoogleAuthUrl: { module: 'classroomFunctions.js', ...noRecordId('Starts the caller\'s own Google sign-in; takes nothing.') },
  listGoogleCourses: { module: 'classroomFunctions.js', ...noRecordId('The caller\'s own Google courses, through the caller\'s own Google token; takes nothing.') },
  listClassroomCourseMappings: { module: 'classroomFunctions.js', ...noRecordId('The caller\'s own course mappings (by the caller\'s uid); takes nothing.') },
  listPublishedAssignments: { module: 'classroomFunctions.js', ...noRecordId('The caller\'s own publications (by the caller\'s uid); takes nothing.') },
  listClassroomGradeSyncs: { module: 'classroomFunctions.js', ...noRecordId('The grade syncs of the caller\'s own publications; takes nothing.') },
  retryAllClassroomGradeSyncs: { module: 'classroomFunctions.js', ...noRecordId('Queues the failed grade syncs of the caller\'s own publications; takes nothing.') },
  listClassroomRosterLinks: { module: 'classroomFunctions.js', ...noRecordId('The caller\'s own roster links (by the caller\'s uid); the Google course id only filters them.') },
  listClassroomStudents: { module: 'classroomFunctions.js', ...noRecordId('Takes a Google course id, not a MathMaster record\'s: it asks Google, through the caller\'s own Google token, for that course\'s students. No MathMaster record is checked; Google\'s own access is the only check.') },

  // ---- liveChallengeFunctions.js: Live Challenge ----
  // A real game is made first by district A's own teacher and student (a prepare chain): create, join, start, ...
  createLiveChallenge: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, ...RUSH }) }) },
  joinLiveChallenge: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room }) }) },
  getLiveChallengeHostRoster: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room }) }) },
  updateLiveChallengePacing: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room, roundClosingThreshold: 80 }) }) },
  publishLiveChallengeStandings: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room }) }) },
  cancelLiveChallenge: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.room }) }) },
  calibrateLiveChallengeClock: { module: 'liveChallengeFunctions.js', ...drive({
    takes: ['roomId'], data: (A) => ({ roomId: A.room, quality: 'synchronized', sessionId: 'iso-session-1' }),
    note: 'A student\'s heartbeat is written only into a room where the student has a seat.',
  }) },
  ensureLiveChallengeFinalStandings: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.finishedRoom }) }) },
  getLiveChallengeMatchRecap: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], data: (A) => ({ roomId: A.finishedRoom }) }) },
  startLiveChallenge: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], prepare: game(RUSH, 'joined'), data: (A, g) => ({ roomId: g?.roomId }) }) },
  closeLiveChallengeRound: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], prepare: game(RUSH, 'started'), data: (A, g) => ({ roomId: g?.roomId, force: true }) }) },
  advanceLiveChallenge: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], prepare: game(RUSH, 'closed'), data: (A, g) => ({ roomId: g?.roomId }) }) },
  finishLiveChallenge: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], prepare: game(RUSH, 'started'), data: (A, g) => ({ roomId: g?.roomId }) }) },
  getGraphFeatureRushRound: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], prepare: game(RUSH, 'started'), data: (A, g) => ({ ...round(g), count: 6 }) }) },
  submitGraphFeatureRushAttempts: { module: 'liveChallengeFunctions.js', ...drive({
    takes: ['roomId'], prepare: game(RUSH, 'go'),
    data: (A, g) => ({ ...round(g), attempts: [{ attemptId: 'iso-attempt-1', questionIndex: 0, kind: 'dne', clientElapsedMs: 2500 }] }),
  }) },
  getLineGraphRound: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], prepare: game(LINE, 'started'), data: (A, g) => ({ ...round(g), count: 6 }) }) },
  submitLineGraphAttempts: { module: 'liveChallengeFunctions.js', ...drive({
    takes: ['roomId'], prepare: game(LINE, 'go'),
    data: (A, g) => ({ ...round(g), attempts: [{ attemptId: 'iso-line-1', questionIndex: 0, kind: 'skip', clientElapsedMs: 2500 }] }),
  }) },
  reportLiveChallengeProgress: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['roomId'], prepare: game(SOLVER, 'go'), data: (A, g) => ({ ...round(g), provisionalPoints: 500 }) }) },
  submitLiveChallengeResponse: { module: 'liveChallengeFunctions.js', ...notYetDriven('Takes roomId and the round\'s token (an open Solver Race round of the caller\'s own invitation). A valid request carries a response in the format of the tool of the question the round drew at random, which the harness does not build yet (as gradeChallengeDryRunResponse).') },
  swapChallengeDryRunRound: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['dryRunId'], prepare: dryRun, data: (A, d) => ({ dryRunId: d?.dryRunId, roundIndex: 0 }) }) },
  gradeChallengeDryRunResponse: { module: 'liveChallengeFunctions.js', ...notYetDriven('Takes dryRunId (the caller\'s own dry run, or the platform administrator). A valid request carries a response in the format of the tool of the question the dry run drew at random, which the harness does not build yet. Tried: district B\'s teacher and administrator\'s requests reach the ownership check (teacher refused permission-denied; the administrator, and district A\'s own teacher, get failed-precondition malformed_response for a placeholder response), district B\'s student is refused permission-denied.') },
  discardChallengeDryRun: { module: 'liveChallengeFunctions.js', ...drive({ takes: ['dryRunId'], prepare: dryRun, data: (A, d) => ({ dryRunId: d?.dryRunId }) }) },
  createChallengeDryRun: { module: 'liveChallengeFunctions.js', ...noRecordId('A teacher\'s own rehearsal from a course and standard; takes no record id (the dry run is the caller\'s own).') },
  previewGraphFeatureRush: { module: 'liveChallengeFunctions.js', ...noRecordId('Generates sample rounds from a preset; reads and writes no record.') },
  previewInequalityRush: { module: 'liveChallengeFunctions.js', ...noRecordId('Generates sample rounds from a preset; reads and writes no record.') },
  previewSystemsRush: { module: 'liveChallengeFunctions.js', ...noRecordId('Generates sample rounds from a preset; reads and writes no record.') },
  previewLineGraph: { module: 'liveChallengeFunctions.js', ...noRecordId('Generates sample rounds from a preset; reads and writes no record.') },

  // ---- mathPathFunctions.js: Math Path ----
  getTeacherWeeklyPathCompletions: { module: 'mathPathFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, weekKey: thisMonday() }) }) },
  getWeeklyPathClassroomSync: { module: 'mathPathFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class }) }) },
  setWeeklyPathClassroomSync: { module: 'mathPathFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, enabled: true, maxPoints: 40 }) }) },
  runWeeklyPathClassroomSyncNow: { module: 'mathPathFunctions.js', ...drive({
    takes: ['classId'], data: (A) => ({ classId: A.class, weekKey: thisMonday(), dryRun: true }),
    note: 'District A\'s class is not linked to a Google Classroom course, so the owner\'s call answers "not linked" and posts nothing.',
  }) },
  setStudentPathIntervention: { module: 'mathPathFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.student, teksCode: 'A.2A', durationHours: 48 }) }) },
  submitModelingLab: { module: 'mathPathFunctions.js', ...drive({
    takes: ['assignmentId', 'labId'],
    data: (A) => ({
      assignmentId: A.assignment, labId: A.lab, submissionId: 'iso-lab-0001',
      submission: { studentHypothesis: 'm is 2', trialHistory: [{ parameters: { m: 2 } }], finalParameterValues: { m: 2 }, studentJustification: 'The line rises 2 for each 1.' },
    }),
  }) },
  issueNextQuestion: { module: 'mathPathFunctions.js', ...drive({ takes: ['sessionId'], prepare: pathSession, data: (A, p) => ({ sessionId: p?.sessionId }) }) },
  submitPathResponse: { module: 'mathPathFunctions.js', ...drive({
    takes: ['sessionId', 'questionInstanceId'],
    prepare: async (context) => {
      const started = await pathSession(context);
      const issued = await context.callAsStudent('issueNextQuestion', { sessionId: started.sessionId });
      return { sessionId: started.sessionId, questionInstanceId: issued?.questionInstance?.questionInstanceId };
    },
    data: (A, p) => ({ sessionId: p?.sessionId, questionInstanceId: p?.questionInstanceId, submissionId: 'iso-path-submission-1', responsePayload: { responses: { answer: '0' } } }),
  }) },
  getMyPathSessionRecap: { module: 'mathPathFunctions.js', ...drive({ takes: ['sessionId'], data: (A) => ({ sessionId: A.pathSession }) }) },
  startMyMathPathSession: { module: 'mathPathFunctions.js', ...noRecordId('A student\'s own session, for a skill they name; the student is the caller (the id comes from the sign-in).') },
  getMyMathPathSkillProgress: { module: 'mathPathFunctions.js', ...noRecordId('The caller\'s own sessions; takes nothing.') },
  getStudentWeeklyPathGoalSnapshot: { module: 'mathPathFunctions.js', ...noRecordId('The caller\'s own weekly goal for a week they name; takes no record id.') },
  getMyWeeklyPathHistory: { module: 'mathPathFunctions.js', ...noRecordId('The caller\'s own weekly goals and sessions; takes nothing.') },
  getMyWeeklyPathCompletions: { module: 'mathPathFunctions.js', ...noRecordId('The caller\'s own sessions of a week they name; takes no record id.') },
  setMyCcmrPlan: { module: 'mathPathFunctions.js', ...noRecordId('The caller\'s own college-and-career test plan; takes no record id.') },
  // Student goals (S1 of the goal-setting build): behind studentGoals, off for every district, and only where the
  // caller's district is known; the student is the caller (the id comes from the sign-in) and none takes a record id.
  getMyGoal: { module: 'mathPathFunctions.js', ...noRecordId('The caller\'s own goals; takes no record id (behind studentGoals, off).') },
  setMyGoal: { module: 'mathPathFunctions.js', ...noRecordId('Sets the caller\'s own goal, a skill they name; takes no record id (behind studentGoals, off).') },
  suggestMyGoals: { module: 'mathPathFunctions.js', ...noRecordId('Suggests skills from the caller\'s own record; takes no record id (behind studentGoals, off).') },
  getGoalEvidenceReport: { module: 'mathPathFunctions.js', ...notYetDriven('Takes classId. Behind studentGoals, off for every district: every caller, district A\'s own teacher included, is refused (failed-precondition) before anything is read, so no owner can be the control. Turned on (with stamping on), drive it with A.class. Its own refusals (another district, another teacher, root, no teacher of record) are in tests/platform/goalEvidenceCallable.test.mjs.') },
  // A class's goal cycle: behind studentGoals AND the goal cycles switch (functions/shared/goalCycles.mjs), both off.
  getClassGoalCycle: { module: 'mathPathFunctions.js', ...notYetDriven('Takes classId. Behind studentGoals, off for every district: every caller, district A\'s own teacher included, is refused (failed-precondition) before anything is read, so no owner can be the control. Turned on (with stamping and the goal cycles switch on), drive it with A.class. Its own refusals (another district, another teacher, an administrator, a student) are in tests/integration/goalCycles.test.mjs.') },
  saveClassGoalCycle: { module: 'mathPathFunctions.js', ...notYetDriven('Takes classId. Behind studentGoals, off for every district: every caller is refused (failed-precondition) before anything is read or written, so no owner can be the control. Turned on (with stamping and the goal cycles switch on), drive it with A.class. Its own refusals are in tests/integration/goalCycles.test.mjs.') },
  getMyGoalCycle: { module: 'mathPathFunctions.js', ...noRecordId('The caller\'s own class cycle and own goal in it; takes no record id (behind studentGoals and the goal cycles switch, off).') },
  setMyCycleGoal: { module: 'mathPathFunctions.js', ...noRecordId('Sets the caller\'s own goal in their own class\'s cycle; takes no record id (behind studentGoals and the goal cycles switch, off).') },
  conferOnClassGoal: { module: 'mathPathFunctions.js', ...notYetDriven('Takes classId and studentId. Behind studentGoals, off for every district: every caller, district A\'s own teacher included, is refused (failed-precondition) before anything is read or written, so no owner can be the control. Turned on (with stamping and the goal cycles switch on), drive it with A.class and A.student. Its own refusals (another district, another teacher, an administrator, a student, a student of another class) are in tests/integration/goalConferring.test.mjs.') },
  reflectOnMyGoal: { module: 'mathPathFunctions.js', ...noRecordId('The caller\'s own look back on their own goal; a goal id that is not the caller\'s is refused (tests/integration/goalConferring.test.mjs) (behind studentGoals and the goal cycles switch, off).') },
  getClassGoalProgress: { module: 'mathPathFunctions.js', ...notYetDriven('Takes classId and, optionally, cycleId. Behind studentGoals, off for every district: every caller, district A\'s own teacher included, is refused (failed-precondition) before anything is read, so no owner can be the control. Turned on (with stamping and the goal cycles switch on), drive it with A.class. Its own refusals (another district, another teacher, an administrator, a student, a cycle of another class) are in tests/integration/goalClassProgress.test.mjs.') },
  resolveWeeklyPathGoalSnapshot: { module: 'mathPathFunctions.js', ...noRecordId('Freezes the caller\'s own weekly goal; takes no record id.') },
  getPathRuntimeStatus: { module: 'mathPathFunctions.js', ...noRecordId('The platform\'s Math Path release and bank counts (the root administrator); takes nothing.') },
  seedPathQuestionBank: { module: 'mathPathFunctions.js', ...noRecordId('Writes the platform\'s question bank (the root administrator); takes no district record.') },
  initializeStarterPathQuestionBank: { module: 'mathPathFunctions.js', ...noRecordId('Fills the platform\'s empty question bank (the root administrator); takes nothing.') },
  refreshBuiltInCoursePathBank: { module: 'mathPathFunctions.js', ...noRecordId('Refreshes the platform\'s course banks (the root administrator); takes nothing.') },
  refreshReleasedAsvabPathBank: { module: 'mathPathFunctions.js', ...noRecordId('Refreshes the platform\'s ASVAB bank (the root administrator); takes nothing.') },
  refreshReleasedCcmrPathBanks: { module: 'mathPathFunctions.js', ...noRecordId('Refreshes the platform\'s SAT, ACT and TSIA2 banks (the root administrator); takes nothing.') },
  rebuildPathCoverage: { module: 'mathPathFunctions.js', ...noRecordId('Rebuilds the platform\'s bank coverage (the root administrator); takes course names only.') },
  diagnosePathSkill: { module: 'mathPathFunctions.js', ...noRecordId('Reports the platform bank\'s coverage of a skill (the root administrator); takes a skill key.') },
  withdrawQuestionFromPathBank: { module: 'mathPathFunctions.js', ...noRecordId('Takes a platform bank document\'s id (one bank for every district), not a district\'s record; the root administrator\'s since the owner approved it (2026-12-11; it was open to any teacher).') },
  removeTestQuestionsFromPathBank: { module: 'mathPathFunctions.js', ...noRecordId('Takes the secure Tests\' questions out of the platform\'s bank (the root administrator); takes a count only.') },
  hydrateAssignmentCcmr: { module: 'mathPathFunctions.js', ...noRecordId('Takes an assignment OBJECT the caller is editing, not an id; ranks bundled practice items for it.') },
  promoteQuestionToPathBank: { module: 'mathPathFunctions.js', ...noRecordId('Retired: refuses every caller (failed-precondition, assignment-path-promotion-retired).') },

  // ---- accountsFunctions.js: classes, students, sign-in and teacher access ----
  // The destructive calls aim only at district A records made for them (a student to delete, a second teacher who
  // never signed in): none reaches the harness's own sign-in accounts.
  listClasses: { module: 'accountsFunctions.js', ...drive({ takes: [], data: () => ({}), note: 'Takes nothing and lists classes: driven because a listing can hand back another district\'s records.' }) },
  listClassJoinCodes: { module: 'accountsFunctions.js', ...drive({ takes: [], data: () => ({}), note: 'Takes nothing and lists join codes: driven because a listing can hand back another district\'s records.' }) },
  listSignInAccess: { module: 'accountsFunctions.js', ...drive({ takes: [], data: () => ({}), note: 'Takes nothing and lists students\' and classes\' sign-in access: driven because a listing can hand back another district\'s records.' }) },
  resetStudentPasscode: { module: 'accountsFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.student }) }) },
  unlinkStudentAccount: { module: 'accountsFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.student }) }) },
  issueClassJoinCode: { module: 'accountsFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class }) }) },
  setStudentAssignmentControls: { module: 'accountsFunctions.js', ...drive({
    takes: ['assignmentId', 'classId', 'studentIds'],
    data: (A) => ({ assignmentId: A.assignment, classId: A.class, studentIds: [A.student], change: { kind: 'excused', value: true } }),
  }) },
  setStudentSisId: { module: 'accountsFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.student, sisStudentId: '7654321' }) }) },
  setStudentName: { module: 'accountsFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.student, firstName: 'Aurora', lastName: 'Alphaworth' }) }) },
  studentSignIn: { module: 'accountsFunctions.js', ...drive({
    takes: ['studentId', 'classCode'],
    prepare: ({ call, A }) => call('issueClassJoinCode', { classId: A.class }),
    data: (A, issued) => ({ studentId: A.student, classCode: issued?.code, passcode: '4826' }),
    note: 'Open to anyone signed in or not: the class\'s join code is the secret. Every caller is handed district A\'s code (issued first by A\'s teacher), so this measures what the code alone allows.',
  }) },
  createStudentAccount: { module: 'accountsFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ studentId: '7000001', firstName: 'Nova', lastName: 'Newcomb', classId: A.class }), ...ADMIN_TOOL }) },
  assignStudentToTeacher: { module: 'accountsFunctions.js', ...drive({ takes: ['studentId', 'teacherEmail'], prepare: outOfClass, data: (A) => ({ studentId: A.student, teacherEmail: A.teacherEmail, classPeriod: '1' }), ...ADMIN_TOOL }) },
  saveClass: { module: 'accountsFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, name: 'District A Algebra, renamed' }), ...ADMIN_TOOL }) },
  setClassStatus: { module: 'accountsFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, action: 'archive' }), ...ADMIN_TOOL }) },
  setStudentClass: { module: 'accountsFunctions.js', ...drive({ takes: ['studentId', 'classId'], data: (A) => ({ studentId: A.student, classId: A.noticeClass }), ...ADMIN_TOOL }) },
  setStudentAccountStatus: { module: 'accountsFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.student, active: false }), ...ADMIN_TOOL }) },
  setTeacherAccess: { module: 'accountsFunctions.js', ...drive({ takes: ['email'], data: (A) => ({ email: A.secondTeacherEmail, active: false }), ...ADMIN_TOOL }) },
  setAssignmentRepairerAccess: { module: 'accountsFunctions.js', ...drive({ takes: ['email'], data: (A) => ({ email: A.secondTeacherEmail, enabled: true }), ...ADMIN_TOOL }) },
  permanentlyDeleteStudent: { module: 'accountsFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.doomedStudent, confirmation: `DELETE ${A.doomedStudent}` }), ...ADMIN_TOOL }) },
  combineStudentAccounts: { module: 'accountsFunctions.js', ...drive({
    takes: ['keepStudentId', 'retireStudentId'],
    data: (A) => ({ keepStudentId: A.student, retireStudentId: A.duplicateStudent, districtId: '1234567' }),
    ...ADMIN_TOOL, note: 'The platform administrator\'s tool (the administrator is the control). A dry run (the default): it plans the merge and writes nothing.',
  }) },
  resolveSignedInRole: { module: 'accountsFunctions.js', ...noRecordId('Resolves the caller\'s own role from their own records; takes nothing.') },
  listAdminAuditLog: { module: 'accountsFunctions.js', ...noRecordId('The platform\'s audit log (the root administrator); takes a limit only.') },
  migrateClassesFromPeriods: { module: 'accountsFunctions.js', ...noRecordId('A platform migration over every roster row (the root administrator); takes no record id.') },
  backfillRecordAuthorization: { module: 'accountsFunctions.js', ...noRecordId('A platform backfill over every roster row (the root administrator); takes no record id.') },
  migrateAssignmentPrivacy: { module: 'accountsFunctions.js', ...noRecordId('A platform migration over every assignment (the root administrator); takes no record id.') },
  setAssignmentReadScope: { module: 'accountsFunctions.js', ...noRecordId('A platform switch for how students read assignments (the root administrator); takes no record id.') },
  migrateStudentAssignmentOverrides: { module: 'accountsFunctions.js', ...noRecordId('A platform migration of every assignment\'s overrides (the root administrator); takes no record id.') },
  setAssignmentOverrideStorage: { module: 'accountsFunctions.js', ...noRecordId('A platform switch for where overrides are stored (the root administrator); takes no record id.') },
  resetPreproductionTestData: { module: 'accountsFunctions.js', ...noRecordId('Resets the whole pre-production project (the root administrator); takes no record id.') },
  lockPreproductionResetForProduction: { module: 'accountsFunctions.js', ...noRecordId('Locks that reset for good (the root administrator); takes no record id.') },

  // ---- testCycleFunctions.js: secure practice tests, and the Test Cycle (Test, release, Corrections) ----
  createSecureExamSession: { module: 'testCycleFunctions.js', ...drive({ takes: ['studentId'], data: (A) => ({ studentId: A.student, examType: 'tsia2', questionCount: 1 }) }) },
  startSecureExamSession: { module: 'testCycleFunctions.js', ...drive({ takes: ['examSessionId'], prepare: practiceTest('created'), data: (A, e) => ({ examSessionId: e?.examSessionId }) }) },
  issueSecureExamQuestion: { module: 'testCycleFunctions.js', ...drive({ takes: ['examSessionId'], prepare: practiceTest('started'), data: (A, e) => ({ examSessionId: e?.examSessionId, position: 0 }) }) },
  saveSecureExamDraft: { module: 'testCycleFunctions.js', ...drive({
    takes: ['examSessionId', 'questionInstanceId'], prepare: practiceTest('issued'),
    data: (A, e) => ({ examSessionId: e?.examSessionId, questionInstanceId: e?.questionInstanceId, responsePayload: { responses: { answer: '1' } } }),
  }) },
  submitSecureExamResponse: { module: 'testCycleFunctions.js', ...drive({
    takes: ['examSessionId', 'questionInstanceId'], prepare: practiceTest('issued'),
    data: (A, e) => ({ examSessionId: e?.examSessionId, questionInstanceId: e?.questionInstanceId, submissionId: 'iso-exam-submission-1', responsePayload: { responses: { answer: '0' } } }),
  }) },
  recordSecureExamIntegrityEvent: { module: 'testCycleFunctions.js', ...drive({
    takes: ['examSessionId'], prepare: practiceTest('created'), data: (A, e) => ({ examSessionId: e?.examSessionId, eventId: 'iso-event-0001', type: 'tab_switch' }),
  }) },
  finalizeSecureExam: { module: 'testCycleFunctions.js', ...drive({ takes: ['examSessionId'], prepare: practiceTest('started'), data: (A, e) => ({ examSessionId: e?.examSessionId }) }) },
  getStudentSecureExamReview: { module: 'testCycleFunctions.js', ...drive({ takes: ['examSessionId'], prepare: practiceTest('submitted'), data: (A, e) => ({ examSessionId: e?.examSessionId }) }) },
  proctorExamAction: { module: 'testCycleFunctions.js', ...drive({ takes: ['examSessionId'], prepare: practiceTest('started'), data: (A, e) => ({ examSessionId: e?.examSessionId, action: 'lock' }) }) },
  attachTestCycleContract: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment, ...TEST_CYCLE_CONTRACT }) }) },
  preflightTestCycleAssignment: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.testCycle }) }) },
  previewTestCycleSecureItems: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.testCycle }) }) },
  gradeTestCyclePreviewItem: { module: 'testCycleFunctions.js', ...drive({
    takes: ['previewItemId'],
    prepare: ({ call, A }) => call('previewTestCycleSecureItems', { assignmentId: A.testCycle }),
    data: (A, preview) => ({ previewItemId: preview?.items?.[0]?.previewItemId, responsePayload: { responses: { answer: '0' } } }),
    note: 'A preview item names the teacher who previewed it: only that teacher may check it.',
  }) },
  assignTestCycleSessions: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.testCycle }) }) },
  releaseTestCycleAnswers: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.testCycle, stage: 'test', confirmed: [`${A.student}#1.1`] }) }) },
  teacherTestCycleAction: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId', 'studentId'], data: (A) => ({ assignmentId: A.testCycle, studentId: A.student, action: 'waiveReview' }) }) },
  listTeacherTestCycleRecords: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.testCycle }) }) },
  getTeacherTestCyclePlans: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId', 'studentId'], data: (A) => ({ assignmentId: A.testCycle, studentId: A.student }) }) },
  releaseTestCycleResults: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], prepare: courseTest('submitted'), data: (A) => ({ assignmentId: A.testCycle, stage: 'test' }) }) },
  updateTestCyclePolicy: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.testCycle, policy: { passingScore: 75 } }) }) },
  updateTestCycleAudience: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId', 'addClassIds'], data: (A) => ({ assignmentId: A.testCycle, addClassIds: [A.noticeClass] }) }) },
  updateTestCycleAvailability: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId', 'classId'], data: (A) => ({ assignmentId: A.testCycle, action: 'clearClassWindows', classId: A.class }) }) },
  adjustTestCycleGrade: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId', 'studentId'], data: (A) => ({ assignmentId: A.testCycle, studentId: A.student, source: 'manual', grade: 80, note: 'isolation check' }) }) },
  setTestCycleReducedItems: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId', 'studentId'], data: (A) => ({ assignmentId: A.testCycle, studentId: A.student, excusedSlotIds: [] }) }) },
  runTestCycleBulkAction: { module: 'testCycleFunctions.js', ...drive({
    takes: ['assignmentId', 'classId'], data: (A) => ({ assignmentId: A.testCycle, action: 'waiveReview', operationId: 'iso-a-op-0001', scope: { kind: 'class', classId: A.class } }),
  }) },
  getTestItemAnalysis: { module: 'testCycleFunctions.js', ...notYetDriven('Takes assignmentId (and a classId of the caller\'s own). Behind recommendations, off for every district: every caller, district A\'s own teacher included, is refused (failed-precondition) before anything is read, so no owner can be the control. Turned on, drive it as listTeacherTestCycleRecords, after A\'s course test is released. Its own scoping (own classes, own district, released only) is in tests/platform/testItemAnalysisCallable.test.mjs.') },
  getTestCycleOperation: { module: 'testCycleFunctions.js', ...drive({
    takes: ['assignmentId', 'operationId'],
    prepare: ({ call, A }) => call('runTestCycleBulkAction', { assignmentId: A.testCycle, action: 'waiveReview', operationId: 'iso-a-op-0002', scope: { kind: 'class', classId: A.class } }),
    data: (A) => ({ assignmentId: A.testCycle, operationId: 'iso-a-op-0002' }),
  }) },
  getStudentTestCycle: { module: 'testCycleFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.testCycle }) }) },
  issueTestCycleCorrectionQuestion: { module: 'testCycleFunctions.js', ...drive({
    takes: ['assignmentId', 'correctionId'], prepare: courseTest('corrections'), data: (A, c) => ({ assignmentId: A.testCycle, correctionId: c?.correctionId }),
  }) },
  submitTestCycleCorrectionResponse: { module: 'testCycleFunctions.js', ...drive({
    takes: ['assignmentId', 'correctionId', 'questionInstanceId'], prepare: courseTest('correctionIssued'),
    data: (A, c) => ({ assignmentId: A.testCycle, correctionId: c?.correctionId, questionInstanceId: c?.questionInstanceId, responsePayload: { responses: { answer: '0' } } }),
  }) },
  listStudentSecureExamSessions: { module: 'testCycleFunctions.js', ...noRecordId('The caller\'s own secure exam sessions; takes nothing.') },
  listProctorExamSessions: { module: 'testCycleFunctions.js', ...noRecordId('The sessions of the caller\'s own classes, or that the caller set; takes an exam type only.') },
  preflightTestCycleCandidate: { module: 'testCycleFunctions.js', ...noRecordId('Checks an assignment OBJECT the caller is editing, not an id (one that names a secure test reference is owner-checked).') },

  // ---- gradingFunctions.js: submissions, grades, Recovery, persistence, Grade Transfer and TEAMS ----
  ingestStudentSubmissions: { module: 'gradingFunctions.js', ...drive({ takes: ['submissions[].assignmentId'], data: (A) => ({ submissions: [warmUpAnswer(A, 'iso-act-0001')] }) }) },
  recordClosedPractice: { module: 'gradingFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.lateAssignment }) }) },
  loadMyReviewWork: { module: 'gradingFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.lateAssignment, latePass: 'seeSolutions' }) }) },
  reconcileAssignmentActivityProjection: { module: 'gradingFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment }) }) },
  advanceSectionRecovery: { module: 'gradingFunctions.js', ...drive({ takes: ['assignmentId'], data: (A) => ({ assignmentId: A.assignment, section: 'warmup', action: 'status' }) }) },
  resolveHeldSectionRecovery: { module: 'gradingFunctions.js', ...drive({ takes: ['studentId', 'assignmentId'], data: (A) => ({ studentId: A.student, assignmentId: A.assignment, section: 'warmup', action: 'keepOriginal', note: 'Keeping the original score.' }) }) },
  inspectStudentResponse: { module: 'gradingFunctions.js', ...drive({ takes: ['studentId', 'assignmentId'], prepare: answerWarmUp, data: (A) => ({ studentId: A.student, assignmentId: A.assignment, questionIndex: 0 }) }) },
  overrideStudentResponseGrade: { module: 'gradingFunctions.js', ...drive({ takes: ['studentId', 'assignmentId'], prepare: answerWarmUp, data: (A) => ({ studentId: A.student, assignmentId: A.assignment, questionIndex: 0, action: 'grantFullCredit', reason: 'Equivalent answer accepted by teacher' }) }) },
  overrideStudentAssignmentGrade: { module: 'gradingFunctions.js', ...drive({ takes: ['studentId', 'assignmentId'],
    data: (A) => ({
      studentId: A.student, assignmentId: A.assignment, action: 'issueZero', reasonCode: 'cellPhoneUse', note: 'Phone out during the lesson.',
      academicIntegrityConsequence: { scope: 'assignment', teacherConfirmed: true, incidentReason: 'cellPhoneUse', participantRole: 'individual' },
    }), }) },
  applyStudentAttendanceExtension: { module: 'gradingFunctions.js', ...drive({ takes: ['classId', 'studentId', 'assignmentId'], data: (A) => ({ classId: A.class, studentId: A.student, assignmentId: A.assignment, proposedLateDueAtMs: Date.now() + 7 * 86400000 }) }) },
  loadStudentCaseEvidence: { module: 'gradingFunctions.js', ...drive({ takes: ['studentId', 'assignmentIds'], data: (A) => ({ studentId: A.student, assignmentIds: [A.assignment], fromMs: Date.now() - 30 * 86400000, toMs: Date.now() }) }) },
  resolveStudentPersistenceHold: { module: 'gradingFunctions.js', ...drive({ takes: ['studentId', 'assignmentId', 'classId'], data: (A) => ({ studentId: A.student, assignmentId: A.assignment, classId: A.class, reason: 'Lost device', acknowledgedWorked: 2, acknowledgedCanonicalAttempted: 0 }) }) },
  sweepStudentResponseCheckpoints: { module: 'gradingFunctions.js', ...drive({ takes: ['assignmentId', 'classId'], data: (A) => ({ assignmentId: A.assignment, classId: A.class }) }) },
  getStudentPersistenceRecoveryReport: { module: 'gradingFunctions.js', ...drive({ takes: ['assignmentId', 'classId'], data: (A) => ({ assignmentId: A.assignment, classId: A.class }) }) },
  listClassTechniqueStages: { module: 'gradingFunctions.js', ...drive({ takes: ['assignmentId', 'classId'], data: (A) => ({ assignmentId: A.assignment, classId: A.class }), note: 'Refused to everyone while CALCULATOR_TECHNIQUES is off (as shipped), before it reads anything.' }) },
  applyWorkspaceDraftRecovery: { module: 'gradingFunctions.js', ...drive({ takes: ['assignmentId', 'classId'], data: (A) => ({ assignmentId: A.assignment, classId: A.class }), note: 'A dry run (the default): it reports what it would recover and writes nothing.' }) },
  reviewLateAnswers: { module: 'gradingFunctions.js', ...drive({ takes: ['classIds', 'studentIds'], data: (A) => ({ action: 'list', classIds: [A.class], studentIds: [A.student] }), note: 'The list; deciding needs an answer that arrived late (callableBoundaries/lateArrivals.test.mjs).' }) },
  listGradeTransferState: { module: 'gradingFunctions.js', ...drive({ takes: ['classIds'], data: (A) => ({ classIds: [A.class] }) }) },
  persistGradeTransferSnapshot: { module: 'gradingFunctions.js', ...drive({ takes: ['snapshot.classId', 'snapshot.assignmentId'], data: (A) => ({ snapshot: transferSnapshot(A, 'transfer_isoA0001') }) }) },
  confirmGradeTransferUploaded: { module: 'gradingFunctions.js', ...drive({ takes: ['transferId'], prepare: ({ call, A }) => call('persistGradeTransferSnapshot', { snapshot: transferSnapshot(A, 'transfer_isoA0002') }), data: () => ({ transferId: 'transfer_isoA0002' }) }) },
  setTeamsSyncSections: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, sections: [{ sectionRef: 'iso-a-section' }] }) }) },
  publishTeamsSyncTargets: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, targets: [teamsTarget(A)] }) }) },
  getTeamsSyncMirror: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class }) }) },
  getTeamsSyncState: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class }) }) },
  teamsSyncStep: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, dryRun: true, readbacks: {} }) }) },
  setTeamsSyncSelection: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, mode: 'all' }) }) },
  setTeamsSyncRoute: { module: 'gradingFunctions.js', ...drive({ takes: ['classId', 'targetKey'], prepare: publishTarget, data: (A) => ({ classId: A.class, targetKey: teamsTarget(A).key, post: 'zero' }) }) },
  setTeamsSyncCategory: { module: 'gradingFunctions.js', ...drive({ takes: ['classId', 'targetKey'], prepare: publishTarget, data: (A) => ({ classId: A.class, targetKey: teamsTarget(A).key, category: 'Test' }) }) },
  setTeamsSyncRemoval: { module: 'gradingFunctions.js', ...drive({ takes: ['classId', 'targetKey'], prepare: publishTarget, data: (A) => ({ classId: A.class, action: 'remove', targetKey: teamsTarget(A).key }) }) },
  setTeamsSyncMatches: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, matches: [] }) }) },
  setTeamsSyncMakeupRule: { module: 'gradingFunctions.js', ...drive({ takes: ['classId', 'rule.options[].assignmentId'], data: (A) => ({ classId: A.class, columns: [{ sectionRef: 'iso-a-section', columnId: 'C1' }], rule: { options: [{ assignmentId: A.assignment, section: 'classwork' }], effect: 'link' } }) }) },
  setTeamsSyncMakeup: { module: 'gradingFunctions.js', ...drive({ takes: ['classId', 'assignmentId'], data: (A) => ({ classId: A.class, columns: [{ sectionRef: 'iso-a-section', columnId: 'C1' }], assignmentId: A.assignment }) }) },
  setTeamsSyncPracticePass: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, limit: 2 }) }) },
  setTeamsLongGameNotices: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, on: false }) }) },
  postTeamsReportCards: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class, reportCards: { 'iso-a-section': { headers: ['MP1'], rows: [{ id: '1234567', group: 'Scheduled Students', cells: ['85'] }] } } }) }) },
  getClassTeamsOutlook: { module: 'gradingFunctions.js', ...drive({ takes: ['classId'], data: (A) => ({ classId: A.class }) }) },
  getStudentTeamsGrades: { module: 'gradingFunctions.js', ...drive({ takes: ['classId', 'studentId'], data: (A) => ({ classId: A.class, studentId: A.student }) }) },
  familyOutreach: { module: 'gradingFunctions.js', ...drive({ takes: ['classId', 'studentIds'], data: (A) => ({ action: 'draft', classId: A.class, studentIds: [A.student], purpose: 'plan' }), note: 'Drafts only: the draft action writes no message; sending queues for the teacher\'s own browser extension.' }) },
  reviewRetroactiveAccommodation: { module: 'gradingFunctions.js', ...drive({ takes: ['studentId', 'assignmentIds'],
    data: (A) => ({
      studentId: A.student, action: 'preview', assignmentIds: [A.lateAssignment],
      input: { percent: 20, effectiveDate: '2026-01-01', fromDate: '2026-01-01', toDate: '2026-12-31', sourceDescriptor: '504 plan', appliesTo: ['classwork'] },
    }),
    note: 'A preview (writes nothing); approving takes the preview\'s token.', }) },
  requestMyTeamsSend: { module: 'gradingFunctions.js', ...notYetDriven('Takes classId and an item key (the student\'s own class). An item a student may ask to send needs a closed published target, reviewed matches and the TEAMS copy\'s columns, read through a per-instance cache of the class\'s TEAMS copy (60 s) that would serve the previous call\'s world; the harness does not build that yet.') },
  getMyTeamsGrades: { module: 'gradingFunctions.js', ...noRecordId('The caller\'s own TEAMS grades (the student is the caller; another class named in a what-if is ignored).') },
  loadMyExtensionReasons: { module: 'gradingFunctions.js', ...noRecordId('The caller\'s own attendance extensions; takes nothing.') },
  reportStudentDeviceQueue: { module: 'gradingFunctions.js', ...noRecordId('The caller\'s own device\'s queue of unsent work; takes a device id the caller names.') },
});

/** Domain modules not reached yet, smallest first, each callable by name. */
export const PENDING_MODULES = Object.freeze({
});
