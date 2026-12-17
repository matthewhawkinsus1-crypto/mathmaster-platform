import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  ADMIN_ONLY_OPERATIONS, PILOT_REPORT_ADMIN_OPERATIONS, requiresRootAdmin, authorizeAdminOperation, authorizeRootAdmin, canReadStudent, isRootAdmin,
  isStudent, isTeacher, ownsStudentRecord,
} from '../../functions/shared/rolePolicy.mjs';
import { gateFor } from '../../functions/shared/platformRoles.mjs';
import { parseAst } from 'vite';
import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { functionsDeclaration, functionsModuleDefining, topLevelDeclaration, withoutDistrictWiring } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

// Security is tested negatively here. Proving the administrator can act is the
// easy half; the half that matters is proving nobody else can, including by
// claiming to be someone they are not.

const ROOT = 'matthew.hawkins@desotoisd.org';
const options = { rootAdminEmail: ROOT };

// The entry files that declare callables of their own, outside the backend
// modules functionsDeclaration reads.
const FUNCTIONS_ENTRY_FILES = ['functions/entry.js', 'functions/platformEntry.js', 'functions/classroomSectionEntry.js', 'functions/classroomSectionForceEntry.js'];

// The names a CommonJS module exports as callables, read with the release
// planner's parser: each top-level `exports.NAME = ...` whose value calls
// onCall anywhere inside it that is not inside a function (so a wrapper or
// Object.assign around onCall still counts, a helper returning onCall does not).
const exportedCallables = (source) => {
  const callsOnCall = (node) => {
    if (!node || typeof node.type !== 'string') return false;
    if (/Function/.test(node.type)) return false;
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'onCall') return true;
    return Object.values(node).some((value) => (Array.isArray(value) ? value.some(callsOnCall) : value && typeof value === 'object' && callsOnCall(value)));
  };
  return parseAst(source).body.flatMap((statement) => {
    const expression = statement.type === 'ExpressionStatement' ? statement.expression : null;
    if (expression?.type !== 'AssignmentExpression' || expression.left.type !== 'MemberExpression') return [];
    const { object, property, computed } = expression.left;
    if (object.type !== 'Identifier' || object.name !== 'exports') return [];
    const name = computed ? property.value : property.name;
    return typeof name === 'string' && callsOnCall(expression.right) ? [name] : [];
  });
};

const admin = { uid: 'u-admin', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT } };
const teacher = { uid: 'u-teacher', token: { role: 'teacher', email: 'smith@desotoisd.org' } };
const otherTeacher = { uid: 'u-other', token: { role: 'teacher', email: 'jones@desotoisd.org' } };
const student = { uid: 'u-student', token: { role: 'student', studentId: 'S1' } };
const anonymous = null;

const CLASSES = [
  { classId: 'c-1', teacherOfRecord: 'smith@desotoisd.org' },
  { classId: 'c-2', teacherOfRecord: 'jones@desotoisd.org' },
];

// --- Nobody but the administrator performs an administrative operation ----------

test('every admin operation refuses a teacher, a student and a stranger', () => {
  [...ADMIN_ONLY_OPERATIONS, ...PILOT_REPORT_ADMIN_OPERATIONS].forEach((operation) => {
    assert.equal(authorizeAdminOperation(admin, { operation, ...options }).allowed, true, `${operation} must allow the root admin`);

    [['teacher', teacher], ['student', student], ['anonymous', anonymous]].forEach(([label, caller]) => {
      const decision = authorizeAdminOperation(caller, { operation, ...options });
      assert.equal(decision.allowed, false, `${operation} must refuse ${label}`);
    });
    assert.equal(authorizeAdminOperation(anonymous, { operation, ...options }).reason, 'unauthenticated');
    assert.equal(authorizeAdminOperation(teacher, { operation, ...options }).reason, 'not_root_admin');
  });
});

