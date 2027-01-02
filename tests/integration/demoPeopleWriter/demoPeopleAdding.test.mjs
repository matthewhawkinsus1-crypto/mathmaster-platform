// ADDING PEOPLE TO THE DEMO DISTRICT LATER, AND TAKING THEM BACK, ON THE EMULATORS (scripts/write-demo-people.mjs --add,
// scripts/undo-demo-people.mjs). Run through `npm run test:demo-people-writer:emulator`; it empties what it wrote.
//
// What is held:
//   - an --add run writes only what is new, numbered on, and leaves every record that was there byte for byte;
//   - the same input again is refused; a cut-off --add run is finished by its journal with the same plan;
//   - the undo, by its own command line, leaves exactly what was there before, and one log entry for each class;
//   - the undo refuses once a record changed, another record names one of them, or one has a sign-in account;
//   - after an undo the same people can be added again, and taken back again;
//   - a record changed between the undo's read and its delete is not deleted; an account made in between is reported;
//   - a cut-off run that was taken back is not finished, nor one whose written records are gone;
//   - the undo refuses a plan file that is not as the run wrote it, and a database it cannot judge to the end.
//
// The two shared documents every real project has (settings/classSchedule, disciplineStatus/form) are there
// throughout: neither says a district, and the undo must still be able to judge every record.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

for (const name of ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST']) {
  if (!/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(process.env[name] ?? '') || !String(process.env.GCLOUD_PROJECT ?? '').startsWith('demo-')) {
    throw new Error('This suite runs only on the local emulators with a demo- project: npm run test:demo-people-writer:emulator. Nothing was opened.');
  }
}
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const admin = createRequire(import.meta.url)(path.join(repo, 'functions/node_modules/firebase-admin'));
const PROJECT = process.env.GCLOUD_PROJECT;
admin.initializeApp({ projectId: PROJECT });
const db = admin.firestore();
const auth = admin.auth();
const { FieldValue } = admin.firestore;

const { DEMO_DISTRICT_ID: DEMO, DEMO_STUDENT_ID_RANGE, DemoPeopleRefused, INPUT_KIND, buildPlan, readInput, runDemoPeople } = await import('../../../scripts/lib/demoPeopleWriter.mjs');
const { readAddFacts } = await import('../../../scripts/lib/demoPeopleAdding.mjs');
const { planUndo, readAddRun, runUndo } = await import('../../../scripts/lib/demoPeopleUndo.mjs');
const { readDistrictProfileFile } = await import('../../../scripts/lib/districtProfileFile.mjs');
const { districtRecordWrites } = await import('../../../scripts/lib/districtRecordWriter.mjs');
const { ACCOUNTS_CODES, READINESS_REPORT_KIND, RECORD_CODES } = await import('../../../scripts/lib/districtReadiness.mjs');
const { JOB_WALKED_COLLECTIONS } = await import('../../../functions/shared/districtTenancy.mjs');
const { resolveDistrictProfile } = await import('../../../functions/shared/districtProfile.mjs');

const FIRST = resolveDistrictProfile().id;
const DOMAIN = 'demo.example.org';
const SWITCHES = Object.freeze({
  stampNewWrites: true, issueDistrictClaim: true, claimRequired: true, requestDistrictFromAccount: true, knownDistrictsFromRecords: true,
  refuseInactiveDistrict: false, readDistrictSettings: false, dualWriteDistrictSettings: true, scopeJobWalks: true,
});
const tmp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `demo-people-${name}-`));
const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      // eslint-disable-next-line no-await-in-loop
      const [snapshot, under] = await Promise.all([ref.get(), ref.listCollections()]);
      if (snapshot.exists) found[ref.path] = `${JSON.stringify(snapshot.data())} ${snapshot.updateTime.toDate().toISOString()}`;
      for (const sub of under) await walk(sub); // eslint-disable-line no-await-in-loop
    }
  };
  for (const collection of await db.listCollections()) await walk(collection); // eslint-disable-line no-await-in-loop
  return found;
};
const empty = async () => { for (const collection of await db.listCollections()) await db.recursiveDelete(collection); }; // eslint-disable-line no-await-in-loop
const newPaths = (before, after) => Object.keys(after).filter((where) => !Object.hasOwn(before, where)).sort();
const kept = (before, after) => Object.keys(before).forEach((where) => assert.equal(after[where], before[where], `${where} changed`));

