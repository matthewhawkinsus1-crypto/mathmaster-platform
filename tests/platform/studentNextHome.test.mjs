// THE NEW STUDENT VIEW'S HOME (the student view build, slice 4): what it says
// (src/platform/student/nextView/studentNextHome.js) and what it draws
// (src/components/student/next/StudentNextHome.jsx).
//
// One student's week from the REAL models (fixtures/studentTodayScreens.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { ASSIGNMENTS, CLASS_ID, NOW, STUDENT_ID, buildScreens, inHours } from './fixtures/studentTodayScreens.mjs';
import { resolveNextAction } from '../../src/studentDashboardModel.js';
import { buildWaysToRaise, countWaysToRaise } from '../../src/platform/student/waysToRaiseModel.js';
import { openLatePassWindows } from '../../src/platform/rewards/latePassCandidates.js';
import { evaluateWeeklyGoalProgress } from '../../src/platform/path/weeklyPathGoal.js';
import { buildNextAssignments } from '../../src/platform/student/nextView/studentNextWork.js';
import { nextHomeAction, nextHomeGrade, nextHomePath, nextHomeRows, nextHomeWays, otherLiveWork } from '../../src/platform/student/nextView/studentNextHome.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const week = buildScreens();
const todayByAssignment = Object.fromEntries(week.dashboard.allEntries.map((entry) => [entry.assignment.id, entry]));
const ways = buildWaysToRaise({
  gradeCenter: week.gradeCenter, todayByAssignment, nowValue: NOW,
  recoverySummariesByAssignment: { recovery: [{ section: 'dol', state: 'unlocked', label: 'Exit ticket Recovery', endsAtMs: null }] },
});
const toDo = buildNextAssignments({ dashboard: week.dashboard, gradeCenter: week.gradeCenter, nowValue: NOW }).tabs[0].entries;

// The live windows in the shape buildStudentDashboardModel gives Home.
const assignmentOf = (id) => ASSIGNMENTS.find((entry) => entry.id === id);
const live = (id, minutes = 8) => ({ assignment: assignmentOf(id), state: { status: 'active', endsAt: new Date(NOW + minutes * 60e3), questionIndices: [0, 1, 2] }, questionIndices: [0, 1, 2], records: [{ status: 'correct' }, {}, {}] });
const liveWeek = { ...week.dashboard, nowValue: NOW, activeWarmups: [live('due-today'), live('past-due')], activeDols: [] };

test('Do this next is resolveNextAction\'s, and an open Warm-Up carries its window', () => {
  const action = resolveNextAction({ dashboard: liveWeek });
  const said = nextHomeAction(action, { dashboard: liveWeek });
  assert.deepEqual([said.kind, said.headline, said.actionLabel], [action.kind, action.headline, action.actionLabel]);
  assert.equal(said.kind, 'warmup');
  assert.deepEqual(said.live, { label: 'Warm-Up open', title: 'Order of Operations', endsAt: liveWeek.activeWarmups[0].state.endsAt });
  assert.ok(said.facts.includes('3 questions'));
  assert.equal(nextHomeAction(action, { dashboard: liveWeek, hideCountdowns: true }).live.endsAt, null, 'a student who sees no countdowns is given no end to count to');
  // The other one is still there, once.
  assert.deepEqual(otherLiveWork(liveWeek, action).map((entry) => entry.assignment.id), ['past-due']);
  // Without a live window there is no bar, and the line says where Continue lands.
  const resume = resolveNextAction({ dashboard: week.dashboard });
  assert.equal(resume.kind, 'resume');
  const resumed = nextHomeAction(resume, { dashboard: week.dashboard });
  assert.equal(resumed.live, null);
  assert.equal(resumed.facts[0], 'Continue at Classwork Question 2');
  assert.equal(nextHomeAction(null), null);
});

