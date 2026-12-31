// THE NEW STUDENT VIEW'S QUESTION FRAME (the student view build, slice 5;
// src/app/student/next/studentQuestionSlot.js says what it guarantees). By
// keyboard in a browser: tests/browser/newStudentViewQuestion.mjs. Here:
//   the fold     what today's files import and call leaves nothing in the
//                build while NEW_STUDENT_VIEW is off;
//   the question is never remounted by the frame arriving, or failing;
//   the tools    are the question's own buttons, so the calculator rules
//                (none in grades 6 and 7) decide here as they do today;
//   the sheet    a stylesheet that cannot reach today's page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAst } from 'rolldown/parseAst';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { parseCss } from './helpers/cssRules.mjs';
import { COLUMNS_QUERY, PHONE_QUERY, QUESTION_LAYOUT, SHORT_QUERY, questionLayout, questionUp, toolPressClosesSheet } from '../../src/app/student/next/questionFrameModel.js';
import { QUESTION_FORMATS_LESSON } from '../browser/teacherWorkflow/questionFormatsLesson.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const raw = (file) => readFileSync(path.join(root, file), 'utf8');
const squash = (text) => text.replace(/\s+/g, ' ').trim();
const NEXT = 'src/app/student/next/';
const WORKSPACE = 'src/app/student/assignmentWorkspaceView.jsx';
const BAR = 'src/components/student/MobileViewportContainer.jsx';

const walk = (node, visit, parents = []) => {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { node.forEach((entry) => walk(entry, visit, parents)); return; }
  if (typeof node.type === 'string') visit(node, parents);
  const next = typeof node.type === 'string' ? [...parents, node] : parents;
  for (const [key, value] of Object.entries(node)) if (key !== 'parent' && value && typeof value === 'object') walk(value, visit, next);
};
const isSwitch = (node) => node?.type === 'MemberExpression' && node.object?.name === 'globalThis' && node.property?.name === '__NEW_STUDENT_VIEW__';
const guards = (test_) => isSwitch(test_) || (test_?.type === 'LogicalExpression' && test_.operator === '&&' && guards(test_.left));
const folded = (parents, node) => parents.some((parent, index) => parent.type === 'ConditionalExpression' && guards(parent.test)
  && (parents[index + 1] ?? node) === parent.consequent);
const astOf = (file) => parseAst(raw(file), { lang: file.endsWith('x') ? 'jsx' : 'js', sourceType: 'module' });
const sourceFiles = (dir) => readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => (
  entry.isDirectory() ? sourceFiles(`${dir}/${entry.name}`) : /\.jsx?$/.test(entry.name) ? [`${dir}/${entry.name}`] : []));

