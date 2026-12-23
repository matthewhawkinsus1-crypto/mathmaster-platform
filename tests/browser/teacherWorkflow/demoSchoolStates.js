/*
 * WORK IN EVERY STATE, FOR THE NEW STUDENT VIEW PREVIEW (`&demo=1&states=1`,
 * docs/preview/README.md). Added to the demo school only when the address asks
 * for it, so the owner's video school (docs/plans/2026-12-12-demo-school.md)
 * is unchanged.
 *
 * Seven assignments, with two students' work on them (Devon Hale and Oakley
 * Garza). Two are Algebra I Period 1's only: one to do, the lesson that carries
 * every part a lesson can (a Warm-Up, fill-in notes, two examples that move,
 * every answer format, STAAR mode, an exit ticket), and one closed for the
 * whole class, whose answers and solutions show. Algebra II Period 3 has the
 * other five too: one that has not opened, one late but still open, one closed
 * that a Late Pass can reopen, one done, and one quiz whose grade the teacher
 * holds. Each student has two Late Passes. Period 1 is in class now, as Period
 * 3 is, so Devon's Warm-Up is open and the exit ticket opens after it. Everything is invented; the lessons are compiled as a teacher's
 * import is (demoSchoolLessons.js).
 *
 * And one week of My Math Path for a third student, Quinn Tran: three sessions
 * given, two of them finished, so the count a teacher reads can be compared
 * with the one the student reads.
 */
import { compileLesson } from './demoSchoolLessons.js';
import { dateKey, previousSchoolDay } from './fixture.js';
import { DEMO_ALGEBRA1_CLASS, DEMO_ALGEBRA2_CLASS, DEMO_ASSIGNMENTS } from './demoSchool.js';
import { weekKeyFor } from '../../../functions/shared/weeklyPathGrade.mjs';
import { captureAutomaticGradingEvidence, responseInspectionEvidenceDocumentId } from '../../../functions/shared/responseInspector.mjs';
import { QUESTION_FORMATS_LESSON } from './questionFormatsLesson.js';

const DAY = 86_400_000;
const PASSES_EACH = 2;
export const STATES_STUDENT_IDS = Object.freeze(['910029', '910002']);
export const STATES_WEEKLY_PATH_STUDENT_ID = '910013';
export const STATES_ASSIGNMENTS = Object.freeze({
  toDo: 'Fv3nQ8rTz1WmK6hXc5Lb',
  upcoming: 'Gp7dS2yBv9NjR4kMw8Ha',
  late: 'Wk5tC1xLq7PzD3fJn6Ve',
  reopenable: 'Yb9mH4sRg2QwT8cKx1Zu',
  done: 'Jr6vN3aEp5XhB7tGd2Lq',
  held: 'Mc2wZ8kFs4UyV9rPb7Tn',
  closed: 'Tq9cL5nWv3JdM7yBf6Rs',
});

