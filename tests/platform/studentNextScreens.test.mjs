// THE NEW STUDENT VIEW'S ASSIGNMENTS LIST AND ASSIGNMENT PAGE, DRAWN (the
// student view build, slice 3), and how they take the place of today's.
//
// React really mounts them (react-dom/client on helpers/minimalDom.mjs), on
// one student's week from the real models (fixtures/studentTodayScreens.mjs).
// A press is the handler React put on the element, called as the browser would.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { ASSIGNMENTS, CLASS_ID, NOW, STUDENT_ID, TRACKER, PROVIDERS, buildScreens } from './fixtures/studentTodayScreens.mjs';
import { buildStudentGradeCenter, findGradeCenterEntry } from '../../src/platform/student/studentGradeCenterModel.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));
const find = (node, match) => elements(node).filter(match);
const named = (node) => node.getAttribute('aria-label') || node.textContent;
const button = (node, words) => find(node, (element) => element.localName === 'button' && named(element) === words)[0];
const has = (name, value) => (element) => element.hasAttribute?.(name) && (value === undefined || element.getAttribute(name) === value);

let server;
let restoreDom;
let React;
let createRoot;
const phoneWas = { phone: false };
test.before(async () => {
  const { createServer } = await import('vite');
  // Nothing is connected: these screens listen for the student's late answers, and with the app's own Firebase that asks the live project.
  const inert = path.join(root, 'tests/platform/helpers/inertFirebase.mjs');
  server = await createServer({
    configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null },
    resolve: { alias: [{ find: /^firebase\/.*$/, replacement: inert }, { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: inert }] },
  });
  restoreDom = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  React = (await import('react')).default;
  ({ createRoot } = await import('react-dom/client'));
  window.matchMedia = (query) => ({ matches: !phoneWas.phone && query.includes('min-width'), addEventListener() {}, removeEventListener() {} });
});
test.after(async () => { restoreDom?.(); await server?.close(); });

const mounted = async (run, { phone = false } = {}) => {
  phoneWas.phone = phone;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const reactRoot = createRoot(container);
  const propsOf = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))];
  try {
    await run({
      container,
      draw: (element) => React.act(async () => { reactRoot.render(element); }),
      press: (node, event = {}) => { assert.ok(node, 'there is such a button'); return React.act(async () => { await propsOf(node).onClick({ preventDefault() {}, ...event }); }); },
      key: (node, name) => React.act(async () => { propsOf(node).onKeyDown({ key: name, preventDefault() {} }); }),
    });
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    document.body.removeChild(container);
  }
};
const load = async (name) => (await server.ssrLoadModule(`/src/components/student/next/${name}.jsx`)).default;
const week = buildScreens();
// The one choice every new screen reads (studentGradeHidden.js), as pressing "Hide grade" anywhere makes it.
const hideGrades = async (hidden, studentId = STUDENT_ID) => {
  const { setGradesHidden } = await server.ssrLoadModule('/src/platform/student/nextView/studentGradeHidden.js');
  await React.act(async () => { setGradesHidden(studentId, hidden); });
};
const nextFor = (held = 1) => {
  const asked = [];
  return {
    asked,
    student: { id: STUDENT_ID, classId: CLASS_ID, classPeriod: 'Period 1' },
    rewardWallet: { latePasses: { count: held } },
    latePass: {
      assignments: ASSIGNMENTS,
      loadUses: async () => { asked.push('uses'); return []; },
      loadPolicy: async () => { asked.push('policy'); return null; },
      onCheck: async () => ({}), onUse: async () => ({}),
    },
  };
};
const page = (id, extra = {}) => ({ entry: week.gradeEntryOf(id), todayEntry: week.todayEntryOf(id), upNext: week.upNextAfter(id), nowValue: NOW, next: nextFor(), ...extra });