test('an operation nobody declared is refused rather than allowed by default', () => {
  const decision = authorizeAdminOperation(admin, { operation: 'deleteEverything', ...options });
  assert.equal(decision.allowed, false);
  assert.equal(decision.reason, 'unknown_operation');
});

// --- Claims are necessary but never sufficient ----------------------------------

test('a teacher cannot make themselves an administrator by carrying admin claims', () => {
  // Exactly the token a compromised or mis-granted account would present.
  const forged = { uid: 'u-teacher', token: { role: 'teacher', admin: true, rootAdmin: true, email: 'smith@desotoisd.org' } };
  assert.equal(isRootAdmin(forged, options), false, 'the claims agreed; the identity did not');
  assert.equal(authorizeAdminOperation(forged, { operation: 'createStudentAccount', ...options }).allowed, false);
});

test('the root administrator still needs the claims, not just the address', () => {
  const claimless = { uid: 'u-x', token: { role: 'teacher', email: ROOT } };
  assert.equal(isRootAdmin(claimless, options), false);
  const halfway = { uid: 'u-x', token: { role: 'teacher', admin: true, email: ROOT } };
  assert.equal(isRootAdmin(halfway, options), false, 'admin without rootAdmin is not enough');
});

test('a student cannot become a teacher by asserting the role alone', () => {
  const pretender = { uid: 'u-student', token: { role: 'teacher', studentId: 'S1' } };
  // The token says teacher, so it IS a teacher — which is precisely why the
  // role lives in a server-set custom claim and never in a request body.
  assert.equal(isTeacher(pretender), true);
  // And it still buys nothing administrative.
  assert.equal(isRootAdmin(pretender, options), false);
  assert.equal(authorizeAdminOperation(pretender, { operation: 'setStudentClass', ...options }).allowed, false);
});

test('a student claim without a student id is not a student', () => {
  assert.equal(isStudent({ uid: 'u', token: { role: 'student' } }), false);
  assert.equal(isStudent({ uid: 'u', token: { role: 'student', studentId: '' } }), false);
  assert.equal(isStudent(student), true);
});

// --- A student may act only on themselves ----------------------------------------

test('a student cannot act on another student\'s record', () => {
  assert.equal(ownsStudentRecord(student, 'S1'), true);
  assert.equal(ownsStudentRecord(student, 'S2'), false, 'this is how self-enrolment in someone else\'s class is prevented');
  assert.equal(ownsStudentRecord(teacher, 'S1'), false, 'a teacher is not the owner of a student record');
});

// --- A teacher sees their own students, and only their own -----------------------

test('a teacher reads the students in the classes they teach', () => {
  const mine = { studentId: 'S1', classId: 'c-1' };
  const theirs = { studentId: 'S2', classId: 'c-2' };
  assert.equal(canReadStudent(teacher, { student: mine, classes: CLASSES, ...options }), true);
  assert.equal(canReadStudent(teacher, { student: theirs, classes: CLASSES, ...options }), false);
  assert.equal(canReadStudent(otherTeacher, { student: theirs, classes: CLASSES, ...options }), true);
});

test('a student with no class belongs to no teacher', () => {
  const orphan = { studentId: 'S9', classId: null };
  assert.equal(canReadStudent(teacher, { student: orphan, classes: CLASSES, ...options }), false);
  assert.equal(canReadStudent(otherTeacher, { student: orphan, classes: CLASSES, ...options }), false);
  // The administrator can, which is what makes them resolvable.
  assert.equal(canReadStudent(admin, { student: orphan, classes: CLASSES, ...options }), true);
});

test('a class pointing at a teacher who is not the caller does not open the record', () => {
  const student2 = { studentId: 'S2', classId: 'c-2' };
  assert.equal(canReadStudent(teacher, { student: student2, classes: CLASSES, ...options }), false);
  // Nor does a dangling classId.
  assert.equal(canReadStudent(teacher, { student: { studentId: 'S3', classId: 'c-gone' }, classes: CLASSES, ...options }), false);
});

