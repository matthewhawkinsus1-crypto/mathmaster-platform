// GRADES IN THE NEW STUDENT VIEW (the student view build, slice 2b: docs/plans/2026-12-14-student-view-design.md, screens
// 06, 07, 08, 10). The screen is really mounted (react-dom/client on helpers/minimalDom.mjs, its JSX compiled by Vite's
// SSR loader) on numbers the real models built (fixtures/newStudentGrades.mjs):
//   - a grade the teacher holds draws no number on any screen, and says who holds it;
//   - "Hide grade" masks every number on every screen, and is one answer for all of them, per student;
//   - every number drawn is the model's own; missing work is never a 0;
//   - while late answers wait for the teacher it says so, in the words today's Grades has;
//   - one Grades is drawn, never both: the new one where the frame is, today's on a page without it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { parseCss } from './helpers/cssRules.mjs';
import { buildNewStudentGrades } from './fixtures/newStudentGrades.mjs';
import { GRADE_STATUS } from '../../src/platform/student/studentGradeCenterModel.js';
import { HELD_BY_TEACHER, gradeCellFor, WAY_WORDS, raiseRowsFor, sectionCellsFor, statusChipFor } from '../../src/platform/student/nextView/studentGradesView.js';
import { WAY_KIND } from '../../src/platform/student/waysToRaiseModel.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const all = (node, name, value) => elements(node).filter((element) => element.hasAttribute?.(name) && (value === undefined || element.getAttribute(name) === value));
const one = (node, name, value) => all(node, name, value)[0] || null;
const words = (node) => (node ? node.textContent.replace(/\s+/g, ' ').trim() : null);
const buttonSaying = (node, text) => elements(node).find((element) => element.localName === 'button' && words(element) === text);
const LAYOUT = { wide: ['(min-width: 37.5em)', '(min-width: 64em)'], tablet: ['(min-width: 37.5em)'], phone: [] };

// One server for the file. The Late Pass callables are never called here, and their module would start Firebase.
let server;
test.before(async () => {
  const { createServer } = await import('vite');
  const noFirebase = { name: 'no-firebase', enforce: 'pre', load: (id) => (id.endsWith('/rewards/rewardsClient.js') ? 'export const checkLatePassUse = null; export const spendLatePass = null;' : null) };
  server = await createServer({ configFile: false, root, logLevel: 'silent', appType: 'custom', plugins: [noFirebase], server: { middlewareMode: true, hmr: false, watch: null } });
});
test.after(async () => { await server?.close(); });

const withVite = async (run, { layout = 'wide', optedIn = [] } = {}) => {
  const values = new Map(optedIn.map((id) => [`mathmaster:newStudentView:${id}`, 'on']));
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key), key: () => null, length: 0 };
  const restoreDom = installMinimalDom({ localStorage: storage, sessionStorage: storage });
  window.matchMedia = (query) => ({ matches: LAYOUT[layout].includes(query), addEventListener() {}, removeEventListener() {} });
  const had = globalThis.__NEW_STUDENT_VIEW__;
  const hadCss = globalThis.CSS;
  globalThis.__NEW_STUDENT_VIEW__ = true;
  globalThis.CSS = { escape: (text) => text };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const React = (await import('react')).default;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = (await import('react-dom/client')).createRoot(container, { onCaughtError() {} });
  try {
    await run({
      server, React, container,
      draw: (element) => React.act(async () => { reactRoot.render(element); }),
      settle: () => React.act(async () => { await new Promise((resolve) => { setTimeout(resolve, 30); }); }),
      press: (node) => React.act(async () => { node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))].onClick({ stopPropagation() {}, preventDefault() {} }); }),
    });
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    if (had === undefined) delete globalThis.__NEW_STUDENT_VIEW__; else globalThis.__NEW_STUDENT_VIEW__ = had;
    globalThis.CSS = hadCss;
    restoreDom();
  }
};
const noneWait = () => {}; // no receipts to read: the real watch would start Firebase
const withGrades = (layout, run) => withVite(async (page) => {
  const { default: Grades } = await page.server.ssrLoadModule('/src/components/student/next/StudentGradesNext.jsx');
  // Compiled before the screen asks for them, so no wait below depends on how busy the machine is.
  for (const later of ['next/StudentReportCardNext.jsx', 'MyYear.jsx']) await page.server.ssrLoadModule(`/src/components/student/${later}`);
  await run({ ...page, show: (props) => page.draw(page.React.createElement(Grades, { ...buildNewStudentGrades(), watchLateAnswers: noneWait, ...props })) });
}, { layout });
// A marking period that is over: its own number, and one graded assignment.
const withPastPeriod = () => {
  const { gradeCenter } = buildNewStudentGrades();
  return { gradeCenter: { ...gradeCenter, pastPeriodGroups: [{ period: { id: 'mp1', label: 'Marking period 1' }, summary: { ...gradeCenter.currentSummary, score: 77 }, entries: [gradeCenter.entriesByAssignmentId.closed] }] } };
};
// The held assignment as a retested Test Cycle with an approved correction: every other place a grade is written on it.
const RETESTED = { isTestCycle: true, testCycle: { originalTestGrade: 58, rawRetestGrade: 82 }, workloadReceipt: { text: '6 required questions', progressText: '6 of 6 done', reasons: [], gradeCorrection: { approvedGrade: 64 } } };
const withRetested = (status) => {
  const { gradeCenter } = buildNewStudentGrades();
  const change = (entry) => (entry.assignmentId === 'held' ? { ...entry, ...RETESTED, ...status } : entry);
  return { gradeCenter: {
    ...gradeCenter,
    entries: gradeCenter.entries.map(change),
    entriesByAssignmentId: { ...gradeCenter.entriesByAssignmentId, held: change(gradeCenter.entriesByAssignmentId.held) },
    periodGroups: gradeCenter.periodGroups.map((group) => ({ ...group, entries: group.entries.map(change) })),
  } };
};
const tab = (node, id) => one(node, 'data-grades-tab', id);