test('today\'s files reach the frame in two folded places only', () => {
  const drawn = [];
  walk(astOf(WORKSPACE), (node, parents) => {
    if (node.type === 'JSXOpeningElement' && node.name?.name === 'StudentQuestionSlot') drawn.push({ node, parents });
  });
  assert.equal(drawn.length, 1);
  assert.ok(folded(drawn[0].parents, drawn[0].node), 'the slot is in the consequent of a globalThis.__NEW_STUDENT_VIEW__ test');
  const fold = drawn[0].parents.filter((parent) => parent.type === 'ConditionalExpression').at(-1);
  assert.equal(squash(raw(WORKSPACE).slice(fold.test.start, fold.test.end)), 'globalThis.__NEW_STUDENT_VIEW__ && !preview && !staarSectionShown && studentViewOptedIn(user?.id)',
    'the switch first, never in a teacher\'s preview, never on the STAAR screen, and only on a device opted in');
  assert.equal(raw(WORKSPACE).slice(fold.alternate.start, fold.alternate.end), '!preview && <TeacherAnswersList questions={askMyTeacher.questions} compact />',
    'off, it is the teacher\'s answers as before');
  // The question comes after the slot and is not in it: nothing of the frame can remount it.
  const slot = drawn[0].parents.at(-1);
  const held = [];
  let question = null;
  walk(slot, (node) => { if (node.type === 'JSXOpeningElement') held.push(node.name?.name); });
  walk(astOf(WORKSPACE), (node) => { if (node.type === 'JSXOpeningElement' && node.name?.name === 'QuestionEngine') question = node; });
  assert.deepEqual(held, ['StudentQuestionSlot', 'TeacherAnswersList']);
  assert.ok(slot.end < question.start, 'the slot is drawn first, so the phone\'s bar finds its dock');

  const bar = [];
  walk(astOf(BAR), (node, parents) => {
    if (node.type === 'MemberExpression' && node.property?.name === 'mathmasterQuestionWorkBar') bar.push({ node, parents });
  });
  assert.equal(bar.length, 2, 'asked for, then drawn');
  const barFold = bar[1].parents.filter((parent) => parent.type === 'IfStatement').at(-1);
  assert.equal(squash(raw(BAR).slice(barFold.test.start, barFold.test.end)), 'globalThis.__NEW_STUDENT_VIEW__ && globalThis.mathmasterQuestionWorkBar && isMobile && !isLandscape && (actionButtons || workBar)',
    'the switch first, so off the build drops it; and only for the bar of an upright phone');
  assert.equal(barFold.alternate, null, 'off, the bar holds its tools as before');
});

test('no file of today\'s imports the frame but the workspace: a second importer renames a shared file of the build', () => {
  const importers = sourceFiles('src').filter((file) => !file.startsWith(NEXT) && /(studentQuestionSlot|questionFrameStore|questionFrameModel|StudentQuestionFrame|studentQuestion\.css)/.test(
    raw(file).split('\n').filter((line) => /\bfrom '|import\(|^import '/.test(line)).join('\n')));
  assert.deepEqual(importers, [WORKSPACE]);
});

test('the slot and its store leave nothing behind with the switch off', () => {
  const imports = { 'studentQuestionSlot.js': ['./questionCalculatorPlace.js', './questionFrameStore.js', './studentFrameSlot.js', 'react'], 'questionFrameStore.js': ['react'], 'questionCalculatorPlace.js': [] };
  for (const [file, expected] of Object.entries(imports)) {
    const source = raw(NEXT + file);
    const ast = astOf(NEXT + file);
    assert.deepEqual(ast.body.filter((node) => node.type === 'ImportDeclaration').map((node) => node.source.value).sort(), expected, file);
    const unfolded = [];
    walk(ast, (node, parents) => {
      if ((node.type === 'ImportExpression' || (node.type === 'CallExpression' && node.callee?.name === 'lazy')) && !folded(parents, node)) unfolded.push(source.slice(node.start, node.end));
    });
    assert.deepEqual(unfolded, [], `${file}: every lazy() and import() is folded`);
    // An object of functions runs nothing either.
    const functionsOnly = (init) => init.type === 'ObjectExpression' && init.properties.every((property) => /FunctionExpression$/.test(property.value?.type));
    const quiet = (init) => !init || functionsOnly(init) || ['Literal', 'ArrowFunctionExpression'].includes(init.type) || (init.type === 'ArrayExpression' && init.elements.length === 0)
      || (init.type === 'ConditionalExpression' && isSwitch(init.test) && init.alternate.type === 'Literal');
    const running = ast.body.filter((node) => {
      const inner = node.type === 'ExportNamedDeclaration' ? node.declaration : node;
      if (['ImportDeclaration', 'FunctionDeclaration'].includes(inner.type)) return false;
      return inner.type !== 'VariableDeclaration' || !inner.declarations.every((entry) => quiet(entry.init));
    }).map((node) => source.slice(node.start, node.end));
    assert.deepEqual(running, [], `${file}: nothing runs when the file loads`);
  }
});

