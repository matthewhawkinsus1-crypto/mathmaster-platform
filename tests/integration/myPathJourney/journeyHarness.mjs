/*
 * MY MATH PATH, DRIVEN AS A CLASS USES IT: the harness.
 *
 * The real deployed functions (functions/index.js), called in-process through
 * each callable's own `.run` (the v2 onCall handler, with its role checks),
 * against the Firestore emulator. Google Classroom is a recording stand-in
 * (functions/lib/classroom.js replaced before the functions load), so nothing
 * leaves the machine. Synthetic people only.
 *
 * NO CLOCK FAKES. Every callable here reads the real clock (Date.now) and none
 * takes a `now` (docs/plans/2026-12-11-my-path-journey.md lists each read). So:
 * the CURRENT week is driven live, through the callables; an EARLIER week is
 * the current week's own records, made by those same callables and then moved
 * back whole by a number of weeks (`moveWeekBack`): every date, week key and
 * due time shifted together, nothing invented. The pure functions that take
 * `now` (weekKeyFor, dueAtFor, closedWeekKeyFor, gradeWeeklyPath,
 * compareMasteryGrowth) are called with dates of our choosing.
 *
 * Never loaded outside the emulator: it refuses without FIRESTORE_EMULATOR_HOST
 * and a demo- project id.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const repo = path.resolve(here, '../../..');
const requireFromFunctions = createRequire(path.join(repo, 'functions/package.json'));

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'FIRESTORE_EMULATOR_HOST must be set: this suite runs the real functions against the emulator only.');
export const PROJECT = String(process.env.GCLOUD_PROJECT || '');
assert.match(PROJECT, /^demo-/, 'run under a demo- project id (firebase emulators:exec --project demo-...), which never reaches a real project');

/* --- Google Classroom: a recording stand-in ------------------------------- */

export const googleCalls = [];
// What Classroom holds, per course work and student: { assignedGrade, draftGrade, state }.
export const classroomGrades = new Map();
const courseWorks = new Map();
let courseWorkCount = 0;
const gradeKey = (courseWorkId, userId) => `${courseWorkId}|${userId}`;
// The library's own signatures (functions/lib/classroom.js): (client, courseId, marker), (client, { courseId, ... }).
const classroomStub = {
  getClassroomClient: async (teacherUid) => { googleCalls.push({ call: 'getClassroomClient', teacherUid }); return { teacherUid }; },
  findCourseWorkByPublicationMarker: async (client, courseId, marker) => {
    googleCalls.push({ call: 'findCourseWork', courseId });
    return [...courseWorks.values()].find((work) => work.courseId === courseId && String(work.description || '').includes(marker)) || null;
  },
  createCourseWork: async (client, { courseId, title, description, maxPoints }) => {
    courseWorkCount += 1;
    const work = { id: `cw-${courseWorkCount}`, courseId, title, description, maxPoints };
    courseWorks.set(work.id, work);
    googleCalls.push({ call: 'createCourseWork', courseId, title, maxPoints });
    return work;
  },
  findSubmissionForStudent: async (client, { courseId, courseWorkId, googleUserId }) => {
    googleCalls.push({ call: 'findSubmission', courseWorkId, userId: googleUserId });
    const held = classroomGrades.get(gradeKey(courseWorkId, googleUserId)) || {};
    return { id: `sub|${courseWorkId}|${googleUserId}`, userId: googleUserId, courseWorkId, state: held.state || 'CREATED', assignedGrade: held.assignedGrade, draftGrade: held.draftGrade };
  },
  patchGrade: async (client, { courseWorkId, submissionId, grade, assignToStudent = true }) => {
    const userId = submissionId.split('|')[2];
    googleCalls.push({ call: 'patchGrade', courseWorkId, userId, grade });
    const held = classroomGrades.get(gradeKey(courseWorkId, userId)) || {};
    classroomGrades.set(gradeKey(courseWorkId, userId), { ...held, draftGrade: grade, ...(assignToStudent ? { assignedGrade: grade } : {}) });
    return {};
  },
  returnSubmission: async (client, { courseWorkId, submissionId }) => {
    const userId = submissionId.split('|')[2];
    googleCalls.push({ call: 'returnSubmission', courseWorkId, userId });
    const held = classroomGrades.get(gradeKey(courseWorkId, userId)) || {};
    classroomGrades.set(gradeKey(courseWorkId, userId), { ...held, state: 'RETURNED' });
    return { state: 'RETURNED' };
  },
};
/** A teacher's own grade, typed in Classroom. */
export const teacherTypesGrade = (courseWorkId, userId, points) => {
  const held = classroomGrades.get(gradeKey(courseWorkId, userId)) || {};
  classroomGrades.set(gradeKey(courseWorkId, userId), { ...held, assignedGrade: points, draftGrade: points });
};
export const courseWorkFor = (courseId) => [...courseWorks.values()].filter((work) => work.courseId === courseId);
export const classroomGradeOf = (courseWorkId, userId) => classroomGrades.get(gradeKey(courseWorkId, userId)) || null;