test('a held grade has no number in any cell, whatever its sections marked; missing work is never a 0', () => {
  const { gradeCenter, recoveryOpportunities } = buildNewStudentGrades();
  const held = gradeCenter.entriesByAssignmentId.held;
  // The fixture's sections do hold scores: this is what must not be drawn.
  assert.deepEqual([held.status, held.sections.warmup.score, held.sections.classwork.score], [GRADE_STATUS.PENDING_GRADE, 100, 73]);
  assert.deepEqual(gradeCellFor(held), { kind: 'held', text: HELD_BY_TEACHER });
  assert.deepEqual(sectionCellsFor(held).map((cell) => cell.kind), ['held', 'held', 'absent', 'absent']);
  assert.doesNotMatch(JSON.stringify(sectionCellsFor(held).map((cell) => cell.text)), /\d/);
  // Late answers with nothing recorded are said before a Late Pass or a Recovery; a grade that is recorded stays the row's word.
  const pastDue = gradeCenter.entriesByAssignmentId['past-due'];
  assert.deepEqual(statusChipFor(pastDue, recoveryOpportunities, { left: '1 hour left' }, { headline: 'Waiting for your teacher' }), { icon: '◷', text: 'Waiting for your teacher', tone: 'doing' });
  assert.equal(statusChipFor(pastDue, [], null, { headline: null }).text, statusChipFor(pastDue).text);
  // Held outranks an open Recovery on the chip too.
  assert.equal(statusChipFor(held, recoveryOpportunities).text, 'Pending Grade');
  assert.deepEqual(gradeCellFor(gradeCenter.entriesByAssignmentId['past-due']), { kind: 'none', text: '—' });
  for (const entry of gradeCenter.entries.filter((item) => item.displayGrade !== null)) {
    assert.equal(gradeCellFor(entry).text, `${entry.displayGrade}%`);
    for (const cell of sectionCellsFor(entry).filter((item) => item.kind === 'score')) assert.equal(cell.text, `${entry.sections[cell.key].score}%`);
  }
});

test('every kind of way to raise a grade has its words, and a Recovery row carries its open Recovery', () => {
  assert.deepEqual(Object.keys(WAY_WORDS).sort(), Object.values(WAY_KIND).sort());
  const { waysToRaise, recoveryOpportunities } = buildNewStudentGrades();
  assert.deepEqual(raiseRowsFor(waysToRaise, recoveryOpportunities).map((row) => [row.way.kind, row.opportunity?.key || null]), [['missing', null], ['recovery', 'recovery|dol'], ['practicePass', null]]);
  assert.equal(raiseRowsFor(undefined, []), null, 'not known yet is not "caught up"');
});

