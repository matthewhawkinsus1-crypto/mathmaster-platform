/*
 * firebase/functions stand-in. Callables the teacher workflow depends on are
 * implemented against the in-memory store with the same contracts the real
 * Cloud Functions enforce (Grade Transfer snapshots are immutable and
 * idempotent by transferId, upload confirmation only stamps once).
 *
 * ANY OTHER CALLABLE FAILS, LOUDLY. It used to resolve `{}`, which every
 * caller reads as "nothing to report" — so a screen whose callable the
 * harness never implemented looked like a screen with nothing in it, and a
 * broken path passed. Now it rejects the way Firebase does for a function
 * that is not deployed (`functions/unimplemented`), logs a console error, and
 * is recorded in `window.__mmHarness.unimplementedCalls`, which every journey
 * reports as a finding. Give the harness a fake when a journey needs one.
 */
import { extensionReasonsByAssignment } from '../../../functions/shared/extensionReasons.mjs';
import { collapsedQuestionRepairs, emptiedRecordsOf, lessonWithRepairs } from '../../../functions/shared/collapsedQuestionRepair.mjs';
import { arrayRemove, deleteField, harnessStore, recordHarnessCallable, Timestamp } from './fakeFirestore.js';
import { TEACHER_EMAIL as FIXTURE_TEACHER_EMAIL } from './fixture.js';
import { teachingSettings } from './fakeTeachingSettings.js';
import {
  DisciplineInputError,
  disciplineDateKey,
  formStudentName,
  isVoidedIncident,
  normalizeViolationInput,
  normalizePrincipalReportStudents,
} from '../../../functions/shared/disciplineTracker.mjs';
import {
  FamilyMessageError,
  claimFamilyMessage,
  districtIdOf,
  familyMessageDraft,
  familyMessageKey,
  familyMessageView,
  messagingGate,
  normalizeMessagingSettings,
  parentContactForFamilyMessage,
  planFamilyMessageQueue,
  releaseFamilyMessage,
  reportFamilyMessage,
  startFamilyMessageSend,
  teacherFamilyMessageAction,
} from '../../../functions/shared/familyMessages.mjs';
import {
  TeamsSyncInputError,
  applyTeamsRemovalBatch,
  applyTeamsRemovalRequest,
  isTeamsRemovalBatch,
  normalizeTeamsRemovalBatchRequest,
  normalizeTeamsMatchRequest,
  normalizeTeamsRemovalRequest,
  normalizeTeamsSections,
  normalizeTeamsTargets,
  teamsRosterIndex,
  teamsSyncStep as runTeamsSyncStep,
  normalizeTeamsSelectionRequest,
  parseTeamsMirror,
  serializeTeamsMirror,
  parseTeamsGradebookCopy,
  serializeTeamsGradebookCopy,
  teamsSelectionState,
  TEAMS_SEND_ONCE_MS,
  activeTeamsSendOnce,
  applyTeamsMakeupRequest,
  normalizeTeamsMakeupRequest,
  normalizeTeamsRouteRequest,
  applyTeamsRouteRequest,
  teamsExtraCreditWritesOn,
  teamsRoutesInForce,
  teamsRouteState,
  normalizeTeamsSendOnceRequest,
  teamsMakeupState,
  TeamsMakeupRuleError,
  applyTeamsMakeupRuleRequest,
  normalizeTeamsMakeupRuleRequest,
  teamsMakeupLinkState,
  teamsMakeupRuleState,
  TeamsPracticePassError,
  applyTeamsPracticePassGrades,
  teamsPracticePassActiveUses,
  normalizeTeamsPracticePassRequest,
  teamsPracticePassState,
} from '../../../functions/shared/teamsSyncServer.mjs';
import {
  ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION,
  OVERRIDE_CHANGE,
  OVERRIDE_MIGRATION_ID,
  OVERRIDE_STORAGE_FLAG,
  PLATFORM_MIGRATIONS_COLLECTION,
  STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION,
  TEACHER_EXTENSION_CHANGE,
  buildAssignmentOverrideArchive,
  legacyStudentIds,
  overrideAuthorizationContext,
  planSharedAssignmentStrip,
  planSharedCopyWrites,
  planStudentAbsorption,
  planStudentOverrideChange,
  resolveOverrideStorageMode,
  resolveStudentDeadlines,
  resolveStudentOverride,
  studentAssignmentOverrideId,
} from '../../../functions/shared/studentAssignmentOverrides.mjs';
import { teacherExtensionProblem } from '../../../functions/shared/teacherExtension.mjs';
import {
  RESTORE_CONFIRMATION,
  STRIP_CONFIRMATION,
  evaluateRetirementReadiness,
  hostingCutoverEvidence,
  retirementRefusal,
} from '../../../functions/shared/overrideRetirementGate.mjs';
import {
  authorizeCaseEvidenceCaller, buildCaseEvidenceResponse, validateCaseEvidenceRequest,
} from '../../../functions/shared/caseReviewEvidence.mjs';
import {
  ConductEvidenceInputError, buildConductEvidenceResponse, validateConductEvidenceRequest,
} from '../../../functions/shared/conductEvidence.mjs';
import { workspaceDraftDocumentId } from '../../../functions/shared/workspaceDraftSchema.mjs';
import { CRASH_REPORTING_FLAG, resolveCrashReportingMode } from '../../../functions/shared/crashReport.mjs';
import { explainStudentChallengeRewards } from '../../../functions/shared/rewardDiagnostics.mjs';
import {
  STUDENT_IDENTITY_FIELDS, TEACHER_ROSTER_SELECT_FIELDS,
  buildTeacherRosterSummaryRow, compareStudentIdentities, validateStudentNameInput,
} from '../../../functions/shared/studentIdentity.mjs';
import {
  districtIdChangeRecord, districtStudentIdVariants, findDistrictStudentIdConflict,
  mayChangeStudentDistrictId, validateDistrictStudentIdInput,
} from '../../../functions/shared/studentDistrictId.mjs';
import { runSectionRecoveryAction } from '../../../functions/shared/sectionRecoveryActions.mjs';
import { collectWeeklyPathSessions, weeklyCompletionWindow } from '../../../functions/shared/weeklyPathCompletion.mjs';
import { freezeWeeklyPathGoalProposal, weeklySessionsForClass } from '../../../functions/shared/weeklyPathSlotAuthority.mjs';
import { buildWeeklyPathHistory } from '../../../functions/shared/weeklyPathHistory.mjs';
import { classworkGradeProjection, evaluateClassworkCompletionRule } from '../../../functions/shared/assignmentProjections.mjs';
import { toCanonicalKey, toDisplayCode } from '../../../src/utils/teksUtils.js';
import {
  HELD_RECOVERY_ACTION, applyHeldRecoveryResolution, heldRecoveryActionsFor, heldRecoveryItemIds, isHeldRecoveryAction,
} from '../../../functions/shared/sectionRecoveryResolution.mjs';
import { buildRecoveryReplacementItems } from '../../../functions/shared/sectionRecoveryPlan.mjs';
import { recoveryContextFor } from './recoveryFixture.js';
import { ingestStudentSubmissions as ingestLikeTheServer } from './fakeServer.js';
import { adminScreenHandlers, classroomCourseMappings } from './fakeAdminScreens.js';
import { OUTLOOK_NOTHING } from '../../../functions/shared/classTeamsOutlook.mjs';
import { LATE_PASS_STAYS_CLOSED, latePassSectionsSentence, latePassTimeWords } from '../../../functions/shared/latePass.mjs';
import { buildClassTeamsOutlookFixture, buildStudentTeamsGradesFixture } from '../../platform/fixtures/classTeamsOutlook.mjs';
import { withLongGameForStudent, withLongGameOutlook } from '../../platform/fixtures/longGame.mjs';
import { DEMO_SCHOOL, DEMO_TEACHER } from './demoSchool.js';
import { DEMO_ADMINISTRATOR, DEMO_ADMINISTRATOR_PAGE } from './demoDistrict.js';
import { administratorHandlers, administratorTeacherRows } from './fakeAdministrator.js';

// Who is calling: the fixture's teacher, or on the demo school's administrator page its administrator, who is no
// class's teacher of record, so what only a class's own teacher may change is refused them as the server refuses it.
const TEACHER_EMAIL = DEMO_ADMINISTRATOR_PAGE ? DEMO_ADMINISTRATOR.email : FIXTURE_TEACHER_EMAIL;

const iso = (value) => (value instanceof Timestamp ? value.toDate().toISOString() : value || null);
const harness = (typeof window !== 'undefined' && (window.__mmHarness = window.__mmHarness || {})) || {};
const lower = (value) => String(value ?? '').trim().toLowerCase();
const rejection = (code, message) => Object.assign(new Error(`${code}: ${message}`), { code: `functions/${code}` });
// The signed-in student, as fakeAuth.js signs one in (`?as=student&studentId=`,
// or the next account on a shared device, __mmHarnessAuth.signInStudent).
const signedInStudentId = () => {
  const auth = typeof window !== 'undefined' ? window.__mmHarnessAuth : null;
  if (auth) return auth.currentStudentId();
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  return params.get('as') === 'student' ? (params.get('studentId') || '910002') : null;
};
const requireStudent = () => {
  const studentId = signedInStudentId();
  if (!studentId) throw rejection('permission-denied', 'A student session is required.');
  return studentId;
};
// The TEAMS sync's input errors answer invalid-argument, as on the server.
const teamsSyncHarnessInput = (fn) => {
  try {
    return fn();
  } catch (error) {
    if (error instanceof TeamsSyncInputError || error instanceof TeamsMakeupRuleError) throw rejection('invalid-argument', error.message);
    throw error;
  }
};

// The class's teacher of record (the harness teacher) or a refusal, as the
// server's requireClassTeacher decides.
const requireClassTeacher = (classId) => {
  const cls = String(classId || '').trim();
  if (!cls) throw rejection('invalid-argument', 'classId is required.');
  const record = harnessStore.get(`classes/${cls}`);
  if (!record) throw rejection('not-found', 'That class no longer exists.');
  if (lower(record.teacherOfRecord) !== lower(TEACHER_EMAIL)) throw rejection('permission-denied', 'Only the teacher of record for this class can change this.');
  return cls;
};
// The TEAMS outlook's synthetic class, as this harness class (see the fakes).
const teamsOutlookMode = () => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('teamsOutlook'));
const longGameMode = () => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('longGame'));
const teamsOutlookCalls = () => (typeof window === 'undefined' ? [] : (window.__mmTeamsOutlookCalls ||= []));
// `&teamsOutlook=passes`: the same class with a lesson two students missed,
// and "With passes" (the fixture's `passes`).
const teamsOutlookSchool = (classId) => ({
  now: Date.now(), classId, className: harnessStore.get(`classes/${classId}`)?.name || 'Algebra I — Period 1',
  work: { lesson1: 'a-lastweek', lesson2: 'a-today', makeup: 'a-yesterday' },
  passes: teamsOutlookMode() === 'passes',
});
// The documents of a top-level collection whose fields match.
const documentsWhere = (collectionName, fields) => harnessStore.paths(`${collectionName}/`)
  .filter((path) => path.split('/').length === 2)
  .map((path) => ({ id: path.split('/')[1], ...harnessStore.get(path) }))
  .filter((entry) => Object.entries(fields).every(([key, value]) => entry[key] === value));
const plainTimes = (entry) => ({ ...entry, createdAt: iso(entry.createdAt), updatedAt: iso(entry.updatedAt) });
// Family messages: the queue's refusals as the callables give them.
const familyMessageFake = (fn) => {
  try {
    return fn();
  } catch (error) {
    if (error instanceof FamilyMessageError) throw rejection(error.code, error.message);
    throw error;
  }
};
const familyMessageRecord = (messageId) => {
  const stored = harnessStore.get(`familyMessages/${messageId}`);
  if (!stored || lower(stored.teacherOfRecord) !== lower(TEACHER_EMAIL)) throw rejection('not-found', 'That message was not found.');
  return { id: messageId, ...stored };
};
const writeFamilyContact = (message, logContact, nowMs) => {
  harnessStore.set(`parentContactLogs/familyMessage_${message.id}`, {
    ...parentContactForFamilyMessage(message, { ...logContact, nowMs }),
    createdAtServer: Timestamp.now(),
  });
  harnessStore.update(`familyMessages/${message.id}`, { parentContactId: `familyMessage_${message.id}` });
};
// Scenario knobs: fail the next N snapshot saves; make weekly Path fail like production did.
harness.failNextPersists = harness.failNextPersists || 0;
// The demo school (demoSchool.js) answers as production does now.
harness.weeklyPathFails = !['ok', 'cut'].includes(new URLSearchParams(window.location.search).get('weeklyPath')) && !DEMO_SCHOOL;
// `&weeklyPath=cut`: the answer was cut at its limit, so the teacher is told it is not whole.
harness.weeklyPathCut = new URLSearchParams(window.location.search).get('weeklyPath') === 'cut';
harness.calls = [];
harness.unimplementedCalls = [];
// The signed-in teacher is a teacher of record, not the root administrator.
// `window.__mmHarness.rootAdmin = true` widens the roster the way the real
// callable does for a root admin.
harness.rootAdmin = harness.rootAdmin === true
  || (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('rootAdmin') === '1')
  || DEMO_ADMINISTRATOR_PAGE;
// `?rosterSelect=legacy` replays the roster projection production shipped
// before the shared identity contract (PR #314's select, which had no
// googleName, and its copied row) — for reproducing the "numeric id where a
// name belongs" defect against an older client. Default: today's projection.
harness.legacyRosterSelect = new URLSearchParams(window.location.search).get('rosterSelect') === 'legacy';
const LEGACY_ROSTER_SELECT_FIELDS = ['classPeriod', 'classId', 'status', 'linkedEmail', 'assignedTeacherEmail', 'displayName', 'firstName', 'lastName', 'profile', 'sisStudentId'];
const legacyRosterRow = (studentId, data, { credential = null, linkedEmail = null } = {}) => ({
  studentId,
  firstName: data.firstName || null,
  lastName: data.lastName || null,
  displayName: data.displayName || null,
  classId: data.classId || null,
  classPeriod: data.classPeriod || 'Unassigned',
  status: data.status === 'disabled' ? 'disabled' : 'active',
  assignedTeacherEmail: data.assignedTeacherEmail || null,
  sisStudentId: data.sisStudentId || null,
  profile: data.profile && typeof data.profile === 'object' ? data.profile : {},
  hasPasscode: Boolean(credential?.hash) && credential?.resetRequired !== true,
  resetRequired: credential?.resetRequired === true,
  linkedEmail: linkedEmail || data.linkedEmail || null,
});

const callableError = (code, message) => Object.assign(new Error(message), { code: `functions/${code}` });
// A Firestore field mask over one in-memory document: only the named fields.
const selectFields = (data, fields) => Object.fromEntries(fields.filter((field) => data?.[field] !== undefined).map((field) => [field, data[field]]));
// Roster documents only: grades/{id} has subcollections (scratchpads, support
// evidence …), and their documents are not students.
const rosterPaths = () => harnessStore.paths('grades/').filter((path) => path.split('/').length === 2);
const collectionDocs = (name) => harnessStore.paths(`${name}/`).filter((path) => path.split('/').length === 2)
  .map((path) => ({ id: path.split('/')[1], data: harnessStore.get(path) || {} }));

