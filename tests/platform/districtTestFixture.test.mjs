// THE MADE-UP DISTRICT (scripts/lib/districtTestFixture.mjs) and, with it,
// export then purge of one district beside another, on the fake database.
// The same sequence runs against the real database software in
// tests/integration/districtExportPurge (npm run test:district-export-purge:emulator).
//
//   - the fixture is wide enough to mean something, belongs wholly to its
//     district, and is the same every time;
//   - the seeder can never write to a real database;
//   - two districts side by side: one is exported and purged, and the other's
//     records and the platform's are byte for byte what they were.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { districtRecordProblems } from '../../functions/shared/districtRecord.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { collectionPathOf, exportDistrictData } from '../../scripts/lib/districtExport.mjs';
import { verifyDistrictExport } from '../../scripts/lib/districtExportVerify.mjs';
import { keptByPurge, purgeDistrictData, purgePathProblem } from '../../scripts/lib/districtPurge.mjs';
import { FIXTURE_ADMINISTRATOR_UID, isEmulatorOnlyProject, platformFixture, seedEmulator, testDistrictFixture, testDistrictRecord } from '../../scripts/lib/districtTestFixture.mjs';
import { assignmentKeysFor, classRecord, closeShapes, publishedAssignment, shapeOf, teacherRecord, typedQuestion } from '../integration/breakRehearsal/realShapes.mjs';
import { TENANCY_COLLECTIONS } from './tenancy/tenancyInventory.mjs';
import { FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'district-fixture-test-'));
test.after(() => fs.rmSync(temporary, { recursive: true, force: true }));