test('the list: one h1, real tabs moved with the arrow keys, and each button calls today\'s own handler', async () => {
  const List = await load('StudentNextAssignments');
  await mounted(async ({ container, draw, press, key }) => {
    const calls = [];
    const next = nextFor();
    const props = {
      dashboard: { ...week.dashboard, nowValue: NOW }, gradeCenter: week.gradeCenter, studentId: 'tabs', next,
      onContinue: (...args) => calls.push(['continue', ...args]), onOpenResult: (...args) => calls.push(['open', ...args]), onPractice: (...args) => calls.push(['practice', ...args]),
    };
    await draw(React.createElement(List, props));
    assert.equal(find(container, (element) => element.localName === 'h1').length, 1);
    const tabs = () => find(container, has('role', 'tab'));
    assert.deepEqual(tabs().map((tab) => tab.textContent), ['To do 5', 'Upcoming 2', 'Can reopen 1', 'Done 2']);
    assert.deepEqual(tabs().map((tab) => propsTab(tab)), [0, -1, -1, -1], 'the tabs are one Tab stop');
    const panel = find(container, has('role', 'tabpanel'))[0];
    assert.equal(panel.getAttribute('aria-labelledby'), tabs()[0].getAttribute('id'));

    await press(button(container, 'Continue: Systems of Equations'));
    await press(button(container, 'Open Order of Operations'));
    assert.deepEqual(calls, [['continue', 'actionable', 1], ['open', 'due-today']]);

    await key(find(container, has('role', 'tablist'))[0], 'ArrowRight');
    assert.equal(tabs()[1].getAttribute('aria-selected'), 'true');
    await key(find(container, has('role', 'tablist'))[0], 'End');
    assert.equal(tabs()[3].getAttribute('aria-selected'), 'true');
    await key(find(container, has('role', 'tablist'))[0], 'ArrowRight');
    assert.equal(tabs()[0].getAttribute('aria-selected'), 'true', 'past the last is the first');

    // The Late Pass facts are read once when the screen opens, not on each draw.
    await draw(React.createElement(List, { ...props, next: { ...next, latePass: { ...next.latePass } } }));
    assert.deepEqual(next.asked, ['uses', 'policy']);
    assert.equal(find(container, (element) => element.localName === 'nav').length, 0, 'the ways around are the frame\'s');
  });
});
const propsTab = (node) => Number(node.getAttribute('tabindex'));

test('a phone row is one button to the assignment\'s page', async () => {
  const List = await load('StudentNextAssignments');
  await mounted(async ({ container, draw, press }) => {
    const opened = [];
    await draw(React.createElement(List, { dashboard: { ...week.dashboard, nowValue: NOW }, gradeCenter: week.gradeCenter, studentId: 'phone', next: nextFor(), onOpenResult: (id) => opened.push(id) }));
    assert.equal(find(container, (element) => element.localName === 'table').length, 0);
    const rows = find(container, has('data-next-row'));
    assert.equal(rows.length, 5);
    assert.ok(rows.every((row) => row.localName === 'button' && find(row, (element) => element.localName === 'button').length === 0));
    await press(rows[0]);
    assert.deepEqual(opened, ['actionable']);
  }, { phone: true });
});

test('the assignment page: Continue lands on the "Today" rule\'s question, and hidden grades are hidden everywhere', async () => {
  const Page = await load('StudentNextAssignment');
  for (const phone of [false, true]) {
    await mounted(async ({ container, draw, press }) => {
      const calls = [];
      const props = page('actionable', { onContinue: (...args) => calls.push(args) });
      await draw(React.createElement(Page, props));
      await press(button(container, 'Continue Classwork Q2'));
      assert.deepEqual(calls, [['actionable', 1]]);
      const { displayGrade } = props.entry;
      assert.ok(container.textContent.includes(`${displayGrade}%`));
      await hideGrades(true);
      for (const cell of find(container, has('data-next-grade', 'number'))) assert.doesNotMatch(cell.textContent, /\d/);
      assert.ok(!container.textContent.includes(`${displayGrade}%`));
      assert.match(container.textContent, /grade hidden/);
      await hideGrades(false);
    }, { phone });
  }
});