test('the layout, the way out and the press that closes the sheet', () => {
  assert.equal(questionLayout({ columns: true }), QUESTION_LAYOUT.COLUMNS);
  assert.equal(questionLayout({ phone: true, columns: true }), QUESTION_LAYOUT.PHONE);
  assert.equal(questionLayout(), QUESTION_LAYOUT.STACK, 'neither: today\'s order');

  assert.deepEqual(questionUp('Back to Assignments'), { kind: 'up', level: 'question', label: 'Assignments', name: 'Back to Assignments' });
  assert.equal(questionUp('Back to the lesson').label, 'lesson');
  assert.equal(questionUp(''), null, 'with no words for it, the frame\'s own Up place stays');

  const button = (over = {}) => ({ disabled: false, hasAttribute: (name) => (over.attributes || []).includes(name), ...over });
  const on = (found) => ({ closest: (selector) => (selector === 'button' ? found : null) });
  assert.equal(toolPressClosesSheet(on(button())), true);
  assert.equal(toolPressClosesSheet(on(button({ disabled: true }))), false);
  assert.equal(toolPressClosesSheet(on(button({ attributes: ['data-work-bar-more-toggle'] }))), false, 'More opens its menu from the sheet');
  assert.equal(toolPressClosesSheet(on(null)), false, 'between the tools');
  assert.equal(toolPressClosesSheet(null), false);
  assert.match(raw('src/QuestionEngine.jsx') + sourceFiles('src/components').map(raw).join(''), /data-work-bar-more-toggle/, 'the name the More button really carries');
});

const elements = (node) => node.childNodes.flatMap((child) => (child.nodeType === 1 ? [child, ...elements(child)] : []));

const withReact = async (run) => {
  const restoreDom = installMinimalDom({});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const React = (await import('react')).default;
  const { createRoot } = await import('react-dom/client');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const caught = [];
  const reactRoot = createRoot(container, { onCaughtError: (error) => caught.push(error) });
  const settle = async () => {
    for (let round = 0; round < 6; round += 1) await React.act(async () => { await new Promise((resolve) => { setTimeout(resolve, 5); }); });
  };
  try {
    await run({ React, container, caught, settle, render: async (element) => { await React.act(async () => { reactRoot.render(element); }); } });
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    delete globalThis.mathmasterQuestionWorkBar;
    restoreDom();
  }
};

for (const [how, end] of [
  ['arrives', (file) => file.resolve({ default: () => null })],
  ['throws while drawing', (file) => file.resolve({ default: () => { throw new Error('the frame broke'); } })],
  ['cannot be fetched', (file) => file.reject(new TypeError('Failed to fetch dynamically imported module'))],
]) {
  test(`the frame's file ${how}: the question keeps its half-typed answer and is mounted once`, async () => {
    const { StudentQuestionSlot } = await import('../../src/app/student/next/studentQuestionSlot.js');
    await withReact(async ({ React, container, settle, render, caught }) => {
      const mounts = [];
      let type;
      function Question() {
        const [typed, setTyped] = React.useState('');
        type = setTyped;
        React.useEffect(() => { mounts.push('mount'); return () => mounts.push('unmount'); }, []);
        return React.createElement('input', { value: typed, readOnly: true });
      }
      let file;
      const frame = React.lazy(() => new Promise((resolve, reject) => { file = { resolve, reject }; }));
      await render(React.createElement(StudentQuestionSlot, { host: {}, frame }, React.createElement(Question)));
      const field = container.querySelector('input');
      assert.ok(field, 'the question is on the screen before the frame\'s file arrives');
      await React.act(async () => { type('2x + '); });
      end(file);
      await settle();
      assert.equal(container.querySelector('input'), field, 'the same field');
      assert.equal(field.value, '2x + ');
      assert.deepEqual(mounts, ['mount']);
      assert.equal(caught.length > 0, how !== 'arrives', 'a frame that fails is caught beside the question');
    });
  });
}

