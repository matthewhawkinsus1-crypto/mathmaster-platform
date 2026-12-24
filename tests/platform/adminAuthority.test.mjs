import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import Module, { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const auth = require('../../functions/lib/auth.js');
const admin = require('../../functions/lib/admin.js');
const functionsSource = functionsBackendSource();
const firestoreRules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const rolePolicy = await import('../../functions/shared/rolePolicy.mjs');

// The second codebase's own gate. Its firebase-functions is installed only where it is released from.
const pathAdmin = (() => {
  const load = Module._load;
  Module._load = function loadWithStandIn(request, ...rest) {
    if (request === 'firebase-functions/v2/https') return { HttpsError: class extends Error { constructor(code, message) { super(message); this.code = code; } } };
    return Reflect.apply(load, this, [request, ...rest]);
  };
  try { return require('../../functions-path-admin/lib/authorization.js'); } finally { Module._load = load; }
})();
const identity = require('../../functions/shared/rolePolicyIdentity.cjs');

// The fingerprint of the one administrator: sha256 of the address, trimmed and
// in lower case. Changing the administrator changes this line on purpose.
const ROOT_ADMIN_FINGERPRINT = '3b2f4284410cb913feed4fe4cbc615b6958e4c8362fc1b9ae4c0bb3e3821fe52';
const REAL = identity.ROOT_ADMIN_FINGERPRINT;
const MADE_UP = 'the.administrator@example.com';
const signedIn = (email, labels = { role: 'teacher', admin: true, rootAdmin: true }) => ({ auth: { uid: 'u1', token: { ...labels, email } } });

/** With the made-up address as the administrator, for as long as `run` takes. */
const withMadeUpAdministrator = async (run) => {
  identity.ROOT_ADMIN_FINGERPRINT = createHash('sha256').update(MADE_UP).digest('hex');
  try { return await run(); } finally { identity.ROOT_ADMIN_FINGERPRINT = REAL; }
};

test('NEVER LOCKED OUT: the administrator is the one fixed account, written in the code and not in a setting', () => {
  assert.equal(REAL, ROOT_ADMIN_FINGERPRINT);
  // Nothing outside the file can leave it empty: it reads no setting and no other file.
  const source = readFileSync(new URL('../../functions/shared/rolePolicyIdentity.cjs', import.meta.url), 'utf8');
  assert.equal(/process\.env|defineString|readFile/.test(source), false);
  assert.deepEqual([...source.matchAll(/require\("([^"]+)"\)/g)].map((match) => match[1]), ['node:crypto']);
});

test('NEVER LOCKED OUT: that account passes every check, however its address is typed', () => withMadeUpAdministrator(async () => {
  for (const email of [MADE_UP, 'The.Administrator@Example.com', `  ${MADE_UP.toUpperCase()} `]) {
    assert.equal(auth.isRootAdminEmail(email), true, email);
    assert.equal(rolePolicy.isRootAdminEmail(email), true, email);
    assert.equal(rolePolicy.authorizeRootAdmin(signedIn(email).auth).allowed, true, email);
    // The second codebase, by its own gate.
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await pathAdmin.requireRootAdmin(signedIn(email)), { uid: 'u1', email: MADE_UP }, email);
  }
}));

test('NOBODY ELSE: a near miss, an empty address, or the fingerprint itself is refused by every check', async () => {
  const refused = async (email) => {
    assert.equal(auth.isRootAdminEmail(email), false, String(email));
    assert.equal(rolePolicy.isRootAdminEmail(email), false, String(email));
    assert.equal(rolePolicy.authorizeRootAdmin(signedIn(email).auth).allowed, false, String(email));
    await assert.rejects(pathAdmin.requireRootAdmin(signedIn(email)), (error) => error.code === 'permission-denied', String(email));
  };
  const near = ['teacher@example.com', 'administrator@example.com', 'the.administrator@example.com.test', 'the.administrator@example.co', 'the administrator@example.com', '', '   ', null, undefined, {}, []];
  await withMadeUpAdministrator(async () => { for (const email of [...near, identity.ROOT_ADMIN_FINGERPRINT]) await refused(email); });
  // And as released: the made-up address is nobody.
  for (const email of [...near, MADE_UP, REAL]) await refused(email);
});

test('NOBODY ELSE: the right address without the labels is still refused', () => withMadeUpAdministrator(async () => {
  for (const labels of [{}, { role: 'teacher' }, { role: 'teacher', admin: true }, { role: 'teacher', rootAdmin: true }, { role: 'student', admin: true, rootAdmin: true }]) {
    assert.equal(rolePolicy.authorizeRootAdmin(signedIn(MADE_UP, labels).auth).allowed, false);
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(pathAdmin.requireRootAdmin(signedIn(MADE_UP, labels)), (error) => error.code === 'permission-denied');
  }
}));

test('no program file, script or test writes the administrator\'s address or another way to be the administrator', () => {
  const files = execFileSync('git', ['ls-files', '-z', '--', 'functions', 'functions-path-admin', 'src', 'scripts', 'tests', 'extensions'], { cwd: new URL('../../', import.meta.url), encoding: 'utf8', maxBuffer: 1 << 26 })
    .split('\0').filter((file) => /\.(?:js|jsx|mjs|cjs|ts|tsx|json|html|rules)$/.test(file));
  assert.ok(files.length > 1000);
  const address = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
  const holders = files.filter((file) => {
    let text; try { text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'); } catch { return false; }
    return [...new Set(text.match(address) || [])].some((found) => auth.isRootAdminEmail(found));
  });
  assert.deepEqual(holders, []);
});

// The address is gone from the server code, so the old name reads as undefined there: `email !== undefined`
// shuts the administrator out, and `email === undefined` lets in a caller with no address. A branch cut
// before this still carries the name and merges without a conflict.
test('NEVER LOCKED OUT, NOBODY ELSE: no server file names the old address constant', () => {
  const files = execFileSync('git', ['ls-files', '-z', '--', 'functions', 'functions-path-admin'], { cwd: new URL('../../', import.meta.url), encoding: 'utf8', maxBuffer: 1 << 26 })
    .split('\0').filter((file) => /\.(?:js|mjs|cjs)$/.test(file));
  assert.ok(files.length > 100);
  assert.deepEqual(files.filter((file) => /ROOT_?ADMIN_?EMAIL\b/i.test(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').replace(/isRootAdminEmail/g, ''))), []);
});

test('a refused administrative call names the account the person is on, not the administrator\'s', async () => {
  // A person signed in on a second account must be able to read the error and
  // see which account they are on, instead of being told to refresh a token
  // that can never work.
  const expected = 'This action is restricted to the MathMaster root administrator. You are signed in as teacher@example.com. Sign in with the administrator\'s account.';
  await assert.rejects(pathAdmin.requireRootAdmin(signedIn('teacher@example.com')), (error) => error.message === expected);
  const refusal = functionsSource.slice(
    functionsSource.indexOf('async function requireRootAdmin'),
    functionsSource.indexOf('function requireStudent'),
  );
  assert.match(refusal, /restricted to the MathMaster root administrator\. \$\{signedInAs\} Sign in with the administrator's account\./);
  assert.match(refusal, /You are signed in as \$\{email\}/);
  assert.equal(refusal.includes('Sign out and back in'), false);
});

test('the Path audit no longer tells the wrong account to refresh its token', () => {
  const auditSource = readFileSync(
    new URL('../../src/components/teacher/PathCoverageAudit.jsx', import.meta.url),
    'utf8',
  );
  const friendly = auditSource.slice(
    auditSource.indexOf('const friendlyPathError'),
    auditSource.indexOf('export default function PathCoverageAudit'),
  );
  assert.equal(friendly.includes('Sign out and back in as Root Admin'), false);
  assert.match(friendly, /restricted to the MathMaster root administrator\. Sign in with that account/);
});

test('permanent student deletion requires an exact typed confirmation', () => {
  assert.equal(admin.permanentDeleteConfirmation('S1042'), 'DELETE S1042');
  assert.equal(admin.isPermanentDeleteConfirmed('S1042', 'DELETE S1042'), true);
  assert.equal(admin.isPermanentDeleteConfirmed('S1042', 'delete S1042'), false);
  assert.equal(admin.isPermanentDeleteConfirmed('S1042', 'DELETE S2000'), false);
});

test('student erasure policy spans every server-owned Phase 5/6 student data family', () => {
  const queried = new Set(admin.STUDENT_QUERY_COLLECTIONS);
  const direct = new Set(admin.STUDENT_DIRECT_COLLECTIONS);
  for (const collectionName of [
    'classroomRosterLinks',
    'classroomGradeSyncs',
    'activePathLocks',
    'pathSessions',
    'pathSubmissions',
    'masteryEvidenceApplications',
    'modelingLabSubmissions',
    'examSessions',
    'examSubmissions',
    'examIntegrityEvents',
    'studentSupportEvents',
    'studentSessionSummaries',
    'studentPathInterventionAudit',
    'liveSpotlightRequests',
    'liveSpotlightFrames',
    // Class reward requests carry the student's label; a pending one left
    // behind could be declined into a re-created wallet for an erased student.
    'classRewardRequests',
  ]) {
    assert.equal(queried.has(collectionName), true, `${collectionName} must be erased by studentId`);
  }
  assert.equal(direct.has('studentMasteryProfiles'), true);
  assert.equal(direct.has('studentRetentionSchedules'), true);
  assert.equal(direct.has('studentPathInterventions'), true);
  // growthRewardState/{studentId}: written for every student who opens the app.
  assert.equal(direct.has('growthRewardState'), true);
});

test('permanent deletion erases only the selected student Spotlight records', () => {
  const queried = new Set(admin.STUDENT_QUERY_COLLECTIONS);
  assert.equal(queried.has('liveSpotlightRequests'), true);
  assert.equal(queried.has('liveSpotlightFrames'), true);
  const loopStart = functionsSource.indexOf('await clear(adminPolicy.STUDENT_QUERY_COLLECTIONS,');
  assert.ok(loopStart > 0, 'the step that clears them by query is there');
  const loop = functionsSource.slice(loopStart, loopStart + 500);
  assert.match(loop, /where\("studentId", "==", studentId\)/);
  assert.match(loop, /recursiveDeleteQuery/);
  assert.doesNotMatch(loop, /\.collection\(collectionName\)\.get\(\)/);
});

test('teacher grants and permanent student erasure are root-admin callables, not ordinary-teacher actions', () => {
  const teacherAccessBlock = functionsSource.match(/exports\.setTeacherAccess[\s\S]*?\/\/ --- OAuth connect flow/);
  assert.ok(teacherAccessBlock);
  assert.match(teacherAccessBlock[0], /requireRootAdmin\(request\)/);
  assert.match(teacherAccessBlock[0], /exports\.permanentlyDeleteStudent/);
  assert.match(teacherAccessBlock[0], /adminAuditLog|writeAdminAudit/);
});

test('direct Firestore deletion cannot bypass the audited permanent-delete callable', () => {
  const gradesBlock = firestoreRules.match(/match \/grades\/\{studentId\}[\s\S]*?match \/scratchpads/);
  assert.ok(gradesBlock);
  assert.match(gradesBlock[0], /allow delete: if false/);
  assert.match(firestoreRules, /match \/adminAuditLog\/\{docId\} \{ allow read, write: if false; \}/);
});

test('Google Classroom management callables enforce authenticated teacher authority', () => {
  for (const exportName of [
    'getGoogleAuthUrl',
    'getClassroomConnectionStatus',
    'getGoogleClassroomDiagnostics',
    'listGoogleCourses',
    'listClassroomStudents',
    'linkStudentToClassroom',
    'listPublishedAssignments',
  ]) {
    // The callable's own declaration (the next export took in the helpers between).
    const block = topLevelDeclaration(functionsSource, `exports.${exportName}`);
    assert.match(block, /requireTeacher\(request\)/, `${exportName} must enforce teacher authentication`);
  }
  const publisherStart = functionsSource.indexOf('async function publishAssignmentBatch(request)');
  const publisherBlock = functionsSource.slice(publisherStart, publisherStart + 600);
  assert.match(publisherBlock, /requireTeacher\(request\)/);
});
