// LATE PASSES IN THE NEW STUDENT VIEW'S GRADES (the student view build, slice 2c: docs/plans/2026-12-14-student-view-design.md,
// screens 09 and p08), really mounted on fixtures/newStudentGrades.mjs:
//   - the list is latePassCandidates' own, the class's second use included; nothing here decides who may use a pass;
//   - nothing about a pass to a student who has none and has nothing open on one, or when App hands nothing;
//   - "Use a Late Pass" only asks: today's confirm step, one server check, and no use until the student presses it there;
//   - "End my Late Pass" only with LATE_PASS_FINISH; the words are today's dialog's, word for word.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { NOW, buildNewStudentGrades, latePassSource } from './fixtures/newStudentGrades.mjs';
import { latePassView } from '../../src/platform/student/nextView/useStudentLatePasses.js';
import { statusChipFor } from '../../src/platform/student/nextView/studentGradesView.js';
import { LATE_PASS } from '../../src/platform/rewards/rewardWallet.js';
import { latePassCandidates } from '../../src/platform/rewards/latePassCandidates.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const all = (node, name, value) => elements(node).filter((element) => element.hasAttribute?.(name) && (value === undefined || element.getAttribute(name) === value));
const one = (node, name, value) => all(node, name, value)[0] || null;
const words = (node) => (node ? node.textContent.replace(/\s+/g, ' ').trim() : null);
const buttonStarting = (node, text) => elements(node).find((element) => element.localName === 'button' && words(element).startsWith(text));
const LAYOUT = { wide: ['(min-width: 37.5em)', '(min-width: 64em)'], tablet: ['(min-width: 37.5em)'], phone: [] };

const startServer = async (finish) => {
  const { createServer } = await import('vite');
  const modules = {
    name: 'late-pass-test', enforce: 'pre',
    load: (id) => (id.endsWith('/rewards/rewardsClient.js') ? 'export const checkLatePassUse = null; export const spendLatePass = null;' : null),
    transform: (code, id) => (finish && id.endsWith('/shared/latePass.mjs') ? code.replace('LATE_PASS_FINISH = false', 'LATE_PASS_FINISH = true') : null),
  };
  return createServer({ configFile: false, root, logLevel: 'silent', appType: 'custom', plugins: [modules], server: { middlewareMode: true, hmr: false, watch: null } });
};
let shipped;
// The fixture's week is the page's now.
test.before(async () => { test.mock.timers.enable({ apis: ['Date'], now: NOW }); shipped = await startServer(false); });
test.after(async () => { await shipped?.close(); });

const withGrades = async (run, { layout = 'wide', server = shipped } = {}) => {
  const restoreDom = installMinimalDom({});
  window.matchMedia = (query) => ({ matches: LAYOUT[layout].includes(query), addEventListener() {}, removeEventListener() {} });
  window.requestAnimationFrame = (next) => next();
  const hadCss = globalThis.CSS;
  globalThis.CSS = { escape: (text) => text };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const React = (await import('react')).default;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = (await import('react-dom/client')).createRoot(container);
  const settle = () => React.act(async () => { await new Promise((resolve) => { setTimeout(resolve, 40); }); });
  try {
    const { default: Grades } = await server.ssrLoadModule('/src/components/student/next/StudentGradesNext.jsx');
    // Compiled before the screen asks for them, so no wait below depends on how busy the machine is.
    await server.ssrLoadModule('/src/components/student/next/StudentLatePassesNext.jsx');
    const { default: Dialog } = await server.ssrLoadModule('/src/components/student/rewards/UseLatePassDialog.jsx');
    const draw = (element) => React.act(async () => { reactRoot.render(element); });
    await run({
      React, Dialog, container, settle, draw,
      show: async (props) => { await draw(React.createElement(Grades, { ...buildNewStudentGrades(), watchLateAnswers: () => {}, ...props })); await settle(); },
      press: async (node) => { await React.act(async () => { node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))].onClick({ stopPropagation() {}, preventDefault() {} }); }); await settle(); },
    });
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    globalThis.CSS = hadCss;
    restoreDom();
  }
};
const tab = (container, id) => one(container, 'data-grades-tab', id);