for (const layout of ['wide', 'tablet', 'phone']) {
  test(`${layout}: the held assignment, closed and open, draws no score and names the teacher`, async () => {
    await withGrades(layout, async ({ show, container, press }) => {
      await show();
      const row = () => all(container, 'data-grade-status', GRADE_STATUS.PENDING_GRADE)[0];
      assert.match(words(row()), /Held by your teacher/);
      assert.doesNotMatch(words(row()), /\d+%/);
      await press(one(container, 'data-open-grade', 'held'));
      const detail = layout === 'phone' ? row() : one(container, 'data-grade-panel', 'held');
      const scores = all(detail, 'data-section').map((section) => words(section.childNodes[1]));
      assert.deepEqual(scores, [HELD_BY_TEACHER, HELD_BY_TEACHER]);
      assert.doesNotMatch(words(detail), /100%|73%/);
      assert.match(words(detail), /your teacher has not released this grade/);
    });
  });

  test(`${layout}: a held Test Cycle shows neither how its grade is made nor the approved one, and a hidden one no number of either`, async () => {
    await withGrades(layout, async ({ show, container, press }) => {
      const detail = () => words(layout === 'phone' ? one(container, 'data-open-grade', 'held').parentNode : one(container, 'data-grade-panel', 'held'));
      await show(withRetested({}));
      await press(one(container, 'data-open-grade', 'held'));
      assert.match(detail(), /6 of 6 done/);
      assert.doesNotMatch(detail(), /(?<!\d)(58|82|70|64)(?!\d)|Retest|Approved grade/);
      // The same two, released: this is what the hold keeps back.
      await show(withRetested({ status: GRADE_STATUS.GRADED, displayGrade: 70 }));
      assert.match(detail(), /58%.*82%/);
      assert.match(detail(), /Approved grade: 64%/);
      await press(one(container, 'data-hide-grade'));
      assert.doesNotMatch(detail(), /(?<!\d)(58|82|70|64)(?!\d)/);
      await press(one(container, 'data-hide-grade'));
    });
  });

  test(`${layout}: "Hide grade" masks every number on every tab, and shows them again`, async () => {
    await withGrades(layout, async ({ show, container, press, settle }) => {
      await show(withPastPeriod());
      assert.match(words(container), /44%/);
      if (layout === 'phone') assert.match(words(container), /Marking period 1 77%/);
      await press(one(container, 'data-hide-grade'));
      for (const id of ['all', 'raise', 'missing', 'teams', 'past'].filter((name) => tab(container, name))) {
        await press(tab(container, id));
        await settle();
        assert.equal(all(container, 'data-hide-grade').length, 1, `${id}: one Hide or Show grade`);
        if (id === 'all') await press(one(container, 'data-open-grade', 'closed'));
        // A section's share of the grade is not a grade.
        const shares = all(container, 'data-section').map((section) => section.childNodes[2]).filter(Boolean);
        for (const share of shares) if (/%/.test(share.textContent)) share.textContent = '';
        if (id !== 'teams') assert.doesNotMatch(words(container), /\d%/, id);
        // TEAMS' own numbers carry no percent sign, and stand beside every tab.
        assert.doesNotMatch(words(container), /(?<!\d)(68|61)(?!\d)/, `${id}: the TEAMS average and the projected number`);
        if (id === 'all') await press(one(container, 'data-open-grade', 'closed'));
      }
      // Wherever the student is, the way to show them again is on the page.
      assert.equal(all(container, 'data-hide-grade').length, 1);
      await press(one(container, 'data-hide-grade'));
      await press(tab(container, 'all'));
      assert.match(words(container), /44%/);
    });
  });
}

test('"Hide grade" is one answer for every screen, and never the next student\'s', async () => {
  const { gradesHiddenFor, setGradesHidden } = await import('../../src/platform/student/nextView/studentGradeHidden.js');
  setGradesHidden('s1', true);
  assert.deepEqual([gradesHiddenFor('s1'), gradesHiddenFor('s2'), gradesHiddenFor(null)], [true, false, false]);
  setGradesHidden('s1', false);
  assert.equal(gradesHiddenFor('s1'), false);
});