test('To do this week: late, due today and due within seven days; what is due later says so', () => {
  const later = { ...toDo.find((row) => row.assignmentId === 'upcoming-later'), assignmentId: 'far', dueAt: inHours(24 * 12) };
  const all = nextHomeRows([...toDo, later], { nowValue: NOW });
  assert.equal(all.title, 'To do this week');
  assert.deepEqual(all.rows.map((row) => row.assignmentId), toDo.map((row) => row.assignmentId), 'the order the Assignments list has');
  assert.deepEqual([all.count, all.all], [toDo.length, toDo.length + 1]);
  assert.equal(nextHomeRows(toDo, { nowValue: NOW, most: 2 }).rows.length, 2);
  const onlyLater = nextHomeRows([later], { nowValue: NOW });
  assert.deepEqual([onlyLater.title, onlyLater.rows.length], ['Due later', 1]);
  assert.deepEqual(nextHomeRows([{ weeklyPath: true, assignmentId: 'weekly-math-path' }], { nowValue: NOW }).rows, [], 'the week\'s Path has its own card');
});

test('the two grades stay apart: MathMaster\'s own number, and TEAMS\'s only when the server says to show it', () => {
  const teams = (projected, classId = CLASS_ID) => ({ classes: [{ classId: 'another', projected: { value: 99, shown: true } }, { classId, projected }] });
  const grade = nextHomeGrade({ gradeCenter: week.gradeCenter, classId: CLASS_ID, teams: teams({ value: 76, shown: true, disclaimer: 'An estimate.' }) });
  assert.equal(typeof week.gradeCenter.currentSummary.score, 'number');
  assert.equal(grade.score, `${week.gradeCenter.currentSummary.score}%`);
  assert.deepEqual(grade.projected, { text: '76', disclaimer: 'An estimate.' });
  assert.equal(nextHomeGrade({ gradeCenter: week.gradeCenter, classId: CLASS_ID, teams: teams({ value: 76, shown: false }) }).projected, null);
  assert.equal(nextHomeGrade({ gradeCenter: week.gradeCenter, classId: CLASS_ID, teams: teams({ value: 76, shown: true }, 'other') }).projected, null, 'never another class\'s');
  assert.equal(nextHomeGrade({ gradeCenter: { currentSummary: { score: null } } }).score, null, 'nothing graded is no number, never 0%');
});

test('ways to raise my grade: Grades\' own count, one line a kind, and an open Late Pass first', () => {
  const windows = openLatePassWindows({ uses: [{ assignmentId: 'past-due', status: 'redeemed', windowEndsAt: inHours(17.5) }], assignments: ASSIGNMENTS, nowValue: NOW });
  const said = nextHomeWays({ ways, windows, nowValue: NOW });
  assert.equal(said.count, countWaysToRaise(ways));
  assert.deepEqual(said.rows.map((row) => row.kind), ['latePass', 'recovery', 'missing']);
  assert.equal(said.rows[0].title, 'Linear Functions is open');
  assert.match(said.rows[0].detail, /^18 h left · finish by /);
  assert.match(nextHomeWays({ ways, windows, nowValue: NOW, hideCountdowns: true }).rows[0].detail, /^Finish by /);
  assert.deepEqual([said.rows[1].title, said.rows[1].assignmentId], ['1 Recovery open', 'recovery']);
  assert.equal(said.rows[2].title, '1 missing assignment');
  const locked = nextHomeWays({ ways: ways.map((way) => (way.kind === 'recovery' ? { ...way, recoveryState: 'locked' } : way)) });
  assert.equal(locked.rows[0].title, 'Practice to unlock 1 Recovery', 'one that is not open is not called open');
});

test('My Math Path this week, from the week\'s own progress', () => {
  const progress = evaluateWeeklyGoalProgress({ goal: { goalSessions: 4, dueAt: NOW + 30 * 3600e3, weekKey: 'w' }, completions: [], now: NOW });
  const said = nextHomePath(progress);
  assert.deepEqual([said.words, said.detail, said.done, said.of], ['0 of 4 sessions', '2 days left', 0, 4]);
  assert.equal(nextHomePath(progress, { hideCountdowns: true }).detail, null);
  assert.equal(nextHomePath({ ...progress, completed: 4, complete: true }).detail, 'Done for this week');
  assert.equal(nextHomePath(null), null, 'a week not known yet is not "0 done"');
});

/* ------------------------------------------------------------------ Drawn */

