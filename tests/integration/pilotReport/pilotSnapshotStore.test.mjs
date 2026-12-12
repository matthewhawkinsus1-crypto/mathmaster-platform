// THE PILOT REPORT'S STORED WEEKS AGAINST THE REAL DATABASE SOFTWARE
// (functions/lib/pilotSnapshotStore.js, loaded by nothing; design section 11).
//
//   - with the district's pilotReport switch off (as shipped) nothing is written, executed or not;
//   - on: a dry run writes nothing; a week is written once, naming no student (numbers only, the id map beside
//     it), and a second write of the same week is refused;
//   - read back, the week gives the same report as the snapshot it was made from;
//   - a student forgotten (decision D4, audit R7 and R8): their number is gone from every week and from the map,
//     in one transaction; each week's stored counts stay as they were, so every printed figure is as before;
//   - numbers are random per pilot, not given in id order; a student whose record is gone or marked for deletion
//     is not written into a new week.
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
import { buildPilotReport, buildWeekSnapshot, pilotWeeks } from '../../../functions/shared/pilotReport.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-pilot-report';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:pilot-report:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { getApps, initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(getApps()[0] || initializeApp({ projectId: PROJECT }));
const store = functionsRequire('./lib/pilotSnapshotStore.js');

const DISTRICT = 'district-snapshots';
const PILOT = 'spring-2027';
const WEEKS = pilotWeeks({ firstWeek: '2027-01-11', lastWeek: '2027-01-25' });

const made = () => {
  const students = {};
  const memberships = [];
  for (let i = 0; i < 30; i += 1) {
    const studentId = `made-up-${String(i).padStart(2, '0')}`;
    students[studentId] = { name: `Made Up ${i}`, recordCreatedWeek: '2026-08-17', activeWeeks: i < 20 ? WEEKS : [], grading: {} };
    memberships.push({ studentId, classId: 'class-x' });
  }
  return { classes: [{ classId: 'class-x', course: 'Algebra I', teachers: ['t@example.org'] }], memberships, students };
};
const assignments = [{ assignmentId: 'lesson-1', classIds: ['class-x'], dueWeek: WEEKS[0], dueAt: '2027-01-13T06:00:00.000Z' }];

async function clearDatabase() {
  const response = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.ok(response.ok);
}

/** Each made-up student's roster row (grades/{id}): a week is written only for students whose row is there. */
const writeGradeRows = async (input, overrides = {}) => {
  const batch = db.batch();
  Object.keys(input.students).forEach((studentId) => {
    if (overrides[studentId] === 'missing') return;
    batch.set(db.doc(`grades/${studentId}`), { studentId, ...(overrides[studentId] || {}) });
  });
  await batch.commit();
};

test('switch off (as shipped): nothing is written, dry run or not', async () => {
  await clearDatabase();
  const snapshot = buildWeekSnapshot({ week: WEEKS[0], ...made(), assignments });
  for (const execute of [false, true]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, snapshot, execute }), (error) => error.code === 'failed-precondition');
  }
  await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: PILOT, record: { firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-x'] }, execute: true }), (error) => error.code === 'failed-precondition');
  assert.equal((await db.doc(store.weekPath(DISTRICT, PILOT, WEEKS[0])).get()).exists, false);
  assert.equal((await db.doc(store.pilotPath(DISTRICT, PILOT)).get()).exists, false);
});

