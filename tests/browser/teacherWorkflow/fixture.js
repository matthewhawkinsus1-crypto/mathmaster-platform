/*
 * A synthetic school for the teacher-workflow harness. Every name, id and
 * grade here is invented; nothing is copied from production.
 *
 * The school is built RELATIVE TO NOW so the scenarios always line up:
 *   - Period 3 is in session (started 40 minutes ago, ends in 50) and TWO
 *     classes share it, the way a real class and a QA/lab section can;
 *   - today's lesson has a Warm-Up and a DOL scheduled today (the DOL opens
 *     automatically near the end of Period 3);
 *   - yesterday's lesson is still open; last week's lesson is closed and was
 *     EXPORTED on "Monday" without being marked uploaded, and a grade has
 *     changed since; a 1st-marking-period lesson was exported AND uploaded;
 *   - Period 1 has a lesson ready to export that was never exported;
 *   - Period 5 has a student whose account key is not a numeric SIS id.
 */
import { buildExtensionGrantRecord } from '../../../functions/shared/assignmentPrivacy.mjs';
import { addRecoveryHoldScenario, addTargetedRecoveryScenario } from './recoveryFixture.js';
import { addSectionDoorScenario } from './sectionDoorFixture.js';
import { addInnerScreensScenario } from './innerScreensFixture.js';
import { addGradeExportScaleStudents, gradeExportScaleClasses, gradeExportScaleLessons } from './gradeExportScaleFixture.js';
import { projectGradeTransferUnits } from '../../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { createExportSnapshot, transferSnapshotId } from '../../../src/platform/gradeTransfer/gradeTransferModel.js';
import { buildRevisionDocument, buildSupportProjection, normalizeSupportRevisionInput } from '../../../functions/shared/supportProfileModel.mjs';
import {
  buildServiceLogEntry, buildStaffEvidenceEvent, buildStudentEvidenceEvent, engagementDocId, epochMinuteOf, utcDayOf,
} from '../../../functions/shared/supportEvidenceModel.mjs';
import { WORKSPACE_DRAFT_SCHEMA_VERSION, workspaceDraftDocumentId } from '../../../functions/shared/workspaceDraftSchema.mjs';
import { CURATED_STUDENT_LABELS } from '../../../functions/shared/pathSkillLabels.mjs';
import { disciplineDateKey } from '../../../functions/shared/disciplineTracker.mjs';
import {
  OVERRIDE_MIGRATION_ID,
  OVERRIDE_STORAGE_FLAG,
  PLATFORM_MIGRATIONS_COLLECTION,
  STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION,
  buildOverrideEvent,
  buildStudentOverrideRecord,
  overrideAuthorizationContext,
  overrideEventId,
  studentAssignmentOverrideId,
} from '../../../functions/shared/studentAssignmentOverrides.mjs';
import { LMR_BRIDGE_QUESTION, LMR_WARMUP_QUESTIONS } from './lmrWarmupFixture.js';
import { addTeamsGradesScenario } from './teamsGradesFixture.js';
import { COLLECTIONS_NOT_STAMPED, DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';

export const TEACHER_EMAIL = 'teacher@harness.example';
/** `?colleague=1` / `?colleague=all`: a class taught by someone else (colleagueClassJourneys.mjs). */
// `?manyClasses=1`: seven more Algebra II sections of this teacher's (manyClassJourneys.mjs).
export const MANY_CLASSES = Object.freeze([2, 4, 6, 7, 8, 9, 10].map((period) => Object.freeze({ classId: `c-alg2-p${period}`, name: `Algebra II — Period ${period}`, period: `Period ${period}`, course: 'algebra2' })));
export const COLLEAGUE_CLASS = { classId: 'c-colleague-p3', name: 'Colleague Algebra I', period: 'Period 3', course: 'algebra1', teacherOfRecord: 'second.teacher@harness.example' };

const DAY = 24 * 60 * 60 * 1000;
const pad = (value) => String(value).padStart(2, '0');
const dateKey = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const endOfDay = (ms) => { const d = new Date(ms); d.setHours(23, 59, 0, 0); return d.toISOString(); };
const startOfDay = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.toISOString(); };
const hhmm = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const sameDay = (a, b) => dateKey(a) === dateKey(b);
const previousSchoolDay = (ms) => {
  let cursor = ms - DAY;
  while ([0, 6].includes(new Date(cursor).getDay())) cursor -= DAY;
  return cursor;
};

export const FIRST = ['Avery', 'Blake', 'Casey', 'Devon', 'Emery', 'Finley', 'Gray', 'Harper', 'Indy', 'Jordan', 'Kai', 'Logan', 'Morgan', 'Noel', 'Oakley', 'Parker', 'Quinn', 'Reese', 'Sage', 'Tatum', 'Uri', 'Val', 'Wren', 'Yael', 'Zion'];
export const LAST = ['Adler', 'Brooks', 'Castillo', 'Dunn', 'Ellis', 'Flores', 'Garza', 'Hale', 'Ibarra', 'Jensen', 'Khan', 'Lopez', 'Mercer', 'Nash', 'Ortiz', 'Price', 'Quade', 'Rios', 'Sato', 'Tran'];

// Each question carries its own standards metadata, as V5 lessons do (the
// Student Case Review reads skills from it, never from a title).
const ONE_VARIABLE = { primary: ['A.5A'] };
const SYSTEMS = { primary: ['A.5C'] };

// `?questions=real`: the same lesson shape with question types the student
// runtime actually renders (math fields, a multi-part answer, a system, an
// ordered pair), for the endurance journeys that type and submit. The default stays
// `freeResponse`, which the teacher journeys never open.
const realLessonSections = (id) => ([
  { id: `${id}-wu`, role: 'warmup', title: 'Warm-Up', questions: [{ questionId: `${id}-w1`, activityRole: 'warmup', type: 'literal', prompt: 'Solve 2y = 10 for y.', solveFor: 'y', acceptedAnswers: ['5'] }] },
  { id: `${id}-cw`, role: 'classwork', title: 'Classwork', questions: [
    { questionId: `${id}-c1`, activityRole: 'classwork', type: 'multiAnswer', prompt: 'Write 6/8 in lowest terms.', answerFields: [{ id: 'f', label: 'Fraction', answer: '3/4' }] },
    { questionId: `${id}-c2`, activityRole: 'classwork', type: 'multiAnswer', prompt: 'A line passes through (0, 4) and (3, 2).', answerFields: [{ id: 'm', label: 'Slope', answer: '-2/3' }, { id: 'b', label: 'y-intercept', answer: '4' }] },
  ] },
  { id: `${id}-pr`, role: 'practice', title: 'Practice', questions: [
    { questionId: `${id}-p1`, activityRole: 'practice', type: 'system', prompt: 'Solve the system x + y = 5, x − y = 1.', solution: { x: 3, y: 2 }, equationsLatex: ['x+y=5', 'x-y=1'] },
    { questionId: `${id}-p2`, activityRole: 'practice', type: 'orderedPair', prompt: 'Where do y = x + 1 and y = 3 meet?', answer: '(2,3)' },
  ] },
  { id: `${id}-dol`, role: 'dol', title: 'DOL', questions: [{ questionId: `${id}-d1`, activityRole: 'dol', type: 'literal', prompt: 'Solve 5x − 5 = 20 for x.', solveFor: 'x', acceptedAnswers: ['5'] }] },
]);

// `?questions=family`: the `real` lesson with its first Classwork question a
// Question Family slot (linear.slopeFromPoints), whose numbers follow the
// student's seat — for the journeys that move a student between Chromebooks
// before the first Submit (familyPinCrossDeviceJourneys.mjs, RT15).
const familyLessonSections = (id) => realLessonSections(id).map((section) => (section.role !== 'classwork' ? section : {
  ...section,
  questions: [
    { questionId: `${id}-c1`, activityRole: 'classwork', type: 'multiAnswer', prompt: 'Find the slope.', standards: { primary: ['A.3A'] }, questionFamily: { id: 'linear.slopeFromPoints' } },
    ...section.questions.slice(1),
  ],
}));

// `?questions=familyChoice`: the `family` lesson with its second Classwork
// question a family slot too, inequalities.translatePhrase (Algebra I M3 T1 L3
// Warm-Up 2's family): stored with no answer fields, three tries; dealt as four
// choices, one try. For the journeys that reload straight into the assignment
// before the family engine has loaded (familyListReloadJourneys.mjs).
const familyChoiceLessonSections = (id) => familyLessonSections(id).map((section) => (section.role !== 'classwork' ? section : {
  ...section,
  questions: [
    section.questions[0],
    { questionId: `${id}-c2`, activityRole: 'classwork', type: 'multiAnswer', prompt: 'Words to symbols. Write each statement as an inequality, using the variable it names.', standards: { primary: ['A.5B'] }, questionFamily: { id: 'inequalities.translatePhrase' } },
  ],
}));

// `?questions=lmr`: today's Warm-Up is the production lmr-wu-1 / lmr-wu-2 card
// sorts (family-backed), then a Linear Multiple Representations board, so the
// Warm-Up close / reopen journeys run on the questions of the incident.
const lmrLessonSections = (id) => {
  const real = realLessonSections(id);
  return [
    {
      id: `${id}-wu`, role: 'warmup', title: 'Warm-Up', feedbackMode: 'immediate', hintsAllowed: true, attemptsAllowed: 3,
      questions: [...LMR_WARMUP_QUESTIONS, LMR_BRIDGE_QUESTION].map((question) => ({ ...JSON.parse(JSON.stringify(question)), activityRole: 'warmup' })),
    },
    ...real.slice(1),
  ];
};

// `?questions=systems`: the same lesson shape, every question a Systems
// Workspace graphing task a student builds — the student-build inequality
// workflow (with and without the rewrite step), My Math Path's construct form
// and a linear system — for the Systems Workspace screenshots and journeys
// (tests/browser/systemsWorkspaceStudio.mjs). The DOL withholds outcomes.
const systemsLessonSections = (id) => {
  const inequalities = (questionId, activityRole, fields) => ({ questionId, activityRole, type: 'systemsWorkspace', mode: 'inequalities', standards: SYSTEMS, ...fields });
  const build = { boundary: true, lineStyle: true, shading: true };
  return [
    { id: `${id}-wu`, role: 'warmup', title: 'Warm-Up', questions: [inequalities(`${id}-w1`, 'warmup', {
      prompt: 'Graph the system x ≥ 1 and y < 3.',
      inequalities: [{ orientation: 'vertical', x: 1, relation: '>=' }, { orientation: 'horizontal', y: 3, relation: '<' }],
      studentBuild: build,
      graph: { xMin: -6, xMax: 8, yMin: -4, yMax: 10 },
    })] },
    { id: `${id}-cw`, role: 'classwork', title: 'Classwork', questions: [
      inequalities(`${id}-c1`, 'classwork', {
        prompt: 'Rewrite each inequality, then graph the system.',
        sourceConstraints: ['x - y >= -1', '3x - y <= 4'],
        expectedConstraints: [{ A: 1, B: -1, C: 1, relation: '>=' }, { A: 3, B: -1, C: -4, relation: '<=' }],
        studentBuild: { rewrite: true, ...build },
        reasoning: { boundaryProbe: true },
        testPoint: { x: 0, y: 0 },
        askClassification: true,
        graph: { xMin: -5, xMax: 5, yMin: -6, yMax: 6 },
      }),
      inequalities(`${id}-c2`, 'classwork', {
        prompt: 'Graph the system y ≥ x + 1 and y < −0.5x + 6. Then classify the solution region.',
        inequalities: [{ m: 1, b: 1, relation: '>=' }, { m: -0.5, b: 6, relation: '<' }],
        studentBuild: build,
        reasoning: { classifyRegion: true },
        graph: { xMin: -6, xMax: 8, yMin: -4, yMax: 10 },
      }),
    ] },
    { id: `${id}-pr`, role: 'practice', title: 'Practice', questions: [
      inequalities(`${id}-p1`, 'practice', {
        prompt: 'Solve the system by constructing both inequality graphs and shading ONLY their overlap: $y\\ge 2x-3$ and $y\\le -x+6$.',
        interaction: 'construct',
        ask: ['construction'],
        inequalities: [{ m: 2, b: -3, relation: '>=' }, { m: -1, b: 6, relation: '<=' }],
        graph: { xMin: -6, xMax: 6, yMin: -10, yMax: 12 },
      }),
      { questionId: `${id}-p2`, activityRole: 'practice', type: 'systemsWorkspace', mode: 'linear', standards: SYSTEMS, prompt: 'Solve the system y = 2x − 1 and y = −x + 5 by graphing.', system: { m1: 2, b1: -1, m2: -1, b2: 5 } },
    ] },
    { id: `${id}-dol`, role: 'dol', title: 'DOL', questions: [inequalities(`${id}-d1`, 'dol', {
      prompt: 'Graph the system y ≥ x + 1 and y < −0.5x + 6. Then classify the solution region.',
      inequalities: [{ m: 1, b: 1, relation: '>=' }, { m: -0.5, b: 6, relation: '<' }],
      studentBuild: build,
      reasoning: { classifyRegion: true },
      graph: { xMin: -6, xMax: 8, yMin: -4, yMax: 10 },
    })] },
  ];
};

