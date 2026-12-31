// MY PATH, RECOVERY, THE TEST CYCLE, TESTS AND REWARDS IN THE NEW STUDENT VIEW
// (the student view build, slice 6). They stay today's screens. Held here:
// - placeScreen draws today's screen once, with the props it was given; alone
//   when the student is not on the new view; still when the new part breaks;
// - the marks today's screens make: what the frame is told, and that the way
//   out presses today's own Back button;
// - every line added to today's files is a prop folded away with the switch
//   off, and none is on a screen a secure Test is taken on.
// The look, the reads and the secure Test are tests/browser/newStudentViewPlaces.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { asShipped } from './helpers/newStudentScreens.mjs';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { parseCss } from './helpers/cssRules.mjs';
import { leavePlace, placeExit, placeQuestion, placeQuestionFacts, placeState, subscribePlace } from '../../src/platform/student/nextView/studentPlaceState.js';

const { parseAst } = createRequire(import.meta.url)('rolldown/parseAst');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const raw = (file) => readFileSync(path.join(root, file), 'utf8');
const settled = () => new Promise((resolve) => { queueMicrotask(resolve); });
const button = (log, name) => ({ click: () => log.push(name) });

test('the way out presses today\'s own Back button, the one in front, and nothing when there is none', async () => {
  const pressed = [];
  const behind = placeExit('Corrections');
  const front = placeExit('Your answers');
  const [back, over] = [button(pressed, 'corrections'), button(pressed, 'review')];
  behind.ref(back);
  await settled();
  front.ref(over);
  await settled();
  assert.equal(placeState().exit.facts.title, 'Your answers');
  leavePlace();
  // The screen behind is drawn again: React lets go of its button and takes it back. It does not come to the front.
  behind.ref(null);
  const again = placeExit('Corrections');
  again.ref(back);
  await settled();
  leavePlace();
  front.ref(null);
  await settled();
  assert.equal(placeState().exit.facts.title, 'Corrections');
  leavePlace();
  assert.deepEqual(pressed, ['review', 'review', 'corrections']);
  again.ref(null);
  await settled();
  assert.equal(placeState().exit, null);
});

test('the frame is told when what it shows changes, and not on every draw', async () => {
  let told = 0;
  const stop = subscribePlace(() => { told += 1; });
  const node = {};
  const facts = (number, next) => ({ title: 'T', sectionLabel: 'S', number, count: 3, previous: null, next });
  const draw = async (before, now) => { before?.ref(null); now.ref(node); await settled(); return now; };
  let mark = await draw(null, placeQuestion(facts(1, () => 'old')));
  assert.equal(told, 1);
  mark = await draw(mark, placeQuestion(facts(1, () => 'new')));
  assert.equal(told, 1, 'the same words, a new handler: nobody is told');
  assert.equal(placeQuestionFacts().next(), 'new', 'and the press uses the handler of the last draw');
  mark = await draw(mark, placeQuestion(facts(2, () => 'new')));
  assert.equal(told, 2);
  mark.ref(null);
  await settled();
  assert.deepEqual([told, placeState().question, placeQuestionFacts()], [3, null, null]);
  stop();
});

test('the breadcrumb\'s words follow the screen: the same button, a new title', async () => {
  const node = {};
  const titles = [];
  const stop = subscribePlace(() => titles.push(placeState().exit?.facts.title));
  const first = placeExit('Slope');
  first.ref(node);
  await settled();
  first.ref(null);
  const second = placeExit('Intercepts');
  second.ref(node);
  await settled();
  second.ref(null);
  await settled();
  assert.deepEqual(titles, ['Slope', 'Intercepts', undefined]);
  stop();
});

test('a question with steps says so, one without does not, none gives no mark, and the box\'s own ref is kept', () => {
  const facts = { title: 'T', sectionLabel: 'S', number: 1, count: 1 };
  assert.equal(placeQuestion(facts)['data-place-question'], 'one');
  assert.equal(placeQuestion({ ...facts, next: () => {} })['data-place-question'], 'steps');
  assert.equal(placeQuestion(null), null);
  const own = { current: null };
  const mark = placeQuestion(facts, own);
  const node = {};
  mark.ref(node);
  assert.equal(own.current, node);
  mark.ref(null);
  assert.equal(own.current, null);
});

