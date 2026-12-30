/*
 * firebase/functions for a harness WITH STUDENT GOALS: this folder's fake, and the three callables the student's My goal
 * panel asks (suggestMyGoals, setMyGoal, getMyGoal) in front of it. Every other callable goes to fakeFunctions.js as
 * before, so nothing there changes. Used by studentGoals.vite.config.mjs.
 *
 * The answers are the server's own rule (functions/shared/studentGoals.mjs) over one made-up record, the same for every
 * synthetic student: which skills are offered, what is refused, when a goal ends, how a past one is shown. A goal set
 * here is kept in this tab (sessionStorage), by student, so a reload shows it; `?reset=1` starts again.
 *
 * The teacher's goal evidence page asks a fourth, getGoalEvidenceReport. ITS ANSWER IS THE SAME MADE-UP CLASS for every teacher
 * and every class: the twelve students below, who are not in the harness's school, never its own students or the goals set in
 * the student's panel. The page is the real one and so is the rule that counts; only the class is invented.
 *
 * `&goals=running` starts the student with a goal under way, `&goals=past` with one running and three ended.
 */
import { assignmentEvidence, buildGoalEvidence, evidenceDates, evidenceGoals } from '../../../functions/shared/goalEvidence.mjs';
import { MASTERY_STATUS_CODE } from '../../../functions/shared/masteryHistory.mjs';
import { buildGoalRecord, goalChoiceProblem, goalHasEnded, goalLastWeek, publicGoal, suggestGoals, validateGoalInput } from '../../../functions/shared/studentGoals.mjs';
import { httpsCallable as harnessCallable } from './fakeFunctions.js';

export * from './fakeFunctions.js';

const DAY = 86400000;
const profile = (estimate, events, dok) => ({
  mastery: { estimate }, accumulator: { effectiveWeight: events }, dimensions: { eligibleGradeLevelEvents: events, independentSuccesses: 1, dokRepresented: dok },
});
const PROFILES = { 'A.3C': profile(62, 8, [1, 2]), 'A.5A': profile(65, 5, [2, 3]), 'A.2B': profile(30, 6, [1, 2]) };
const tries = (code, count, right) => Array.from({ length: count }, (_, index) => ({
  codes: [code], correct: index < right, onOwn: index < right, source: 'assignment', occurredAt: Date.now() - DAY - index,
}));
const facts = () => [...tries('A.3C', 8, 5), ...tries('A.5A', 4, 2), ...tries('A.2B', 6, 1)];

const params = new URLSearchParams(window.location.search);
const studentId = params.get('studentId') || '910002';
const KEY = `mm-harness-goals:${studentId}`;
const record = ({ standard, target = 'oneLevel', when = 'getOneWrong', will = 'askMyTeacher', daysAgo }) => buildGoalRecord({
  studentId, classId: 'harness', choice: { standard, kind: 'skill', target, plan: { when, will }, ownWords: '' }, profiles: PROFILES, now: Date.now() - daysAgo * DAY,
});
const started = () => {
  const running = [{ id: 'running', ...record({ standard: 'A.5A', target: 'mastered', daysAgo: 4 }) }];
  if (params.get('goals') === 'running') return running;
  if (params.get('goals') !== 'past') return [];
  return [...running, ...['reached', 'movedUp', 'notYet'].map((status, index) => ({ id: status, ...record({ standard: 'A.3C', target: index === 1 ? 'mastered' : 'oneLevel', daysAgo: 40 + 30 * index }), status }))];
};
const read = () => {
  if (params.get('reset') && !window.__mmGoalsReset) { window.__mmGoalsReset = true; sessionStorage.removeItem(KEY); }
  const kept = sessionStorage.getItem(KEY);
  if (kept) return JSON.parse(kept);
  const goals = started();
  sessionStorage.setItem(KEY, JSON.stringify(goals));
  return goals;
};
const refuse = (code, message) => { throw Object.assign(new Error(message), { code: `functions/${code}` }); };
const shown = (goal) => publicGoal({ id: goal.id, goal, current: { status: 'Developing' }, week: { tries: 7, right: 5, onOwn: 4, withHelp: 1 } });
const runningIn = (goals) => goals.find((goal) => !goalHasEnded(goal, Date.now())) || null;

