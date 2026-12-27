/*
 * THE DEMO DISTRICT'S PEOPLE AND THEIR WEEKS OF WORK
 * (`&demo=1&as=administrator`; demoDistrict.js says what the page is).
 *
 * It takes the demo school's fixture, filled in as the teacher's page has it,
 * and adds seven teachers, nine classes, their students, sixteen parts of
 * MathMaster's own lessons (one a school week) and each student's work on them.
 * The teacher's page's lessons are taken out, but for the one on the balance
 * board: some rest on other people's material (demoDistrictLessons.mjs).
 *
 * WHAT IS THE PLATFORM'S AND WHAT IS MADE UP. Whether a student got a question
 * right, on which try and how long they took is made up here, by a fixed rule
 * (the same school every time): the class's level, the student's own, how hard
 * the lesson and the question are. Everything a screen shows for it is not:
 *   - each try goes through recordQuestionAttempt, the time on the lesson
 *     through recordAssignmentActivity, the Classwork grade and the exit ticket
 *     through the server's own projections;
 *   - each week of My Math Path is frozen by freezeWeeklyPathGoalProposal;
 *   - no percentage, band, group or colour is written: the screens work them out.
 * What a student typed is not kept for these lessons, so the Response Inspector
 * says so. Elena Navarro's own two lessons keep theirs (demoSchoolSeed.js).
 *
 * Node and browser. All invented. Nothing here reaches a Firebase project.
 */
import { normalizeQuestionRecord, recordQuestionAttempt } from '../../../functions/shared/attemptPolicy.mjs';
import { classworkGradeProjection, dolSectionProjection, evaluateClassworkCompletionRule } from '../../../functions/shared/assignmentProjections.mjs';
import { planSeatAdditions } from '../../../functions/shared/questionGenerationIdentity.mjs';
import { zonedTimeOnDate } from '../../../functions/shared/instructionalCalendar.mjs';
import { SCHOOL_TIME_ZONE } from '../../../functions/shared/sectionDeadline.mjs';
import { CURATED_STUDENT_LABELS } from '../../../functions/shared/pathSkillLabels.mjs';
import { freezeWeeklyPathGoalProposal } from '../../../functions/shared/weeklyPathSlotAuthority.mjs';
import { weekKeyFor } from '../../../functions/shared/weeklyPathGrade.mjs';
import { dueAtFor } from '../../../src/platform/path/weeklyPathGoal.js';
import { getQuestionCredit } from '../../../functions/shared/attemptPolicy.mjs';
import { recordAssignmentActivity } from '../../../src/assignmentLifecycle.js';
import { weightedQuestionTotals } from '../../../src/platform/grading/questionWeights.js';
import { schoolYearNonInstructionalRanges } from '../../../src/curriculum/calendars/schoolYear2026-2027.js';
import { toCanonicalKey, toDisplayCode } from '../../../src/utils/teksUtils.js';
import { DEMO_ASSIGNMENTS } from './demoSchool.js';
import {
  DEMO_ADMINISTRATOR, DEMO_DISTRICT_CLASSES, DEMO_MORE_PERIODS, DEMO_STAFF, DEMO_TEACHER_CLASSES, DISTRICT_FIRST, DISTRICT_LAST, districtClassName,
} from './demoDistrict.js';

const MINUTE = 60_000;
const DAY = 86_400_000;
const fail = (message) => { throw new Error(`Demo district seed: ${message}`); };
/** Elena Navarro's afternoon class is five students on the teacher's page; a class has more. */
const ADDED_TO_PERIOD_5 = 13;