const realClassroom = requireFromFunctions('./lib/classroom.js');
const classroomModulePath = requireFromFunctions.resolve('./lib/classroom.js');
requireFromFunctions.cache[classroomModulePath].exports = new Proxy({ ...realClassroom }, {
  get(target, name) {
    if (Object.hasOwn(classroomStub, name)) return classroomStub[name];
    if (typeof target[name] === 'function') {
      return async () => { googleCalls.push({ call: String(name), unexpected: true }); throw new Error(`Google Classroom was called (${String(name)}) where the harness has no stand-in.`); };
    }
    return target[name];
  },
});

/* --- the deployed functions ------------------------------------------------ */

export const fns = requireFromFunctions(path.join(repo, 'functions'));
const admin = requireFromFunctions('firebase-admin');
export const db = admin.firestore();
// The active-time switch the functions read (off as shipped), for a test to stand in.
export const pathActiveTime = requireFromFunctions('./lib/pathActiveTime.js');
const { readStoredItem } = requireFromFunctions('./lib/secureItemStorage.js');

/* --- who calls ------------------------------------------------------------- */

export const TEACHER = { email: 'journey.teacher@example.test', uid: 'journey-teacher-uid' };
export const studentCall = (studentId) => (data = {}) => ({ auth: { uid: `${studentId}-uid`, token: { role: 'student', studentId } }, data, rawRequest: { headers: {} } });
export const teacherCall = (data = {}) => ({ auth: { uid: TEACHER.uid, token: { role: 'teacher', email: TEACHER.email, email_verified: true } }, data, rawRequest: { headers: {} } });

/** Call a callable as a student; returns its answer, or { refused: code, message }. */
export const asStudent = async (studentId, name, data) => {
  try { return await fns[name].run(studentCall(studentId)(data)); } catch (error) { return { refused: String(error?.code || 'unknown'), message: String(error?.message || error) }; }
};
export const asTeacher = async (name, data) => {
  try { return await fns[name].run(teacherCall(data)); } catch (error) { return { refused: String(error?.code || 'unknown'), message: String(error?.message || error) }; }
};

/* --- the world ------------------------------------------------------------- */

export const CLASS_ID = 'journey-class';
export const COURSE_ID = 'journey-course';
export const SKILL = 'A.5A';
export const PREREQ = '8.8C';

// Authored number items (no generator): the answer is known by the item.
const bankItem = (code, index) => {
  const a = 2 + index;
  const b = 3 + index;
  const x = 4 + index;
  return [`journey-${code.replace('.', '-')}-${index}`, {
    id: `journey-${code.replace('.', '-')}-${index}`,
    active: true,
    alignmentKeys: [`texas:${code}`],
    courseId: code.startsWith('A.') ? 'algebra1' : 'grade8',
    familyId: `mathmaster:${code}:journey:${index}`,
    familyVersion: 1,
    questionType: 'response',
    activityRole: 'practice',
    difficultyBand: 3,
    dok: 2 + (index % 2),
    calculatorPolicy: 'inherit',
    prompt: `Solve $${a}x + ${b} = ${a * x + b}$.`,
    responseFields: [{ id: 'answer', label: 'x =', inputProfile: 'number', expected: String(x) }],
    solutionReview: { headline: 'Undo the operations in reverse order.', reasoning: [`Subtract ${b}.`, `Divide by ${a}.`] },
  }];
};
export const BANK = [...Array.from({ length: 12 }, (_, i) => bankItem(SKILL, i)), ...Array.from({ length: 12 }, (_, i) => bankItem(PREREQ, i))];

export const WEEKLY_SESSIONS = 3;
export const MAX_POINTS = 50;