const lessonSections = (id) => ([
  { id: `${id}-wu`, role: 'warmup', title: 'Warm-Up', questions: [{ questionId: `${id}-w1`, activityRole: 'warmup', type: 'freeResponse', prompt: 'Solve 2x + 3 = 11.', expected: '4', standards: ONE_VARIABLE }] },
  { id: `${id}-cw`, role: 'classwork', title: 'Classwork', questions: [
    { questionId: `${id}-c1`, activityRole: 'classwork', type: 'freeResponse', prompt: 'Solve the system x + y = 5, x − y = 1. What is x?', expected: '3', standards: SYSTEMS },
    { questionId: `${id}-c2`, activityRole: 'classwork', type: 'freeResponse', prompt: 'What is y?', expected: '2', standards: SYSTEMS },
  ] },
  { id: `${id}-pr`, role: 'practice', title: 'Practice', questions: [
    { questionId: `${id}-p1`, activityRole: 'practice', type: 'freeResponse', prompt: 'Solve 3x = 12.', expected: '4', standards: ONE_VARIABLE },
    { questionId: `${id}-p2`, activityRole: 'practice', type: 'freeResponse', prompt: 'Solve x/2 = 5.', expected: '10', standards: ONE_VARIABLE },
  ] },
  { id: `${id}-dol`, role: 'dol', title: 'DOL', questions: [{ questionId: `${id}-d1`, activityRole: 'dol', type: 'freeResponse', prompt: 'Solve 5x − 5 = 20.', expected: '5', standards: ONE_VARIABLE }] },
]);

const correct = { status: 'correct', totalAttempts: 1, timeSpent: 40 };
const missed = { status: 'expired', partialCredit: 0, totalAttempts: 3, timeSpent: 90 };
const trying = { status: 'attempted', totalAttempts: 1, timeSpent: 30 };
// One tracker per "kind" of student, over the 6-question lesson (0 WU, 1-2 CW, 3-4 PR, 5 DOL).
const TRACKERS = {
  strong: { 0: correct, 1: correct, 2: correct, 3: correct, 4: correct, 5: correct },
  solid: { 0: correct, 1: correct, 2: missed, 3: correct, 4: correct, 5: correct },
  struggling: { 0: missed, 1: correct, 2: missed, 3: missed, 4: correct, 5: missed },
  partial: { 0: correct, 1: correct, 2: trying },
  warmupOnly: { 0: correct },
};

/*
 * STUDENT IDENTITY EDGE CASES — invented names only. The shapes legacy roster
 * records really have (see functions/shared/studentIdentity.mjs):
 *   910090  Classroom-linked, created nameless: googleName is the ONLY name
 *   910091  no name field at all — the teacher must see "Name unavailable"
 *   910092  displayName equal to its own id (an old writer's fallback)
 *   910093  two different students who share one full name; they must stay
 *   910094  two tiles/rows, never merged
 * All in the Lab section of Period 3 (in session), working on today's lesson.
 */
export const IDENTITY_EDGE_STUDENTS = Object.freeze([
  { id: '910090', names: { googleName: 'Rowan Exampleton' } },
  { id: '910091', names: {} },
  { id: '910092', names: { displayName: '910092' } },
  { id: '910093', names: { firstName: 'Juniper', lastName: 'Samplewood', displayName: 'Juniper Samplewood' } },
  { id: '910094', names: { firstName: 'Juniper', lastName: 'Samplewood', displayName: 'Juniper Samplewood' } },
]);
export const IDENTITY_EDGE_IDS = IDENTITY_EDGE_STUDENTS.map((entry) => entry.id);
// The name studentNameJourneys.mjs adds for 910091 through Sign-in Access.
export const IDENTITY_NAME_TO_ADD = Object.freeze({ firstName: 'Ellery', lastName: 'Mockingworth' });

/*
 * A DISTRICT ID TYPED WRONG AT ACCOUNT CREATION (districtIdJourneys.mjs) —
 * opt-in, `&district=wrong`, invented. The production case: the account was
 * created under the number the student typed, 111111 — valid-looking, so
 * nothing ever flagged it, and createStudentAccount stored it as her
 * "verified" district ID. Her real district ID is 222222. She is in Algebra I
 * Period 1 with graded work, a PIN, a linked Google account and a teacher's
 * Google Classroom match, and last week's lesson was already exported — and
 * confirmed uploaded to TEAMS — under 111111.
 */
export const DISTRICT_ID_CORRECTION = Object.freeze({
  accountId: '111111',
  districtId: '222222',
  firstName: 'Marisol',
  lastName: 'Testerling',
  email: 'marisol.testerling@students.example',
  googleUserId: 'g-118800220011',
  classId: 'c-alg1-p1',
  courseId: 'course-alg1-p1',
});