// ------------------------------------------------------------------- chance
// The same school every time: a small generator, one stream for each name asked for.
const hash = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };
export const chanceFor = (name) => {
  let state = hash(name);
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const bell = (next) => (next() + next() + next() + next() - 2) * 1.7;
const share = (value) => 1 / (1 + Math.exp(-value));

// ----------------------------------------------------------------- the weeks
const CLOSED = schoolYearNonInstructionalRanges();
const keyOf = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const inSchool = (ms) => { const key = keyOf(ms); return ![0, 6].includes(new Date(ms).getDay()) && !CLOSED.some(({ start, end }) => key >= start && key <= end); };
/** The last `count` weeks' teaching days, the newest first: this week's, then one a week before it, holidays passed over. */
export const teachingDays = (now, count) => {
  const days = [];
  let day = now - DAY;
  for (let looked = 0; days.length < count && looked < 400; looked += 1) {
    if (inSchool(day)) { days.push(day); day -= 7 * DAY; } else day -= DAY;
  }
  if (days.length < count) fail('the school year has too few weeks');
  return days;
};
const clock = (ms, time) => zonedTimeOnDate(ms, time, SCHOOL_TIME_ZONE);

// ------------------------------------------------------------------- people
const gradesOf = (fixture) => Object.entries(fixture).filter(([path]) => /^grades\/[^/]+$/.test(path)).map(([path, data]) => ({ id: path.slice(7), data }));

// Counted through a class, not drawn, so that no class happens to have none.
const supportFor = (index) => {
  const place = index % 12;
  if (place === 4) return { programEligibility: { sped: true }, inclusionStatus: true, accommodations: ['extra-time', 'text-to-speech'], modifications: [], translationLanguage: null };
  if (place === 9) return { programEligibility: { section504: true }, inclusionStatus: false, accommodations: ['extra-time'], modifications: [], translationLanguage: null };
  if (place === 1 || place === 7) return { programEligibility: { emergentBilingual: true }, inclusionStatus: false, accommodations: ['text-to-speech'], modifications: [], translationLanguage: 'es' };
  return {};
};

const addStudents = ({ fixture, classId, classRecord, count, serial, names }) => Array.from({ length: count }, (_, index) => {
  const id = String(920000 + serial.next);
  const [firstName, lastName] = names[serial.next];
  serial.next += 1;
  fixture[`grades/${id}`] = {
    firstName, lastName, displayName: `${firstName} ${lastName}`, sisStudentId: id, classId, classPeriod: classRecord?.period || 'Unassigned',
    assignedTeacherEmail: classRecord?.teacherOfRecord || null, status: 'active',
    profile: supportFor(index + serial.next), gradesByAssignment: {}, assignmentActivity: {},
  };
  return id;
});

// --------------------------------------------------------------- one lesson
/** Work on one lesson by one student, as the server and the student's page would have recorded it. */
const doLesson = ({ grade, lesson, assignment, entries, id, ability, effort, day, start, now, next }) => {
  // Set and not done at all, now and then; more often where less gets done.
  if (next() > effort + 0.06) return;
  const roles = [...new Set(entries.map((entry) => entry.role))];
  const stopsAfter = next() < effort ? roles.length : 1 + Math.floor(next() * roles.length);
  const late = next() > effort + 0.02;
  const tracker = {};
  let activity;
  let when = start + Math.floor(next() * (lesson.today ? 4 : 20)) * MINUTE;
  let seconds = 0;
  let last = null;
  entries.forEach(({ question, role }, index) => {
    const place = roles.indexOf(role);
    if (place >= stopsAfter) return;
    // Practice is homework: that evening, or after the due date.
    if (role === 'practice' && entries[index - 1]?.role !== 'practice') when = clock(late ? day + 4 * DAY : day + DAY, '17:10') + Math.floor(next() * 90) * MINUTE;
    if (role === 'practice' && next() > effort + 0.05) return;
    // Nothing is done later than the moment the page opens.
    if (when > now - 10 * MINUTE) return;
    last = when;
    const dok = Number(question.dok ?? question.complexity?.level) || 2;
    const chance = share(ability * 1.3 - lesson.hard - (dok - 2) * 0.4 + 0.1);
    const tries = role === 'dol' ? 1 : Math.max(1, Math.min(3, Number(question.maximumAttempts) || 3));
    let record = null;
    for (let attempt = 0; attempt < tries; attempt += 1) {
      const isCorrect = next() < Math.min(0.97, chance * (attempt ? 0.5 : 1));
      const spent = 25 + Math.floor(next() * 80);
      when += spent * 1000;
      seconds += spent;
      record = recordQuestionAttempt({
        record, isCorrect, timeSpent: spent, maximumAttempts: tries, occurredAt: when, partialCreditPercent: isCorrect || next() < 0.75 ? null : 50,
      }).record;
      if (isCorrect) break;
    }
    tracker[index] = { ...record, submissionOrigin: 'server-ingestion', gradedBy: 'server' };
    last = when;
    if (entries[index + 1]?.role !== role) {
      activity = recordAssignmentActivity({ activity, assignment, seconds, nowValue: when, studentId: id });
      seconds = 0;
    }
  });
  if (seconds) activity = recordAssignmentActivity({ activity, assignment, seconds, nowValue: last, studentId: id });
  if (!Object.keys(tracker).length) return;
  const put = (field, value) => { grade[field] = { ...grade[field], [assignment.id]: value }; };
  put('gradesByAssignment', tracker);
  put('assignmentActivity', activity);
  const indicesOf = (role) => entries.flatMap((entry, index) => (entry.role === role ? [index] : []));
  const classwork = classworkGradeProjection({
    completion: evaluateClassworkCompletionRule({
      classworkIndices: indicesOf('classwork'), assignmentTracker: tracker, totalTimeSeconds: activity.totalTimeSeconds, completionRule: assignment.completionRule || {},
    }),
    recordedAt: new Date(last).toISOString(),
  });
  if (classwork) put('classworkGradesByAssignment', classwork);
  const dol = indicesOf('dol');
  if (dol.some((index) => tracker[index])) {
    const totals = weightedQuestionTotals({ tracker, questions: entries.map((entry) => entry.question), indices: dol, creditForRecord: (record) => getQuestionCredit(normalizeQuestionRecord(record)) });
    const dateKey = keyOf(day);
    put('dolGradesByAssignment', { [dateKey]: dolSectionProjection({ dateKey, score: totals.score ?? 0, questionIndices: dol, recordedAt: new Date(clock(day, '10:20')).toISOString(), finalize: true, correctionReason: 'server-ingestion' }) });
  }
};

// ------------------------------------------------------------- My Math Path
const SKILLS = Object.fromEntries([['algebra1', /^A\.(2|3|5|11|12)/], ['algebra2', /^A2\.(3|4|6|7)/]]
  .map(([course, mine]) => [course, Object.keys(CURATED_STUDENT_LABELS).filter((code) => mine.test(code))]));
const PURPOSES = ['currentLearning', 'currentLearning', 'responsiveReview', 'ccmrTransfer', 'responsiveReview'];
const PURPOSE_LABEL = { currentLearning: 'Current learning', responsiveReview: 'Review', ccmrTransfer: 'College and career readiness' };

/** One student's week of My Math Path: the goal the server freezes, and the sessions done of it. */
const doPathWeek = ({ fixture, id, grade, course, honors, weekStart, week, now, ability, effort, next }) => {
  const weekKey = weekKeyFor(weekStart);
  const skills = SKILLS[course];
  const from = Math.floor(next() * skills.length);
  const count = honors ? 5 : 4;
  const goal = freezeWeeklyPathGoalProposal({
    weekKey, dueAt: dueAtFor(weekStart), requestedSessions: count, courseId: course,
    sessions: Array.from({ length: count }, (_, index) => {
      const code = skills[(from + index * 3) % skills.length];
      return { skillId: toCanonicalKey(code), teksCode: code, purpose: PURPOSES[index], purposeLabel: PURPOSE_LABEL[PURPOSES[index]], studentLabel: CURATED_STUDENT_LABELS[code], dok: 2 + (index % 2), difficultyBand: 2 + Math.floor(next() * 3) };
    }),
  }, { studentId: id, classId: grade.classId, courseId: course, canonicalTeks: toCanonicalKey, displayTeks: toDisplayCode });
  fixture[`weeklyPathGoalSnapshots/${id}__${weekKey}`] = { ...goal, createdAt: weekStart, updatedAt: weekStart, assignmentState: 'assigned' };
  // A week over is as full as the student's effort; this one is part way through.
  const daysIn = Math.max(1, Math.min(5, Math.floor((now - weekStart) / DAY) + 1));
  goal.sessions.forEach((slot, index) => {
    if (next() > (week === 0 ? effort * (daysIn / 6) : effort * 0.98)) return;
    const completedAt = Math.min(clock(weekStart + Math.min(week === 0 ? daysIn - 1 : 4, index) * DAY, '18:20') + Math.floor(next() * 100) * MINUTE, now - 5 * MINUTE);
    const correctQuestions = Array.from({ length: 5 }, () => next() < share(ability * 1.1 + 0.8)).filter(Boolean).length;
    fixture[`pathSessions/demo-${id}-${weekKey}-${slot.slot}`] = {
      studentId: id, classId: grade.classId, status: 'completed', completedAt, updatedAt: completedAt, createdAt: completedAt - 14 * MINUTE,
      weekKey, weeklySlotKey: slot.weeklySlotKey, weeklySlot: slot.slot, sessionKind: 'practice', requiredQuestions: 5,
      target: { alignmentKey: slot.skillId }, summary: { completedQuestions: 5, correctQuestions },
    };
  });
};

// ---------------------------------------------------------------- the office
const JOIN_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const addAccounts = ({ fixture, now, Timestamp }) => {
  const stamp = (ms) => Timestamp.fromMillis(ms);
  DEMO_STAFF.forEach(({ email, daysAgo, repairer }, index) => {
    fixture[`teacherDirectory/${email}`] = {
      email, active: true, accessLevel: 'teacher', assignmentRepairer: repairer === true,
      ...(daysAgo == null ? {} : { uid: `demo-teacher-${index + 1}`, lastSignInAt: stamp(now - daysAgo * DAY - (35 + index * 11) * MINUTE) }),
    };
  });
  fixture[`teacherDirectory/${DEMO_ADMINISTRATOR.email}`] = { email: DEMO_ADMINISTRATOR.email, active: true, uid: DEMO_ADMINISTRATOR.uid, lastSignInAt: stamp(now - 4 * MINUTE) };
  Object.entries(fixture).filter(([path, data]) => /^classes\/[^/]+$/.test(path) && data.status === 'active').forEach(([path, data]) => {
    const next = chanceFor(`code ${path}`);
    const code = Array.from({ length: 6 }, () => JOIN_LETTERS[Math.floor(next() * JOIN_LETTERS.length)]).join('');
    fixture[`classJoinCodes/${code}`] = { code, classId: path.slice(8), className: data.name, classPeriod: data.period, active: true };
  });
  // Most students have signed in and have a passcode; a few have not, and two need a new one.
  gradesOf(fixture).forEach(({ id, data }, index) => {
    const next = chanceFor(`account ${id}`);
    if (next() < 0.07) return;
    fixture[`studentCredentials/${id}`] = { studentIdKey: id, algorithm: 'scrypt', salt: 'made-up', hash: 'made-up', version: 1, resetRequired: index % 97 === 11 };
    if (next() < 0.8) {
      const email = `${data.firstName}.${data.lastName}${String(id).slice(-2)}@students.demo.mathmasterlearning.org`.normalize('NFD').replace(/[^\x21-\x7e]/g, '').toLowerCase();
      fixture[`studentDirectory/${email}`] = { email, studentId: id };
    }
  });
  // What the office did: the actions the server writes, by the administrator and the teachers.
  const students = gradesOf(fixture).filter(({ data }) => data.classId).map(({ id }) => id);
  const someone = (place) => students[(place * 37) % students.length];
  const teacher = (place) => DEMO_STAFF[place].email;
  [
    [0.1, 'student_class_assigned', someone(3)], [0.9, 'teacher_access_granted', teacher(7)], [1.1, 'student_name_set', someone(9), teacher(3)],
    [2.2, 'student_account_created', someone(5)], [2.21, 'student_account_created', someone(6)], [3.1, 'class_updated', 'c-okafor-p4'],
    [5.3, 'student_district_id_set', someone(12), teacher(1)], [6.2, 'student_account_deactivated', someone(14)], [8.4, 'assignment_repairer_granted', teacher(2)],
    [9.3, 'student_account_reactivated', someone(14)], [12.2, 'class_archived', 'c-prescott-p7'], [15.1, 'student_class_assigned', someone(17)],
    [19.4, 'class_created', 'c-lindqvist-p1'], [19.5, 'class_created', 'c-okafor-p4'], [22.6, 'teacher_access_granted', teacher(6)], [22.7, 'teacher_access_granted', teacher(5)],
  ].forEach(([daysAgo, action, target, actor = DEMO_ADMINISTRATOR.email], index) => {
    fixture[`adminAuditLog/demo-${String(index + 1).padStart(2, '0')}`] = { action, target, actorEmail: actor, actorUid: actor === DEMO_ADMINISTRATOR.email ? DEMO_ADMINISTRATOR.uid : 'demo-teacher', details: {}, createdAt: stamp(now - daysAgo * DAY - 20 * MINUTE) };
  });
};

// --------------------------------------------------- the teacher's page's lessons
/** Every lesson but `keep`, with all that was recorded on it. */
const takeOutLessons = ({ fixture, keep }) => {
  const gone = Object.keys(fixture).filter((path) => /^assignments\/[^/]+$/.test(path)).map((path) => path.slice(12)).filter((id) => !keep.includes(id));
  const isGone = (text) => gone.some((id) => String(text).includes(id));
  Object.entries(fixture).forEach(([path, data]) => {
    if (/^presence\//.test(path)) return;
    if (isGone(path) || (!/^grades\/[^/]+$/.test(path) && isGone(JSON.stringify(data)))) { delete fixture[path]; return; }
    if (!/^grades\/[^/]+$/.test(path)) return;
    fixture[path] = Object.fromEntries(Object.entries(data).map(([field, value]) => [field, /ByAssignment$|^assignmentActivity$/.test(field) && value
      ? Object.fromEntries(Object.entries(value).filter(([id]) => !isGone(id))) : value]));
  });
};

/** Elena Navarro's class is meeting as the page opens: whoever is present is a few questions into today's lesson. */
const goLive = ({ fixture, now, lesson }) => {
  const entries = lesson.sections.flatMap((section) => section.questions.map((question, index) => ({ role: section.role, index, count: section.questions.length, maximumAttempts: Number(question.maximumAttempts) || 3 })));
  Object.entries(fixture).filter(([path]) => /^presence\//.test(path)).forEach(([path, data], place) => {
    const id = path.slice(9);
    const next = chanceFor(`live ${id}`);
    const answered = place % 4;
    const right = Array.from({ length: answered }, () => next() < 0.72);
    const at = entries[answered];
    fixture[path] = {
      ...data, assignmentId: lesson.id, assignmentTitle: lesson.title, activityRole: at.role, questionIndex: answered, questionCount: entries.length,
      sectionQuestionIndex: at.index, sectionQuestionCount: at.count, questionStates: entries.map((_, index) => (index < answered ? (right[index] ? 'c' : 'x') : '.')).join(''),
      currentAttempts: 0, answeredCount: answered, correctCount: right.filter(Boolean).length, accuracy: answered ? Math.round(100 * right.filter(Boolean).length / answered) : null,
    };
    if (!answered) return;
    const grade = fixture[`grades/${id}`];
    let seconds = 0;
    const tracker = Object.fromEntries(right.map((isCorrect, index) => {
      let record = null;
      for (let attempt = 0; attempt < (isCorrect ? 1 : entries[index].maximumAttempts); attempt += 1) {
        seconds += 35;
        record = recordQuestionAttempt({ record, isCorrect, timeSpent: 35, maximumAttempts: entries[index].maximumAttempts, occurredAt: now - (answered - index) * MINUTE, partialCreditPercent: null }).record;
      }
      return [index, { ...record, submissionOrigin: 'server-ingestion', gradedBy: 'server' }];
    }));
    grade.gradesByAssignment = { ...grade.gradesByAssignment, [lesson.id]: tracker };
    const assignment = { ...fixture[`assignments/${lesson.id}`], id: lesson.id };
    grade.assignmentActivity = { ...grade.assignmentActivity, [lesson.id]: recordAssignmentActivity({ activity: undefined, assignment, seconds, nowValue: now - MINUTE, studentId: id }) };
  });
};

// ----------------------------------------------------------------- all of it
/**
 * Widen a filled-in demo school into the administrator's. `lessons` and
 * `coverage` are demoDistrictLessons.mjs's; `Timestamp` the page's.
 */
export const addDemoDistrict = ({ fixture, now, lessons, coverage = {}, Timestamp }) => {
  const shape = fixture[`assignments/${DEMO_ASSIGNMENTS.threeBy3}`];
  takeOutLessons({ fixture, keep: [DEMO_ASSIGNMENTS.balance] });
  // The classes, and who is in them.
  Object.entries(DEMO_TEACHER_CLASSES).forEach(([classId, { name, period }]) => {
    if (!fixture[`classes/${classId}`]) fail(`${classId} is not in the fixture (is this the demo school?)`);
    fixture[`classes/${classId}`] = { ...fixture[`classes/${classId}`], name, ...(period ? { period } : {}) };
    if (period) gradesOf(fixture).filter(({ data }) => data.classId === classId).forEach(({ id, data }) => { fixture[`grades/${id}`] = { ...data, classPeriod: period }; });
  });
  const schedule = fixture['settings/classSchedule'];
  const withMore = (day) => ({ ...day, periods: { ...DEMO_MORE_PERIODS, ...day.periods } });
  const everyDay = (days) => Object.fromEntries(Object.entries(days || {}).map(([key, day]) => [key, withMore(day)]));
  fixture['settings/classSchedule'] = { ...schedule, daySchedules: everyDay(schedule.daySchedules), modifiedSchedules: everyDay(schedule.modifiedSchedules) };
  const taken = new Set(gradesOf(fixture).map(({ data }) => `${data.firstName} ${data.lastName}`));
  const size = DISTRICT_LAST.length;
  // Every first name meets every last name once, in an order that repeats neither for a long time.
  const names = DISTRICT_LAST.flatMap((_, round) => DISTRICT_FIRST.map((first, index) => [first, DISTRICT_LAST[(index * 7 + round * 11) % size]]))
    .filter(([first, last]) => !taken.has(`${first} ${last}`));
  const serial = { next: 1 };
  DEMO_DISTRICT_CLASSES.forEach((entry) => {
    const record = { name: districtClassName(entry), period: entry.period, course: entry.course, courseLevel: entry.honors ? 'honors' : 'standard', teacherOfRecord: entry.teacher, status: 'active' };
    fixture[`classes/${entry.classId}`] = record;
    addStudents({ fixture, classId: entry.classId, classRecord: record, count: entry.size, serial, names });
  });
  addStudents({ fixture, classId: 'c-alg1-p5', classRecord: fixture['classes/c-alg1-p5'], count: ADDED_TO_PERIOD_5, serial, names });
  // Two students who are new and not in a class yet, and last year's class, archived.
  addStudents({ fixture, classId: null, classRecord: null, count: 2, serial, names });
  fixture['classes/c-prescott-p7'] = { name: 'Cedar Hollow · Algebra I, Period 7', period: 'Period 7', course: 'algebra1', courseLevel: 'standard', teacherOfRecord: DEMO_STAFF[7].email, status: 'archived' };

  const plans = { ...DEMO_TEACHER_CLASSES, ...Object.fromEntries(DEMO_DISTRICT_CLASSES.map((entry) => [entry.classId, entry])) };
  const students = gradesOf(fixture).filter(({ data }) => plans[data.classId]).map(({ id, data }) => {
    const next = chanceFor(`student ${id}`);
    const plan = plans[data.classId];
    const grade = { ...data };
    fixture[`grades/${id}`] = grade;
    const ability = plan.level + bell(next) * 0.75;
    return { id, grade, ability, effort: Math.max(0.35, Math.min(0.99, plan.effort + bell(next) * 0.08 + ability * 0.03)), growth: 0.02 + next() * 0.05, course: fixture[`classes/${data.classId}`].course };
  });

  // The lessons, one a week, set for every class of the course.
  const today = fixture['settings/classSchedule'].modifiedSchedules?.[keyOf(now)];
  ['algebra1', 'algebra2'].forEach((course) => {
    const mine = lessons.filter((lesson) => lesson.course === course);
    // The newest is today's, whatever day the page is opened: the school is in session then.
    const days = [now, ...teachingDays(now - 4 * DAY, mine.length - 1)].reverse();
    const classIds = Object.keys(plans).filter((classId) => fixture[`classes/${classId}`].course === course);
    const members = students.filter((student) => student.course === course);
    mine.forEach((lesson, week) => {
      const day = days[week];
      const oldest = week < Math.ceil(mine.length / 3);
      const document = {
        ...shape, title: lesson.title, folder: course === 'algebra1' ? 'Algebra I' : 'Algebra II', sections: lesson.sections, assignedClassIds: classIds,
        assignedClassPeriods: [...new Set(classIds.map((classId) => fixture[`classes/${classId}`].period))],
        releaseAt: new Date(clock(day, '00:00')).toISOString(), dueAt: new Date(clock(day + 3 * DAY, '23:59')).toISOString(), lateDueAt: new Date(clock(day + 6 * DAY, '23:59')).toISOString(),
        warmup: { ...shape.warmup, instructionDate: keyOf(day) }, dol: { ...shape.dol, instructionDate: keyOf(day) },
        gradingPeriod: oldest ? { id: 'mp1', label: '1st Marking Period', order: 1 } : { id: 'mp2', label: '2nd Marking Period', order: 2 },
        createdAt: new Date(day - 2 * DAY).toISOString(), toolPolicy: null, generationSeats: undefined,
      };
      delete document.toolPolicy;
      delete document.generationSeats;
      const assignment = { ...document, id: lesson.id };
      fixture[`assignments/${lesson.id}`] = {
        ...document,
        generationSeats: { version: 1, byClassId: Object.fromEntries(classIds.map((classId) => [classId, planSeatAdditions({ assignment, classId, studentIds: members.filter(({ grade }) => grade.classId === classId).map(({ id }) => id) })])) },
      };
      const entries = lesson.sections.flatMap((section) => section.questions.map((question) => ({ question, role: section.role })));
      members.forEach((student) => {
        const next = chanceFor(`${lesson.id} ${student.id}`);
        doLesson({ grade: student.grade, id: student.id, lesson, assignment, entries, day, now, next, ability: student.ability + student.growth * week, effort: student.effort,
          start: clock(day, (lesson.today && today?.periods?.[student.grade.classPeriod]?.start) || '09:05') });
      });
    });
  });

  goLive({ fixture, now, lesson: lessons.find((lesson) => lesson.today && lesson.course === 'algebra2') });

  // My Math Path: this week and the five school weeks before it.
  const weeks = [now, ...teachingDays(now - 5 * DAY, 5)].map((ms) => Date.parse(`${weekKeyFor(ms)}T12:00:00Z`));
  [...new Set(weeks)].forEach((weekStart, week) => students.forEach((student) => doPathWeek({
    fixture, now, week, weekStart, id: student.id, grade: student.grade, course: student.course,
    honors: fixture[`classes/${student.grade.classId}`].courseLevel === 'honors', ability: student.ability, effort: student.effort, next: chanceFor(`path ${week} ${student.id}`),
  })));

  Object.entries(coverage).forEach(([courseId, index]) => { fixture[`pathCoverage/${courseId}`] = index; });
  addAccounts({ fixture, now, Timestamp });
  return fixture;
};
