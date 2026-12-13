// THE PILOT REPORT'S CALLABLES AGAINST THE REAL DATABASE SOFTWARE (functions/pilotReportFunctions.js;
// docs/plans/2026-12-11-pilot-results-report-design.md, sections 13 and 16).
//
//   - with the district's pilotReport switch off (as shipped), each one refuses and nothing is written;
//   - createPilot and storePilotWeeks are the root administrator's alone; storePilotWeeks writes only under
//     districts/{district}/pilots;
//   - the district is the token's: a pilot of another district cannot be named;
//   - getPilotReport: a teacher gets only the classes the class records say they teach, whatever the request
//     names; the root administrator gets the class-by-class and whole-pilot versions; a student gets nothing.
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
import { currentDistrictFeatures } from '../../../functions/shared/districtFeatures.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { completedPilotWeeks, pilotWeeks, weekRange } from '../../../functions/shared/pilotReport.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-pilot-report';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:pilot-report:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { getApps, initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(getApps()[0] || initializeApp({ projectId: PROJECT }));
const fns = functionsRequire('./pilotReportFunctions.js');
const { ROOT_ADMIN_EMAIL } = functionsRequire('./lib/auth.js');

const DISTRICT = resolveDistrictProfile().id;
const PILOT = 'fall-pilot';
const RECORD = Object.freeze({ firstWeek: '2026-11-02', lastWeek: '2026-11-16', classIds: ['class-a', 'class-b'] });
const WEEKS = pilotWeeks(RECORD);
const inWeek = (week) => weekRange(week).startMs + 2 * 24 * 3600 * 1000 + 15 * 3600 * 1000;

const caller = (email, role = 'teacher') => ({ uid: `uid-${email}`, token: { role, email, email_verified: true } });
// The root administrator's sign-in carries the administrator's claims (as tests/integration/studentDeletion's).
const ROOT = { uid: 'uid-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } };
const TEACHER_A = caller('teacher.a@example.org');
const TEACHER_B = caller('teacher.b@example.org');
const TEACHER_NONE = caller('teacher.none@example.org');
const STUDENT = { uid: 'uid-student', token: { role: 'student', studentId: 'a-00' } };
const call = (name, auth, data) => fns[name].run({ auth, data });
const pilotOn = () => standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), pilotReport: true });
const refusedWith = (code) => (error) => error?.code === code;

async function clearDatabase() {
  const response = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.ok(response.ok);
}

/** Every document in the database: { path: data }. */
async function everything() {
  const found = {};
  const walk = async (collections) => {
    for (const collection of collections) {
      // eslint-disable-next-line no-await-in-loop
      for (const ref of await collection.listDocuments()) {
        // eslint-disable-next-line no-await-in-loop
        const snapshot = await ref.get();
        if (snapshot.exists) found[ref.path] = JSON.stringify(snapshot.data());
        // eslint-disable-next-line no-await-in-loop
        await walk(await ref.listCollections());
      }
    }
  };
  await walk(await db.listCollections());
  return found;
}

/** Two made-up classes of 12, each with its teacher of record, every student active every week; another district's pilot. */
async function seed() {
  const batch = db.batch();
  for (const [classId, teacher] of [['class-a', TEACHER_A], ['class-b', TEACHER_B]]) {
    batch.set(db.doc(`classes/${classId}`), { classId, name: `Made-up ${classId}`, course: 'Algebra I', teacherOfRecord: teacher.token.email, status: 'active' });
    for (let i = 0; i < 12; i += 1) {
      const studentId = `${classId.slice(-1)}-${String(i).padStart(2, '0')}`;
      batch.set(db.doc(`grades/${studentId}`), { studentId, classId, firstName: 'Made', lastName: `Up ${studentId}` });
      WEEKS.forEach((week, w) => batch.set(db.doc(`grades/${studentId}/evidenceEvents/e${w}`), { studentId, occurredAt: inWeek(week) }));
    }
  }
  batch.set(db.doc(`districts/district-other/pilots/${PILOT}-other`), { ...RECORD, district: 'district-other', pilotId: `${PILOT}-other` });
  await batch.commit();
}

test('switch off (as shipped): each callable refuses as the district\'s switch, and nothing is written', async () => {
  await clearDatabase();
  await seed();
  const before = await everything();
  for (const [name, data] of [['createPilot', { pilotId: PILOT, record: RECORD }], ['storePilotWeeks', { pilotId: PILOT }], ['getPilotReport', { pilotId: PILOT }]]) {
    for (const auth of [ROOT, TEACHER_A]) {
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(call(name, auth, data), (error) => error.code === 'failed-precondition' && error.details?.districtFeatureOff === 'pilotReport', `${name} as ${auth.token.email}`);
    }
  }
  assert.deepEqual(await everything(), before);
});