test('the phone\'s tools are the question\'s own buttons: the frame draws no calculator the question did not', async () => {
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
  try {
    await withReact(async ({ React, container, render }) => {
      const { QuestionDock } = await server.ssrLoadModule(`/${NEXT}StudentQuestionFrame.jsx`);
      const own = ['Tools', 'Previous question', 'Next question', 'Close'];
      const names = () => elements(container).filter((element) => element.localName === 'button')
        .map((element) => element.getAttribute('aria-label') || element.textContent.replace(/, your.*/, '').trim());
      const tool = (name, pressed) => React.createElement('button', { key: name, type: 'button', onClick: pressed }, name);
      await render(React.createElement(QuestionDock, null, [tool('Scratchpad'), tool('Hint')]));
      assert.deepEqual(names(), [own[0], own[1], own[2], 'Scratchpad', 'Hint', own[3]], 'what the question drew, and the frame\'s own four');
      const modals = () => elements(container).filter((element) => element.hasAttribute('aria-modal')).length;
      assert.equal(modals(), 0, 'closed, the sheet is no modal: the question would put no cursor in an answer box');
      await render(React.createElement(QuestionDock, null, [tool('Scratchpad'), tool('Calculator'), tool('Hint')]));
      assert.ok(names().includes('Calculator'), 'a calculator the question did draw is kept');
      await render(React.createElement(QuestionDock, null, null));
      assert.deepEqual(names(), [own[1], own[2], own[3]], 'with no tools there is no Tools button');
    });
  } finally { await server.close(); }
});

test('a calculator opens beside the work, and what the student moved is theirs', async () => {
  const { calculatorBox, calculatorPlace, setCalculatorRoom } = await import('../../src/app/student/next/questionCalculatorPlace.js');
  // The question's box on a 1366px laptop (1228 wide from 122), in a 768px window and in the 650 a browser's own bars leave.
  const laptop = calculatorBox({ left: 122, top: 237, width: 1218, windowHeight: 768 });
  assert.deepEqual(laptop, { x: 122, y: 237, width: 360, height: 523 });
  assert.ok(1218 - laptop.width - 218 >= 640, 'the work keeps 640px');
  const short = calculatorBox({ left: 122, top: 237, width: 1218, windowHeight: 650 });
  assert.deepEqual([short.height, short.y + short.height], [420, 642], 'its least height, and inside the window');
  assert.equal(calculatorBox({ left: 122, top: 237, width: 1772, windowHeight: 1080 }).width, 604, 'no wider than today\'s');

  assert.equal(calculatorPlace.position, null);
  calculatorPlace.position = { x: 1, y: 2 };
  assert.equal(calculatorPlace.position, null, 'no columns: nothing is kept, and the calculator is today\'s');
  const { document } = globalThis;
  let workView = null;
  globalThis.document = { querySelector: () => workView };
  try {
    assert.equal(calculatorPlace.dock(), null);
    setCalculatorRoom({ left: 122, top: 237, width: 1218, windowHeight: 768 });
    assert.deepEqual(calculatorPlace.dock(), laptop);
    calculatorPlace.position = { x: 300, y: 200 };
    assert.deepEqual(calculatorPlace.position, { x: 300, y: 200 });
    workView = {};
    assert.equal(calculatorPlace.dock(), null, 'in Work View, today\'s place');
    setCalculatorRoom(null);
    assert.equal(calculatorPlace.position, null, 'on a phone, today\'s place');
  } finally { setCalculatorRoom(null); globalThis.document = document; }

  // Both calculators ask only inside a fold, so off they are today's.
  for (const file of ['src/components/CalculatorPanel.jsx', 'src/components/assessment/GraphingCalculatorPanel.jsx']) {
    const asked = [];
    walk(astOf(file), (node, parents) => { if (node.type === 'MemberExpression' && node.property?.name === 'mathmasterCalculatorPlace') asked.push({ node, parents }); });
    assert.ok(asked.length > 0, file);
    for (const { node, parents } of asked) {
      const inIf = parents.some((parent) => parent.type === 'IfStatement' && guards(parent.test));
      assert.ok(inIf || folded(parents, node), `${file} asks at ${node.start} outside the switch`);
    }
  }
});

