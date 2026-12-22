// "PASTE A LIST" REUSES THE SINGLE FORM'S CHECK, AND FLAGS DUPLICATES
// (docs/plans/2026-12-17-pasted-list-rostering-design.md).
//
// The single "Create student account" form's check moved, unchanged, into
// checkNewStudentAccount. Both the form and the preview ask it; no copy of it
// is left in either. Duplicates inside the paste and against the roster are
// blocked in the preview; the roster check is advisory (the server decides).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkNewStudentAccount } from '../../src/platform/admin/newStudentAccountInput.js';
import { parsePastedRoster, previewPastedRoster } from '../../src/platform/admin/pastedRosterModel.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (repoPath) => readFileSync(new URL(`../../${repoPath}`, import.meta.url), 'utf8');

// The single form's check as it was written inline at 95d3880e8, three times.
const OLD_INLINE = (newStudent) => !(!/^\d{1,20}$/.test(newStudent.studentId.trim()) || !newStudent.firstName.trim() || !newStudent.lastName.trim() || !newStudent.classId);

test('checkNewStudentAccount gives the single form\'s old answer for every branch, in the same order', () => {
  const cases = [
    [{ studentId: '1500123', firstName: 'Jordan', lastName: 'Williams', classId: 'c1' }, null],
    [{ studentId: ' 1500123 ', firstName: ' Jordan ', lastName: ' Williams ', classId: 'c1' }, null],
    [{ studentId: '1', firstName: 'J', lastName: 'W', classId: 'c1' }, null],
    [{ studentId: '12345678901234567890', firstName: 'J', lastName: 'W', classId: 'c1' }, null],
    [{ studentId: '123456789012345678901', firstName: 'J', lastName: 'W', classId: 'c1' }, 'studentId'],
    [{ studentId: '', firstName: 'J', lastName: 'W', classId: 'c1' }, 'studentId'],
    [{ studentId: '   ', firstName: 'J', lastName: 'W', classId: 'c1' }, 'studentId'],
    [{ studentId: '15a', firstName: 'J', lastName: 'W', classId: 'c1' }, 'studentId'],
    [{ studentId: '1500123', firstName: '', lastName: 'W', classId: 'c1' }, 'firstName'],
    [{ studentId: '1500123', firstName: '  ', lastName: 'W', classId: 'c1' }, 'firstName'],
    [{ studentId: '1500123', firstName: 'J', lastName: '', classId: 'c1' }, 'lastName'],
    [{ studentId: '1500123', firstName: 'J', lastName: ' ', classId: 'c1' }, 'lastName'],
    [{ studentId: '1500123', firstName: 'J', lastName: 'W', classId: '' }, 'classId'],
    // Several failing: the first in the form's order is named.
    [{ studentId: '', firstName: '', lastName: '', classId: '' }, 'studentId'],
    [{ studentId: '1', firstName: '', lastName: '', classId: '' }, 'firstName'],
    [{ studentId: '1', firstName: 'J', lastName: '', classId: '' }, 'lastName'],
  ];
  for (const [input, problem] of cases) {
    const checked = checkNewStudentAccount(input);
    assert.equal(checked.ok, OLD_INLINE(input), `ok for ${JSON.stringify(input)}`);
    assert.equal(checked.problem, problem, `problem for ${JSON.stringify(input)}`);
  }
});

