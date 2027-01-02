/*
 * firebase/functions for a harness WITH GOAL CYCLES: the seven goal cycle callables answered in this tab, in front of
 * the student goals fake (goalFunctions.js), which answers everything else as before. Used by
 * goalCycles.vite.config.mjs, for the checks of the cycle screens inside the new student view and the new teacher view
 * (tests/browser/cycleGoalNewView.mjs, tests/browser/classGoalCycleNewTeacherView.mjs).
 *
 * WHAT IS REAL AND WHAT IS NOT. The screens are the real ones. What is accepted, refused, built and sent is the
 * server's own pure rule (functions/shared/goalCycles.mjs, goalKinds.mjs, goalConferring.mjs). The people are
 * invented and so are the figures: ONE MADE-UP CLASS, the same for every teacher and every class of the harness, and
 * one made-up figure for each kind of goal. Who may ask is not decided here; the functions decide that, and
 * tests/integration/goal*.test.mjs and tests/browser/goalCycleJourney.mjs hold it. Goals on a skill are offered no
 * skills here (the class's made-up cycle leaves that kind off).
 *
 * Kept in this tab (sessionStorage), so a reload shows it; `?reset=1` starts again. `&cycle=none` starts with no
 * cycle, `&cycle=lookingBack` in a cycle's last days, `&cycle=goal` with the student's goal already set and a
 * conference on it; otherwise a cycle is running and the student has no goal yet.
 */
import { CHECK_IN_TYPE, CONFERENCE_AGREED, CONFERENCE_AGREED_LABEL, CONFERENCE_NOTE_MAX, buildConferenceRecord, buildReflectionRecord, publicConference, publicReflection,
  reflectionChoices, reflectionOpen, validateConference, validateReflection } from '../../../functions/shared/goalConferring.mjs';
import { GOAL_CYCLE_STATE, GOAL_CYCLE_STATUS, applyCycleSettingChanges, buildCycleRecord, cycleSettingsList, cycleState, defaultCycleSettings, normalizeCycleSettings, publicCycle } from '../../../functions/shared/goalCycles.mjs';
import { FIGURE_SOURCE, GOAL_AIMS, buildCycleGoalRecord, publicCycleGoal, validateCycleGoalChoice } from '../../../functions/shared/goalKinds.mjs';
import { PLAN_WHEN, PLAN_WILL } from '../../../functions/shared/studentGoals.mjs';
import { MADE_UP_CLASS, httpsCallable as goalsCallable } from './goalFunctions.js';

export * from './goalFunctions.js';

const DAY = 86400000;
const params = new URLSearchParams(window.location.search);
const me = params.get('studentId') || '910002';
const KEY = 'mm-harness-goal-cycles';
const KINDS = ['onTime', 'pathWeeks', 'testScore'];
const PLAN = { when: 'getOneWrong', will: 'askMyTeacher' };
const FIGURES = {
  onTime: { kind: 'onTime', due: 3, onTime: 2, late: 1, notFinished: 0, source: FIGURE_SOURCE.onTime },
  pathWeeks: { kind: 'pathWeeks', weeks: 1, hit: 1, source: FIGURE_SOURCE.pathWeeks },
  testScore: { kind: 'testScore', score: null, source: FIGURE_SOURCE.testScore },
};
const refuse = (code, message) => { throw Object.assign(new Error(message), { code: `functions/${code}` }); };
const classmates = MADE_UP_CLASS.map(([name], index) => ({ studentId: `made-up-${index + 1}`, name }));