test('the frame is given Classroom\'s grade only when the student may see it', () => {
  let given = null;
  walk(astOf(WORKSPACE), (node, parents) => {
    if (node.type === 'Property' && node.key?.name === 'classroomGrade' && parents.some((parent) => parent.type === 'JSXOpeningElement' && parent.name?.name === 'StudentQuestionSlot')) given = node.value;
  });
  const names = ['assignmentFeedbackHeld', 'classroomReceipt', 'classroomReceiptGrade', 'classroomReceiptStudentVisible', 'classroomReceiptFinal', 'classroomReceiptCurrent'];
  // The workspace's own expression, run on every case.
  const grade = new Function(...names, `return (${raw(WORKSPACE).slice(given.start, given.end)});`);
  for (const held of [true, false]) for (const receipt of [null, {}]) for (const value of [null, 0, 85]) for (const visible of [true, false]) {
    const may = !held && receipt !== null && value !== null && visible;
    assert.deepEqual(grade(held, receipt, value, visible, true, false), may ? { grade: value, final: true, current: false } : null, JSON.stringify({ held, receipt, value, visible }));
  }
});

test('the frame is given the daily classwork grade only in a lesson that has classwork', () => {
  let given = null;
  walk(astOf(WORKSPACE), (node, parents) => {
    if (node.type === 'Property' && node.key?.name === 'dailyClasswork' && parents.some((parent) => parent.type === 'JSXOpeningElement' && parent.name?.name === 'StudentQuestionSlot')) given = node.value;
  });
  const daily = new Function('assignmentHasClasswork', 'classworkGradesByAssignment', 'assignment', `return (${raw(WORKSPACE).slice(given.start, given.end)});`);
  assert.equal(daily(false, { a: { score: 100 } }, { id: 'a' }), null);
  assert.deepEqual(daily(true, { a: { score: 100 } }, { id: 'a' }), { score: 100 });
  assert.deepEqual(daily(true, {}, { id: 'a' }), {});
});

test('the top bar\'s way out of a question is the question\'s own, which saves first', () => {
  const file = `${NEXT}StudentFrameChrome.js`;
  let given = null;
  walk(astOf(file), (node) => { if (node.type === 'CallExpression' && node.callee?.name === 'h' && node.arguments[0]?.name === 'StudentUpPlace') given = node.arguments[1]; });
  const props = new Function('question', 'view', 'go', 'goUp', 'fullScreen', `return (${raw(file).slice(given.start, given.end)});`);
  const went = [];
  const [view, goUp, fullScreen] = [{ up: { label: 'Home' } }, () => went.push('go'), { leave() {} }];
  const open = props({ up: { label: 'Classwork' }, leave: () => went.push('question') }, view, goUp, goUp, fullScreen);
  open.onUp();
  assert.deepEqual([open.up.label, went], ['Classwork', ['question']]);
  went.length = 0;
  const none = props(null, view, goUp, goUp, fullScreen);
  none.onUp();
  assert.deepEqual([none.up.label, went], ['Home', ['go']]);
});