test('the list: a grade hidden anywhere is hidden on every tab, and only for the student who hid it', async () => {
  const List = await load('StudentNextAssignments');
  for (const phone of [false, true]) {
    await mounted(async ({ container, draw }) => {
      await draw(React.createElement(List, { dashboard: { ...week.dashboard, nowValue: NOW }, gradeCenter: week.gradeCenter, studentId: 'hide', next: nextFor() }));
      const numbers = () => find(container, has('data-next-grade', 'number')).map((cell) => cell.textContent);
      const shown = numbers();
      assert.ok(shown.length > 0 && shown.every((text) => /\d%/.test(text)));
      await hideGrades(true, 'another-student');
      assert.deepEqual(numbers(), shown);
      await hideGrades(true);
      assert.ok(numbers().every((text) => !/\d/.test(text)));
      await hideGrades(false);
      assert.deepEqual(numbers(), shown);
    }, { phone });
  }
});

test('while the teacher holds the grade no score is on the page, hidden or shown', async () => {
  const Page = await load('StudentNextAssignment');
  const entry = findGradeCenterEntry(buildStudentGradeCenter({
    assignments: ASSIGNMENTS, classId: CLASS_ID, classPeriod: 'Period 1', studentId: STUDENT_ID, nowValue: NOW, tracker: TRACKER,
    providers: { ...PROVIDERS, assignmentHasHeldTeacherFeedback: () => true },
  }), 'actionable');
  assert.equal(typeof entry.sections.classwork.score, 'number', 'the entry still carries a section score');
  for (const phone of [false, true]) {
    for (const gradesHidden of [false, true]) {
      await mounted(async ({ container, draw }) => {
        await hideGrades(gradesHidden);
        await draw(React.createElement(Page, page('actionable', { entry })));
        const grades = find(container, has('data-next-grade'));
        assert.ok(grades.some((grade) => grade.textContent === 'Held by your teacher'));
        for (const grade of grades) assert.doesNotMatch(grade.textContent, /\d/);
        // The only percents left are what each section counts, which is no score.
        const shares = Object.values(entry.sectionShares).filter(Boolean).map((share) => `${share.sharePercent}%`);
        assert.deepEqual(container.textContent.match(/\d+%/g), shares);
        await hideGrades(false);
      }, { phone });
    }
  }
});

test('while the teacher holds the grade, neither Classroom\'s number nor a test\'s own scores are shown', async () => {
  const Page = await load('StudentNextAssignment');
  const graded = week.gradeEntryOf('actionable');
  const receipt = { grade: 88, stage: 'released-update', studentVisible: true };
  const testCycle = { originalTestGrade: 58, rawRetestGrade: 82 };
  for (const [what, extra, shown] of [
    ['Classroom\'s number', { classroomReceipt: receipt }, /Google Classroom shows 88%/],
    ['a test\'s own scores', { isTestCycle: true, testCycle }, /58%[\s\S]*82%/],
  ]) {
    for (const phone of [false, true]) {
      for (const feedbackHeld of [false, true]) {
        await mounted(async ({ container, draw }) => {
          await draw(React.createElement(Page, page('actionable', { entry: { ...graded, ...extra, feedbackHeld } })));
          if (feedbackHeld) assert.doesNotMatch(container.textContent, /88%|58%|82%/, what);
          else assert.match(container.textContent, shown, what);
        }, { phone });
      }
    }
  }
  // Nor a number only the teacher sees in Classroom.
  await mounted(async ({ container, draw }) => {
    await draw(React.createElement(Page, page('actionable', { entry: { ...graded, classroomReceipt: { ...receipt, studentVisible: false } } })));
    assert.doesNotMatch(container.textContent, /88%/);
  });
});

