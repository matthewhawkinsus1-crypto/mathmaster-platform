/*
 * WORK IN EVERY STATE, FOR THE NEW STUDENT VIEW PREVIEW (`&demo=1&states=1`,
 * docs/preview/README.md). Added to the demo school only when the address asks
 * for it, so the owner's video school (docs/plans/2026-12-12-demo-school.md)
 * is unchanged.
 *
 * Six assignments, given to Algebra I Period 1 and Algebra II Period 3, with
 * two students' work on them (Devon Hale and Oakley Garza): one to do (the
 * lesson that carries every part a lesson can: fill-in notes, two examples
 * that move, every answer format, STAAR mode), one that has not opened, one late but still open, one closed that a Late Pass can reopen, one
 * done, and one quiz whose grade the teacher holds. Each student has two Late
 * Passes. Everything is invented; the lessons are compiled as a teacher's
 * import is (demoSchoolLessons.js).
 */
import { compileLesson } from './demoSchoolLessons.js';
import { DEMO_ALGEBRA1_CLASS, DEMO_ALGEBRA2_CLASS } from './demoSchool.js';
import { QUESTION_FORMATS_LESSON } from './questionFormatsLesson.js';

const DAY = 86_400_000;
const PASSES_EACH = 2;
export const STATES_STUDENT_IDS = Object.freeze(['910029', '910002']);
export const STATES_ASSIGNMENTS = Object.freeze({
  toDo: 'Fv3nQ8rTz1WmK6hXc5Lb',
  upcoming: 'Gp7dS2yBv9NjR4kMw8Ha',
  late: 'Wk5tC1xLq7PzD3fJn6Ve',
  reopenable: 'Yb9mH4sRg2QwT8cKx1Zu',
  done: 'Jr6vN3aEp5XhB7tGd2Lq',
  held: 'Mc2wZ8kFs4UyV9rPb7Tn',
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
// The timed Warm-Up and exit ticket are left out: this lesson is for trying at any hour.
// The moving-explanations lane's questions come first, then one of each answer format.
const questionsOf = (blueprint, role) => blueprint.sections.find((entry) => entry.role === role).questions;
const toDoLesson = (moving) => ({
  ...QUESTION_FORMATS_LESSON,
  assignment: { ...QUESTION_FORMATS_LESSON.assignment, title: 'Everything in One Lesson' },
  sections: QUESTION_FORMATS_LESSON.sections.filter((entry) => ['classwork', 'practice'].includes(entry.role))
    .map((entry) => ({ ...entry, questions: [...questionsOf(moving.lesson, entry.role), ...entry.questions] })),
});

const correct = { status: 'correct', totalAttempts: 1, timeSpent: 40 };
const missed = { status: 'expired', partialCredit: 0, totalAttempts: 1, timeSpent: 60 };

/** Add the six assignments, the two students' work and their Late Passes to a built demo fixture.
 * `moving`: the moving-explanations lane's { lesson, classworkNotes } (a page and a node test load its JSON differently). */
export const addDemoSchoolStates = ({ fixture, now, moving }) => {
  // Every other field of an assignment is what the harness's own builder gives one.
  const base = fixture['assignments/a-lastweek'];
  const at = (days, end) => {
    const date = new Date(now + days * DAY);
    if (end) date.setHours(23, 59, 0, 0); else date.setHours(0, 0, 0, 0);
    return date.toISOString();
  };
  const add = (id, blueprint, { opens, due, late }) => {
    fixture[`assignments/${id}`] = {
      ...base,
      title: blueprint.assignment.title,
      sections: compileLesson(blueprint),
      folder: 'Algebra I',
      gradingPeriod: { id: 'mp2', label: '2nd Marking Period', order: 2 },
      assignedClassIds: [DEMO_ALGEBRA1_CLASS, DEMO_ALGEBRA2_CLASS],
      assignedClassPeriods: ['Period 1', 'Period 3'],
      releaseAt: at(opens, false), dueAt: at(due, true), lateDueAt: at(late, true),
      warmup: { enabled: false }, dol: { enabled: false },
      createdAt: new Date(now + Math.min(opens, 0) * DAY - DAY).toISOString(),
    };
  };
  add(STATES_ASSIGNMENTS.toDo, toDoLesson(moving), { opens: 0, due: 2, late: 5 });
  // The teacher's tick in Pre-Flight: three note cards before Classwork.
  fixture[`assignments/${STATES_ASSIGNMENTS.toDo}`].classworkNotes = JSON.parse(JSON.stringify(moving.classworkNotes));
  add(STATES_ASSIGNMENTS.upcoming, UPCOMING, { opens: 2, due: 4, late: 7 });
  add(STATES_ASSIGNMENTS.late, LATE, { opens: -4, due: -1, late: 3 });
  add(STATES_ASSIGNMENTS.reopenable, REOPENABLE, { opens: -7, due: -4, late: -1 });
  add(STATES_ASSIGNMENTS.done, DONE, { opens: -3, due: 1, late: 4 });
  add(STATES_ASSIGNMENTS.held, HELD, { opens: -2, due: 1, late: 1 });

  STATES_STUDENT_IDS.forEach((studentId) => {
    const path = `grades/${studentId}`;
    if (!fixture[path]) throw new Error(`Demo school states: student ${studentId} is not in the school`);
    fixture[path] = {
      ...fixture[path],
      gradesByAssignment: {
        ...fixture[path].gradesByAssignment,
        // Oakley has extra time as a support, so this one is still open for Oakley; only Devon left it part-done.
        ...(studentId === STATES_STUDENT_IDS[0] ? { [STATES_ASSIGNMENTS.reopenable]: { 0: correct } } : {}),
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
  return fixture;
};