/*
 * PRACTICE-BASED RECOVERY, AS THE TWO CALLABLES DECIDE IT.
 *
 * Both run the REAL shared modules the Cloud Functions run
 * (sectionRecoveryActions.mjs, sectionRecoveryResolution.mjs,
 * sectionRecoveryPlan.mjs) against the in-memory grades and assignment, with
 * the context built the way advanceSectionRecovery builds it (the harness has
 * no attendance events, so no excused make-up). The callables themselves —
 * authorization, transactions, the audit row — are certified against the
 * Firestore emulator in tests/integration/sectionRecoveryPlatformFailure.test.mjs.
 */
const recoveryRefusal = (error) => (error?.name === 'RecoveryTransitionError'
  ? Object.assign(new Error(error.message || error.code), { code: 'functions/failed-precondition', details: { code: error.code } })
  : error);
const writeRecoveryRecord = ({ studentId, assignmentId, section, record }) => {
  const path = `grades/${studentId}`;
  const grade = harnessStore.get(path) || {};
  const byAssignment = { ...grade.sectionRecoveryByAssignment };
  byAssignment[assignmentId] = { ...byAssignment[assignmentId], [section]: record };
  harnessStore.set(path, { ...grade, sectionRecoveryByAssignment: byAssignment });
};
// The student's stored evidence on this assignment, as advanceSectionRecovery
// reads it for the actions that deal a Practice item (targeted Recovery).
const harnessMisconceptionRecords = ({ studentId, assignmentId }) => ['evidenceEvents', 'misconceptionEvidence']
  .flatMap((collection) => harnessStore.paths(`grades/${studentId}/${collection}/`))
  .map((path) => harnessStore.get(path))
  .filter((data) => data?.source?.assignmentId === assignmentId);
const harnessRecoveryContext = ({ studentId, assignmentId, section, action = 'status' }) => {
  const stored = harnessStore.get(`assignments/${assignmentId}`);
  if (!stored) throw rejection('not-found', 'That assignment is no longer available.');
  const gradeData = harnessStore.get(`grades/${studentId}`) || {};
  return recoveryContextFor({
    misconceptionRecords: ['status', 'practice'].includes(action) ? harnessMisconceptionRecords({ studentId, assignmentId }) : null,
    assignment: { id: assignmentId, ...stored },
    gradeData,
    studentId,
    section,
    schedule: harnessStore.get('settings/classSchedule') || null,
    nowValue: Date.now(),
  });
};

/*
 * STUDENTS' PRIVATE ASSIGNMENT CONTROLS (privateControlsJourneys.mjs), on the
 * server's own pure planners (functions/shared/studentAssignmentOverrides.mjs)
 * and retirement gate (overrideRetirementGate.mjs): the same records, history
 * entries, shared-copy writes and refusals the callables in functions/index.js
 * produce — which tests/integration/studentAssignmentOverrides.test.mjs runs
 * against Firestore. `?controlsCallMs=<ms>` makes each change take that long,
 * so a second click can land while the first is on its way.
 */
const controlsCallMs = Math.max(0, Number(new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '').get('controlsCallMs')) || 0);
const FLAG_PATH = `platformFlags/${OVERRIDE_STORAGE_FLAG}`;
const PROGRESS_PATH = `${PLATFORM_MIGRATIONS_COLLECTION}/${OVERRIDE_MIGRATION_ID}`;
const recordPath = (studentId, assignmentId) => `${STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION}/${studentAssignmentOverrideId(studentId, assignmentId)}`;
const storageMode = () => resolveOverrideStorageMode(harnessStore.get(FLAG_PATH) || null);
const requireRootAdmin = () => {
  if (harness.rootAdmin !== true) throw rejection('permission-denied', 'Only the root administrator can do this.');
};
// The server's shared-copy write plan, applied the way its transaction applies it.
const applySharedWrites = (assignmentId, writes = []) => {
  if (!writes.length) return 0;
  const patch = {};
  writes.forEach((write) => {
    const key = write.path.join('.');
    if (write.op === 'delete') patch[key] = deleteField();
    else if (write.op === 'arrayRemove') patch[key] = arrayRemove(write.value);
    else patch[key] = write.value;
  });
  harnessStore.update(`assignments/${assignmentId}`, patch);
  return writes.length;
};
const authorizationFor = (studentId, existing = null) => {
  const student = harnessStore.get(`grades/${studentId}`) || {};
  const classRecord = student.classId ? { classId: student.classId, ...harnessStore.get(`classes/${student.classId}`) } : null;
  return overrideAuthorizationContext({ existing, studentId, classRecord, student });
};
const MIGRATION_COUNTERS = [
  'assignmentsScanned', 'assignmentsWithSharedStudentData', 'sharedStudentEntries', 'recordsCreated', 'recordsUpdated',
  'recordsUnchanged', 'recordsConfirmedPrivate', 'auditCopiesCreated', 'assignmentsStripped', 'assignmentsAlreadyClean',
  'assignmentsAwaitingAbsorption', 'studentsAwaitingAbsorption', 'archivesToWrite', 'archivesWritten',
  'assignmentsRestored', 'sharedWritesRestored',
];

