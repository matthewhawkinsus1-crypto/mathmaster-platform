// THE NEW STUDENT VIEW'S SWITCH AND ITS FOLD (the student view build, slices
// 1a and 1b; docs/plans/2026-12-19-student-view-build-design-check.md,
// section 2).
//
// With the switch off the build must be byte for byte main's. That holds only
// for one shape of the fold, so the shape is held here, read from the syntax
// tree, not the spelling:
//
// - NEW_STUDENT_VIEW is false, and vite.config.js defines
//   globalThis.__NEW_STUDENT_VIEW__ from it;
// - renderStudentIdentityShell keeps its name and its one body: today's shell
//   is `const today = <div data-authenticated-student-shell …>`, and the
//   function's last statement is the one folded return, whose one prop,
//   `frame`, is built inside the fold (1b). A wrapper or a rename builds
//   differently (the audit's C1);
// - nothing else in the shell's file reaches the new view;
// - App.jsx reaches it in one statement only (1b, the lead's ruling A with
//   V2): `if (globalThis.__NEW_STUDENT_VIEW__)
//   renderStudentIdentityShell.routes = { … }`, straight after the shell is
//   made, with no else, and `.routes` is read nowhere else in App.jsx. A
//   folded trailing argument to createStudentShellViews instead (V1) leaves
//   `,void 0)` in App's chunk and every hash after it moves: tried, do not;
// - in studentFrameSlot.js every lazy() and import() sits in the consequent of
//   a `globalThis.__NEW_STUDENT_VIEW__ ?` test, every top-level statement is a
//   declaration with nothing to run, and the only static imports are ones the
//   first load already has, with no side effects of their own: an unfolded
//   lazy(), an unfolded import() or a static import of a module with side
//   effects each made the build differ from main's (tried in slice 1a).
//
// The proof is still the build: each slice's report carries the two-build
// `diff -r`. This test is the shape's guard between builds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { NEW_STUDENT_VIEW } from '../../src/platform/student/newStudentViewSwitch.js';

const { parseAst } = createRequire(import.meta.url)('rolldown/parseAst');
const root = new URL('../../', import.meta.url);
const raw = (file) => readFileSync(new URL(file, root), 'utf8');
const SHELL = 'src/app/student/studentShellViews.jsx';
const SLOT = 'src/app/student/next/studentFrameSlot.js';
const APP = 'src/App.jsx';
const FOLDED_RETURN = 'return globalThis.__NEW_STUDENT_VIEW__ && !preview && studentViewOptedIn(user?.id) ? (<StudentFrameSlot frame={{ '
  + 'routes: renderStudentIdentityShell.routes, pathFor: studentPathFor, activeView, secureExam: secureExamActive, '
  + 'support: getStudentSupportPresentation(user?.profile), saveStatus: studentSaveStatusNow(), lateOrMissing: studentLateOrMissingNow(), '
  // Slice 1c: the skip link (the frame's comes first in the page), the account, what the live chip reads, and three functions the first load already has.
  + 'skipLink: <SkipToContent />, observeThenPublish, account: { studentId: user?.id, student: { ...studentRecord, ...user }, period: user?.classPeriod, course: user?.profile?.course, '
  + 'classPoints: studentClassPoints, onLogout: handleLogout, logoutRisk: studentShellLogoutRisk, }, '
  + 'live: { warmup: studentActiveWarmup(), assignments, schedule: classSchedule, tracker, now, requiredFor: studentRequiredFor, recordView: questionRecordView, isExcused: assignmentIsExcusedForStudent, '
  + 'classContext: { classId: user?.classId || null, classPeriod: user?.classPeriod }, activeAssignmentId, currentQuestionIndex, '
  + "open: (assignmentId, questionIndex) => { setStudentDashboardMode('assignments'); startAssignment(assignmentId, questionIndex); }, }, "
  + '}} > {today} </StudentFrameSlot>) : today;';
// Slice 2c: what the new Grades' Late Passes tab reads, spread onto the one Grades element. Off, the spread is of null, and
// the build drops it whole.
const GRADES_PROPS = '{...(globalThis.__NEW_STUDENT_VIEW__ ? { latePassTab: { ...studentLatePass, passes: studentRewardWallet.latePasses, student: user } } : null)}';
const APP_STATEMENT = 'if (globalThis.__NEW_STUDENT_VIEW__) renderStudentIdentityShell.routes = { '
  + 'navigateStudent, openStudentOriginLevel, studentDashboardMode, assignmentResultRoute, activeTestCycleOrigin, studentWaysToRaiseNow };';

