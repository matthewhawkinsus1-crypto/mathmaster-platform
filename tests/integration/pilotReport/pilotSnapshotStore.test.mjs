// THE PILOT REPORT'S STORED WEEKS AGAINST THE REAL DATABASE SOFTWARE
// (functions/lib/pilotSnapshotStore.js and pilotReportGatherer.js gatherPilotWeek, loaded by nothing; design
// sections 11 and 12, decisions D7 and D8).
//
//   - with the district's pilotReport switch off (as shipped) nothing is written, executed or not;
//   - on: a dry run writes nothing; a week is counted and written once, and in order;
//   - a stored week holds counts only: no student's id, list or number (D8); the one place an id lives is the
//     pilot's rolling record of who is in each class now;
//   - forgetting a student removes their id from that record and changes no stored week, so no figure moves;
//   - a student whose record is marked for permanent deletion is not counted in a new week.
//
//   npm run test:pilot-report:emulator
//
// EMULATOR ONLY: a demo- project with FIRESTORE_EMULATOR_HOST set.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { standInDistrictFeaturesForTest } from '../../../functions/shared/districtFeatureGate.mjs';
import { buildPilotReport, pilotWeeks, weekRange } from '../../../functions/shared/pilotReport.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-pilot-report';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:pilot-report:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { getApps, initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const firestoreClasses = functionsRequire('@google-cloud/firestore');
const db = getFirestore(getApps()[0] || initializeApp({ projectId: PROJECT }));
const store = functionsRequire('./lib/pilotSnapshotStore.js');
const { gatherPilotWeek } = functionsRequire('./lib/pilotReportGatherer.js');

const DISTRICT = 'district-snapshots';
const PILOT = 'spring-2027';
const WEEKS = pilotWeeks({ firstWeek: '2027-01-11', lastWeek: '2027-01-25' });
const NOW = Date.parse('2027-02-01T18:00:00Z');
const inWeek = (week) => weekRange(week).startMs + 2 * 24 * 3600 * 1000 + 15 * 3600 * 1000;

async function clearDatabase() {
  const response = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.ok(response.ok);
}

/** A made-up class of 30 (20 active every week), its record, and the pilot's record. `rows` changes students' roster rows. */
async function seed(rows = {}) {
  const batch = db.batch();
  batch.set(db.doc('classes/class-x'), { classId: 'class-x', name: 'Made-up X', course: 'Algebra I', teacherOfRecord: 't@example.org' });
  for (let i = 0; i < 30; i += 1) {
    const studentId = `made-up-${String(i).padStart(2, '0')}`;
    if (rows[studentId] === 'missing') continue;
    batch.set(db.doc(`grades/${studentId}`), { studentId, classId: 'class-x', firstName: 'Made', lastName: `Up ${i}`, ...(rows[studentId] || {}) });
    if (i < 20) WEEKS.forEach((week, w) => batch.set(db.doc(`grades/${studentId}/evidenceEvents/e${w}`), { studentId, occurredAt: inWeek(week) }));
  }
  batch.set(db.doc(`districts/${DISTRICT}/pilots/${PILOT}`), { firstWeek: WEEKS[0], lastWeek: WEEKS[WEEKS.length - 1], classIds: ['class-x'], district: DISTRICT, pilotId: PILOT });
  await batch.commit();
}

const countAndStore = async (week, execute = true) => {
  const { input } = await gatherPilotWeek({ db, district: DISTRICT, pilotId: PILOT, week, nowMs: NOW });
  return store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, week, input, execute });
};