test('what is offered is latePassCandidates\' answer, with the class\'s own number of uses; nothing to a student with no pass', () => {
  const uses = [{ assignmentId: 'closed', status: 'redeemed', windowEndsAt: new Date(NOW - 3600e3).toISOString() }];
  const source = latePassSource();
  const base = { assignments: source.assignments, classId: 'class-1', classPeriod: 'Period 1', studentId: 's1', nowValue: NOW, uses };
  const once = latePassView({ source, uses, nowValue: NOW });
  const twice = latePassView({ source, uses, policy: { perAssignment: 2 }, nowValue: NOW });
  assert.deepEqual(once.candidates.map((entry) => entry.assignmentId), ['closed-too']);
  assert.deepEqual(once.candidates, latePassCandidates({ ...base, policy: null }));
  assert.deepEqual(twice.candidates.map((entry) => entry.assignmentId).sort(), ['closed', 'closed-too'], 'the second use offers it again');
  assert.deepEqual(twice.candidates, latePassCandidates({ ...base, policy: { perAssignment: 2 } }));
  assert.equal(latePassView({ source: latePassSource({ count: 0 }), uses, nowValue: NOW }), null, 'no pass and nothing open: nothing said');
  assert.equal(latePassView({ source: null, nowValue: NOW }), null);
  const window = [{ assignmentId: 'closed-too', status: 'redeemed', windowEndsAt: new Date(NOW + 3600e3).toISOString() }];
  const last = latePassView({ source: latePassSource({ count: 0 }), uses: window, nowValue: NOW });
  assert.deepEqual([last.held, last.windows.length, last.candidates], [0, 1, []], 'the last pass, still open: what is open, and no offer');
});

test('the chip: a held grade outranks an open Late Pass, which outranks a Recovery', () => {
  const { gradeCenter, recoveryOpportunities } = buildNewStudentGrades();
  const window = { left: '18 h left' };
  assert.equal(statusChipFor(gradeCenter.entriesByAssignmentId.recovery, recoveryOpportunities, window).text, 'Late Pass · 18 h left');
  assert.equal(statusChipFor(gradeCenter.entriesByAssignmentId.held, [], window).text, 'Pending Grade');
});

test('laptop: the tab, what is open with Continue, and the closed work a pass could reopen, with its number and no invented gain', async () => {
  await withGrades(async ({ show, container, press }) => {
    const started = [];
    // As App hands it over: the mount's `next`, with My Rewards' own Late Pass answers.
    const { passes, student, ...latePass } = latePassSource();
    await show({ next: { student, latePass, rewardWallet: { latePasses: passes } }, onStart: (id) => started.push(id) });
    assert.equal(words(tab(container, 'passes')), 'Late Passes 2');
    await press(tab(container, 'passes'));
    assert.match(words(one(container, 'data-late-passes')), /^2 Late Passes left.*They end in 8 days\./);
    const [open] = all(container, 'data-late-pass-window');
    assert.match(words(open), /Open: Scatter Plots\. 18 hours left\. Finish by /);
    await press(buttonStarting(open, 'Continue'));
    assert.deepEqual(started, ['closed-too']);
    const [row] = all(container, 'data-late-pass-candidate');
    assert.equal(row.getAttribute('data-late-pass-candidate'), 'closed');
    assert.match(words(row), /Was due .* · 50% now/);
    assert.doesNotMatch(words(row), /Up to/, 'the TEAMS answer promises nothing for it');
    assert.equal(buttonStarting(row, 'Use a Late Pass').hasAttribute('disabled'), true, 'one is open: finish it first, as in My Rewards');
    await press(one(container, 'data-hide-grade'));
    assert.doesNotMatch(words(one(container, 'data-late-passes')), /50%/);
    await press(one(container, 'data-hide-grade'));
    assert.ok(!one(container, 'data-late-pass-finish'), 'LATE_PASS_FINISH is off as shipped');
  });
});