test('Next and Previous go where the question says, and a closed question leaves nothing behind', async () => {
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
  try {
    await withReact(async ({ React, render, caught }) => {
      window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      globalThis.requestAnimationFrame ??= (run) => setTimeout(run, 0);
      globalThis.cancelAnimationFrame ??= clearTimeout;
      const { default: Frame } = await server.ssrLoadModule(`/${NEXT}StudentQuestionFrame.jsx`);
      const { questionFrameNow } = await server.ssrLoadModule(`/${NEXT}questionFrameStore.js`);
      const went = [];
      const host = (number, more) => ({ number, sectionLabel: 'Classwork', backLabel: 'Home', leave: () => went.push('leave'), previous: () => went.push(`before ${number}`), next: () => went.push(`after ${number}`), ...more });
      const draw = (given) => render(React.createElement(Frame, { host: given, touched: { current: true } }));
      await draw(host(1, { hasPrevious: false, hasNext: true }));
      assert.equal(questionFrameNow().previous, null, 'the first question has nothing before it');
      questionFrameNow().next();
      await draw(host(2, { hasPrevious: true, hasNext: true }));
      questionFrameNow().next();
      questionFrameNow().previous();
      await draw(host(3, { hasPrevious: true, hasNext: false }));
      assert.equal(questionFrameNow().next, null, 'the last has nothing after it');
      questionFrameNow().leave();
      assert.deepEqual(went, ['after 1', 'after 2', 'before 2', 'leave']);
      await render(null);
      assert.equal(questionFrameNow(), null, 'closed, the top bar and the phone\'s bar draw as before');
      assert.equal(document.documentElement.dataset.questionLayout, undefined);
      assert.deepEqual(caught, []);
    });
  } finally { await server.close(); }
});

test('the strip says a lost connection wherever the top bar is not drawn, and only there', async () => {
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } });
  const css = raw('src/components/student/next/studentQuestion.css');
  try {
    for (const [name, matches, inFullScreen] of [
      ['a phone', [PHONE_QUERY], false],
      ['a short window', [SHORT_QUERY], false],
      ['a laptop', [COLUMNS_QUERY], true],
      ['a narrow laptop', [], true],
    ]) {
      await withReact(async ({ React, container, render, caught }) => {
        let onLine = true;
        const heard = { online: new Set(), offline: new Set() };
        Object.defineProperty(globalThis.navigator, 'onLine', { configurable: true, get: () => onLine });
        window.addEventListener = (type, run) => { heard[type]?.add(run); };
        window.removeEventListener = (type, run) => { heard[type]?.delete(run); };
        window.matchMedia = (query) => ({ matches: matches.includes(query), addEventListener() {}, removeEventListener() {} });
        globalThis.requestAnimationFrame ??= (run) => setTimeout(run, 0);
        globalThis.cancelAnimationFrame ??= clearTimeout;
        const strip = document.createElement('nav');
        container.parentNode.appendChild(strip);
        // helpers/minimalDom.mjs finds elements by tag name only; the frame asks for the strip by its class.
        document.querySelector = (selector) => (selector === '.mathmaster-assignment-unified-top' ? strip : null);
        const { default: Frame } = await server.ssrLoadModule(`/${NEXT}StudentQuestionFrame.jsx`);
        const { questionFrameNow } = await server.ssrLoadModule(`/${NEXT}questionFrameStore.js`);
        const turn = (to) => React.act(async () => { onLine = to; heard[to ? 'online' : 'offline'].forEach((run) => run()); });
        const said = () => elements(strip).filter((element) => element.getAttribute('role') === 'status').map((element) => element.textContent);
        const LOST = ['No internet connection'];
        const host = { number: 1, count: 2, title: 'Lesson', sectionLabel: 'Classwork', backLabel: 'Home', leave() {}, collapsed: true, toggleNavigator() {}, dates: { dueLine: 'Due: Jun 1' } };
        const draw = (given) => render(React.createElement(Frame, { host: given, touched: { current: true } }));
        await draw(host);
        assert.deepEqual(said(), [], name);
        await turn(false);
        assert.deepEqual(said(), inFullScreen ? [] : LOST, `${name}: ${inFullScreen ? 'the top bar says it' : 'the top bar is not drawn'}`);
        await draw({ ...host, dates: { dueLine: null } });
        assert.deepEqual(said(), inFullScreen ? [] : LOST, `${name}, a lesson with no due date`);
        await draw(host);
        if (inFullScreen) {
          await React.act(async () => { await questionFrameNow().full.toggle(); });
          assert.deepEqual(said(), LOST, `${name} in full screen`);
        }
        await turn(true);
        assert.deepEqual(said(), [], `${name}: gone when the connection is back`);
        assert.match(elements(strip).map((element) => element.textContent).join(), /Due: Jun 1/);
        assert.deepEqual(caught, []);
      });
    }
  } finally { await server.close(); }
  // The three places the stylesheet takes the top bar away are the three above.
  assert.equal([...css.matchAll(/^.*\.sv-top\b.*display: none !important;/gm)].length, 3);
});