// [name, skill, days since the goal was set, its level at the end (null: still running)]. Invented; nobody of the harness's school.
export const MADE_UP_CLASS = [
  ['Wrenna Oduya', 'A.3C', 45, 'Secure'], ['Tobiah Lindqvist', 'A.3C', 44, 'Developing'], ['Ximena Farrow', 'A.3C', 44, 'Secure'], ['Idris Kowalczyk', 'A.3C', 43, 'Mastered'],
  ['Saoirse Whitlock', 'A.5A', 42, 'Secure'], ['Caspian Reyes-Holt', 'A.5A', 42, 'Developing'], ['Anneliese Tran', 'A.5A', 40, 'Developing'],
  ['Bodhi Marchetti', 'A.5A', 9, null], ['Leocadia Nwosu', 'A.3C', 8, null], ['Fintan Abara', 'A.2B', 41, 'Developing'],
  ['Marisol Vantongeren', null], ['Quillon Desrosiers', null],
];
const MADE_UP_WORK = [['Slope from tables', 'A.3C', 32], ['Graphs that tell a story', 'A.3C', 21], ['Two-step equations', 'A.5A', 27]];
const goalReport = ({ classId, from, to }) => {
  const now = Date.now();
  const students = MADE_UP_CLASS.map(([displayName], index) => ({ id: `made-up-${index + 1}`, displayName, classId }));
  const levels = {};
  const set = MADE_UP_CLASS.flatMap(([, standard, daysAgo, level], index) => {
    if (!standard) return [];
    const goal = { ...record({ standard, daysAgo }), id: `made-up-goal-${index + 1}`, studentId: students[index].id, classId };
    if (level) levels[goal.studentId] = { weeks: { [goalLastWeek(goal)]: { skills: { [standard]: [70, MASTERY_STATUS_CODE[level]] } } } };
    return [goal];
  });
  const dates = evidenceDates({ from, to });
  if (!dates.ok) refuse('invalid-argument', dates.message);
  return { success: true, classId, ...buildGoalEvidence({
    now, dates, students, goals: evidenceGoals({ goals: set, students, dates }), histories: levels,
    profiles: Object.fromEntries(students.map((student) => [student.id, PROFILES])),
    assignments: MADE_UP_WORK.map(([title, standard, daysAgo], index) => assignmentEvidence({ id: `made-up-work-${index + 1}`, assignment: { title, releaseAt: new Date(now - daysAgo * DAY).toISOString(), sections: [{ questions: [{ standards: { primary: [standard] } }] }] } })),
  }) };
};

const GOAL_CALLABLES = {
  getGoalEvidenceReport: goalReport,
  getMyGoal: () => {
    const goals = read();
    const active = runningIn(goals);
    return { success: true, active: active ? shown(active) : null, past: goals.filter((goal) => goal !== active).map((goal) => publicGoal({ id: goal.id, goal })), ownWordsAllowed: false };
  },
  suggestMyGoals: () => ({ success: true, ...suggestGoals({ profiles: PROFILES, facts: facts() }), hasActiveGoal: Boolean(runningIn(read())), ownWordsAllowed: false }),
  setMyGoal: (data) => {
    const { ok, message, choice } = validateGoalInput(data);
    if (!ok) refuse('invalid-argument', message);
    const problem = goalChoiceProblem({ choice, profiles: PROFILES, facts: facts() });
    if (problem) refuse('invalid-argument', problem);
    const goals = read();
    if (runningIn(goals)) refuse('failed-precondition', 'You already have a goal in this class.');
    const goal = { id: `goal-${goals.length}`, ...buildGoalRecord({ studentId, classId: 'harness', choice, profiles: PROFILES, now: Date.now() }) };
    sessionStorage.setItem(KEY, JSON.stringify([goal, ...goals]));
    return { success: true, goal: publicGoal({ id: goal.id, goal }) };
  },
};

export const httpsCallable = (functions, name) => (Object.hasOwn(GOAL_CALLABLES, name)
  ? async (data) => { window.__mmGoalCalls = [...(window.__mmGoalCalls || []), name]; return { data: GOAL_CALLABLES[name](data || {}) }; }
  : harnessCallable(functions, name));