const report = () => ({
  kind: READINESS_REPORT_KIND, district: FIRST, project: PROJECT, checkedAt: new Date().toISOString(), ready: true,
  record: { found: true, valid: true, status: 'active', active: true },
  accounts: { staff: { carryLabel: 1, lackLabel: 0, anotherDistrict: 0, noRecord: 0 }, students: { carryLabel: 1, lackLabel: 0, anotherDistrict: 0, noRecord: 0 } },
  lines: [
    { number: 1, topic: 'record', status: 'ready', why: 'the record exists, is valid and is active', code: RECORD_CODES.ACTIVE },
    ...JOB_WALKED_COLLECTIONS.map((name) => ({ number: 3, topic: `backfill ${name}`, status: 'ready', why: 'every record carries a district (counted now)' })),
    { number: 6, topic: 'accounts: staff', status: 'ready', why: 'labelled', code: ACCOUNTS_CODES.ALL_LABELLED },
    { number: 6, topic: 'accounts: students', status: 'ready', why: 'labelled', code: ACCOUNTS_CODES.ALL_LABELLED },
    { number: 7, topic: 'rules flag', status: 'ready', why: 'platformFlags/districtTenancy.enforced is true, expected true' },
  ],
});
const algebra = (name, period, teacher, students) => ({ name, course: 'algebra1', courseLevel: 'standard', period, teacher: `${teacher}@${DOMAIN}`, students });
const inputOf = (teachers, classes) => ({ kind: INPUT_KIND, district: DEMO, teachers: teachers.map((name) => `${name}@${DOMAIN}`), classes });
const FIRST_RUN = inputOf(['one', 'two'], [algebra('Demo A', '1', 'one', 3), algebra('Demo B', '2', 'two', 2)]);
/** A new teacher with a class, a class for a teacher already there, and one more student in a class already there. */
const LATER = inputOf(['three', 'one'], [algebra('Demo C', '3', 'three', 2), algebra('Demo D', '4', 'one', 1), { addTo: `${DEMO}-class-2`, students: 1 }]);

const planFor = async (input, { add = true } = {}) => {
  const read = readInput(JSON.stringify(input), { add });
  assert.deepEqual(read.problems, []);
  const facts = add ? await readAddFacts({ db, district: DEMO, teachers: read.input.teachers, range: DEMO_STUDENT_ID_RANGE }) : null;
  return buildPlan({ input: read.input, project: PROJECT, operatorEmail: 'operator@example.org', add: facts });
};
const run = (plan, options = {}) => runDemoPeople({
  db, plan, report: report(), switches: SWITCHES, browserCarriesDistrict: true, firstDistrict: FIRST, serverTime: FieldValue.serverTimestamp(),
  operator: 'Test Operator', tool: { name: 'test' }, execute: true, ...options,
});
const add = async (input = LATER) => {
  const outDir = tmp('add');
  const plan = await planFor(input);
  await run(plan, { outDir });
  return { outDir, plan };
};
const refusalOf = (promise) => promise.then(() => null, (error) => {
  if (!(error instanceof DemoPeopleRefused)) throw error;
  return error.message;
});
const undoTool = (args) => spawnSync(process.execPath, ['scripts/undo-demo-people.mjs', '--project', PROJECT, ...args], { cwd: repo, encoding: 'utf8' });
const takeBack = (outDir) => {
  const dry = undoTool(['--run', outDir]);
  assert.equal(dry.status, 0, dry.stderr);
  const plan = /UNDO FINGERPRINT[^:]*: ([0-9a-f]{16})/.exec(dry.stdout)[1];
  const confirm = /--confirm "([^"]+)"/.exec(dry.stdout)[1];
  const args = ['--run', outDir, '--execute', '--confirm-project', PROJECT, '--operator-email', 'operator@example.org', '--operator', 'Test Operator'];
  return { dry, confirm, go: (overrides = {}) => undoTool([...args, '--plan', overrides.plan ?? plan, '--confirm', overrides.confirm ?? confirm, '--out', path.join(tmp('undo'), 'out')]) };
};