test('the grade so far says that unanswered questions count as 0, which is how it is figured, and says it only while there are some', async () => {
  const Page = await load('StudentNextAssignment');
  const entry = week.gradeEntryOf('actionable');
  const { attempted, total, unanswered, creditOnAttempted, score } = entry.overall;
  assert.deepEqual([attempted, unanswered, creditOnAttempted], [1, 3, 100], 'one question answered, and right');
  assert.equal(score, Math.round((attempted / total) * creditOnAttempted), 'the other three are in the number, as 0');
  const words = /Questions you have not answered yet count as 0 for now\./;
  for (const [id, said] of [['actionable', true], ['finished', false], ['closed', false]]) {
    await mounted(async ({ container, draw }) => {
      await draw(React.createElement(Page, page(id)));
      assert.equal(words.test(container.textContent), said, id);
      assert.doesNotMatch(container.textContent, /Counts what you have answered/);
    });
  }
});

test('work the teacher paused or took down cannot be continued from its page', async () => {
  const Page = await load('StudentNextAssignment');
  const entry = week.gradeEntryOf('actionable');
  for (const closedByTeacher of ['paused', 'archived']) {
    await mounted(async ({ container, draw }) => {
      await draw(React.createElement(Page, page('actionable', { entry: { ...entry, closedByTeacher } })));
      assert.equal(find(container, (element) => element.localName === 'button' && named(element).startsWith('Continue')).length, 0, closedByTeacher);
    });
  }
});

test('"Try again" on a row opens the no-credit practice, never the graded work', async () => {
  const List = await load('StudentNextAssignments');
  await mounted(async ({ container, draw, press }) => {
    const calls = [];
    const note = (name) => (...args) => calls.push([name, ...args]);
    await draw(React.createElement(List, { dashboard: { ...week.dashboard, nowValue: NOW }, gradeCenter: week.gradeCenter, studentId: 'again', next: { ...nextFor(0), latePass: null }, onContinue: note('continue'), onOpenResult: note('open'), onPractice: note('practice') }));
    await press(find(container, has('role', 'tab')).find((tab) => tab.textContent.startsWith('Done')));
    await press(find(container, (element) => element.localName === 'button' && named(element).startsWith('Try again'))[0]);
    assert.deepEqual(calls.map(([name]) => name), ['practice']);
  });
});

test('the next student on a shared Chromebook never has the last one\'s Late Pass uses', async () => {
  const useLatePass = (await server.ssrLoadModule('/src/components/student/next/useStudentNextLatePass.js')).default;
  const seen = {};
  const Probe = ({ next }) => { seen.windows = useLatePass(next, NOW).windows.length; return null; };
  await mounted(async ({ draw }) => {
    const first = nextFor();
    const open = { id: 'use', status: 'redeemed', assignmentId: 'past-due', windowEndsAt: new Date(NOW + 36e5).toISOString() };
    first.latePass.loadUses = async () => [open];
    await draw(React.createElement(Probe, { next: first }));
    assert.equal(seen.windows, 1);
    // The second one's own reads have not answered yet.
    const waits = () => new Promise(() => {});
    await draw(React.createElement(Probe, { next: { ...first, student: { ...first.student, id: 'second' }, latePass: { ...first.latePass, loadUses: waits, loadPolicy: waits } } }));
    assert.equal(seen.windows, 0);
  });
});

test('My answers: Review My Work is mounted only when opened, and the answer history draws no element', async () => {
  const Page = await load('StudentNextAssignment');
  const History = await load('StudentNextAnswerHistory');
  const Review = () => React.createElement('p', { 'data-review': '' }, 'the review');
  await mounted(async ({ container, draw, press }) => {
    await draw(React.createElement('div', null, React.createElement(History)));
    assert.equal(find(container, () => true).length, 1, 'only the div around it');
    await draw(React.createElement(Page, page('closed', { reviewPanel: React.createElement(Review) })));
    assert.equal(find(container, has('data-review')).length, 0, 'its read, and its Late Pass choice, wait for the student');
    await press(button(container, 'Review: Classwork'));
    assert.equal(find(container, has('data-review')).length, 1);
    assert.doesNotMatch(container.textContent, /coming soon|history/i);
  });
});

