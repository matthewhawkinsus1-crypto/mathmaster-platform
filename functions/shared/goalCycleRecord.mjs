/*
 * THE RECORD OF A CLASS GOAL CYCLE. Pure: no Firestore, no clock, nothing stored.
 *
 * What the class's teacher prints or saves at any point in a cycle: the process (how long the cycle ran, how many
 * students set a goal and of which kinds, the conferences held, the look backs) and where the goals stand, in plain
 * words. It is the teacher's own page: it is built in the teacher's browser from what getClassGoalProgress sent that
 * teacher, and no function stores it or sends it to anyone.
 *
 * Every number is a count of the rows it was given, and every figure names the records it was counted from. Nothing
 * says why a figure is what it is: things are shown in the order they happened.
 *
 * A copy shows no student unless the teacher chooses so each time. Without students, numbers that would point to a
 * child are left out (a class under 10, one or two students with a goal, or every student on one line), in the same
 * words as the earlier goals page.
 */
// NO IMPORTS, on purpose: this file is fetched with the goal cycle screens, and a file the first load already has
// must not have to share a name with it. Its copies of the kinds, the look back questions and the zone are held
// equal to the originals by tests/platform/goalCycleRecord.test.mjs.
const CYCLE_GOAL_KIND = Object.freeze({ SKILL: 'skill', ON_TIME: 'onTime', PATH_WEEKS: 'pathWeeks', TEST_SCORE: 'testScore' });
const GOAL_KINDS_OFFERED = Object.freeze(['skill', 'onTime', 'pathWeeks', 'testScore']);
export const RECORD_TIME_ZONE = 'America/Chicago';
export const LOOK_BACK_QUESTIONS = Object.freeze({ helped: 'What helped?', gotInTheWay: 'What got in the way?', next: 'What next?' });

/** The plan's words, as the student's own panel says them (src/platform/student/studentGoalModel.js; held equal by a test). */
export const PLAN_WHEN_WORDS = Object.freeze({
  getOneWrong: 'get one wrong',
  feelStuck: 'feel stuck',
  startPathSession: 'start a My Math Path session',
});
export const PLAN_WILL_WORDS = Object.freeze({
  workedExampleBeforeNext: 'look at a worked example before my next question (on assignments)',
  doCorrections: 'do my Corrections',
  askMyTeacher: 'use Ask my teacher',
  extraPathSession: 'do one extra Path session on this skill',
});
export const planWords = (plan = {}) => `When I ${PLAN_WHEN_WORDS[plan.when] || 'work on it'}, I will ${PLAN_WILL_WORDS[plan.will] || 'keep trying'}.`;

export const NOT_A_RATING = 'These are goals students chose for themselves. This page is not a rating, of a student or of a teacher.';
export const EVIDENCE_LINE = 'I may use this page as my own evidence for my appraisal. It is not a rating.';
export const IN_ORDER = 'Shown in the order things happened. It does not say one caused the other.';
export const TOO_FEW_STUDENTS = 'Too few students to show numbers without names.';
export const EVERY_STUDENT_ON_ONE_LINE = 'Numbers are left out because they would describe every student.';
export const OTHER_ANSWERS = 'Other answers, fewer than 3 students each';
export const NO_NAME = 'No name on file';
export const RECORD_HEADINGS = Object.freeze({
  process: 'The process', outcomes: 'Where the goals stand', lookBacks: 'Students looking back', timeline: 'In order',
  students: 'Students', sources: 'Where the figures come from', notes: 'My notes',
});
const COPY_FLOOR = 3;
const COPY_CLASS_FLOOR = 10;

export const KIND_NAME = Object.freeze({ skill: 'a skill', onTime: 'work turned in on time', pathWeeks: 'weekly Path', testScore: 'the next Test' });
export const RESULT_LABEL = Object.freeze({ reached: 'Reached', notYet: 'Not yet', nothingToCount: 'Nothing to count yet', active: 'Still running' });
const ENDED_LABEL = Object.freeze({ teacher: 'Ended at a conference', student: 'Changed by the student' });

const many = (count, one, more = `${one}s`) => `${count} ${count === 1 ? one : more}`;
const newestGoal = (student) => student.goals[student.goals.length - 1] || null;

/** The day an instant falls on, as the record prints it. An end is shown as its last day, not the midnight after. */
export const recordDay = (instant) => new Date(Number(instant)).toLocaleDateString('en-US', { timeZone: RECORD_TIME_ZONE, month: 'short', day: 'numeric', year: 'numeric' });
const lastDay = (instant) => recordDay(Number(instant) - 60 * 1000);
const cycleStop = (cycle) => Number(cycle.closedAt) || Number(cycle.endsAt);