test('placeScreen draws today\'s screen: with no box while there is no frame, in its box while there is, never drawn afresh, and still when the new part breaks', async (t) => {
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: false, root, logLevel: 'silent', appType: 'custom', define: { 'globalThis.__NEW_STUDENT_VIEW__': 'true' }, server: { middlewareMode: true, hmr: false, watch: null } });
  const restore = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const quiet = console.error;
  t.after(async () => { console.error = quiet; delete globalThis.mathmasterPlace; restore?.(); await server.close(); });
  const React = (await import('react')).default;
  const { createRoot } = await import('react-dom/client');
  const { StudentFrameBoundary } = await server.ssrLoadModule('/src/app/student/next/studentFrameSlot.js');
  const { placeScreen } = await server.ssrLoadModule('/src/app/student/next/studentPlaceSlot.js');
  const watching = [];
  globalThis.MutationObserver = class { constructor(told) { watching.push(told); } observe() {} disconnect() {} };
  const drawn = [];
  let mounts = 0;
  const Today = (props) => { drawn.push(props); React.useEffect(() => { mounts += 1; }, []); return React.createElement('p', null, 'today'); };
  const Beside = ({ place }) => React.createElement('i', null, `beside ${place}`);
  const given = () => {};
  const open = async (Screen, run) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const made = createRoot(container);
    await React.act(async () => { made.render(React.createElement(Screen, { onExit: given })); });
    const seen = () => { const [box] = container.childNodes; return [container.textContent, box.getAttribute('data-student-place'), box.getAttribute('class')]; };
    const frame = (is) => React.act(async () => { if (is) document.documentElement.dataset.studentFrame = 'drawn'; else delete document.documentElement.dataset.studentFrame; watching.forEach((told) => told()); });
    await run({ seen, frame });
    await React.act(async () => { made.unmount(); });
  };
  const Place = placeScreen(Today, 'recovery', { StudentFrameBoundary, Beside });
  await open(Place, async ({ seen, frame }) => {
    assert.deepEqual(seen(), ['today', null, null]);
    assert.deepEqual(Object.keys(globalThis.mathmasterPlace), ['placeExit', 'placeQuestion', 'placeGrade', 'placeGradeWords', 'placeGradeAway'], 'the marks are there for the screen to use');
    await frame(true);
    assert.deepEqual(seen(), ['beside recoverytoday', 'recovery', 'svp svp--recovery']);
    await frame(false);
    assert.deepEqual(seen(), ['today', null, null], 'a secure Test starts: the frame goes, and the box with it');
    await frame(true);
  });
  assert.equal(mounts, 1, 'today\'s screen is mounted once, whatever the frame does');
  console.error = () => {};
  await open(placeScreen(Today, 'recovery', { StudentFrameBoundary, Beside: () => { throw new Error('planted'); } }), async ({ seen }) => assert.deepEqual(seen(), ['today', 'recovery', 'svp svp--recovery']));
  assert.ok(drawn.every((props) => props.onExit === given && Object.keys(props).length === 1), 'today\'s screen is given App\'s props and no others');
});

