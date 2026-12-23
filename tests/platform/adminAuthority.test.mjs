import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const auth = require('../../functions/lib/auth.js');
const admin = require('../../functions/lib/admin.js');
const functionsSource = functionsBackendSource();
const firestoreRules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const rolePolicy = await import('../../functions/shared/rolePolicy.mjs');

// The address is pinned by its fingerprint, so no test writes it out. Changing
// the administrator changes this line on purpose:
// sha256 of the address in lower case.
const ROOT_ADMIN_FINGERPRINT = '3b2f4284410cb913feed4fe4cbc615b6958e4c8362fc1b9ae4c0bb3e3821fe52';

test('the root administrator is one fixed account, in any letter case, and nobody else at its domain', () => {
  assert.equal(createHash('sha256').update(auth.ROOT_ADMIN_EMAIL).digest('hex'), ROOT_ADMIN_FINGERPRINT);
  const [name, domain] = auth.ROOT_ADMIN_EMAIL.split('@');
  const capitalised = name.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
  assert.notEqual(capitalised, name);
  assert.equal(auth.isRootAdminEmail(`${capitalised}@${domain}`), true);
  assert.equal(auth.isRootAdminEmail(`teacher@${domain}`), false);
});

// Three modules have to name the administrator, and two of them cannot import
// the third: `functions/lib/auth.js` is CommonJS and needs the address while it
// is still initialising, so it reads the .cjs mirror. If those two files ever
// drift, the server and the browser would enforce different administrators —
// the browser would offer Admin Mode to an account the callables refuse, which
// is exactly the loop this test exists to prevent.
test('every declaration of the administrator identity agrees', () => {
  const cjs = require('../../functions/shared/rolePolicyIdentity.cjs');
  assert.equal(cjs.ROOT_ADMIN_EMAIL, rolePolicy.ROOT_ADMIN_EMAIL);
  assert.equal(auth.ROOT_ADMIN_EMAIL, rolePolicy.ROOT_ADMIN_EMAIL);
  // ...and nobody re-declares it as a literal of their own.
  const appSource = readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
  assert.equal(
    appSource.includes(`'${rolePolicy.ROOT_ADMIN_EMAIL}'`),
    false,
    'src/App.jsx must import ROOT_ADMIN_EMAIL rather than hard-coding it',
  );
});

test('a refused administrative call names the account it requires', () => {
  // The gate is unchanged; only the refusal is legible. A person signed in on a
  // second account must be able to read the error and learn which account to
  // use, instead of being told to refresh a token that can never work.
  const refusal = functionsSource.slice(
    functionsSource.indexOf('async function requireRootAdmin'),
    functionsSource.indexOf('function requireStudent'),
  );
  assert.match(refusal, /authLib\.ROOT_ADMIN_EMAIL/);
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
  assert.match(friendly, /ROOT_ADMIN_EMAIL/);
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
  const loopStart = functionsSource.indexOf('for (const collectionName of adminPolicy.STUDENT_QUERY_COLLECTIONS)');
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