test('no file of the frame decides about a calculator, an answer or a grade', () => {
  // Where a calculator that is offered opens is the frame's; whether one is offered is not. The file that places it knows
  // of no question: it imports nothing and is given a box.
  const PLACE = './questionCalculatorPlace.js';
  assert.equal(astOf(NEXT + PLACE.slice(2)).body.some((node) => node.type === 'ImportDeclaration'), false);
  const files = ['StudentQuestionFrame.jsx', 'studentQuestionSlot.js', 'questionFrameStore.js', 'questionFrameModel.js'];
  for (const file of files) {
    const imported = astOf(NEXT + file).body.filter((node) => node.type === 'ImportDeclaration').map((node) => node.source.value);
    for (const source of imported.filter((name) => name !== PLACE)) assert.doesNotMatch(source, /calculator|polic|grading|answer|submission|attempt|firebase|tools\//i, `${file} imports ${source}`);
    const strings = [];
    walk(astOf(NEXT + file), (node) => { if (node.type === 'Literal' || node.type === 'JSXText') strings.push(String(node.value).replace(/^--sv-q-calculator-\w+$/, '')); });
    assert.deepEqual(strings.filter((text) => text !== PLACE && /calculator|submit/i.test(text)), [], `${file} draws no calculator and no Submit`);
  }
});

test('the stylesheet cannot reach today\'s page, and stays under the restroom pass timer', () => {
  const rules = parseCss(raw('src/components/student/next/studentQuestion.css'));
  assert.ok(rules.length > 40);
  for (const rule of rules) {
    for (const selector of rule.selectors) {
      assert.ok(/^html(:is\()?\[data-question-/.test(selector) || /\.sv-q-[a-z]/.test(selector), `${selector} applies without a question frame`);
    }
    const layer = rule.declarations['z-index'];
    if (layer) assert.ok(Number(layer.value) < 1000, `${rule.selectors[0]}: z-index ${layer.value}`);
    for (const atRule of rule.atRules) assert.doesNotMatch(atRule, /width/, 'the layout is chosen once, in script');
  }
});

test('the lesson the keyboard check answers has every answer format', () => {
  // The formats' own titles table: one row for each way of answering.
  const formats = [...raw('src/tools/responseFormats/ResponseFormats.jsx').matchAll(/^ {2}(\w+): \{ title: '/gm)].map((match) => match[1]);
  const actions = QUESTION_FORMATS_LESSON.sections.flatMap((section) => section.questions).flatMap((question) => question.studentActions);
  const byTool = { multiselect: 'selectMultiple', inlineChoice: 'chooseFromDropdown', tileBoxes: 'placeTiles', matchTable: 'matchTableGrid' };
  assert.ok(formats.length >= 4, formats.join());
  for (const format of formats) assert.ok(actions.includes(byTool[format]), `${format}: a new answer format needs a question in questionFormatsLesson.js and a turn in newStudentViewQuestion.mjs`);
  for (const action of ['multipleResponses', 'constructLine', 'solveStepByStep', 'completeTable']) assert.ok(actions.includes(action), action);
  assert.equal(QUESTION_FORMATS_LESSON.sections.find((section) => section.role === 'practice').presentation, 'staar', 'the notepad and the line reader are on the STAAR screen');
});
