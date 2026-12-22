// A GRADE HIDDEN ON GRADES IS HIDDEN ON EVERY NEW SCREEN (the student view
// build). The one choice is the frame lane's: useGradesHidden, in
// src/platform/student/nextView/studentGradeHidden.js (slice 2b). Until that
// file is here nothing can read it, and the screens show grades. From the
// moment it is here, or the switch is turned on, each new screen that draws a
// grade must read it, so the switch cannot reach students with this undone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parseAst } from 'vite';
import { NEW_STUDENT_VIEW } from '../../src/platform/student/newStudentViewSwitch.js';

const at = (path) => new URL(`../../src/${path}`, import.meta.url);
const SCREENS = 'components/student/next/';
const CHOICE = 'platform/student/nextView/studentGradeHidden.js';

const nodesOf = (source) => {
  const found = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (typeof node.type === 'string') found.push(node);
    Object.values(node).forEach(walk);
  };
  walk(parseAst(source, { lang: 'jsx', sourceType: 'module' }));
  return found;
};
/** A screen masks a grade when it draws one of these with a `hidden` of its own. */
const GRADE_PARTS = ['NextGrade', 'HiddenGradeMask'];
const drawsAGrade = (nodes) => nodes.some((node) => node.type === 'ExportDefaultDeclaration')
  && nodes.some((node) => node.type === 'JSXOpeningElement' && GRADE_PARTS.includes(node.name.name));
/** What is wrong with how a screen learns that grades are hidden, or null. */
const unread = (nodes) => {
  const imported = nodes.some((node) => node.type === 'ImportDeclaration' && node.source.value.endsWith('/nextView/studentGradeHidden.js')
    && node.specifiers.some((specifier) => specifier.imported?.name === 'useGradesHidden'));
  if (!imported) return 'does not import useGradesHidden';
  if (!nodes.some((node) => node.type === 'CallExpression' && node.callee.name === 'useGradesHidden')) return 'never calls useGradesHidden';
  return nodes.some((node) => node.type === 'MemberExpression' && node.property.name === 'gradesHidden') ? 'still reads next.gradesHidden' : null;
};

const screens = readdirSync(at(SCREENS)).filter((name) => /^StudentNext.*\.jsx$/.test(name))
  .map((name) => ({ name, nodes: nodesOf(readFileSync(at(SCREENS + name), 'utf8')) })).filter(({ nodes }) => drawsAGrade(nodes));

test('the new screens that draw a grade are found', () => {
  const names = screens.map(({ name }) => name);
  for (const name of ['StudentNextAssignments.jsx', 'StudentNextAssignment.jsx']) assert.ok(names.includes(name), name);
});

test('once the hidden-grade choice is here, or the switch is on, every one of them reads it', () => {
  if (!existsSync(at(CHOICE)) && !NEW_STUDENT_VIEW) return;
  assert.deepEqual(screens.map(({ name, nodes }) => [name, unread(nodes)]).filter(([, wrong]) => wrong), [],
    'join them: const [hidden, toggle] = useGradesHidden(next?.student?.id), in place of next.gradesHidden');
});

test('that check can fail: a screen left as it is today, one that only imports, and one that is joined', () => {
  const wrong = (source) => unread(nodesOf(source));
  const from = "import { useGradesHidden } from '../../../platform/student/nextView/studentGradeHidden.js';";
  assert.match(wrong('export default ({ next }) => <NextGrade hidden={next?.gradesHidden === true} />;'), /does not import/);
  assert.match(wrong(`${from} export default ({ next }) => <NextGrade hidden={next.gradesHidden} />;`), /never calls/);
  assert.match(wrong(`${from} export default ({ next }) => { const [hidden] = useGradesHidden(next.student.id); return <NextGrade hidden={hidden || next.gradesHidden} />; };`), /still reads/);
  assert.equal(wrong(`${from} export default ({ next }) => { const [hidden] = useGradesHidden(next.student.id); return <NextGrade hidden={hidden} />; };`), null);
});
