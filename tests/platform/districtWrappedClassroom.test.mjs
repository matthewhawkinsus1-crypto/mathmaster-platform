// functions/classroomFunctions.js, and platformEntry.js's two overrides of it,
// UNDER THE REQUEST WRAPPER behave exactly as before
// (functions/lib/districtRequest.js; the lead's standard: run wrapped and as it
// was, on the same inputs, for nine callers and the students of the class,
// tests/platform/helpers/wrappedFunctionsProof.mjs). Twenty-six callables, the
// two grade triggers, the checkpoint job; the OAuth callback and the launch
// redirect are http functions and stay as they are.
//
// Google's APIs are a stand-in that records every call and answers with an id
// (no network); file storage likewise. Every state is built by the platform's
// own functions: the course mapping saved by the teacher, a class join code
// issued (accounts), the assignment published, Ada linked to the course, a
// teacher-confirmed zero (grading), the grade trigger syncing it.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, loadFunctionsModule, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, asShippedWithClassUnstamped, AS_SHIPPED_RUNS, CALLERS, CURRENT, RAN, TEACHER, UNKNOWN, WROTE, asShippedSummaryOf, callerRequest, compareCase, dumpStore, proveIdentical, standInR2SwitchesOff, stateAfter, studentAccount, tableOf, uidOf, unknownDistrictCasesNotRefused, expectClaimRequiredFindings, expectFromRecordsFindings, OWN_SETTINGS_RUNS } from './helpers/wrappedFunctionsProof.mjs';

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

// The shared request context (the same copy the harness loaded).
const functionsRequire = createRequire(new URL('../../functions/index.js', import.meta.url));
// The words a student whose class names no district is refused with (functions/lib/districtRequest.js studentRecordFromClass).
const { STUDENT_CLASS_HAS_NO_DISTRICT } = functionsRequire('./lib/districtRequest.js');

// The deployment's settings these functions read, the same on both sides (no real value).
Object.assign(process.env, {
  GOOGLE_OAUTH_CLIENT_ID: 'test-client-id',
  GOOGLE_OAUTH_CLIENT_SECRET: 'test-client-secret',
  GOOGLE_OAUTH_REDIRECT_URI: 'https://functions.example.test/oauthCallback',
  LINK_ENCRYPTION_KEY: '11'.repeat(32),
  FUNCTIONS_BASE_URL: 'https://functions.example.test',
});

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const googleCalls = [];
// While building one state: Google has Ada's submission and refuses to change its grade.
const googleRefusesGrade = { now: false };
/** Google's APIs, any call: recorded, answered with ids and one course, one student, no submission. */
const google = (path = []) => new Proxy(function stub() {}, {
  get: (target, key) => (key === 'then' ? undefined : google([...path, String(key)])),
  apply: (target, self, args) => {
    googleCalls.push(path.join('.'));
    const call = path.join('.');
    if (googleRefusesGrade.now && call.endsWith('studentSubmissions.list')) return Promise.resolve({ data: { studentSubmissions: [{ id: 'submission-1', userId: 'g-ada', state: 'TURNED_IN' }] } });
    if (googleRefusesGrade.now && call.endsWith('studentSubmissions.patch')) return Promise.reject(Object.assign(new Error('The service is currently unavailable.'), { code: 503 }));
    return Promise.resolve({ data: {
      id: `google-${googleCalls.length}`, alternateLink: 'https://classroom.example.test/item',
      courses: [{ id: 'course-1', name: 'Period 1' }],
      students: [{ userId: 'g-ada', profile: { emailAddress: 'u-ada@students.example.test', name: { fullName: 'Ada Lovelace' } } }],
      courseWork: [], topic: [], studentSubmissions: [],
    } });
  },
});
const storage = { bucket: () => ({ name: 'bucket', file: (name) => ({ save: async () => { googleCalls.push(`storage.save ${name}`); }, makePublic: async () => {}, publicUrl: () => `https://storage.example.test/${name}`, getSignedUrl: async () => [`https://storage.example.test/${name}`] }) }) };
const STAND_INS = {
  './lib/classroom': (real) => ({ ...real, getClassroomClient: async () => google(), getDriveClient: async () => google(), getConnectionHealth: async () => ({ connected: true }) }),
  'firebase-admin/storage': () => ({ getStorage: () => storage }),
};
const GOOGLE_ACCOUNT = { uid: 'google-ada', token: { email: 'ada.lovelace@gmail.example.test', email_verified: true, firebase: { sign_in_provider: 'google.com' } } };
const STUDENTS = {
  'student of the class': studentAccount('u-ada'),
  'student of the class, unknown district': studentAccount('u-ada', { [DISTRICT_FIELD]: UNKNOWN }),
};
// Every caller has its sign-in account (linkGoogleAccount reads it), with the token's address.
const USERS = Object.fromEntries([...Object.values(CALLERS), ...Object.values(STUDENTS), GOOGLE_ACCOUNT].filter(Boolean).map(({ uid, token }) => [uid, { email: token.email, emailVerified: true }]));
const CLASSROOM = { file: 'classroomFunctions.js', nowMs: NOW, fresh: true, users: USERS, load: { standIns: STAND_INS } };
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true };
const GRADING = { file: 'gradingFunctions.js', nowMs: NOW, fresh: true };
const BASE = Object.freeze({
  // Stamped, as the backfill stamps every class before R2 ships: a student's district is their class's
  // (studentRecordFromClass). The as-shipped test runs a student's case with it unstamped too.
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT },
  'grades/u-ada': { classId: 'c1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, googleUserId: 'g-ada' },
  'assignments/a1': {
    schemaVersion: 5, title: 'Lines', assignedClassIds: ['c1'], revision: 1, teacherEmail: TEACHER, createdBy: uidOf('teacher'), dueAt: new Date(NOW + 86_400_000).toISOString(),
    sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [{ id: 'q1', type: 'numeric', prompt: '2 + 2', answer: '4' }] }],
  },
});