test('Review My Work\'s Late Pass choice still comes before any solution (decision 69), on the new page', async () => {
  const Page = await load('StudentNextAssignment');
  const ReviewMyWork = (await server.ssrLoadModule('/src/components/student/ReviewMyWork.jsx')).default;
  await mounted(async ({ container, draw, press }) => {
    const asked = [];
    const answer = async (id, choice) => { asked.push([id, choice.latePass]); return { latePassChoice: { passesHeld: 1, windowEndsWords: 'Thu 10:00 am' } }; };
    await draw(React.createElement(Page, page('closed', { reviewPanel: React.createElement(ReviewMyWork, { assignment: ASSIGNMENTS.find((one) => one.id === 'closed'), load: answer }) })));
    assert.deepEqual(asked, [], 'opening the page asks for no answers');
    await press(button(container, 'Review: Classwork'));
    await React.act(async () => { await Promise.resolve(); });
    assert.deepEqual(asked, [['closed', 'ask']]);
    assert.equal(find(container, has('data-review-late-pass-choice')).length, 1);
    await press(find(container, has('data-see-solutions-anyway'))[0]);
    assert.deepEqual(asked.at(-1), ['closed', 'seeSolutions'], 'only the student\'s own press asks for the solutions');
  });
});

test('a closed assignment offers the Late Pass and the no-credit retry; an open one asks for neither', async () => {
  const Page = await load('StudentNextAssignment');
  await mounted(async ({ container, draw, press }) => {
    const again = [];
    const closed = nextFor(1);
    await draw(React.createElement(Page, page('closed', { next: closed, onPractice: (id) => again.push(id) })));
    assert.ok(button(container, 'Use a Late Pass'));
    await press(find(container, has('data-result-try-again'))[0]);
    assert.deepEqual(again, ['closed']);
    await draw(React.createElement(Page, page('closed', { next: nextFor(0) })));
    assert.equal(button(container, 'Use a Late Pass'), undefined, 'none held, none offered');
    const open = nextFor(1);
    await draw(React.createElement(Page, { ...page('actionable', { next: open }), key: 'open' }));
    assert.deepEqual(open.asked, [], 'open work reads nothing about Late Passes');
    assert.equal(find(container, has('data-result-try-again')).length, 0);
  });
});