test('switch off (as shipped): nothing is written, dry run or not', async () => {
  await clearDatabase();
  await seed();
  for (const execute of [false, true]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(countAndStore(WEEKS[0], execute), (error) => error.code === 'failed-precondition');
  }
  await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: 'another', record: { firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-x'] }, execute: true }), (error) => error.code === 'failed-precondition');
  assert.equal((await db.doc(store.weekPath(DISTRICT, PILOT, WEEKS[0])).get()).exists, false);
  assert.equal((await db.doc(store.membersPath(DISTRICT, PILOT)).get()).exists, false);
});

test('switch on: a week is counted and written once, in order, and holds counts only; the one place an id lives is the rolling record (decisions D7, D8)', async () => {
  await clearDatabase();
  await seed();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const planned = await countAndStore(WEEKS[0], false);
    assert.equal(planned.written, false);
    assert.equal(planned.stored.classes['class-x'].enrolledCount, 30);
    assert.equal((await db.doc(store.weekPath(DISTRICT, PILOT, WEEKS[0])).get()).exists, false, 'a dry run writes nothing');
    assert.equal((await countAndStore(WEEKS[1])).written, true);
    await assert.rejects(countAndStore(WEEKS[1]), (error) => error.code === 'already-exists');
    await assert.rejects(countAndStore(WEEKS[0]), (error) => error.code === 'failed-precondition' && /not after/.test(error.message), 'a week before the last one stored');
    const week = (await db.doc(store.weekPath(DISTRICT, PILOT, WEEKS[1])).get()).data();
    assert.ok(!/made-up|Made Up/.test(JSON.stringify(week)), 'the stored week names no student');
    assert.deepEqual(Object.keys(week.classes['class-x']).sort(), ['activeCount', 'answersRecorded', 'assignmentsDue', 'enrolledCount', 'gradesChangedByHand', 'gradesSentToGradebook', 'joined', 'left', 'prints'].sort());
    assert.equal(week.classes['class-x'].activeCount, 20);
    assert.equal(week.pilot.enrolledCount, 30);
    const members = (await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data();
    assert.equal(Object.keys(members.classes['class-x']).length, 30);
    assert.equal(members.classes['class-x']['made-up-03'], WEEKS[1], 'in the class since the first week counted');
    assert.equal(members.week, WEEKS[1]);
  } finally {
    restore();
  }
});

test('forgetting a student removes their id from the rolling record and nothing else: no stored week changes, so no figure moves (decision D8)', async () => {
  await clearDatabase();
  await seed();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    await countAndStore(WEEKS[0]);
    await countAndStore(WEEKS[1]);
    const weeksBefore = await store.readWeekSnapshots({ db, district: DISTRICT, pilotId: PILOT, weeks: WEEKS });
    assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03' }), { forgotten: [], held: [PILOT] }, 'a dry run');
    assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03', execute: true }), { forgotten: [PILOT], held: [PILOT] });
    const members = (await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data();
    assert.ok(!JSON.stringify(members).includes('made-up-03'), 'the id is gone from the only place it was');
    assert.equal(Object.keys(members.classes['class-x']).length, 29);
    const weeksAfter = await store.readWeekSnapshots({ db, district: DISTRICT, pilotId: PILOT, weeks: WEEKS });
    assert.equal(JSON.stringify(weeksAfter), JSON.stringify(weeksBefore), 'no stored week changed');
    const classes = [{ classId: 'class-x', course: 'Algebra I', teachers: ['t@example.org'] }];
    const reportOf = (weekSnapshots) => buildPilotReport({ pilot: { weeks: WEEKS }, classes, weekSnapshots });
    assert.equal(JSON.stringify(reportOf(weeksAfter)), JSON.stringify(reportOf(weeksBefore)));
    assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03', execute: true }), { forgotten: [], held: [] });
  } finally {
    restore();
  }
});

test('a student whose record is marked for permanent deletion is not counted in a new week; one gone is on no roster (audit R8)', async () => {
  await clearDatabase();
  await seed({ 'made-up-01': 'missing', 'made-up-02': { permanentDeletionStartedAt: new Date() } });
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const { stored } = await countAndStore(WEEKS[0]);
    assert.equal(stored.classes['class-x'].enrolledCount, 28);
    assert.equal(stored.classes['class-x'].activeCount, 18, 'made-up-01 and -02 were among the 20 active');
    const members = (await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data();
    assert.ok(!Object.hasOwn(members.classes['class-x'], 'made-up-01') && !Object.hasOwn(members.classes['class-x'], 'made-up-02'));
  } finally {
    restore();
  }
});

test('a pilot\'s record is written once; a change is a new record naming the one it replaces, with a reason, and the class keys stay (audit R13, R14)', async () => {
  await clearDatabase();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const first = { firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-c', 'class-a'], target: 0.8, skipWeeks: [] };
    const written = await store.writePilotRecord({ db, district: DISTRICT, pilotId: PILOT, record: first, execute: true });
    assert.deepEqual(written.document.classKeys, { 'class-a': 'class-1', 'class-c': 'class-2' }, 'keyed in class id order');
    // The same pilot again, with a lower target or a week skipped after the fact: refused, whoever asks.
    await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: PILOT, record: { ...first, target: 0.6 }, execute: true }), (error) => error.code === 'already-exists');
    await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: PILOT, record: { ...first, skipWeeks: [WEEKS[1]] }, execute: true }), (error) => error.code === 'already-exists');
    assert.equal((await db.doc(store.pilotPath(DISTRICT, PILOT)).get()).data().target, 0.8);
    // A change is a new record: it names the one it replaces and says why.
    const changed = { ...first, classIds: ['class-c', 'class-a', 'class-b'], replaces: PILOT };
    await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: `${PILOT}-b`, record: changed, execute: true }), /reason/);
    await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: `${PILOT}-b`, record: { ...changed, replaces: 'no-such-pilot', reason: 'A class joined.' }, execute: true }), (error) => error.code === 'not-found');
    const second = await store.writePilotRecord({ db, district: DISTRICT, pilotId: `${PILOT}-b`, record: { ...changed, reason: 'A class joined the pilot.' }, execute: true });
    // The classes already in the pilot keep their keys; the new one takes the next (class-b would be class-2 by id order).
    assert.deepEqual(second.document.classKeys, { 'class-a': 'class-1', 'class-c': 'class-2', 'class-b': 'class-3' });
    assert.equal(second.document.replaces, PILOT);
    // A caller cannot set the keys.
    await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: `${PILOT}-c`, record: { ...first, classKeys: { 'class-a': 'class-9' } }, execute: true }), /no field classKeys/);
  } finally {
    restore();
  }
});