test.before(async () => {
  await empty();
  const read = readDistrictProfileFile(JSON.stringify({ id: DEMO, name: 'MathMaster Demo District', shortName: 'Demo District', state: 'Texas', identity: { allowedEmailDomains: [DOMAIN] }, demo: true }));
  for (const write of [...districtRecordWrites(resolveDistrictProfile(), {}), ...districtRecordWrites(read.profile, { demo: read.demo })]) await db.doc(write.path).set(write.data); // eslint-disable-line no-await-in-loop
  await db.doc('platformFlags/districtTenancy').set({ enforced: true });
  // District one's own, with a class and an id that would mislead a careless count.
  await db.doc('classes/first-class-1').set({ name: 'Demo C', period: '3', status: 'active', teacherOfRecord: `three@${DOMAIN}`, district: FIRST });
  await db.doc('settings/classSchedule').set({ periods: [] });
  await db.doc('disciplineStatus/form').set({ ok: true });
  await db.doc('grades/123456').set({ classId: `${DEMO}-class-2`, district: FIRST });
});
test.after(empty);

test('with nobody there, --add is refused; the first run then goes as before', async () => {
  assert.match(await refusalOf(planFor(LATER).then((plan) => run(plan, { outDir: tmp('none') }))), /holds no class yet/);
  await run(await planFor(FIRST_RUN, { add: false }), { outDir: tmp('first') });
});

test('--add writes only what is new, numbered on, and nothing that was there changes; the same input again is refused', async () => {
  const before = await everything();
  const { plan } = await add();
  const after = await everything();
  kept(before, after);
  assert.deepEqual(newPaths(before, after).filter((where) => !where.startsWith('adminAuditLog/')), [
    `classes/${DEMO}-class-3`, `classes/${DEMO}-class-4`,
    ...[5, 6, 7, 8].map((n) => `grades/90000000${n}`), ...[5, 6, 7, 8].map((n) => `studentAliases/90000000${n}`), `teacherDirectory/three@${DOMAIN}`,
  ]);
  assert.deepEqual(newPaths(before, after).length, plan.batches.flatMap((batch) => batch.docs).length);
  const joined = (await db.doc('grades/900000008').get()).data();
  assert.deepEqual([joined.classId, joined.classPeriod, joined.assignedTeacherEmail, joined.district], [`${DEMO}-class-2`, 'Period 2', `two@${DOMAIN}`, DEMO]);
  assert.match(await refusalOf(add()), /is there already/);
  assert.deepEqual(await everything(), after, 'a refused run writes nothing');
});

test('the undo command takes back exactly that run: refused with another confirmation or fingerprint, then as it was before', async () => {
  const before = await everything();
  const { outDir, plan } = await add(inputOf(['four'], [algebra('Demo E', '5', 'four', 2), { addTo: `${DEMO}-class-1`, students: 1 }]));
  const added = await everything();
  const undo = takeBack(outDir);
  assert.equal(undo.confirm, `REMOVE 4 DEMO PEOPLE FROM ${DEMO}`);
  assert.match(undo.go({ confirm: 'REMOVE 5 DEMO PEOPLE FROM mathmaster-demo' }).stderr, /must be typed exactly/);
  assert.match(undo.go({ plan: '0'.repeat(16) }).stderr, /does not match/);
  assert.deepEqual(await everything(), added, 'the dry run and the refusals deleted nothing');
  const done = undo.go();
  assert.equal(done.status, 0, done.stderr);
  assert.doesNotMatch(done.stdout, /four@|90000001|operator@/, 'the receipt names nobody');
  const after = await everything();
  kept(before, after);
  assert.deepEqual(newPaths(before, after), [...plan.batches.flatMap((batch) => batch.docs).filter(({ kind }) => kind === 'audit').map((doc) => doc.path),
    `adminAuditLog/undo-demo-people-${plan.fingerprint}-1`, `adminAuditLog/undo-demo-people-${plan.fingerprint}-2`].sort());
  assert.match(undoTool(['--run', outDir]).stdout, /nothing to take back/);

  // The same people again, with the same numbers, and back again.
  const again = await add(inputOf(['four'], [algebra('Demo E', '5', 'four', 2), { addTo: `${DEMO}-class-1`, students: 1 }]));
  assert.deepEqual(again.plan.studentIds, plan.studentIds);
  assert.notEqual(again.plan.fingerprint, plan.fingerprint);
  assert.equal(takeBack(again.outDir).go().status, 0);
  kept(before, await everything());
});