test('laptop: the table has the model\'s numbers, the three numbers their sources, and a projection its sentence', async () => {
  await withGrades('wide', async ({ show, container }) => {
    await show();
    const props = buildNewStudentGrades();
    const rows = all(container, 'data-grade-status');
    assert.deepEqual(rows.map((row) => row.getAttribute('data-grade-status')), props.gradeCenter.periodGroups[0].entries.map((entry) => entry.status));
    const closed = rows.find((row) => one(row, 'data-open-grade', 'closed'));
    assert.deepEqual(all(closed, 'data-cell').map((cell) => words(cell)), ['None', '100%', '25%', 'None', '50%']);
    assert.match(words(one(container, 'data-number', 'mathmaster')), /MathMaster.*44%/);
    assert.match(words(one(container, 'data-number', 'teams')), /Report card TEAMS.*68/);
    assert.match(words(one(container, 'data-number', 'projected')), /Projected TEAMS.*61/);
    assert.equal(words(one(container, 'data-projected-words')), props.teamsGrades.grades.classes[0].projected.disclaimer);
    assert.deepEqual(all(container, 'data-grades-tab').map(words), ['All 11', 'Raise my grade 3', 'Missing 1', 'Report card (TEAMS)']);
  });
});

test('phone: three segments; Missing is a filter on All', async () => {
  await withGrades('phone', async ({ show, container, press }) => {
    await show();
    assert.deepEqual(all(container, 'data-grades-tab').map(words), ['All 11', 'Raise my grade 3', 'Report card']);
    await press(one(container, 'data-missing-filter'));
    assert.deepEqual(all(container, 'data-grade-status').map((row) => row.getAttribute('data-grade-status')), [GRADE_STATUS.MISSING]);
    await press(one(container, 'data-missing-filter'));
    assert.equal(all(container, 'data-grade-status').length, 11);
  });
});

test('phone: one compact line says the projected number is an estimate; how they are figured has the rest, and its number only while shown', async () => {
  await withGrades('phone', async ({ show, container, press }) => {
    await show();
    const card = () => words(one(container, 'data-grade-numbers'));
    const { disclaimer } = buildNewStudentGrades().teamsGrades.grades.classes[0].projected;
    const figured = () => elements(container).find((element) => element.localName === 'button' && words(element) === 'How these are figured');
    assert.match(card(), /Projected is an estimate, not your grade/);
    assert.ok(!card().includes(disclaimer) && !one(container, 'data-missing-warning'));
    assert.equal(words(one(container, 'data-hide-grade')).replace(/^\S+ /, ''), 'Hide grade');
    await press(figured());
    assert.ok(card().includes(disclaimer));
    assert.match(card(), /1 missing.*6 graded.*TEAMS checked/);
    await press(one(container, 'data-show-missing'));
    assert.deepEqual(all(container, 'data-grade-status').map((row) => row.getAttribute('data-grade-status')), [GRADE_STATUS.MISSING]);
    await press(one(container, 'data-hide-grade'));
    assert.doesNotMatch(card(), /\d%|estimate/);
    assert.equal(words(one(container, 'data-hide-grade')).replace(/^\S+ /, ''), 'Show grade');
    await press(one(container, 'data-hide-grade'));
  });
});

test('the grade that is open tells the frame, whose Up place closes it; a press goes where today\'s does', async () => {
  await withGrades('wide', async ({ show, container, press, server, React }) => {
    const { studentFrameInside } = await server.ssrLoadModule('/src/platform/student/nextView/studentFrameInside.js');
    window.requestAnimationFrame = (run) => run();
    const went = [];
    const say = (name) => (...args) => went.push([name, ...args.filter((arg) => arg !== undefined).map((arg) => arg.key || arg.kind || arg)]);
    await show({ onOpenResult: say('result'), onStart: say('start'), onPractice: say('practice'), onOpenRecovery: say('recovery'), onWayAction: say('way') });
    assert.equal(studentFrameInside(), null);
    await press(one(container, 'data-open-grade', 'closed'));
    assert.deepEqual([studentFrameInside().level, studentFrameInside().title], ['grades', 'Functions & Domain/Range']);
    const panel = one(container, 'data-grade-panel');
    await press(buttonSaying(panel, 'See results'));
    await press(buttonSaying(panel, 'Try it again — no credit'));
    await React.act(async () => { studentFrameInside().onUp(); });
    assert.ok(!one(container, 'data-grade-panel'));
    assert.equal(studentFrameInside(), null);
    await press(one(container, 'data-open-grade', 'recovery'));
    await press(buttonSaying(one(container, 'data-recovery', 'dol'), 'Start Exit ticket Recovery'));
    await press(buttonSaying(one(container, 'data-grade-panel'), 'Continue'));
    await press(tab(container, 'raise'));
    await press(one(container, 'data-way-kind', 'practicePass'));
    assert.deepEqual(went, [['result', 'closed'], ['practice', 'closed'], ['recovery', 'recovery|dol'], ['start', 'recovery'], ['way', 'practicePass']]);
  });
});