/** A cycle started `daysAgo` days ago that is in the wanted state today, as the store builds it. */
const cycleStarted = (want, number = 1) => {
  const settings = { ...defaultCycleSettings(), kinds: KINDS, weeks: want === GOAL_CYCLE_STATE.LOOKING_BACK ? 2 : 4, reflectionOpensDaysBefore: want === GOAL_CYCLE_STATE.LOOKING_BACK ? 7 : 3 };
  for (let daysAgo = 8; daysAgo <= 13; daysAgo += 1) {
    const cycle = buildCycleRecord({ classId: 'harness', teacherEmail: 'teacher@example.test', number, settings, now: Date.now() - daysAgo * DAY });
    if (cycleState(cycle, Date.now()) === want) return { id: `harness__${number}`, ...cycle };
  }
  throw new Error(`no start day puts a cycle in ${want} today`);
};
const goalOf = (studentId, cycle, choice, daysAgo, id) => ({ id, ...buildCycleGoalRecord({ studentId, classId: 'harness', cycleId: cycle.id, choice: { plan: PLAN, ...choice }, start: null, now: Date.now() - daysAgo * DAY, endsAt: cycle.endsAt, teacherEmails: [] }) });
const started = () => {
  const how = params.get('cycle');
  if (how === 'none') return { cycles: [], goals: [], checkIns: [] };
  const cycle = cycleStarted(how === 'lookingBack' ? GOAL_CYCLE_STATE.LOOKING_BACK : GOAL_CYCLE_STATE.RUNNING);
  const choices = [{ kind: 'onTime', aim: 'all' }, { kind: 'pathWeeks', aim: 'all' }, { kind: 'testScore', aim: 80 }, { kind: 'onTime', aim: 'allButOne' }, { kind: 'pathWeeks', aim: 'allButOne' }, { kind: 'onTime', aim: 'all' }, { kind: 'testScore', aim: 70 }];
  const goals = choices.map((choice, index) => goalOf(classmates[index].studentId, cycle, choice, 7, `made-up-cycle-goal-${index + 1}`));
  const checkIns = [buildConferenceRecord({ goalId: goals[0].id, goal: goals[0], number: 1, conference: { agreed: 'keepGoing', plan: null, note: 'Made-up note.' }, figure: FIGURES.onTime, teacherEmail: 'teacher@example.test', now: Date.now() - 2 * DAY })];
  if (how === 'goal' || how === 'lookingBack') {
    const mine = goalOf(me, cycle, { kind: 'onTime', aim: 'all' }, 6, 'my-cycle-goal');
    goals.push(mine);
    checkIns.push(buildConferenceRecord({ goalId: mine.id, goal: mine, number: 1, conference: { agreed: 'keepGoing', plan: null, note: 'Made-up note the student must never see.' }, figure: FIGURES.onTime, teacherEmail: 'teacher@example.test', now: Date.now() - DAY }));
  }
  return { cycles: [cycle], goals, checkIns };
};
const read = () => {
  if (params.get('reset') && !window.__mmGoalCyclesReset) { window.__mmGoalCyclesReset = true; sessionStorage.removeItem(KEY); }
  const kept = sessionStorage.getItem(KEY);
  if (kept) return JSON.parse(kept);
  const state = started();
  sessionStorage.setItem(KEY, JSON.stringify(state));
  return state;
};
const write = (state) => sessionStorage.setItem(KEY, JSON.stringify(state));

const openIn = (state) => state.cycles.find((cycle) => cycleState(cycle, Date.now()) !== GOAL_CYCLE_STATE.ENDED) || null;
const newestFirst = (state) => [...state.cycles].sort((a, b) => b.number - a.number);
const teacherCycle = (cycle) => ({ id: cycle.id, number: cycle.number, startsAt: cycle.startsAt, endsAt: cycle.endsAt, closedAt: cycle.closedAt || null, state: cycleState(cycle, Date.now()), settings: normalizeCycleSettings(cycle.settings) });
const teacherView = (state) => {
  const open = openIn(state);
  const list = newestFirst(state);
  return { success: true, classId: 'harness', cycle: open ? teacherCycle(open) : null, nextSettings: normalizeCycleSettings(list[0]?.settings), settingsList: cycleSettingsList(), past: list.filter((cycle) => cycle !== open).map(teacherCycle) };
};
const standing = (goal) => publicCycleGoal({ id: goal.id, goal, figure: FIGURES[goal.kind] });
const checkInsOf = (state, goalId) => ({
  conferences: state.checkIns.filter((entry) => entry.goalId === goalId && entry.type === CHECK_IN_TYPE.CONFERENCE).sort((a, b) => a.number - b.number),
  reflection: state.checkIns.find((entry) => entry.goalId === goalId && entry.type === CHECK_IN_TYPE.REFLECTION) || null,
});
const goalsIn = (state, cycle, studentId) => state.goals.filter((goal) => goal.cycleId === cycle.id && goal.studentId === studentId).sort((a, b) => a.startsAt - b.startsAt);

