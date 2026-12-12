// THE PILOT REPORT'S STORED WEEKS AGAINST THE REAL DATABASE SOFTWARE
// (functions/lib/pilotSnapshotStore.js, loaded by nothing; design section 11).
//
//   - with the district's pilotReport switch off (as shipped) nothing is written, executed or not;
//   - on: a dry run writes nothing; a week is written once, naming no student (numbers only, the id map beside
//     it), and a second write of the same week is refused;
//   - read back, the week gives the same report as the snapshot it was made from;
//   - a student's id removed from the map: the week reads back with them as an anonymous number, and every
//     printed figure of the report is exactly as before.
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
    students[studentId] = { name: `Made Up ${i}`, firstAnswerWeek: '2026-12-07', activeWeeks: i < 20 ? WEEKS : [], grading: {} };
    memberships.push({ studentId, classId: 'class-x' });
  }
  return { classes: [{ classId: 'class-x', course: 'Algebra I', teachers: ['t@example.org'] }], memberships, students };
};
const assignments = [{ assignmentId: 'lesson-1', classIds: ['class-x'], dueWeek: WEEKS[0], dueAt: '2027-01-13T06:00:00.000Z' }];

async function clearDatabase() {
  const response = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.ok(response.ok);
}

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

    // A student forgotten (and gone from the roster, as after a deletion): every printed figure is as it was.
    const dry = await store.forgetStudent({ db, district: DISTRICT, pilotId: PILOT, studentId: 'made-up-03' });
    assert.deepEqual(dry, { forgotten: false, held: true });
    assert.deepEqual(await store.forgetStudent({ db, district: DISTRICT, pilotId: PILOT, studentId: 'made-up-03', execute: true }), { forgotten: true, held: true });
    const afterForget = await store.readWeekSnapshots({ db, district: DISTRICT, pilotId: PILOT, weeks: WEEKS });
    assert.ok(!JSON.stringify(afterForget).includes('made-up-03'));
    assert.ok(afterForget[WEEKS[0]].classes['class-x'].members.some((id) => id.startsWith(store.FORGOTTEN_PREFIX)));
    const withoutThem = { ...input, memberships: input.memberships.filter((m) => m.studentId !== 'made-up-03') };
    delete withoutThem.students['made-up-03'];
    const later = buildPilotReport({ pilot: { weeks: WEEKS }, ...withoutThem, assignments, weekSnapshots: afterForget });
    const pastWeeks = (version) => JSON.stringify([version.enrolledByWeek.slice(0, 2), version.activeShareByWeek.slice(0, 2)]);
    assert.equal(pastWeeks(later.class['class-1']), pastWeeks(fromSnapshots.class['class-1']), 'weeks 1 and 2 are as they were');

    // The pilot's record: only its own fields.
    await assert.rejects(store.writePilotRecord({ db, district: DISTRICT, pilotId: PILOT, record: { firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-x'], studentNames: [] }, execute: true }), /no field studentNames/);
    const record = await store.writePilotRecord({ db, district: DISTRICT, pilotId: PILOT, record: { firstWeek: WEEKS[0], lastWeek: WEEKS[2], classIds: ['class-x'], target: 0.8 }, execute: true });
    assert.equal(record.written, true);
  } finally {
    restore();
  }
});