const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const find = (node, name, value) => elements(node).filter((element) => element.hasAttribute?.(name) && (value === undefined || element.getAttribute(name) === value));
const buttonNamed = (node, words) => elements(node).find((element) => element.localName === 'button' && (element.getAttribute('aria-label') || element.textContent) === words);
let server; let restoreDom; let React; let createRoot; let Home; let phoneNow = false; let laterIsLost = false;
test.before(async () => {
  const { createServer } = await import('vite');
  // Nothing is connected: Home asks for TEAMS's grades and the late answers itself, and with the app's own Firebase that asks the live project.
  const inert = path.join(root, 'tests/platform/helpers/inertFirebase.mjs');
  server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, resolve: { alias: [{ find: /^firebase\/.*$/, replacement: inert }, { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: inert }] },
    plugins: [{ name: 'later', enforce: 'pre', load: (id) => (laterIsLost && /\/studentNextHomeLater\.js$/.test(id) ? "throw new TypeError('Failed to fetch');" : null) }] });
  restoreDom = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  React = (await import('react')).default;
  ({ createRoot } = await import('react-dom/client'));
  window.matchMedia = (query) => ({ matches: !phoneNow && query.includes('min-width'), addEventListener() {}, removeEventListener() {} });
  Home = (await server.ssrLoadModule('/src/components/student/next/StudentNextHome.jsx')).default;
  await server.ssrLoadModule('/src/components/student/WorkAtAGlance.jsx');
  await server.ssrLoadModule('/src/components/student/next/studentNextHomeLater.js');
});
test.after(async () => { restoreDom?.(); await server?.close(); });

const drawn = async (overrides, run, { phone = false, wait = 20 } = {}) => {
  phoneNow = phone;
  const calls = [];
  const said = (name) => (...args) => { calls.push([name, ...args]); };
  const dashboard = overrides.dashboard || { ...week.dashboard, nowValue: NOW };
  const props = {
    dashboard, nextAction: resolveNextAction({ dashboard }),
    onStartAssignment: said('start'), onOpenResult: said('open'), onOpenMathPath: said('path'), onNavigate: said('go'), onOpenAttention: said('attention'), onOpenRecovery: said('recovery'),
    ...overrides,
    // No student id: nothing asks a server for TEAMS grades here.
    next: { gradeCenter: week.gradeCenter, ways, ...overrides.next },
  };
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = createRoot(container);
  const propsOf = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))];
  try {
    await React.act(async () => { reactRoot.render(React.createElement(Home, props)); });
    if (wait) await React.act(async () => { await new Promise((resolve) => { setTimeout(resolve, wait); }); });
    await run({ container, calls, press: (node, event = {}) => { assert.ok(node, 'there is such a button'); return React.act(async () => { propsOf(node).onClick(event); }); } });
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    document.body.removeChild(container);
  }
};

test('Home draws WorkAtAGlance once, on a laptop and on a phone: the restroom pass starts from it', async () => {
  for (const phone of [false, true]) {
    await drawn({}, async ({ container, calls, press }) => {
      assert.equal(find(container, 'data-work-at-a-glance').length, 1);
      await press(find(container, 'data-glance', 'lateOrMissing')[0]);
      assert.deepEqual(calls, [['attention', 'lateOrMissing']]);
    }, { phone });
  }
});

test('the live bar is on the phone\'s Home only, and only while something is live', async () => {
  await drawn({ dashboard: liveWeek }, async ({ container, calls, press }) => {
    assert.equal(find(container, 'data-next-live-bar').length, 1);
    assert.equal(find(container, 'data-next-action').length, 0, 'a phone has no separate Do this next card');
    await press(buttonNamed(container, 'Start Warm-Up'));
    assert.deepEqual(calls, [['start', 'due-today', 1]], 'on the first question still to do');
  }, { phone: true });
  await drawn({}, async ({ container }) => assert.equal(find(container, 'data-next-live-bar').length, 0), { phone: true });
  await drawn({ dashboard: liveWeek }, async ({ container, calls, press }) => {
    assert.equal(find(container, 'data-next-live-bar').length, 0);
    assert.equal(find(container, 'data-next-action', 'warmup').length, 1);
    assert.match(container.textContent, /\d:\d\d left/);
    const other = find(container, 'data-next-live', 'warmup');
    assert.equal(other.length, 1);
    await press(buttonNamed(other[0], 'Start Warm-Up: Linear Functions'));
    assert.deepEqual(calls, [['start', 'past-due', 1]]);
  });
});

