/*
 * THE DEMO SCHOOL: `&demo=1` (docs/plans/2026-12-12-demo-school.md).
 *
 * The same synthetic school as every other journey of this harness, shown as
 * the owner records it for a demo video: an invented teacher and school that
 * look real, no student whose name is an edge case for a test ("Name
 * unavailable", a name equal to its id, two students with one name), no id
 * that is not a number, and the weekly Path answering as it does in
 * production. Nothing here reaches a Firebase project: the harness's fakes
 * are unchanged. Without `&demo=1` nothing changes, so no journey moves.
 *
 * Every name is invented. Bluebonnet Ridge is not a real school, and the
 * teacher's address is on MathMaster's own domain (demo.mathmasterlearning.org,
 * the owner's), so no stranger can register it; it is not a mailbox.
 */
const params = typeof window !== 'undefined' && window.location
  ? new URLSearchParams(window.location.search)
  : new URLSearchParams();

/** Whether this page is the demo school. */
export const DEMO_SCHOOL = params.get('demo') === '1';

/** The invented teacher the demo school is signed in as. */
export const DEMO_TEACHER = Object.freeze({
  name: 'Elena Navarro',
  email: 'enavarro@demo.mathmasterlearning.org',
});

/** The invented school (named in the video script, not drawn by the app). */
export const DEMO_SCHOOL_NAME = 'Bluebonnet Ridge High School';

/**
 * Words that would tell a viewer the school was made up for testing, for the
 * demo's scans (tests/platform/demoSchoolFixture.test.mjs,
 * demoSchoolJourneys.mjs). "Test" alone is the product's own word on screen
 * (a Unit Test, the Tests tab, Secure Exams' test window), so only "test"
 * naming a test person or test data is forbidden; "synthetic division" and
 * "synthetic substitution" are Algebra II's own words; and "example" alone is the
 * product's too (worked examples), so only the fixture's made-up names and
 * example domains are.
 */
export const DEMO_FORBIDDEN_WORDS = /\b(harness|samples?|sandbox|in-memory|mock\w*|fake\w*|dummy|\w*\.?examples?\.\w+|exampleton|samplewood|mockingworth|testerling|test (student|teacher|data|account|school|class)|synthetic(?! (division|substitution))|name unavailable)\b/i;

/** Today's schedule as the teacher reads it: an ordinary school day. */
export const DEMO_SCHEDULE_LABEL = 'Regular schedule';

/**
 * Every student a different full name, as in a real class: the generated
 * classes repeat a first and last name now and then (two "Parker Adler"s),
 * which a viewer reads as a mistake. A repeated name takes the next first
 * name from `firstNames` that no one in the school has with that last name.
 * Changes `students` in place; ids, classes and work are untouched.
 */
export const giveUniqueNames = (students, firstNames) => {
  const taken = new Set();
  students.forEach((student) => {
    let first = student.firstName;
    for (let step = 1; taken.has(`${first} ${student.lastName}`) && step <= firstNames.length; step += 1) {
      first = firstNames[(firstNames.indexOf(student.firstName) + step) % firstNames.length];
    }
    taken.add(`${first} ${student.lastName}`);
    if (first !== student.firstName) {
      student.firstName = first;
      student.displayName = `${first} ${student.lastName}`;
    }
  });
  return students;
};

/*
 * The demo school's own assignments (demoSchoolSeed.js fills in their
 * questions and the Algebra I class's work; fixture.js adds them under
 * `&demo=1`).
 */
// Ids shaped like the ones the database gives a published assignment, since
// the Response Inspector shows an assignment's id beside its title.
export const DEMO_ASSIGNMENTS = Object.freeze({
  balance: 'Qm4tV8nR2wKx7LpB3sHd',
  staar: 'Hc9sZ2rFq6WnT4yJm8Ue',
  practice: 'Lx3dP7gN1vYb5RkC9tAw',
  threeBy3: 'Tz8kM2hW6qRj4NcV1sPe',
  solving: 'Wd6gY3nK8tQx5HrM2vZa',
  remainder: 'Ne4pJ9cS1wBf7XmG6uTk',
});
export const DEMO_ALGEBRA1_CLASS = 'c-alg1-p1';
export const DEMO_ALGEBRA1_AFTERNOON_CLASS = 'c-alg1-p5';
export const DEMO_ALGEBRA2_CLASS = 'c-alg2-p3';

const DAY = 86_400_000;

/** The last school day at least `days` days before `now`. */
export const schoolDayBefore = (now, days) => {
  let day = now - days * DAY;
  while ([0, 6].includes(new Date(day).getDay())) day -= DAY;
  return day;
};