const teks = (code) => ({ standard: code, alignments: [{ framework: 'teks', code, role: 'primary' }], dok: 2, difficultyBand: 3 });
const typed = (questionId, code, prompt, label, answer, hint) => ({
  questionId, ...teks(code), studentActions: ['multipleResponses'], prompt, responses: [{ id: 'answer', label, answer }], ...(hint ? { hints: [hint] } : {}),
});
const section = (role, title, questions) => ({
  id: role, role, title, questions,
  ...(role === 'quiz' ? { attemptsAllowed: 1 } : { feedbackMode: 'immediate', hintsAllowed: true, attemptsAllowed: 3 }),
});
const lesson = (title, sections) => ({
  schemaVersion: 5,
  assignment: { title, courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections,
});

const UPCOMING = lesson('Solving Inequalities', [
  section('classwork', 'Classwork', [
    typed('states-up-1', 'A.5B', 'Solve 2x + 1 > 9. What number does x have to be greater than?', 'x is greater than', '4', 'Undo the addition first.'),
    typed('states-up-2', 'A.5B', 'Solve 3x − 6 < 12. What number does x have to be less than?', 'x is less than', '6', 'Undo the subtraction first.'),
  ]),
]);
const LATE = lesson('Solving for a Variable', [
  section('classwork', 'Classwork', [
    typed('states-late-1', 'A.12E', 'In d = rt, d is 120 and t is 3. What is r?', 'r', '40', 'Divide both sides by t.'),
    typed('states-late-2', 'A.12E', 'In P = 2l + 2w, P is 30 and w is 5. What is l?', 'l', '10', 'Subtract 2w first.'),
  ]),
  section('practice', 'Practice', [
    typed('states-late-3', 'A.12E', 'In A = bh, A is 56 and h is 7. What is b?', 'b', '8', 'Divide both sides by h.'),
  ]),
]);
const REOPENABLE = lesson('Variables on Both Sides', [
  section('classwork', 'Classwork', [
    typed('states-re-1', 'A.5A', 'Solve 5x = 2x + 12.', 'x', '4', 'Get the x terms on one side.'),
    typed('states-re-2', 'A.5A', 'Solve 7x − 4 = 3x + 16.', 'x', '5', 'Subtract 3x from both sides.'),
  ]),
  section('practice', 'Practice', [
    typed('states-re-3', 'A.5A', 'Solve 4(x + 1) = 2x + 18.', 'x', '7', 'Distribute first.'),
    typed('states-re-4', 'A.5A', 'Solve 9 − x = 2x − 6.', 'x', '5', 'Add x to both sides.'),
  ]),
]);
const DONE = lesson('One-Step Equations', [
  section('classwork', 'Classwork', [
    typed('states-done-1', 'A.5A', 'Solve x + 8 = 15.', 'x', '7'),
    typed('states-done-2', 'A.5A', 'Solve 6x = 54.', 'x', '9'),
    typed('states-done-3', 'A.5A', 'Solve x − 11 = 4.', 'x', '15'),
  ]),
]);
const HELD = lesson('Quiz: Slope', [
  section('quiz', 'Quiz', [
    typed('states-held-1', 'A.3A', 'What is the slope of the line through (1, 2) and (4, 11)?', 'Slope', '3'),
    typed('states-held-2', 'A.3A', 'What is the slope of y = −2x + 7?', 'Slope', '-2'),
  ]),
]);
const CLOSED = lesson('Distributing to Solve', [
  section('classwork', 'Classwork', [
    typed('states-closed-1', 'A.5A', 'Solve 2(x + 3) = 16.', 'x', '5', 'Distribute first.'),
    typed('states-closed-2', 'A.5A', 'Solve 3(x − 2) = 15.', 'x', '7', 'Distribute first.'),
    typed('states-closed-3', 'A.5A', 'Solve 5(x + 1) = 3x + 17.', 'x', '6', 'Distribute first.'),
  ]),
]);
/** What Devon typed on the closed one: right, wrong, and the last question left blank. */
const CLOSED_ANSWERS = Object.freeze(['5', '3']);
// The moving-explanations lane's questions come first, then one of each answer format.
const questionsOf = (blueprint, role) => blueprint.sections.find((entry) => entry.role === role).questions;
const toDoLesson = (moving) => ({
  ...QUESTION_FORMATS_LESSON,
  assignment: { ...QUESTION_FORMATS_LESSON.assignment, title: 'Everything in One Lesson' },
  sections: QUESTION_FORMATS_LESSON.sections.map((entry) => (['classwork', 'practice'].includes(entry.role)
    ? { ...entry, questions: [...questionsOf(moving.lesson, entry.role), ...entry.questions] } : entry)),
});

const GIVEN_WEEK = [
  { teksCode: 'A.2A', studentLabel: 'Domain and range of a line' },
  { teksCode: 'A.3B', studentLabel: 'Rate of change' },
  { teksCode: 'A.5A', studentLabel: 'Solving linear equations' },
];
const addWeeklyPath = (fixture, now) => {
  const studentId = STATES_WEEKLY_PATH_STUDENT_ID;
  const weekKey = weekKeyFor(now);
  const sundayNight = new Date(now);
  sundayNight.setDate(sundayNight.getDate() + ((7 - sundayNight.getDay()) % 7));
  sundayNight.setHours(23, 59, 0, 0);
  const sessions = GIVEN_WEEK.map((skill, index) => ({
    ...skill, slot: index + 1, weeklySlotKey: `given:${index + 1}`, skillId: `teks:${skill.teksCode}`, purpose: 'currentLearning',
  }));
  fixture[`weeklyPathGoalSnapshots/${studentId}__${weekKey}`] = {
    studentId, classId: fixture[`grades/${studentId}`].classId, weekKey, goalSessions: sessions.length, dueAt: sundayNight.getTime(), assignmentState: 'assigned', sessions,
  };
  [4, 3].forEach((correctQuestions, index) => {
    fixture[`pathSessions/demo-${studentId}-${index + 1}`] = {
      studentId, status: 'completed', completedAt: now, weekKey, weeklySlotKey: sessions[index].weeklySlotKey, weeklySlot: index + 1,
      sessionKind: 'practice', target: { alignmentKey: sessions[index].skillId }, summary: { completedQuestions: 5, correctQuestions },
    };
  });
};

const correct = { status: 'correct', totalAttempts: 1, timeSpent: 40 };
const missed = { status: 'expired', partialCredit: 0, totalAttempts: 1, timeSpent: 60 };

/** Add the seven assignments, the two students' work and their Late Passes to a built demo fixture.
 * `moving`: the moving-explanations lane's { lesson, classworkNotes } (a page and a node test load its JSON differently). */
export const addDemoSchoolStates = ({ fixture, now, moving }) => {
  // Every other field of an assignment is what the harness's own builder gives one.
  const base = fixture[`assignments/${DEMO_ASSIGNMENTS.balance}`];
  const at = (days, end) => {
    const date = new Date(now + days * DAY);
    if (end) date.setHours(23, 59, 0, 0); else date.setHours(0, 0, 0, 0);
    return date.toISOString();
  };
  const add = (id, blueprint, { opens, due, late, period1Only = false }) => {
    fixture[`assignments/${id}`] = {
      ...base,
      title: blueprint.assignment.title,
      sections: compileLesson(blueprint),
      folder: 'Algebra I',
      gradingPeriod: { id: 'mp2', label: '2nd Marking Period', order: 2 },
      assignedClassIds: period1Only ? [DEMO_ALGEBRA1_CLASS] : [DEMO_ALGEBRA1_CLASS, DEMO_ALGEBRA2_CLASS],
      assignedClassPeriods: period1Only ? ['Period 1'] : ['Period 1', 'Period 3'],
      releaseAt: at(opens, false), dueAt: at(due, true), lateDueAt: at(late, true),
      warmup: { enabled: false }, dol: { enabled: false },
      createdAt: new Date(now + Math.min(opens, 0) * DAY - DAY).toISOString(),
    };
  };
  add(STATES_ASSIGNMENTS.toDo, toDoLesson(moving), { opens: 0, due: 2, late: 5, period1Only: true });
  // Period 1 meets now, for the same fifty minutes as Period 3. The Warm-Up is open for the first fifteen,
  // and then the exit ticket, so one student shows the whole day in one sitting.
  const schedule = fixture['settings/classSchedule'];
  schedule.modifiedSchedules = Object.fromEntries(Object.entries(schedule.modifiedSchedules)
    .map(([day, entry]) => [day, { ...entry, periods: { ...entry.periods, 'Period 1': { ...entry.periods['Period 3'] } } }]));
  const { instructionDate } = fixture[`assignments/${DEMO_ASSIGNMENTS.threeBy3}`].warmup;
  Object.assign(fixture[`assignments/${STATES_ASSIGNMENTS.toDo}`], {
    warmup: { enabled: true, instructionDate, minutesBeforeStart: 7, closeMinutesAfterStart: 15 },
    dol: { enabled: true, instructionDate, minutesBeforeEnd: 35, closeMinutesBeforeEnd: 5 },
  });
  // Only that lesson is today's in Period 1: the video school's two were taught the school day before,
  // or their Warm-Ups would open beside it.
  const taught = dateKey(previousSchoolDay(now));
  [DEMO_ASSIGNMENTS.balance, DEMO_ASSIGNMENTS.staar].forEach((id) => {
    const assignment = fixture[`assignments/${id}`];
    fixture[`assignments/${id}`] = { ...assignment, warmup: { ...assignment.warmup, instructionDate: taught }, dol: { ...assignment.dol, instructionDate: taught } };
  });
  // The teacher's tick in Pre-Flight: three note cards before Classwork.
  fixture[`assignments/${STATES_ASSIGNMENTS.toDo}`].classworkNotes = JSON.parse(JSON.stringify(moving.classworkNotes));
  add(STATES_ASSIGNMENTS.upcoming, UPCOMING, { opens: 2, due: 4, late: 7 });
  add(STATES_ASSIGNMENTS.late, LATE, { opens: -4, due: -1, late: 3 });
  add(STATES_ASSIGNMENTS.reopenable, REOPENABLE, { opens: -7, due: -4, late: -1 });
  add(STATES_ASSIGNMENTS.done, DONE, { opens: -3, due: 1, late: 4 });
  add(STATES_ASSIGNMENTS.held, HELD, { opens: -2, due: 1, late: 1 });

  add(STATES_ASSIGNMENTS.closed, CLOSED, { opens: -14, due: -11, late: -8, period1Only: true });

  const [devon] = STATES_STUDENT_IDS;
  const closedQuestions = fixture[`assignments/${STATES_ASSIGNMENTS.closed}`].sections.flatMap((entry) => entry.questions);
  const closedWork = Object.fromEntries(CLOSED_ANSWERS.map((answer, questionIndex) => {
    const isCorrect = questionIndex === 0;
    fixture[`grades/${devon}/responseInspectionEvidence/${responseInspectionEvidenceDocumentId({ assignmentId: STATES_ASSIGNMENTS.closed, questionIndex })}`] = {
      assignmentId: STATES_ASSIGNMENTS.closed, questionIndex, submissionId: `demo-${devon}-closed-q${questionIndex}`, variantIndex: 0, totalAttempts: 1,
      evidence: captureAutomaticGradingEvidence({
        response: { fields: [{ id: 'answer', value: answer }] }, grading: { isCorrect }, question: closedQuestions[questionIndex],
        submittedAt: at(-12, false), source: 'ordinarySubmission', graderVersion: 'ordinary-response-v3',
      }),
    };
    return [questionIndex, { ...(isCorrect ? correct : missed), variantIndex: 0, lastSubmissionId: `demo-${devon}-closed-q${questionIndex}` }];
  }));

  STATES_STUDENT_IDS.forEach((studentId) => {
    const path = `grades/${studentId}`;
    if (!fixture[path]) throw new Error(`Demo school states: student ${studentId} is not in the school`);
    fixture[path] = {
      ...fixture[path],
      gradesByAssignment: {
        ...fixture[path].gradesByAssignment,
        // Oakley has extra time as a support, so this one is still open for Oakley; only Devon left it part-done.
        ...(studentId === devon ? { [STATES_ASSIGNMENTS.reopenable]: { 0: correct }, [STATES_ASSIGNMENTS.closed]: closedWork } : {}),
        [STATES_ASSIGNMENTS.done]: { 0: correct, 1: correct, 2: correct },
        [STATES_ASSIGNMENTS.held]: { 0: correct, 1: missed },
      },
    };
    for (let slot = 1; slot <= PASSES_EACH; slot += 1) {
      fixture[`rewardGrants/lpg_demo_${studentId}_${slot}`] = {
        rewardCode: 'latePass', category: 'pass', studentId, classId: fixture[path].classId, status: 'available',
        source: { type: 'program', id: 'late-pass-demo' }, label: null, history: [],
        awardedAt: new Date(now - 2 * DAY).toISOString(), expiresAt: at(30, true),
      };
    }
  });
  addWeeklyPath(fixture, now);
  return fixture;
};