const step = async (spec, name, data, auth, from) => {
  const ran = await stateAfter(spec, name, { data, auth }, from);
  assert.ok(ran.outcome.answered, `${name} answered while building the state: ${JSON.stringify(ran.outcome.failed)}`);
  return ran;
};
const snapshot = (data) => ({ exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)) });

/**
 * The outcomes, pinned: per input, one letter per caller, in the order of the
 * nine (no sign-in, student, student unknown district, teacher, teacher unknown
 * district, teacher this district, another teacher, root administrator, root
 * administrator unknown district), then Ada (the student of the class), Ada
 * unknown district, and a Google account with no role yet. A answered,
 * U unauthenticated, P permission-denied, I invalid-argument, F failed-precondition,
 * X internal. The same on both sides in every case; pinned so a change in
 * either is seen.
 */
const TABLES = {
  getGoogleAuthUrl: {
    'the URL': 'U P P A P A A A P P P P',
  },
  getClassroomConnectionStatus: {
    'status': 'U P P A P A A A P P P P',
  },
  getGoogleClassroomDiagnostics: {
    'diagnostics': 'U P P A P A A A P P P P',
  },
  listGoogleCourses: {
    'courses': 'U P P A P A A A P P P P',
  },
  listClassroomStudents: {
    'the course': 'U P P A P A A A P P P P',
    'no course': 'U P P I P I I I P P P P',
  },
  listClassroomCourseMappings: {
    'mappings': 'U P P A P A A A P P P P',
  },
  saveClassroomCourseMapping: {
    'another course': 'U P P A P A P A P P P P',
    'no course': 'U P P I P I I I P P P P',
  },
  listClassroomRosterLinks: {
    'the course': 'U P P A P A A A P P P P',
    'no course': 'U P P I P I I I P P P P',
  },
  linkStudentToClassroom: {
    'Ada': 'U P P A P A F F P P P P',
    'no student': 'U P P I P I I I P P P P',
  },
  linkClassroomRosterBatch: {
    'Ada': 'U P P A P A F F P P P P',
    'no links': 'U P P I P I I I P P P P',
  },
  ensureClassroomTopics: {
    'a topic': 'U P P A P A A A P P P P',
    'no course': 'U P P I P I I I P P P P',
  },
  storeLessonNotesPdf: {
    'a PDF': 'U P P A P A P A P P P P',
    'no assignment': 'U P P I P I I I P P P P',
  },
  publishClassroomMaterial: {
    'a link': 'U P P A P A A A P P P P',
    'no title': 'U P P I P I I I P P P P',
  },
  publishAssignmentToClassrooms: {
    'the assignment': 'U P P A P A A A P P P P',
    'no assignment': 'U P P I P I I I P P P P',
  },
  publishAssignmentToClassroom: {
    'one course': 'U P P A P A X X P P P P',
    'no assignment': 'U P P I P I I I P P P P',
  },
  updateAssignmentClassroomPublications: {
    'the assignment': 'U P P A P A A A P P P P',
    'no assignment': 'U P P I P I I I P P P P',
  },
  repairClassroomAssignmentPublications: {
    'the assignment': 'U P P A P A A A P P P P',
    'no assignment': 'U P P I P I I I P P P P',
  },
  forceRepublishAssignmentToClassrooms: {
    'the assignment': 'U P P A P A A A P P P P',
    'no assignment': 'U P P I I I I I I P P P',
  },
  inspectClassroomPublication: {
    'the assignment': 'U P P A P A A A P P P P',
    'no assignment': 'U P P I P I I I P P P P',
  },
  removeAssignmentClassroomPackage: {
    'the assignment': 'U P P A P A A A P P P P',
    'no assignment': 'U P P I P I I I P P P P',
  },
  listPublishedAssignments: {
    'publications': 'U P P A P A A A P P P P',
  },
  getAssignmentByLaunchId: {
    'the assignment': 'A A A A A A A A A A A A',
    'no assignment': 'I I I I I I I I I I I I',
  },
  listClassroomGradeSyncs: {
    'syncs': 'U P P A P A A A P P P P',
  },
  retryClassroomGradeSync: {
    'the failed sync': 'U P P A P A P P P P P P',
    'no sync': 'U P P I P I I I P P P P',
  },
  retryAllClassroomGradeSyncs: {
    'all': 'U P P A P A A A P P P P',
  },
  linkGoogleAccount: {
    'Ada, with the class code': 'U A P A P A A A P A P A',
    'no code': 'U I I I I I I I I I I I',
  },
};