// `compiledSections`: the lesson compiled by lessonFixtures.js, which the page
// loads (fakeFirestore.js) only for `?questions=matrices`, `=dividing` or
// `=radicals` (and by studentRuntimeLesson.js for `=runtime`, textRoomLesson.js
// for `=room`, questionFormatsLesson.js for `=formats`); a Vite `?raw` import cannot be reached from node.
export const buildTeacherWorkflowFixture = ({ now = Date.now(), Timestamp, params = null, compiledSections = null } = {}) => {
  const questionSet = params?.get?.('questions');
  const sectionsFor = questionSet === 'real' ? realLessonSections
    : questionSet === 'family' ? familyLessonSections
    : questionSet === 'familyChoice' ? familyChoiceLessonSections
    : questionSet === 'lmr' ? lmrLessonSections
      : questionSet === 'systems' ? systemsLessonSections
        : ['matrices', 'dividing', 'radicals', 'runtime', 'room'].includes(questionSet) && compiledSections ? compiledSections
          // `?questions=formats`: every answer format, for the new student view's question frame (questionFormatsLesson.js).
          : questionSet === 'formats' && compiledSections ? compiledSections
          // `?questions=moving`: a moving example and note cards (movingNotesLesson.js).
          : questionSet === 'moving' && compiledSections ? compiledSections
          // `?questions=staar`: a review whose Practice is in STAAR mode (staarLesson.js).
          : questionSet === 'staar' && compiledSections ? compiledSections
          : lessonSections;
  // `?p3StartMin=<n>`: Period 3 began n minutes ago (default 0: it begins
  // now). Under 10, the Warm-Up is still inside its default ten-minute window,
  // so with no parameter it is open; every journey that passes none relies on
  // that. Pass e.g. 40 for a period well under way with its Warm-Up closed.
  // DECIDED (CI17, the owner): the default stays 0. It once read "40" in this
  // comment while the code gave 0, and 40 would close the Warm-Up for the 23
  // of the 29 journeys that open this harness and pass none: each was written
  // for a student who walks in at the bell, and each would have to set it
  // back for no gain in realism. A journey that wants a period under way
  // asks (40 for the Warm-Up closed, 5 or 8 for it nearly over).
  const p3StartParam = params?.get?.('p3StartMin');
  const p3StartMin = p3StartParam == null || p3StartParam === '' ? 0 : Number(p3StartParam);
  const p3StartMs = now - (params?.get?.('p3Over') === '1' ? 60 : Number.isFinite(p3StartMin) && p3StartMin >= 0 ? p3StartMin : 0) * 60_000;
  // `?p3EndMin=<n>`: Period 3 ends in n minutes (default 50). With 3, the
  // class's DOL (10 minutes, closing 5 before the bell) closed 2 minutes ago.
  const p3EndMin = Number(params?.get?.('p3EndMin'));
  // `?p3Over=1`: Period 3 ended 5 minutes ago, so no class is in session (the
  // new teacher view's Home outside class, tests/browser/teacherViewMeasure.mjs).
  const p3Over = params?.get?.('p3Over') === '1';
  const p3EndMs = p3Over ? now - 5 * 60_000 : now + (Number.isFinite(p3EndMin) && p3EndMin > 0 ? p3EndMin : 50) * 60_000;
  const todayKey = dateKey(now);
  const yesterday = previousSchoolDay(now);
  const fixture = {};

  // ---------------------------------------------------------------- schedule
  // Period 3 holds `now` at any hour. A start before midnight is today's
  // 00:00, and an end after it is "24:00", which the schedule reads as the
  // next midnight (instructionalCalendar.mjs, zonedTimeOnDate). Clamped to
  // 00:05 and 23:55 instead, the harness had no class in session for the five
  // minutes either side of midnight, so a journey that opened it then waited
  // for "In session now" until it timed out (CI run 138, at 23:55 UTC).
  const todayPeriods = {
    'Period 3': {
      enabled: true,
      start: sameDay(p3StartMs, now) ? hhmm(p3StartMs) : '00:00',
      end: sameDay(p3EndMs, now) ? hhmm(p3EndMs) : '24:00',
    },
  };
  if (sameDay(now - 4 * 3600_000, now)) todayPeriods['Period 1'] = { enabled: true, start: hhmm(now - 4 * 3600_000), end: hhmm(now - 3 * 3600_000) };
  if (sameDay(now + 3 * 3600_000, now)) todayPeriods['Period 5'] = { enabled: true, start: hhmm(now + 2 * 3600_000), end: hhmm(now + 3 * 3600_000) };
  const regularDay = {
    'Period 1': { enabled: true, start: '07:30', end: '08:35' },
    'Period 3': { enabled: true, start: '10:19', end: '12:34' },
    'Period 5': { enabled: true, start: '13:00', end: '14:30' },
  };
  fixture['settings/classSchedule'] = {
    version: 2,
    periods: {},
    daySchedules: { A: { periods: regularDay }, B: { periods: regularDay } },
    weeklyDayTypes: { 0: null, 1: 'A', 2: 'B', 3: 'A', 4: 'B', 5: 'A', 6: null },
    dayTypeOverrides: {},
    modifiedSchedules: { [todayKey]: { label: 'Harness day (Period 3 in session)', periods: todayPeriods } },
  };
  fixture['settings/gradingPeriods'] = {
    periods: [
      { id: 'mp1', label: '1st Marking Period', order: 1, archived: true },
      { id: 'mp2', label: '2nd Marking Period', order: 2, archived: false },
    ],
    currentPeriodId: 'mp2',
  };
  fixture['settings/assignmentFolders'] = { paths: ['Algebra I', 'Algebra II'] };

  // ---------------------------------------------------------------- classes
  const classes = [
    { classId: 'c-alg2-p3', name: 'Algebra II — Period 3', period: 'Period 3', course: 'algebra2' },
    { classId: 'c-lab-p3', name: 'Algebra II Lab — Period 3', period: 'Period 3', course: 'algebra2' },
    { classId: 'c-alg1-p1', name: 'Algebra I — Period 1', period: 'Period 1', course: 'algebra1' },
    { classId: 'c-alg1-p5', name: 'Algebra I — Period 5', period: 'Period 5', course: 'algebra1' },
    // `&gradeExport=scale` (gradeExportScaleFixture.js): one teacher's real load.
    ...(params?.get?.('gradeExport') === 'scale' ? gradeExportScaleClasses({ full: params?.get?.('load') === 'full' }) : []),
  ].map((entry) => ({ ...entry, teacherOfRecord: TEACHER_EMAIL, status: 'active', courseLevel: 'standard' }));
  // `?honors=1`: Period 5 is an Honors class, so a review for Periods 1 and 5
  // has a Standard and an Honors destination (honorsCcmrJourneys.mjs).
  if (params?.get?.('honors') === '1') classes.find((entry) => entry.classId === 'c-alg1-p5').courseLevel = 'honors';
  // `?honors=alg2`: Algebra II Period 3 is Honors and the Algebra II Lab stays
  // Standard, for an Algebra II review given to both (dol2ReviewHonorsJourneys.mjs).
  if (params?.get?.('honors') === 'alg2') classes.find((entry) => entry.classId === 'c-alg2-p3').courseLevel = 'honors';
  // `?colleague=1`: a second teacher's class, in session now, with a lesson of
  // its own and one shared with this teacher. `?colleague=all`: that teacher
  // teaches every class, and this one none (colleagueClassJourneys.mjs).
  // `?manyClasses=1`: this teacher has seven more Algebra II sections, eight in all: more classes than one save
  // of a lesson carries (manyClassJourneys.mjs).
  const manyClasses = params?.get?.('manyClasses') === '1';
  if (manyClasses) classes.push(...MANY_CLASSES.map((entry) => ({ ...entry, teacherOfRecord: TEACHER_EMAIL, status: 'active', courseLevel: 'standard' })));
  const colleague = params?.get?.('colleague') || '';
  if (colleague) classes.push({ ...COLLEAGUE_CLASS, status: 'active', courseLevel: 'standard' });
  classes.forEach(({ classId, ...data }) => { fixture[`classes/${classId}`] = data; });

  // ---------------------------------------------------------------- assignments
  const mp1 = { id: 'mp1', label: '1st Marking Period', order: 1 };
  const mp2 = { id: 'mp2', label: '2nd Marking Period', order: 2 };
  const lesson = ({ id, title, classIds, releaseMs, dueMs, lateMs, instructionMs, period = mp2, folder }) => ({
    id,
    title,
    schemaVersion: 5,
    assignmentType: 'notesClasswork',
    folder,
    contentVersion: 1,
    assignedClassIds: classIds,
    assignedClassPeriods: [...new Set(classIds.map((classId) => classes.find((entry) => entry.classId === classId)?.period).filter(Boolean))],
    releaseAt: releaseMs ? startOfDay(releaseMs) : null,
    dueAt: endOfDay(dueMs),
    lateDueAt: endOfDay(lateMs),
    sections: sectionsFor(id),
    // The STAAR review (`?questions=staar`) is set to the graphing calculator, as a STAAR Algebra I assignment is.
    ...(questionSet === 'staar' ? { toolPolicy: { calculator: 'graphing' } } : {}),
    warmup: { enabled: true, instructionDate: instructionMs ? dateKey(instructionMs) : null, minutesBeforeStart: 7, closeMinutesAfterStart: 10 },
    dol: { enabled: true, instructionDate: instructionMs ? dateKey(instructionMs) : null, minutesBeforeEnd: 10, closeMinutesBeforeEnd: 5 },
    gradingPeriod: period,
    createdAt: new Date((releaseMs || now) - DAY).toISOString(),
  });
  const assignments = [
    lesson({ id: 'a-today', title: 'Systems of Equations — Lesson 3: Elimination', classIds: ['c-alg2-p3', 'c-lab-p3'], releaseMs: now, dueMs: now + DAY, lateMs: now + 5 * DAY, instructionMs: now, folder: 'Algebra II' }),
    lesson({ id: 'a-yesterday', title: 'Systems of Equations — Lesson 2: Substitution', classIds: ['c-alg2-p3'], releaseMs: yesterday, dueMs: now, lateMs: now + 3 * DAY, instructionMs: yesterday, folder: 'Algebra II' }),
    lesson({ id: 'a-lastweek', title: 'Linear Functions — Review', classIds: ['c-alg2-p3', 'c-alg1-p1'], releaseMs: now - 9 * DAY, dueMs: now - 7 * DAY, lateMs: now - 4 * DAY, instructionMs: now - 9 * DAY }),
    lesson({ id: 'a-mp1', title: 'Unit 1 — Test Review', classIds: ['c-alg2-p3'], releaseMs: now - 33 * DAY, dueMs: now - 30 * DAY, lateMs: now - 28 * DAY, instructionMs: now - 33 * DAY, period: mp1 }),
    lesson({ id: 'a-p1-ready', title: 'Slope Foundations', classIds: ['c-alg1-p1'], releaseMs: now - 6 * DAY, dueMs: now - 5 * DAY, lateMs: now - 2 * DAY, instructionMs: now - 6 * DAY, folder: 'Algebra I' }),
    lesson({ id: 'a-p5', title: 'Linear Equations — Lesson 5', classIds: ['c-alg1-p5'], releaseMs: now, dueMs: now + 2 * DAY, lateMs: now + 6 * DAY, instructionMs: now, folder: 'Algebra I' }),
    { ...lesson({ id: 'a-library', title: 'Quadratics — Lesson 1', classIds: [], releaseMs: null, dueMs: now + 10 * DAY, lateMs: now + 12 * DAY, instructionMs: null, folder: 'Algebra II' }), dueAt: null, lateDueAt: null },
  ];
  if (colleague) {
    assignments.push(
      lesson({ id: 'a-colleague', title: 'Colleague Lesson', classIds: [COLLEAGUE_CLASS.classId], releaseMs: now, dueMs: now + DAY, lateMs: now + 5 * DAY, instructionMs: now }),
      lesson({ id: 'a-shared', title: 'Shared Lesson', classIds: ['c-alg1-p1', COLLEAGUE_CLASS.classId], releaseMs: now, dueMs: now + DAY, lateMs: now + 5 * DAY, instructionMs: now }),
    );
  }
  // `&twoToday=1`: Algebra II Period 3 has a second lesson on the same day.
  if (params?.get?.('twoToday') === '1') assignments.push({ ...assignments.find((entry) => entry.id === 'a-today'), id: 'a-today-2', title: '3×3 Systems: Planes & Elimination' });
  // `&fullClass=1` (sessionReadsProbe.mjs): Algebra II Period 3 at its real size.
  const fullClass = params?.get?.('fullClass') === '1';
  if (fullClass) assignments.push(...fullClassLessons({ lesson, now, mp1 }));
  const gradeExportScale = params?.get?.('gradeExport') === 'scale';
  if (gradeExportScale) assignments.push(...gradeExportScaleLessons({ lesson, now, mp1, full: params?.get?.('load') === 'full' }));
  assignments.forEach(({ id, ...data }) => { fixture[`assignments/${id}`] = data; });

  // ---------------------------------------------------------------- students
  const kinds = ['strong', 'solid', 'struggling', 'strong', 'solid', 'partial', 'warmupOnly', null];
  const students = [];
  let serial = 1;
  const addStudents = (classRecord, count, trackersFor) => {
    for (let index = 0; index < count; index += 1) {
      const first = FIRST[(serial * 7) % FIRST.length];
      const last = LAST[(serial * 3) % LAST.length];
      const id = classRecord.classId === 'c-alg1-p5' && index === 0 ? 'wren.sample' : String(910000 + serial);
      serial += 1;
      students.push({
        id,
        firstName: first,
        lastName: last,
        displayName: `${first} ${last}`,
        classId: classRecord.classId,
        classPeriod: classRecord.period,
        assignedTeacherEmail: TEACHER_EMAIL,
        status: 'active',
        profile: {},
        gradesByAssignment: trackersFor(index),
        assignmentActivity: {},
      });
    }
  };
  const byId = Object.fromEntries(classes.map((entry) => [entry.classId, entry]));
  addStudents(byId['c-alg2-p3'], 8, (index) => ({
    'a-mp1': TRACKERS[['strong', 'solid', 'strong', 'struggling', 'solid', 'strong', 'solid', 'strong'][index]],
    'a-lastweek': TRACKERS[['strong', 'solid', 'struggling', 'strong', 'solid', 'strong', 'struggling', 'solid'][index]],
    ...(kinds[index] ? { 'a-yesterday': TRACKERS[kinds[index]] } : {}),
    ...(index < 3 ? { 'a-today': TRACKERS.warmupOnly } : {}),
  }));
  addStudents(byId['c-lab-p3'], 4, (index) => (index < 2 ? { 'a-today': TRACKERS.warmupOnly } : {}));
  addStudents(byId['c-alg1-p1'], 6, (index) => ({
    'a-lastweek': TRACKERS[['strong', 'solid', 'strong', 'struggling', 'solid', 'strong'][index]],
    'a-p1-ready': TRACKERS[['strong', 'solid', 'struggling', 'strong', 'partial', 'solid'][index]],
  }));
  addStudents(byId['c-alg1-p5'], 5, () => ({}));
  if (fullClass) addFullClassStudents({ students, classRecord: byId['c-alg2-p3'] });
  // `&district=wrong` (districtIdJourneys.mjs): the student whose account was
  // made under a mistyped district number. Pushed after every serial student,
  // and only on request, so no other journey's school changes.
  const districtCase = params?.get?.('district') === 'wrong' ? DISTRICT_ID_CORRECTION : null;
  if (districtCase) {
    students.push({
      id: districtCase.accountId,
      firstName: districtCase.firstName,
      lastName: districtCase.lastName,
      displayName: `${districtCase.firstName} ${districtCase.lastName}`,
      sisStudentId: districtCase.accountId,
      sisStudentIdVerifiedAt: Timestamp.fromMillis(now - 40 * DAY),
      sisStudentIdVerifiedBy: 'root.admin@harness.example',
      classId: districtCase.classId,
      classPeriod: byId[districtCase.classId].period,
      assignedTeacherEmail: TEACHER_EMAIL,
      status: 'active',
      profile: { inclusionStatus: true, accommodations: ['text-to-speech'], modifications: [], translationLanguage: null },
      gradesByAssignment: { 'a-lastweek': TRACKERS.strong, 'a-p1-ready': TRACKERS.solid },
      assignmentActivity: { 'a-lastweek': { totalTimeSeconds: 1500, onTimeSeconds: 1500, lateSeconds: 0 } },
      googleUserId: districtCase.googleUserId,
      googleName: `${districtCase.firstName} ${districtCase.lastName}`,
      googleEmail: districtCase.email,
      classroomCourseIds: [districtCase.courseId],
      linkedEmail: districtCase.email,
    });
    fixture[`studentCredentials/${districtCase.accountId}`] = { studentIdKey: districtCase.accountId, algorithm: 'scrypt', salt: 'harness-salt', hash: 'harness-pin-hash', version: 1, resetRequired: false };
    fixture[`studentAliases/${districtCase.accountId}`] = { key: districtCase.accountId, studentId: districtCase.accountId };
    fixture[`studentDirectory/${districtCase.email}`] = { email: districtCase.email, studentId: districtCase.accountId, uid: 'google-uid-marisol' };
    fixture[`classroomRosterLinks/${districtCase.courseId}__${districtCase.accountId}`] = {
      rosterLinkId: `${districtCase.courseId}__${districtCase.accountId}`, teacherUid: 'harness-teacher-uid', classId: districtCase.classId,
      courseId: districtCase.courseId, studentId: districtCase.accountId, googleUserId: districtCase.googleUserId,
      name: `${districtCase.firstName} ${districtCase.lastName}`, email: districtCase.email,
    };
  }

  // Identity edge cases (studentNameJourneys.mjs), pushed AFTER every serial
  // student so no existing id or p3[] index moves. All invented.
  IDENTITY_EDGE_STUDENTS.forEach(({ id, names }) => {
    students.push({
      id,
      ...names,
      classId: 'c-lab-p3',
      classPeriod: byId['c-lab-p3'].period,
      assignedTeacherEmail: TEACHER_EMAIL,
      status: 'active',
      profile: {},
      gradesByAssignment: {},
      assignmentActivity: {},
    });
  });
  if (gradeExportScale) addGradeExportScaleStudents({ students, classes, trackers: TRACKERS, teacherEmail: TEACHER_EMAIL, full: params?.get?.('load') === 'full' });
  // `?d7=1` (dolExtraTimeJourneys.mjs): the first Algebra II Period 3
  // student has the teacher's "extra time" box (decision D7: 1.5× on the DOL).
  if (params?.get?.('d7') === '1') {
    const extended = students.find((student) => student.id === DOL_EXTRA_TIME.extended);
    extended.profile = { inclusionStatus: false, accommodations: ['extra-time'], modifications: [], translationLanguage: null };
  }
  students.forEach(({ id, ...data }) => { fixture[`grades/${id}`] = data; });

  // ---------------------------------------------------------------- live presence
  const p3 = students.filter((student) => student.classId === 'c-alg2-p3');
  const presence = (student, extra) => {
    fixture[`presence/${student.id}`] = {
      assignmentId: 'a-today', assignmentTitle: 'Systems of Equations — Lesson 3: Elimination', activityRole: 'classwork',
      questionIndex: 1, questionCount: 6, sectionQuestionIndex: 0, sectionQuestionCount: 2, questionStates: 'c.....',
      currentAttempts: 0, answeredCount: 1, correctCount: 1, accuracy: 100, pageVisible: true,
      startedAt: now - 20 * 60_000, lastInteractionAt: now - 5_000, updatedAt: now, __simulated: true, ...extra,
    };
  };
  presence(p3[0], {});
  presence(p3[1], { questionIndex: 2, sectionQuestionIndex: 1, questionStates: 'cc....', answeredCount: 2, correctCount: 2 });
  presence(p3[2], { questionIndex: 1, currentAttempts: 3, questionStates: 'cx....', answeredCount: 2, correctCount: 1, accuracy: 50 });
  presence(p3[3], { assignmentId: 'a-yesterday', assignmentTitle: 'Systems of Equations — Lesson 2: Substitution', activityRole: 'practice', questionIndex: 3 });
  // `&fullClass=1`: most of the added students are at work on today's lesson too.
  if (fullClass) {
    students.filter((student) => FULL_CLASS.addedIds.includes(student.id)).slice(0, FULL_CLASS.working).forEach((student, index) => presence(student, {
      questionIndex: 1 + (index % 4), sectionQuestionIndex: index % 2, questionStates: ['c.....', 'cc....', 'cx....', 'ccc...'][index % 4],
      answeredCount: 1 + (index % 3), correctCount: 1 + (index % 2),
    }));
  }
  // The identity edge students are working in the Lab section, so each one is
  // a Live Class tile. Presence carries no name: the tile must take it from the roster.
  students.filter((student) => IDENTITY_EDGE_IDS.includes(student.id)).forEach((student) => presence(student, {
    questionIndex: 0, sectionQuestionIndex: 0, questionStates: '......', answeredCount: 0, correctCount: 0, accuracy: null,
  }));

  // ---------------------------------------------------------------- export history
  // Build the snapshots the REAL projection would have written, so the history
  // is exactly what production stores.
  const projected = projectGradeTransferUnits({
    classes,
    assignments,
    students,
    teacherEmail: TEACHER_EMAIL,
    snapshots: [],
  }).units;
  const snapshotFor = (unit, createdMs, confirmedMs = null) => {
    (unit.sectionUnits?.length ? unit.sectionUnits : [unit]).filter((part) => part.rows.length).forEach((part) => {
      const snapshot = createExportSnapshot({ unit: part, transferId: transferSnapshotId(part), teacherUid: 'harness-teacher-uid', teacherEmail: TEACHER_EMAIL, packageId: `package_seed_${createdMs}` });
      fixture[`gradeTransferSnapshots/${snapshot.transferId}`] = {
        ...snapshot,
        sectionKey: snapshot.sectionKey || null,
        createdAt: Timestamp.fromMillis(createdMs),
        ...(confirmedMs ? { uploadConfirmedAt: Timestamp.fromMillis(confirmedMs), uploadConfirmedByEmail: TEACHER_EMAIL } : {}),
      };
    });
  };
  const unitOf = (classId, assignmentId) => projected.find((unit) => unit.classId === classId && unit.assignmentId === assignmentId);
  snapshotFor(unitOf('c-alg2-p3', 'a-lastweek'), now - 2 * DAY); // "Monday" — exported, never marked uploaded
  snapshotFor(unitOf('c-alg2-p3', 'a-mp1'), now - 27 * DAY, now - 27 * DAY + 3600_000); // exported and uploaded
  // `&district=wrong`: Period 1's copy of last week's lesson went to TEAMS —
  // exported and confirmed uploaded — under the mistyped 111111.
  if (districtCase) snapshotFor(unitOf(districtCase.classId, 'a-lastweek'), now - 3 * DAY, now - 3 * DAY + 3600_000);

  // "Tuesday": one student finished a missed Classwork question after the export.
  const changed = fixture[`grades/${p3[2].id}`];
  changed.gradesByAssignment['a-lastweek'] = { ...changed.gradesByAssignment['a-lastweek'], 2: correct };

  // `&everyPartAtOnce=1`: the supported student (910002) also has See every
  // part at once in both revisions, so a multi-part answer shows all of its
  // boxes, as it did before part by part (MultiAnswerGrader). For the journeys
  // about two boxes on screen at once (restoredDraftFocusRaceJourneys.mjs).
  addSupportEvidence({ fixture, now, Timestamp, supported: p3[1], legacy: p3[4], everyPartAtOnce: params?.get?.('everyPartAtOnce') === '1' });
  addCaseReviewEvidence({ fixture, now, Timestamp, student: p3[1] });
  // Opt-in (`&conduct=1`, the case review journeys): the same student's
  // Discipline Tracker records and a family contact.
  if (params?.get?.('conduct') === '1') addCaseReviewConduct({ fixture, now, student: p3[1] });
  // Opt-in (`&reduced=1`) so every other journey sees the school unchanged.
  if (params?.get?.('reduced') === '1') addReducedWorkloadScenario({ fixture, now, Timestamp, classRecord: byId['c-alg1-p5'] });
  if (params?.get?.('eb') === '1') addLanguageSupportScenario({ fixture, now, Timestamp, classRecord: byId['c-alg1-p5'] });
  // Opt-in (`&recovery=p0`): Recoveries MathMaster could not fully grade
  // (recoveryHoldJourneys.mjs), built by the real shared server code.
  if (params?.get?.('recovery') === 'p0') addRecoveryHoldScenario({ fixture, now, teacherEmail: TEACHER_EMAIL });
  // Opt-in (`&recovery=targeted`): Practice targeted at a stored misconception.
  if (params?.get?.('recovery') === 'targeted') addTargetedRecoveryScenario({ fixture, now, teacherEmail: TEACHER_EMAIL });
  // Opt-in (`&recovery=doors`): a closed Warm-Up and exit ticket whose tabs lead
  // to their second try, locked, unlocked and started (sectionDoorJourneys.mjs).
  if (params?.get?.('recovery') === 'doors') addSectionDoorScenario({ fixture, now, teacherEmail: TEACHER_EMAIL });
  // Opt-in (`&innerScreens=1`): a Test Cycle in Corrections and two practice
  // tests for Algebra I Period 1 (innerScreenBackJourneys.mjs, NV14).
  if (params?.get?.('innerScreens') === '1') addInnerScreensScenario({ fixture, now });
  // Opt-in (`&prereq=1`): a lesson and a quiz that open early once their
  // prerequisite is met (prerequisiteEarlyJourneys.mjs).
  if (params?.get?.('prereq') === '1') addPrerequisiteEarlyScenario({ fixture, now, lesson, sectionsFor });
  const controls = params?.get?.('controls');
  if (controls === 'mirror' || controls === 'retired') addPrivateControlsScenario({ fixture, now, mode: controls, classRecord: byId['c-alg2-p3'] });
  // Opt-in (`&teamsGrades=…`): the lessons behind a student's TEAMS grades,
  // two of them open again in the marking period's reopen window
  // (teamsGradesFixture.js; the grades are fakeMyTeamsGradesService.js's).
  if (params?.get?.('teamsGrades')) addTeamsGradesScenario({ fixture, now, lesson, mode: params.get('teamsGrades') });
  // Opt-in (`&practice=published`): Algebra II's Path practice is published for every skill, so My Math Path's week
  // offers its Start buttons. Without it none is: the week's cards say the practice is being prepared.
  if (params?.get?.('practice') === 'published') {
    fixture['pathCoverage/algebra2'] = { courseId: 'algebra2', skills: Object.fromEntries(Object.keys(CURATED_STUDENT_LABELS).map((code) => [code, { studentReady: true }])) };
  }
  // Opt-in (`&toReview=1`, teacherViewMeasure.mjs): open integrity reviews in three classes, for the new
  // teacher view's Grading → To review. Invented students; nothing else in the school changes.
  if (params?.get?.('toReview') === '1') {
    const marked = [['c-alg2-p3', 'a-yesterday', 2], ['c-alg1-p1', null, 3], ['c-alg1-p5', null, 5]];
    marked.forEach(([classId, assignmentId, daysAgo], index) => {
      const student = students.filter((entry) => entry.classId === classId)[index + 1];
      const assignment = assignments.find((entry) => (assignmentId ? entry.id === assignmentId : (entry.assignedClassIds || []).includes(classId)));
      if (!student || !assignment) return;
      const createdAt = new Date(now - daysAgo * DAY).toISOString();
      fixture[`studentSupportEvents/to-review-${index}`] = {
        kind: 'integrityReview', stage: 'observed', studentId: student.id, studentName: null, classId, classPeriod: byId[classId]?.period || null,
        assignmentId: assignment.id, assignmentTitle: assignment.title, summary: 'Teacher opened an integrity review.', source: 'supportDashboard',
        teacherEmail: TEACHER_EMAIL, authorizedTeacherEmails: [TEACHER_EMAIL], createdAt,
      };
    });
    // And family follow-ups owed (Families → Contact): two due soon, one overdue.
    [['c-alg2-p3', 4, -2], ['c-alg1-p1', 6, 1], ['c-alg1-p5', 7, 3]].forEach(([classId, studentIndex, dueInDays], index) => {
      const student = students.filter((entry) => entry.classId === classId)[studentIndex];
      if (!student) return;
      fixture[`studentSupportEvents/family-follow-up-${index}`] = {
        kind: 'parentFollowUp', stage: 'teacherConfirmed', studentId: student.id, studentName: null, classId, classPeriod: byId[classId]?.period || null,
        summary: 'Parent follow-up is due.', source: 'supportDashboard', dueAt: new Date(now + dueInDays * DAY).toISOString(),
        teacherEmail: TEACHER_EMAIL, authorizedTeacherEmails: [TEACHER_EMAIL], createdAt: new Date(now - (6 - index) * DAY).toISOString(),
      };
    });
  }
  // Opt-in (`&parity=1`, newTeacherViewParityJourneys.mjs): what the classic view shows that the new view had
  // lost. A quiet session beside three working ones on the same lesson (the Productivity Review's own rule), a
  // student whose period two classes share and who has no class of their own, and a family follow-up already done.
  if (params?.get?.('parity') === '1') {
    const sharers = students.filter((entry) => entry.classId === 'c-alg2-p3').slice(0, 4);
    const endedAt = now - DAY;
    sharers.forEach((student, index) => {
      fixture[`studentSessionSummaries/parity-${index}`] = {
        studentId: student.id, classId: 'c-alg2-p3', assignmentId: 'a-yesterday', assignmentTitle: 'Systems of Equations — Lesson 2: Substitution',
        activityRole: 'classwork', sessionKey: `parity-session-${index}`, startedAt: endedAt - 40 * 60_000, endedAt,
        activeSeconds: index === 0 ? 240 : 1800, answered: index === 0 ? 1 : 9, focusLossCount: index === 0 ? 4 : 0,
        authorizedTeacherEmails: [TEACHER_EMAIL], createdAt: new Date(endedAt).toISOString(),
      };
    });
    // Attendance: one student out the last two class days and here today, and marks from TEAMS and from the live room.
    const mark = (student, daysAgo, value, extra = {}) => {
      const dateKeyThen = dateKey(now - daysAgo * DAY);
      const at = new Date(now - daysAgo * DAY - 60 * 60_000);
      fixture[`studentSupportEvents/parity-attendance-${student.id}-${daysAgo}`] = {
        kind: 'attendanceHistory', stage: 'teacherConfirmed', studentId: student.id, studentName: null, classId: 'c-alg2-p3', classPeriod: 'Period 3', dateKey: dateKeyThen,
        source: 'attendanceHistory', summary: 'Attendance.', evidence: { dateKey: dateKeyThen, mark: value, markedAt: at.getTime() },
        teacherEmail: TEACHER_EMAIL, authorizedTeacherEmails: [TEACHER_EMAIL], createdAt: at.toISOString(), ...extra,
      };
    };
    mark(sharers[2], 1, 'absent', { source: 'teams' });
    mark(sharers[2], 0, 'present', { source: 'teams' });
    mark(sharers[0], 0, 'late', { source: 'teams' });
    mark(sharers[3], 0, 'absent', { source: 'teams' });
    fixture['grades/910990'] = {
      firstName: 'Quill', lastName: 'Unplaced', displayName: 'Quill Unplaced', classId: null, classPeriod: 'Period 3',
      assignedTeacherEmail: TEACHER_EMAIL, status: 'active', profile: {}, gradesByAssignment: {}, assignmentActivity: {},
    };
    const done = { classId: 'c-alg2-p3', classPeriod: 'Period 3', studentId: sharers[1].id, studentName: null, source: 'supportDashboard', teacherEmail: TEACHER_EMAIL, authorizedTeacherEmails: [TEACHER_EMAIL] };
    fixture['studentSupportEvents/parity-follow-up'] = { ...done, kind: 'parentFollowUp', stage: 'teacherConfirmed', summary: 'Parent follow-up is due.', dueAt: new Date(now - 2 * DAY).toISOString(), createdAt: new Date(now - 6 * DAY).toISOString() };
    fixture['studentSupportEvents/parity-follow-up-done'] = { ...done, kind: 'resolved', stage: 'resolved', resolvesEventId: 'parity-follow-up', summary: 'Called home.', createdAt: new Date(now - DAY).toISOString() };
  }
  // `&newcomer=none`: a teacher's first sign-in, before any class exists. `&newcomer=bells`: the classes exist, their bell times do not.
  const newcomer = params?.get?.('newcomer');
  if (newcomer === 'none') Object.keys(fixture).filter((key) => !key.startsWith('settings/')).forEach((key) => delete fixture[key]);
  if (newcomer) fixture['settings/classSchedule'] = { version: 2, periods: {}, daySchedules: {}, weeklyDayTypes: {}, dayTypeOverrides: {}, modifiedSchedules: {} };
  if (colleague === 'all') {
    Object.entries(fixture).forEach(([key, record]) => {
      if (/^classes\/[^/]+$/.test(key)) fixture[key] = { ...record, teacherOfRecord: COLLEAGUE_CLASS.teacherOfRecord };
      if (/^grades\/[^/]+$/.test(key)) fixture[key] = { ...record, assignedTeacherEmail: COLLEAGUE_CLASS.teacherOfRecord };
    });
  }
  return stampFixtureDistrict(fixture, params);
};