test('switch on: a week is written once, names no student, reads back to the same report, and a student can be forgotten without moving a figure', async () => {
  await clearDatabase();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const input = made();
    await writeGradeRows(input);
    const snapshots = Object.fromEntries(WEEKS.slice(0, 2).map((week) => [week, buildWeekSnapshot({ week, ...input, assignments })]));

    // A dry run writes nothing.
    const planned = await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, snapshot: snapshots[WEEKS[0]] });
    assert.equal(planned.written, false);
    assert.equal((await db.doc(store.weekPath(DISTRICT, PILOT, WEEKS[0])).get()).exists, false);

    // Written, once.
    for (const week of WEEKS.slice(0, 2)) {
      // eslint-disable-next-line no-await-in-loop
      const written = await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, snapshot: snapshots[week], execute: true });
      assert.equal(written.written, true);
    }
    await assert.rejects(store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, snapshot: snapshots[WEEKS[0]], execute: true }), (error) => error.code === 'already-exists');
    const raw = JSON.stringify((await db.doc(store.weekPath(DISTRICT, PILOT, WEEKS[0])).get()).data());
    assert.ok(!/made-up|Made Up/.test(raw), 'the stored week names no student');
    const keys = (await db.doc(store.keysPath(DISTRICT, PILOT)).get()).data();
    assert.equal(Object.keys(keys.keys).length, 30);

    // Read back: the same report as from the snapshots themselves.
    const readBack = await store.readWeekSnapshots({ db, district: DISTRICT, pilotId: PILOT, weeks: WEEKS });
    assert.deepEqual(Object.keys(readBack), WEEKS.slice(0, 2));
    const fromSnapshots = buildPilotReport({ pilot: { weeks: WEEKS }, ...input, assignments, weekSnapshots: snapshots });
    const fromStore = buildPilotReport({ pilot: { weeks: WEEKS }, ...input, assignments, weekSnapshots: readBack });
    assert.equal(JSON.stringify({ c: fromStore.class, p: fromStore.pilot }), JSON.stringify({ c: fromSnapshots.class, p: fromSnapshots.pilot }));

    // A student forgotten (and gone from the roster, as after a deletion): their id is in nothing read back.
    assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, pilotId: PILOT, studentId: 'made-up-03', execute: true }), { forgotten: true, held: true, weeks: 2 });
    const afterForget = await store.readWeekSnapshots({ db, district: DISTRICT, pilotId: PILOT, weeks: WEEKS });
    assert.ok(!JSON.stringify(afterForget).includes('made-up-03'));
    assert.equal(afterForget[WEEKS[0]].classes['class-x'].members.length, 29);
    assert.equal(afterForget[WEEKS[0]].classes['class-x'].enrolledCount, 30, 'the count as it was');

    // The pilot's record: only its own fields.
    await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: PILOT, record: { firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-x'], studentNames: [] }, execute: true }), /no field studentNames/);
    const record = await store.writePilotRecord({ db, district: DISTRICT, pilotId: PILOT, record: { firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-x'], target: 0.8 }, execute: true });
    assert.equal(record.written, true);
  } finally {
    restore();
  }
});


test('forgetting a student really forgets: their number leaves every week and the map at once; the counts stay (audit R7, R8)', async () => {
  await clearDatabase();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const input = made();
    await writeGradeRows(input);
    const snapshots = Object.fromEntries(WEEKS.slice(0, 2).map((week) => [week, buildWeekSnapshot({ week, ...input, assignments })]));
    for (const week of WEEKS.slice(0, 2)) {
      // eslint-disable-next-line no-await-in-loop
      await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, snapshot: snapshots[week], execute: true });
    }
    const keys = (await db.doc(store.keysPath(DISTRICT, PILOT)).get()).data().keys;
    // Numbers are random for the pilot: not 1, 2, 3 ... in id order, which would let the order give the ids back.
    const inIdOrder = Object.keys(keys).sort().map((id) => keys[id]);
    assert.notDeepEqual(inIdOrder, [...inIdOrder].sort((a, b) => a - b), 'numbers are not in id order');
    assert.equal(new Set(Object.values(keys)).size, 30, 'one number each');
    const number = keys['made-up-03'];
    const weekDoc = async (week) => (await db.doc(store.weekPath(DISTRICT, PILOT, week)).get()).data();
    assert.equal((await weekDoc(WEEKS[0])).classes['class-x'].enrolledCount, 30);
    assert.equal((await weekDoc(WEEKS[0])).classes['class-x'].activeCount, 20);
    assert.ok((await weekDoc(WEEKS[0])).classes['class-x'].members.includes(number));

    const dry = await store.forgetStudent({ db, district: DISTRICT, pilotId: PILOT, studentId: 'made-up-03' });
    assert.deepEqual(dry, { forgotten: false, held: true, weeks: 2 });
    assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, pilotId: PILOT, studentId: 'made-up-03', execute: true }), { forgotten: true, held: true, weeks: 2 });

    // Nothing under the pilot holds their number or their id any more.
    for (const week of WEEKS.slice(0, 2)) {
      // eslint-disable-next-line no-await-in-loop
      const entry = (await weekDoc(week)).classes['class-x'];
      assert.ok(!entry.members.includes(number) && !entry.active.includes(number), `week ${week} still holds the number`);
      assert.equal(entry.enrolledCount, 30, 'the stored count is history: as it was');
      assert.equal(entry.activeCount, 20);
    }
    const after = (await db.doc(store.keysPath(DISTRICT, PILOT)).get()).data();
    assert.ok(!Object.hasOwn(after.keys, 'made-up-03'));
    assert.ok(!Object.values(after.keys).includes(number), 'the number is given to nobody');

    // Every printed figure is as it was.
    const readBack = await store.readWeekSnapshots({ db, district: DISTRICT, pilotId: PILOT, weeks: WEEKS });
    const withoutThem = { ...input, memberships: input.memberships.filter((m) => m.studentId !== 'made-up-03') };
    const before = buildPilotReport({ pilot: { weeks: WEEKS }, ...input, assignments, weekSnapshots: snapshots });
    const later = buildPilotReport({ pilot: { weeks: WEEKS }, ...withoutThem, assignments, weekSnapshots: readBack });
    const pastWeeks = (version) => JSON.stringify([version.enrolledByWeek.slice(0, 2), version.activeShareByWeek.slice(0, 2)]);
    assert.equal(pastWeeks(later.class['class-1']), pastWeeks(before.class['class-1']));
    assert.equal(pastWeeks(later.pilot), pastWeeks(before.pilot));
    assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, pilotId: PILOT, studentId: 'made-up-03', execute: true }), { forgotten: false, held: false, weeks: 0 });
  } finally {
    restore();
  }
});

test('a student whose record is gone, or marked for permanent deletion, is not written into a new week (audit R8)', async () => {
  await clearDatabase();
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const input = made();
    await writeGradeRows(input, { 'made-up-01': 'missing', 'made-up-02': { permanentDeletionStartedAt: new Date() } });
    const snapshot = buildWeekSnapshot({ week: WEEKS[0], ...input, assignments });
    const written = await store.writeWeekSnapshot({ db, district: DISTRICT, pilotId: PILOT, snapshot, execute: true });
    assert.equal(written.newStudents, 28);
    const keys = (await db.doc(store.keysPath(DISTRICT, PILOT)).get()).data().keys;
    assert.ok(!Object.hasOwn(keys, 'made-up-01') && !Object.hasOwn(keys, 'made-up-02'));
    const entry = (await db.doc(store.weekPath(DISTRICT, PILOT, WEEKS[0])).get()).data().classes['class-x'];
    assert.equal(entry.members.length, 28);
    assert.equal(entry.enrolledCount, 28);
    assert.equal(entry.activeCount, 18, 'made-up-01 and -02 were among the 20 active');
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