let built = null;
/** Every state the cases start from, built by the platform's own functions. */
const states = async () => {
  if (built) return built;
  const mapped = await step(CLASSROOM, 'saveClassroomCourseMapping', { courseId: 'course-1', courseName: 'Period 1', classId: 'c1' }, CALLERS.teacher, BASE);
  const code = await step(ACCOUNTS, 'issueClassJoinCode', { classId: 'c1' }, CALLERS.teacher, mapped.seed);
  const ready = code.seed;
  const published = await step(CLASSROOM, 'publishAssignmentToClassrooms', { assignmentId: 'a1', courseIds: ['course-1'] }, CALLERS.teacher, ready);
  const publicationId = published.outcome.answered.results[0].publicationId;
  const linked = await step(CLASSROOM, 'linkStudentToClassroom', { courseId: 'course-1', studentId: 'u-ada', googleUserId: 'g-ada', classId: 'c1' }, CALLERS.teacher, published.seed);
  const zero = await step(GRADING, 'overrideStudentAssignmentGrade', {
    studentId: 'u-ada', assignmentId: 'a1', action: 'issueZero', reasonCode: 'academicDishonesty', note: 'copied work',
    academicIntegrityConsequence: { scope: 'assignment', incidentReason: 'academicDishonesty', participantRole: 'individual', teacherConfirmed: true },
  }, CALLERS.teacher, linked.seed);
  const gradeChange = { params: { studentId: 'u-ada' }, data: { before: snapshot(linked.seed['grades/u-ada']), after: snapshot(zero.seed['grades/u-ada']) } };
  const synced = await stateAfter(CLASSROOM, 'syncGradeToClassroom', gradeChange, zero.seed);
  // Ada's answer, delivered through the server's ingestion (grading): her grade record holds the assignment.
  const answered = await step(GRADING, 'ingestStudentSubmissions', {
    submissions: [{ kind: 'ordinarySubmission', actionId: 'action-1', assignmentId: 'a1', questionIndex: 0, questionId: 'q1', capturedAt: NOW, response: { answer: '4' }, record: { answer: '4', attempts: 1 } }],
  }, STUDENTS['student of the class'], synced.seed);
  assert.equal(answered.outcome.answered.receipts[0].disposition, 'accepted');
  // The same zero synced while Google refuses the grade: the sync is recorded as failed.
  googleRefusesGrade.now = true;
  const failedSync = await stateAfter(CLASSROOM, 'syncGradeToClassroom', gradeChange, zero.seed).finally(() => { googleRefusesGrade.now = false; });
  const failedRows = Object.entries(failedSync.seed).filter(([path, row]) => path.startsWith('classroomGradeSyncs/') && row.status === 'failed');
  assert.equal(failedRows.length, 1, JSON.stringify(Object.entries(failedSync.seed).filter(([path]) => path.startsWith('classroomGradeSyncs/'))));
  built = { ready, joinCode: code.outcome.answered.code, published: published.seed, publicationId, linked: linked.seed, zero: zero.seed, gradeChange, synced: synced.seed, answered: answered.seed, failed: failedSync.seed };
  return built;
};


// RELEASE R5 (claimRequired on): no caller's case of this file breaks the rule in wrappedFunctionsProof.mjs. (Before the
// student's district came from their class, a caller carrying this district's label who linked a roster row naming
// none had the link written and the claim then refused; the class decides now, and the case is as with R5 off.)
// With the database down the wrapper's read of which districts' records are active (claimRequired on) fails too and
// is logged, one more line; the job's own failure is the same.
expectClaimRequiredFindings({
  'queueClassroomGradeCheckpoints, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
});

// RELEASE R7 (knownDistrictsFromRecords on): the cases of this file that break the rule in wrappedFunctionsProof.mjs.
// Each is a scheduled job with THE DATABASE DOWN. Since R7 a job told no list reads its districts from the
// district records first: that read fails, so the run fails there ("the list of districts could not be read;
// nothing was done", logged) before any pass. The job fails with the same error as before, and writes nothing,
// as before; what differs is where it stopped, so what it logged and which reads it reached.
expectFromRecordsFindings({
  'queueClassroomGradeCheckpoints, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
});

