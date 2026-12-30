// Stands in for src/services/studentGoalService.js in the My goal panel's browser check: the three calls, answered from
// the server's own rule (functions/shared/studentGoals.mjs) over a synthetic record. Every call is counted, so the check
// can say that a teacher's view made none.
import { buildGoalRecord, publicGoal, suggestGoals, validateGoalInput } from '../../functions/shared/studentGoals.mjs';

const profile = (estimate, events, dok) => ({
  mastery: { estimate }, accumulator: { effectiveWeight: events }, dimensions: { eligibleGradeLevelEvents: events, independentSuccesses: 1, dokRepresented: dok },
});
const PROFILES = { 'A.3C': profile(62, 5, [1, 2]), 'A.5A': profile(65, 5, [2, 3]), 'A.2B': profile(30, 6, [1, 2]) };
const now = Date.now();
const tries = (code, count, right) => Array.from({ length: count }, (_, index) => ({ codes: [code], correct: index < right, onOwn: true, source: 'assignment', occurredAt: now - index }));
const FACTS = [...tries('A.3C', 8, 5), ...tries('A.5A', 4, 2), ...tries('A.2B', 6, 1)];
const DAY = 86400000;

const state = { calls: [], goals: {}, past: {}, failNext: null, slow: 60, ownWordsAllowed: false };
window.__mmGoals = state;
const answered = async (name, studentId, run) => {
  state.calls.push(name);
  await new Promise((resolve) => { setTimeout(resolve, state.slow); });
  const failing = state.failNext;
  state.failNext = null;
  if (failing) throw Object.assign(new Error(failing.message), { code: `functions/${failing.code}` });
  return run();
};
// Kept as the panel would be told: the student is the page's, not an argument of the call.
const student = () => window.__mmGoalStudent;
const make = (request, startsAt) => publicGoal({
  id: `g-${startsAt}`, goal: buildGoalRecord({ studentId: student(), classId: 'c1', choice: validateGoalInput(request).choice, profiles: PROFILES, now: startsAt }),
  current: { status: 'Developing' }, week: { tries: 7, right: 5, onOwn: 4, withHelp: 1 },
});
state.runGoal = () => { state.goals[student()] = make({ standard: 'A.5A', kind: 'skill', target: 'mastered', plan: { when: 'getOneWrong', will: 'workedExampleBeforeNext' } }, now - 3 * DAY); };
state.pastGoals = () => {
  state.past[student()] = ['reached', 'movedUp', 'notYet', 'switched'].map((status, index) => ({
    ...make({ standard: 'A.3C', kind: 'skill', target: 'oneLevel', plan: { when: 'feelStuck', will: 'askMyTeacher' } }, now - (40 + 30 * index) * DAY), id: `p${index}`, status,
  }));
};

export const fetchMyGoals = (studentId) => answered('getMyGoal', studentId, () => ({ active: state.goals[student()] || null, past: state.past[student()] || [], ownWordsAllowed: state.ownWordsAllowed }));
export const fetchGoalSuggestions = () => answered('suggestMyGoals', null, () => ({ ...suggestGoals({ profiles: PROFILES, facts: FACTS }), hasActiveGoal: false }));
export const setMyGoal = (request) => answered('setMyGoal', null, () => { state.goals[student()] = make(request, Date.now()); return state.goals[student()]; });