test('the single form asks checkNewStudentAccount in all three places, and no inline copy of its check is left', () => {
  const access = executableSource(read('src/SignInAccess.jsx'));
  assert.match(access, /const newStudentCheck = checkNewStudentAccount\(newStudent\);/);
  const form = region(access, '{canCreateStudents && <section', '</section>}', 'the Create student account section');
  assert.match(form, /if \(!newStudentCheck\.ok\) return;\s*runAction\(\s*'student:create'/, 'the submit sends only when the check passes');
  assert.match(form, /disabled=\{pendingAction === 'student:create' \|\| !newStudentCheck\.ok\}/, 'the button is disabled by the check');
  assert.match(form, /opacity: pendingAction === 'student:create' \|\| !newStudentCheck\.ok \? 0\.55 : 1/, 'the button looks disabled by the check');
  assert.doesNotMatch(access, /\\d\{1,20\}\$\/\.test\(newStudent/, 'no inline copy of the ID rule');
  assert.doesNotMatch(access, /newStudent\.firstName\.trim\(\)/, 'no inline copy of the name rule');
});

test('the preview asks the same checkNewStudentAccount for every row, handed in by Sign-in Access, and holds no copy of its rule', () => {
  // The model and the dialog never import it: only SignInAccess.jsx does, and
  // hands it on, so it stays in Sign-in Access's chunk (no new shared chunk,
  // nothing added to a first-load preload list).
  const model = executableSource(read('src/platform/admin/pastedRosterModel.js'));
  const dialog = executableSource(read('src/components/admin/PastedRosterDialog.jsx'));
  const access = executableSource(read('src/SignInAccess.jsx'));
  assert.doesNotMatch(model, /newStudentAccountInput/);
  assert.doesNotMatch(dialog, /newStudentAccountInput/);
  assert.match(model, /export const previewPastedRoster = \(\{[^}]*checkNewStudentAccount \} = \{\}\) => \{\s*if \(typeof checkNewStudentAccount !== 'function'\) throw/);
  const perRow = region(model, 'return rows.map((row) => {', '\n  });\n};', 'the per-row check');
  assert.match(perRow, /const checked = checkNewStudentAccount\(\{ studentId, firstName, lastName, classId \}\);\s*if \(!checked\.ok\) return blocked\(/);
  assert.doesNotMatch(model, /\\d\{1,20\}/, 'no copy of the ID rule');
  assert.match(dialog, /export default function PastedRosterDialog\(\{[^}]*checkNewStudentAccount[^}]*\}\)/);
  assert.match(dialog, /previewPastedRoster\(\{ rows: parsed\.rows, classId, classes, students, checkNewStudentAccount \}\)/);
  assert.match(access, /^import \{ checkNewStudentAccount \} from '\.\/platform\/admin\/newStudentAccountInput\.js';$/m);
  assert.match(region(access, '<PastedRosterDialog', '/>', 'the dialog element'), /\bcheckNewStudentAccount=\{checkNewStudentAccount\}/, 'the very function the single form asks');
});

const CLASS = { classId: 'alg1-p2', name: 'Algebra I', period: 'Period 2' };
const OTHER = { classId: 'geo-p4', name: 'Geometry', period: 'Period 4' };
const ROSTER = [
  { studentId: '1500100', classId: 'alg1-p2', classPeriod: 'Period 2', sisStudentId: '1500100' },
  { studentId: '1500200', classId: 'geo-p4', classPeriod: 'Period 4', sisStudentId: '1500200' },
  // A record whose district ID was corrected TO 1500300: it answers to that number.
  { studentId: '9999', classId: 'geo-p4', classPeriod: 'Period 4', sisStudentId: '1500300' },
  // A record combined into another account answers to no number.
  { studentId: '1500400', classId: '', classPeriod: 'Unassigned', sisStudentId: '1500400', mergedInto: '1500401' },
];
const previewOf = (text, students = ROSTER) => Object.fromEntries(previewPastedRoster({
  rows: parsePastedRoster(text).rows, classId: CLASS.classId, classes: [CLASS, OTHER], students, checkNewStudentAccount,
}).map((row) => [row.line, row]));

test('the same ID twice in the paste: every copy is blocked, naming the lines; leading zeros do not make a different ID', () => {
  const rows = previewOf('1500500\tJordan\tWilliams\n1500600\tAvery\tLee\n01500500\tJordan\tWilliams\n1500700\tSam\tPark');
  assert.equal(rows[1].status, 'blocked');
  assert.equal(rows[3].status, 'blocked');
  assert.match(rows[1].reason, /more than once in the paste \(lines 1, 3\)/);
  assert.equal(rows[2].status, 'ready');
  assert.equal(rows[4].status, 'ready');
});

test('already on the roster: in this class, or in MathMaster with the class named; a combined record holds no number', () => {
  const rows = previewOf([
    '1500100\tAna\tRuiz',
    '1500200\tBo\tChen',
    '1500300\tCy\tDoe',
    '1500400\tDi\tEm',
  ].join('\n'));
  assert.equal(rows[1].reason, 'Already in this class.');
  assert.equal(rows[2].reason, 'Already in MathMaster (Geometry · Period 4).');
  assert.equal(rows[3].reason, 'Already in MathMaster (Geometry · Period 4).', 'a corrected district ID answers to its number');
  assert.equal(rows[4].status, 'ready', 'a combined account answers to no number (districtIdMatchKeys)');
  assert.equal(previewOf('001500100\tAna\tRuiz')[1].reason, 'Already in this class.', 'leading zeros do not make a different student');
});

test('already in MathMaster in a class this list does not offer (archived, or not the caller\'s): said without naming it', () => {
  const rows = previewOf('1500800\tEd\tFox', [{ studentId: '1500800', classId: 'archived-class', sisStudentId: '1500800' }]);
  assert.equal(rows[1].reason, 'Already in MathMaster.');
});

test('the roster check is advisory: with a stale list the row is ready, and the server decides', () => {
  const rows = previewOf('1500100\tAna\tRuiz', []);
  assert.equal(rows[1].status, 'ready');
});

test('a name already on the roster under another ID: the row stays ready and says which ID holds it', () => {
  const students = [
    { studentId: '1500100', sisStudentId: '1500100', classId: 'alg1-p2', firstName: 'Jordan', lastName: 'Williams' },
    { studentId: '1500200', sisStudentId: '1500200', classId: 'geo-p4', displayName: 'Avery Lee' },
    { studentId: '1500400', sisStudentId: '1500400', firstName: 'Sam', lastName: 'Park', mergedInto: '1500401' },
  ];
  const rows = previewOf('1500900\tjordan\tWILLIAMS\n1500901\tAvery\tLee\n1500902\tSam\tPark\n1500903\tJordan\tLee', students);
  assert.deepEqual([rows[1].status, rows[2].status], ['ready', 'ready'], 'two students may share a name: still sent');
  assert.match(rows[1].warning, /already in MathMaster \(ID 1500100\)/);
  assert.match(rows[2].warning, /\(ID 1500200\)/, 'a record that holds only a display name');
  assert.equal(rows[3].warning, undefined, 'a combined record is not a second student');
  assert.equal(rows[4].warning, undefined, 'both parts must match');
});

test('spacing inside a name does not hide a namesake', () => {
  const students = [{ studentId: '1500100', sisStudentId: '1500100', firstName: 'Mary Ann', lastName: 'Lee' }];
  assert.match(previewOf('1500900\tMary  Ann\tLee', students)[1].warning, /\(ID 1500100\)/);
});