/*
 * THE FAKE SCHOOL IS STAMPED, as the backfill stamps a real one
 * (scripts/lib/districtBackfill.mjs): every top-level record carries the
 * current district, except the collections that are no district's records
 * (COLLECTIONS_NOT_STAMPED: the platform's own, the singletons, the district's
 * own record). A record under a roster row never carries one. A record that
 * already names a district keeps it.
 *
 * With QUERIES_ASK_BY_DISTRICT on (from R4) the role-wide lists ask by the
 * caller's district, so an unstamped record is not listed at all.
 * `&unstamped=<path>,<path>` leaves those records without the district on
 * purpose (districtListsJourneys.mjs): exactly what a real student would
 * see of a record the backfill missed.
 */
export const stampFixtureDistrict = (fixture, params = null) => {
  const leftOut = new Set(String(params?.get?.('unstamped') || '').split(',').map((path) => path.trim()).filter(Boolean));
  Object.entries(fixture).forEach(([path, data]) => {
    const segments = path.split('/');
    if (segments.length !== 2 || Object.hasOwn(COLLECTIONS_NOT_STAMPED, segments[0]) || leftOut.has(path)) return;
    if (!data || typeof data !== 'object' || data[DISTRICT_FIELD] !== undefined) return;
    data[DISTRICT_FIELD] = CURRENT_DISTRICT_ID;
  });
  return fixture;
};