test('a deletion between the week\'s read and its write is not undone: the writer reads each new member\'s roster row inside its transaction (audit, fourth pass, F3)', async () => {
  await clearDatabase();
  await seed();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    await countAndStore(WEEKS[0]);
    // The week is read; then the student's deletion starts and forgets them; then the week is written.
    const { input } = await gatherPilotWeek({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[1], nowMs: NOW });
    assert.ok(input.memberships.some((m) => m.studentId === 'made-up-03'), 'read before the deletion');
    await db.doc('grades/made-up-03').set({ permanentDeletionStartedAt: new Date() }, { merge: true });
    await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03', execute: true });
    const { stored } = await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[1], input, execute: true });
    const members = (await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data();
    assert.ok(!JSON.stringify(members).includes('made-up-03'), 'the forgotten id is not written back');
    assert.equal(stored.classes['class-x'].enrolledCount, 29, 'nor counted');
    // A record that is gone is left out the same way.
    const { input: next } = await gatherPilotWeek({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[2], nowMs: NOW });
    await db.doc('grades/made-up-04').delete();
    await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-04', execute: true });
    await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[2], input: next, execute: true });
    assert.ok(!JSON.stringify((await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data()).includes('made-up-04'));
  } finally {
    restore();
  }
});

test('forgetting a student runs over every pilot of the district, including one a newer record replaced (audit, fourth pass, F3)', async () => {
  await clearDatabase();
  const holding = (pilotId) => ({ week: WEEKS[0], included: ['class-x'], printed: ['class-x'], stopped: [], classes: { 'class-x': { 'made-up-03': WEEKS[0], 'made-up-05': WEEKS[0] } }, district: DISTRICT, pilotId });
  await db.doc(`districts/${DISTRICT}/pilots/${PILOT}`).set({ firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-x'], district: DISTRICT, pilotId: PILOT });
  await db.doc(`districts/${DISTRICT}/pilots/${PILOT}-b`).set({ firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-x'], replaces: PILOT, reason: 'A class joined.', district: DISTRICT, pilotId: `${PILOT}-b` });
  await db.doc(store.membersPath(DISTRICT, PILOT)).set(holding(PILOT));
  await db.doc(store.membersPath(DISTRICT, `${PILOT}-b`)).set(holding(`${PILOT}-b`));
  await db.doc(store.membersPath('district-other', PILOT)).set(holding(PILOT));
  assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03' }), { forgotten: [], held: [PILOT, `${PILOT}-b`] }, 'a dry run');
  assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03', execute: true }), { forgotten: [PILOT, `${PILOT}-b`], held: [PILOT, `${PILOT}-b`] });
  for (const pilotId of [PILOT, `${PILOT}-b`]) {
    // eslint-disable-next-line no-await-in-loop
    const record = (await db.doc(store.membersPath(DISTRICT, pilotId)).get()).data();
    assert.ok(!JSON.stringify(record).includes('made-up-03') && JSON.stringify(record).includes('made-up-05'), pilotId);
  }
  assert.ok(JSON.stringify((await db.doc(store.membersPath('district-other', PILOT)).get()).data()).includes('made-up-03'), 'another district\'s pilot is not this deletion\'s');
});

test('the roster re-read is inside the write\'s transaction: a deletion that marks and forgets a new student just before the transaction starts is not undone (audit, fifth pass, race5b)', async () => {
  await clearDatabase();
  await seed();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  const runTransaction = db.runTransaction;
  try {
    await countAndStore(WEEKS[0]);
    // A student new this week: in the week's input, in no rolling record yet.
    await db.doc('grades/made-up-joiner').set({ studentId: 'made-up-joiner', classId: 'class-x', firstName: 'Made', lastName: 'Joiner' });
    const { input } = await gatherPilotWeek({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[1], nowMs: NOW });
    assert.ok(input.memberships.some((m) => m.studentId === 'made-up-joiner'), 'read before the deletion');
    // The deletion marks the row and forgets the student after everything the writer does before its transaction,
    // and before the transaction itself: a re-read made outside the transaction would miss it.
    let armed = true;
    db.runTransaction = async function racing(...args) {
      if (armed) {
        armed = false;
        await db.doc('grades/made-up-joiner').set({ permanentDeletionStartedAt: new Date() }, { merge: true });
        await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-joiner', execute: true });
      }
      return runTransaction.apply(this, args);
    };
    const { stored } = await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[1], input, execute: true });
    assert.equal(armed, false, 'the deletion ran in the gap');
    assert.ok(!JSON.stringify((await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data()).includes('made-up-joiner'), 'not written back');
    assert.equal(stored.classes['class-x'].enrolledCount, 30, 'nor counted');
  } finally {
    db.runTransaction = runTransaction;
    restore();
  }
});

test('a deletion DURING the write, once the transaction has read a new member\'s roster row, does not leave the id behind (audit, fifth pass, race5: DURING, a new member)', async () => {
  await clearDatabase();
  await seed();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  const transactionGet = firestoreClasses.Transaction.prototype.get;
  const documentGet = firestoreClasses.DocumentReference.prototype.get;
  let deletion = null;
  // The deletion starts the moment the writer has read the new member's roster row, however it read it: it marks the
  // row, then forgets the student. Read inside the transaction, the mark waits for the week's commit and forgetting
  // follows it; read outside, the mark goes through at once and the week writes the forgotten id back.
  const startDeletion = async (ref, snapshot) => {
    if (!deletion && ref?.path === 'grades/made-up-joiner') {
      deletion = (async () => {
        await db.doc('grades/made-up-joiner').set({ permanentDeletionStartedAt: new Date() }, { merge: true });
        await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-joiner', execute: true });
      })();
      await new Promise((resolve) => { setTimeout(resolve, 1000); });
    }
    return snapshot;
  };
  try {
    await countAndStore(WEEKS[0]);
    await db.doc('grades/made-up-joiner').set({ studentId: 'made-up-joiner', classId: 'class-x', firstName: 'Made', lastName: 'Joiner' });
    const { input } = await gatherPilotWeek({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[1], nowMs: NOW });
    assert.ok(input.memberships.some((m) => m.studentId === 'made-up-joiner'), 'read before the deletion');
    firestoreClasses.Transaction.prototype.get = async function racingGet(ref, ...rest) { return startDeletion(ref, await transactionGet.call(this, ref, ...rest)); };
    firestoreClasses.DocumentReference.prototype.get = async function racingGet(...rest) { return startDeletion(this, await documentGet.apply(this, rest)); };
    await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[1], input, execute: true });
    firestoreClasses.Transaction.prototype.get = transactionGet;
    firestoreClasses.DocumentReference.prototype.get = documentGet;
    assert.ok(deletion, 'the deletion ran during the write');
    await deletion;
    assert.ok(!JSON.stringify((await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data()).includes('made-up-joiner'), 'the forgotten id is not left in the rolling record');
  } finally {
    firestoreClasses.Transaction.prototype.get = transactionGet;
    firestoreClasses.DocumentReference.prototype.get = documentGet;
    restore();
  }
});

test('forgetting a student reaches a pilot whose record is gone but whose rolling record is kept (audit, fifth pass, S7)', async () => {
  await clearDatabase();
  const record = { week: WEEKS[0], included: ['class-x'], printed: ['class-x'], stopped: [], everIncluded: ['made-up-03', 'made-up-05'], classes: { 'class-x': { 'made-up-03': WEEKS[0], 'made-up-05': WEEKS[0] } }, district: DISTRICT, pilotId: PILOT };
  await db.doc(store.membersPath(DISTRICT, PILOT)).set(record);
  assert.equal((await db.doc(`districts/${DISTRICT}/pilots/${PILOT}`).get()).exists, false, 'no pilot record');
  assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03', execute: true }), { forgotten: [PILOT], held: [PILOT] });
  const after = JSON.stringify((await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data());
  assert.ok(!after.includes('made-up-03') && after.includes('made-up-05'));
});

test('forgetting a student removes an id held only in everIncluded, on no class roster (audit, sixth pass, SE2)', async () => {
  await clearDatabase();
  const record = { week: WEEKS[1], included: ['class-x'], printed: ['class-x'], stopped: [], everIncluded: ['made-up-03', 'made-up-05'], classes: { 'class-x': { 'made-up-05': WEEKS[0] } }, district: DISTRICT, pilotId: PILOT };
  await db.doc(store.membersPath(DISTRICT, PILOT)).set(record);
  assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03' }), { forgotten: [], held: [PILOT] }, 'a dry run finds it');
  assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, studentId: 'made-up-03', execute: true }), { forgotten: [PILOT], held: [PILOT] });
  const after = (await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data();
  assert.deepEqual(after.everIncluded, ['made-up-05']);
  assert.deepEqual(after.classes, record.classes, 'the rosters are untouched');
  assert.ok(!JSON.stringify(after).includes('made-up-03'));
});

test('a new member whose roster row now names another district is left out at the write (audit, fifth pass, S8)', async () => {
  await clearDatabase();
  await seed();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const { input } = await gatherPilotWeek({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[0], nowMs: NOW });
    assert.ok(input.memberships.some((m) => m.studentId === 'made-up-07'));
    await db.doc('grades/made-up-07').set({ district: 'district-other' }, { merge: true });
    const { stored } = await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, week: WEEKS[0], input, execute: true });
    assert.equal(stored.classes['class-x'].enrolledCount, 29);
    assert.ok(!JSON.stringify((await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data()).includes('made-up-07'));
    // A row naming this district, or none, is kept: the check is the district, not the field.
    assert.ok(JSON.stringify((await db.doc(store.membersPath(DISTRICT, PILOT)).get()).data()).includes('made-up-08'));
  } finally {
    restore();
  }
});