test('the made-up district is wide, wholly its own, and the same every time', () => {
  const north = testDistrictFixture({ district: 'north-test' });
  const paths = Object.keys(north);
  // Many of a district's collections, subcollections among them, and none of the platform's.
  const collections = new Set(paths.map(collectionPathOf));
  assert.ok(collections.size >= 25, `${collections.size} collection paths`);
  assert.ok([...collections].filter((name) => name.includes('/')).length >= 8);
  const kept = keptByPurge('north-test').map((entry) => entry.path);
  paths.filter((place) => !kept.includes(place)).forEach((place) => assert.equal(purgePathProblem(place, 'north-test'), null, place));
  paths.forEach((place) => assert.notEqual(TENANCY_COLLECTIONS[place.split('/')[0]], 'platform', place));
  // Every top-level record says whose it is; with `stamped: false` none does.
  const topLevel = paths.filter((place) => place.split('/').length === 2 && !place.startsWith('districts/'));
  topLevel.forEach((place) => assert.equal(north[place][DISTRICT_FIELD], 'north-test', place));
  const bare = testDistrictFixture({ district: 'north-test', stamped: false });
  Object.entries(bare).forEach(([place, data]) => assert.equal(Object.hasOwn(data, DISTRICT_FIELD), false, place));
  assert.deepEqual(Object.keys(bare), paths);
  // A record under a parent that does not exist.
  assert.ok(paths.includes('studentAccountMerges/north-test-merge-gone/parts/p-1') && !paths.includes('studentAccountMerges/north-test-merge-gone'));
  // The same every time; two districts share no record; more students, more records.
  assert.deepEqual(testDistrictFixture({ district: 'north-test' }), north);
  const south = testDistrictFixture({ district: 'south-test' });
  assert.deepEqual(Object.keys(south).filter((place) => Object.hasOwn(north, place)), []);
  assert.ok(Object.keys(testDistrictFixture({ district: 'north-test', students: 5 })).length > paths.length);
  // Its record is a real district record.
  const { record, settings } = testDistrictRecord('north-test', { status: 'ended', endedAt: '2026-09-01T00:00:00.000Z' });
  assert.deepEqual(districtRecordProblems({ record, settings }), []);
  assert.deepEqual([north['districts/north-test'].status, record.status, record.endedAt], ['active', 'ended', '2026-09-01T00:00:00.000Z']);
  // The platform's records are the platform's.
  Object.keys(platformFixture()).forEach((place) => assert.match(purgePathProblem(place, 'north-test'), /platform collection|not one of the district's settings/, place));
  assert.throws(() => testDistrictFixture({ district: 'Not A Slug' }), /lowercase/);
  assert.throws(() => testDistrictFixture({ district: 'north-test', students: 0 }), /1 to 8 students/);
});

test('the seeder writes only to the local emulator, and only to a demo- project', async () => {
  const written = [];
  const db = { doc: (place) => place, batch: () => ({ set: (place) => written.push(place), commit: async () => {} }) };
  const emulator = { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8187' };
  await assert.rejects(seedEmulator(db, { 'grades/x': {} }, { project: 'demo-test', environment: {} }), /only against the local emulator/);
  await assert.rejects(seedEmulator(db, { 'grades/x': {} }, { project: 'mathmaster-aleks', environment: emulator }), /only on a "demo-" project/);
  await assert.rejects(seedEmulator(db, { 'grades/x': {} }, { environment: emulator }), /only on a "demo-" project/);
  assert.deepEqual(written, [], 'nothing was written by a refused seed');
  assert.equal(await seedEmulator(db, { 'grades/x': {}, 'grades/y': {} }, { project: 'demo-test', environment: emulator }), 2);
  assert.deepEqual(written, ['grades/x', 'grades/y']);
  assert.deepEqual(['demo-x', 'demo', 'mathmaster-aleks', 'my-demo-project', '', null].map(isEmulatorOnlyProject), [true, false, false, false, false, false]);
});

test('two made-up districts side by side: one is exported and purged; the other and the platform are exactly what they were', async () => {
  const north = testDistrictFixture({ district: 'north-test', record: { status: 'ended', endedAt: '2026-09-01T00:00:00.000Z' } });
  const south = testDistrictFixture({ district: 'south-test', students: 2 });
  const platform = platformFixture();
  const db = new FakeDistrictDatabase({ ...north, ...south, ...platform });
  const before = db.dump();
  const exportDir = path.join(temporary, 'export');
  const { manifest } = await exportDistrictData({ db, district: 'north-test', project: 'demo-fixture', outDir: exportDir, execute: true });
  assert.deepEqual([manifest.complete, manifest.totals.documents, verifyDistrictExport(exportDir).ok], [true, Object.keys(north).length, true]);
  assert.deepEqual(db.dump(), before);

  const { outcome, certificate } = await purgeDistrictData({
    db, district: 'north-test', project: 'demo-fixture', exportDir, outDir: path.join(temporary, 'certificate'), execute: true, confirmDeletes: true,
    operator: 'Pat Operator', now: () => new Date('2026-12-10T00:00:00.000Z'),
  });
  assert.deepEqual([outcome, certificate.deleted.documents], ['purged', Object.keys(north).length - 2]);
  const after = db.dump();
  const kept = keptByPurge('north-test').map((entry) => entry.path);
  assert.deepEqual(Object.keys(after).sort(), [...Object.keys(south), ...Object.keys(platform), ...kept].sort());
  [...Object.keys(south), ...Object.keys(platform), ...kept].forEach((place) => assert.deepEqual(after[place], before[place], place));
});

// THE FIXTURE IN ITS WRITERS' SHAPES (the lead's #62, option a). The fixture lives in scripts/lib and may not import
// from tests/, so it keeps its own copies; here they are held to the rehearsals' shared builders
// (tests/integration/breakRehearsal/realShapes.mjs). `typeProbe…` fields are the fixture's own value-type probes for
// the export, not the app's, and are left out of every comparison; so is the district stamp.
const appFields = (record) => Object.fromEntries(Object.entries(record).filter(([key]) => key !== DISTRICT_FIELD && !key.startsWith('typeProbe')));
const FIXTURE_DISTRICT = 'shape-test';
const FIXTURE_TEACHER = `teacher@${FIXTURE_DISTRICT}.example.org`;
const FIXTURE_CLASS = `${FIXTURE_DISTRICT}-class-1`;
const FIXTURE_WHEN = new Date('2026-09-15T14:30:00.000Z');
const fixtureRecord = (documentPath) => appFields(testDistrictFixture({ district: FIXTURE_DISTRICT, students: 1 })[documentPath]);

test('the fixture\'s class and staff record are saveClass\'s and setTeacherAccess\'s, value for value (realShapes classRecord, teacherRecord)', () => {
  const at = FIXTURE_WHEN;
  assert.deepEqual(
    fixtureRecord(`classes/${FIXTURE_CLASS}`),
    classRecord({ name: 'Algebra 1, period 1', course: 'algebra1', courseLevel: 'standard', period: '1', teacherOfRecord: FIXTURE_TEACHER }, { at, by: FIXTURE_ADMINISTRATOR_UID }),
  );
  assert.deepEqual(fixtureRecord(`teacherDirectory/${FIXTURE_TEACHER}`), teacherRecord(FIXTURE_TEACHER, { at, by: FIXTURE_ADMINISTRATOR_UID }));
});

// What the publish takes from the day it runs, and so the one thing a fixed copy cannot equal: the due dates (from
// today), the warm-up's and exit ticket's instruction date (today), and the time it was created.
const PUBLISH_DAY_PATHS = ['dueAt', 'dueDate', 'lateDueAt', 'warmup.instructionDate', 'dol.instructionDate', 'createdAt'];
/** A copy of `record` with each of `paths` (dotted) replaced by its kind alone: the field must be there, of that kind. */
const withKindsAt = (record, paths) => {
  const copy = structuredClone(record);
  for (const dotted of paths) {
    const keys = dotted.split('.');
    const holder = keys.slice(0, -1).reduce((at, key) => at?.[key], copy);
    assert.ok(holder && Object.hasOwn(holder, keys.at(-1)), `the record has ${dotted}`);
    const value = holder[keys.at(-1)];
    holder[keys.at(-1)] = `<${value instanceof Date ? 'date' : typeof value}>`;
  }
  return copy;
};

test('the fixture\'s assignment and its key record are the teacher\'s publish and the key shadow\'s record, value for value at every depth (realShapes publishedAssignment, assignmentKeysFor)', async (t) => {
  t.after(closeShapes);
  const published = await publishedAssignment({
    title: 'Slope from two points',
    classes: [{ classId: FIXTURE_CLASS, period: '1', name: 'Algebra 1, period 1', course: 'algebra1', courseLevel: 'standard', status: 'active', teacherOfRecord: FIXTURE_TEACHER }],
    questions: [typedQuestion('Find the slope.', '2/3')],
    teacherEmail: FIXTURE_TEACHER,
  });
  const assignment = fixtureRecord(`assignments/${FIXTURE_DISTRICT}-assignment-1`);
  const keys = fixtureRecord(`assignmentKeys/${FIXTURE_DISTRICT}-assignment-1`);
  assert.deepEqual(shapeOf(assignment), shapeOf(published), 'assignments/{id}: the publish\'s fields, no more and no fewer');
  // Every field at every depth, and every value: the section and its policy, the question (its id, alignment and
  // weight), the classes it is assigned to, the Classroom package's words. Only the publish's own day is left out,
  // and those fields must still be there, of the same kind.
  assert.deepEqual(withKindsAt(assignment, PUBLISH_DAY_PATHS), withKindsAt(published, PUBLISH_DAY_PATHS), 'assignments/{id}: the publish, value for value');
  // The key record: the shadow's, built from that publish. Its content hash is of the whole assignment, the
  // publish's day included, so the fixture's is made-up text; everything else is equal, the key's value included.
  const shadowed = await assignmentKeysFor(published, FIXTURE_WHEN);
  assert.deepEqual(shapeOf(keys), shapeOf(shadowed), 'assignmentKeys/{id}: the key shadow\'s fields');
  assert.deepEqual(withKindsAt(keys, ['sourceContentHash']), withKindsAt(shadowed, ['sourceContentHash']), 'assignmentKeys/{id}: the key shadow\'s record, value for value');
  // The question the key names is the one the publish compiled, and the class is the fixture's own.
  assert.deepEqual(Object.keys(keys.keysByQuestionId), [published.sections[0].questions[0].questionId]);
  assert.deepEqual(assignment.assignedClassIds, [FIXTURE_CLASS]);
});