/** Every document of the class: [path, data]. Students: { id, googleUserId?, profile? }. */
export const classWorld = (students) => [
  [`classes/${CLASS_ID}`, { classId: CLASS_ID, name: 'Journey Algebra', course: 'algebra1', courseLevel: 'onLevel', period: '3', teacherOfRecord: TEACHER.email, teacherEmail: TEACHER.email }],
  ['settings/weeklyPathGoals', { byClass: { [CLASS_ID]: { sessions: WEEKLY_SESSIONS, selectionMode: 'automatic', dueDayOfWeek: 0, weekStartsOn: 1 } } }],
  ['pathCoverage/algebra1', { skills: { [SKILL]: { studentReady: true } } }],
  ['pathCoverage/grade8', { skills: { [PREREQ]: { studentReady: true } } }],
  [`weeklyPathClassroomConfig/${CLASS_ID}`, { classId: CLASS_ID, enabled: true, maxPoints: MAX_POINTS, updatedByEmail: TEACHER.email }],
  [`classroomCourseMappings/${COURSE_ID}`, { classId: CLASS_ID, courseId: COURSE_ID, teacherUid: TEACHER.uid, teacherEmail: TEACHER.email }],
  ...BANK.map(([id, data]) => [`pathQuestionBank/${id}`, data]),
  ...students.map((s) => [`grades/${s.id}`, {
    studentId: s.id, classId: CLASS_ID, classPeriod: '3', assignedTeacherEmail: TEACHER.email,
    name: s.name || s.id, ...(s.googleUserId ? { googleUserId: s.googleUserId } : {}), ...(s.profile ? { profile: s.profile } : {}),
  }]),
];

export const emptyProject = async () => {
  const response = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  if (!response.ok) throw new Error(`could not empty the emulator project: ${response.status}`);
};
export const writeAll = async (entries) => {
  for (let start = 0; start < entries.length; start += 400) {
    const batch = db.batch();
    entries.slice(start, start + 400).forEach(([docPath, data]) => batch.set(db.doc(docPath), data));
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
  }
};

/* --- the student's week ---------------------------------------------------- */

const weeklyGoalModule = () => import(path.join(repo, 'src/platform/path/weeklyPathGoal.js'));

/**
 * The goal the student's browser proposes (MyMathPathApp's buildWeeklyGoal), for the real clock's week, then
 * frozen by the real resolveWeeklyPathGoalSnapshot.
 */
export const freezeWeek = async (studentId, { sessions = 6, code = SKILL } = {}) => {
  const { buildWeeklyGoal } = await weeklyGoalModule();
  // The class's settings as the browser reads them (settings/weeklyPathGoals), and a plan with room to spare.
  const config = (await db.doc('settings/weeklyPathGoals').get()).data()?.byClass?.[CLASS_ID] || {};
  const plan = { sessions: Array.from({ length: sessions }, () => ({ skillId: `teks:${code}`, teksCode: code, purpose: 'practice', dok: 2, difficultyBand: 3, context: 'course' })) };
  const goal = buildWeeklyGoal({ plan, config, studentId, courseId: 'algebra1', now: Date.now() });
  return asStudent(studentId, 'resolveWeeklyPathGoalSnapshot', { goal });
};

/** The answer to the item the session holds now. */
const rightAnswerFor = async (sessionId) => {
  const session = (await db.collection('pathSessions').doc(sessionId).get()).data();
  const item = readStoredItem(session.currentQuestion) || {};
  const fields = item.privateGrading?.fields || [];
  return Object.fromEntries(fields.map((field) => [field.id || field.fieldId, String(field.expected ?? (field.accepted || [])[0] ?? '')]));
};

let submissionCount = 0;
/**
 * One session, as the student works it: start (a weekly slot, or open practice), then for each answer in
 * `answers` (true right, false wrong) issue and submit, until the session ends or the answers run out.
 * Every evidence event written is then applied by the real mastery trigger. Returns what happened.
 * `beforeAnswers(sessionId)` runs once after the start, `afterAnswer(sessionId, index)` after each answer that
 * leaves the session open: both date the data the server reads, never the clock.
 */