test('Continue opens the question the button means, not only its assignment', async () => {
  await withGrades('wide', async ({ show, container, press }) => {
    const { gradeCenter } = buildNewStudentGrades();
    const entry = gradeCenter.entriesByAssignmentId.recovery;
    const at = (questionIndex) => ({ ...entry, actions: { ...entry.actions, start: { ...entry.actions.start, questionIndex } } });
    const withEntry = (changed) => ({ ...gradeCenter, entriesByAssignmentId: { ...gradeCenter.entriesByAssignmentId, recovery: changed }, periodGroups: gradeCenter.periodGroups.map((group) => ({ ...group, entries: group.entries.map((one) => (one === entry ? changed : one)) })) });
    const went = [];
    const onStart = (...args) => went.push(args);
    for (const questionIndex of [2, 0, undefined]) {
      await show({ gradeCenter: withEntry(at(questionIndex)), onStart });
      if (!one(container, 'data-grade-panel')) await press(one(container, 'data-open-grade', 'recovery'));
      await press(buttonSaying(one(container, 'data-grade-panel'), 'Continue'));
    }
    assert.deepEqual(went, [['recovery', 2], ['recovery', 0], ['recovery']]);
  });
});

test('a Late Pass is offered on this marking period\'s closed work, never on a past one\'s', async () => {
  const { gradeCenter } = buildNewStudentGrades();
  const closed = gradeCenter.entriesByAssignmentId.closed;
  const moved = {
    ...gradeCenter,
    periodGroups: gradeCenter.periodGroups.map((group) => ({ ...group, entries: group.entries.filter((entry) => entry !== closed) })),
    pastPeriodGroups: [{ period: { id: 'mp1', label: 'Marking period 1' }, summary: { ...gradeCenter.currentSummary, score: 77 }, entries: [closed] }],
  };
  for (const [center, offered] of [[gradeCenter, true], [moved, false]]) {
    await withGrades('wide', async ({ show, container, press }) => {
      await show({ gradeCenter: center, latePass: { onCheck: async () => ({}), onUse: async () => ({}) }, latePassesHeld: 2 });
      if (!offered) await press(tab(container, 'past'));
      await press(one(container, 'data-open-grade', 'closed'));
      assert.equal(/Late Pass/.test(words(one(container, 'data-grade-panel'))), offered);
    });
  }
});

test('late answers that wait for the teacher are said as today\'s Grades says them, on the row and in the grade that is open', async () => {
  // Three wait on work with nothing recorded, one on graded work; one on work the teacher excused, which says nothing.
  const waiting = { 'closed-too': 3, closed: 1, excused: 1 };
  const said = ['closed-too', 'closed', 'recovery'];
  const watchLateAnswers = (studentId, onCounts) => { assert.equal(studentId, buildNewStudentGrades({ missed: true }).studentId); onCounts(waiting); };
  const today = {};
  await withVite(async ({ server: vite, React, draw, container }) => {
    const { default: Today } = await vite.ssrLoadModule('/src/components/student/StudentGradeCenter.jsx');
    await draw(React.createElement(Today, { ...buildNewStudentGrades({ missed: true }), watchLateAnswers }));
    const { entriesByAssignmentId } = buildNewStudentGrades({ missed: true }).gradeCenter;
    for (const id of said) {
      const row = elements(container).find((node) => node.localName === 'article' && words(node).includes(entriesByAssignmentId[id].title));
      today[id] = { sentence: words(one(row, 'data-late-answers')), headline: words(row).includes('Waiting for your teacher'), missed: words(row).includes(entriesByAssignmentId[id].exclusionText || '\0') };
    }
  });
  assert.deepEqual(today['closed-too'], { sentence: '3 of your answers arrived after this assignment closed. Your teacher will decide if they count.', headline: true, missed: false });
  assert.deepEqual([today.closed.headline, today.closed.sentence?.slice(0, 22), today.recovery.sentence], [false, '1 of your answers arri', null]);
  for (const layout of ['wide', 'tablet', 'phone']) {
    await withGrades(layout, async ({ show, container, press }) => {
      await show({ ...buildNewStudentGrades({ missed: true }), watchLateAnswers });
      const rowOf = (id) => all(container, 'data-grade-status').find((row) => one(row, 'data-open-grade', id));
      for (const id of said) {
        const { exclusionText } = buildNewStudentGrades({ missed: true }).gradeCenter.entriesByAssignmentId[id];
        assert.equal(words(rowOf(id)).includes('Waiting for your teacher'), today[id].headline, `${layout}, ${id}: the row`);
        await press(one(container, 'data-open-grade', id));
        const opened = layout === 'phone' ? rowOf(id) : one(container, 'data-grade-panel', id);
        assert.deepEqual({
          sentence: words(one(opened, 'data-late-answers')), headline: words(opened).includes('Waiting for your teacher'), missed: words(opened).includes(exclusionText || '\0'),
        }, today[id], `${layout}, ${id}: open`);
        await press(one(container, 'data-open-grade', id));
      }
      // The next student on the same computer is told nothing of the last one's.
      await show({ ...buildNewStudentGrades({ missed: true }), studentId: 'someone-else', watchLateAnswers: noneWait });
      assert.doesNotMatch(words(container), /Waiting for your teacher/);
    });
  }
});