test('classroomFunctions: the twenty-six callables, wrapped, behave exactly as before', async () => {
  const s = await states();
  // Each side starts from the state and no Google call; the calls each side made are compared.
  const from = (seed) => () => { googleCalls.length = 0; return documentDb(seed); };
  const extra = { ...STUDENTS, 'a Google account, no role yet': GOOGLE_ACCOUNT };
  const cases = [
    ['getGoogleAuthUrl', { 'the URL': {} }, from(s.ready)],
    ['getClassroomConnectionStatus', { status: {} }, from(s.ready)],
    ['getGoogleClassroomDiagnostics', { diagnostics: {} }, from(s.ready)],
    ['listGoogleCourses', { courses: {} }, from(s.ready)],
    ['listClassroomStudents', { 'the course': { courseId: 'course-1' }, 'no course': {} }, from(s.ready)],
    ['listClassroomCourseMappings', { mappings: {} }, from(s.ready)],
    ['saveClassroomCourseMapping', { 'another course': { courseId: 'course-2', courseName: 'Period 2', classId: 'c1' }, 'no course': {} }, from(s.ready)],
    ['listClassroomRosterLinks', { 'the course': { courseId: 'course-1' }, 'no course': {} }, from(s.linked)],
    ['linkStudentToClassroom', { 'Ada': { courseId: 'course-1', studentId: 'u-ada', googleUserId: 'g-ada', classId: 'c1' }, 'no student': { courseId: 'course-1', classId: 'c1' } }, from(s.ready)],
    ['linkClassroomRosterBatch', { 'Ada': { courseId: 'course-1', classId: 'c1', links: [{ studentId: 'u-ada', googleUserId: 'g-ada' }] }, 'no links': { courseId: 'course-1', classId: 'c1' } }, from(s.ready)],
    ['ensureClassroomTopics', { 'a topic': { courseIds: ['course-1'], topicNames: ['Unit 1'] }, 'no course': {} }, from(s.ready)],
    ['storeLessonNotesPdf', { 'a PDF': { assignmentId: 'a1', fileName: 'notes.pdf', title: 'Notes', pageCount: 1, base64: Buffer.from('%PDF-1.4').toString('base64') }, 'no assignment': {} }, from(s.ready)],
    ['publishClassroomMaterial', { 'a link': { title: 'Notes', courseIds: ['course-1'], materials: [{ title: 'Notes', url: 'https://example.test/notes' }] }, 'no title': { courseIds: ['course-1'] } }, from(s.ready)],
    ['publishAssignmentToClassrooms', { 'the assignment': { assignmentId: 'a1', courseIds: ['course-1'] }, 'no assignment': {} }, from(s.ready)],
    ['publishAssignmentToClassroom', { 'one course': { assignmentId: 'a1', courseId: 'course-1' }, 'no assignment': {} }, from(s.ready)],
    ['updateAssignmentClassroomPublications', { 'the assignment': { assignmentId: 'a1' }, 'no assignment': {} }, from(s.published)],
    ['repairClassroomAssignmentPublications', { 'the assignment': { assignmentId: 'a1', courseIds: ['course-1'] }, 'no assignment': {} }, from(s.published)],
    ['forceRepublishAssignmentToClassrooms', { 'the assignment': { assignmentId: 'a1', forceRequestId: 'force-1', courseIds: ['course-1'] }, 'no assignment': {} }, from(s.published)],
    ['inspectClassroomPublication', { 'the assignment': { assignmentId: 'a1' }, 'no assignment': {} }, from(s.published)],
    ['removeAssignmentClassroomPackage', { 'the assignment': { assignmentId: 'a1' }, 'no assignment': {} }, from(s.published)],
    ['listPublishedAssignments', { publications: {} }, from(s.published)],
    ['getAssignmentByLaunchId', { 'the assignment': { assignmentId: 'a1' }, 'no assignment': {} }, from(s.published)],
    ['listClassroomGradeSyncs', { syncs: {} }, from(s.synced)],
    ['retryClassroomGradeSync', { 'the failed sync': { publicationId: s.publicationId, studentId: 'u-ada', assignmentId: 'a1' }, 'no sync': {} }, from(s.synced)],
    ['retryAllClassroomGradeSyncs', { all: {} }, from(s.failed)],
    ['linkGoogleAccount', { 'Ada, with the class code': { studentId: 'u-ada', classCode: s.joinCode }, 'no code': { studentId: 'u-ada' } }, from(s.ready)],
  ];
  const tables = {};
  for (const [name, inputs, setup] of cases) {
    // eslint-disable-next-line no-await-in-loop
    const outcomes = await proveIdentical(CLASSROOM, name, inputs, setup, { extraCallers: extra, extra: () => [...googleCalls] });
    tables[name] = tableOf(inputs, outcomes, extra);
  }
  if (process.env.PRINT_TABLES) console.log(JSON.stringify(tables));
  assert.equal(Object.keys(tables).length, 26);
  assert.deepEqual(tables, TABLES);
  // Every callable reached its success for the teacher of the class.
  cases.forEach(([name]) => assert.ok(Object.values(tables[name]).some((row) => row.includes('A')), `${name} answered some caller`));
});

// THE TWO DEPLOYED OVERRIDES (functions/platformEntry.js): the outer handler,
// wrapped under its own name, runs the whole assignment through the inner
// callable's `.run` (wrapped too, under the same name), and a section through
// the section publisher. The deployed module is loaded whole, both ways.
const PLATFORM = { ...CLASSROOM, file: 'platformEntry.js' };
// Each wrapper observed as it is entered: whose request was ALREADY running.
const enteredAs = [];
const PLATFORM_OBSERVED = {
  ...PLATFORM,
  load: {
    standIns: {
      ...STAND_INS,
      './lib/districtRequest': (real) => ({
        ...real,
        withCallerDistrict: (name, handler) => {
          const wrapped = real.withCallerDistrict(name, handler);
          return function observed(...args) {
            enteredAs.push([name, real.currentDistrictRequest()]);
            return wrapped.apply(this, args);
          };
        },
      }),
    },
  },
};