/*
 * A FULL CLASS (sessionReadsProbe.mjs) — opt-in, `&fullClass=1`, synthetic.
 *
 * The school above is small on purpose: every journey reads it. What a
 * session costs in Firestore reads grows with the class, so the probe that
 * measures it asks for Algebra II Period 3 at the size a teacher really has:
 *
 *   30 students  the 8 above and 22 more (910101–910122), every one with
 *                graded work on every lesson below; 18 of the 22 at work on
 *                today's lesson (live presence)
 *   20 lessons   the 4 above and 16 earlier ones (a-p3-unit-01 … 16), one
 *                every three days back to about two months ago, all closed
 *                (those over 30 days old in the 1st marking period)
 *
 *   910101       the probe's student: today's Warm-Up done; yesterday's
 *                lesson part-done, its Classwork and Practice still open
 *
 * Nothing else in the school changes, and without the parameter nothing does.
 */
export const FULL_CLASS = Object.freeze({
  student: '910101',
  addedIds: Object.freeze(Array.from({ length: 22 }, (_, index) => String(910101 + index))),
  lessonIds: Object.freeze(Array.from({ length: 16 }, (_, index) => `a-p3-unit-${pad(index + 1)}`)),
  working: 18,
});
// Most recent first: unit 01 was released 13 days ago, unit 16 58 days ago.
const FULL_CLASS_TITLES = [
  'Systems of Equations — Lesson 1: Graphing', 'Absolute Value — Lesson 3: Inequalities', 'Absolute Value — Lesson 2: Equations',
  'Absolute Value — Lesson 1: Graphs', 'Functions — Lesson 4: Piecewise', 'Functions — Lesson 3: Transformations',
  'Functions — Lesson 2: Notation', 'Functions — Lesson 1: Domain and Range', 'Linear Inequalities — Lesson 4: Two Variables',
  'Linear Inequalities — Lesson 3: Absolute Value', 'Linear Inequalities — Lesson 2: Compound', 'Linear Inequalities — Lesson 1: One Variable',
  'Linear Functions — Lesson 4: Parallel and Perpendicular Lines', 'Linear Functions — Lesson 3: Point-Slope Form',
  'Linear Functions — Lesson 2: Slope-Intercept Form', 'Linear Functions — Lesson 1: Slope',
];
const FULL_CLASS_KINDS = ['strong', 'solid', 'strong', 'struggling', 'solid', 'strong', 'partial', 'solid', 'strong'];
const fullClassLessons = ({ lesson, now, mp1 }) => FULL_CLASS.lessonIds.map((id, index) => {
  const releaseMs = now - (10 + 3 * (index + 1)) * DAY;
  return lesson({
    id, title: FULL_CLASS_TITLES[index], classIds: ['c-alg2-p3'], releaseMs, dueMs: releaseMs + 2 * DAY, lateMs: releaseMs + 5 * DAY,
    instructionMs: releaseMs, folder: 'Algebra II', ...(now - releaseMs > 30 * DAY ? { period: mp1 } : {}),
  });
});
const addFullClassStudents = ({ students, classRecord }) => {
  const earlier = (offset) => Object.fromEntries(FULL_CLASS.lessonIds.map((id, index) => [id, TRACKERS[FULL_CLASS_KINDS[(offset + index) % FULL_CLASS_KINDS.length]]]));
  // The class's first 8 students keep everything they have, and gain the earlier lessons.
  students.filter((student) => student.classId === classRecord.classId).forEach((student, index) => {
    student.gradesByAssignment = { ...earlier(index), ...student.gradesByAssignment };
  });
  FULL_CLASS.addedIds.forEach((id, index) => {
    const first = FIRST[(index * 11 + 4) % FIRST.length];
    const last = LAST[(index * 13 + 7) % LAST.length];
    students.push({
      id,
      firstName: first,
      lastName: last,
      displayName: `${first} ${last}`,
      classId: classRecord.classId,
      classPeriod: classRecord.period,
      assignedTeacherEmail: TEACHER_EMAIL,
      status: 'active',
      profile: {},
      gradesByAssignment: {
        ...earlier(index + 8),
        'a-mp1': TRACKERS[FULL_CLASS_KINDS[index % FULL_CLASS_KINDS.length]],
        'a-lastweek': TRACKERS[FULL_CLASS_KINDS[(index + 3) % FULL_CLASS_KINDS.length]],
        // The probe's student (the first) left yesterday's lesson part-done.
        'a-yesterday': TRACKERS[index === 0 ? 'partial' : FULL_CLASS_KINDS[(index + 5) % FULL_CLASS_KINDS.length]],
        ...(index < 8 ? { 'a-today': TRACKERS.warmupOnly } : {}),
      },
      assignmentActivity: {},
    });
  });
};