test('a student reads their own record and nobody else\'s', () => {
  assert.equal(canReadStudent(student, { student: { studentId: 'S1', classId: 'c-1' }, classes: CLASSES, ...options }), true);
  assert.equal(canReadStudent(student, { student: { studentId: 'S2', classId: 'c-2' }, classes: CLASSES, ...options }), false);
});

test('an anonymous caller reads nothing', () => {
  assert.equal(canReadStudent(anonymous, { student: { studentId: 'S1', classId: 'c-1' }, classes: CLASSES, ...options }), false);
  assert.equal(isTeacher(anonymous), false);
  assert.equal(isStudent(anonymous), false);
  assert.equal(isRootAdmin(anonymous, options), false);
});

// --- The guard the server actually runs -------------------------------------------

test('the named-operation check and the plain guard agree', () => {
  // index.js calls `authorizeRootAdmin`; the tests above exercise
  // `authorizeAdminOperation`. If those two ever disagreed, this whole file
  // would be testing something the server does not do.
  ADMIN_ONLY_OPERATIONS.forEach((operation) => {
    [admin, teacher, student, anonymous].forEach((caller) => {
      assert.equal(
        authorizeAdminOperation(caller, { operation, ...options }).allowed,
        authorizeRootAdmin(caller, options).allowed,
        `${operation} disagreed for ${caller?.uid || 'anonymous'}`,
      );
    });
  });
});

test('every root-admin callable in the server is declared administrative', async () => {
  // A new privileged callable added without listing it here would be invisible
  // to every negative test above, so the code is checked directly. The
  // callables are not found by matching text (a regex for "exports.X =
  // onCall(" lost permanentlyDeleteStudent when it became Object.assign(onCall(
  // ...), ...), and never saw the four callables declared in the entry files):
  // functions/ is listed by the deploy inventory, which loads the codebase and
  // keeps each export whose trigger is a callable, and functions-path-admin
  // (whose dependencies the platform suite does not install) by the release
  // planner's parser. Each callable is then read as its own declaration, comments
  // stripped, and counts as guarded if it awaits requireRootAdmin anywhere, not
  // only as its first statement (setFamilyMessagingMode and setTeamsNoticeSwitch
  // check the teacher and the feature first).
  const callables = listDeployableFunctions().functions.filter(({ trigger }) => trigger === 'callable').map(({ name }) => name);
  assert.ok(callables.length >= 240, `expected the server's callables to be found, saw ${callables.length}`);
  const entrySources = await Promise.all(FUNCTIONS_ENTRY_FILES.map(async (file) => withoutDistrictWiring(await readFile(new URL(`../../${file}`, import.meta.url), 'utf8'))));
  const declarationOf = (name) => {
    const inBackend = (() => { try { return Boolean(functionsModuleDefining(name)); } catch { return false; } })();
    if (inBackend) return functionsDeclaration(name);
    // A bare name finds `exports.NAME = `, `const NAME` or `function NAME(`.
    const found = entrySources.flatMap((source) => {
      try { return [topLevelDeclaration(source, name)]; } catch { return []; }
    });
    assert.equal(found.length, 1, `${name} is a deployed callable whose declaration was not found once (in the backend modules or ${FUNCTIONS_ENTRY_FILES.join(', ')})`);
    return found[0];
  };
  // An administrator's gate: today's requireRootAdmin, or one of the three of step 2 (the district-admin build plan),
  // each for its named list in shared/platformRoles.mjs.
  const GATES = /\bawait (requireRootAdmin|requirePlatformAdmin|requireDistrictAdmin|requireEnteredPlatformAdmin)\(request\)/;
  const guarded = callables.filter((name) => GATES.test(executableSource(declarationOf(name))));
  guarded.forEach((name) => {
    const gate = executableSource(declarationOf(name)).match(GATES)[1];
    assert.equal(gate, gateFor(name), `${name} awaits ${gate}, but its list asks for ${gateFor(name)}`);
  });
  guarded.forEach((name) => {
    assert.ok(
      requiresRootAdmin(name),
      `${name} is root-admin guarded in functions/ but missing from ADMIN_ONLY_OPERATIONS (or PILOT_REPORT_ADMIN_OPERATIONS)`,
    );
  });

  // The Path release control plane is a codebase of its own
  // (functions-path-admin): every export whose value is, or wraps, an onCall
  // call is one of its callables, and every one is administrative, awaiting the
  // administrator's gate (lib/authorization.js).
  const pathAdminText = await readFile(new URL('../../functions-path-admin/index.js', import.meta.url), 'utf8');
  const pathAdmin = executableSource(pathAdminText);
  const pathAdminCallables = exportedCallables(pathAdminText);
  pathAdminCallables.forEach((name) => {
    assert.match(topLevelDeclaration(pathAdmin, `exports.${name}`), /\bawait authorization\(\)\.requireRootAdmin\(request\)/, `${name} awaits the administrator's gate`);
    assert.ok(ADMIN_ONLY_OPERATIONS.includes(name), `${name} is a path-admin callable but missing from ADMIN_ONLY_OPERATIONS`);
  });

  // The pin, by name: the administrative list is exactly the guarded callables
  // of the two codebases, so a callable that disappears from either scan, or
  // loses its gate, fails here as surely as one added without being listed.
  // The pilot report's two are in a list of their own (PILOT_REPORT_ADMIN_OPERATIONS, kept out of the browser's
  // bundle); the pin covers both lists, and no name may be in both.
  assert.deepEqual([...guarded, ...pathAdminCallables].sort(), [...ADMIN_ONLY_OPERATIONS, ...PILOT_REPORT_ADMIN_OPERATIONS].sort());
  assert.deepEqual(PILOT_REPORT_ADMIN_OPERATIONS.filter((name) => ADMIN_ONLY_OPERATIONS.includes(name)), []);
  // 34 in functions/ and 4 in functions-path-admin (2026-12-13: createPilot and storePilotWeeks).
  assert.equal(guarded.length, 34, `root-admin callables in functions/: ${guarded.join(', ')}`);
  assert.equal(pathAdminCallables.length, 4, `callables in functions-path-admin: ${pathAdminCallables.join(', ')}`);
});