test('Home reads the student\'s own Late Pass uses once, after it has painted, never the class\'s policy; TEAMS\'s answer is the one already asked for', async () => {
  const store = await server.ssrLoadModule('/src/platform/student/useMyTeamsGrades.js');
  let calls = 0;
  const answer = { classes: [{ classId: CLASS_ID, projected: { value: 76, shown: true, disclaimer: 'An estimate.' }, items: [] }] };
  await store.requestMyTeamsGrades(STUDENT_ID, { service: async () => ({ loadMyTeamsGrades: async () => { calls += 1; return answer; } }) });
  const asked = [];
  const latePass = { assignments: ASSIGNMENTS, loadUses: async () => { asked.push('uses'); return [{ assignmentId: 'past-due', status: 'redeemed', windowEndsAt: inHours(5) }]; }, loadPolicy: async () => { asked.push('policy'); return null; } };
  const next = { latePass, student: { id: STUDENT_ID, classId: CLASS_ID } };
  const held = { frame: window.requestAnimationFrame, cancelFrame: window.cancelAnimationFrame, idle: window.requestIdleCallback, cancelIdle: window.cancelIdleCallback };
  let frames = []; let idles = [];
  window.requestAnimationFrame = (run) => frames.push(run);
  window.cancelAnimationFrame = (id) => { frames[id - 1] = null; };
  window.requestIdleCallback = (run) => idles.push(run);
  window.cancelIdleCallback = (id) => { idles[id - 1] = null; };
  try {
    await drawn({ next }, async ({ container, calls: pressed, press }) => {
      assert.match(container.textContent, /76Projected TEAMS · estimate/);
      assert.ok(find(container, 'data-next-row').length > 0, 'Home is drawn');
      assert.deepEqual([asked, idles], [[], []], 'and has neither read nor asked for an idle moment before its first frame');
      const step = (list) => React.act(async () => { list.splice(0).forEach((run) => run?.()); await Promise.resolve(); });
      await step(frames);
      assert.deepEqual(asked, [], 'the frame alone does not read');
      await step(idles);
      assert.deepEqual(asked, ['uses']);
      await press(find(container, 'data-next-way', 'latePass')[0]);
      assert.deepEqual(pressed, [['open', 'past-due']]);
      assert.equal(calls, 1, 'Home made no second call for TEAMS');
    });
    frames = []; idles = []; asked.length = 0;
    await drawn({ next }, async () => {});
    frames.forEach((run) => run?.());
    idles.forEach((run) => run?.());
    assert.deepEqual(asked, [], 'left before its idle moment, Home reads nothing');
  } finally {
    Object.assign(window, { requestAnimationFrame: held.frame, cancelAnimationFrame: held.cancelFrame, requestIdleCallback: held.idle, cancelIdleCallback: held.cancelIdle });
    store.resetMyTeamsGrades();
  }
});

test('a press anywhere on a laptop row of Home opens that row\'s page, and a button in it keeps its own press', async () => {
  await drawn({}, async ({ container, calls, press }) => {
    const row = find(container, 'data-next-row', 'due-today')[0];
    assert.equal(row.localName, 'tr');
    const on = (nearestButton) => ({ target: { closest: (selector) => { assert.equal(selector, 'button'); return nearestButton; } } });
    await press(row, on(null));
    assert.deepEqual(calls, [['open', 'due-today']]);
    await press(row, on({}));
    assert.deepEqual(calls, [['open', 'due-today']]);
  });
});