test('platformEntry: both overrides, wrapped, behave exactly as before; the nested inner run is the outer request, on both paths', async () => {
  const s = await states();
  const from = (seed) => () => { googleCalls.length = 0; return documentDb(seed); };
  const extra = { ...STUDENTS };
  const paths = [
    ['publishAssignmentToClassrooms', 'the whole assignment', { assignmentId: 'a1', courseIds: ['course-1'], sectionKeys: ['whole'] }, s.ready],
    ['publishAssignmentToClassrooms', 'a section', { assignmentId: 'a1', courseIds: ['course-1'], sectionKeys: ['classwork'] }, s.ready],
    ['forceRepublishAssignmentToClassrooms', 'the whole assignment', { assignmentId: 'a1', courseIds: ['course-1'], forceRequestId: 'force-1' }, s.published],
    ['forceRepublishAssignmentToClassrooms', 'a section', { assignmentId: 'a1', courseIds: ['course-1'], forceRequestId: 'force-1', sectionKeys: ['classwork'] }, s.published],
  ];
  const tables = {};
  const nesting = {};
  for (const [name, label, data, seed] of paths) {
    // eslint-disable-next-line no-await-in-loop
    const outcomes = await proveIdentical(PLATFORM, name, { [label]: data }, from(seed), { extraCallers: extra, extra: () => [...googleCalls] });
    tables[`${name}, ${label}`] = tableOf({ [label]: data }, outcomes, extra)[label];
    // The teacher, again, with each wrapper observed as it is entered.
    enteredAs.length = 0;
    // Each run's wrappers entered, in the order compareCase runs them: wrapped, unwrapped (none), and wrapped with
    // R2's switches as shipped (wrappedFunctionsProof.mjs).
    const enteredBy = [];
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(PLATFORM_OBSERVED, name, { data, auth: CALLERS.teacher, rawRequest: { headers: {} } }, from(seed), callerRequest(name, CALLERS.teacher), `${name}, ${label} (observed)`, { extra: () => { enteredBy.push(enteredAs.splice(0)); return [...googleCalls]; } });
    assert.ok(ran.outcome.answered, `${name}, ${label}: ${JSON.stringify(ran.outcome.failed)}`);
    assert.ok(ran.requests.length > 0, `${name}, ${label}: the database was opened, as the outer request`);
    nesting[`${name}, ${label}`] = enteredBy[0].map(([entered, running]) => [entered, running && `${running.name} ${running.district}`]);
    assert.deepEqual(enteredBy[1], [], `${name}, ${label}: unwrapped, no wrapper entered`);
    assert.deepEqual(enteredBy[2], enteredBy[0], `${name}, ${label}: as shipped, the same wrappers entered as the same requests`);
  }
  // The nine, then Ada and Ada unknown district (letters as in TABLES): as the inner callables' own.
  assert.deepEqual(tables, {
    'publishAssignmentToClassrooms, the whole assignment': 'U P P A P A A A P P P',
    'publishAssignmentToClassrooms, a section': 'U P P A P A A A P P P',
    'forceRepublishAssignmentToClassrooms, the whole assignment': 'U P P A P A A A P P P',
    'forceRepublishAssignmentToClassrooms, a section': 'U P P A P A A A P P P',
  });
  // The whole assignment: the outer wrapper is entered with no request running;
  // the inner one (through `.run`) is entered with the outer request already
  // running, and every database open (compareCase) is that outer request. A
  // section: only the outer wrapper; the section publisher is a plain function.
  assert.deepEqual(nesting, {
    'publishAssignmentToClassrooms, the whole assignment': [['publishAssignmentToClassrooms', null], ['publishAssignmentToClassrooms', `publishAssignmentToClassrooms ${CURRENT}`]],
    'publishAssignmentToClassrooms, a section': [['publishAssignmentToClassrooms', null]],
    'forceRepublishAssignmentToClassrooms, the whole assignment': [['forceRepublishAssignmentToClassrooms', null], ['forceRepublishAssignmentToClassrooms', `forceRepublishAssignmentToClassrooms ${CURRENT}`]],
    'forceRepublishAssignmentToClassrooms, a section': [['forceRepublishAssignmentToClassrooms', null]],
  });
});