/*
 * A PREREQUISITE MET EARLY (prerequisiteEarlyJourneys.mjs) — synthetic.
 *
 * `?prereq=1`: Algebra II Period 3 has Lesson 4 scheduled three days
 * out, and a quiz the same day, both with yesterday's Lesson 2 as their
 * prerequisite. The prerequisite is met when Lesson 2's Classwork grade is 100
 * (prerequisiteAccess):
 *
 *   910004  met (Classwork 100): Lesson 4's Classwork and Practice open now
 *   910005  not met (Classwork 50): everything still opens later
 *
 * The grades are the `classworkGradesByAssignment` map the finalizer and
 * ingestion write on the student's own grade document.
 */
export const PREREQUISITE_EARLY = Object.freeze({
  met: '910004',
  unmet: '910005',
  prerequisiteId: 'a-yesterday',
  lessonId: 'a-prereq-lesson',
  lessonTitle: 'Systems of Equations — Lesson 4: Applications',
  quizId: 'a-prereq-quiz',
  quizTitle: 'Systems of Equations — Quiz 1',
});
const addPrerequisiteEarlyScenario = ({ fixture, now, lesson, sectionsFor }) => {
  const releaseMs = now + 3 * DAY;
  const scheduled = lesson({
    id: PREREQUISITE_EARLY.lessonId, title: PREREQUISITE_EARLY.lessonTitle, classIds: ['c-alg2-p3'],
    releaseMs, dueMs: releaseMs + DAY, lateMs: releaseMs + 5 * DAY, instructionMs: releaseMs, folder: 'Algebra II',
  });
  const { id: lessonId, ...lessonData } = scheduled;
  fixture[`assignments/${lessonId}`] = { ...lessonData, sections: sectionsFor(lessonId), prerequisiteAssignmentId: PREREQUISITE_EARLY.prerequisiteId };
  const { id: quizId, ...quizBase } = lesson({
    id: PREREQUISITE_EARLY.quizId, title: PREREQUISITE_EARLY.quizTitle, classIds: ['c-alg2-p3'],
    releaseMs, dueMs: releaseMs + DAY, lateMs: releaseMs + 2 * DAY, instructionMs: null, folder: 'Algebra II',
  });
  fixture[`assignments/${quizId}`] = {
    ...quizBase,
    assignmentType: 'quiz',
    prerequisiteAssignmentId: PREREQUISITE_EARLY.prerequisiteId,
    warmup: { enabled: false },
    dol: { enabled: false },
    sections: [{ id: `${quizId}-quiz`, role: 'quiz', title: 'Quiz', questions: [
      { questionId: `${quizId}-q1`, activityRole: 'quiz', type: 'literal', prompt: 'Solve 3y = 15 for y.', solveFor: 'y', acceptedAnswers: ['5'], standards: ONE_VARIABLE },
      { questionId: `${quizId}-q2`, activityRole: 'quiz', type: 'literal', prompt: 'Solve 4y = 8 for y.', solveFor: 'y', acceptedAnswers: ['2'], standards: ONE_VARIABLE },
    ] }],
  };
  const grade = (studentId, score) => {
    const current = fixture[`grades/${studentId}`];
    fixture[`grades/${studentId}`] = {
      ...current,
      classworkGradesByAssignment: { ...current?.classworkGradesByAssignment, [PREREQUISITE_EARLY.prerequisiteId]: { score, completionPercent: score } },
    };
  };
  grade(PREREQUISITE_EARLY.met, 100);
  grade(PREREQUISITE_EARLY.unmet, 50);
};

/*
 * STUDENTS' PRIVATE ASSIGNMENT CONTROLS (privateControlsJourneys.mjs) — synthetic.
 *
 * `?controls=mirror`: the private records exist and the shared lessons still
 * mirror every student's controls, as during Stages 1-3 (a previous-release
 * screen reads them there). `?controls=retired`: Stage 4 — retired and
 * stripped; the private records alone carry the controls.
 *
 *   910001  an attendance extension on last week's lesson, which is closed
 *           for the class: open again for them alone, to nine days out (the
 *           dashboard says "Your last day to turn in"); and a reopen of
 *           today's lesson
 *   910003  two extra DOL attempts of their own on today's lesson (and the
 *           recovery-log entry naming them, mirror only)
 *   910006  excused from today's lesson
 *   910004  nothing: the next student on the shared Chromebook
 *
 * The private records are built with the server's own record builder, and
 * each has its staff-only history entry.
 */
/** `?d7=1`: who has extra time on the DOL, and a classmate who does not (both Algebra II Period 3). */
export const DOL_EXTRA_TIME = Object.freeze({ extended: '910001', classmate: '910002' });

export const PRIVATE_CONTROLS = Object.freeze({ extended: '910001', granted: '910003', excused: '910006', plain: '910004' });
const addPrivateControlsScenario = ({ fixture, now, mode, classRecord }) => {
  const at = new Date(now - DAY).toISOString();
  const extendedTo = endOfDay(now + 9 * DAY);
  const extension = { dateKey: dateKey(now + 9 * DAY), grantedAt: now - DAY };
  const grant = { extraAttempts: 2, changedAt: at, changedBy: 'harness-teacher-uid', reason: 'teacher-dol-recovery' };
  const controls = [
    [PRIVATE_CONTROLS.extended, 'a-lastweek', { lateDueAt: extendedTo, extension }],
    [PRIVATE_CONTROLS.extended, 'a-today', { reopened: true }],
    [PRIVATE_CONTROLS.granted, 'a-today', { dolExtraAttempts: 2, dolAttemptGrant: grant }],
    [PRIVATE_CONTROLS.excused, 'a-today', { excused: true }],
  ];
  controls.forEach(([studentId, assignmentId, override]) => {
    const authorization = overrideAuthorizationContext({
      studentId,
      classRecord: { classId: classRecord.classId, teacherOfRecord: TEACHER_EMAIL },
      student: { classId: classRecord.classId, assignedTeacherEmail: TEACHER_EMAIL },
    });
    fixture[`${STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION}/${studentAssignmentOverrideId(studentId, assignmentId)}`] = buildStudentOverrideRecord({
      studentId, assignmentId, override, authorization, revision: 1, source: 'harness', updatedBy: 'teacher',
    });
    fixture[`grades/${studentId}/assignmentOverrideEvents/${overrideEventId(assignmentId, 1)}`] = {
      ...buildOverrideEvent({
        kind: override.dolExtraAttempts ? 'dolAttempts' : override.extension ? 'attendanceExtension' : override.excused ? 'excused' : 'reopened',
        studentId, assignmentId, authorization, before: null, after: override, revision: 1,
        actorEmail: TEACHER_EMAIL, actorUid: 'harness-teacher-uid', actorRole: 'teacher', source: 'callable',
      }),
      at,
    };
  });
  /*
   * The extension only means something if there is work left: a student who
   * finished every question of last week's lesson has a Finished lesson
   * (product decision 4 — finished at any accuracy), and Home files it with
   * finished work, however long their window runs. So 910001 left the last
   * Practice question of that lesson unanswered — the work their extension
   * is for.
   */
  const extendedGrades = fixture[`grades/${PRIVATE_CONTROLS.extended}`];
  const lastWeekRecord = extendedGrades?.gradesByAssignment?.['a-lastweek'];
  // Its last Practice question: Practice stays open through the late window
  // (a closed Warm-Up/DOL would just be closed, and closed is finished too).
  const lastWeekQuestions = (fixture['assignments/a-lastweek']?.sections || []).flatMap((section) => section.questions || []);
  const lastPractice = lastWeekQuestions.map((question, index) => (question.activityRole === 'practice' ? index : -1)).filter((index) => index >= 0).at(-1);
  if (lastWeekRecord && lastPractice !== undefined) {
    const { [lastPractice]: _unanswered, ...answered } = lastWeekRecord;
    fixture[`grades/${PRIVATE_CONTROLS.extended}`] = {
      ...extendedGrades,
      gradesByAssignment: { ...extendedGrades.gradesByAssignment, 'a-lastweek': answered },
    };
  }
  // Why 910001 has more time: the staff-only grant the callable writes beside it.
  fixture[`grades/${PRIVATE_CONTROLS.extended}/attendanceExtensionGrants/g1`] = buildExtensionGrantRecord({
    studentId: PRIVATE_CONTROLS.extended, classId: classRecord.classId, assignmentId: 'a-lastweek',
    details: { dateKey: extension.dateKey, meetingsGranted: 2, meetingsRequested: 2, resolved: true, sourceAbsenceDates: [dateKey(now - 8 * DAY), dateKey(now - 6 * DAY)] },
    lateDueAt: extendedTo, previousCutoffMs: now - 2 * DAY, grantedByEmail: TEACHER_EMAIL, teacherOfRecordEmail: TEACHER_EMAIL, grantedAtMs: extension.grantedAt,
  });
  fixture[`platformFlags/${OVERRIDE_STORAGE_FLAG}`] = { sharedRetired: mode === 'retired' };
  fixture[`${PLATFORM_MIGRATIONS_COLLECTION}/${OVERRIDE_MIGRATION_ID}`] = {};
  if (mode === 'retired') return;
  // The mirror: each student's controls on the shared lessons, in the forms
  // previous releases wrote them.
  const today = fixture['assignments/a-today'];
  fixture['assignments/a-today'] = {
    ...today,
    studentOverrides: { [PRIVATE_CONTROLS.excused]: { excused: true } },
    excusedStudentIds: [PRIVATE_CONTROLS.excused],
    reopenedStudentIds: [PRIVATE_CONTROLS.extended],
    dol: {
      ...today.dol,
      attemptGrantsByStudentId: { [PRIVATE_CONTROLS.granted]: grant },
      recoveryAudit: [{
        id: `grantAttempts:students:${PRIVATE_CONTROLS.granted}:${at}`, action: 'grantAttempts', section: 'dol',
        scope: { type: 'students', studentIds: [PRIVATE_CONTROLS.granted], classId: classRecord.classId },
        previous: { extraAttemptsByStudent: { [PRIVATE_CONTROLS.granted]: 0 } }, next: { extraAttemptsByStudent: { [PRIVATE_CONTROLS.granted]: 2 } },
        teacherId: 'harness-teacher-uid', reason: 'teacher-dol-recovery', at,
      }],
    },
  };
  fixture['assignments/a-lastweek'] = {
    ...fixture['assignments/a-lastweek'],
    studentOverrides: { [PRIVATE_CONTROLS.extended]: { lateDueAt: extendedTo, extension } },
  };
};

/*
 * LANGUAGE SUPPORTS — synthetic (supportEvidenceJourneys.mjs S3/T8).
 *
 * `910960` ("Example, Sam") has one versioned revision: language Spanish
 * (translation follows from it), Vocabulary, Break it down, Help me say it,
 * Read aloud — and 25% fewer items, so both supports run together. `a-eb` is
 * four Classwork items on one TEKS whose directions the built-in Spanish pack
 * translates fully, so the student is assigned three.
 */