test('what comes after Home (TEAMS, an open Late Pass, the build\'s stamp) is not waited for, is there at once on the way back, and Home is whole without it', async () => {
  const shipped = Home;
  const LATER = '/src/components/student/next/studentNextHomeLater.js';
  // Home as a new page has it: its later file not here yet, or never.
  const afresh = (lost) => {
    laterIsLost = lost;
    for (const file of [LATER, '/src/components/student/next/useStudentNextHomeLater.js', '/src/components/student/next/StudentNextHome.jsx']) {
      server.moduleGraph.getModulesByFile(new URL(`../..${file}`, import.meta.url).pathname)?.forEach((module) => server.moduleGraph.invalidateModule(module));
    }
  };
  const visits = async (lost) => {
    afresh(lost);
    Home = (await server.ssrLoadModule('/src/components/student/next/StudentNextHome.jsx')).default;
    const seen = [];
    await drawn({}, async ({ container }) => { seen.push([find(container, 'data-next-row').length > 0, find(container, 'data-mathmaster-build').length]); }, { wait: 0 });
    if (!lost) await server.ssrLoadModule(LATER);
    await new Promise((resolve) => { setTimeout(resolve, 100); });
    // The way back, looked at in the draw itself: nothing has had time to arrive.
    const { flushSync } = await import('react-dom');
    const container = document.createElement('div');
    const reactRoot = createRoot(container);
    const dashboard = { ...week.dashboard, nowValue: NOW };
    React.act(() => {
      flushSync(() => reactRoot.render(React.createElement(Home, { dashboard, nextAction: resolveNextAction({ dashboard }), next: { gradeCenter: week.gradeCenter, ways } })));
      seen.push([find(container, 'data-next-row').length > 0, find(container, 'data-mathmaster-build').length]);
    });
    await React.act(async () => { reactRoot.unmount(); });
    return seen;
  };
  try {
    assert.deepEqual(await visits(false), [[true, 0], [true, 1]], 'drawn before its later file is here, and with it at once after that');
    assert.deepEqual(await visits(true), [[true, 0], [true, 0]], 'the file never came: Home is whole, without its foot');
  } finally { afresh(false); Home = shipped; }
});

test('Home asks for TEAMS\'s grades itself, and never shows the next student the last one\'s Late Pass', async () => {
  const store = await server.ssrLoadModule('/src/platform/student/useMyTeamsGrades.js');
  const useLater = (await server.ssrLoadModule('/src/components/student/next/useStudentNextHomeLater.js')).default;
  store.resetMyTeamsGrades();
  let seen = null;
  const Probe = ({ next }) => { seen = useLater({ next, nowValue: NOW, studentId: next.student.id }); return null; };
  const nextFor = (id, loadUses) => ({ student: { id, classId: CLASS_ID }, latePass: { assignments: ASSIGNMENTS, loadUses } });
  const container = document.createElement('div');
  const reactRoot = createRoot(container);
  const draw = async (next) => {
    await React.act(async () => { reactRoot.render(React.createElement(Probe, { next })); });
    for (let wait = 0; wait < 100 && store.myTeamsGradesState(next.student.id).status === 'idle'; wait += 1) await React.act(async () => { await new Promise((resolve) => { setTimeout(resolve, 20); }); });
    assert.notEqual(store.myTeamsGradesState(next.student.id).status, 'idle', 'asked, by Home');
  };
  try {
    await draw(nextFor('first', async () => [{ assignmentId: 'past-due', status: 'redeemed', windowEndsAt: inHours(5) }]));
    for (let wait = 0; wait < 100 && !seen.windows.length; wait += 1) await React.act(async () => { await new Promise((resolve) => { setTimeout(resolve, 20); }); });
    assert.deepEqual(seen.windows.map((window) => window.assignmentId), ['past-due']);
    // The second one's own read has not answered.
    await draw(nextFor('second', () => new Promise(() => {})));
    assert.deepEqual(seen.windows, []);
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    store.resetMyTeamsGrades();
  }
});

test('a student who sees no countdowns sees none on Home', async () => {
  for (const phone of [false, true]) {
    await drawn({ dashboard: liveWeek, supportPresentation: { hideCountdowns: true } }, async ({ container }) => {
      assert.match(container.textContent, /Warm-Up (is )?open/);
      assert.doesNotMatch(container.textContent, /\d:\d\d left/);
    }, { phone });
  }
});

test('a Class Points message and a Live Challenge invite reach the student, on a laptop and on a phone', async () => {
  const later = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const classPoints = { announcements: [{ publicStudentLabel: 'Oakley G.', amount: 25, reasonLabel: 'Helping a classmate', createdAt: new Date().toISOString(), expiresAt: later }] };
  for (const phone of [false, true]) {
    await drawn({ classPoints }, async ({ container }) => assert.match(container.textContent, /Class celebrationsOakley G\. earned \+25/), { phone });
    for (const [status, words, says] of [['invited', 'Enter the lobby', 'Your teacher opened the lobby. You will play as Blue Fox.'], ['running', 'Join the challenge', 'It is running now. You will play as Blue Fox.']]) {
      const opened = [];
      await drawn({ liveChallengeInvite: { status, title: 'Slope Showdown', alias: 'Blue Fox' }, onOpenLiveChallenge: () => opened.push(status) }, async ({ container, press }) => {
        assert.ok(container.textContent.includes(`Slope Showdown${says}`), container.textContent.slice(0, 200));
        await press(buttonNamed(container, words));
        assert.deepEqual(opened, [status]);
      }, { phone });
    }
    await drawn({ liveChallengeInvite: { status: 'finished', title: 'Slope Showdown' } }, async ({ container }) => assert.doesNotMatch(container.textContent, /Slope Showdown/, 'over: no card'), { phone });
  }
});