test('createPilot and storePilotWeeks are the root administrator\'s; the weeks are written only under the district\'s pilots, once', async () => {
  await clearDatabase();
  await seed();
  const restore = pilotOn();
  try {
    for (const auth of [TEACHER_A, STUDENT]) {
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(call('createPilot', auth, { pilotId: PILOT, record: RECORD }), refusedWith('permission-denied'), auth.token.role);
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(call('storePilotWeeks', auth, { pilotId: PILOT }), refusedWith('permission-denied'), auth.token.role);
    }
    await assert.rejects(call('createPilot', undefined, { pilotId: PILOT, record: RECORD }), refusedWith('unauthenticated'));
    // A record naming its own district, or a bad week, is refused.
    await assert.rejects(call('createPilot', ROOT, { pilotId: PILOT, record: { ...RECORD, district: 'district-other' } }), refusedWith('invalid-argument'));
    await assert.rejects(call('createPilot', ROOT, { pilotId: PILOT, record: { ...RECORD, firstWeek: '2026-11-03' } }), refusedWith('invalid-argument'));

    const dry = await call('createPilot', ROOT, { pilotId: PILOT, record: RECORD, dryRun: true });
    assert.equal(dry.written, false);
    assert.equal((await db.doc(`districts/${DISTRICT}/pilots/${PILOT}`).get()).exists, false, 'a dry run writes nothing');
    const created = await call('createPilot', ROOT, { pilotId: PILOT, record: RECORD });
    assert.equal(created.written, true);
    assert.equal(created.path, `districts/${DISTRICT}/pilots/${PILOT}`, 'the token\'s district');
    assert.equal(created.document.district, DISTRICT);
    await assert.rejects(call('createPilot', ROOT, { pilotId: PILOT, record: RECORD }), refusedWith('already-exists'));

    // Another district's pilot cannot be named: the district is the token's.
    await assert.rejects(call('storePilotWeeks', ROOT, { pilotId: `${PILOT}-other` }), refusedWith('not-found'));

    const before = await everything();
    const stored = await call('storePilotWeeks', ROOT, { pilotId: PILOT });
    assert.deepEqual(stored.stored, WEEKS, 'every ended week, oldest first');
    assert.deepEqual(stored.notStored, []);
    const after = await everything();
    const changed = Object.keys(after).filter((place) => after[place] !== before[place]);
    assert.ok(changed.length > 0);
    assert.deepEqual(changed.filter((place) => !place.startsWith(`districts/${DISTRICT}/pilots/${PILOT}/`)), [], 'written only under the pilot');
    assert.deepEqual(Object.keys(before).filter((place) => !Object.hasOwn(after, place)), [], 'nothing deleted');
    // Again: every week is already stored, and nothing changes.
    const again = await call('storePilotWeeks', ROOT, { pilotId: PILOT });
    assert.deepEqual([again.stored, again.alreadyStored], [[], WEEKS]);
    assert.deepEqual(await everything(), after);
  } finally {
    restore();
  }
});