const handlers = {
  // The content upgrade (contentUpgradeSaidOnceJourneys.mjs): a plan with one clearer question, then its save.
  // Only what the dialog reads; the server's own planner has its tests.
  previewAssignmentContentUpgrade: () => ({
    fromVersion: 1, toVersion: 2, liveAssignmentRevision: 1, targetAssignmentRevision: 1, planHash: 'harness', affectedStudentCount: 6,
    counts: { clarificationOnly: 1 }, recovery: [],
    changes: [{ questionId: 'q-1', classification: 'clarificationOnly', beforePrompt: 'Solve the system.', afterPrompt: 'Solve the system x + y = 5, x − y = 1.' }],
  }),
  commitAssignmentContentUpgrade: () => ({ contentVersion: 2, alreadyUpgraded: false }),
  // The server's repair of a question saved collapsed, with the server's own module deciding which questions
  // and which records (functions/shared/collapsedQuestionRepair.mjs): the lesson and every record of its
  // classes with work on it, in one step. What it is sent is kept in `harness.collapsedRepairRequests`.
  repairCollapsedQuestions: (data) => {
    (harness.collapsedRepairRequests ||= []).push(JSON.parse(JSON.stringify(data)));
    const lesson = harnessStore.get(`assignments/${data.assignmentId}`);
    const source = harnessStore.get(`assignments/${data.sourceAssignmentId}`);
    if (!lesson || !source) throw rejection('not-found', 'That assignment no longer exists.');
    const repairs = collapsedQuestionRepairs(lesson, source);
    if (!repairs.length) throw rejection('failed-precondition', 'No question of this assignment is the collapsed form of one in that source. Nothing was changed.');
    const indices = repairs.map((repair) => repair.index);
    const classIds = Array.isArray(lesson.assignedClassIds) ? lesson.assignedClassIds : [];
    const rows = harnessStore.paths('grades/').filter((key) => /^grades\/[^/]+$/.test(key)).map((key) => ({ key, row: harnessStore.get(key) }))
      .filter(({ row }) => classIds.includes(row.classId) && row.gradesByAssignment?.[data.assignmentId] !== undefined);
    harnessStore.update(`assignments/${data.assignmentId}`, {
      sections: lessonWithRepairs(lesson, repairs),
      assignmentRevision: Number(lesson.assignmentRevision || 1) + 1,
      questionRepairs: [...(lesson.questionRepairs || []), { eventId: `fake-${Date.now()}`, at: new Date().toISOString(), byUid: 'harness-teacher', byName: 'Ms. Harness', sourceAssignmentId: data.sourceAssignmentId, questionIds: repairs.map((repair) => repair.questionId), questionIndices: indices, students: rows.length }],
    });
    rows.forEach(({ key, row }) => {
      const classwork = { ...row.classworkGradesByAssignment };
      delete classwork[data.assignmentId];
      harnessStore.set(key, { ...row, gradesByAssignment: { ...row.gradesByAssignment, [data.assignmentId]: emptiedRecordsOf(row.gradesByAssignment[data.assignmentId], indices).tracker }, classworkGradesByAssignment: classwork });
    });
    return { applied: true, assignmentId: data.assignmentId, sourceAssignmentId: data.sourceAssignmentId, repairedQuestionIds: repairs.map((repair) => repair.questionId), affectedStudentCount: rows.length };
  },
  // Assignment Review's Honors version (tests/browser/honorsCcmrPreflight.mjs).
  // The audited bank ships with the Functions, so the driver runs the REAL
  // server selection (functions/lib/ccmrAssignmentBank.js) in node on exactly
  // what the page sent, through a function it exposes to the page. An answer
  // carrying { error } fails the way the deployed callable does.
  hydrateAssignmentCcmr: async (data = {}) => {
    const serve = typeof window !== 'undefined' ? window.__honorsCcmrServer : null;
    if (typeof serve !== 'function') throw unimplementedCallableError('hydrateAssignmentCcmr');
    const answer = await serve(data);
    if (answer?.error) throw Object.assign(new Error(answer.error.message), { code: `functions/${answer.error.code || 'internal'}` });
    return answer;
  },
  // The harness school has no Google Classroom course linked, so a created
  // assignment's automatic Classroom post reports that it needs a mapping;
  // only a teacher the harness is told has connected Google Classroom has one
  // (fakeAdminScreens.js, GOOGLE CLASSROOM, CONNECTED).
  listClassroomCourseMappings: () => ({ mappings: classroomCourseMappings() }),
  // A finished game's report, as the server hands it over. The console's names are still not simulated.
  getLiveChallengeHostRoster: ({ roomId, report } = {}) => {
    if (report !== true) throw unimplementedCallableError('getLiveChallengeHostRoster');
    return { roomId, report: harnessStore.get(`liveChallengeReports/${roomId}`) || null };
  },
  advanceSectionRecovery: ({ assignmentId, section, action = 'status', payload = {} } = {}) => {
    const studentId = requireStudent();
    const context = harnessRecoveryContext({ studentId, assignmentId, section, action });
    let outcome;
    try {
      outcome = runSectionRecoveryAction({ context, action, payload: payload || {}, at: Date.now() });
    } catch (error) {
      throw recoveryRefusal(error);
    }
    if (outcome.changed) writeRecoveryRecord({ studentId, assignmentId, section, record: outcome.record });
    return { action, section, state: context.eligibility.state, reason: context.eligibility.reason, record: outcome.record, ...outcome.response };
  },
  resolveHeldSectionRecovery: ({ studentId, assignmentId, section, action, note = '' } = {}) => {
    if (signedInStudentId()) throw rejection('permission-denied', 'Only a teacher can make this change.');
    const grade = harnessStore.get(`grades/${studentId}`);
    if (!grade) throw rejection('not-found', 'The student or assignment was not found.');
    requireClassTeacher(grade.classId);
    if (!isHeldRecoveryAction(action)) throw rejection('invalid-argument', 'Choose how to resolve this Recovery.');
    const context = harnessRecoveryContext({ studentId, assignmentId, section });
    const allowed = heldRecoveryActionsFor(context.record, section);
    if (!allowed.length) throw rejection('failed-precondition', 'This Recovery is not waiting for a teacher.');
    if (!allowed.includes(action)) throw rejection('failed-precondition', 'That is not available for this Recovery.');
    let replacements = null;
    if (action === HELD_RECOVERY_ACTION.ISSUE_REPLACEMENT) {
      const built = buildRecoveryReplacementItems({
        assignmentId,
        section,
        record: context.record,
        itemIds: heldRecoveryItemIds(context.record),
        questionsByIndex: context.questionsByIndex,
        seatInfo: context.seatInfo,
        seenFingerprints: context.seenFingerprints,
        issuedAt: new Date().toISOString(),
        issueReasonFor: (itemId) => context.record.results?.[itemId]?.classification || null,
      });
      if (built.error) throw Object.assign(rejection('failed-precondition', 'MathMaster cannot make a replacement for this question until the question itself is fixed.'), { details: { code: built.error, classification: built.classification } });
      replacements = built.items;
    }
    let applied;
    try {
      applied = applyHeldRecoveryResolution({
        record: context.record,
        section,
        action,
        actor: { uid: 'harness-teacher-uid', email: TEACHER_EMAIL, name: DEMO_SCHOOL ? DEMO_TEACHER.name : 'Harness Teacher' },
        note,
        replacements,
        policy: context.policy,
        originalScore: context.sectionOriginal?.score ?? null,
        originalAttempted: Number(context.sectionOriginal?.attempted) > 0,
        at: Date.now(),
      });
    } catch (error) {
      throw recoveryRefusal(error);
    }
    writeRecoveryRecord({ studentId, assignmentId, section, record: applied.record });
    harnessStore.set(`grades/${studentId}/gradeOverrideAudits/recovery-${Date.now()}`, {
      scope: 'sectionRecovery', sectionRole: section, assignmentId, action, note: note || null,
      actor: { email: TEACHER_EMAIL }, at: new Date().toISOString(), statusAfter: applied.record.status,
    });
    return {
      status: applied.record.status,
      rawScore: applied.record.rawScore ?? null,
      recordedScore: applied.gradeState?.recordedScore ?? null,
      replacements: (replacements || []).map((item) => ({ from: item.replaces, to: item.itemId })),
    };
  },
  // ?serverAdmin=1: the server names the administrator while the sign-in's labels do not show it yet.
  resolveSignedInRole: () => ({
    role: 'teacher',
    ...(new URLSearchParams(window.location.search).get('serverAdmin') === '1' ? { rootAdmin: true } : {}),
  }),
  // What an absence earns (the server's own checks on it are tests/platform/attendanceExtension*'s): the later cutoff, for this class's own student.
  applyStudentAttendanceExtension: ({ classId, studentId, assignmentId, proposedLateDueAtMs } = {}) => {
    const cls = requireClassTeacher(classId);
    if ((harnessStore.get(`grades/${studentId}`) || {}).classId !== cls) throw rejection('failed-precondition', 'This student does not currently belong to that class.');
    if (!harnessStore.get(`assignments/${assignmentId}`)) throw rejection('not-found', 'That assignment was not found.');
    return { applied: Number.isFinite(proposedLateDueAtMs) };
  },
  // authoringFunctions.js getAssignmentEvidenceSummary, as Review / Edit Setup
  // asks it: every student, whoever teaches them now. The delete dialog's own
  // question has no fake. harness.failStudentWorkCheck: the server is out of reach.
  getAssignmentEvidenceSummary: async ({ assignmentId, everyStudent } = {}) => {
    if (everyStudent !== true) throw unimplementedCallableError('getAssignmentEvidenceSummary');
    if (harness.failStudentWorkCheck) throw rejection('unavailable', 'The harness has no server.');
    const hasStudentWork = harnessStore.paths('grades/').filter((path) => path.split('/').length === 2)
      .some((path) => Object.keys(harnessStore.get(path)?.gradesByAssignment?.[assignmentId] || {}).length > 0);
    return { success: true, assignmentId, everyStudent: true, hasStudentWork };
  },
  setStudentAssignmentControls: async ({ assignmentId, classId, studentIds = [], change = {} } = {}) => {
    if (controlsCallMs) await new Promise((resolve) => { setTimeout(resolve, controlsCallMs); });
    const cls = harness.rootAdmin === true ? String(classId || '').trim() : requireClassTeacher(classId);
    const aid = String(assignmentId || '').trim();
    const assignment = harnessStore.get(`assignments/${aid}`);
    if (!assignment) throw rejection('not-found', 'That assignment was not found.');
    const ids = [...new Set((studentIds || []).map((id) => String(id).trim()).filter(Boolean))];
    if (!ids.length) throw rejection('invalid-argument', 'Choose at least one student.');
    if (ids.length > 60) throw rejection('invalid-argument', 'At most 60 students can be changed at once.');
    if (![OVERRIDE_CHANGE.DOL_ATTEMPTS, OVERRIDE_CHANGE.EXCUSED, OVERRIDE_CHANGE.REOPENED, TEACHER_EXTENSION_CHANGE].includes(change.kind)) {
      throw rejection('invalid-argument', 'Unknown change. Attendance extensions use applyStudentAttendanceExtension.');
    }
    // Extra time: the server's own date rule (studentAssignmentOverrideStore.mjs).
    const extensionMs = change.kind === TEACHER_EXTENSION_CHANGE ? Number(change.lateDueAtMs) : null;
    if (extensionMs !== null) {
      const problem = teacherExtensionProblem({ proposedMs: extensionMs, nowMs: Date.now() });
      if (problem) throw rejection('invalid-argument', problem.message);
    }
    if (!(assignment.assignedClassIds || []).includes(cls)) throw rejection('failed-precondition', 'That assignment is not assigned to this class.');
    ids.forEach((id) => {
      if ((harnessStore.get(`grades/${id}`) || {}).classId !== cls) throw rejection('failed-precondition', 'This student does not currently belong to that class.');
    });
    const mode = storageMode();
    // All-or-nothing: every student planned before anything is written.
    const plans = ids.map((id) => {
      const existing = harnessStore.get(recordPath(id, aid)) || null;
      if (extensionMs !== null) {
        const override = resolveStudentOverride({ assignment: { id: aid, ...assignment }, studentId: id, privateOverride: existing });
        const problem = teacherExtensionProblem({
          proposedMs: extensionMs, currentCutoffMs: resolveStudentDeadlines({ assignment, override }).finalCloseAtMs, nowMs: Date.now(),
        });
        if (problem) throw rejection('failed-precondition', problem.message);
      }
      return {
        id,
        plan: planStudentOverrideChange({
          assignmentId: aid,
          assignment: { id: aid, ...assignment },
          studentId: id,
          existingPrivate: existing,
          change: {
            kind: change.kind, value: change.value, increment: change.increment,
            reason: extensionMs !== null ? 'teacher-extension' : change.reason,
            lateDueAt: extensionMs !== null ? new Date(extensionMs).toISOString() : null,
          },
          authorization: authorizationFor(id, existing),
          actor: { email: TEACHER_EMAIL, uid: 'harness-teacher-uid', role: harness.rootAdmin === true ? 'rootAdmin' : 'teacher' },
          nowMs: Date.now(),
          storageMode: mode,
        }),
      };
    });
    plans.forEach(({ id, plan }) => {
      harnessStore.set(recordPath(id, aid), { ...plan.record, updatedAt: Timestamp.now() });
      harnessStore.set(`grades/${id}/assignmentOverrideEvents/${plan.eventId}`, { ...plan.event, at: Timestamp.now() });
    });
    applySharedWrites(aid, plans.flatMap(({ plan }) => plan.sharedWrites));
    return {
      assignmentId: aid,
      classId: cls,
      kind: change.kind,
      sharedRetired: mode.sharedRetired,
      students: plans.map(({ id, plan }) => ({
        studentId: id, changed: plan.changed, revision: plan.revision,
        excused: plan.after.excused, reopened: plan.after.reopened, dolExtraAttempts: plan.after.dolExtraAttempts,
        lateDueAt: plan.after.lateDueAt,
      })),
    };
  },
  // The storage switch and its cutover record. The harness cannot read a live
  // build, so the deployment is always "unverified" and needs the attestation.
  setAssignmentOverrideStorage: (data = {}) => {
    requireRootAdmin();
    const action = typeof data.action === 'string' && data.action
      ? data.action
      : typeof data.sharedRetired === 'boolean' ? (data.sharedRetired ? 'retire' : 'mirror') : 'status';
    const nowMs = Date.now();
    const hosting = { checked: false, reason: DEMO_ADMINISTRATOR_PAGE ? 'demonstration school' : 'harness' };
    const read = () => ({ storage: harnessStore.get(FLAG_PATH) || null, migration: harnessStore.get(PROGRESS_PATH) || {} });
    const report = (changed) => {
      const { storage, migration } = read();
      return { ...resolveOverrideStorageMode(storage), changed, migration, readiness: evaluateRetirementReadiness({ storage, migration, hosting, nowMs }) };
    };
    if (action === 'status') return report(false);
    if (action === 'confirmClientCutover') {
      if (data.attestHostingDeployed !== true) throw rejection('invalid-argument', 'MathMaster could not read the live build (harness). Confirm that this release\'s Hosting is deployed and live for everyone.');
      const { storage, migration } = read();
      if (storage?.sharedRetired === true) throw rejection('failed-precondition', 'The shared copy is already retired.');
      harnessStore.set(PROGRESS_PATH, {
        ...migration,
        cutover: {
          confirmedAtMs: nowMs, confirmedByEmail: TEACHER_EMAIL, hosting: hostingCutoverEvidence(hosting),
          hostingVerified: false, hostingAttested: true, clientBuild: data.clientBuild || null,
          previousConfirmedAtMs: Number(migration.cutover?.confirmedAtMs) || null,
        },
      });
      return report(true);
    }
    if (action === 'retire') {
      const { storage, migration } = read();
      if (storage?.sharedRetired === true) return report(false);
      const readiness = evaluateRetirementReadiness({ storage, migration, hosting, nowMs });
      const refusal = retirementRefusal({ readiness, confirmation: data.confirmation, attestFullSchoolDay: data.attestFullSchoolDay === true });
      if (refusal) throw Object.assign(rejection(refusal.code, refusal.message), { details: { gates: readiness.gates.map(({ id, ok, detail }) => ({ id, ok, detail })) } });
      harnessStore.set(FLAG_PATH, { sharedRetired: true });
      harnessStore.set(PROGRESS_PATH, {
        ...migration,
        retirement: { retiredAtMs: nowMs, retiredByEmail: TEACHER_EMAIL, attestedFullSchoolDay: true, cutoverConfirmedAtMs: readiness.confirmedAtMs, mirroredAgainAtMs: null },
      });
      return report(true);
    }
    if (action === 'mirror') {
      const { storage, migration } = read();
      harnessStore.set(FLAG_PATH, { sharedRetired: false });
      if (storage?.sharedRetired === true) {
        harnessStore.set(PROGRESS_PATH, {
          ...migration,
          ...(migration.retirement ? { retirement: { ...migration.retirement, mirroredAgainAtMs: nowMs } } : {}),
          ...(migration.cutover ? { previousCutover: { ...migration.cutover, supersededAtMs: nowMs }, cutover: null } : {}),
        });
      }
      return report(true);
    }
    throw rejection('invalid-argument', 'Unknown action. Use status, confirmClientCutover, retire or mirror.');
  },
  // One whole pass in one page (the harness school is small), with the
  // server's preconditions and its pass record.
  migrateStudentAssignmentOverrides: ({ mode = 'backfill', dryRun, confirm = '' } = {}) => {
    requireRootAdmin();
    const dry = dryRun !== false;
    if (!['backfill', 'strip', 'restore'].includes(mode)) throw rejection('invalid-argument', 'Unknown migration mode.');
    if (!dry && mode === 'strip' && confirm !== STRIP_CONFIRMATION) throw rejection('invalid-argument', `Type "${STRIP_CONFIRMATION}" to strip the shared copies. Run the dry run first.`);
    if (!dry && mode === 'restore' && confirm !== RESTORE_CONFIRMATION) throw rejection('invalid-argument', `Type "${RESTORE_CONFIRMATION}" to write the shared copies back.`);
    const progress = harnessStore.get(PROGRESS_PATH) || {};
    if (!dry && mode === 'strip') {
      const dryPass = progress.strip?.lastCompletedDryRunPass || null;
      if (!dryPass || Number(dryPass.failureCount) > 0 || (Number(dryPass.completedAtMs) || 0) < (Number(progress.retirement?.retiredAtMs) || 0)) {
        throw rejection('failed-precondition', 'Run the strip\'s dry run to the end first — after retiring the shared copy, with no failures.');
      }
    }
    const { sharedRetired } = storageMode();
    if (!dry && mode === 'strip' && !sharedRetired) throw rejection('failed-precondition', 'Turn on "shared copy retired" first.');
    if (!dry && mode === 'restore' && sharedRetired) throw rejection('failed-precondition', 'Turn "shared copy retired" off first.');
    const totals = { ...Object.fromEntries(MIGRATION_COUNTERS.map((key) => [key, 0])), failures: [] };
    harnessStore.paths('assignments/').filter((path) => path.split('/').length === 2).sort().forEach((path) => {
      const aid = path.split('/')[1];
      const assignment = { id: aid, ...harnessStore.get(path) };
      const ids = legacyStudentIds(assignment);
      totals.assignmentsScanned += 1;
      if (ids.length) {
        totals.assignmentsWithSharedStudentData += 1;
        totals.sharedStudentEntries += ids.length;
      }
      if (mode === 'backfill' || mode === 'strip') {
        let pending = 0;
        ids.forEach((id) => {
          const existing = harnessStore.get(recordPath(id, aid)) || null;
          const plan = planStudentAbsorption({ assignmentId: aid, assignment, studentId: id, existingPrivate: existing, authorization: authorizationFor(id, existing) });
          if (plan.action === 'unchanged') { totals.recordsUnchanged += 1; totals.recordsConfirmedPrivate += 1; return; }
          if (plan.action !== 'create' && plan.action !== 'update') return;
          pending += 1;
          totals[plan.action === 'create' ? 'recordsCreated' : 'recordsUpdated'] += 1;
          if (dry) return;
          harnessStore.set(recordPath(id, aid), { ...plan.record, updatedAt: Timestamp.now() });
          harnessStore.set(`grades/${id}/assignmentOverrideEvents/${plan.eventId}`, { ...plan.event, at: Timestamp.now() });
        });
        if (mode === 'strip') {
          if (dry && pending) { totals.assignmentsAwaitingAbsorption += 1; totals.studentsAwaitingAbsorption += pending; }
          const writes = planSharedAssignmentStrip(assignment);
          if (!writes.length) totals.assignmentsAlreadyClean += 1;
          else {
            totals.assignmentsStripped += 1;
            const { archiveId, archive } = buildAssignmentOverrideArchive({ assignmentId: aid, assignment });
            const archived = Boolean(harnessStore.get(`${ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION}/${archiveId}`));
            if (dry) totals.archivesToWrite += archived ? 0 : 1;
            else {
              if (!archived) { harnessStore.set(`${ASSIGNMENT_OVERRIDE_ARCHIVES_COLLECTION}/${archiveId}`, archive); totals.archivesWritten += 1; }
              applySharedWrites(aid, writes);
            }
          }
        }
      }
      if (mode === 'restore') {
        const writes = harnessStore.paths(`${STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION}/`)
          .map((recordAt) => harnessStore.get(recordAt))
          .filter((record) => record?.assignmentId === aid)
          .flatMap((record) => planSharedCopyWrites({
            assignment, studentId: record.studentId,
            override: resolveStudentOverride({ assignment, studentId: record.studentId, privateOverride: record }),
            storageMode: resolveOverrideStorageMode(null),
          }));
        if (writes.length) { totals.assignmentsRestored += 1; totals.sharedWritesRestored += writes.length; }
        if (!dry) applySharedWrites(aid, writes);
      }
    });
    const nowMs = Date.now();
    const pass = { passId: `pass-${nowMs}`, startedAtMs: nowMs, completedAtMs: nowMs, pages: 1, nextCursor: null, failureCount: 0, failures: [], ...Object.fromEntries(MIGRATION_COUNTERS.map((key) => [key, totals[key]])) };
    const modeState = { ...progress[mode], [dry ? 'dryRunPass' : 'pass']: pass, [dry ? 'lastCompletedDryRunPass' : 'lastCompletedPass']: pass };
    if (!dry) Object.assign(modeState, { cursor: null, done: true, lastRealRunAtMs: nowMs });
    harnessStore.set(PROGRESS_PATH, { ...harnessStore.get(PROGRESS_PATH), [mode]: modeState });
    return {
      mode, dryRun: dry, startAfter: null, nextCursor: null, done: true, sharedRetired, ...totals,
      pass: { passId: pass.passId, pages: 1, completed: true, failureCount: 0 },
    };
  },
  // listClassJoinCodes (functions/index.js) as deployed: the ACTIVE codes in
  // classJoinCodes, each only for a class the caller is teacher of record of;
  // a code with no class only for a root admin. Sign-in Access loads it with
  // listSignInAccess, so without it that whole screen fails to load.
  listClassJoinCodes: () => {
    const caller = lower(TEACHER_EMAIL);
    const isRootAdmin = harness.rootAdmin === true;
    const visibleClassIds = new Set(collectionDocs('classes')
      .map(({ id, data }) => ({ classId: id, ...data }))
      .filter((entry) => isRootAdmin || lower(entry.teacherOfRecord) === caller)
      .map((entry) => String(entry.classId)));
    return {
      codes: collectionDocs('classJoinCodes')
        .filter(({ data }) => data.active === true)
        .map(({ id, data }) => ({ code: id, ...data }))
        .filter((entry) => (entry.classId ? visibleClassIds.has(String(entry.classId)) : isRootAdmin))
        .map((entry) => ({
          code: entry.code,
          classId: entry.classId || null,
          className: entry.className || null,
          classPeriod: entry.classPeriod || 'Unassigned',
        })),
    };
  },
  // listSignInAccess (functions/index.js) as deployed: grades read through
  // .select(...TEACHER_ROSTER_SELECT_FIELDS) — names (googleName included),
  // class membership, account state, the support profile, never the attempt
  // history — then the credential / Google-link joins, the teacher-of-record
  // filter, the shared row builder and the shared roster order.
  listSignInAccess: () => {
    const caller = lower(TEACHER_EMAIL);
    const isRootAdmin = harness.rootAdmin === true;
    const canonicalByKey = Object.fromEntries(collectionDocs('studentAliases').map(({ id, data }) => [id, data.studentId || id]));
    const emailByStudent = {};
    collectionDocs('studentDirectory').forEach(({ id, data }) => { if (data.studentId) emailByStudent[data.studentId] = id; });
    const credentialByStudent = {};
    collectionDocs('studentCredentials').forEach(({ id, data }) => { credentialByStudent[canonicalByKey[id] || id] = data; });
    const legacy = harness.legacyRosterSelect === true;
    const students = rosterPaths()
      .map((path) => ({ id: path.split('/')[1], data: selectFields(harnessStore.get(path), legacy ? LEGACY_ROSTER_SELECT_FIELDS : TEACHER_ROSTER_SELECT_FIELDS) }))
      .filter(({ id }) => id !== 'test_connection')
      .filter(({ data }) => isRootAdmin || lower(data.assignedTeacherEmail) === caller)
      .map(({ id, data }) => (legacy ? legacyRosterRow : buildTeacherRosterSummaryRow)(id, data, {
        credential: credentialByStudent[id],
        linkedEmail: emailByStudent[id],
      }))
      .sort(compareStudentIdentities);
    const classes = collectionDocs('classes')
      .map(({ id, data }) => ({ classId: id, ...data }))
      .filter((entry) => isRootAdmin || lower(entry.teacherOfRecord) === caller)
      .sort((a, b) => String(a.period || '').localeCompare(String(b.period || ''), undefined, { numeric: true })
        || String(a.name || '').localeCompare(String(b.name || '')));
    return {
      students,
      classes,
      authority: { accessLevel: isRootAdmin ? 'rootAdmin' : 'teacher', isRootAdmin, email: TEACHER_EMAIL },
      // Every record, a revoked one too; none unless a check puts one there.
      teachers: DEMO_ADMINISTRATOR_PAGE ? administratorTeacherRows() : isRootAdmin ? collectionDocs('teacherDirectory').map(({ id, data }) => ({
        email: id, active: data.active !== false, assignmentRepairer: data.assignmentRepairer === true,
        accessLevel: 'teacher', hasSignedIn: Boolean(data.uid), lastSignInAt: null,
      })) : [],
      bootstrapTeachers: [],
    };
  },
  // setClassStatus (functions/accountsFunctions.js): a root admin archives or
  // restores a class, or deletes an empty one; one with students is refused in
  // the real function's words.
  setClassStatus: ({ classId: rawId, action = 'archive' } = {}) => {
    if (harness.rootAdmin !== true) throw callableError('permission-denied', 'Root administrator access is required.');
    const classId = String(rawId || '').trim();
    if (!classId) throw callableError('invalid-argument', 'classId is required.');
    const path = `classes/${classId}`;
    if (!harnessStore.get(path)) throw callableError('not-found', 'That class no longer exists.');
    const memberCount = rosterPaths().filter((where) => harnessStore.get(where).classId === classId).length;
    if (action === 'delete') {
      if (memberCount) throw callableError('failed-precondition', `${memberCount} student${memberCount === 1 ? ' is' : 's are'} still in this class. Move them to another class first, or archive this one instead — archiving keeps the record and the history.`);
      harnessStore.remove(path);
      return { classId, deleted: true, memberCount: 0 };
    }
    const status = action === 'restore' ? 'active' : 'archived';
    harnessStore.update(path, { status, updatedAt: Timestamp.now() });
    return { classId, status, memberCount };
  },
  // setStudentName (functions/index.js): the same authorization (root admin,
  // the roster teacher, or the class's teacher of record), the same field-mask
  // read, the same validation against both ids, and the same write — the three
  // name fields and their provenance only, identityBackfill removed — plus the
  // audit entry. Grades, history and every other field are never touched.
  setStudentName: ({ studentId: rawId, firstName, lastName } = {}) => {
    const studentId = String(rawId || '').trim();
    if (!studentId || studentId.length > 180 || studentId.includes('/')) throw callableError('invalid-argument', 'studentId is required.');
    const path = `grades/${studentId}`;
    const stored = harnessStore.get(path);
    if (!stored) throw callableError('not-found', 'That student is not on the MathMaster roster.');
    const student = selectFields(stored, [...STUDENT_IDENTITY_FIELDS, 'assignedTeacherEmail', 'classId', 'sisStudentId', 'status']);
    const caller = lower(TEACHER_EMAIL);
    const classRecord = student.classId ? harnessStore.get(`classes/${student.classId}`) : null;
    const authorized = harness.rootAdmin === true
      || lower(student.assignedTeacherEmail) === caller
      || (classRecord && lower(classRecord.teacherOfRecord) === caller);
    if (!authorized) throw callableError('permission-denied', "Only this student's teacher of record can change the student's name.");
    const validated = validateStudentNameInput({ firstName, lastName }, { studentId, sisStudentId: student.sisStudentId || '' });
    if (!validated.ok) throw callableError('invalid-argument', validated.error);
    const next = { firstName: validated.firstName, lastName: validated.lastName, displayName: validated.displayName };
    const storedText = (value) => (typeof value === 'string' ? value : null);
    const previous = { firstName: storedText(student.firstName), lastName: storedText(student.lastName), displayName: storedText(student.displayName) };
    harnessStore.update(path, { ...next, nameUpdatedAt: Timestamp.now(), nameUpdatedBy: TEACHER_EMAIL, identityBackfill: deleteField() });
    harnessStore.set(`adminAuditLog/name_${studentId}_${Date.now()}`, {
      actorUid: 'harness-teacher-uid', actorEmail: TEACHER_EMAIL, action: 'student_name_set', target: studentId,
      details: { previous, next }, createdAt: Timestamp.now(),
    });
    return { studentId, ...next };
  },
  // permanentlyDeleteStudent (functions/accountsFunctions.js): the root
  // administrator, the typed words, and the student's row gone afterwards.
  // Only the row is erased here; what else a deletion takes is the server's own tests'.
  permanentlyDeleteStudent: ({ studentId: rawId, confirmation } = {}) => {
    if (harness.rootAdmin !== true) throw callableError('permission-denied', 'Root administrator access is required.');
    const studentId = String(rawId || '').trim();
    if (!harnessStore.get(`grades/${studentId}`)) throw callableError('not-found', 'That student account is not present in MathMaster.');
    if (confirmation !== `DELETE ${studentId}`) throw callableError('failed-precondition', `Permanent deletion requires the exact confirmation DELETE ${studentId}.`);
    harnessStore.remove(`grades/${studentId}`);
    return { success: true, studentId, auditTexts: 0 };
  },
  // The Discipline Tracker (functions/disciplineFunctions.js). The harness has
  // no Google Form: Send now marks taps sent, and nothing leaves the browser.
  recordDisciplineIncident: ({ classId, studentId, type, detail = '', tapId, source = '' } = {}) => {
    const cls = requireClassTeacher(classId);
    const student = harnessStore.get(`grades/${studentId}`);
    if (!student || student.classId !== cls) throw rejection('permission-denied', "That student is not on this class's roster.");
    let violation;
    try { violation = normalizeViolationInput({ type, detail }); } catch (error) {
      if (error instanceof DisciplineInputError) throw rejection('invalid-argument', error.message);
      throw error;
    }
    // As the real callable: a TEAMS-sourced record is only ever a tardy.
    const from = source === 'teams' ? 'teams' : 'teacher';
    if (from === 'teams' && violation.type !== 'tardy') throw rejection('invalid-argument', 'Only a tardy is recorded from TEAMS.');
    const path = `disciplineIncidents/${cls}_${tapId}`;
    if (!harnessStore.get(path)) {
      const nowMs = Date.now();
      const classRecord = harnessStore.get(`classes/${cls}`) || {};
      harnessStore.set(path, {
        classId: cls, classPeriod: classRecord.period || '', classLabel: classRecord.name || classRecord.period || '', studentId,
        ...violation, occurredAtMs: nowMs, dateKey: disciplineDateKey(nowMs), teacherOfRecord: lower(TEACHER_EMAIL), source: from, form: { state: 'pending', attempts: 0 },
      });
    }
    return { id: path.split('/')[1], ...harnessStore.get(path) };
  },
  voidDisciplineIncident: ({ incidentId, source = '' } = {}) => {
    const path = `disciplineIncidents/${incidentId}`;
    const record = harnessStore.get(path);
    if (!record) throw rejection('not-found', 'That violation was not found.');
    requireClassTeacher(record.classId);
    // As the real callable: who undid it, and a TEAMS undo only of a TEAMS tardy.
    const voidSource = source === 'teams' ? 'teams' : 'teacher';
    if (!record.voidedAtMs && voidSource === 'teams' && record.source !== 'teams') throw rejection('invalid-argument', 'Only a tardy recorded from TEAMS is undone from TEAMS.');
    if (!record.voidedAtMs) harnessStore.update(path, { voidedAtMs: Date.now(), voidSource });
    return { id: incidentId, ...harnessStore.get(path), alreadySubmitted: record.form?.state === 'submitted', maybeSubmitted: record.form?.state === 'unknown' };
  },
  setDisciplineIncidentDetail: ({ incidentId, detail = '' } = {}) => {
    const path = `disciplineIncidents/${incidentId}`;
    const record = harnessStore.get(path);
    if (!record) throw rejection('not-found', 'That violation was not found.');
    requireClassTeacher(record.classId);
    const violation = normalizeViolationInput({ type: record.type, detail });
    harnessStore.update(path, { detail: violation.detail });
    return { id: incidentId, ...harnessStore.get(path) };
  },
  listDisciplineIncidents: ({ fromDateKey, toDateKey, classId = '' } = {}) => ({
    incidents: harnessStore.paths('disciplineIncidents/')
      .map((path) => ({ id: path.split('/')[1], ...harnessStore.get(path) }))
      .filter((entry) => entry.teacherOfRecord === lower(TEACHER_EMAIL) && entry.dateKey >= fromDateKey && entry.dateKey <= toDateKey)
      // As the real callable: one class when it is named.
      .filter((entry) => !classId || entry.classId === classId),
    formStatus: harnessStore.get('disciplineStatus/form') || null,
    familyMessages: harnessStore.paths('familyMessages/')
      .map((path) => familyMessageView({ id: path.split('/')[1], ...harnessStore.get(path) }, Date.now()))
      .filter((entry) => entry.dateKey >= fromDateKey && entry.dateKey <= toDateKey),
    familyMessaging: normalizeMessagingSettings(harnessStore.get('disciplineStatus/familyMessaging') || {}),
  }),
  // Family messages through SchoolStatus (functions/lib/familyMessageOutbox.js),
  // on the same pure rules. Nothing leaves the browser: the harness plays the
  // extension through window.mathmasterFamilyMessages.
  queueFamilyMessages: ({ classId, dateKey, studentIds = null } = {}) => familyMessageFake(() => {
    const cls = requireClassTeacher(classId);
    const settings = normalizeMessagingSettings(harnessStore.get('disciplineStatus/familyMessaging') || {});
    if (settings.mode === 'off') throw new FamilyMessageError('Sending to families through SchoolStatus is not turned on yet.');
    const nowMs = Date.now();
    const classRecord = harnessStore.get(`classes/${cls}`) || {};
    const incidents = documentsWhere('disciplineIncidents', { classId: cls, dateKey })
      .filter((entry) => !studentIds || studentIds.includes(entry.studentId))
      .sort((left, right) => left.occurredAtMs - right.occurredAtMs);
    const byStudent = new Map();
    incidents.forEach((entry) => byStudent.set(entry.studentId, [...(byStudent.get(entry.studentId) || []), entry]));
    const teacherName = harnessStore.get(`disciplineSettings/${lower(TEACHER_EMAIL)}`)?.teacherName || '';
    const results = [...byStudent].map(([studentId, list]) => {
      const student = harnessStore.get(`grades/${studentId}`) || {};
      const sisStudentId = districtIdOf(studentId, student);
      const gate = messagingGate(settings, sisStudentId);
      if (!gate.allowed) return { studentId, status: settings.mode === 'test' && sisStudentId ? 'testModeSkipped' : 'noDistrictId' };
      const messageKey = familyMessageKey({ classId: cls, dateKey, studentId });
      const existing = documentsWhere('familyMessages', { messageKey });
      const plan = planFamilyMessageQueue({ incidents: list, messages: existing, nowMs });
      if (plan.action === 'none') return { studentId, status: plan.why };
      const covered = list.filter((entry) => plan.incidentIds.includes(entry.id));
      const draft = familyMessageDraft({ student: { id: studentId, ...student }, incidents: covered, dateKey, teacherName, classLabel: classRecord.name || classRecord.period || cls });
      const messageId = plan.messageId || `${Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}_${plan.sequence}`;
      harnessStore.set(`familyMessages/${messageId}`, {
        ...harnessStore.get(`familyMessages/${messageId}`),
        messageKey, sequence: plan.sequence, teacherOfRecord: lower(TEACHER_EMAIL), classId: cls, classLabel: classRecord.name || classRecord.period || cls,
        classPeriod: classRecord.period || '', studentId, studentName: formStudentName({ id: studentId, ...student }), sisStudentId, dateKey,
        incidentIds: plan.incidentIds, subject: draft.subject, body: draft.body, contactCategory: draft.contactCategory, mode: gate.mode,
        state: 'queued', reason: null, attempt: null, queuedAtMs: nowMs, queuedByEmail: lower(TEACHER_EMAIL),
      });
      return { studentId, status: 'queued', messageId, sequence: plan.sequence };
    });
    return { mode: settings.mode, results };
  }),
  resolveFamilyMessage: ({ messageId, action } = {}) => familyMessageFake(() => {
    const stored = familyMessageRecord(messageId);
    const nowMs = Date.now();
    const { update, logContact } = teacherFamilyMessageAction(stored, { action, nowMs, by: lower(TEACHER_EMAIL) });
    harnessStore.update(`familyMessages/${messageId}`, update);
    if (logContact) writeFamilyContact({ ...stored, ...update }, logContact, nowMs);
    return familyMessageView({ ...stored, ...update }, nowMs);
  }),
  familyMessageOutbox: ({ action, runnerId = '', messageId = '', attemptId = '', outcome = '', reason = '', confirmation = {} } = {}) => familyMessageFake(() => {
    const nowMs = Date.now();
    const settings = normalizeMessagingSettings(harnessStore.get('disciplineStatus/familyMessaging') || {});
    if (action === 'status') return { mode: settings.mode, testDistrictIds: settings.testDistrictIds, queued: documentsWhere('familyMessages', { state: 'queued' }).length, inFlight: 0, needsTeacher: 0 };
    if (action === 'claim') {
      const queued = documentsWhere('familyMessages', { teacherOfRecord: lower(TEACHER_EMAIL) })
        .filter((entry) => familyMessageView(entry, nowMs).state === 'queued')
        .sort((left, right) => left.queuedAtMs - right.queuedAtMs);
      for (const stored of queued) {
        const student = harnessStore.get(`grades/${stored.studentId}`) || {};
        const decision = claimFamilyMessage(stored, {
          runnerId, attemptId: `harness-${Math.random().toString(36).slice(2, 12)}`, nowMs,
          current: {
            settings, callerEmail: lower(TEACHER_EMAIL), teacherOfRecord: lower(harnessStore.get(`classes/${stored.classId}`)?.teacherOfRecord),
            onRoster: student.classId === stored.classId, sisStudentId: districtIdOf(stored.studentId, student),
            studentName: formStudentName({ id: stored.studentId, ...student }),
            voidedIncidentIds: (stored.incidentIds || []).filter((id) => isVoidedIncident(harnessStore.get(`disciplineIncidents/${id}`))),
          },
        });
        if (decision.update) harnessStore.update(`familyMessages/${stored.id}`, decision.update);
        if (decision.handout) return { mode: settings.mode, message: decision.handout, held: 0 };
      }
      return { mode: settings.mode, message: null, held: 0 };
    }
    const stored = familyMessageRecord(messageId);
    if (action === 'start') {
      const gate = messagingGate(settings, stored.sisStudentId);
      if (!gate.allowed) throw new FamilyMessageError(`Do not send: ${gate.reason}`);
      const update = startFamilyMessageSend(stored, { attemptId, nowMs });
      harnessStore.update(`familyMessages/${messageId}`, update);
      return { messageId, state: 'sending', leaseUntilMs: update.attempt.leaseUntilMs, mode: gate.mode };
    }
    if (action === 'release') {
      const update = releaseFamilyMessage(stored, { attemptId, reason, nowMs });
      if (update) harnessStore.update(`familyMessages/${messageId}`, update);
      return { messageId, released: Boolean(update) };
    }
    if (action === 'report') {
      const { update, logContact } = reportFamilyMessage(stored, { attemptId, outcome, reason, confirmation, nowMs });
      harnessStore.update(`familyMessages/${messageId}`, update);
      if (logContact) writeFamilyContact({ ...stored, ...update }, logContact, nowMs);
      return { messageId, state: update.state };
    }
    throw rejection('invalid-argument', 'Choose status, claim, start, report or release.');
  }),
  setFamilyMessagingMode: () => {
    throw rejection('permission-denied', 'This action is restricted to the MathMaster root administrator.');
  },
  getDisciplineSettings: () => ({ principalEmail: '', principalName: '', teacherName: '', ...(harnessStore.get(`disciplineSettings/${lower(TEACHER_EMAIL)}`) || {}) }),
  // As the real callable: the teacher's own record of a principal report sent, the newest 20 kept.
  recordPrincipalReportSent: ({ students = [] } = {}) => {
    // As the real callable: each student through the newest violation the report listed.
    const sentAtMs = Date.now();
    const checked = normalizePrincipalReportStudents(students, sentAtMs);
    if (!checked.length) throw rejection('invalid-argument', 'The report lists no students.');
    const path = `disciplineSettings/${lower(TEACHER_EMAIL)}`;
    const stored = harnessStore.get(path) || {};
    const report = { sentAtMs, studentIds: checked.map((entry) => entry.studentId), students: checked };
    harnessStore.set(path, { ...stored, principalReports: [...(stored.principalReports || []), report].slice(-20) });
    return report;
  },
  saveDisciplineSettings: (settings = {}) => {
    const saved = { principalEmail: String(settings.principalEmail || ''), principalName: String(settings.principalName || ''), teacherName: String(settings.teacherName || '') };
    // Merged, as the real callable's set(..., { merge: true }): the reports marked sent stay.
    harnessStore.set(`disciplineSettings/${lower(TEACHER_EMAIL)}`, { ...(harnessStore.get(`disciplineSettings/${lower(TEACHER_EMAIL)}`) || {}), ...saved });
    return saved;
  },
  submitDisciplineFormsNow: ({ classId = '', dateKey = '' } = {}) => {
    const pending = harnessStore.paths('disciplineIncidents/').filter((path) => {
      const entry = harnessStore.get(path);
      return entry.form?.state === 'pending' && !entry.voidedAtMs && (!classId || entry.classId === classId) && (!dateKey || entry.dateKey === dateKey);
    });
    pending.forEach((path) => harnessStore.update(path, { form: { ...harnessStore.get(path).form, state: 'submitted', submittedAtMs: Date.now() } }));
    const students = new Set(pending.map((path) => `${harnessStore.get(path).classId}|${harnessStore.get(path).studentId}`));
    return { submitted: [...students].map((key) => ({ key })), waiting: [], blocked: [], retry: [], failed: [], unknown: [], formProblems: [] };
  },
  resolveDisciplineFormState: () => ({ changed: [] }),
  // The TEAMS sync (#612): the real pure server module, a class's state in one
  // harness document (the server splits it across three collections).
  setTeamsSyncSections: ({ classId, sections } = {}) => {
    const cls = requireClassTeacher(classId);
    const clean = teamsSyncHarnessInput(() => normalizeTeamsSections(sections));
    harnessStore.set(`teamsSyncClasses/${cls}`, { ...(harnessStore.get(`teamsSyncClasses/${cls}`) || {}), classId: cls, sections: clean, issued: null });
    return { classId: cls, sections: clean };
  },
  publishTeamsSyncTargets: ({ classId, targets } = {}) => {
    const cls = requireClassTeacher(classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    const roster = teamsRosterIndex(rosterPaths().map((path) => ({ id: path.split('/')[1], ...harnessStore.get(path) })).filter((student) => student.classId === cls));
    const checked = teamsSyncHarnessInput(() => normalizeTeamsTargets({ targets, classId: cls, roster, sectionCount: (state.sections || []).length || 1 }));
    // The class's Practice Passes, as the server applies them when it stores
    // the targets (functions/shared/teamsPracticePass.mjs): the uses are read
    // from the store, as the server reads them, never taken from the browser.
    // No reviews here.
    const activeUses = teamsPracticePassActiveUses({ classId: cls, redemptions: documentsWhere('classPointRewardRedemptions', { classId: cls }) });
    const result = { ...checked, targets: applyTeamsPracticePassGrades({ classId: cls, classState: state, targets: checked.targets, activeUses, reviews: [] }).targets };
    harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, classId: cls, targets: result.targets, targetCount: result.targets.length, targetsPublishedAt: new Date().toISOString() });
    return { classId: cls, published: result.targets.length, droppedRows: result.droppedRows };
  },
  setTeamsSyncRemoval: (data = {}) => {
    const cls = requireClassTeacher(data.classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    // Several lessons at once, as the callable answers: what became of each.
    if (isTeamsRemovalBatch(data)) {
      const batch = teamsSyncHarnessInput(() => normalizeTeamsRemovalBatchRequest(data));
      const applied = applyTeamsRemovalBatch(state.removals || {}, batch, cls, { by: TEACHER_EMAIL, at: new Date().toISOString() });
      if (applied.results.some((result) => result.ok)) harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, classId: cls, removals: applied.removals });
      return { classId: cls, removals: applied.removals, results: applied.results };
    }
    const removals = teamsSyncHarnessInput(() => applyTeamsRemovalRequest(state.removals || {}, normalizeTeamsRemovalRequest(data, cls), { by: TEACHER_EMAIL, at: new Date().toISOString() }));
    harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, classId: cls, removals });
    return { classId: cls, removals };
  },
  getTeamsSyncState: ({ classId } = {}) => {
    const cls = requireClassTeacher(classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    return {
      classId: cls,
      sections: state.sections || [],
      capabilities: state.capabilities || null,
      targetCount: Number(state.targetCount || 0),
      targetsPublishedAt: state.targetsPublishedAt || null,
      targetsCheckedAt: state.targetsPublishedAt || null,
      targetsCheckedBy: state.targetsPublishedAt ? 'teacher' : null,
      lastStep: state.lastStep || null,
      removals: state.removals || {},
      teamsColumns: state.teamsColumns || {},
      matches: state.matches || {},
      matchesReviewedAt: state.matchesReviewedAt || null,
      columnMap: state.columnMap || {},
      selection: teamsSelectionState(state.selection),
      batchLeasedUntil: state.issued?.leaseUntil ? new Date(Number(state.issued.leaseUntil)).toISOString() : null,
    };
  },
  setTeamsSyncMatches: (data = {}) => {
    const cls = requireClassTeacher(data.classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    const { matches } = teamsSyncHarnessInput(() => normalizeTeamsMatchRequest(data, cls, { sections: state.sections || [], teamsColumns: state.teamsColumns || {}, columnMap: state.columnMap || {} }));
    const matchesReviewedAt = new Date().toISOString();
    harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, classId: cls, matches, matchesReviewedAt });
    return { classId: cls, matches, matchesReviewedAt };
  },
  setTeamsSyncSelection: (data = {}) => {
    const cls = requireClassTeacher(data.classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    // "Send this one now", as the callable keeps it: the saved choice stays.
    if (Object.prototype.hasOwnProperty.call(data, 'sendOnce')) {
      const once = teamsSyncHarnessInput(() => normalizeTeamsSendOnceRequest(data, cls));
      const now = Date.now();
      const sendOnce = once ? { targetKey: once.targetKey, at: new Date(now).toISOString(), until: new Date(now + TEAMS_SEND_ONCE_MS).toISOString() } : null;
      harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, classId: cls, sendOnce });
      return { classId: cls, selection: teamsSelectionState(state.selection), sendOnce: activeTeamsSendOnce(sendOnce, now) };
    }
    const selection = { ...teamsSyncHarnessInput(() => normalizeTeamsSelectionRequest(data, cls)), at: new Date().toISOString() };
    harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, classId: cls, selection });
    return { classId: cls, selection: teamsSelectionState(selection) };
  },
  setTeamsSyncMakeup: (data = {}) => {
    const cls = requireClassTeacher(data.classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    if (!(state.sections || []).length) throw rejection('failed-precondition', 'Link this class to its TEAMS section first.');
    const asked = teamsSyncHarnessInput(() => normalizeTeamsMakeupRequest(data, { sections: state.sections }));
    let title = '';
    if (asked.assignmentId) {
      const assignment = harnessStore.get(`assignments/${asked.assignmentId}`);
      if (!assignment || !(assignment.assignedClassIds || []).includes(cls)) throw rejection('failed-precondition', 'That MathMaster assignment is not assigned to this class. Assign it first.');
      title = String(assignment.title || '');
    }
    const makeups = teamsSyncHarnessInput(() => applyTeamsMakeupRequest(state.makeups, asked, { title, by: 'teacher', at: new Date().toISOString() }));
    harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, makeups });
    return { classId: cls, makeups: teamsMakeupState(makeups) };
  },
  // A make-up rule (link only, or raise the grade to a cap), as the callable saves it.
  setTeamsSyncMakeupRule: (data = {}) => {
    const cls = requireClassTeacher(data.classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    if (!(state.sections || []).length) throw rejection('failed-precondition', 'Link this class to its TEAMS section first.');
    const asked = teamsSyncHarnessInput(() => normalizeTeamsMakeupRuleRequest({ columns: data.columns, rule: data.rule }, { sections: state.sections }));
    const titles = {};
    (asked.rule ? asked.rule.options : []).forEach((option) => {
      const assignment = harnessStore.get(`assignments/${option.assignmentId}`);
      if (!assignment || !(assignment.assignedClassIds || []).includes(cls)) throw rejection('failed-precondition', 'That MathMaster assignment is not assigned to this class. Assign it first.');
      titles[option.assignmentId] = String(assignment.title || '');
    });
    const next = teamsSyncHarnessInput(() => applyTeamsMakeupRuleRequest(state, asked, { classId: cls, titles, by: 'teacher', at: new Date().toISOString() }));
    const saved = { ...state, makeupRules: next.makeupRules, makeups: next.makeups };
    harnessStore.set(`teamsSyncClasses/${cls}`, saved);
    return { classId: cls, makeups: teamsMakeupLinkState(saved), makeupRules: teamsMakeupRuleState(saved) };
  },
  setTeamsSyncRoute: (data = {}) => {
    const cls = requireClassTeacher(data.classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    if (!(state.sections || []).length) throw rejection('failed-precondition', 'Link this class to its TEAMS section first.');
    const asked = teamsSyncHarnessInput(() => normalizeTeamsRouteRequest(data, cls));
    // As the server: the class's stored switch, never the request's.
    const routes = teamsSyncHarnessInput(() => applyTeamsRouteRequest(state.routes, asked, { by: 'teacher', at: new Date().toISOString(), extraCreditWrites: teamsExtraCreditWritesOn(state.capabilities) }));
    harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, routes });
    return { classId: cls, routes: teamsRouteState(teamsRoutesInForce({ ...state, routes })) };
  },
  setTeamsSyncPracticePass: (data = {}) => {
    const cls = requireClassTeacher(data.classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    let asked;
    try {
      asked = normalizeTeamsPracticePassRequest(data);
    } catch (error) {
      if (error instanceof TeamsPracticePassError) throw rejection('invalid-argument', error.message);
      throw error;
    }
    const next = { ...state, classId: cls, ...asked, practicePassUpdatedAt: new Date().toISOString() };
    harnessStore.set(`teamsSyncClasses/${cls}`, next);
    return { classId: cls, practicePass: teamsPracticePassState(next) };
  },
  getTeamsSyncMirror: ({ classId } = {}) => {
    const cls = requireClassTeacher(classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    return {
      classId: cls,
      practicePass: teamsPracticePassState(state),
      selection: teamsSelectionState(state.selection),
      sendOnce: activeTeamsSendOnce(state.sendOnce, Date.now()),
      makeups: teamsMakeupLinkState(state),
      makeupRules: teamsMakeupRuleState(state),
      routes: teamsRouteState(teamsRoutesInForce(state)),
      sections: (state.sections || []).map(({ sectionRef }) => {
        const stored = state.mirror?.[sectionRef] || null;
        const copy = state.copies?.[sectionRef] || null;
        return {
          sectionRef, readAt: stored?.readAt || null, preview: stored?.preview === true, tooLarge: false, mirror: stored ? parseTeamsMirror(stored.mirror) : null,
          copy: copy ? { readAt: copy.readAt, preview: copy.preview, tooLarge: !copy.copy, gradebook: parseTeamsGradebookCopy(copy.copy) } : null,
        };
      }),
    };
  },
  /*
   * The teacher's TEAMS outlook and "View as student" (plan 2026-12-04,
   * phase 6). The harness holds no TEAMS gradebook of its own, so a page
   * asks for one:
   *
   *   &teamsOutlook=1      a small synthetic class, answered by the server's
   *                        own planners (tests/platform/fixtures/classTeamsOutlook.mjs)
   *   &teamsOutlook=error  the outlook cannot be loaded
   *   (absent)             what the server answers a class TEAMS has not
   *                        been read for
   *
   * Every call is kept in window.__mmTeamsOutlookCalls for the journeys.
   */
  getClassTeamsOutlook: ({ classId } = {}) => {
    const cls = requireClassTeacher(classId);
    teamsOutlookCalls().push({ name: 'getClassTeamsOutlook', classId: cls });
    const asked = teamsOutlookMode();
    if (asked === 'error') throw rejection('unavailable', 'The server could not be reached.');
    const linked = (harnessStore.get(`teamsSyncClasses/${cls}`)?.sections || []).length > 0;
    if (!linked) return { classId: cls, rows: [], reason: OUTLOOK_NOTHING.NOT_LINKED };
    if (asked !== '1' && asked !== 'passes') return { classId: cls, rows: [], reason: OUTLOOK_NOTHING.NOT_READ };
    const outlook = buildClassTeamsOutlookFixture(teamsOutlookSchool(cls));
    // The long game (plan 2026-12-05), `&longGame=1`: S1, EX1 and the year per row.
    return longGameMode() ? withLongGameOutlook(outlook, { noticesOn: harnessStore.get(`teamsSyncClasses/${cls}`)?.longGameNotices !== false }) : outlook;
  },
  setTeamsLongGameNotices: ({ classId, on } = {}) => {
    const cls = requireClassTeacher(classId);
    if (typeof on !== 'boolean') throw rejection('invalid-argument', 'Say on (true) or off (false).');
    teamsOutlookCalls().push({ name: 'setTeamsLongGameNotices', classId: cls, on });
    harnessStore.set(`teamsSyncClasses/${cls}`, { ...(harnessStore.get(`teamsSyncClasses/${cls}`) || {}), longGameNotices: on });
    return { classId: cls, on };
  },
  getStudentTeamsGrades: ({ classId, studentId, whatIf } = {}) => {
    const cls = requireClassTeacher(classId);
    teamsOutlookCalls().push({ name: 'getStudentTeamsGrades', classId: cls, studentId, ...(whatIf ? { whatIf } : null) });
    const answer = ['1', 'passes'].includes(teamsOutlookMode())
      ? buildStudentTeamsGradesFixture({ ...teamsOutlookSchool(cls), studentId: String(studentId || ''), whatIf: whatIf && whatIf.classId === cls ? whatIf : null })
      : null;
    if (!answer) throw rejection('permission-denied', 'That student is not in this class.');
    if (!longGameMode()) return answer;
    const row = buildClassTeamsOutlookFixture(teamsOutlookSchool(cls)).rows.findIndex((entry) => entry.studentId === String(studentId || ''));
    return withLongGameForStudent(answer, row);
  },
  teamsSyncStep: ({ classId, runnerId, readbacks, outcomes, dryRun } = {}) => {
    const cls = requireClassTeacher(classId);
    const state = harnessStore.get(`teamsSyncClasses/${cls}`) || {};
    const result = teamsSyncHarnessInput(() => runTeamsSyncStep({
      classState: state, targets: state.targets || [], ledger: state.ledger || {}, readbacks, outcomes, runnerId, now: Date.now(), dryRun: dryRun === true,
    }));
    // The gradebook mirror, as the callable keeps it: one per section.
    const mirrorDocs = {
      ...(result.mirror ? { mirror: Object.fromEntries(Object.entries(result.mirror).map(([ref, value]) => [ref, { readAt: value.readAt, preview: dryRun === true, mirror: serializeTeamsMirror(value) || '' }])) } : {}),
      // The whole-gradebook copy, one per section read, beside the mirror.
      ...(result.copies ? { copies: { ...state.copies, ...Object.fromEntries(Object.entries(result.copies).map(([ref, value]) => [ref, { readAt: value.readAt, preview: dryRun === true, copy: serializeTeamsGradebookCopy(value) || '' }])) } } : {}),
    };
    // The new mirror and copy go last: the class state carries the old ones
    // (it is the stored document), and must not put them back over these.
    if (result.changed) harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, ...JSON.parse(JSON.stringify(result.classState)), ...mirrorDocs, ledger: JSON.parse(JSON.stringify(result.ledger)) });
    // A preview keeps only what TEAMS showed, as the callable does.
    else if (result.teamsColumns) harnessStore.set(`teamsSyncClasses/${cls}`, { ...state, ...mirrorDocs, teamsColumns: JSON.parse(JSON.stringify(result.teamsColumns)) });
    return result.response;
  },
  listGradeTransferState: ({ classIds = [] } = {}) => ({
    snapshots: harnessStore.paths('gradeTransferSnapshots/')
      .map((path) => ({ id: path.split('/')[1], ...harnessStore.get(path) }))
      .filter((snapshot) => classIds.includes(snapshot.classId))
      .map((snapshot) => ({ ...snapshot, createdAt: iso(snapshot.createdAt), uploadConfirmedAt: iso(snapshot.uploadConfirmedAt) })),
    practicePassKeys: [],
  }),
  persistGradeTransferSnapshot: ({ snapshot }) => {
    if (harness.failNextPersists > 0) {
      harness.failNextPersists -= 1;
      throw Object.assign(new Error('deadline-exceeded: the save timed out (simulated)'), { code: 'functions/deadline-exceeded' });
    }
    const path = `gradeTransferSnapshots/${snapshot.transferId}`;
    const existing = harnessStore.get(path);
    if (existing) {
      if (JSON.stringify(existing.rows) !== JSON.stringify(snapshot.rows)) throw new Error('already-exists: Transfer id already belongs to a different immutable snapshot.');
      return { transferId: snapshot.transferId };
    }
    harnessStore.set(path, { ...snapshot, teacherEmail: TEACHER_EMAIL, sectionKey: snapshot.sectionKey || null, createdAt: Timestamp.now() });
    return { transferId: snapshot.transferId };
  },
  confirmGradeTransferUploaded: ({ transferId }) => {
    const path = `gradeTransferSnapshots/${transferId}`;
    const existing = harnessStore.get(path);
    if (!existing) throw new Error('not-found: Export snapshot was not found.');
    if (!existing.uploadConfirmedAt) harnessStore.update(path, { uploadConfirmedAt: Timestamp.now(), uploadConfirmedByEmail: TEACHER_EMAIL });
    return { transferId, confirmed: true };
  },
  // Setting or correcting a district (SIS) ID, with the REAL rules the
  // callable runs (functions/shared/studentDistrictId.mjs): digits only; the
  // teacher of record or the root administrator; refused when another student
  // already answers to the number — as a stored district ID or as an account
  // ID, leading zeros ignored; and an audit entry keeping the previous value.
  // Only the district ID fields change: never the account ID or the work.
  setStudentSisId: ({ studentId: rawId, sisStudentId: rawDistrictId } = {}) => {
    const studentId = String(rawId || '').trim();
    if (!studentId || studentId.length > 180 || studentId.includes('/')) throw callableError('invalid-argument', 'studentId is required.');
    const checked = validateDistrictStudentIdInput(rawDistrictId);
    if (!checked.ok) throw callableError('invalid-argument', checked.error);
    const path = `grades/${studentId}`;
    const stored = harnessStore.get(path);
    if (!stored) throw callableError('not-found', 'That student is not on the MathMaster roster.');
    const student = selectFields(stored, ['assignedTeacherEmail', 'classId', 'sisStudentId']);
    const classRecord = student.classId ? harnessStore.get(`classes/${student.classId}`) || null : null;
    if (!mayChangeStudentDistrictId({ callerEmail: TEACHER_EMAIL, isRootAdmin: harness.rootAdmin === true, student, classRecord })) {
      throw callableError('permission-denied', "Only this student's teacher of record can change the student's district ID.");
    }
    const variants = new Set(districtStudentIdVariants(checked.value));
    const roster = rosterPaths().map((rosterPath) => ({ id: rosterPath.split('/')[1], data: harnessStore.get(rosterPath) || {} }));
    const conflict = findDistrictStudentIdConflict({
      studentId,
      districtId: checked.value,
      districtIdHolders: roster.filter(({ data }) => variants.has(String(data.sisStudentId ?? '').trim())).map(({ id }) => id),
      accountIdHolders: roster.filter(({ id }) => variants.has(id)).map(({ id }) => id),
    });
    if (conflict) throw callableError('already-exists', conflict.message);
    const change = districtIdChangeRecord({ studentId, student, districtId: checked.value, classId: student.classId || null });
    harnessStore.update(path, {
      sisStudentId: checked.value,
      sisStudentIdVerifiedAt: Timestamp.now(),
      sisStudentIdVerifiedBy: TEACHER_EMAIL,
      updatedAt: Timestamp.now(),
    });
    harnessStore.set(`adminAuditLog/sis_${studentId}_${Date.now()}`, {
      actorUid: 'harness-teacher-uid', actorEmail: TEACHER_EMAIL, action: 'sis_student_id_set', target: studentId,
      details: change.details, createdAt: Timestamp.now(),
    });
    return change.response;
  },
  // The Student Case Review's read-only callable, with the real request
  // validation, teacher-of-record decision and response projection
  // (functions/shared/caseReviewEvidence.mjs) over the in-memory store.
  loadStudentCaseEvidence: (data) => {
    const validation = validateCaseEvidenceRequest(data);
    if (!validation.ok) throw Object.assign(new Error(`invalid-argument: ${validation.errors.join(' ')}`), { code: 'functions/invalid-argument' });
    const { studentId, assignmentIds } = validation.request;
    const student = harnessStore.get(`grades/${studentId}`) || null;
    const classRecord = student?.classId ? harnessStore.get(`classes/${student.classId}`) || null : null;
    const decision = authorizeCaseEvidenceCaller({ callerEmail: TEACHER_EMAIL, callerRole: 'teacher', student, classRecord });
    if (!decision.allowed) {
      throw Object.assign(new Error('permission-denied: Only this student\'s teacher may load case review evidence.'), { code: decision.reason === 'student-not-found' ? 'functions/not-found' : 'functions/permission-denied' });
    }
    const wanted = new Set(assignmentIds);
    const events = harnessStore.paths(`grades/${studentId}/evidenceEvents/`)
      .map((path) => ({ id: path.split('/').pop(), data: harnessStore.get(path) }))
      .filter((entry) => wanted.has(entry.data?.source?.assignmentId));
    const receipts = harnessStore.paths('studentSubmissionReceipts/').map((path) => harnessStore.get(path))
      .filter((receipt) => receipt?.studentId === studentId && wanted.has(receipt?.assignmentId));
    const drafts = {};
    assignmentIds.forEach((assignmentId) => {
      const draft = harnessStore.get(`studentWorkspaceDrafts/${workspaceDraftDocumentId({ studentId, assignmentId })}`);
      // The real callable reads these three fields only (a Firestore field mask).
      if (draft) drafts[assignmentId] = { practice: draft.practice, practiceUpdatedAt: draft.practiceUpdatedAt, updatedAt: draft.updatedAt };
    });
    const audits = harnessStore.paths(`grades/${studentId}/gradeOverrideAudits/`).map((path) => harnessStore.get(path));
    // Recovery / Recovery Practice misconception evidence (server-only).
    const misconceptionRecords = harnessStore.paths(`grades/${studentId}/misconceptionEvidence/`)
      .map((path) => ({ id: path.split('/').pop(), data: harnessStore.get(path) }))
      .filter((entry) => wanted.has(entry.data?.source?.assignmentId));
    return buildCaseEvidenceResponse({ request: validation.request, events, receipts, drafts, audits, misconceptionRecords, nowMs: Date.now() });
  },
  // The case review's conduct section (functions/disciplineFunctions.js
  // loadStudentConductEvidence): the real request validation, the case
  // review's own teacher decision and the real projection, over the store's
  // Discipline Tracker records and Parent Contacts.
  loadStudentConductEvidence: (data) => {
    let request;
    try { request = validateConductEvidenceRequest(data); } catch (error) {
      if (error instanceof ConductEvidenceInputError) throw rejection('invalid-argument', error.message);
      throw error;
    }
    const student = harnessStore.get(`grades/${request.studentId}`) || null;
    const classRecord = student?.classId ? harnessStore.get(`classes/${student.classId}`) || null : null;
    const decision = authorizeCaseEvidenceCaller({ callerEmail: TEACHER_EMAIL, callerRole: 'teacher', student, classRecord });
    if (!decision.allowed) {
      throw rejection(decision.reason === 'student-not-found' ? 'not-found' : 'permission-denied', 'Only this student\'s teacher may load their conduct records.');
    }
    const byStudent = (prefix) => harnessStore.paths(prefix)
      .map((path) => ({ id: path.split('/').pop(), ...harnessStore.get(path) }))
      .filter((entry) => entry.studentId === request.studentId);
    return buildConductEvidenceResponse({
      ...request,
      incidents: byStudent('disciplineIncidents/'),
      contacts: byStudent('parentContactLogs/'),
      callerEmail: TEACHER_EMAIL,
    });
  },
  // The Response Inspector, as functions/index.js inspectStudentResponse
  // answers: the same checks in the same order (a teacher; this student's
  // teacher of record; not a Test Cycle; an assignment the student's class
  // has; a question with an attempt), the same reads (the record, the evidence
  // stored beside it — trusted only for the attempt it was taken from — the
  // saved workspace and the audits) and the same shared model, so the screen
  // the journeys open is the one production renders. The real callable's
  // boundaries run against the emulators
  // (tests/integration/callableBoundaries/responseInspectorBoundaries.test.mjs).
  // The shared grading modules load on the first call only.
  inspectStudentResponse: async ({ studentId, assignmentId, questionIndex } = {}) => {
    const student = String(studentId || '').trim();
    const assignmentKey = String(assignmentId || '').trim();
    const index = Number(questionIndex);
    if (!student || !assignmentKey || !Number.isInteger(index) || index < 0) throw rejection('invalid-argument', 'Student, assignment, and question are required.');
    const grade = harnessStore.get(`grades/${student}`) || null;
    const assignmentDoc = harnessStore.get(`assignments/${assignmentKey}`) || null;
    if (!grade || !assignmentDoc) throw rejection('not-found', 'The student or assignment was not found.');
    const classRecord = grade.classId ? harnessStore.get(`classes/${grade.classId}`) || null : null;
    if (lower(classRecord?.teacherOfRecord) !== lower(TEACHER_EMAIL)) throw rejection('permission-denied', "Only this student's teacher of record may inspect responses.");
    const assignment = { id: assignmentKey, ...assignmentDoc };
    if (String(assignment?.assessmentPolicy?.mode || '') === 'testCycle') throw rejection('failed-precondition', 'Secure Test Cycle results use the dedicated assessment correction workflow.');
    if (!(Array.isArray(assignment.assignedClassIds) ? assignment.assignedClassIds : []).map(String).includes(String(grade.classId || ''))) {
      throw rejection('permission-denied', "This assignment is not assigned to the student's current class.");
    }
    // functions/lib/assignmentRuntime.js runtimeQuestionsFromAssignment.
    const questions = Number(assignment.schemaVersion) !== 5 ? [] : (Array.isArray(assignment.sections) ? assignment.sections : []).flatMap((section) => (
      (Array.isArray(section?.questions) ? section.questions : []).map((entry) => ({ ...entry, activityRole: entry?.activityRole || section?.role || 'classwork', sectionId: section?.id || null, sectionTitle: section?.title || null }))
    ));
    const question = questions[index];
    if (!question) throw rejection('not-found', 'The question was not found.');
    const tracker = grade.gradesByAssignment?.[assignmentKey] || {};
    const record = tracker[String(index)] || tracker[index] || null;
    const attempted = record && (Number(record.totalAttempts || record.attemptCount || 0) > 0 || ['correct', 'expired'].includes(record.status) || Number(record.bestPartialCredit ?? record.partialCredit ?? 0) > 0);
    if (!attempted) throw rejection('failed-precondition', 'There is no submitted attempt to inspect.');
    const override = grade.teacherGradeOverridesByAssignment?.[assignmentKey]?.[String(index)] ?? null;
    const section = (Array.isArray(assignment.sections) ? assignment.sections : []).find((candidate) => (
      Array.isArray(candidate?.questions) && candidate.questions.some((entry) => entry?.questionId === question.questionId)
    )) || null;
    const inspector = await import('../../../functions/shared/responseInspector.mjs');
    const stored = harnessStore.get(`grades/${student}/responseInspectionEvidence/${inspector.responseInspectionEvidenceDocumentId({ assignmentId: assignmentKey, questionIndex: index })}`) || null;
    // functions/index.js trustedResponseInspectionEvidence.
    const trusted = stored
      && String(stored.assignmentId || '') === assignmentKey
      && Number(stored.questionIndex) === index
      && String(record.lastSubmissionId || '') !== ''
      && String(stored.submissionId || '') === String(record.lastSubmissionId || '')
      && Number(stored.variantIndex ?? 0) === Number(record.variantIndex ?? 0)
      && Number(stored.totalAttempts ?? 0) === Number(record.totalAttempts ?? record.attemptCount ?? 0);
    const gradingEvidence = trusted && stored.evidence && typeof stored.evidence === 'object' ? stored.evidence : null;
    const workspace = inspector.resolveGradedWorkspace({
      document: harnessStore.get(`studentWorkspaceDrafts/${workspaceDraftDocumentId({ studentId: student, assignmentId: assignmentKey })}`) || null,
      questionIndex: index,
      variantIndex: record?.variantIndex || 0,
      submittedAt: gradingEvidence?.submittedAt || record?.lastAttemptAt || null,
    });
    const auditHistory = harnessStore.paths(`grades/${student}/gradeOverrideAudits/`)
      .map((path) => harnessStore.get(path) || {})
      .filter((entry) => entry.assignmentId === assignmentKey && Number(entry.questionIndex) === index)
      .sort((left, right) => String(left.at || '').localeCompare(String(right.at || '')))
      .slice(-50);
    return inspector.buildInspectorModel({
      assignment,
      question,
      questionIndex: index,
      section,
      student: { id: student, classId: grade.classId || null, displayName: grade.displayName || null, firstName: grade.firstName, lastName: grade.lastName },
      record,
      workspace,
      override,
      gradingEvidence,
      auditHistory,
    });
  },
  // Answers that arrived after the close, from the receipts, as gradingFunctions.js reviewLateAnswers lists and decides
  // them: by the class each student is in now. One class the caller does not teach refuses the whole request; the root
  // administrator may ask for any, and for the students in none. Counting marks the receipt; the grade is not modelled.
  reviewLateAnswers: ({ action = 'list', classIds = [], studentIds = [], noClass = false, receiptIds = [], count } = {}) => {
    if (noClass && harness.rootAdmin !== true) throw rejection('permission-denied', 'Only the MathMaster administrator can do this.');
    const wanted = classIds.map((classId) => (harness.rootAdmin === true ? String(classId || '').trim() : requireClassTeacher(classId)));
    if (!wanted.length && !noClass) throw rejection('invalid-argument', 'Choose a class.');
    const classNow = (receipt) => {
      const classId = harnessStore.get(`grades/${receipt.studentId}`)?.classId || null;
      return classId && (wanted.includes(classId) || harnessStore.get(`classes/${classId}`)?.teacherOfRecord) ? classId : null;
    };
    const isHere = (receipt) => (classNow(receipt) === null ? noClass : wanted.includes(classNow(receipt)));
    if (action !== 'list') {
      if (typeof count !== 'boolean') throw rejection('invalid-argument', 'Choose whether they count.');
      const results = receiptIds.map((receiptId) => {
        const path = `studentSubmissionReceipts/${receiptId}`;
        const receipt = harnessStore.get(path);
        if (!receipt || !isHere(receipt)) throw rejection('permission-denied', 'A student in this list is no longer in this class.');
        if (receipt.disposition !== 'held-for-teacher') return { receiptId, disposition: 'duplicate', reason: null };
        const disposition = count ? 'accepted' : 'permanently-invalid';
        harnessStore.set(path, { ...receipt, disposition, reason: count ? null : 'teacher-did-not-count', teacherReview: { classId: wanted[0] || null, count } });
        return { receiptId, disposition, reason: null };
      });
      return { classId: wanted[0] || null, count, results };
    }
    const answers = harnessStore.paths('studentSubmissionReceipts/')
      .map((path) => ({ ...harnessStore.get(path), receiptId: path.split('/').pop() }))
      .filter((receipt) => receipt.disposition === 'held-for-teacher' && (wanted.includes(receipt.classId) || studentIds.includes(receipt.studentId)) && isHere(receipt))
      .map((receipt) => ({
        receiptId: receipt.receiptId, classId: classNow(receipt), studentId: receipt.studentId, assignmentId: receipt.assignmentId,
        questionNumber: Number(receipt.questionIndex) + 1, arrivedAt: receipt.issuedAt, deviceSaysAt: receipt.capturedAt, closedAt: receipt.closedAt,
        fromAnotherClass: receipt.classId !== classNow(receipt),
        assignmentTitle: receipt.classId !== classNow(receipt) ? harnessStore.get(`assignments/${receipt.assignmentId}`)?.title || null : null,
      }));
    return { answers, truncated: false };
  },
  // The class's week from the same documents the student's own callables read (getMyWeeklyPathCompletions and
  // getStudentWeeklyPathGoalSnapshot below), by the same completion rule. A student with none of them has no entry.
  getTeacherWeeklyPathCompletions: ({ classId, weekKey } = {}) => {
    if (harness.weeklyPathFails) throw Object.assign(new Error('internal'), { code: 'functions/internal' });
    const byStudentId = {};
    const goalsByStudentId = {};
    const sessions = harnessStore.paths('pathSessions/').map((path) => ({ id: path.split('/').pop(), data: harnessStore.get(path) }));
    harnessStore.paths('grades/').filter((path) => path.split('/').length === 2 && harnessStore.get(path)?.classId === classId).forEach((path) => {
      const studentId = path.split('/').pop();
      const own = sessions.filter((entry) => entry.data?.studentId === studentId);
      if (own.length) byStudentId[studentId] = collectWeeklyPathSessions({ sessions: own, weekKey }).completions;
      const goal = harnessStore.get(`weeklyPathGoalSnapshots/${studentId}__${weekKey}`);
      if (goal) goalsByStudentId[studentId] = goal;
    });
    return { byStudentId, goalsByStudentId, truncated: harness.weeklyPathCut };
  },
  // A class's weekly Path auto-publish setting (functions/index.js
  // getWeeklyPathClassroomSync / setWeeklyPathClassroomSync): the class's
  // teacher of record only; off at 100 points until a teacher turns it on.
  getWeeklyPathClassroomSync: ({ classId } = {}) => {
    const cls = requireClassTeacher(classId);
    const config = harnessStore.get(`weeklyPathClassroomConfig/${cls}`) || null;
    return {
      classId: cls,
      enabled: config?.enabled === true,
      maxPoints: Number(config?.maxPoints) || 100,
      updatedAt: iso(config?.updatedAt),
      updatedByEmail: config?.updatedByEmail || null,
    };
  },
  setWeeklyPathClassroomSync: ({ classId, enabled, maxPoints } = {}) => {
    const cls = requireClassTeacher(classId);
    const requested = Number(maxPoints);
    const points = Number.isFinite(requested) ? Math.max(1, Math.min(1000, Math.round(requested))) : 100;
    harnessStore.set(`weeklyPathClassroomConfig/${cls}`, {
      ...harnessStore.get(`weeklyPathClassroomConfig/${cls}`),
      classId: cls, enabled: enabled === true, maxPoints: points, updatedByEmail: TEACHER_EMAIL, updatedAt: Timestamp.now(),
    });
    return { classId: cls, enabled: enabled === true, maxPoints: points };
  },
  // A teacher's read of one student's rewards, as
  // functions/shared/rewardActionStore.mjs loadStudentRewardsForTeacher does it
  // (that module imports node:crypto, so its reads are mirrored here): the
  // class's teacher of record only, the student in that class, then the
  // student's grants, redemptions, latest Class Points and Live Challenge
  // reward explanations for the class.
  // Growth rewards (functions/lib/growthRewards.js): a signed-in student's app
  // asks once per session for awards earned since the last visit. The harness
  // has no records that earn one, so it answers like a sync with nothing new.
  syncStudentGrowthRewards: () => ({ delivered: [], alreadyDelivered: 0, skipped: [] }),
  getStudentRewards: ({ studentId, classId } = {}) => {
    const student = String(studentId || '').trim();
    const cls = String(classId || '').trim();
    if (!student || !cls) throw rejection('invalid-argument', 'Choose a student and a class.');
    const classRecord = harnessStore.get(`classes/${cls}`) || null;
    const studentRecord = harnessStore.get(`grades/${student}`) || null;
    if (!classRecord || !studentRecord) throw rejection('not-found', 'That class or student was not found.');
    if (String(studentRecord.classId || '') !== cls) throw rejection('failed-precondition', 'This student does not currently belong to that class.');
    if (lower(classRecord.teacherOfRecord) !== lower(TEACHER_EMAIL) || lower(studentRecord.assignedTeacherEmail) !== lower(classRecord.teacherOfRecord)) {
      throw rejection('permission-denied', "Only this class's teacher of record may do that.");
    }
    const account = harnessStore.get(`classPointAccounts/${student.length}:${student}:${cls}`) || {};
    const matches = harnessStore.paths('liveChallengeMatchResults/')
      .map((path) => ({ roomId: path.split('/')[1], ...harnessStore.get(path) }))
      .filter((match) => Array.isArray(match.studentIds) && match.studentIds.includes(student) && match.classId === cls)
      .sort((a, b) => (Number(b.finalizedAtMs) || 0) - (Number(a.finalizedAtMs) || 0))
      .slice(0, 6);
    return {
      studentId: student,
      classId: cls,
      account: { balance: Number(account.balance) || 0, lifetimeEarned: Number(account.lifetimeEarned) || 0, lifetimeSpent: Number(account.lifetimeSpent) || 0 },
      grants: documentsWhere('rewardGrants', { studentId: student, classId: cls }).map(plainTimes),
      redemptions: documentsWhere('classPointRewardRedemptions', { studentId: student, classId: cls }).map(plainTimes),
      transactions: documentsWhere('classPointTransactions', { studentId: student, classId: cls })
        .sort((a, b) => (Number(new Date(iso(b.createdAt) || 0)) || 0) - (Number(new Date(iso(a.createdAt) || 0)) || 0))
        .slice(0, 30)
        .map(plainTimes),
      challenges: matches.map((match) => explainStudentChallengeRewards({
        matchResult: match, job: harnessStore.get(`liveChallengeAchievementJobs/${match.roomId}`) || null, studentId: student,
      })),
      // Late Pass uses, as functions/shared/latePassStore.mjs describeLatePassUseForTeacher shapes them.
      latePassUses: documentsWhere('latePassUses', { studentId: student, classId: cls }).map((use) => ({
        useId: use.useId || use.id, assignmentId: use.assignmentId, assignmentTitle: use.assignmentTitle || 'Assignment',
        usedAt: use.usedAt || null, windowEndsAt: use.windowEndsAt || null, reopens: use.reopens || [],
        beforePercent: null, afterPercent: null, markingPeriodId: use.markingPeriodId || null, reversal: use.reversal || null,
        state: use.status === 'reversed' ? 'undone' : (Date.parse(use.windowEndsAt || '') > Date.now() ? 'open' : 'nothing'),
      })),
    };
  },
  // The Late Pass, the teacher's side (functions/shared/latePassStore.mjs): the
  // class's teacher of record only. The harness has no Late Pass uses unless a
  // journey writes one, so the class line reads "none used yet".
  getLatePassClassSummary: ({ classId } = {}) => {
    const cls = String(classId || '').trim();
    if (!cls) throw rejection('invalid-argument', 'Choose a class.');
    const classRecord = harnessStore.get(`classes/${cls}`) || null;
    if (!classRecord) throw rejection('not-found', 'That class was not found.');
    if (lower(classRecord.teacherOfRecord) !== lower(TEACHER_EMAIL)) throw rejection('permission-denied', "Only this class's teacher of record can do that.");
    const uses = documentsWhere('latePassUses', { classId: cls }).filter((use) => use.status !== 'reversed');
    return { classId: cls, used: uses.length, finishedInTime: 0, open: uses.filter((use) => Date.parse(use.windowEndsAt || '') > Date.now()).length, students: new Set(uses.map((use) => use.studentId)).size };
  },
  setLatePassClassPolicy: ({ classId, enabled, openAtOnce, perWeek } = {}) => {
    const cls = String(classId || '').trim();
    if (!cls) throw rejection('invalid-argument', 'Choose a class.');
    const classRecord = harnessStore.get(`classes/${cls}`) || null;
    if (!classRecord) throw rejection('not-found', 'That class was not found.');
    if (lower(classRecord.teacherOfRecord) !== lower(TEACHER_EMAIL)) throw rejection('permission-denied', "Only this class's teacher of record can do that.");
    if (typeof enabled !== 'boolean') throw rejection('invalid-argument', 'Say whether Late Passes are on or off.');
    const open = Number(openAtOnce);
    const week = Number(perWeek);
    if (!Number.isInteger(open) || open < 1 || open > 4 || !Number.isInteger(week) || week < 1 || week > 7) throw rejection('invalid-argument', 'Choose the limits from the lists.');
    const previous = harnessStore.get(`latePassClassPolicies/${cls}`) || {};
    const policy = { schemaVersion: 1, classId: cls, enabled, openAtOnce: open, perWeek: week, pricePoints: null, revision: (Number(previous.revision) || 0) + 1, updatedAt: new Date().toISOString(), updatedByEmail: TEACHER_EMAIL };
    harnessStore.set(`latePassClassPolicies/${cls}`, policy);
    return { outcome: 'saved', policy: { enabled, openAtOnce: open, perWeek: week, pricePoints: null, revision: policy.revision } };
  },
  // The Late Pass, the student's side (functions/shared/latePassStore.mjs
  // spendLatePass), for the "Use a Late Pass" step (latePassStepJourneys.mjs).
  // Not the server's decision: the harness answers "allowed" while the student
  // holds a pass and has no window open, with the server's own words.
  checkLatePassUse: ({ assignmentId } = {}) => latePassAnswer(assignmentId),
  useLatePass: ({ assignmentId } = {}) => {
    const answer = latePassAnswer(assignmentId);
    if (!answer.allowed) throw rejection('failed-precondition', answer.message);
    const student = harnessStudentId();
    const [grant] = availableLatePasses(student);
    const assignment = harnessStore.get(`assignments/${assignmentId}`) || {};
    const use = {
      useId: `lpu_${student}_${assignmentId}`, studentId: student, classId: harnessStore.get(`grades/${student}`)?.classId || null, assignmentId,
      assignmentTitle: assignment.title || 'Assignment', status: 'redeemed', grantId: grant.id, usedAt: new Date().toISOString(), windowEndsAt: answer.windowEndsAt, reopens: answer.reopens,
    };
    harnessStore.set(`latePassUses/${use.useId}`, use);
    harnessStore.set(`rewardGrants/${grant.id}`, { ...harnessStore.get(`rewardGrants/${grant.id}`), status: 'redeemed' });
    return { outcome: 'used', replay: false, useId: use.useId, use, ...answer, passesHeld: answer.passesHeld - 1 };
  },
  // The signed-in student's frozen weekly Path commitment, if one exists
  // (functions/index.js getStudentWeeklyPathGoalSnapshot).
  getStudentWeeklyPathGoalSnapshot: ({ weekKey } = {}) => {
    const studentId = requireStudent();
    const key = String(weekKey || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !Number.isFinite(Date.parse(`${key}T00:00:00Z`))) {
      throw rejection('invalid-argument', 'A valid weekly Path weekKey is required.');
    }
    return { success: true, goal: harnessStore.get(`weeklyPathGoalSnapshots/${studentId}__${key}`) || null };
  },
  // Setting a student's week (functions/mathPathFunctions.js), only for a
  // journey that asks for it with `weekFreeze=1`: every other journey's week
  // stays unset, as before. The refusal and the count are the server's own
  // (functions/shared/weeklyPathSlotAuthority.mjs).
  ...(new URLSearchParams(window.location.search).get('weekFreeze') === '1' ? {
    resolveWeeklyPathGoalSnapshot: ({ goal } = {}) => {
      const studentId = requireStudent();
      const path = `weeklyPathGoalSnapshots/${studentId}__${goal?.weekKey}`;
      if (harnessStore.get(path)) return { success: true, goal: harnessStore.get(path) };
      const student = harnessStore.get(`grades/${studentId}`);
      const classRecord = harnessStore.get(`classes/${student.classId}`);
      const config = harnessStore.get('settings/weeklyPathGoals')?.byClass?.[student.classId] || null;
      const honors = String(classRecord?.courseLevel || '').toLowerCase() === 'honors';
      let frozen;
      try {
        frozen = freezeWeeklyPathGoalProposal(goal, {
          studentId, classId: student.classId, courseId: goal?.courseId, now: Date.now(),
          requestedSessions: weeklySessionsForClass({ config, honors }), weekStartsOn: config?.weekStartsOn ?? 1,
        });
      } catch (error) { throw rejection(error.code || 'internal', error.message); }
      harnessStore.set(path, { ...frozen, assignmentState: 'assigned' });
      return { success: true, goal: harnessStore.get(path) };
    },
  } : {}),
  ...(DEMO_SCHOOL ? {
    // Freeze the signed-in student's proposed week, once (functions/
    // mathPathFunctions.js resolveWeeklyPathGoalSnapshot): a week already frozen
    // comes back as it is; otherwise the proposal is frozen by the server's own
    // rule (weeklyPathSlotAuthority.mjs freezeWeeklyPathGoalProposal, which the
    // Teacher Path Simulator also runs). Left out, and said so: the server's
    // freeze inputs (the graded count, the short-week reason, the retention
    // checks) are read from records the harness does not keep, so the rule's
    // own defaults stand in for them.
    resolveWeeklyPathGoalSnapshot: ({ goal = {} } = {}) => {
      const studentId = requireStudent();
      const student = harnessStore.get(`grades/${studentId}`);
      if (!student) throw rejection('not-found', 'Your MathMaster student record is unavailable.');
      const classRecord = student.classId ? harnessStore.get(`classes/${student.classId}`) : null;
      if (!classRecord) throw rejection('failed-precondition', 'Your MathMaster class has not been assigned yet.');
      const requestedWeekKey = String(goal?.weekKey || '').trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(requestedWeekKey)) {
        const frozen = harnessStore.get(`weeklyPathGoalSnapshots/${studentId}__${requestedWeekKey}`);
        if (frozen) return { success: true, goal: frozen };
      }
      let proposed;
      try {
        proposed = freezeWeeklyPathGoalProposal(goal || {}, {
          studentId, classId: student.classId, courseId: classRecord.course, now: Date.now(),
          canonicalTeks: toCanonicalKey, displayTeks: toDisplayCode,
        });
      } catch (error) {
        if (error?.name === 'WeeklyPathGoalError') throw rejection(error.code, error.message);
        throw error;
      }
      const path = `weeklyPathGoalSnapshots/${studentId}__${proposed.weekKey}`;
      const existing = harnessStore.get(path);
      if (existing) return { success: true, goal: existing };
      const createdAt = Date.now();
      const assigned = { ...proposed, createdAt, updatedAt: createdAt, assignmentState: 'assigned' };
      harnessStore.set(path, assigned);
      return { success: true, goal: assigned };
    },
  } : {}),
  // A student entering a Live Challenge they were invited to (functions/index.js
  // joinLiveChallenge), as far as a lobby needs it: only the room on their own
  // invite; their row is marked joined and the invite says joined (running
  // once the game has started). Rounds, roster and time multipliers are the
  // real callable's (the Live Challenge drivers run it against the emulator).
  joinLiveChallenge: ({ roomId: rawRoomId } = {}) => {
    const studentId = requireStudent();
    const roomId = String(rawRoomId || '').trim();
    const invite = harnessStore.get(`liveChallengeInvites/${studentId}`);
    if (!invite || invite.roomId !== roomId) throw rejection('permission-denied', 'This Live Challenge was not assigned to you.');
    const room = harnessStore.get(`liveChallengeRooms/${roomId}`);
    if (!room) throw rejection('not-found', 'That Live Challenge has ended.');
    const playerPath = `liveChallengeRooms/${roomId}/players/${invite.playerKey}`;
    const rejoined = harnessStore.get(playerPath)?.joined === true;
    harnessStore.update(playerPath, { joined: true });
    harnessStore.update(`liveChallengeInvites/${studentId}`, { status: room.status === 'running' ? 'running' : 'joined' });
    return { roomId, joined: true, playerKey: invite.playerKey, rejoined };
  },
  // A locked-in answer's grading: only the one a driver put on the room beforehand (`harnessGrading`). Scoring is the
  // real callable's, so with none there the call fails as an undeployed function would.
  submitLiveChallengeResponse: ({ roomId } = {}) => {
    requireStudent();
    const grading = harnessStore.get(`liveChallengeRooms/${String(roomId || '').trim()}`)?.harnessGrading;
    if (grading) return grading;
    harness.unimplementedCalls.push('submitLiveChallengeResponse');
    throw unimplementedCallableError('submitLiveChallengeResponse');
  },
  // The signed-in student's weekly Path completions (functions/index.js
  // getMyWeeklyPathCompletions): the shared completion rule
  // (weeklyPathCompletion.mjs) over the student's own pathSessions documents —
  // only a session the server marked "completed" counts.
  getMyWeeklyPathCompletions: ({ weekKey } = {}) => {
    const studentId = requireStudent();
    const key = String(weekKey || '').trim();
    if (!weeklyCompletionWindow(key)) throw rejection('invalid-argument', 'A valid weekly Path weekKey is required.');
    const sessions = harnessStore.paths('pathSessions/')
      .map((path) => ({ id: path.split('/').pop(), data: harnessStore.get(path) }))
      .filter((entry) => entry.data?.studentId === studentId);
    const { completions, inProgress } = collectWeeklyPathSessions({ sessions, weekKey: key });
    return { success: true, weekKey: key, completions, inProgress, truncated: false };
  },
  // Why the signed-in student's deadlines moved, by the callable's own reducer.
  loadMyExtensionReasons: () => {
    const studentId = requireStudent();
    return { reasons: extensionReasonsByAssignment(harnessStore.paths(`grades/${studentId}/attendanceExtensionGrants/`).map((path) => harnessStore.get(path))) };
  },
  // The signed-in student's past weekly goals and grades (functions/index.js
  // getMyWeeklyPathHistory), built by the callable's own builder from the
  // frozen goals and sessions in the harness.
  getMyWeeklyPathHistory: () => {
    const studentId = requireStudent();
    const goalsByWeekKey = {};
    harnessStore.paths(`weeklyPathGoalSnapshots/${studentId}__`).forEach((path) => {
      const goal = harnessStore.get(path);
      if (goal?.weekKey) goalsByWeekKey[goal.weekKey] = goal;
    });
    const sessions = harnessStore.paths('pathSessions/')
      .map((path) => ({ id: path.split('/').pop(), data: harnessStore.get(path) }))
      .filter((entry) => entry.data?.studentId === studentId);
    return { success: true, ...buildWeeklyPathHistory({ goalsByWeekKey, sessions, now: Date.now() }) };
  },
  // A student device's report of what its durable queue still holds
  // (functions/index.js reportStudentDeviceQueue): counts only, written as a
  // whole snapshot, and only when strictly newer than the stored report.
  reportStudentDeviceQueue: ({ deviceId, reportGeneration, summary } = {}) => {
    const studentId = requireStudent();
    const device = String(deviceId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
    if (!device) throw rejection('invalid-argument', 'A device id is required.');
    const report = summary && typeof summary === 'object' ? summary : {};
    const number = (value) => Math.max(0, Math.min(100_000, Number(value) || 0));
    const counts = (value, encodeKeys = false) => Object.fromEntries(Object.entries(value && typeof value === 'object' ? value : {})
      .slice(0, 40).map(([key, count]) => [encodeKeys ? encodeURIComponent(String(key)).slice(0, 300) : String(key).slice(0, 80), number(count)]));
    const generation = Math.max(0, Number(reportGeneration) || 0);
    const summarySchemaVersion = Math.max(1, Number(report.summarySchemaVersion) || 1);
    const path = `studentDevicePersistenceReports/${encodeURIComponent(studentId)}__${device}`;
    const previous = harnessStore.get(path) || {};
    const stored = Math.max(0, Number(previous.reportGeneration) || 0);
    if (!(generation === 0 && stored === 0) && generation <= stored) {
      return { success: true, applied: false, ignored: true, reason: 'superseded-by-newer-report', reportGeneration: generation, storedReportGeneration: stored, summarySchemaVersion };
    }
    harnessStore.set(path, {
      studentId,
      deviceId: device,
      summarySchemaVersion,
      reportGeneration: generation,
      classId: harnessStore.get(`grades/${studentId}`)?.classId || null,
      queued: number(report.queued),
      queuedGradeBearing: number(report.queuedGradeBearing),
      queuedByKind: counts(report.queuedByKind),
      queuedByAssignment: counts(report.queuedByAssignment, true),
      queuedGradeBearingByAssignment: counts(report.queuedGradeBearingByAssignment, true),
      needsReview: number(report.needsReview),
      retired: number(report.retired),
      firstReportedAt: previous.firstReportedAt || Timestamp.now(),
      reportedAt: Timestamp.now(),
    });
    return { success: true, applied: true, ignored: false, reportGeneration: generation, summarySchemaVersion };
  },
  // How new lessons start (behind TEACHING_SETTINGS): the server's own code (fakeTeachingSettings.js).
  teachingSettings,
  // A device's crash counts (reportClientCrashes, functions/lib/platformHealth.js
  // `report`). The server reads its mode from platformFlags/crashReporting,
  // which the harness's school does not have, so reporting is off, and a probe,
  // or any request while reporting is off, is answered with the mode and
  // nothing accepted. The harness keeps no counts. A question MathMaster could
  // not show records a failure (QuestionResolutionBoundary.jsx), and the device
  // asks about it 3 s later (crashReporter.js), so a journey that stays that
  // long, as the throttled held-Recovery journey does, reaches this.
  reportClientCrashes: () => ({
    mode: resolveCrashReportingMode(harnessStore.get(`platformFlags/${CRASH_REPORTING_FLAG}`)),
    accepted: 0,
  }),
};

