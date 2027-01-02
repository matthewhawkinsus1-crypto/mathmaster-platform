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
// - the one other thing App.jsx does for the new view is hand two of its
//   screens a `next` prop, each a folded spread of null (slice 3), and ask for
//   Home's code when sign-in names the student (slice 4), and lazyScreens.js
//   mounts them in folded `if` statements;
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
const APP_STATEMENT = 'if (globalThis.__NEW_STUDENT_VIEW__) renderStudentIdentityShell.routes = { '
  + 'navigateStudent, openStudentOriginLevel, studentDashboardMode, assignmentResultRoute, activeTestCycleOrigin, studentWaysToRaiseNow };';

// Slice 3: what the new screens need that today's do not, one folded line in each one's place.
const APP_SCREEN_LINES = [
  '{...(globalThis.__NEW_STUDENT_VIEW__ ? { next: { student: user, latePass: studentLatePass, rewardWallet: studentRewardWallet, weeklyPath: studentWeeklyPathProgress } } : null)}',
  '{...(globalThis.__NEW_STUDENT_VIEW__ ? { next: { student: user, latePass: studentLatePass, rewardWallet: studentRewardWallet } } : null)}',
];
// Slice 4: Home's, between the list's and the page's.
const APP_HOME_LINE = '{...(globalThis.__NEW_STUDENT_VIEW__ ? { next: { arriving: Boolean(urlArrival), forToday: () => ({ pacing: studentPacingNow(), pathOptions: studentPathOptionsNow() }), student: user, latePass: studentLatePass, rewardWallet: studentRewardWallet, weeklyPath: studentWeeklyPathProgress, gradeCenter: studentGradeCenterNow(), gradingPeriodSettings, recoveryByAssignment: studentRecoveryByAssignment, ways: studentWaysToRaiseNow() } } : null)}';

// And Home's code is asked for when sign-in names the student, and sign-in waits for it (studentHomeOnDemand.test.mjs,
// studentNextTimeToHome.test.mjs). What only today's Home reads is worked out only for it.
const APP_HOME_AHEAD = 'const homeReady = globalThis.__NEW_STUDENT_VIEW__ ? StudentDashboardView.prefetchFor(studentId) : null;';
const APP_HOME_WAIT = 'if (globalThis.__NEW_STUDENT_VIEW__) await homeReady;';
const APP_TODAY_LINES = ['pacing: globalThis.__NEW_STUDENT_VIEW__ ? null : studentPacingNow(),', 'pathOptions: globalThis.__NEW_STUDENT_VIEW__ ? null : studentPathOptionsNow(),'];

// Slices 2b and 2c: Grades', between the list's and the page's.
const GRADES_LINE = '{...(globalThis.__NEW_STUDENT_VIEW__ ? { next: { student: user, latePass: studentLatePass, rewardWallet: studentRewardWallet } } : null)}';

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