export const LANGUAGE_STUDENT_ID = '910960';
export const LANGUAGE_ASSIGNMENT_ID = 'a-eb';
const addLanguageSupportScenario = ({ fixture, now, Timestamp, classRecord }) => {
  fixture[`assignments/${LANGUAGE_ASSIGNMENT_ID}`] = {
    title: 'One-Variable Equations — Explain Your Thinking',
    schemaVersion: 5,
    assignmentType: 'practice',
    contentVersion: 1,
    assignedClassIds: [classRecord.classId],
    assignedClassPeriods: [classRecord.period],
    releaseAt: startOfDay(now),
    dueAt: endOfDay(now + 2 * DAY),
    lateDueAt: endOfDay(now + 6 * DAY),
    gradingPeriod: { id: 'mp2', label: '2nd Marking Period', order: 2 },
    createdAt: new Date(now - DAY).toISOString(),
    sections: [{
      id: 'eb-cw', role: 'classwork', title: 'Classwork',
      questions: [2, 3, 4, 5].map((coefficient, index) => ({
        questionId: `eb-c${index + 1}`,
        activityRole: 'classwork',
        type: 'literal',
        prompt: `Solve ${coefficient}x = ${2 * coefficient} for x. Explain how you know.`,
        solveFor: 'x',
        acceptedAnswers: ['2'],
        standards: ONE_VARIABLE,
      })),
    }],
  };
  const revision = normalizeSupportRevisionInput({
    effectiveStart: dateKey(now - 20 * DAY),
    sourceLabel: 'Language support plan (synthetic)',
    translationLanguage: 'es',
    accommodations: [
      { id: 'glossary-lookup' }, { id: 'chunked-directions' }, { id: 'sentence-frames' }, { id: 'text-to-speech' },
      { id: 'reduced-item-count-same-rigor', params: { itemReduction: { mode: 'percent', value: 25 } } },
    ],
  }).revision;
  const document = {
    ...buildRevisionDocument({ revision, studentId: LANGUAGE_STUDENT_ID, classId: classRecord.classId, revisionNumber: 1, createdByEmail: TEACHER_EMAIL }),
    createdAt: Timestamp.fromMillis(now - 20 * DAY),
  };
  fixture[`grades/${LANGUAGE_STUDENT_ID}/supportProfileRevisions/rev-eb-1`] = document;
  fixture[`grades/${LANGUAGE_STUDENT_ID}`] = {
    firstName: 'Sam',
    lastName: 'Example',
    displayName: 'Sam Example',
    classId: classRecord.classId,
    classPeriod: classRecord.period,
    assignedTeacherEmail: TEACHER_EMAIL,
    status: 'active',
    profile: buildSupportProjection({
      revisions: [{ ...document, id: 'rev-eb-1', revisionId: 'rev-eb-1', createdAtMs: now - 20 * DAY }],
      todayKey: dateKey(now),
      updatedAt: new Date(now - 20 * DAY).toISOString(),
    }),
    gradesByAssignment: {},
    assignmentActivity: {},
  };
};

/*
 * REDUCED NUMBER OF ITEMS — synthetic (supportEvidenceJourneys.mjs S2/T7).
 *
 * `910950` ("Sample, Rory") has a versioned profile with the reduced item
 * count set to 25%, and `a-reduced` is a 12-item practice set on one TEKS, so
 * the student is assigned 9 and three are omitted. A classmate keeps all 12.
 */
export const REDUCED_STUDENT_ID = '910950';
export const REDUCED_ASSIGNMENT_ID = 'a-reduced';
const addReducedWorkloadScenario = ({ fixture, now, Timestamp, classRecord }) => {
  fixture[`assignments/${REDUCED_ASSIGNMENT_ID}`] = {
    title: 'Two-Step Equations — Practice Set',
    schemaVersion: 5,
    assignmentType: 'practice',
    contentVersion: 1,
    assignedClassIds: [classRecord.classId],
    assignedClassPeriods: [classRecord.period],
    releaseAt: startOfDay(now),
    dueAt: endOfDay(now + 2 * DAY),
    lateDueAt: endOfDay(now + 6 * DAY),
    gradingPeriod: { id: 'mp2', label: '2nd Marking Period', order: 2 },
    createdAt: new Date(now - DAY).toISOString(),
    sections: [{
      id: 'reduced-pr', role: 'practice', title: 'Practice',
      questions: Array.from({ length: 12 }, (_, index) => ({
        questionId: `reduced-p${index + 1}`,
        activityRole: 'practice',
        type: 'literal',
        prompt: `Item ${index + 1}: solve ${index + 2}x = ${2 * (index + 2)} for x.`,
        solveFor: 'x',
        acceptedAnswers: ['2'],
        standards: ONE_VARIABLE,
      })),
    }],
  };
  const revision = normalizeSupportRevisionInput({
    effectiveStart: dateKey(now - 20 * DAY),
    sourceLabel: 'IEP annual review (synthetic)',
    accommodations: [{ id: 'reduced-item-count-same-rigor', params: { itemReduction: { mode: 'percent', value: 25 } } }],
  }).revision;
  const document = {
    ...buildRevisionDocument({ revision, studentId: REDUCED_STUDENT_ID, classId: classRecord.classId, revisionNumber: 1, createdByEmail: TEACHER_EMAIL }),
    createdAt: Timestamp.fromMillis(now - 20 * DAY),
  };
  fixture[`grades/${REDUCED_STUDENT_ID}/supportProfileRevisions/rev-reduced-1`] = document;
  fixture[`grades/${REDUCED_STUDENT_ID}`] = {
    firstName: 'Rory',
    lastName: 'Sample',
    displayName: 'Rory Sample',
    classId: classRecord.classId,
    classPeriod: classRecord.period,
    assignedTeacherEmail: TEACHER_EMAIL,
    status: 'active',
    profile: buildSupportProjection({
      revisions: [{ ...document, id: 'rev-reduced-1', revisionId: 'rev-reduced-1', createdAtMs: now - 20 * DAY }],
      todayKey: dateKey(now),
      updatedAt: new Date(now - 20 * DAY).toISOString(),
    }),
    gradesByAssignment: {},
    assignmentActivity: {},
  };
};

/*
 * IEP / STUDENT SUPPORT EVIDENCE — synthetic.
 *
 * `supported` has a versioned profile (two dated revisions; extra time up to
 * the next school day, read aloud, calculator, a teacher check for
 * understanding, one modification, 100 min/week of inclusion support) and a
 * little of every kind of evidence: tools made available and used, a teacher
 * record, a mis-click withdrawn by a correction, server-timed active minutes,
 * and service minutes. `legacy` has a pre-versioning flat profile and graded
 * work with no timing — the "0 min" case the old report showed.
 */
const addSupportEvidence = ({ fixture, now, Timestamp, supported, legacy, everyPartAtOnce = false }) => {
  const at = (ms) => Timestamp.fromMillis(ms);
  const base = `grades/${supported.id}`;
  const revisionInput = (effectiveStart, withExtraTime) => normalizeSupportRevisionInput({
    effectiveStart,
    sourceLabel: withExtraTime ? 'IEP amendment (synthetic)' : 'IEP annual review (synthetic)',
    sourceNote: 'Synthetic harness record.',
    inclusionStatus: false,
    accommodations: [
      { id: 'text-to-speech' },
      { id: 'calculator' },
      { id: 'check-for-understanding' },
      ...(withExtraTime ? [{ id: 'extra-time', params: { dueDateExtension: { mode: 'school-days', value: 1 } } }] : []),
      ...(everyPartAtOnce ? [{ id: 'every-part-at-once' }] : []),
    ],
    modifications: [{ id: 'reduce-complexity' }],
    serviceExpectations: [{ serviceType: 'inclusion-support', minutesPerWeek: 100 }],
  }).revision;
  const r1Recorded = now - 60 * DAY;
  const r2Recorded = now - 12 * DAY;
  const r1 = { ...buildRevisionDocument({ revision: revisionInput(dateKey(now - 60 * DAY), false), studentId: supported.id, classId: supported.classId, revisionNumber: 1, createdByEmail: TEACHER_EMAIL }), createdAt: at(r1Recorded) };
  const r2 = { ...buildRevisionDocument({ revision: revisionInput(dateKey(now - 12 * DAY), true), studentId: supported.id, classId: supported.classId, revisionNumber: 2, supersedesRevisionId: 'rev-1', createdByEmail: TEACHER_EMAIL }), createdAt: at(r2Recorded) };
  fixture[`${base}/supportProfileRevisions/rev-1`] = r1;
  fixture[`${base}/supportProfileRevisions/rev-2`] = r2;
  fixture[base].profile = buildSupportProjection({
    revisions: [{ ...r1, id: 'rev-1', revisionId: 'rev-1', createdAtMs: r1Recorded }, { ...r2, id: 'rev-2', revisionId: 'rev-2', createdAtMs: r2Recorded }],
    todayKey: dateKey(now),
    updatedAt: new Date(r2Recorded).toISOString(),
  });

  // Last week's lesson: done under revision 2, with the evidence to show it.
  const lessonDay = now - 8 * DAY;
  const student = (supportId, eventType, offsetMinutes, extra = {}) => ({
    ...buildStudentEvidenceEvent({ studentId: supported.id, classId: supported.classId, assignmentId: 'a-lastweek', activityRole: 'classwork', questionIndex: 1, supportId, eventType, profileRevisionId: 'rev-2', assignedTeacherEmail: TEACHER_EMAIL, ...extra }).payload,
    occurredAt: at(lessonDay + offsetMinutes * 60_000),
  });
  const staff = (supportId, offsetMinutes, extra = {}) => ({
    ...buildStaffEvidenceEvent({ studentId: supported.id, classId: supported.classId, assignmentId: 'a-lastweek', supportId, actorEmail: TEACHER_EMAIL, profileRevisionId: 'rev-2', ...extra }).payload,
    occurredAt: at(lessonDay + offsetMinutes * 60_000),
  });
  fixture[`${base}/supportEvidence/avail__a-lastweek__rev-2__text-to-speech`] = student('text-to-speech', 'available', 1);
  fixture[`${base}/supportEvidence/avail__a-lastweek__rev-2__calculator`] = student('calculator', 'available', 1);
  fixture[`${base}/supportEvidence/avail__a-lastweek__rev-2__extra-time`] = student('extra-time', 'provided', 1);
  fixture[`${base}/supportEvidence/ev-tts-1`] = student('text-to-speech', 'used', 4);
  fixture[`${base}/supportEvidence/ev-tts-2`] = student('text-to-speech', 'used', 9, { questionIndex: 2 });
  fixture[`${base}/supportEvidence/ev-calc-1`] = student('calculator', 'used', 12);
  fixture[`${base}/supportEvidence/ev-check-1`] = { ...staff('check-for-understanding', 15), note: 'Restated the elimination step; student explained it back.', noteAddedAt: at(lessonDay + 17 * 60_000) };
  fixture[`${base}/supportEvidence/ev-misclick`] = staff('on-task-prompt', 20);
  fixture[`${base}/supportEvidence/ev-misclick-fix`] = staff('on-task-prompt', 21, { voidsEventId: 'ev-misclick', note: 'Entered in error' });
  const firstMinute = epochMinuteOf(lessonDay + 2 * 60_000);
  fixture[`${base}/engagementMinutes/${engagementDocId('a-lastweek', utcDayOf(lessonDay + 2 * 60_000))}`] = {
    schemaVersion: 1, studentId: supported.id, assignmentId: 'a-lastweek', utcDay: utcDayOf(lessonDay + 2 * 60_000),
    minutes: Array.from({ length: 26 }, (_, index) => firstMinute + index), lastRecordedAt: at(lessonDay + 30 * 60_000),
  };
  const service = (offsetDays, minutes, extra = {}) => ({
    ...buildServiceLogEntry({ studentId: supported.id, classId: supported.classId, dateKey: dateKey(now - offsetDays * DAY), minutes, serviceType: 'inclusion-support', providerRole: 'inclusion-teacher', providerLabel: 'Inclusion teacher (synthetic)', topic: 'Systems of equations', createdByEmail: TEACHER_EMAIL, ...extra }).payload,
    createdAt: at(now - offsetDays * DAY),
  });
  fixture[`${base}/supportServiceLog/svc-1`] = service(8, 45, { assignmentId: 'a-lastweek' });
  fixture[`${base}/supportServiceLog/svc-2`] = service(6, 40);
  fixture[`${base}/supportServiceLog/svc-3`] = service(1, 30);

  // A pre-versioning profile with graded work and no timing recorded.
  fixture[`grades/${legacy.id}`].profile = { inclusionStatus: true, accommodations: ['text-to-speech', 'extra-time'], modifications: [], translationLanguage: null };
  fixture[`grades/${legacy.id}`].assignmentActivity = { 'a-lastweek': { totalTimeSeconds: 0, onTimeSeconds: 0, lateSeconds: 0 } };
};