// The four administrator / integration screens the accessibility scenes open (fakeAdminScreens.js): a callable
// this file implements itself is never replaced by them.
if (DEMO_ADMINISTRATOR_PAGE) Object.assign(handlers, administratorHandlers);
Object.entries(adminScreenHandlers).forEach(([name, handler]) => { if (!handlers[name]) handlers[name] = handler; });

export const getFunctions = () => ({ region: 'harness' });
// `?server=1`: the harness runs server ingestion (fakeServer.js — the shared
// modules functions/index.js runs), so a Submit becomes a canonical attempt
// instead of staying queued. Off by default: the journeys written before it
// read "submitted" from the device's own queue, and still do.
// The demo school (`&demo=1`, demoSchool.js) always runs it: a student's work
// on camera is recorded as production records it, and the teacher's screens
// show it.
harness.serverIngestion = typeof window !== 'undefined' && (new URLSearchParams(window.location.search).get('server') === '1' || DEMO_SCHOOL);
if (harness.serverIngestion) {
  handlers.ingestStudentSubmissions = ({ submissions = [] } = {}) => ingestLikeTheServer({ studentId: requireStudent(), submissions });
  // A student's classwork completion, refreshed from the canonical record
  // (functions/gradingFunctions.js reconcileAssignmentActivityProjection), by
  // the same shared rule and projection (assignmentProjections.mjs). Its
  // helpers are restated as fakeServer.js restates the runtime: the classwork
  // indices are the classwork questions the teacher has not excluded, and no
  // harness student has a reduced-workload omission.
  handlers.reconcileAssignmentActivityProjection = ({ assignmentId } = {}) => {
    const studentId = requireStudent();
    const id = String(assignmentId || '').trim();
    if (!id) throw rejection('invalid-argument', 'An assignmentId is required.');
    const gradeData = harnessStore.get(`grades/${studentId}`);
    const assignment = harnessStore.get(`assignments/${id}`);
    if (!gradeData || !assignment) return { reconciled: false, reason: 'context-unavailable', classworkGrade: null };
    if (!(assignment.assignedClassIds || []).includes(gradeData.classId)) {
      return { reconciled: false, reason: 'assignment-not-assigned-to-class', classworkGrade: null };
    }
    if (assignment.secure === true) return { reconciled: false, reason: 'secure-assignment', classworkGrade: null };
    const questions = (Array.isArray(assignment.sections) ? assignment.sections : []).flatMap((section) => (
      (Array.isArray(section?.questions) ? section.questions : []).map((question) => ({ ...question, activityRole: question?.activityRole || section?.role }))
    ));
    const classworkIndices = questions.reduce((indices, question, index) => (
      question?.teacherExcluded !== true && String(question?.activityRole || '').toLowerCase() === 'classwork' ? [...indices, index] : indices
    ), []);
    const completion = evaluateClassworkCompletionRule({
      classworkIndices,
      assignmentTracker: gradeData.gradesByAssignment?.[id] || {},
      totalTimeSeconds: Number(gradeData.assignmentActivity?.[id]?.totalTimeSeconds) || 0,
      completionRule: assignment.completionRule || {},
    });
    const existingGrade = gradeData.classworkGradesByAssignment?.[id] || null;
    const classworkGrade = classworkGradeProjection({ completion, existingGrade, recordedAt: new Date().toISOString() });
    if (!classworkGrade) return { reconciled: false, reason: 'completion-not-met', completion, classworkGrade: null };
    if (existingGrade && Number(existingGrade.score) === Number(classworkGrade.score)) {
      return { reconciled: false, reason: 'already-recorded', completion, classworkGrade: existingGrade };
    }
    harnessStore.set(`grades/${studentId}`, { ...gradeData, classworkGradesByAssignment: { ...gradeData.classworkGradesByAssignment, [id]: classworkGrade } });
    return { reconciled: true, reason: null, completion, classworkGrade };
  };
}

