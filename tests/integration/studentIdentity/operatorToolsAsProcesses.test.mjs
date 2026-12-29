// THE THREE OPERATOR TOOLS THAT TAKE --district, RUN AS AN OPERATOR RUNS THEM: each as its own process, against a
// real Firestore (the emulator). The run functions are held elsewhere (tests/platform/upwardRegrade.test.mjs,
// tests/integration/integrityNoteMigration.test.mjs, studentIdentityRepair.test.mjs beside this file). What only a
// process can show is held here: that each tool settles its district from the database and passes it on to its run,
// that a run naming none stops before it writes once another district has a record of any status, and that the
// identity repair's way back takes back every row its own district's run filled.
//
// ISOLATION. The tools open the project's default database. The suite beside this one works in a named database of
// the same project, so neither sees the other's documents. It SKIPS when FIRESTORE_EMULATOR_HOST is unset.
//
// Every name and id here is invented for the test.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST || '';
const PROJECT_ID = 'mathmaster-identity-repair';
const SKIP = EMULATOR ? false : 'FIRESTORE_EMULATOR_HOST is not set: this suite needs the Firestore emulator (npm run test:identity-repair:emulator).';
const HERE = 'tx-desoto';
const SECOND = 'second-isd';
const ACTOR = 'operator@example.test';
const NOW = '2026-11-01T12:00:00.000Z';

let app;
let db;
let out;

before(async () => {
  if (SKIP) return;
  const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
  app = admin.initializeApp({ projectId: PROJECT_ID }, 'operator-tools-as-processes');
  db = app.firestore();
  out = fs.mkdtempSync(path.join(os.tmpdir(), 'operator-tools-'));
  const response = await fetch(`http://${EMULATOR}/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`, { method: 'DELETE' });
  assert.ok(response.ok, `could not clear the emulator's default database (${response.status})`);
});
after(async () => {
  if (out) fs.rmSync(out, { recursive: true, force: true });
  if (app) await app.delete();
});

/** Run one tool as a process. Answers its exit code, what it printed, and its report file when it wrote one. */
const tool = (script, args, reportName = null) => {
  const reportPath = reportName ? path.join(out, reportName) : null;
  const ran = spawnSync(process.execPath, [path.join(repo, 'scripts', script), '--project', PROJECT_ID, ...args, ...(reportPath ? ['--report', reportPath] : [])], {
    cwd: repo, encoding: 'utf8', input: '', timeout: 120_000, env: { ...process.env, FIRESTORE_EMULATOR_HOST: EMULATOR },
  });
  return {
    code: ran.status,
    stdout: ran.stdout || '',
    stderr: ran.stderr || '',
    report: reportPath && fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, 'utf8')) : null,
  };
};

const zero = { active: true, score: 0, reasonCode: 'academicDishonesty', reason: 'Unauthorized assistance / cheating', note: 'A NOTE', source: 'teacher-assignment-zero', participantRole: 'received', actor: { uid: 'uid-teacher', email: 'teacher@example.test' }, at: NOW };
const STUDENTS = { 'PT-HERE': { district: HERE }, 'PT-SECOND': { district: SECOND }, 'PT-NONE': {} };
const NAMES = { 'PT-HERE': ['Avery', 'Fixtureton'], 'PT-SECOND': ['Rowan', 'Exampleton'], 'PT-NONE': ['Quinn', 'Samplewood'] };