const walk = (node, visit, parents = []) => {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parents);
  for (const value of Object.values(node)) {
    const children = Array.isArray(value) ? value : [value];
    for (const child of children) if (child && typeof child.type === 'string') walk(child, visit, [...parents, node]);
  }
};
const squash = (text) => text.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim();
const isSwitch = (node) => node?.type === 'MemberExpression' && node.object?.name === 'globalThis' && node.property?.name === '__NEW_STUDENT_VIEW__';
// The switch is a test of the condition this node sits in the consequent of
// (`switch ? node : …`, or `switch && … ? node : …`).
const switchGuards = (condition) => isSwitch(condition) || (condition?.type === 'LogicalExpression' && condition.operator === '&&' && switchGuards(condition.left));
const folded = (parents, node) => parents.some((parent, index) => parent.type === 'ConditionalExpression'
  && switchGuards(parent.test) && (parents[index + 1] ?? node) === parent.consequent);

const shellFunction = (source) => {
  const found = [];
  walk(parseAst(source, { lang: 'jsx', sourceType: 'module' }), (node) => {
    if (node.type === 'VariableDeclarator' && node.id?.name === 'renderStudentIdentityShell') found.push(node);
  });
  return found;
};

test('NEW_STUDENT_VIEW is off as shipped, and the build folds it', () => {
  assert.equal(NEW_STUDENT_VIEW, false, 'turning the new student view on is the owner\'s decision, asked by the integrator');
  const config = raw('vite.config.js');
  assert.match(config, /^import \{ NEW_STUDENT_VIEW \} from '\.\/src\/platform\/student\/newStudentViewSwitch\.js'$/m);
  assert.match(config, /^\s*'globalThis\.__NEW_STUDENT_VIEW__': JSON\.stringify\(NEW_STUDENT_VIEW\),$/m);
});

test('the fold has its one shape: renderStudentIdentityShell, today\'s shell as `today`, one folded return with its one prop', () => {
  const source = raw(SHELL);
  const declarations = shellFunction(source);
  assert.equal(declarations.length, 1, 'renderStudentIdentityShell is declared once, under that name (a rename or a wrapper builds differently)');
  const fn = declarations[0].init;
  assert.equal(fn.type, 'ArrowFunctionExpression');
  assert.equal(fn.body.type, 'BlockStatement');
  const statements = fn.body.body;

  const todayDeclarations = statements.filter((statement) => statement.type === 'VariableDeclaration'
    && statement.declarations.some((entry) => entry.id?.name === 'today'));
  assert.equal(todayDeclarations.length, 1, 'today\'s shell is held once, as `today`');
  const today = todayDeclarations[0].declarations.find((entry) => entry.id.name === 'today').init;
  assert.equal(today.type, 'JSXElement', '`today` is today\'s shell itself, not a call or a wrapper');
  assert.equal(today.openingElement.name.name, 'div');
  assert.ok(today.openingElement.attributes.some((attribute) => attribute.name?.name === 'data-authenticated-student-shell'),
    '`today` is the <div data-authenticated-student-shell> element');

  const returns = [];
  walk(fn.body, (node, parents) => {
    if (node.type === 'ReturnStatement' && !parents.some((parent) => /Function/.test(parent.type))) returns.push(node);
  });
  assert.equal(returns.length, 1, 'the function returns in one place');
  const last = statements[statements.length - 1];
  assert.equal(last, returns[0], 'the folded return is the function\'s last statement');
  assert.equal(squash(source.slice(last.start, last.end)), FOLDED_RETURN);
});

test('App.jsx reaches the new view in one folded statement, straight after the shell is made', () => {
  const source = raw(APP);
  const ast = parseAst(source, { lang: 'jsx', sourceType: 'module' });
  const touching = [];
  walk(ast, (node, parents) => {
    if (node.type === 'IfStatement' && isSwitch(node.test)) touching.push({ node, parents });
  });
  assert.equal(touching.length, 1, 'one statement in App.jsx tests the switch');
  const [{ node, parents }] = touching;
  assert.equal(squash(source.slice(node.start, node.end)), APP_STATEMENT);
  assert.equal(node.alternate, null, 'nothing runs with the switch off');

  const block = parents[parents.length - 1];
  const before = block.body[block.body.indexOf(node) - 1];
  assert.equal(before?.type, 'VariableDeclaration', 'the statement follows the shell\'s making');
  const made = before.declarations[0];
  assert.equal(made.init?.type, 'CallExpression');
  assert.equal(made.init.callee?.name, 'createStudentShellViews');
  assert.ok(made.id.elements.some((element) => element?.name === 'renderStudentIdentityShell'),
    'the routes go on the shell this render just made, not one kept from an earlier render');

  const mentions = source.split('\n').filter((line) => /__NEW_STUDENT_VIEW__|\.routes\b|StudentFrame|studentFrame/.test(line))
    .map((line) => line.trim()).filter((line) => !line.startsWith('//'));
  assert.deepEqual(mentions, [APP_STATEMENT, GRADES_PROPS], 'nothing else in App.jsx names the switch, the routes or the frame');
  assert.equal(made.init.arguments.length, 36, 'createStudentShellViews is called with today\'s arguments only (V1, a folded extra argument, left `,void 0)` in the build)');
});