test('NEW_STUDENT_VIEW is on as shipped, and the build folds it', () => {
  assert.equal(NEW_STUDENT_VIEW, true, 'turning the new student view on or off is the owner\'s decision, asked by the integrator');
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

test('App.jsx reaches the new view in two folded statements: the wait for Home\'s code, and the routes straight after the shell is made', () => {
  const source = raw(APP);
  const ast = parseAst(source, { lang: 'jsx', sourceType: 'module' });
  const touching = [];
  walk(ast, (node, parents) => {
    if (node.type === 'IfStatement' && isSwitch(node.test)) touching.push({ node, parents });
  });
  assert.equal(touching.length, 2, 'two statements in App.jsx test the switch');
  const [wait, { node, parents }] = touching;
  assert.equal(squash(source.slice(wait.node.start, wait.node.end)), APP_HOME_WAIT);
  assert.equal(wait.node.alternate, null, 'nothing runs with the switch off');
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
  assert.deepEqual(mentions, [APP_HOME_AHEAD, APP_HOME_WAIT, APP_STATEMENT, APP_SCREEN_LINES[0], GRADES_LINE, ...APP_TODAY_LINES, APP_HOME_LINE, APP_SCREEN_LINES[1]], 'nothing else in App.jsx names the switch, the routes or the frame');
  // 37 arguments: today's 36 and R4's studentAssignmentsLoadProblem (the student's "could not load" line, shown
  // only behind QUERIES_ASK_BY_DISTRICT, on as shipped since R4). None of them is the new view's.
  assert.equal(made.init.arguments.length, 37, 'createStudentShellViews is called with today\'s arguments and R4\'s studentAssignmentsLoadProblem only (V1, a folded extra argument, left `,void 0)` in the build)');
  const viewArguments = made.init.arguments.map((argument) => source.slice(argument.start, argument.end))
    .filter((text) => /__NEW_STUDENT_VIEW__|\.routes\b|StudentFrame|studentFrame|studentView/.test(text));
  assert.deepEqual(viewArguments, [], 'no argument of createStudentShellViews is the new view\'s');
});

test('nothing else in the shell\'s file reaches the new view', () => {
  const source = raw(SHELL);
  const [declarator] = shellFunction(source);
  const outside = source.slice(0, declarator.start) + source.slice(declarator.end);
  const lines = outside.split('\n').filter((line) => /__NEW_STUDENT_VIEW__|StudentFrameSlot|studentViewOptedIn|studentFrameSlot/.test(line));
  const code = lines.map((line) => line.trim()).filter((line) => !line.startsWith('//') && !line.startsWith('*'));
  assert.deepEqual(code, ["import { StudentFrameSlot, studentViewOptedIn } from './next/studentFrameSlot.js';"]);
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

test('lazyScreens.js mounts the new screens in folded statements only, and today\'s screens are declared as they were (slice 3)', () => {
  const source = raw('src/app/lazyScreens.js');
  const ast = parseAst(source, { lang: 'js', sourceType: 'module' });
  const inFoldedIf = (parents, node) => parents.some((parent, index) => parent.type === 'IfStatement' && switchGuards(parent.test) && !parent.alternate && (parents[index + 1] ?? node) === parent.consequent);
  const newScreens = [];
  const outside = [];
  walk(ast, (node, parents) => {
    const imports = node.type === 'ImportExpression' && node.source.value.includes('/student/next/');
    const uses = node.type === 'Identifier' && ['StudentNextScreen', 'withNextHome', 'withNextScreen'].includes(node.name) && !parents.some((parent) => parent.type === 'ImportDeclaration');
    if (imports) newScreens.push(node.source.value);
    if ((imports || uses) && !inFoldedIf(parents, node)) outside.push(squash(source.slice(node.start, node.end)));
  });
  assert.deepEqual(newScreens, ['../components/student/next/StudentGradesNext.jsx', '../components/student/next/StudentNextAssignments.jsx', '../components/student/next/StudentNextAssignment.jsx', '../components/student/next/StudentNextHome.jsx']);
  assert.deepEqual(outside, [], 'reached with the switch off');
  // The one file imported statically for it runs nothing at the top level, and brings only what the slot already brings.
  const mount = parseAst(raw('src/app/student/next/studentNextScreen.js'), { lang: 'js', sourceType: 'module' });
  assert.deepEqual(mount.body.filter((node) => node.type === 'ImportDeclaration').map((node) => node.source.value).sort(), ['./studentFrameSlot.js', 'react']);
  for (const node of mount.body) {
    const inner = node.type === 'ExportNamedDeclaration' ? node.declaration : node;
    if (inner.type !== 'VariableDeclaration') { assert.ok(['ImportDeclaration', 'FunctionDeclaration'].includes(inner.type), inner.type); continue; }
    for (const entry of inner.declarations) assert.ok(['Literal', 'ArrowFunctionExpression'].includes(entry.init.type), entry.id.name);
  }
});

test('today\'s Home knows nothing of the new view: the choice is made above it (slice 4)', () => {
  assert.doesNotMatch(raw('src/components/student/StudentDashboardView.jsx'), /__NEW_STUDENT_VIEW__|studentNext|student\/next|StudentNext/);
});