export const workSession = async (studentId, { weekKey = null, weeklySlotKey = null, target = SKILL, answers, activeSecondsPerAnswer = null, beforeAnswers = null, afterAnswer = null }) => {
  const started = await asStudent(studentId, 'startMyMathPathSession', {
    targetAlignmentKey: `texas:${target}`, ...(weekKey ? { weekKey, weeklySlotKey } : {}),
  });
  if (started.refused) return { started };
  const sessionId = started.sessionId || started.session?.sessionId;
  // Dating the data (no clock fake): e.g. the session started ten minutes ago.
  if (beforeAnswers) await beforeAnswers(sessionId);
  const results = [];
  for (const right of answers) {
    // eslint-disable-next-line no-await-in-loop
    const issued = await asStudent(studentId, 'issueNextQuestion', { sessionId });
    if (issued.refused) { results.push({ issued }); break; }
    // eslint-disable-next-line no-await-in-loop
    const key = await rightAnswerFor(sessionId);
    const responses = right ? key : Object.fromEntries(Object.keys(key).map((id) => [id, '999']));
    submissionCount += 1;
    // eslint-disable-next-line no-await-in-loop
    const submitted = await asStudent(studentId, 'submitPathResponse', {
      sessionId, questionInstanceId: issued.questionInstance?.questionInstanceId, submissionId: `journey-sub-${submissionCount}`, responsePayload: { responses },
      // What a browser claims it counted (usePathActiveSeconds); the server bounds it.
      ...(activeSecondsPerAnswer !== null ? { activeSeconds: activeSecondsPerAnswer } : {}),
    });
    results.push({ right, skill: issued.questionInstance?.alignmentKeys?.[0] || null, submitted });
    // eslint-disable-next-line no-await-in-loop
    const status = (await db.collection('pathSessions').doc(sessionId).get()).data()?.status;
    if (status !== 'active') break;
    // Dating the data between answers (no clock fake), e.g. the instant the next answer is counted from.
    // eslint-disable-next-line no-await-in-loop
    if (afterAnswer) await afterAnswer(sessionId, results.length - 1);
  }
  await applyEvidence(studentId);
  const session = (await db.collection('pathSessions').doc(sessionId).get()).data();
  return { started, sessionId, results, session };
};

/** The real mastery trigger, once per evidence event not yet applied (the emulator runs no triggers). */
const applied = new Set();
export const applyEvidence = async (studentId) => {
  const events = await db.collection('grades').doc(studentId).collection('evidenceEvents').get();
  for (const snapshot of events.docs) {
    if (applied.has(snapshot.ref.path)) continue;
    applied.add(snapshot.ref.path);
    // eslint-disable-next-line no-await-in-loop
    await fns.updateMyMathPathMasteryFromEvidence.run({ data: snapshot, params: { studentId, eventId: snapshot.id } });
  }
};
export const forgetApplied = () => applied.clear();

/* --- an earlier week: this week's own records, moved back whole ------------ */

const DAY = 86400000;
// Where the callables write a student's Path, week and attendance (the maps in docs/plans/2026-12-11-my-path-journey.md).
export const MOVED_COLLECTIONS = Object.freeze([
  'pathSessions', 'pathSubmissions', 'weeklyPathGoalSnapshots', 'studentMasteryHistory', 'studentMasteryProfiles',
  'studentRetentionSchedules', 'studentSupportEvents', 'weeklyPathClassroomSyncs', 'activePathLocks', 'masteryEvidenceApplications',
]);
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const shiftDateKey = (key, days) => new Date(Date.parse(`${key}T00:00:00Z`) - days * DAY).toISOString().slice(0, 10);

/**
 * Every date in `value` moved `weeks` back: epoch milliseconds and Timestamps within the last 120 days or the
 * next 30, YYYY-MM-DD keys (as values and as map keys) and ISO times in that range. Nothing else changes.
 */
const moveBack = (value, weeks, { Timestamp, nowMs }) => {
  const shiftMs = weeks * 7 * DAY;
  const inRange = (ms) => ms > nowMs - 120 * DAY && ms < nowMs + 30 * DAY;
  const walk = (entry) => {
    if (entry instanceof Timestamp) return inRange(entry.toMillis()) ? Timestamp.fromMillis(entry.toMillis() - shiftMs) : entry;
    if (typeof entry === 'number') return Number.isInteger(entry) && inRange(entry) ? entry - shiftMs : entry;
    if (typeof entry === 'string') {
      if (DATE_KEY.test(entry) && inRange(Date.parse(`${entry}T12:00:00Z`))) return shiftDateKey(entry, weeks * 7);
      if (ISO_TIME.test(entry) && inRange(Date.parse(entry))) return new Date(Date.parse(entry) - shiftMs).toISOString();
      return entry;
    }
    if (Array.isArray(entry)) return entry.map(walk);
    if (entry && typeof entry === 'object' && Object.getPrototypeOf(entry) === Object.prototype) {
      return Object.fromEntries(Object.entries(entry).map(([key, inner]) => [
        DATE_KEY.test(key) && inRange(Date.parse(`${key}T12:00:00Z`)) ? shiftDateKey(key, weeks * 7) : key, walk(inner),
      ]));
    }
    return entry;
  };
  return walk(value);
};