/** The counts of one class's cycle, from its rows (getClassGoalProgress): { studentsInClass, students: [{ goals }] }. */
export const progressTotals = ({ studentsInClass = 0, students = [] } = {}) => {
  const goals = students.flatMap((student) => student.goals);
  const conferences = goals.flatMap((goal) => goal.conferences || []);
  const newest = students.map(newestGoal).filter(Boolean);
  const standing = (status) => newest.filter((goal) => goal.status === status).length;
  return {
    studentsInClass,
    withGoal: newest.length,
    goalsSet: goals.length,
    byKind: Object.fromEntries(GOAL_KINDS_OFFERED.map((kind) => [kind, goals.filter((goal) => goal.kind === kind).length])),
    conferences: conferences.length,
    studentsConferred: students.filter((student) => student.goals.some((goal) => (goal.conferences || []).length)).length,
    planChanges: conferences.filter((conference) => conference.agreed === 'changePlan').length,
    newGoals: conferences.filter((conference) => conference.agreed === 'newGoal').length,
    lookBacks: students.filter((student) => student.goals.some((goal) => goal.lookBack)).length,
    outcomes: { reached: standing('reached'), notYet: standing('notYet'), nothingToCount: standing('nothingToCount'), running: standing('active') },
  };
};

/** A goal in the student's own words, as they chose it. */
export const goalSentence = (goal) => {
  if (goal.kind === CYCLE_GOAL_KIND.ON_TIME) return goal.aim === 'allButOne' ? 'Turn in all my work on time, except one piece' : 'Turn in all my work on time';
  if (goal.kind === CYCLE_GOAL_KIND.PATH_WEEKS) return goal.aim === 'allButOne' ? 'Finish my weekly Path every week but one' : 'Finish my weekly Path every week';
  if (goal.kind === CYCLE_GOAL_KIND.TEST_SCORE) return `Score ${goal.aim} or more on my next Test`;
  return goal.target === 'mastered' ? `Reach Mastered on ${goal.standard}` : `Move up one level on ${goal.standard}`;
};

/** A figure in one plain sentence. It says what the records hold, never why. */
export const figureSentence = (figure) => {
  if (!figure) return '';
  if (figure.incomplete) return 'There is more work on record than this page counts, so no figure is shown.';
  if (figure.kind === CYCLE_GOAL_KIND.ON_TIME) {
    if (!figure.due) return 'No work has come due yet.';
    return `${figure.onTime} of ${many(figure.due, 'piece')} of work due ${figure.due === 1 ? 'was' : 'were'} turned in on time.`;
  }
  if (figure.kind === CYCLE_GOAL_KIND.PATH_WEEKS) {
    if (!figure.weeks) return 'No weekly Path has come due yet.';
    return `${figure.hit} of ${many(figure.weeks, 'weekly Path')} ${figure.weeks === 1 ? 'was' : 'were'} finished.`;
  }
  if (figure.kind === CYCLE_GOAL_KIND.TEST_SCORE) {
    return figure.score === null || figure.score === undefined ? 'No Test has been given back yet.' : `Scored ${figure.score} on the next Test.`;
  }
  return `Started at ${figure.started || 'no level'}. Now at ${figure.now || 'no level'}.`;
};

export const resultLabel = (goal) => RESULT_LABEL[goal.status] || ENDED_LABEL[goal.endedBy] || 'Ended';

/** Why a copy without students has no numbers, in the words it says instead; null when it has them. */
export const recordWithoutNumbers = (totals) => {
  if (!totals.withGoal) return null;
  if (totals.studentsInClass < COPY_CLASS_FLOOR || totals.withGoal < COPY_FLOOR) return TOO_FEW_STUDENTS;
  return Object.values(totals.outcomes).includes(totals.studentsInClass) ? EVERY_STUDENT_ON_ONE_LINE : null;
};

const lengthLine = (cycle) => {
  const weeks = many(Number(cycle.settings?.weeks) || 0, 'week');
  if (cycle.state !== 'ended') return `The cycle is planned for ${weeks} and is still running.`;
  return cycle.closedAt ? `The cycle was planned for ${weeks} and was closed on ${recordDay(cycle.closedAt)}.` : `The cycle ran ${weeks}.`;
};