test('"Practice this skill" is on a closed assignment only when it teaches a Path skill, and opens that skill', async () => {
  const Page = await load('StudentNextAssignment');
  await mounted(async ({ container, draw, press }) => {
    const opened = [];
    const drawFor = (assignment, sectionKey = null) => draw(React.createElement(Page, page('closed', { practiceSkillFor: { assignment, questionIndex: 0, sectionKey }, onPracticeSkill: (code) => opened.push(code) })));
    const teaches = { id: 'closed', questions: [{ prompt: 'x', alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary' }] }] };
    await drawFor(teaches);
    await press(button(container, 'Practice this skill'));
    assert.deepEqual(opened, ['A.5A'], 'the skill, and never the press itself');
    await drawFor({ id: 'closed', questions: [{ prompt: 'x' }] });
    assert.equal(button(container, 'Practice this skill'), undefined);
    await drawFor(teaches, 'practice');
    assert.equal(button(container, 'Practice this skill'), undefined, 'a split post\'s section');
  });
});

test('why a start landed here is said and takes focus; a missing assignment has a way on', async () => {
  const Page = await load('StudentNextAssignment');
  await mounted(async ({ container, draw, press }) => {
    await draw(React.createElement(Page, page('locked-practice', { notice: { kind: 'paused', title: 'Your teacher paused this', text: 'It will be back.' }, onContinue: () => {} })));
    const heading = find(container, (element) => element.localName === 'h2' && element.textContent === 'Your teacher paused this')[0];
    assert.equal(heading.getAttribute('tabindex'), '-1');
    assert.equal(document.activeElement, heading);
    const went = [];
    await draw(React.createElement(Page, { entry: null, next: nextFor(), onViewAllAssignments: () => went.push('assignments') }));
    await press(button(container, 'All assignments'));
    assert.deepEqual(went, ['assignments']);
  });
});

test('the new screen is drawn only while the frame is on the page; without it the student keeps today\'s', async () => {
  const { StudentNextScreen, withNextScreen } = await server.ssrLoadModule('/src/app/student/next/studentNextScreen.js');
  const { studentViewOptedIn } = await server.ssrLoadModule('/src/app/student/next/studentFrameSlot.js');
  const New = () => React.createElement('p', null, 'new');
  const screen = (id, waitMs) => React.createElement(StudentNextScreen, { next: New, today: () => React.createElement('p', null, 'today'), props: { next: { student: { id } } }, waitMs });
  const html = document.documentElement;
  html.dataset ||= {};
  delete html.dataset.studentView;
  assert.equal(studentViewOptedIn('not-in', { search: '?classic=1', storage: { setItem() {} }, replace() {} }), false, 'sent back to today\'s view');
  await mounted(async ({ container, draw }) => {
    await draw(screen('not-in'));
    assert.equal(container.textContent, 'today');
  });
  html.dataset.studentView = 'new';
  await mounted(async ({ container, draw }) => {
    await draw(screen('in'));
    assert.equal(container.textContent, 'new');
    // The chrome failed and left: its ways around are gone, so today's screen, which has its own.
    delete html.dataset.studentView;
    await draw(screen('in'));
    assert.equal(container.textContent, 'today');
  });
  // Opted in, the chrome still on its way: busy, then today's screen, and that stays for the visit.
  assert.equal(studentViewOptedIn('waiting', { search: '?studentView=new', storage: { setItem() {}, getItem: () => 'on' }, replace() {} }), true);
  await mounted(async ({ container, draw }) => {
    await draw(screen('waiting', 5));
    assert.equal(find(container, has('aria-busy', 'true')).length, 1);
    await React.act(async () => { await new Promise((resolve) => { setTimeout(resolve, 30); }); });
    assert.equal(container.textContent, 'today');
    html.dataset.studentView = 'new';
    await draw(screen('waiting', 5));
    assert.equal(container.textContent, 'today');
    delete html.dataset.studentView;
  });
  // Home's idle prefetch fetches the new code only on a page that draws the frame.
  const fetched = [];
  const today = withNextScreen({ prefetch: () => fetched.push('today') }, { prefetch: () => fetched.push('new') });
  await today.prefetch();
  html.dataset.studentView = 'new';
  await today.prefetch();
  delete html.dataset.studentView;
  assert.deepEqual(fetched, ['today', 'today', 'new']);
});

test('a press anywhere on a laptop row opens that row\'s page, and no button is stretched over a table row (Safari)', async () => {
  const List = await load('StudentNextAssignments');
  await mounted(async ({ container, draw, press }) => {
    const calls = [];
    await draw(React.createElement(List, { dashboard: { ...week.dashboard, nowValue: NOW }, gradeCenter: week.gradeCenter, studentId: 'row', next: nextFor(), onOpenResult: (id) => calls.push(id), onContinue: () => calls.push('continue') }));
    const row = (id) => find(container, has('data-next-row', id))[0];
    assert.equal(row('due-today').localName, 'tr');
    const on = (nearestButton) => ({ target: { closest: (selector) => { assert.equal(selector, 'button'); return nearestButton; } } });
    await press(row('due-today'), on(null));
    await press(row('actionable'), on(null));
    assert.deepEqual(calls, ['due-today', 'actionable'], 'each row opens its own page');
    // A button in the row has its own press, which comes up through the row as well: the row leaves it alone.
    await press(row('due-today'), on({}));
    assert.deepEqual(calls, ['due-today', 'actionable']);
  });
  // Safari has long drawn no box for "position: relative" on a <tr> (WebKit bug 240961), so what is placed inside a row
  // is placed on the page: the last row's button lay over every tab, field and row. Nothing in this table may rely on it.
  const css = fs.readFileSync(path.join(root, 'src/components/student/next/studentNextScreens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
  const placed = rules.filter(({ selector, body }) => /svn-(row|table|button|actions|title)/.test(selector) && /position:\s*(relative|absolute)/.test(body));
  assert.deepEqual(placed.map(({ selector }) => selector), []);
});