test('the undo refuses, deleting nothing, once anyone has used the people: a changed record, a record that names them, a sign-in account', async () => {
  const { outDir, plan } = await add(inputOf(['five'], [algebra('Demo F', '6', 'five', 2)]));
  const [student] = plan.studentIds;
  const classId = plan.batches[0].classId;
  const refused = async (reason) => {
    const before = await everything();
    const dry = undoTool(['--run', outDir]);
    assert.equal(dry.status, 1);
    assert.match(dry.stderr, reason);
    assert.deepEqual(await everything(), before);
  };
  await db.doc(`grades/${student}`).update({ nickname: 'x' });
  await refused(/1 of its records changed/);
  await db.doc(`grades/${student}`).update({ nickname: FieldValue.delete() });
  for (const [where, data] of [['assignments/a1', { classIds: [classId] }], [`presence/p_${student}`, {}], ['assignments/a2', { by: { email: `FIVE@${DOMAIN}` } }], ['adminAuditLog/pin', { target: student, details: {} }]]) {
    await db.doc(where).set({ ...data, district: DEMO }); // eslint-disable-line no-await-in-loop
    await refused(new RegExp(`1 other record\\(s\\) in ${where.split('/')[0]} name one of these`)); // eslint-disable-line no-await-in-loop
    await db.doc(where).delete(); // eslint-disable-line no-await-in-loop
  }
  // A record that does not say its district cannot be judged: it may be the demo's.
  await db.doc('studentAssignmentOverrides/o1').set({ studentId: student });
  await refused(/Not every record could be judged/);
  await db.doc('studentAssignmentOverrides/o1').delete();
  // A wrong guess counted with no district (authThrottle, by design). Named for an ID nobody has, it is nobody's and
  // the undo is not held up; named for one of these people it may be the demo's, and cannot be judged.
  await db.doc('authThrottle/student_ZZ999').set({ failures: 2 });
  const beside = undoTool(['--run', outDir]);
  assert.equal(beside.status, 0, beside.stderr);
  await db.doc(`authThrottle/student_${String(student).toUpperCase()}`).set({ failures: 2 });
  await refused(/Not every record could be judged\. authThrottle: 1 record\(s\)\. The record carries no district, as its kind may by design, but it is named for one of this district's own people/);
  await db.doc(`authThrottle/student_${String(student).toUpperCase()}`).delete();
  await db.doc('authThrottle/student_ZZ999').delete();
  for (const account of [{ uid: `student:${student}` }, { uid: 'teacher-five', email: `five@${DOMAIN}` }]) {
    await auth.createUser(account); // eslint-disable-line no-await-in-loop
    await refused(/1 of these people have a sign-in account/); // eslint-disable-line no-await-in-loop
    await auth.deleteUser(account.uid); // eslint-disable-line no-await-in-loop
  }
  // A record that changes between the undo's read and its delete.
  const undo = await planUndo({ db, auth, plan });
  assert.deepEqual(undo.problems, []);
  await db.doc(`grades/${student}`).update({ nickname: 'just now' });
  const before = await everything();
  await assert.rejects(runUndo({ db, auth, plan, undo, operatorEmail: 'operator@example.org', serverTime: FieldValue.serverTimestamp(), outDir: tmp('race'), operator: 'T', tool: {} }));
  assert.deepEqual(await everything(), before, 'the whole class stays');
  await db.doc(`grades/${student}`).update({ nickname: FieldValue.delete() });
  // A sign-in account made between the undo's check and its delete: left alone, and said.
  const second = await planUndo({ db, auth, plan });
  assert.deepEqual(second.problems, []);
  await auth.createUser({ uid: `student:${student}` });
  const receipt = await runUndo({ db, auth, plan, undo: second, operatorEmail: 'operator@example.org', serverTime: FieldValue.serverTimestamp(), outDir: tmp('late'), operator: 'T', tool: {} });
  await auth.deleteUser(`student:${student}`);
  assert.deepEqual([receipt.accountsMeanwhile, receipt.namedMeanwhile], [1, {}]);
  assert.match(undoTool(['--run', outDir]).stdout, /nothing to take back/);
});

test('a cut-off --add run is finished from its journal with the same plan, or taken back as far as it got', async () => {
  const input = inputOf(['six'], [algebra('Demo G', '7', 'six', 1), algebra('Demo H', '8', 'six', 1)]);
  const cutOff = async () => {
    const outDir = tmp('cut');
    let commits = 0;
    const cutting = { getAll: (...refs) => db.getAll(...refs), doc: (where) => db.doc(where), collection: (name) => db.collection(name), batch: () => {
      const batch = db.batch();
      commits += 1;
      if (commits === 2) batch.commit = async () => { throw new Error('cut off'); };
      return batch;
    } };
    await assert.rejects(run(await planFor(input), { db: cutting, outDir }), /cut off/);
    return outDir;
  };
  const before = await everything();
  const planOf = (runDir) => {
    const { add: facts, plan: fingerprint } = JSON.parse(fs.readFileSync(path.join(runDir, 'demo-people-journal.json'), 'utf8'));
    const made = buildPlan({ input: readInput(JSON.stringify(input), { add: true }).input, project: PROJECT, operatorEmail: 'operator@example.org', add: facts });
    assert.equal(made.fingerprint, fingerprint);
    return made;
  };
  const first = await cutOff();
  assert.equal(takeBack(first).go().status, 0);
  const takenBack = await everything();
  kept(before, takenBack);
  // Taken back: finishing it now would write the second class without its teacher's staff record or the first class.
  assert.match(await refusalOf(run(planOf(first), { outDir: first, resume: true })), /has been taken back/);
  assert.deepEqual(await everything(), takenBack);

  const outDir = await cutOff();
  const plan = planOf(outDir);
  // The same when what it had written is gone another way.
  const classRef = db.doc(`classes/${plan.batches[0].classId}`);
  const written = (await classRef.get()).data();
  await classRef.delete();
  const short = await everything();
  assert.match(await refusalOf(run(plan, { outDir, resume: true })), /1 of the \d+ records that run had written are no longer there/);
  assert.deepEqual(await everything(), short);
  await classRef.set(written);
  assert.equal((await run(plan, { outDir, resume: true })).receipt.batchesWritten, 2);
  assert.equal(takeBack(outDir).go().status, 0);
  kept(before, await everything());
});

test('the undo takes only an --add run of this project whose plan holds the demo\'s own places', async () => {
  const first = tmp('first-again');
  fs.writeFileSync(path.join(first, 'demo-people-journal.json'), JSON.stringify({ plan: 'x', project: PROJECT, committed: [] }));
  assert.match(undoTool(['--run', first]).stderr, /was not an --add run/);
  assert.match(undoTool(['--run', tmp('nothing')]).stderr, /holds no run/);
  const { outDir } = await add(inputOf(['seven'], [algebra('Demo I', '8', 'seven', 1)]));
  assert.match(readAddRun(outDir, 'demo-other').problems.join(' '), /not "demo-other"/);
  const file = path.join(outDir, 'demo-people-plan.json');
  const written = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, written.replace('"path": "grades/', '"path": "grades/1'));
  assert.match(undoTool(['--run', outDir]).stderr, /lists a record this tool never writes/);
  // One of the first run's students added to it by hand, a place this tool does write.
  const altered = JSON.parse(written);
  altered.batches[0].docs.push({ path: 'grades/900000001', kind: 'student', data: (await db.doc('grades/900000001').get()).data() });
  fs.writeFileSync(file, JSON.stringify(altered));
  assert.match(undoTool(['--run', outDir]).stderr, /not as that run wrote it/);
  fs.writeFileSync(file, written.replace(`"district": "${DEMO}"\n        }`, `"district": "${FIRST}"\n        }`).replaceAll(/"district": "mathmaster-demo"/g, `"district": "${FIRST}"`));
  assert.match(undoTool(['--run', outDir]).stderr, /not the demo district's/);
});