for (const layout of ['wide', 'phone']) {
  test(`${layout}: what a pass could gain is the TEAMS answer's own words, and "Hide grade" covers it like any number`, async () => {
    await withGrades(async ({ show, container, press }) => {
      const move = {
        key: 'use-closed', kind: 'latePass', label: 'Functions', open: { assignmentId: 'closed' }, gain: 5,
        raises: [{ key: 'k', name: 'Functions', from: 50, to: 100, max: 100 }], latePass: { passesHeld: 2, reopens: ['classwork'] },
      };
      const { teamsGrades } = buildNewStudentGrades();
      const classes = teamsGrades.grades.classes.map((entry) => ({ ...entry, next: { moves: [move] } }));
      await show({ latePassTab: latePassSource({ open: false }), teamsGrades: { ...teamsGrades, grades: { ...teamsGrades.grades, classes } } });
      await press(tab(container, layout === 'phone' ? 'raise' : 'passes'));
      const row = () => words(one(container, 'data-late-pass-candidate', 'closed'));
      assert.match(row(), /50% now · Up to \+5 on your average/);
      await press(one(container, 'data-hide-grade'));
      assert.doesNotMatch(row(), /50%|\+5|on your average/);
      await press(one(container, 'data-hide-grade'));
      assert.match(row(), /Up to \+5 on your average/);
    }, { layout });
  });
}

test('a student whose plan hides countdowns is told when a pass ends, never how long is left', async () => {
  for (const [layout, hideCountdowns] of [['wide', false], ['wide', true], ['phone', true]]) {
    await withGrades(async ({ show, container, press }) => {
      await show({ latePassTab: latePassSource({ open: 'closed' }), supportPresentation: { hideCountdowns } });
      const list = words(container);
      await press(tab(container, layout === 'phone' ? 'raise' : 'passes'));
      const said = `${list} ${words(one(container, 'data-late-passes'))}`;
      if (!hideCountdowns) assert.match(said, /Late Pass · 18 h left.*They end in 8 days.*18 hours left\. Finish by /);
      else {
        // What a pass is ("24 more hours") is no countdown.
        assert.doesNotMatch(said.replace(LATE_PASS.studentDescription, ''), /\d+ (h|hours|days)\b|hours? left/, layout);
        assert.match(said, /Late Pass · until .*They end [A-Z][a-z]+ \d+\..*Open: Functions & Domain\/Range\. Finish by /);
      }
    }, { layout });
  }
});

test('the work open on a pass says so in the list and in its panel, with the hours left', async () => {
  for (const layout of ['wide', 'phone']) {
    await withGrades(async ({ show, container, press }) => {
      await show({ latePassTab: latePassSource({ open: 'closed' }) });
      const marked = all(container, 'data-grade-status').filter((row) => /Late Pass · 18 h left/.test(words(row)));
      assert.deepEqual(marked.map((row) => one(row, 'data-open-grade').getAttribute('data-open-grade')), ['closed']);
      if (layout === 'phone') return;
      await press(one(container, 'data-open-grade', 'closed'));
      assert.match(words(one(container, 'data-grade-panel')), /Late Pass · 18 h left/);
    }, { layout });
  }
});

test('with no pass, or nothing handed over, there is no tab and no section', async () => {
  for (const [layout, latePassTab] of [['wide', null], ['wide', latePassSource({ count: 0, open: false })], ['phone', latePassSource({ count: 0, open: false })]]) {
    await withGrades(async ({ show, container, press }) => {
      await show({ latePassTab });
      assert.ok(!tab(container, 'passes'));
      await press(tab(container, 'raise'));
      assert.ok(!one(container, 'data-late-passes'));
    }, { layout });
  }
});

