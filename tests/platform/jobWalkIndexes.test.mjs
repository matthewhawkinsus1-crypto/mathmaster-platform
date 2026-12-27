// THE INDEXES THE SCOPED JOB WALKS NEED (release R6, scopeJobWalks).
//
// docs/plans/2026-12-11-jobs-walk-their-own-district.md, decision 7: "the indexes are built". With scopeJobWalks
// on, seven scheduled walks pair `district == <the pass's district>` with a range on a date. Firestore serves an
// equality with a range on another field only from a composite index, district first and the range field last.
// The emulator does not check indexes, and the readiness report does not look: a missing one shows only in a real
// project, as that job's query failing (FAILED_PRECONDITION) on every run.
//
// Audit four, on R6: with presence's index taken out of firestore.indexes.json, every platform test that reads
// the file stayed green. This file holds that each of the seven is declared, and that each walk in the functions
// is still the shape its row says (so a walk that changes its fields fails here and its row is read again).
//
// It does not hold that an index is DEPLOYED or has finished BUILDING: that is the operator's check before the
// release (slice-patches/README.md, R6's steps).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const { indexes } = JSON.parse(read('firestore.indexes.json'));

/** The seven: [collection, the equalities after the district, the range field, the file that walks it, the collection as that file names it]. */
const WALKS = [
  ['studentResponseCheckpoints', ['status'], 'candidateFinalizeAt', 'functions/gradingFunctions.js', 'CHECKPOINT_COLLECTION'],
  ['classroomPushQueue', [], 'notBefore', 'functions/lib/classroomPushQueue.js', 'CLASSROOM_PUSH_QUEUE'],
  ['examSessions', [], 'autoFinalizeAt', 'functions/testCycleFunctions.js', '"examSessions"'],
  ['liveChallengePrivate', [], 'serverSweepDueAt', 'functions/liveChallengeFunctions.js', 'LIVE_CHALLENGE_PRIVATE'],
  ['presence', [], 'updatedAt', 'functions/platformFunctions.js', '"presence"'],
  ['liveSpotlightFrames', [], 'expiresAt', 'functions/lib/liveSpotlight.js', 'SPOTLIGHT_FRAME_COLLECTION'],
  ['askTeacherQuestions', [], 'updatedAt', 'functions/mathPathFunctions.js', 'lifecycle.ASK_TEACHER_COLLECTION'],
];

const declared = (collectionGroup) => indexes
  .filter((index) => index.collectionGroup === collectionGroup && index.queryScope === 'COLLECTION')
  .map((index) => index.fields.map((field) => `${field.fieldPath}:${field.arrayConfig || field.order}`));

test('there are seven scoped walks that pair the district with a date, each a different collection', () => {
  assert.equal(WALKS.length, 7);
  assert.equal(new Set(WALKS.map(([collection]) => collection)).size, 7);
});

for (const [collection, equalities, range] of WALKS) {
  test(`${collection}: firestore.indexes.json declares district, ${[...equalities, range].join(', ')}, in that order`, () => {
    const needed = ['district', ...equalities, range].map((field) => `${field}:ASCENDING`);
    assert.ok(declared(collection).some((fields) => fields.length === needed.length && fields.every((part, i) => part === needed[i])),
      `${collection}: no composite index [${needed.join(', ')}] (collection scope); declared for it: ${JSON.stringify(declared(collection))}. `
      + 'Without it the scoped walk fails on every run in a real project; the emulator does not say so.');
  });
}

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const [collection, equalities, range, file, named] of WALKS) {
  test(`${collection}: the walk in ${file} is still the district, ${[...equalities, range].join(', ')}`, () => {
    const source = read(file);
    const scopedStart = new RegExp(`db\\.collection\\(${escaped(named)}\\)\\.where\\("district", "==", walkDistrict\\)`);
    const found = scopedStart.exec(source);
    assert.ok(found, `${file} walks ${collection} with the district first when scoped`);
    // The query built from that start, up to its .get(): its equalities and its one range, and no other field asked.
    const built = source.slice(found.index, source.indexOf('.get()', found.index));
    const asked = [...built.matchAll(/\.where\("([^"]+)", "([^"]+)"/g)].map(([, field, op]) => [field, op]).filter(([field]) => field !== 'district');
    assert.deepEqual(asked.filter(([, op]) => op === '==').map(([field]) => field), equalities, `${collection}: the equalities beside the district`);
    const ranges = asked.filter(([, op]) => op !== '==');
    assert.equal(ranges.length, 1, `${collection}: one range: ${JSON.stringify(ranges)}`);
    assert.equal(ranges[0][0], range);
    assert.ok(['<', '<='].includes(ranges[0][1]), `${collection}: a range the index serves ascending`);
    for (const [, field] of built.matchAll(/\.orderBy\("([^"]+)"/g)) assert.equal(field, range, `${collection}: ordered by its range field only`);
  });
}

test('the collection each file names is the one its row says', () => {
  const constant = (file, name, value) => assert.match(read(file), new RegExp(`${escaped(name)} = ["']${escaped(value)}["']`), `${file}: ${name}`);
  constant('functions/functionsCommon.js', 'CHECKPOINT_COLLECTION', 'studentResponseCheckpoints');
  constant('functions/lib/classroomPushQueue.js', 'CLASSROOM_PUSH_QUEUE', 'classroomPushQueue');
  constant('functions/functionsCommon.js', 'LIVE_CHALLENGE_PRIVATE', 'liveChallengePrivate');
  constant('functions/lib/liveSpotlight.js', 'SPOTLIGHT_FRAME_COLLECTION', 'liveSpotlightFrames');
  constant('functions/shared/askTeacherLifecycle.mjs', 'ASK_TEACHER_COLLECTION', 'askTeacherQuestions');
});