test('getPilotReport: a teacher gets only the classes the class records say they teach, whatever the request names; the root administrator gets the class and pilot versions', async () => {
  await clearDatabase();
  await seed();
  const restore = pilotOn();
  try {
    await call('createPilot', ROOT, { pilotId: PILOT, record: RECORD });
    await call('storePilotWeeks', ROOT, { pilotId: PILOT });

    const own = (await call('getPilotReport', TEACHER_A, { pilotId: PILOT })).report;
    assert.deepEqual(Object.keys(own).sort(), ['firstWeek', 'lastWeek', 'notes', 'teacher']);
    assert.deepEqual(Object.keys(own.teacher), ['class-a']);
    assert.equal(own.teacher['class-a'].students.length, 12);
    // Naming the other class, or giving class ids or a role, changes nothing.
    for (const data of [{ teacherClassIds: ['class-b'] }, { teacherClassIds: ['class-a', 'class-b'], ownClassIds: ['class-b'] }, { role: 'districtAdministrator', audience: { role: 'districtAdministrator' } }]) {
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual((await call('getPilotReport', TEACHER_A, { pilotId: PILOT, ...data })).report, own, JSON.stringify(data));
    }
    // A teacher of no class of the pilot gets the refusal a pilot that does not exist gets, word for word: they
    // learn neither that the pilot exists nor its weeks (the lead's decision). So does an unverified email, which
    // is no teacher of record.
    const noSuchPilot = await call('getPilotReport', TEACHER_A, { pilotId: 'no-such-pilot' }).catch((error) => error);
    assert.equal(noSuchPilot.code, 'not-found');
    const unverified = { uid: 'uid-unverified', token: { role: 'teacher', email: TEACHER_A.token.email, email_verified: false } };
    for (const [label, auth] of [['a teacher of no pilot class', TEACHER_NONE], ['an unverified email', unverified]]) {
      for (const pilotId of [PILOT, 'no-such-pilot']) {
        // eslint-disable-next-line no-await-in-loop
        const refused = await call('getPilotReport', auth, { pilotId }).catch((error) => error);
        assert.deepEqual([refused.code, refused.message], [noSuchPilot.code, noSuchPilot.message.replace('no-such-pilot', pilotId)], `${label}, ${pilotId}`);
      }
    }

    const admin = (await call('getPilotReport', ROOT, { pilotId: PILOT })).report;
    assert.deepEqual(Object.keys(admin).sort(), ['class', 'firstWeek', 'lastWeek', 'notes', 'pilot', 'teacher']);
    assert.deepEqual(admin.teacher, {}, 'no names unless the administrator names the classes');
    assert.deepEqual(Object.keys(admin.class).sort(), ['class-1', 'class-2']);
    assert.ok(!JSON.stringify(admin).includes('Made'), 'no name');
    const named = (await call('getPilotReport', ROOT, { pilotId: PILOT, teacherClassIds: ['class-b'] })).report;
    assert.deepEqual(Object.keys(named.teacher), ['class-b']);

    await assert.rejects(call('getPilotReport', STUDENT, { pilotId: PILOT }), refusedWith('permission-denied'));
    await assert.rejects(call('getPilotReport', undefined, { pilotId: PILOT }), refusedWith('unauthenticated'));
    await assert.rejects(call('getPilotReport', ROOT, { pilotId: `${PILOT}-other` }), refusedWith('not-found'), 'another district\'s pilot');
    await assert.rejects(call('getPilotReport', TEACHER_A, { pilotId: `${PILOT}-other` }), refusedWith('not-found'));
  } finally {
    restore();
  }
});

/** A fresh database with the pilot written (and its ended weeks stored, unless `store` is false), the switch on. */
async function withPilot(run, { store = true } = {}) {
  await clearDatabase();
  await seed();
  const restore = pilotOn();
  try {
    await call('createPilot', ROOT, { pilotId: PILOT, record: RECORD });
    if (store) await call('storePilotWeeks', ROOT, { pilotId: PILOT });
    await run();
  } finally {
    restore();
  }
}

test('a teacher of record is matched whatever the case and spaces of the class record\'s email (audit G5)', async () => {
  await withPilot(async () => {
    const own = (await call('getPilotReport', TEACHER_A, { pilotId: PILOT })).report;
    await db.doc('classes/class-a').update({ teacherOfRecord: `  ${TEACHER_A.token.email.toUpperCase()}  ` });
    assert.deepEqual((await call('getPilotReport', TEACHER_A, { pilotId: PILOT })).report, own);
    assert.deepEqual(Object.keys(own.teacher), ['class-a']);
  });
});

test('an administrator\'s claims on a token that is not the root administrator\'s give a teacher\'s report, and no createPilot or storePilotWeeks (audit G8)', async () => {
  await withPilot(async () => {
    const own = (await call('getPilotReport', TEACHER_A, { pilotId: PILOT })).report;
    const claims = [{ admin: true }, { admin: true, rootAdmin: true }];
    for (const extra of claims) {
      const auth = { ...TEACHER_A, token: { ...TEACHER_A.token, ...extra } };
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual((await call('getPilotReport', auth, { pilotId: PILOT })).report, own, JSON.stringify(extra));
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(call('createPilot', auth, { pilotId: `${PILOT}-two`, record: RECORD }), refusedWith('permission-denied'), JSON.stringify(extra));
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(call('storePilotWeeks', auth, { pilotId: PILOT }), refusedWith('permission-denied'), JSON.stringify(extra));
    }
  });
});

test('a district named in the request is ignored: the district is the token\'s (audit G9)', async () => {
  await withPilot(async () => {
    const other = { pilotId: `${PILOT}-other`, district: 'district-other', districtId: 'district-other' };
    await assert.rejects(call('getPilotReport', ROOT, other), refusedWith('not-found'));
    await assert.rejects(call('storePilotWeeks', ROOT, other), refusedWith('not-found'));
    // The teacher path too (ownClassIdsOf). This district gets a pilot of the same id with class-b only, while
    // district-other's lists class-a, TEACHER_A's class: their classes are looked up in this district's pilot,
    // so TEACHER_A teaches none of it and gets "no such pilot", word for word.
    await call('createPilot', ROOT, { pilotId: `${PILOT}-other`, record: { ...RECORD, classIds: ['class-b'] } });
    await assert.rejects(call('getPilotReport', TEACHER_A, other), (error) => {
      assert.deepEqual([error.code, error.message], ['not-found', `This district has no pilot ${PILOT}-other.`]);
      return true;
    });
    const created = await call('createPilot', ROOT, { pilotId: `${PILOT}-two`, record: RECORD, district: 'district-other', districtId: 'district-other' });
    assert.equal(created.path, `districts/${DISTRICT}/pilots/${PILOT}-two`);
    assert.equal((await db.doc(`districts/district-other/pilots/${PILOT}-two`).get()).exists, false);
  }, { store: false });
});