const seed = async () => {
  for (const [studentId, label] of Object.entries(STUDENTS)) {
    const [firstName, lastName] = NAMES[studentId];
    await db.collection('grades').doc(studentId).set({
      ...label, firstName: null, lastName: null, displayName: null, classId: 'class-pt', status: 'active', assignedTeacherEmail: 'teacher@example.test',
      teacherGradeOverridesByAssignment: { A9: { __assignment: zero } },
    });
    await db.collection('adminAuditLog').doc(`seed-created-${studentId}`).set({
      actorEmail: 'admin@example.test', action: 'student_account_created', target: studentId,
      details: { classId: 'class-pt', firstName, lastName, displayName: `${firstName} ${lastName}` },
    });
  }
};
const rows = async () => Object.fromEntries((await db.collection('grades').get()).docs.map((doc) => [doc.id, doc.data()]));
const entries = async () => (await db.collection('adminAuditLog').get()).docs.map((doc) => doc.data()).filter((entry) => entry.action !== 'student_account_created');
const secondRecord = async (status) => {
  if (status === 'active') {
    const { districtRecordFromProfile } = await import(path.join(repo, 'functions/shared/districtRecord.mjs'));
    const { resolveDistrictProfile } = await import(path.join(repo, 'functions/shared/districtProfile.mjs'));
    const { record, settings } = districtRecordFromProfile(resolveDistrictProfile(), { status });
    await db.doc(`districts/${SECOND}`).set({ ...record, id: SECOND });
    await db.doc(`districts/${SECOND}/settings/policy`).set(settings);
  } else await db.doc(`districts/${SECOND}`).set({ id: SECOND, status });
};

const regradeFrom = () => {
  const file = path.join(out, 'regrade-report.json');
  fs.writeFileSync(file, JSON.stringify({
    tool: 'report-grader-gaps-2-regrade',
    changes: Object.keys(STUDENTS).map((studentId) => ({ surface: 'assignments', direction: 'up', studentId, assignmentId: 'A9', questionIndex: 0 })),
  }));
  return file;
};