const studentView = (state) => {
  const open = openIn(state);
  const shown = open || newestFirst(state)[0] || null;
  if (!shown) return { success: true, cycle: null, goal: null, earlier: [], choices: null };
  const cycle = publicCycle({ id: shown.id, cycle: shown, now: Date.now() });
  const mine = goalsIn(state, shown, me);
  const withCheckIns = (goal) => {
    const { conferences, reflection } = checkInsOf(state, goal.id);
    const isOpen = reflectionOpen({ goal: { status: goal.status }, cycleState: cycle.state });
    return { ...standing(goal), conferences: conferences.map((entry) => publicConference(entry)), lookBack: { open: isOpen, mine: reflection ? publicReflection(reflection) : null, choices: isOpen ? reflectionChoices() : null } };
  };
  const running = mine.filter((goal) => goal.status === 'active').pop() || null;
  const latest = running || mine[mine.length - 1] || null;
  const settings = normalizeCycleSettings(shown.settings);
  const mayChangeAlone = settings.studentMayChangeAlone === true && !mine.some((goal) => goal.endedBy === 'student');
  const kinds = settings.kinds.filter((kind) => GOAL_AIMS[kind]);
  return {
    success: true, cycle, goal: latest ? withCheckIns(latest) : null, earlier: mine.filter((goal) => goal !== latest).map(withCheckIns),
    choices: open && (!running || mayChangeAlone) ? { kinds, aims: Object.fromEntries(kinds.map((kind) => [kind, [...GOAL_AIMS[kind]]])) } : null,
  };
};