/*
 * STUDENT CASE REVIEW — synthetic per-attempt history for the supported
 * student (`910002`), as the server records it: one evidence event per graded
 * attempt on last week's and yesterday's lessons (retries that end correct, a
 * question whose attempts ran out), Practice Mode after a lesson closed, an
 * answer that arrived after the final cutoff and was not counted, and
 * class-session summaries. The question records carry the same attempts with
 * the same statuses and credit, so every grade — and the export history built
 * from them above — is unchanged.
 */
const QUESTIONS = [
  { suffix: 'w1', role: 'warmup', code: 'A.5A' },
  { suffix: 'c1', role: 'classwork', code: 'A.5C' },
  { suffix: 'c2', role: 'classwork', code: 'A.5C' },
  { suffix: 'p1', role: 'practice', code: 'A.5A' },
  { suffix: 'p2', role: 'practice', code: 'A.5A' },
  { suffix: 'd1', role: 'dol', code: 'A.5A' },
];
/*
 * STUDENT CASE REVIEW — conduct, for the same student: a tardy last week and
 * an ID violation yesterday recorded in the Discipline Tracker (both on the
 * district form), a tap the teacher undid (never a record), and the family
 * call logged in Parent Contacts after yesterday's. Synthetic.
 */
const addCaseReviewConduct = ({ fixture, now, student }) => {
  const classRecord = fixture[`classes/${student.classId}`] || {};
  const tap = (id, ms, type, extra = {}) => {
    fixture[`disciplineIncidents/${student.classId}_${id}`] = {
      classId: student.classId,
      classPeriod: String(classRecord.period || ''),
      classLabel: classRecord.name || String(classRecord.period || ''),
      studentId: student.id,
      type,
      detail: '',
      occurredAtMs: ms,
      dateKey: disciplineDateKey(ms),
      teacherOfRecord: TEACHER_EMAIL,
      recordedByEmail: TEACHER_EMAIL,
      recordedByUid: 'harness-teacher-uid',
      form: { state: 'submitted', attempts: 1, submittedAtMs: ms + 20 * 60_000 },
      ...extra,
    };
  };
  const yesterday = previousSchoolDay(now);
  tap('case-tardy', now - 8 * DAY + 60_000, 'tardy');
  tap('case-id', yesterday - 30 * 60_000, 'idViolation', { detail: 'noLanyard' });
  tap('case-undone', yesterday - 25 * 60_000, 'dressCode', { voidedAtMs: yesterday - 24 * 60_000, voidedByEmail: TEACHER_EMAIL, voidReason: 'Undone by the teacher' });
  const calledAt = new Date(yesterday - 15 * 60_000).toISOString();
  fixture[`parentContactLogs/case-${student.id}-call`] = {
    schemaVersion: 1,
    recordType: 'contact',
    parentContactId: null,
    studentId: student.id,
    studentName: [student.firstName, student.lastName].filter(Boolean).join(' ') || null,
    classId: student.classId,
    classPeriod: String(classRecord.period || '') || null,
    occurredAt: calledAt,
    method: 'phone',
    category: 'behavior',
    notes: 'Called about wearing the ID on a lanyard.',
    outcome: 'Discipline message sent',
    followUpDate: null,
    createdByEmail: TEACHER_EMAIL,
    originTeacherEmail: TEACHER_EMAIL,
    originClassId: student.classId,
    authorizedTeacherEmails: [TEACHER_EMAIL],
    createdAt: calledAt,
  };
};

const addCaseReviewEvidence = ({ fixture, now, Timestamp, student }) => {
  const at = (ms) => Timestamp.fromMillis(ms);
  const base = `grades/${student.id}`;
  const lessons = [
    // Attempt results per question: true = correct. Same outcomes as the 'solid' tracker.
    { assignmentId: 'a-lastweek', startMs: now - 8 * DAY + 2 * 60_000, plan: [[true], [true], [false, false, false], [false, true], [true], [true]] },
    { assignmentId: 'a-yesterday', startMs: previousSchoolDay(now) - 45 * 60_000, plan: [[true], [false, false, true], [false, false, false], [true], [true], [true]] },
  ];
  // A Section Recovery item last week, graded wrong by the server, whose
  // answer the substitution classifier named — stored the way the Recovery
  // callable stores one (functions/shared/misconceptionEvidenceSites.mjs):
  // server-only, codes and provenance, no score. With yesterday's question it
  // makes the pattern RECURRING. Beside it, a record a client forged (no
  // server provenance), which the case review must not count.
  const recoveryFinding = (source) => ({
    registryVersion: 1, source, classifier: 'family:systems.substitution@1', classifierVersion: 1,
    findings: [{ code: 'system-point-on-one-line-only', codeVersion: 1, parts: ['system-x', 'system-y'] }],
  });
  [['case-recovery-r1', 'server-grading', 'r1'], ['case-recovery-forged', 'browser', 'r2']].forEach(([key, source, itemId]) => {
    fixture[`${base}/misconceptionEvidence/${key}`] = {
      schemaVersion: 1,
      eventKey: key,
      studentId: student.id,
      occurredAt: at(now - 7 * DAY),
      source: { kind: 'sectionRecovery', assignmentId: 'a-lastweek', section: 'dol', opportunity: 1, itemId, storageIndex: 5 },
      questionSnapshot: { questionId: 'a-lastweek-d1', familyId: 'systems.substitution', familyVersion: 1, instanceFingerprint: `fixture:${key}` },
      performance: { misconceptionCodes: ['system-point-on-one-line-only'], misconceptionEvidence: recoveryFinding(source) },
    };
  });
  lessons.forEach(({ assignmentId, startMs, plan }) => {
    let minute = 1;
    const tracker = { ...fixture[base].gradesByAssignment[assignmentId] };
    plan.forEach((results, questionIndex) => {
      const { suffix, role, code } = QUESTIONS[questionIndex];
      // One question carries a misconception code, stored the way the server
      // stores one (functions/shared/misconceptionCodes.mjs): on that attempt's
      // evidence event, with the classifier's provenance. The question record
      // also carries a code on its part, as a modified client could write it —
      // the case review must ignore that one and name exactly the server's.
      const misconceptionCode = assignmentId === 'a-yesterday' && questionIndex === 2 ? 'system-point-on-one-line-only' : null;
      let lastMs = null;
      results.forEach((isCorrect, attemptIndex) => {
        lastMs = startMs + minute * 60_000;
        minute += 2;
        const attemptNumber = attemptIndex + 1;
        fixture[`${base}/evidenceEvents/case-${assignmentId}-${questionIndex}-${attemptNumber}`] = {
          schemaVersion: 1,
          eventKey: `case-${assignmentId}-${questionIndex}-${attemptNumber}`,
          studentId: student.id,
          occurredAt: at(lastMs),
          alignmentKeys: [`texas:${code}`],
          questionSnapshot: { questionId: `${assignmentId}-${suffix}`, questionType: 'freeResponse', variantIndex: 0 },
          source: { kind: 'assignment', assignmentId, activityRole: role, questionIndex },
          performance: {
            attemptNumber, isCorrect, partialCredit: isCorrect ? 100 : 0, status: isCorrect ? 'correct' : (attemptNumber === results.length ? 'expired' : 'attempted'),
            ...(misconceptionCode && attemptNumber === results.length ? {
              misconceptionCodes: [misconceptionCode],
              misconceptionEvidence: {
                registryVersion: 1,
                source: 'server-grading',
                classifier: 'family:systems.substitution@1',
                classifierVersion: 1,
                findings: [{ code: misconceptionCode, codeVersion: 1, parts: ['system-x', 'system-y'] }],
              },
            } : {}),
          },
          supportUsage: { calculatorUsed: assignmentId === 'a-lastweek' && questionIndex === 3 },
        };
      });
      const iso = new Date(lastMs).toISOString();
      tracker[questionIndex] = {
        ...tracker[questionIndex],
        attemptCount: results.length,
        totalAttempts: results.length,
        variantIndex: 0,
        lastAttemptAt: iso,
        academicOccurredAt: iso,
        submissionOrigin: 'server-ingestion',
        ...(misconceptionCode ? {
          partGrades: [{ id: 'system', label: 'Solution of the system', isComplete: true, isCorrect: false, graded: true, weight: 1, credit: 0, response: '', misconceptionCode: 'ordered-pair-reversed' }],
        } : {}),
      };
    });
    fixture[base].gradesByAssignment = { ...fixture[base].gradesByAssignment, [assignmentId]: tracker };
    fixture[`studentSessionSummaries/case-${student.id}-${assignmentId}`] = {
      studentId: student.id,
      classId: student.classId,
      assignmentId,
      assignmentTitle: fixture[`assignments/${assignmentId}`]?.title || assignmentId,
      startedAt: startMs,
      endedAt: startMs + (minute + 2) * 60_000,
      activeSeconds: minute * 60,
      answered: plan.length,
      correct: plan.filter((results) => results[results.length - 1]).length,
      accuracy: Math.round((100 * plan.filter((results) => results[results.length - 1]).length) / plan.length),
      focusLossCount: 0,
      authorizedTeacherEmails: [TEACHER_EMAIL],
      createdAt: at(startMs + (minute + 2) * 60_000),
    };
  });

  // Practice Mode on the closed 1st-marking-period lesson (device clock), and
  // one answer that arrived after its final cutoff and was not counted.
  const practiceMs = now - 26 * DAY;
  fixture[`studentWorkspaceDrafts/${workspaceDraftDocumentId({ studentId: student.id, assignmentId: 'a-mp1' })}`] = {
    schemaVersion: WORKSPACE_DRAFT_SCHEMA_VERSION,
    studentId: student.id,
    assignmentId: 'a-mp1',
    entries: {},
    practice: {
      2: { status: 'correct', totalAttempts: 2, lastAttemptAt: new Date(practiceMs).toISOString() },
      5: { status: 'attempted', totalAttempts: 1, lastAttemptAt: new Date(practiceMs + 4 * 60_000).toISOString() },
    },
    practiceUpdatedAt: at(practiceMs + 5 * 60_000),
    updatedAt: at(practiceMs + 5 * 60_000),
  };
  fixture[`studentSubmissionReceipts/case-${student.id}-a-mp1-after-close`] = {
    studentId: student.id,
    assignmentId: 'a-mp1',
    questionIndex: 2,
    disposition: 'not-counted',
    reason: 'assignment-closed-at-capture',
    academicOccurredAt: at(now - 27 * DAY),
    issuedAt: at(now - 27 * DAY),
  };
};