test('each button is today\'s own handler', async () => {
  await drawn({ recoveryOpportunities: [{ assignmentId: 'recovery', section: 'dol' }] }, async ({ container, calls, press }) => {
    await press(buttonNamed(container, 'Continue'));
    await press(buttonNamed(container, 'Open Order of Operations'));
    await press(buttonNamed(container, 'Open Recovery: Graphing Lines'));
    await press(find(container, 'data-next-way', 'missing')[0]);
    await press(buttonNamed(container, 'All assignments →'));
    await press(buttonNamed(container, 'See all grades →'));
    await press(buttonNamed(container, 'Open My Math Path →'));
    assert.deepEqual(calls, [
      ['start', 'actionable', 1], ['open', 'due-today'], ['recovery', { assignmentId: 'recovery', section: 'dol' }],
      ['attention', 'lateOrMissing'], ['go', 'assignments'], ['go', 'grades'], ['path'],
    ]);
  });
});

test('hidden grades are hidden on Home, held ones are words, and the goal has a place that is empty until it is filled', async () => {
  const entries = week.gradeCenter.entries.map((entry) => (entry.assignmentId === 'actionable' ? { ...entry, feedbackHeld: true } : entry));
  const held = { ...week.gradeCenter, entries, entriesByAssignmentId: Object.fromEntries(entries.map((entry) => [entry.assignmentId, entry])) };
  const score = `${week.gradeCenter.currentSummary.score}%`;
  const choice = await server.ssrLoadModule('/src/platform/student/nextView/studentGradeHidden.js');
  for (const phone of [false, true]) {
    await drawn({}, async ({ container }) => {
      assert.ok(container.textContent.includes(score));
      assert.equal(find(container, 'data-next-goal').length, 0);
    }, { phone });
    await drawn({ next: { goalCard: React.createElement('p', null, 'My goal') } }, async ({ container }) => {
      await React.act(async () => { choice.setGradesHidden(null, true); });
      assert.doesNotMatch(container.textContent, /\d%/);
      await React.act(async () => { choice.setGradesHidden(null, false); });
      assert.ok(container.textContent.includes(score));
      assert.equal(find(container, 'data-next-goal').length, 1);
    }, { phone });
    await drawn({ next: { gradeCenter: held } }, async ({ container }) => {
      const [row] = find(container, 'data-next-row', 'actionable');
      const [grade] = find(row, 'data-next-grade');
      assert.equal(grade.textContent, 'Held by your teacher');
      assert.doesNotMatch(row.textContent, /\d%/);
    }, { phone });
  }
});

test('"Hide" is beside the grade on a phone, as the design draws it: one press hides every number for that student, and the next shows them', async () => {
  const store = await server.ssrLoadModule('/src/platform/student/useMyTeamsGrades.js');
  const choice = await server.ssrLoadModule('/src/platform/student/nextView/studentGradeHidden.js');
  const answer = { classes: [{ classId: CLASS_ID, projected: { value: 76, shown: true, disclaimer: 'An estimate.' }, items: [] }] };
  await store.requestMyTeamsGrades(STUDENT_ID, { service: async () => ({ loadMyTeamsGrades: async () => answer }) });
  const next = { student: { id: STUDENT_ID, classId: CLASS_ID } };
  await drawn({ next }, async ({ container, press }) => {
    assert.match(container.textContent, /76/);
    await press(buttonNamed(container, 'Hide grade'));
    assert.doesNotMatch(container.textContent, /\d%|76/);
    assert.deepEqual([choice.gradesHiddenFor(STUDENT_ID), choice.gradesHiddenFor('the-next-student')], [true, false]);
    await press(buttonNamed(container, 'Show grade'));
    assert.match(container.textContent, /\d%/);
  }, { phone: true });
  await drawn({ next }, async ({ container }) => assert.equal(find(container, 'data-next-hide').length, 0, 'a laptop\'s is on Grades, where the design puts it'));
  store.resetMyTeamsGrades();
});