export const connectFunctionsEmulator = () => {};
export const unimplementedCallableError = (name) => Object.assign(
  new Error(`The teacher harness has no fake for the callable "${name}" (functions/unimplemented). Add one to tests/browser/teacherWorkflow/fakeFunctions.js if a journey needs it.`),
  { code: 'functions/unimplemented', details: { callable: name } },
);

// Every call is counted (harnessStore.stats().callables) with the JSON size of
// what it returned (callableBytes), so a probe can see the roster payload.
const responseBytes = (value) => { try { return JSON.stringify(value ?? {}).length; } catch { return null; } };
// `window.__mmHarness.callableDelayMs = <n>`: every callable answers after n
// ms, as a Cloud Function does over a school network (gradeExportPerfProbe.mjs).
// `window.__mmHarness.failCallables = { <name>: <count> }`: that callable's
// next <count> calls fail as the server's own failure would.
// `window.__mmHarness.call(name, data)`: a callable, called as the extension
// would call it (a probe on the production build cannot import this module).
const harnessStudentId = () => (typeof window !== 'undefined' ? window.__mmHarnessAuth?.currentStudentId?.() : null) || '';
const availableLatePasses = (student) => harnessStore.paths('rewardGrants/')
  .map((path) => ({ id: path.slice('rewardGrants/'.length), ...harnessStore.get(path) }))
  .filter((grant) => grant.studentId === student && grant.rewardCode === 'latePass' && grant.status === 'available');