/**
 * The demo school's six assignments, for fixture.js to add under `&demo=1`
 * with its own assignment builder. Their sections are filled in by
 * addDemoSchoolScenario, from the compiled lessons.
 */
export const demoAssignmentShells = (now) => [
  { id: DEMO_ASSIGNMENTS.balance, title: 'Two-Step Equations on the Balance', classIds: [DEMO_ALGEBRA1_CLASS], releaseMs: now, dueMs: now + DAY, lateMs: now + 5 * DAY, instructionMs: now, folder: 'Algebra I' },
  { id: DEMO_ASSIGNMENTS.staar, title: 'Linear Equations and Functions — STAAR Review', classIds: [DEMO_ALGEBRA1_CLASS], releaseMs: now, dueMs: now + 4 * DAY, lateMs: now + 7 * DAY, instructionMs: null, folder: 'Algebra I', toolPolicy: { calculator: 'graphing' } },
  { id: DEMO_ASSIGNMENTS.practice, title: 'Two-Step Equations — Practice', classIds: [], releaseMs: null, dueMs: now + 10 * DAY, lateMs: now + 12 * DAY, instructionMs: null, folder: 'Algebra I', library: true },
  { id: DEMO_ASSIGNMENTS.threeBy3, title: '3×3 Systems: Planes & Elimination', classIds: [DEMO_ALGEBRA2_CLASS], releaseMs: now, dueMs: now + DAY, lateMs: now + 5 * DAY, instructionMs: now, folder: 'Algebra II' },
  { id: DEMO_ASSIGNMENTS.solving, title: 'Solving Linear Equations', classIds: [DEMO_ALGEBRA1_AFTERNOON_CLASS], releaseMs: now, dueMs: now + 2 * DAY, lateMs: now + 6 * DAY, instructionMs: now, folder: 'Algebra I' },
  // Last week's, closed for late work too, so its grades have been exported (demoSchoolAlgebraTwo.js).
  { id: DEMO_ASSIGNMENTS.remainder, title: 'Remainder & Factor Theorems', classIds: [DEMO_ALGEBRA2_CLASS], releaseMs: schoolDayBefore(now, 9), dueMs: schoolDayBefore(now, 6), lateMs: schoolDayBefore(now, 2), instructionMs: schoolDayBefore(now, 9), folder: 'Algebra II' },
];

/** A student at work now, moved to today's true Algebra II lesson (13 questions; its Warm-Up is 1 and 2, its Classwork 3 to 5). */
const workingOnThreeBy3 = (live, index) => {
  const place = index % 3;
  const stuck = live.currentAttempts > 0;
  return {
    assignmentId: DEMO_ASSIGNMENTS.threeBy3, assignmentTitle: '3×3 Systems: Planes & Elimination', activityRole: 'classwork',
    questionIndex: 2 + place, questionCount: 13, sectionQuestionIndex: place, sectionQuestionCount: 3,
    questionStates: `${'c'.repeat(2 + place)}${stuck ? 'x' : ''}`.padEnd(13, '.'),
    answeredCount: 2 + place + (stuck ? 1 : 0), correctCount: 2 + place,
    accuracy: stuck ? Math.round((100 * (2 + place)) / (3 + place)) : 100,
  };
};

/**
 * Only lessons with questions of their own (the owner, 2026-12-22, Q187). The harness's lessons, 23 at the demo's
 * size, all hold one set of six questions whatever their titles say: right for a test, wrong for a visitor who opens
 * two. They leave the demo school here with every record of work on them, or the gradebook would list work on lessons
 * nobody can open. `lessonIds`: the school's own lessons; one a test asks for by name (`&eb=1`) is not among them and
 * stays. The harness's own school (no `&demo=1`) keeps all of them.
 */
export const keepOnlyTheDemoLessons = (fixture, lessonIds) => {
  const kept = new Set(Object.values(DEMO_ASSIGNMENTS));
  const removed = new Set(lessonIds.filter((id) => !kept.has(id)));
  let working = 0;
  Object.entries(fixture).forEach(([path, data]) => {
    if (path.startsWith('assignments/')) {
      if (removed.has(path.split('/')[1])) delete fixture[path];
    } else if (path.startsWith('presence/')) {
      // The class is at work now: on the lesson that is really there.
      if (removed.has(data.assignmentId)) { Object.assign(data, workingOnThreeBy3(data, working)); working += 1; }
    } else if (removed.has(data.assignmentId) || removed.has(data.source?.assignmentId)) {
      delete fixture[path];
    } else if (/^grades\/[^/]+$/.test(path)) {
      Object.values(data).forEach((value) => {
        if (value && typeof value === 'object') Object.keys(value).filter((key) => removed.has(key)).forEach((key) => { delete value[key]; });
      });
    }
  });
  return fixture;
};