test('the callable scans find every shape a callable is written in', () => {
  // The parser, not the layout, decides: a wrapped callable, a callable with
  // options, and a callable carrying something are all found; an onCall that
  // is not exported, and an export that is not a callable, are not.
  const source = [
    'const { onCall } = require("firebase-functions/v2/https");',
    'exports.plain = onCall(async (request) => { await authorization().requireRootAdmin(request); });',
    'exports.withOptions = onCall({ memory: "512MiB" }, async (request) => {});',
    'exports.carrying = Object.assign(onCall(async (request) => {}), { [Symbol.for("x")]: 1 });',
    'exports.wrapped = withDiagnostics("wrapped", onCall(async (request) => {}));',
    'exports["quoted"] = onCall(async (request) => {});',
    'const hidden = onCall(async () => {});',
    'exports.notACallable = onDocumentWritten("a/{b}", async () => {});',
    'exports.helper = () => onCall;',
  ].join('\n');
  assert.deepEqual(exportedCallables(source), ['plain', 'withOptions', 'carrying', 'wrapped', 'quoted']);
});

test('email comparison does not care about spelling case or padding', () => {
  const shouty = { uid: 'u', token: { role: 'teacher', admin: true, rootAdmin: true, email: ` ${ROOT.toUpperCase()} ` } };
  assert.equal(isRootAdmin(shouty, options), true);
  const upperTeacher = { uid: 'u', token: { role: 'teacher', email: 'SMITH@desotoisd.org' } };
  assert.equal(canReadStudent(upperTeacher, { student: { studentId: 'S1', classId: 'c-1' }, classes: CLASSES, ...options }), true);
});