test('one Grades is drawn: the new one where the frame is, today\'s on a page without it', async () => {
  await withVite(async ({ server, React, draw, settle, container }) => {
    const { StudentNextScreen } = await server.ssrLoadModule('/src/app/student/next/studentNextScreen.js');
    const { default: Grades } = await server.ssrLoadModule('/src/components/student/next/StudentGradesNext.jsx');
    const props = { ...buildNewStudentGrades(), watchLateAnswers: noneWait, studentId: 's1', next: { student: { id: 's1' } } };
    let todays = 0;
    const today = () => { todays += 1; return React.createElement('i', null, 'today'); };
    const screen = (key) => React.createElement(StudentNextScreen, { key, next: Grades, today, props });
    document.documentElement.dataset.studentView = 'new';
    await draw(screen('framed'));
    await settle();
    assert.ok(one(container, 'data-grades-tab', 'all'), 'the new Grades');
    assert.equal(todays, 0, 'a hidden copy of today\'s would ask for the TEAMS grades a second time');
    delete document.documentElement.dataset.studentView;
    const { studentViewOptedIn } = await server.ssrLoadModule('/src/app/student/next/studentFrameSlot.js');
    assert.equal(studentViewOptedIn('s1', { search: '?classic=1', storage: { setItem() {} }, replace() {} }), false, 'sent back to today\'s view');
    await draw(screen('plain'));
    await settle();
    assert.equal(words(container), 'today');
  });
});

test('the stylesheet reaches only this screen, asks no width, and stays under every layer of the frame', () => {
  const sheet = readFileSync(new URL('../../src/components/student/next/studentGradesNext.css', import.meta.url), 'utf8');
  const rules = parseCss(sheet);
  assert.ok(rules.length > 60);
  for (const rule of rules) {
    for (const selector of rule.selectors) assert.match(selector, /^\.sv-g/, selector);
    for (const atRule of rule.atRules) assert.doesNotMatch(atRule, /width/);
    assert.equal(rule.declarations['z-index'], undefined);
    const size = rule.declarations['font-size']?.value;
    if (size) assert.match(size, /var\(--mm-px\)/, `${rule.selectors}: ${size}`);
  }
});

test('a student whose district has no gradebook sync has no report card tab, and reads nothing of TEAMS', async () => {
  const had = [globalThis.__SCREENS_FOLLOW_DISTRICT__, globalThis.mathmasterDistrict];
  const lacking = { features: { gradebookSync: false, lmsSync: false } };
  try {
    for (const layout of ['wide', 'tablet', 'phone']) {
      await withGrades(layout, async ({ container, show }) => {
        for (const [on, district, there] of [[true, lacking, false], [true, undefined, true], [false, lacking, true]]) {
          globalThis.__SCREENS_FOLLOW_DISTRICT__ = on;
          globalThis.mathmasterDistrict = district;
          await show({ teamsGrades: { status: 'none', grades: null, reason: null }, key: `${on}-${there}` });
          assert.equal(Boolean(tab(container, 'teams')), there, `${layout}, switch ${on}`);
          assert.ok(tab(container, 'raise'), layout);
          if (!there) assert.doesNotMatch(container.textContent, /TEAMS|Report card/);
        }
      });
    }
  } finally {
    [globalThis.__SCREENS_FOLLOW_DISTRICT__, globalThis.mathmasterDistrict] = had;
  }
});