// The nested run on the real inner callable, under an outer request that is
// NOT its own (another name, another district): everything it does is that
// outer request. On the overrides above the outer and inner names are the
// same, so only this tells keeping the outer from starting afresh.
test('classroomFunctions: the inner callable, run inside another request, keeps that request', async () => {
  const s = await states();
  const { runWithDistrictRequest } = functionsRequire('./lib/districtGuard.js');
  const inner = loadFunctionsModule('classroomFunctions.js', { wrapped: true, standIns: STAND_INS });
  const outer = { district: 'north-district', name: 'anOuterCallable', unknownDistrict: false };
  // Run through the loaded module itself, so its runs see the stand-ins it was loaded with.
  const nested = Object.assign(inner, {
    alone: inner.publishAssignmentToClassrooms,
    inside: { run: (request) => runWithDistrictRequest(outer, () => inner.publishAssignmentToClassrooms.run(request)) },
  });
  const request = { data: { assignmentId: 'a1', courseIds: ['course-1'] }, auth: CALLERS.teacher, rawRequest: { headers: {} } };
  const options = { makeDb: () => { googleCalls.length = 0; return documentDb(s.ready); }, dump: dumpStore, nowMs: NOW, users: USERS };
  const alone = await runOnce(nested, 'alone', request, options);
  const inside = await runOnce(nested, 'inside', request, options);
  assert.ok(alone.outcome.answered && inside.outcome.answered, JSON.stringify([alone.outcome.failed, inside.outcome.failed]));
  assert.deepEqual(inside.after, alone.after);
  assert.ok(alone.requests.length > 0 && inside.requests.length === alone.requests.length);
  alone.requests.forEach((seen) => assert.deepEqual(seen, callerRequest('publishAssignmentToClassrooms', CALLERS.teacher)));
  inside.requests.forEach((seen) => assert.deepEqual(seen, outer));
});

// Whose request each trigger's handler is entered as: the real wrapper,
// observed at the moment it hands over.
const recordEntered = [];
const CLASSROOM_OBSERVED = {
  ...CLASSROOM,
  load: {
    standIns: {
      ...STAND_INS,
      './lib/districtRequest': (real) => ({
        ...real,
        withRecordDistrict: (name, handler) => real.withRecordDistrict(name, function observed(...args) {
          recordEntered.push(real.currentDistrictRequest());
          return handler.apply(this, args);
        }),
      }),
    },
  },
};

test('classroomFunctions: the two grade triggers, wrapped, behave exactly as before; a backfill stamp runs as the district in after and changes nothing', async () => {
  const s = await states();
  const stamped = (record, district) => ({ ...record, [DISTRICT_FIELD]: district });
  const written = (params, before, after) => ({ params, data: { before: snapshot(before), after: snapshot(after) } });
  const grade = s.zero['grades/u-ada'];
  // A quiz whose feedback the teacher releases (the assignment as the teacher's release writes it).
  const quiz = { ...s.answered['assignments/a1'], activityRole: 'quiz', feedbackReleased: false };
  const released = { ...quiz, feedbackReleased: true, feedbackReleasedAt: new Date(NOW).toISOString() };
  const withQuiz = (assignment) => ({ ...s.answered, 'assignments/a1': assignment });
  const cases = [
    ['syncGradeToClassroom', 'a teacher-confirmed zero', s.gradeChange, s.zero, CURRENT],
    ['syncGradeToClassroom', 'the backfill stamps it (another district)', written({ studentId: 'u-ada' }, grade, stamped(grade, 'north-district')), { ...s.synced, 'grades/u-ada': stamped(grade, 'north-district') }, 'north-district'],
    ['syncGradeToClassroom', 'the backfill stamps it (this district)', written({ studentId: 'u-ada' }, grade, stamped(grade, CURRENT)), { ...s.synced, 'grades/u-ada': stamped(grade, CURRENT) }, CURRENT],
    // After, else before: a record stamped again runs as its new district; a deleted one as the district it had.
    ['syncGradeToClassroom', 'stamped again, this district to another', written({ studentId: 'u-ada' }, stamped(grade, CURRENT), stamped(grade, 'north-district')), { ...s.synced, 'grades/u-ada': stamped(grade, 'north-district') }, 'north-district'],
    ['syncGradeToClassroom', 'the record deleted (another district)', written({ studentId: 'u-ada' }, stamped(grade, 'north-district'), undefined), (({ 'grades/u-ada': gone, ...rest }) => rest)(s.synced), 'north-district'],
    ['queueReleasedAssessmentGrades', 'the quiz released', written({ assignmentId: 'a1' }, quiz, released), withQuiz(released), CURRENT],
    ['queueReleasedAssessmentGrades', 'the backfill stamps it (another district)', written({ assignmentId: 'a1' }, released, stamped(released, 'north-district')), withQuiz(stamped(released, 'north-district')), 'north-district'],
    ['queueReleasedAssessmentGrades', 'the backfill stamps it (this district)', written({ assignmentId: 'a1' }, released, stamped(released, CURRENT)), withQuiz(stamped(released, CURRENT)), CURRENT],
  ];
  const outcomes = [];
  for (const [name, label, event, seed, district] of cases) {
    const setup = () => { googleCalls.length = 0; return documentDb(seed); };
    const expected = { district, name, unknownDistrict: false };
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(CLASSROOM, name, event, setup, expected, `${name}, ${label}`, { extra: () => [...googleCalls] });
    recordEntered.length = 0;
    // eslint-disable-next-line no-await-in-loop
    const observed = await compareCase(CLASSROOM_OBSERVED, name, event, setup, expected, `${name}, ${label} (observed)`, { extra: () => [...googleCalls] });
    assert.deepEqual(observed.after, ran.after, label);
    outcomes.push([name, label, recordEntered[0]?.district ?? null, ran.wrote ? 'changed' : 'nothing changed', ran.extra.length]);
  }
  // A real change is acted on (the zero is looked up in Classroom, no
  // submission there yet, and recorded; the release queues Ada's grade); a
  // stamp-only write, as the backfill makes, runs as the district it stamps
  // (the record after), changes nothing and calls Google for nothing.
  // [function, case, the district it ran as, the database, Google calls]
  assert.deepEqual(outcomes, [
    ['syncGradeToClassroom', 'a teacher-confirmed zero', CURRENT, 'changed', 1],
    ['syncGradeToClassroom', 'the backfill stamps it (another district)', 'north-district', 'nothing changed', 0],
    ['syncGradeToClassroom', 'the backfill stamps it (this district)', CURRENT, 'nothing changed', 0],
    ['syncGradeToClassroom', 'stamped again, this district to another', 'north-district', 'nothing changed', 0],
    ['syncGradeToClassroom', 'the record deleted (another district)', 'north-district', 'nothing changed', 0],
    ['queueReleasedAssessmentGrades', 'the quiz released', CURRENT, 'changed', 0],
    ['queueReleasedAssessmentGrades', 'the backfill stamps it (another district)', 'north-district', 'nothing changed', 0],
    ['queueReleasedAssessmentGrades', 'the backfill stamps it (this district)', CURRENT, 'nothing changed', 0],
  ]);
});