test('storePilotWeeks with dryRun says what it would store and writes nothing (audit G10)', async () => {
  await withPilot(async () => {
    const before = await everything();
    const dry = await call('storePilotWeeks', ROOT, { pilotId: PILOT, dryRun: true });
    assert.equal(dry.written, false);
    assert.deepEqual(dry.stored, WEEKS, 'the weeks it would store');
    assert.deepEqual(await everything(), before, 'nothing written');
    const real = await call('storePilotWeeks', ROOT, { pilotId: PILOT });
    assert.deepEqual([real.written, real.stored], [true, WEEKS], 'a real run after it stores every week');
  }, { store: false });
});

test('storePilotWeeks stops at a week it could not store: no later week is stored before it (audit G11)', async () => {
  const store = functionsRequire('./lib/pilotSnapshotStore.js');
  const original = store.writeWeekSnapshot;
  await withPilot(async () => {
    // The second week is refused once, as the store refuses one.
    let refused = false;
    store.writeWeekSnapshot = async (args) => {
      if (args.week === WEEKS[1] && !refused) {
        refused = true;
        throw new store.PilotStoreRefusal('failed-precondition', 'A made-up refusal.');
      }
      return original(args);
    };
    try {
      const first = await call('storePilotWeeks', ROOT, { pilotId: PILOT });
      assert.deepEqual(first.stored, [WEEKS[0]]);
      assert.deepEqual(first.notStored, [{ week: WEEKS[1], code: 'failed-precondition', reason: 'A made-up refusal.' }]);
      for (const week of WEEKS.slice(1)) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal((await db.doc(`districts/${DISTRICT}/pilots/${PILOT}/weeks/${week}`).get()).exists, false, `${week} not stored`);
      }
      // Run again: the rest are stored, in order.
      const second = await call('storePilotWeeks', ROOT, { pilotId: PILOT });
      assert.deepEqual([second.alreadyStored, second.stored], [[WEEKS[0]], WEEKS.slice(1)]);
    } finally {
      store.writeWeekSnapshot = original;
    }
  }, { store: false });
});

test('storePilotWeeks stores only the weeks that have ended: not this week, not next (audit G13)', async () => {
  await withPilot(async () => {
    // A pilot running now: from three weeks before this week's Monday to next week's Monday.
    const DAY = 24 * 3600 * 1000;
    const today = new Date();
    const monday = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - ((today.getUTCDay() + 6) % 7) * DAY;
    const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
    const record = { firstWeek: iso(monday - 21 * DAY), lastWeek: iso(monday + 7 * DAY), classIds: ['class-a', 'class-b'] };
    await call('createPilot', ROOT, { pilotId: 'running-pilot', record });
    const ended = completedPilotWeeks(pilotWeeks(record), Date.now(), {});
    assert.ok(ended.length >= 2 && !ended.includes(iso(monday)) && !ended.includes(iso(monday + 7 * DAY)), `ended: ${ended.join(', ')}`);
    const stored = await call('storePilotWeeks', ROOT, { pilotId: 'running-pilot' });
    assert.deepEqual(stored.stored, ended);
    // A week not ended is not even tried (the gatherer would refuse it too, and stop the run there).
    assert.deepEqual(stored.notStored, []);
    for (const week of [iso(monday), iso(monday + 7 * DAY)]) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await db.doc(`districts/${DISTRICT}/pilots/running-pilot/weeks/${week}`).get()).exists, false, `${week} has not ended`);
    }
  }, { store: false });
});

test('createPilot refuses classIds that are not a list of class ids, or more than 200 classes (the lead\'s nit)', async () => {
  await withPilot(async () => {
    const ids = (n) => Array.from({ length: n }, (_, i) => `class-${String(i).padStart(3, '0')}`);
    for (const classIds of ['class-a', { a: 'class-a' }, [1], ['class-a', null], ['class-a', ''], ['   '], ids(201)]) {
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(call('createPilot', ROOT, { pilotId: `${PILOT}-two`, record: { ...RECORD, classIds }, dryRun: true }), refusedWith('invalid-argument'), JSON.stringify(classIds).slice(0, 60));
    }
    // Two hundred is allowed: no real pilot comes near it.
    const dry = await call('createPilot', ROOT, { pilotId: `${PILOT}-two`, record: { ...RECORD, classIds: ids(200) }, dryRun: true });
    assert.equal(dry.document.classIds.length, 200);
  }, { store: false });
});
