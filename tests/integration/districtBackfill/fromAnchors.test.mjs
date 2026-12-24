// THE BACKFILL FROM ANCHORS, IN THE EMULATOR (--district-from-anchors; the design:
// docs/plans/2026-12-13-backfill-district-from-anchors-design.md; built on the lead's decision of 2026-12-13).
//
// The real script, against the Firestore and Auth emulators, with two districts, east and west, each with a
// sound record, their classes, teachers, students, assignments and accounts:
//   1. the dry run reads only, and says per district what it would stamp, and every record it would leave:
//      anchors that disagree, a student who is not there, a record that already says another district;
//   2. the written run does exactly what the dry run said: each record gets its own district, west's west's;
//      nothing it leaves is written; it ends NOT COMPLETE, and its list names each record's district;
//   3. the screenshot taken before its assignment exists: stamped from its owner alone, counted ownerOnly; a
//      screenshot whose owner has no account: left;
//   4. it refuses with no --expect-districts, or with --district; a district not named is never stamped;
//   5. the undo takes each record's district from its own line, and refuses a typed --district;
//   6. an assignment naming east's teacher with a class of west's is listed, never stamped west; one naming no
//      teacher is stamped from its classes alone and counted classOnly; a modeling lab follows its assignment
//      (the lead's decision F1, 2026-12-14).
//
// Part of npm run test:district-backfill:emulator. EMULATOR ONLY.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { encodeFirestoreValue } from '../../../scripts/lib/districtExport.mjs';
import { BACKFILL_REPORT_FILE, BACKFILL_STAMPED_LIST_FILE, EMULATOR_STAMPING_VARIABLE } from '../../../scripts/lib/districtBackfill.mjs';
import { ANCHORS_DRY_RUN_FILE } from '../../../scripts/lib/districtBackfillAnchors.mjs';
import { UNDO_REPORT_FILE } from '../../../scripts/lib/districtBackfillUndo.mjs';
import { isEmulatorOnlyProject, seedEmulator, testDistrictRecord } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-backfill';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
const AUTH_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST;
assert.ok(HOST && AUTH_HOST, 'This test runs only inside the Firestore and Auth emulators (npm run test:district-backfill:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const app = initializeApp({ projectId: PROJECT }, 'backfill-from-anchors-test');
const db = functionsRequire('firebase-admin/firestore').getFirestore(app);
const auth = functionsRequire('firebase-admin/auth').getAuth(app);

const workDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-backfill-anchors-'));
test.after(() => fs.rmSync(workDirectory, { recursive: true, force: true }));
let made = 0;
const newOut = () => path.join(workDirectory, `run-${made += 1}`);
const EAST = 'east-test';
const WEST = 'west-test';
// Stamping stands in as on for the backfill and as off for the undo (the checkout ships it on, release R1, and the
// undo refuses while it is on: tests/integration/districtBackfillUndo holds that refusal).
const environment = (stamping) => ({ ...process.env, FIRESTORE_EMULATOR_HOST: HOST, FIREBASE_AUTH_EMULATOR_HOST: AUTH_HOST, [EMULATOR_STAMPING_VARIABLE]: stamping ? 'on' : 'off' });
const script = (name, args, { stamping = true } = {}) => spawnSync(process.execPath, [name, ...args], { cwd: repoRoot, encoding: 'utf8', env: environment(stamping) });
const dryRun = (collection, extra = []) => {
  const out = newOut();
  const result = script('scripts/backfill-district.mjs', ['--count', '--district-from-anchors', '--project', PROJECT, '--collection', collection, '--out', out, ...extra]);
  const file = path.join(out, ANCHORS_DRY_RUN_FILE);
  return { ...result, out, found: fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null };
};
const execute = (collection, extra = ['--expect-districts', `${EAST},${WEST}`]) => {
  const out = newOut();
  const result = script('scripts/backfill-district.mjs', ['--execute', '--district-from-anchors', '--project', PROJECT, '--confirm-project', PROJECT, '--collection', collection,
    '--operator', 'Test Operator', '--out', out, '--i-understand-this-writes', '--browser-carries-district', '--batch-size', '2', '--pause-ms', '0', ...extra]);
  const file = path.join(out, BACKFILL_REPORT_FILE);
  return { ...result, out, report: fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null };
};
const districtsOf = async (paths) => Object.fromEntries(await Promise.all(paths.map(async (documentPath) => [documentPath, (await db.doc(documentPath).get()).data()?.[DISTRICT_FIELD] ?? null])));
const dataOf = async (paths) => Object.fromEntries(await Promise.all(paths.map(async (documentPath) => [documentPath, encodeFirestoreValue((await db.doc(documentPath).get()).data())])));

const PRESENCE = {
  'presence/s-east': { classId: 'c-east' },                             // east
  'presence/s-west': { classId: 'c-west' },                             // west
  'presence/s-west-2': { classId: 'c-east' },                           // its student west's, its class east's: disagree
  'presence/s-ghost': { classId: 'c-east' },                            // no such student: no anchor
  'presence/s-east-done': { classId: 'c-east', [DISTRICT_FIELD]: EAST }, // already
  'presence/s-east-wrong': { classId: 'c-east', [DISTRICT_FIELD]: WEST }, // says west, its anchors east: never overwritten
};
const SCREENSHOTS = {
  'assignmentReviewScreenshots/p-before': { ownerUid: 'u-west', assignmentId: 'as-not-yet-published' }, // west, from the owner alone
  'assignmentReviewScreenshots/p-east': { ownerUid: 'u-east', assignmentId: 'as-east' },                 // east
  'assignmentReviewScreenshots/p-nobody': { ownerUid: 'u-gone', assignmentId: 'as-not-yet-published' },  // no owner: left
};
const ASSIGNMENTS = {
  'assignments/as-probe': { teacherEmail: 't.east@east.example', assignedClassIds: ['c-west'] },  // east's teacher, west's class: listed
  'assignments/as-west-named': { recoveryContent: { history: [{ by: 'u-west' }] }, assignedClassIds: ['c-west'] }, // west, its teacher agreeing
  'assignments/as-west-bare': { assignedClassIds: ['c-west'] },                                    // west, from its classes alone: classOnly
  'modelingLabDefinitions/lab-probe': { assignmentId: 'as-probe' },                                // follows as-probe: listed
  'modelingLabDefinitions/lab-bare': { assignmentId: 'as-west-bare' },                             // follows as-west-bare: classOnly
};

test.before(async () => {
  assert.equal((await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${AUTH_HOST}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })).status, 200);
  const documents = {};
  for (const district of [EAST, WEST]) {
    const { record, settings } = testDistrictRecord(district);
    documents[`districts/${district}`] = record;
    documents[`districts/${district}/settings/policy`] = settings;
  }
  Object.assign(documents, {
    'classes/c-east': { name: 'East Algebra', [DISTRICT_FIELD]: EAST },
    'classes/c-west': { name: 'West Algebra', [DISTRICT_FIELD]: WEST },
    'teacherDirectory/t.east@east.example': { email: 't.east@east.example', [DISTRICT_FIELD]: EAST },
    'teacherDirectory/t.west@west.example': { email: 't.west@west.example', [DISTRICT_FIELD]: WEST },
    'grades/s-east': { classId: 'c-east', [DISTRICT_FIELD]: EAST },
    'grades/s-west': { classId: 'c-west', [DISTRICT_FIELD]: WEST },
    'grades/s-west-2': { classId: 'c-west', [DISTRICT_FIELD]: WEST },
    'grades/s-east-done': { classId: 'c-east', [DISTRICT_FIELD]: EAST },
    'grades/s-east-wrong': { classId: 'c-east', [DISTRICT_FIELD]: EAST },
    'assignments/as-east': { assignedClassIds: ['c-east'], [DISTRICT_FIELD]: EAST },
    ...PRESENCE,
    ...SCREENSHOTS,
    ...ASSIGNMENTS,
  });
  await seedEmulator(db, documents, { project: PROJECT });
  await auth.createUser({ uid: 'u-east', email: 'T.East@east.example' });
  await auth.createUser({ uid: 'u-west', email: 't.west@west.example' });
});