test('the updates open where they are pressed, and stay while they are read', async () => {
  await drawn({ whatChangedUnseenCount: 2, whatChangedPanel: React.createElement('h2', { id: 'mm-what-changed-heading', tabIndex: -1 }, 'What changed') }, async ({ container, press }) => {
    const [button] = find(container, 'data-next-updates');
    assert.equal(button.textContent, '2 updates');
    assert.doesNotMatch(container.textContent, /What changed/);
    await press(button);
    assert.equal(button.getAttribute('aria-expanded'), 'true');
    assert.match(container.textContent, /What changed/);
  });
});

test('late answers that wait for the teacher have a card on Home, a row an assignment, and each row opens its page', async () => {
  const frozen = week.gradeCenter.entries.filter((entry) => entry.frozen && !entry.excused);
  assert.ok(frozen.length > 0, 'fixture check: the week has closed work');
  const { assignmentId, title } = frozen[0];
  const listened = [];
  const watchOf = (counts) => (studentId, onCounts) => { listened.push(studentId); onCounts(counts); return () => listened.push('stopped'); };
  const student = { id: STUDENT_ID, classId: CLASS_ID };
  for (const phone of [false, true]) {
    listened.length = 0;
    await drawn({ next: { student, watchLateAnswers: watchOf({ [assignmentId]: 3, 'not-this-student-s': 2 }) } }, async ({ container, calls, press }) => {
      const [card] = find(container, 'data-next-waiting');
      assert.equal(card.textContent, `Waiting for your teacher${title}3 of your answers arrived after this assignment closed. Your teacher will decide if they count.›`);
      await press(find(card, 'data-late-answers', assignmentId)[0]);
      assert.deepEqual(calls, [['open', assignmentId]]);
      assert.deepEqual(listened, [STUDENT_ID]);
    }, { phone });
    assert.deepEqual(listened, [STUDENT_ID, 'stopped'], 'it stops listening when Home closes');
    await drawn({ next: { student, watchLateAnswers: watchOf({}) } }, async ({ container }) => {
      assert.equal(find(container, 'data-next-waiting').length, 0, 'nothing waits: no card');
      assert.doesNotMatch(container.textContent, /Waiting for your teacher/);
    }, { phone });
  }
  // Like today's Home: no listener without closed work, nor before anyone has signed in.
  const open = { ...week.gradeCenter, entries: week.gradeCenter.entries.filter((entry) => !entry.frozen) };
  for (const next of [{ student, gradeCenter: open }, { student: null }]) {
    listened.length = 0;
    await drawn({ next: { ...next, watchLateAnswers: watchOf({ [assignmentId]: 3 }) } }, async ({ container }) => assert.equal(find(container, 'data-next-waiting').length, 0));
    assert.deepEqual(listened, []);
  }
});

test('excused work never says it, a recorded grade does, and the next student never sees the last one\'s waiting answers', async () => {
  const Waiting = (await server.ssrLoadModule('/src/components/student/next/StudentNextHomeWaiting.jsx')).default;
  const [entry] = week.gradeCenter.entries.filter((one) => one.frozen && !one.excused);
  const container = document.createElement('div');
  const reactRoot = createRoot(container);
  const watchLateAnswers = (studentId, onCounts) => { if (studentId === 'first') onCounts({ [entry.assignmentId]: 2 }); return () => {}; };
  const draw = (id, changes = {}) => React.act(async () => { reactRoot.render(React.createElement(Waiting, { next: { student: { id }, gradeCenter: { entries: [{ ...entry, ...changes }] }, watchLateAnswers } })); });
  try {
    await draw('first');
    assert.match(container.textContent, /^Waiting for your teacher.*2 of your answers/);
    await draw('first', { excused: true });
    assert.equal(container.textContent, '');
    await draw('first', { displayGrade: 80 });
    assert.match(container.textContent, /2 of your answers/, 'a recorded grade can still change');
    assert.doesNotMatch(container.textContent, /80/, 'Home shows no closed grade here, so Hide grade has nothing to miss');
    await draw('second');
    assert.equal(container.textContent, '');
  } finally { await React.act(async () => { reactRoot.unmount(); }); }
});