test('nothing else in the shell\'s file reaches the new view', () => {
  const source = raw(SHELL);
  const [declarator] = shellFunction(source);
  const outside = source.slice(0, declarator.start) + source.slice(declarator.end);
  const lines = outside.split('\n').filter((line) => /__NEW_STUDENT_VIEW__|StudentFrameSlot|studentViewOptedIn|studentFrameSlot/.test(line));
  const code = lines.map((line) => line.trim()).filter((line) => !line.startsWith('//') && !line.startsWith('*'));
  assert.deepEqual(code, ["import { StudentFrameSlot, studentViewOptedIn } from './next/studentFrameSlot.js';"]);
});

test('a screen of the new view is chosen in lazyScreens.js inside a fold, whose other side is today\'s line (slice 2b)', () => {
  const source = raw('src/app/lazyScreens.js');
  const tests = [];
  walk(parseAst(source, { lang: 'js', sourceType: 'module' }), (node, parents) => {
    if (isSwitch(node)) tests.push(parents.at(-1));
    if (node.type === 'CallExpression' && node.callee?.name === 'newStudentScreen') assert.ok(folded(parents, node), 'newStudentScreen is called only inside the fold');
    if (node.type === 'ImportExpression' && /student\/next\//.test(node.source.value)) assert.ok(folded(parents, node), `${node.source.value} is fetched only inside the fold`);
  });
  assert.equal(tests.length, 1);
  for (const choice of tests) {
    assert.equal(choice.type, 'ConditionalExpression');
    const today = source.slice(choice.alternate.start, choice.alternate.end);
    assert.equal(today, "studentScreen(() => import('../components/student/StudentGradeCenter.jsx'), 'Opening your grades…')");
    assert.equal(source.slice(choice.consequent.arguments[0].start, choice.consequent.arguments[0].end), today, 'the screen it falls back to is today\'s');
  }
});

test('studentFrameSlot.js leaves nothing behind with the switch off', () => {
  const source = raw(SLOT);
  const ast = parseAst(source, { lang: 'js', sourceType: 'module' });

  const unfolded = [];
  walk(ast, (node, parents) => {
    const lazyCall = node.type === 'CallExpression' && node.callee?.name === 'lazy';
    if ((node.type === 'ImportExpression' || lazyCall) && !folded(parents, node)) unfolded.push(squash(source.slice(node.start, node.end)).slice(0, 80));
  });
  assert.deepEqual(unfolded, [], 'every lazy() and import() is in the consequent of a globalThis.__NEW_STUDENT_VIEW__ test');

  const staticImports = ast.body.filter((node) => node.type === 'ImportDeclaration').map((node) => node.source.value);
  assert.deepEqual(staticImports.sort(), [
    '../../../platform/runtime/chunkLoadRecovery.js',
    '../../../platform/student/nextView/studentViewPreference.js',
    'react',
  ], 'a module with side effects of its own is kept by the build even when nothing calls this file: fetch it, folded, where it is used');

  const declarationOnly = (node) => {
    const inner = node.type === 'ExportNamedDeclaration' || node.type === 'ExportDefaultDeclaration' ? node.declaration : node;
    if (!inner) return true;
    if (['ImportDeclaration', 'FunctionDeclaration', 'ClassDeclaration'].includes(inner.type)) return true;
    if (inner.type !== 'VariableDeclaration') return false;
    return inner.declarations.every((entry) => !entry.init || entry.init.type === 'Literal'
      || (entry.init.type === 'ConditionalExpression' && isSwitch(entry.init.test) && entry.init.alternate.type === 'Literal'));
  };
  const running = ast.body.filter((node) => !declarationOnly(node)).map((node) => squash(source.slice(node.start, node.end)).slice(0, 80));
  assert.deepEqual(running, [], 'every top-level statement is a declaration with nothing to run, or folded');
});