const processLines = (cycle, totals) => {
  const lines = [lengthLine(cycle)];
  if (!totals.withGoal) return [...lines, 'No student has set a goal yet.'];
  lines.push(`${totals.withGoal} of ${many(totals.studentsInClass, 'student')} set a goal.${totals.goalsSet > totals.withGoal ? ` ${totals.goalsSet} goals were set in all.` : ''}`);
  const kinds = GOAL_KINDS_OFFERED.filter((kind) => totals.byKind[kind] > 0).sort((a, b) => totals.byKind[b] - totals.byKind[a]);
  lines.push(`Goals by kind: ${kinds.map((kind) => `${KIND_NAME[kind]} ${totals.byKind[kind]}`).join(', ')}.`);
  lines.push(totals.conferences ? `I held ${many(totals.conferences, 'conference')}, with ${many(totals.studentsConferred, 'student')}.` : 'I have held no conferences yet.');
  const agreed = [];
  if (totals.planChanges) agreed.push(`At ${many(totals.planChanges, 'conference')} we changed the plan.`);
  if (totals.newGoals) agreed.push(`At ${agreed.length ? totals.newGoals : many(totals.newGoals, 'conference')} we agreed to set a new goal.`);
  if (agreed.length) lines.push(agreed.join(' '));
  lines.push(totals.lookBacks ? `${many(totals.lookBacks, 'student')} looked back on their goal.` : 'No student has looked back on a goal yet.');
  return lines;
};

const outcomeLines = (totals) => [
  ['reached', totals.outcomes.reached], ['notYet', totals.outcomes.notYet], ['nothingToCount', totals.outcomes.nothingToCount], ['active', totals.outcomes.running],
].filter(([, count]) => count > 0).map(([status, count]) => `${RESULT_LABEL[status]}: ${many(count, 'student')}`);

/** Each look back question with the answers three or more students gave; the rest are named only as "other". */
const lookBackTallies = (students) => {
  const given = students.flatMap((student) => student.goals.filter((goal) => goal.lookBack).map((goal) => ({ studentId: student.studentId, lookBack: goal.lookBack })));
  if (!given.length) return [];
  return Object.entries(LOOK_BACK_QUESTIONS).map(([key, question]) => {
    // The answers as the students gave them, each with the label the server sent.
    const answers = new Map();
    for (const { studentId, lookBack } of given) {
      const answer = lookBack[key];
      if (!answer?.value) continue;
      const entry = answers.get(answer.value) || { label: answer.label, students: new Set() };
      entry.students.add(studentId);
      answers.set(answer.value, entry);
    }
    const counts = [...answers.values()].map(({ label, students: who }) => ({ label, count: who.size }));
    return {
      question,
      lines: counts.filter(({ count }) => count >= COPY_FLOOR).sort((a, b) => (b.count - a.count) || a.label.localeCompare(b.label)).map(({ label, count }) => `${label}: ${many(count, 'student')}`),
      other: counts.some(({ count }) => count < COPY_FLOOR) ? OTHER_ANSWERS : null,
    };
  });
};

/** What happened, by day, oldest first: counts only. */
const timelineOf = (cycle, students) => {
  const days = new Map();
  const at = (instant, part, { end = false } = {}) => {
    const key = Number(instant) - (end ? 60 * 1000 : 0);
    const day = recordDay(key);
    const entry = days.get(day) || { day, first: key, started: 0, ended: 0, goals: 0, conferences: 0, lookBacks: 0 };
    entry[part] += 1;
    entry.first = Math.min(entry.first, key);
    days.set(day, entry);
  };
  at(cycle.startsAt, 'started');
  if (cycle.state === 'ended') at(cycleStop(cycle), 'ended', { end: !cycle.closedAt });
  for (const goal of students.flatMap((student) => student.goals)) {
    at(goal.startsAt, 'goals');
    for (const conference of goal.conferences || []) at(conference.at, 'conferences');
    if (goal.lookBack) at(goal.lookBack.at, 'lookBacks');
  }
  return [...days.values()].sort((a, b) => a.first - b.first).map((entry) => ({
    day: entry.day,
    text: [
      entry.started ? 'The cycle started.' : null,
      entry.ended ? 'The cycle ended.' : null,
      entry.goals ? `${many(entry.goals, 'goal')} set.` : null,
      entry.conferences ? `${many(entry.conferences, 'conference')}.` : null,
      entry.lookBacks ? `${many(entry.lookBacks, 'look back')}.` : null,
    ].filter(Boolean).join(' '),
  }));
};