test('each tool, run as a process: no district named stops before it writes once another district has a record; a named run is its district\'s; the way back takes back what its own run filled', { skip: SKIP }, async () => {
  await seed();
  const from = regradeFrom();
  const untouched = await rows();

  // 1. Another district has a record that is NOT active. A run that names no district is refused, each tool, and
  //    nothing is written: not a row, not an entry.
  for (const status of ['setup', 'suspended', 'ended']) {
    await secondRecord(status);
    const runs = {
      'migrate-integrity-override-notes.mjs': ['--execute', '--actor', ACTOR, '--yes'],
      'student-identity-repair.mjs': ['--execute', '--actor', ACTOR, '--yes', '--skip-google-profiles'],
      'apply-upward-regrade.mjs': ['--from', from, '--apply', '--actor', ACTOR, '--yes'],
    };
    for (const [script, args] of Object.entries(runs)) {
      const ran = tool(script, args, `refused-${status}-${script}.json`);
      assert.equal(ran.code, 2, `${script}, ${status}: ${ran.stdout}${ran.stderr}`);
      assert.match(ran.stderr, /--district <id> is required now that another district has a record \(second-isd\), whatever its status/, `${script}, ${status}`);
      assert.match(ran.stderr, /No student's record has been read\./);
      assert.equal(ran.report, null, `${script}, ${status}: no report`);
    }
    assert.deepEqual(await rows(), untouched, `${status}: no row is written`);
    assert.deepEqual(await entries(), [], `${status}: no entry is written`);
  }

  // 2. Named, with the other district suspended: one district is known, so the row naming none is its own; the
  //    other district's row is left, counted, and never written. Each tool passes its district on to its run.
  await secondRecord('suspended');
  const refusedName = tool('migrate-integrity-override-notes.mjs', ['--district', SECOND]);
  assert.equal(refusedName.code, 2);
  assert.match(refusedName.stderr, /--district second-isd is not a district MathMaster knows/);

  const regrade = tool('apply-upward-regrade.mjs', ['--from', from, '--district', HERE], 'regrade.json');
  assert.equal(regrade.code, 0, regrade.stderr);
  assert.match(regrade.stdout, /district: tx-desoto \(its students only\)/);
  assert.equal(regrade.report.district, HERE);
  assert.equal(regrade.report.counts.byOutcome['another-district'], 1);
  assert.equal(regrade.report.counts.byOutcome['no-district'], 0);
  assert.deepEqual(regrade.report.attempts.filter((attempt) => attempt.outcome === 'another-district').map((attempt) => attempt.studentId), ['PT-SECOND']);

  const migration = tool('migrate-integrity-override-notes.mjs', ['--execute', '--actor', ACTOR, '--yes', '--list-ids', '--district', HERE], 'migration.json');
  assert.equal(migration.code, 0, migration.stderr);
  assert.equal(migration.report.district, HERE);
  assert.deepEqual([migration.report.counts.gradeDocsOfAnotherDistrict, migration.report.counts.gradeDocsNamingNoDistrict], [1, 0]);
  assert.match(migration.stdout, /of another district than tx-desoto \(left\)\s+1\n\s+naming no district \(left\)\s+0/);
  const noteOf = (all, studentId) => all[studentId].teacherGradeOverridesByAssignment.A9.__assignment.note;
  let now = await rows();
  assert.deepEqual([noteOf(now, 'PT-HERE'), noteOf(now, 'PT-NONE'), noteOf(now, 'PT-SECOND')], [undefined, undefined, 'A NOTE']);

  const identity = tool('student-identity-repair.mjs', ['--execute', '--actor', ACTOR, '--yes', '--skip-google-profiles', '--district', HERE], 'identity.json');
  assert.equal(identity.code, 0, identity.stderr);
  assert.equal(identity.report.district, HERE);
  assert.deepEqual([identity.report.sources.students, identity.report.sources.studentsOfAnotherDistrict, identity.report.sources.studentsNamingNoDistrict], [2, 1, 0]);
  assert.match(identity.stdout, /students of another district \(left out\)\s+1\n\s+students naming no district \(left out\)\s+0/);
  assert.equal(identity.report.execution.applied, 2);
  const runId = identity.report.runId;
  assert.ok(identity.stdout.includes(`Undo: node scripts/student-identity-repair.mjs --project ${PROJECT_ID} --rollback ${runId} --actor <email> --district ${HERE}`), identity.stdout);
  now = await rows();
  assert.deepEqual([now['PT-HERE'].displayName, now['PT-NONE'].displayName, now['PT-SECOND'].displayName], ['Avery Fixtureton', 'Quinn Samplewood', null]);
  assert.deepEqual(now['PT-SECOND'], untouched['PT-SECOND'], 'the other district\'s row was never written, by any of the three');
  assert.deepEqual((await entries()).map((entry) => [entry.action, entry.district]).sort(), [['integrity_override_notes_migration', HERE], ['student_identity_backfill', HERE]]);

  // 3. The second district becomes active: a row naming none is nobody's now. The way back of this district's own
  //    run still takes back both rows it filled; the other district may not undo it.
  await secondRecord('active');
  const notTheirs = tool('student-identity-repair.mjs', ['--rollback', runId, '--actor', ACTOR, '--yes', '--district', SECOND], 'rollback-second.json');
  assert.equal(notTheirs.code, 1);
  assert.match(notTheirs.stderr, /That run was for tx-desoto, not second-isd\. Nothing has been written\./);
  assert.deepEqual(await rows(), now);
  const unnamed = tool('student-identity-repair.mjs', ['--rollback', runId, '--actor', ACTOR, '--yes']);
  assert.equal(unnamed.code, 2);
  assert.match(unnamed.stderr, /--district <id> is required now that more than one district is known/);

  const back = tool('student-identity-repair.mjs', ['--rollback', runId, '--actor', ACTOR, '--yes', '--district', HERE], 'rollback.json');
  assert.equal(back.code, 0, back.stderr);
  assert.deepEqual([back.report.rollback.stampedStudents, back.report.rollback.rolledBack, back.report.rollback.stampedLeft], [2, 2, { anotherDistrict: 0, namingNoDistrict: 0 }]);
  assert.match(back.stdout, /students still stamped with this run\s+2\n\s+besides: of another district \(left stamped\)\s+0\n\s+besides: naming no district \(left stamped\)\s+0\n\s+rolled back\s+2/);
  now = await rows();
  assert.deepEqual(['PT-HERE', 'PT-NONE'].map((studentId) => 'displayName' in now[studentId] || 'identityBackfill' in now[studentId]), [false, false]);
});