test('classroomFunctions: the grade checkpoint job, wrapped, behaves exactly as before', async () => {
  const s = await states();
  const name = 'queueClassroomGradeCheckpoints';
  const outcomes = [];
  const job = async (label, nowMs, setup) => {
    const ran = await compareCase({ ...CLASSROOM, nowMs }, name, { scheduleTime: new Date(nowMs).toISOString() }, setup, { district: CURRENT, name, unknownDistrict: false }, `${name}, ${label}`, { extra: () => [...googleCalls] });
    outcomes.push([label, ran.outcome.failed ? (ran.outcome.failed.theSharedFailure ? 'the database\'s own error' : 'failed') : 'done', ran.wrote ? 'wrote' : 'wrote nothing']);
  };
  const dueAt = Date.parse(s.published['assignments/a1'].dueAt);
  await job('the assignment past its due time', dueAt + 60_000, () => documentDb(s.published));
  await job('nothing due', NOW, () => documentDb(s.ready));
  await job('the database down', NOW, () => documentDb({}, { failing: true }));
  // It runs as the current district (one district: the wrapper catches and logs
  // nothing; the database's own error reaches the platform, as before).
  assert.deepEqual(outcomes, [
    ['the assignment past its due time', 'done', 'wrote'],
    ['nothing due', 'done', 'wrote nothing'],
    ['the database down', 'the database\'s own error', 'wrote nothing'],
  ]);
});

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10): every one writes in
// the cases above (retryAllClassroomGradeSyncs from a sync Google refused).
test('classroomFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer, which their tables show
  // (the connection, the diagnostics, Google's courses and students, the
  // mappings, roster links, grade syncs and publications a teacher owns, one
  // publication inspected, the launch preview's title and due date).
  // ensureClassroomTopics writes to Google only (a topic per course, its calls
  // compared above), never to the database.
  const READS = [
    'getAssignmentByLaunchId', 'getClassroomConnectionStatus', 'getGoogleClassroomDiagnostics', 'inspectClassroomPublication',
    'listClassroomCourseMappings', 'listClassroomGradeSyncs', 'listClassroomRosterLinks', 'listClassroomStudents', 'listGoogleCourses', 'listPublishedAssignments',
  ];
  const GOOGLE_ONLY = ['ensureClassroomTopics'];
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), [...READS, ...GOOGLE_ONLY].sort());
  // All twenty-nine wrapped functions ran (and both overrides, under the same names).
  assert.equal(RAN.size, 29);
});

/** Sign-in account calls with the district label added to every claims written or token minted (R2's issueDistrictClaim). */
const withDistrictLabel = (calls) => calls.map((call) => {
  const [method, uid, claims, ...rest] = call;
  const labelled = ['setCustomUserClaims', 'createCustomToken'].includes(method) && claims && Object.keys(claims).length;
  return labelled ? [method, uid, { ...claims, [DISTRICT_FIELD]: CURRENT }, ...rest] : call;
});