const initialsOf = (name) => String(name || '').split(/\s+/).filter(Boolean).map((word) => `${word[0].toUpperCase()}.`).join(' ');
const lookBackLine = (lookBack) => `${recordDay(lookBack.at)}. What helped: ${lookBack.helped.label}. What got in the way: ${lookBack.gotInTheWay.label}. What next: ${lookBack.next.label}.`;

const studentEntries = (students, { include, withNotes }) => students.filter((student) => student.goals.length).map((student) => ({
  name: include === 'initials' ? (initialsOf(student.name) || NO_NAME) : (student.name || NO_NAME),
  goals: student.goals.map((goal) => ({
    goal: goalSentence(goal),
    setOn: recordDay(goal.startsAt),
    result: resultLabel(goal),
    figure: figureSentence(goal.figure),
    conferences: (goal.conferences || []).map((conference) => `${recordDay(conference.at)}: ${conference.agreedLabel}${withNotes && conference.note ? `. Note: ${conference.note}` : ''}`),
    lookBack: goal.lookBack ? lookBackLine(goal.lookBack) : null,
  })),
}));

/**
 * Everything on the record. `include`: 'no' (always the starting choice), 'initials' or 'names'; `withNotes` puts
 * the teacher's own conference notes beside each conference, and only on a copy with students; `notes` is what the
 * teacher types on the page itself (not stored). Null where the class has no cycle.
 */
export const cycleRecord = (progress, { classLabel = '', include = 'no', withNotes = false, notes = '' } = {}) => {
  const { cycle, students = [] } = progress || {};
  if (!cycle) return null;
  const totals = progressTotals(progress);
  const withStudents = include === 'initials' || include === 'names';
  const withoutNumbers = withStudents ? null : recordWithoutNumbers(totals);
  const timeline = withoutNumbers ? [] : timelineOf(cycle, students);
  return {
    title: `Goal cycle ${cycle.number}: ${classLabel}`,
    dates: `${recordDay(cycle.startsAt)} to ${cycle.closedAt ? recordDay(cycle.closedAt) : lastDay(cycle.endsAt)}`,
    notARating: NOT_A_RATING,
    withoutNumbers,
    process: withoutNumbers ? [lengthLine(cycle)] : processLines(cycle, totals),
    outcomes: withoutNumbers ? [] : outcomeLines(totals),
    lookBacks: withoutNumbers ? [] : lookBackTallies(students),
    inOrder: timeline.length ? IN_ORDER : null,
    timeline,
    students: withStudents ? studentEntries(students, { include, withNotes: withNotes === true }) : [],
    sources: withoutNumbers ? [] : [...new Set(students.flatMap((student) => student.goals).map((goal) => goal.figure?.source).filter(Boolean))].sort(),
    notes: String(notes || '').trim(),
    evidence: EVIDENCE_LINE,
  };
};

/** The record as plain text, to save: the same lines in the same order as the printed page. */
export const recordAsText = (page) => {
  if (!page) return '';
  const section = (heading, lines) => (lines.length ? ['', heading, ...lines] : []);
  return [
    page.title,
    page.dates,
    '',
    page.notARating,
    ...(page.withoutNumbers ? ['', page.withoutNumbers] : []),
    ...section(RECORD_HEADINGS.process, page.process),
    ...section(RECORD_HEADINGS.outcomes, page.outcomes),
    ...section(RECORD_HEADINGS.lookBacks, page.lookBacks.flatMap((entry) => [entry.question, ...entry.lines.map((line) => `  ${line}`), ...(entry.other ? [`  ${entry.other}`] : [])])),
    ...section(RECORD_HEADINGS.timeline, page.timeline.length ? [page.inOrder, ...page.timeline.map((entry) => `${entry.day}: ${entry.text}`)] : []),
    ...section(RECORD_HEADINGS.students, page.students.flatMap((student) => [
      student.name,
      ...student.goals.flatMap((goal) => [
        `  Goal: ${goal.goal}. Set ${goal.setOn}. ${goal.result}.`,
        ...(goal.figure ? [`  ${goal.figure}`] : []),
        ...goal.conferences.map((line) => `  Conference, ${line}`),
        ...(goal.lookBack ? [`  Looking back, ${goal.lookBack}`] : []),
      ]),
    ])),
    ...section(RECORD_HEADINGS.sources, page.sources),
    ...section(RECORD_HEADINGS.notes, page.notes ? [page.notes] : []),
    '',
    page.evidence,
  ].join('\n');
};