let presenceRun;

test('the dry run reads only, and says per district what it would stamp and every record it would leave', async () => {
  const before = await dataOf(Object.keys(PRESENCE));
  const run = dryRun('presence', ['--expect-districts', `${EAST},${WEST}`]);
  assert.equal(run.status, 1, `${run.stdout}\n${run.stderr}`);
  assert.match(run.stdout, /^READ ONLY \(the dry run\)/);
  assert.match(run.stdout, /east-test: would stamp 1, already stamped 1\n {2}west-test: would stamp 1, already stamped 0/);
  assert.deepEqual(await dataOf(Object.keys(PRESENCE)), before, 'nothing written');
  assert.deepEqual(run.found.listed.anchorsDisagree, [{ path: 'presence/s-west-2', districts: [EAST, WEST], fields: { '(document id)': WEST, classId: EAST } }]);
  assert.deepEqual(run.found.listed.missingAnchor, [{ path: 'presence/s-ghost', reason: 'notFound', field: '(document id)' }]);
  assert.deepEqual(run.found.listed.recordDisagrees, [{ path: 'presence/s-east-wrong', carries: WEST, anchorsGive: EAST }]);
  assert.equal(fs.statSync(path.join(run.out, ANCHORS_DRY_RUN_FILE)).mode & 0o777, 0o600);
  presenceRun = { dry: run.found };
});