test('classroomFunctions as shipped (R2 on), one district: every case above answers the same for every caller of the district', async () => {
  // A student is a caller of the district because their class is stamped (as the backfill stamps every class
  // before R2 ships): a student's district is their class's (studentRecordFromClass). With the class unstamped
  // the answer is the same while one district is known (functions/lib/oneKnownDistrict.js); once a second is,
  // the same student is refused, in the class's words, before anything is written.
  // linkGoogleAccount: the Google account linking itself is refused in the class's words.
  const s = await states();
  assert.deepEqual(await asShippedWithClassUnstamped(CLASSROOM, 'linkGoogleAccount', { studentId: 'u-ada', classCode: s.joinCode }, GOOGLE_ACCOUNT, s.ready, 'classes/c1'), { oneKnown: { answer: 'answered', wrote: true }, secondKnown: { answer: STUDENT_CLASS_HAS_NO_DISTRICT, wrote: false } });
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with
  // its wrapped run as before (wrappedFunctionsProof.mjs compareCase). Every other callable, the two overrides and
  // the jobs: nothing differs, for any caller. What differs is the Google account link and the two grade
  // triggers on a record stamped with a district the platform does not have.
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    'linkGoogleAccount Ada, with the class code, student': ['sign-in accounts', 'requests', 'touches'],
    'linkGoogleAccount Ada, with the class code, student, unknown district': ['touches'],
    'linkGoogleAccount Ada, with the class code, teacher': ['sign-in accounts', 'touches'],
    'linkGoogleAccount Ada, with the class code, teacher, unknown district': ['touches'],
    'linkGoogleAccount Ada, with the class code, teacher, this district': ['sign-in accounts', 'touches'],
    'linkGoogleAccount Ada, with the class code, another teacher': ['sign-in accounts', 'touches'],
    'linkGoogleAccount Ada, with the class code, root administrator': ['sign-in accounts', 'touches'],
    'linkGoogleAccount Ada, with the class code, root administrator, unknown district': ['touches'],
    'linkGoogleAccount Ada, with the class code, student of the class': ['sign-in accounts', 'touches'],
    'linkGoogleAccount Ada, with the class code, student of the class, unknown district': ['touches'],
    'linkGoogleAccount Ada, with the class code, a Google account, no role yet': ['sign-in accounts', 'requests', 'touches'],
    'linkGoogleAccount no code, student': ['requests'],
    'linkGoogleAccount no code, a Google account, no role yet': ['requests'],
    'syncGradeToClassroom, the backfill stamps it (another district)': ['log', 'requests'],
    'syncGradeToClassroom, the backfill stamps it (another district) (observed)': ['log', 'requests'],
    'syncGradeToClassroom, stamped again, this district to another': ['log', 'requests'],
    'syncGradeToClassroom, stamped again, this district to another (observed)': ['log', 'requests'],
    'syncGradeToClassroom, the record deleted (another district)': ['log', 'requests'],
    'syncGradeToClassroom, the record deleted (another district) (observed)': ['log', 'requests'],
    'queueReleasedAssessmentGrades, the backfill stamps it (another district)': ['log', 'requests'],
    'queueReleasedAssessmentGrades, the backfill stamps it (another district) (observed)': ['log', 'requests'],
  });
  const linked = [...AS_SHIPPED_DIFFERENCES].filter(([where, parts]) => where.startsWith('linkGoogleAccount Ada, with the class code') && parts.includes('sign-in accounts')).map(([where]) => where);
  assert.equal(linked.length, 7);
  linked.forEach((where) => {
    const { before, shipped } = AS_SHIPPED_RUNS.get(where);
    // The same answer, and the same database.
    assert.deepEqual(shipped.outcome, before.outcome, where);
    // The student's claims, as before, with the district label: the class's district, from the roster row.
    assert.deepEqual(shipped.auth.calls, withDistrictLabel(before.auth.calls), where);
    // Two reads more, of the class (classes/c1) and the roster row (grades/u-ada) again, to settle the request's
    // district from a record only the server writes and to refuse a row of another district.
    assert.deepEqual(shipped.touched, { ...before.touched, reads: before.touched.reads + 2 }, where);
  });
  // A sign-in with no staff record or roster row to find (a student's Google account, or one with no role yet):
  // the request awaits its district (the first sign-in's rule, KG14) until the class settles it. The database is
  // opened once, before that, so every request seen is the awaiting one; what is written after is stamped with
  // the class's district, the same database as before.
  for (const where of ['linkGoogleAccount Ada, with the class code, student', 'linkGoogleAccount Ada, with the class code, a Google account, no role yet']) {
    assert.deepEqual(new Set(AS_SHIPPED_RUNS.get(where).shipped.requests.map(JSON.stringify)), new Set([JSON.stringify({ district: null, name: 'linkGoogleAccount', unknownDistrict: false, awaitingDistrict: true })]), where);
  }
  for (const where of ['linkGoogleAccount no code, student', 'linkGoogleAccount no code, a Google account, no role yet']) {
    assert.deepEqual(asShippedSummaryOf(where), { answer: 'That class code does not look right.', wrote: false, logged: [], districts: [null] }, where);
  }
  // A caller with an unknown district: refused as before, after reading the class and the row again.
  assert.deepEqual(unknownDistrictCasesNotRefused(), {});
  // A grade or a release stamped with a district the platform does not have: refused and logged.
  const triggers = [...AS_SHIPPED_DIFFERENCES.keys()].filter((where) => !where.startsWith('linkGoogleAccount'));
  assert.equal(triggers.length, 8);
  triggers.forEach((where) => {
    const trigger = where.split(',')[0];
    assert.deepEqual(asShippedSummaryOf(where), {
      answer: 'answered',
      wrote: false,
      logged: [['error', `${trigger}: the record names "north-district", which is not a known active district; the trigger did not run.`]],
      // The refusal is logged by the wrapper, outside any request: the handler never runs.
      districts: [null],
    }, where);
  });
});

test('the same cases with the district\'s own settings read (the second settings release): each the same, and nobody is newly refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings).
  assert.ok(OWN_SETTINGS_RUNS.same > 0);
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), []);
});