const CYCLE_CALLABLES = {
  getClassGoalCycle: () => teacherView(read()),
  saveClassGoalCycle: ({ action, changes }) => {
    const state = read();
    const open = openIn(state);
    const now = Date.now();
    if (action === 'start') {
      if (open) refuse('failed-precondition', 'This class already has a goal cycle running.');
      let settings = normalizeCycleSettings(newestFirst(state)[0]?.settings);
      if (changes) {
        const applied = applyCycleSettingChanges(settings, changes);
        if (!applied.ok) refuse('invalid-argument', applied.message);
        settings = applied.settings;
      }
      const number = state.cycles.length + 1;
      state.cycles.push({ id: `harness__${number}`, ...buildCycleRecord({ classId: 'harness', teacherEmail: 'teacher@example.test', number, settings, now }) });
    } else if (action === 'change') {
      if (!open) refuse('failed-precondition', 'No goal cycle is running for this class.');
      const applied = applyCycleSettingChanges(open.settings, changes);
      if (!applied.ok) refuse('invalid-argument', applied.message);
      // As the store does: the settings, and the end where the weeks changed.
      Object.assign(open, { settings: applied.settings, endsAt: buildCycleRecord({ classId: 'harness', teacherEmail: 'teacher@example.test', number: open.number, settings: applied.settings, now: open.startsAt }).endsAt, updatedAt: now });
    } else if (action === 'close') {
      if (!open) refuse('failed-precondition', 'No goal cycle is running for this class.');
      Object.assign(open, { status: GOAL_CYCLE_STATUS.CLOSED, closedAt: now, updatedAt: now });
    } else refuse('invalid-argument', 'Choose what to do with the cycle.');
    write(state);
    return teacherView(state);
  },
  getClassGoalProgress: ({ cycleId }) => {
    const state = read();
    const shown = cycleId ? state.cycles.find((cycle) => cycle.id === cycleId) : openIn(state) || newestFirst(state)[0] || null;
    if (cycleId && !shown) refuse('not-found', 'That goal cycle was not found.');
    const conferring = { agreed: CONFERENCE_AGREED.map((value) => ({ value, label: CONFERENCE_AGREED_LABEL[value] })), planWhen: [...PLAN_WHEN], planWill: [...PLAN_WILL], noteMax: CONFERENCE_NOTE_MAX };
    if (!shown) return { success: true, classId: 'harness', cycle: null, studentsInClass: classmates.length, students: [], goalsOfStudentsNotInClass: 0, incomplete: false, conferring };
    const students = [...classmates].sort((a, b) => a.name.localeCompare(b.name)).map((student) => ({
      ...student,
      goals: goalsIn(state, shown, student.studentId).map((goal) => {
        const { conferences, reflection } = checkInsOf(state, goal.id);
        return { ...standing(goal), endedBy: goal.endedBy || null, conferences: conferences.map((entry) => publicConference(entry, { forTeacher: true })), lookBack: reflection ? publicReflection(reflection) : null };
      }),
    }));
    return { success: true, classId: 'harness', cycle: teacherCycle(shown), studentsInClass: classmates.length, students, goalsOfStudentsNotInClass: 0, incomplete: false, conferring };
  },
  conferOnClassGoal: ({ studentId, agreed, plan, note }) => {
    const state = read();
    const open = openIn(state);
    if (!open) refuse('failed-precondition', 'No goal cycle is running for this class.');
    const goal = goalsIn(state, open, studentId).filter((entry) => entry.status === 'active').pop();
    if (!goal) refuse('not-found', 'This student has no goal running in this cycle.');
    const checked = validateConference({ agreed, plan, note }, { notesOn: normalizeCycleSettings(open.settings).conferenceNotes === true });
    if (!checked.ok) refuse('invalid-argument', checked.message);
    const now = Date.now();
    const record = buildConferenceRecord({ goalId: goal.id, goal, number: checkInsOf(state, goal.id).conferences.length + 1, conference: checked.conference, figure: FIGURES[goal.kind], teacherEmail: 'teacher@example.test', now });
    state.checkIns.push(record);
    if (checked.conference.agreed === 'changePlan') Object.assign(goal, { plan: checked.conference.plan, updatedAt: now });
    if (checked.conference.agreed === 'newGoal') Object.assign(goal, { status: 'ended', endedBy: 'teacher', endedAt: now, updatedAt: now });
    write(state);
    return { success: true, classId: 'harness', conference: publicConference(record, { forTeacher: true }) };
  },
  getMyGoalCycle: () => studentView(read()),
  setMyCycleGoal: (data) => {
    const state = read();
    const open = openIn(state);
    if (!open) refuse('failed-precondition', 'Your class has no goal cycle running.');
    const settings = normalizeCycleSettings(open.settings);
    const checked = validateCycleGoalChoice(data, { kinds: settings.kinds });
    if (!checked.ok) refuse('invalid-argument', checked.message);
    const mine = goalsIn(state, open, me);
    const running = mine.filter((goal) => goal.status === 'active').pop();
    const now = Date.now();
    if (running) {
      if (!(settings.studentMayChangeAlone === true && !mine.some((goal) => goal.endedBy === 'student'))) refuse('failed-precondition', 'You already have a goal in this cycle. To change it, talk with your teacher.');
      Object.assign(running, { status: 'ended', endedBy: 'student', endedAt: now, updatedAt: now });
    }
    const goal = goalOf(me, open, checked.choice, 0, `my-cycle-goal-${mine.length + 1}`);
    state.goals.push(goal);
    write(state);
    return { success: true, goal: standing(goal) };
  },
  reflectOnMyGoal: (data) => {
    const state = read();
    const shown = openIn(state) || newestFirst(state)[0];
    // As the store does: the goal may be named; the rest is the three choices.
    const { goalId = null, ...choices } = data;
    const checked = validateReflection(choices);
    if (!checked.ok) refuse('invalid-argument', checked.message);
    const open = shown ? goalsIn(state, shown, me).filter((entry) => reflectionOpen({ goal: entry, cycleState: cycleState(shown, Date.now()) })) : [];
    const goal = goalId === null ? open[open.length - 1] : open.find((entry) => entry.id === goalId);
    if (!goal) refuse('failed-precondition', 'You can look back on your goal when it ends.');
    const record = buildReflectionRecord({ goalId: goal.id, goal, reflection: checked.reflection, now: Date.now() });
    state.checkIns = [...state.checkIns.filter((entry) => !(entry.goalId === goal.id && entry.type === CHECK_IN_TYPE.REFLECTION)), record];
    write(state);
    return { success: true, goalId: goal.id, reflection: publicReflection(record) };
  },
};

export const httpsCallable = (functions, name) => (Object.hasOwn(CYCLE_CALLABLES, name)
  ? async (data) => { window.__mmGoalCalls = [...(window.__mmGoalCalls || []), name]; return { data: CYCLE_CALLABLES[name](data || {}) }; }
  : goalsCallable(functions, name));