const latePassAnswer = (assignmentId) => {
  const student = harnessStudentId();
  const held = availableLatePasses(student).length;
  const open = documentsWhere('latePassUses', { studentId: student }).some((use) => use.status === 'redeemed' && Date.parse(use.windowEndsAt || '') > Date.now());
  const refuse = (reason, message) => ({ outcome: 'checked', allowed: false, reason, message, reopens: [], staysClosed: [], passesHeld: held });
  if (!harnessStore.get(`assignments/${assignmentId}`)) return refuse('not-assigned-to-class', 'This assignment is not in your class.');
  if (open) return refuse('window-open', 'You have a Late Pass open already. Finish that one first.');
  if (!held) return refuse('no-pass', 'You have no Late Passes left.');
  const reopens = ['classwork', 'practice'];
  const endsAt = Date.now() + 24 * 60 * 60 * 1000;
  return {
    outcome: 'checked', allowed: true, reason: null, message: null, reopens, staysClosed: [...LATE_PASS_STAYS_CLOSED],
    sentence: latePassSectionsSentence({ reopens, staysClosed: [...LATE_PASS_STAYS_CLOSED] }),
    windowEndsAt: new Date(endsAt).toISOString(), windowEndsWords: latePassTimeWords(endsAt), windowCutShort: false, recoveryMayOpen: true, passesHeld: held,
  };
};

export const httpsCallable = (_functions, name) => async (data) => {
  harness.calls.push({ name, at: Date.now() });
  if (Number(harness.callableDelayMs) > 0) await new Promise((resolve) => { setTimeout(resolve, Number(harness.callableDelayMs)); });
  if (harness.failCallables?.[name] > 0) {
    harness.failCallables[name] -= 1;
    recordHarnessCallable(name, null);
    throw rejection('unavailable', 'The server could not be reached.');
  }
  const handler = handlers[name];
  if (!handler) {
    harness.unimplementedCalls.push(name);
    recordHarnessCallable(name, null);
    console.error(`[teacher harness] callable "${name}" is not implemented in the harness; the call fails as an undeployed function would.`);
    throw unimplementedCallableError(name);
  }
  try {
    const result = await handler(data || {});
    recordHarnessCallable(name, responseBytes(result));
    return { data: result };
  } catch (error) {
    recordHarnessCallable(name, null);
    throw error;
  }
};
harness.call = async (name, data) => (await httpsCallable(null, name)(data)).data;