/**
 * Move a set of students' records `weeks` back (all of each moved collection's documents that name one of them,
 * and the evidence under grades/{id}/evidenceEvents). A document id holding a date key is re-keyed.
 */
/**
 * The teacher saves the class's weekly goal, as the browser does (settings/weeklyPathGoals), and the server's
 * trigger runs on that write as Firestore would run it (the emulator runs no triggers): the week's opening goal
 * is kept (recordWeeklyPathClassWeekGoals, decision 65).
 */
export const teacherSetsWeeklyGoal = async (config, { classId = CLASS_ID } = {}) => {
  const ref = db.doc('settings/weeklyPathGoals');
  const beforeSnapshot = await ref.get();
  const before = beforeSnapshot.exists ? beforeSnapshot.data() : null;
  const after = { ...(before || {}), byClass: { ...(before?.byClass || {}), [classId]: config } };
  await ref.set(after);
  const snapshot = (data) => ({ exists: data !== null, data: () => data });
  await fns.recordWeeklyPathClassWeekGoals.run({ data: { before: snapshot(before), after: snapshot(after) }, params: {} });
  return after;
};

/**
 * A student placed in the class now, as createStudentAccount and setStudentClass place one: the roster row
 * carries the server's time of the join (classJoinedAt, classModel.classJoinFields).
 */
export const joinClassNow = async (rows) => {
  const { Timestamp } = requireFromFunctions('firebase-admin/firestore');
  await writeAll(rows.map(([at, data]) => [at, at.startsWith('grades/') && at.split('/').length === 2 ? { ...data, classJoinedAt: Timestamp.now() } : data]));
};

export const moveWeekBack = async (studentIds, weeks = 1, { classWeekGoals = false } = {}) => {
  const { Timestamp } = requireFromFunctions('firebase-admin/firestore');
  const nowMs = Date.now();
  const ids = new Set(studentIds);
  const docs = [];
  for (const name of MOVED_COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    const all = await db.collection(name).get();
    all.docs.filter((doc) => ids.has(doc.data()?.studentId) || [...ids].some((id) => doc.id === id || doc.id.startsWith(`${id}__`)))
      .forEach((doc) => docs.push(doc));
  }
  for (const id of ids) {
    // eslint-disable-next-line no-await-in-loop
    (await db.collection('grades').doc(id).collection('evidenceEvents').get()).docs.forEach((doc) => docs.push(doc));
  }
  // When each student joined their class (classJoinedAt, decision 65) moves with their week.
  const rows = [];
  for (const id of ids) {
    // eslint-disable-next-line no-await-in-loop
    const row = await db.collection('grades').doc(id).get();
    if (row.exists && row.data()?.classJoinedAt) rows.push(row);
  }
  // The class's weekly goal as each week opened (weeklyPathClassWeekGoals) is the class's, not a student's:
  // moved only when the whole class moves (classWeekGoals: true).
  if (classWeekGoals) (await db.collection('weeklyPathClassWeekGoals').get()).docs.forEach((doc) => docs.push(doc));
  const batch = db.batch();
  for (const doc of docs) {
    const newId = doc.id.replace(/\d{4}-\d{2}-\d{2}/g, (key) => (inRangeKey(key, nowMs) ? shiftDateKey(key, weeks * 7) : key));
    const target = newId === doc.id ? doc.ref : doc.ref.parent.doc(newId);
    if (target !== doc.ref) batch.delete(doc.ref);
    batch.set(target, moveBack(doc.data(), weeks, { Timestamp, nowMs }));
  }
  rows.forEach((row) => batch.update(row.ref, { classJoinedAt: moveBack({ at: row.data().classJoinedAt }, weeks, { Timestamp, nowMs }).at }));
  await batch.commit();
  return docs.length + rows.length;
};
const inRangeKey = (key, nowMs) => {
  const ms = Date.parse(`${key}T12:00:00Z`);
  return ms > nowMs - 120 * DAY && ms < nowMs + 30 * DAY;
};