test('the written run does exactly what the dry run said: each record its own district, nothing it leaves written', async () => {
  const left = ['presence/s-west-2', 'presence/s-ghost', 'presence/s-east-wrong', 'presence/s-east-done'];
  const leftBefore = await dataOf(left);
  const run = execute('presence');
  assert.equal(run.status, 1, `${run.stdout}\n${run.stderr}`);
  assert.equal(run.report.outcome, 'not-complete');
  assert.deepEqual(run.report.byDistrict, presenceRun.dry.byDistrict);
  assert.deepEqual(run.report.listed, presenceRun.dry.listed);
  assert.deepEqual(await districtsOf(['presence/s-east', 'presence/s-west']), { 'presence/s-east': EAST, 'presence/s-west': WEST });
  assert.deepEqual(await dataOf(left), leftBefore, 'every record it left is exactly as it was');
  const lines = fs.readFileSync(path.join(run.out, BACKFILL_STAMPED_LIST_FILE), 'utf8').trim().split('\n').map((line) => JSON.parse(line)).filter((line) => !line.intent);
  assert.deepEqual(lines.map((line) => [line.path, line.district]).sort(), [['presence/s-east', EAST], ['presence/s-west', WEST]]);
  assert.ok(lines.every((line) => /^\d+\.\d{9}$/.test(line.stampedAt)), 'each line holds its write\'s time');
  presenceRun.out = run.out;
});

test('the screenshot taken before its assignment: stamped from its owner, counted ownerOnly; one with no owner: left', async () => {
  const run = execute('assignmentReviewScreenshots');
  assert.equal(run.status, 1, `${run.stdout}\n${run.stderr}`);
  assert.deepEqual(run.report.byDistrict, { [EAST]: { stamped: 1, alreadyStamped: 0, ownerOnly: 0, classOnly: 0 }, [WEST]: { stamped: 1, alreadyStamped: 0, ownerOnly: 1, classOnly: 0 } });
  assert.deepEqual(run.report.listed.missingAnchor, [{ path: 'assignmentReviewScreenshots/p-nobody', reason: 'noAccount', field: 'ownerUid' }]);
  assert.deepEqual(await districtsOf(Object.keys(SCREENSHOTS)), {
    'assignmentReviewScreenshots/p-before': WEST, 'assignmentReviewScreenshots/p-east': EAST, 'assignmentReviewScreenshots/p-nobody': null,
  });
  assert.match(run.stdout, /west-test: stamped 1 \(1 from the owner alone\)/);
});