test('the next student to sign in never sees the last one\'s open Late Pass, even before their own are read', async () => {
  await withGrades(async ({ show, container, press }) => {
    await show({ latePassTab: latePassSource({ policy: { maxPerAssignment: 1 } }) });
    await press(tab(container, 'passes'));
    assert.equal(all(container, 'data-late-pass-window').length, 1);
    const next = latePassSource({ open: false });
    // Their read has not come back.
    await show({ latePassTab: { ...next, student: { ...next.student, id: 'the-next-student' }, loadUses: () => new Promise(() => {}), loadPolicy: () => new Promise(() => {}) } });
    assert.equal(all(container, 'data-late-pass-window').length, 0);
    // Only the class's settings have come back: still nothing of the last student's.
    await show({ latePassTab: { ...next, student: { ...next.student, id: 'a-third-student' }, loadUses: () => new Promise(() => {}) } });
    assert.equal(all(container, 'data-late-pass-window').length, 0);
  });
});

test('phone: the Late Passes are a section of Raise my grade, never a fourth segment', async () => {
  await withGrades(async ({ show, container, press }) => {
    await show({ latePassTab: latePassSource() });
    assert.equal(all(container, 'data-grades-tab').length, 3);
    await press(tab(container, 'raise'));
    assert.equal(all(container, 'data-late-pass-window').length, 1);
    assert.equal(all(container, 'data-late-pass-candidate').length, 1);
  }, { layout: 'phone' });
});

test('using one: the server is asked once, nothing is spent until "Use my Late Pass", and then what is open is read again', async () => {
  await withGrades(async ({ show, container, press }) => {
    const calls = [];
    const source = latePassSource({ open: false });
    let reads = 0;
    const load = source.loadUses;
    source.loadUses = () => { reads += 1; return load(); };
    await show({
      latePassTab: source,
      latePass: {
        onCheck: async ({ assignmentId }) => { calls.push(['check', assignmentId]); return { allowed: true, passesHeld: 2, windowEndsWords: 'Tue 8:00 PM', sentence: 'Classwork and Practice open.' }; },
        onUse: async ({ assignmentId }) => { calls.push(['use', assignmentId]); return { windowEndsWords: 'Tue 8:00 PM' }; },
      },
    });
    assert.equal(reads, 1, 'read once however often Grades is drawn');
    await press(tab(container, 'passes'));
    await press(buttonStarting(one(container, 'data-late-pass-candidate', 'closed'), 'Use a Late Pass'));
    assert.deepEqual(calls, [['check', 'closed']]);
    await press(buttonStarting(document.body, 'Use my Late Pass'));
    assert.deepEqual(calls, [['check', 'closed'], ['use', 'closed']]);
    await press(buttonStarting(document.body, 'Done'));
    assert.equal(reads, 2);
  });
});

test('"Why isn\'t my assignment here?" is the confirm step\'s own list, word for word', async () => {
  const listOf = (node) => all(node, 'data-x').length === 0 && elements(node).filter((element) => element.localName === 'details' && words(element).startsWith('Why isn')).map((element) => elements(element).filter((item) => item.localName === 'li').map(words))[0];
  let ours;
  await withGrades(async ({ show, container, press }) => {
    await show({ latePassTab: latePassSource({ open: false }) });
    await press(tab(container, 'passes'));
    ours = listOf(container);
  });
  await withGrades(async ({ React, Dialog, draw }) => {
    await draw(React.createElement(Dialog, { candidates: [], onClose() {} }));
    assert.equal(ours.length, 4);
    assert.deepEqual(ours, listOf(document.body));
  });
});

test('with LATE_PASS_FINISH on, "End my Late Pass" is on the open one, and ending it reads again', async () => {
  const server = await startServer(true);
  try {
    await withGrades(async ({ show, container, press }) => {
      const ended = [];
      const source = latePassSource({ onFinish: async ({ assignmentId }) => { ended.push(assignmentId); } });
      let reads = 0;
      const load = source.loadUses;
      source.loadUses = () => { reads += 1; return load(); };
      await show({ latePassTab: source });
      await press(tab(container, 'passes'));
      await press(one(container, 'data-late-pass-finish', 'closed-too'));
      assert.deepEqual(ended, [], 'it asks first');
      await press(elements(one(container, 'data-late-pass-finish-confirm')).find((element) => element.localName === 'button'));
      assert.deepEqual([ended, reads], [['closed-too'], 2]);
    }, { server });
  } finally { await server.close(); }
});