test('each place is today\'s own screen, and with the switch off it is today\'s line (lazyScreens.js)', () => {
  const source = raw('src/app/lazyScreens.js');
  const shipped = asShipped(source);
  const called = [...source.matchAll(/(\w+)\(inPlace\((.*?\)), '([A-Za-z]+)'\)/g)].map(([, by, load, place]) => [place, by, load]);
  assert.deepEqual(called, [
    ['path', 'lazy', "() => import('../components/student/MyMathPathApp.jsx')"],
    ['tests', 'lazy', "() => import('../components/assessment/StudentSecureExamDashboard.jsx')"],
    ['liveChallenge', 'lazy', "() => import('../components/liveChallenge/LiveChallengeStudent.jsx')"],
    ['testCycle', 'lazy', "() => import('../components/student/TestCycleCard.jsx')"],
    ['recovery', 'lazy', "() => import('../components/student/SectionRecoveryRunner.jsx')"],
    ['rewards', 'studentScreen', "() => import('../components/student/rewards/StudentRewardsCenter.jsx')"],
  ]);
  for (const [, by, load] of called) assert.ok(shipped.includes(` = ${by}(${load}`), load);
  // Rewards says what today's says while it opens.
  assert.equal(source.split("StudentRewardsCenter.jsx'), 'rewards'), 'Opening your rewards…')").length, 2);
  assert.equal(shipped.split('inPlace(').length, 1, 'no call is left with the switch off');
  // Never through StudentNextScreen: a place opened by its address would settle on today's look before the frame is here.
  assert.doesNotMatch(source, /withNextScreen\([^\n]*inPlace/);
});

test('the box is fetched beside today\'s screen, and a box that cannot load leaves the screen alone', async (t) => {
  const { createServer } = await import('vite');
  const on = async (value) => createServer({ configFile: false, root, logLevel: 'silent', appType: 'custom', define: { 'globalThis.__NEW_STUDENT_VIEW__': value }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
  const server = await on('true');
  t.after(() => server.close());
  const { inPlace } = await server.ssrLoadModule('/src/app/student/next/studentPlaceLoad.js');
  const module = { default: () => null };
  const boxed = await inPlace(async () => module, 'path')();
  assert.notEqual(boxed.default, module.default);
  await assert.rejects(inPlace(async () => { throw new Error('offline'); }, 'path')(), /offline/, 'a screen that cannot load fails as today');
  // Nothing of the box is in the first load: this small file imports only the two parts App's file already has.
  const source = raw('src/app/student/next/studentPlaceLoad.js');
  assert.deepEqual([...source.matchAll(/^import .*'(.*)';$/gm)].map((match) => match[1]), ['./studentFrameSlot.js', './studentQuestionSlot.js']);
  assert.match(source, /globalThis\.__NEW_STUDENT_VIEW__ \? import\('\.\/studentPlaceSlot\.js'\)\.catch\(\(\) => null\) : null/);
  // The same with no box to be had.
  const off = await on('false');
  t.after(() => off.close());
  assert.equal(await (await off.ssrLoadModule('/src/app/student/next/studentPlaceLoad.js')).inPlace(async () => module, 'path')(), module);
});

// Every mark in today's files: how many, and of which kind.
const MARKED = {
  'src/components/student/SectionRecoveryRunner.jsx': ['placeExit', 'placeQuestion', 'placeQuestion'],
  'src/components/student/PathSessionPlayer.jsx': ['placeExit', 'placeQuestion'],
  'src/components/student/TestCycleCard.jsx': ['placeExit', 'placeGradeWords', 'placeGrade', 'placeExit'],
  'src/components/student/TestCycleCorrections.jsx': ['placeExit', 'placeExit'],
  'src/components/assessment/SecureExamReview.jsx': ['placeGrade', 'placeGradeAway', 'placeGradeAway', 'placeExit', 'placeGrade', 'placeGradeAway', 'placeExit'],
  'src/components/student/WeeklyPathGoalPanel.jsx': ['placeGrade'],
  'src/components/liveChallenge/LiveChallengeStudent.jsx': ['placeExit'],
};
const same = (a, b) => JSON.stringify(a, (key, value) => (['start', 'end', 'range', 'loc'].includes(key) ? undefined : value)) === JSON.stringify(b, (key, value) => (['start', 'end', 'range', 'loc'].includes(key) ? undefined : value));
test('today\'s screens are marked in folds only: `{...(switch ? globalThis.mathmasterPlace?.mark(…) : null)}`, or `{switch ? globalThis.mathmasterPlace?.placeGrade(today) ?? today : today}`', () => {
  for (const [file, marks] of Object.entries(MARKED)) {
    const found = [];
    const walk = (node, parents) => {
      if (node.type === 'MemberExpression' && node.object?.name === 'globalThis' && ['__NEW_STUDENT_VIEW__', 'mathmasterPlace'].includes(node.property?.name)) {
        const spread = parents.findLast((parent) => parent.type === 'JSXSpreadAttribute');
        const drawn = parents.findLast((parent) => parent.type === 'JSXExpressionContainer');
        if (!spread && drawn?.expression.type === 'ConditionalExpression') {
          // A grade: what is asked to be masked, what is drawn with no place, and the off side are one expression, today's.
          const { test: by, consequent, alternate } = drawn.expression;
          const call = consequent.left?.type === 'ChainExpression' ? consequent.left.expression : consequent.left;
          assert.ok(by.property?.name === '__NEW_STUDENT_VIEW__' && consequent.operator === '??' && same(call.arguments[0], alternate) && same(consequent.right, alternate), file);
          if (node.property.name === 'mathmasterPlace') found.push(parents.at(-1).property.name);
          return;
        }
        assert.ok(spread, `${file}: the switch or the place is read outside a spread prop`);
        const fold = spread.argument.type === 'ParenthesizedExpression' ? spread.argument.expression : spread.argument;
        assert.deepEqual([fold.type, fold.test?.property?.name, fold.alternate?.type, fold.alternate?.value], ['ConditionalExpression', '__NEW_STUDENT_VIEW__', 'Literal', null], file);
        if (node.property.name === 'mathmasterPlace') found.push(parents.at(-1).property.name);
      }
      for (const value of Object.values(node)) for (const child of [value].flat()) if (child && typeof child.type === 'string') walk(child, [...parents, node]);
    };
    const source = raw(file);
    walk(parseAst(source, { lang: 'jsx', sourceType: 'module' }), []);
    assert.deepEqual(found, marks, file);
    assert.doesNotMatch(source, /import[^;]*(?:studentPlace|nextView)/, `${file}: an import here, off, moves the build's files`);
  }
});

test('a hidden grade is hidden on a place, for that student only; a sentence keeps its words; shown again, it is today\'s text', async (t) => {
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: false, root, logLevel: 'silent', appType: 'custom', define: { 'globalThis.__NEW_STUDENT_VIEW__': 'true' }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
  const restore = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  t.after(async () => { delete globalThis.mathmasterPlace; restore?.(); await server.close(); });
  const React = (await import('react')).default;
  const { createRoot } = await import('react-dom/client');
  const { StudentFrameBoundary } = await server.ssrLoadModule('/src/app/student/next/studentFrameSlot.js');
  const { placeScreen } = await server.ssrLoadModule('/src/app/student/next/studentPlaceSlot.js');
  const { setGradesHidden } = await server.ssrLoadModule('/src/platform/student/nextView/studentGradeHidden.js');
  globalThis.MutationObserver = class { observe() {} disconnect() {} };
  const Today = () => [['a', 'placeGrade', 58.5], ['b', 'placeGradeWords', 'Retest 82.5% did not beat the Test (90%, passing is 70%). 2 of 3 done.'], ['c', 'placeGradeAway', ' Below 480.']].map(([key, mark, value]) => React.createElement('p', { key }, globalThis.mathmasterPlace[mark](value)));
  const container = document.createElement('div');
  document.body.appendChild(container);
  const made = createRoot(container);
  await React.act(async () => { made.render(React.createElement(placeScreen(Today, 'testCycle', { StudentFrameBoundary, Beside: () => null }), { studentId: 's1' })); });
  const shown = '58.5Retest 82.5% did not beat the Test (90%, passing is 70%). 2 of 3 done. Below 480.';
  assert.equal(container.textContent, shown);
  await React.act(async () => { setGradesHidden('s1', true); });
  assert.equal(container.textContent.replaceAll('••grade hidden', '#'), '#Retest # did not beat the Test (#, passing is 70%). 2 of 3 done.', 'hidden at once, with the screen open');
  await React.act(async () => { setGradesHidden('s2', true); });
  assert.equal(container.textContent, shown, 'another student\'s choice is not this student\'s');
  await React.act(async () => { setGradesHidden('s1', true); setGradesHidden('s1', false); });
  assert.equal(container.textContent, shown);
  await React.act(async () => { made.unmount(); });
});

test('the screen a secure Test is taken on has no mark, and no rule of the new look reaches a page without the frame', () => {
  for (const file of ['SecureExamContainer', 'SecureExamQuestionPlayer', 'SecureExamNavigator', 'SecureExamSubmitReview', 'StudentSecureExamDashboard'].map((name) => `src/components/assessment/${name}.jsx`)) assert.doesNotMatch(raw(file), /mathmasterPlace|__NEW_STUDENT_VIEW__/, file);
  const rules = parseCss(raw('src/components/student/next/studentPlaces.css'));
  assert.ok(rules.length > 20);
  for (const rule of rules) for (const selector of rule.selectors) {
    assert.match(selector.trim(), /^html\[data-student-frame='drawn'\]|\[data-student-frame-slot\]:has\(> \.sv-top/, 'a secure Test in progress has no frame, so no rule here may reach it');
    assert.match(selector, /\.svp/);
  }
});