test('it refuses with no --expect-districts or with a --district; a district not named is never stamped', async () => {
  await db.doc('presence/s-west').update({ [DISTRICT_FIELD]: functionsRequire('firebase-admin/firestore').FieldValue.delete() });
  await db.doc('presence/s-east').update({ [DISTRICT_FIELD]: functionsRequire('firebase-admin/firestore').FieldValue.delete() });
  const before = await dataOf(Object.keys(PRESENCE));
  const noList = execute('presence', []);
  assert.equal(noList.status, 2);
  assert.match(noList.stderr, /needs --expect-districts <a,b>/);
  const typed = execute('presence', ['--expect-districts', EAST, '--district', EAST]);
  assert.equal(typed.status, 2);
  assert.match(typed.stderr, /takes no --district/);
  assert.deepEqual(await dataOf(Object.keys(PRESENCE)), before, 'nothing written');
  const eastOnly = execute('presence', ['--expect-districts', EAST]);
  assert.deepEqual(eastOnly.report.listed.unexpectedDistrict, [{ path: 'presence/s-west', district: WEST }]);
  assert.deepEqual(await districtsOf(['presence/s-east', 'presence/s-west']), { 'presence/s-east': EAST, 'presence/s-west': null });
  presenceRun.eastOnly = eastOnly.out;
});

test('the undo takes each record\'s district from its own line, and refuses a typed --district', async () => {
  const undo = (args, options) => script('scripts/undo-district-backfill.mjs', ['--from', presenceRun.out, '--project', PROJECT, '--collection', 'presence', ...args], options);
  const withDistrict = undo(['--district', EAST], { stamping: false });
  assert.equal(withDistrict.status, 2);
  assert.match(withDistrict.stderr, /Give no --district/);
  // presence/s-west was un-stamped and s-east re-stamped since the first run (by the step before): the undo
  // of the first run finds s-east saved since and s-west no longer naming its line's district; both left.
  const dry = undo([], { stamping: false });
  assert.equal(dry.status, 0, `${dry.stdout}\n${dry.stderr}`);
  // The east-only run: one line, east's; it is undone, by its line.
  const out = newOut();
  const executed = script('scripts/undo-district-backfill.mjs', ['--execute', '--from', presenceRun.eastOnly, '--project', PROJECT, '--confirm-project', PROJECT, '--collection', 'presence',
    '--operator', 'Test Operator', '--out', out, '--i-understand-this-writes', '--pause-ms', '0'], { stamping: false });
  assert.equal(executed.status, 0, `${executed.stdout}\n${executed.stderr}`);
  const report = JSON.parse(fs.readFileSync(path.join(out, UNDO_REPORT_FILE), 'utf8'));
  assert.deepEqual([report.counters.listed, report.counters.removed], [1, 1]);
  assert.deepEqual(await districtsOf(['presence/s-east']), { 'presence/s-east': null });
});

test('an assignment naming east\'s teacher with a class of west\'s is listed, never stamped west; one naming no teacher is classOnly; a lab follows', async () => {
  const dry = dryRun('assignments');
  assert.equal(dry.status, 1, dry.stdout);
  assert.deepEqual(dry.found.classOnly, [{ path: 'assignments/as-west-bare', district: WEST }]);
  assert.deepEqual(dry.found.listed.anchorsDisagree, [{ path: 'assignments/as-probe', districts: [EAST, WEST], fields: { assignedClassIds: WEST, teacherEmail: EAST } }]);
  assert.match(dry.stdout, /classOnly: 1, would be stamped from assignedClassIds alone/);
  const run = execute('assignments');
  assert.equal(run.status, 1, `${run.stdout}\n${run.stderr}`);
  assert.deepEqual([run.report.counters, run.report.byDistrict, run.report.classOnly, run.report.listed], [dry.found.counters, dry.found.byDistrict, dry.found.classOnly, dry.found.listed]);
  assert.deepEqual(await districtsOf(Object.keys(ASSIGNMENTS).filter((key) => key.startsWith('assignments/'))), {
    'assignments/as-probe': null, 'assignments/as-west-named': WEST, 'assignments/as-west-bare': WEST,
  });
  const labs = execute('modelingLabDefinitions');
  assert.equal(labs.status, 1, `${labs.stdout}\n${labs.stderr}`);
  assert.deepEqual(labs.report.classOnly, [{ path: 'modelingLabDefinitions/lab-bare', district: WEST }]);
  assert.deepEqual(labs.report.listed.anchorsDisagree.map((entry) => entry.path), ['modelingLabDefinitions/lab-probe']);
  assert.deepEqual(await districtsOf(['modelingLabDefinitions/lab-probe', 'modelingLabDefinitions/lab-bare']), { 'modelingLabDefinitions/lab-probe': null, 'modelingLabDefinitions/lab-bare': WEST });
});
