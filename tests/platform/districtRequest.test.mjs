// THE REQUEST WRAPPER (functions/lib/districtRequest.js; the server
// enforcement design, step 1, second half). These tests wrap made-up
// handlers; the real functions under it are proven unchanged by
// tests/platform/districtWrappedFunctions.test.mjs.
//
//   - each wrapper settles with the handler's own result, or rejects with the
//     handler's very error object;
//   - inside, whose request it is can be asked, across awaits and timers; after,
//     it is gone; two at once are kept apart; a nested call keeps the outer one;
//   - it never refuses anyone: a sign-in naming a district the platform does
//     not have runs the handler, flagged, with district null;
//   - a scheduled job runs once per district in turn, and a failure in one
//     does not skip the next; with one district, nothing is caught or logged;
//   - a job told no list runs for the current district alone (as shipped), or,
//     with knownDistrictsFromRecords on, for every district whose record is
//     active, sorted; a list that cannot be read, or is empty, fails the run,
//     logged, and no pass runs;
//   - only the named modules require it.
//
// The request's district from the account (requestDistrictFromAccount) is on
// as shipped since release R2. A case written for it off stands it in as off,
// so it means what it says; the as-shipped answer is checked beside it.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, districtTenancy, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { withSecondDistrict } from './helpers/knownDistricts.mjs';
import { classSaveSteps } from '../../src/platform/authoring/assignmentClassSaves.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
// The made-up districts the jobs below run for: a pass runs only for a district the server knows.
standInDistrictProfilesForTest(Object.fromEntries(['district-a', 'district-b'].map((id) => [id, { name: `District ${id}`, shortName: id, state: 'TX' }])));
const { currentDistrictRequest, standInActiveRecordIdsForTest, standInDistrictRecordProblemsForTest, standInDistrictRecordProfilesForTest, standInProgramDistrictIdsForTest, withCallerDistrict, withEachDistrict, withRecordDistrict } = require('../../functions/lib/districtRequest.js');
// No district's record says active, unless a test says so (asked for a record in no class).
standInActiveRecordIdsForTest(async () => []);
const logger = createRequire(path.join(repoRoot, 'functions/lib/districtRequest.js'))('firebase-functions/logger');
const CURRENT = resolveDistrictProfile().id;
/** Whose request it is, as currentDistrictRequest() gives it. */
const who = (district, name, unknownDistrict = false) => ({ district, name, unknownDistrict });
/** The logger.error calls made while `run` runs (the logger the wrapper itself requires). */
const loggedErrors = async (run) => {
  const calls = [];
  const original = logger.error;
  logger.error = (...args) => { calls.push(args); };
  try {
    await run();
  } finally {
    logger.error = original;
  }
  return calls;
};

const tick = () => new Promise((resolve) => { setImmediate(resolve); });
const later = (ms = 1) => new Promise((resolve) => { setTimeout(resolve, ms); });
const snapshot = (data) => ({ exists: data !== null, data: () => data });
/** What a handler sees of whose request it is: at once, after an await, and after a timer. */
const observing = (result = 'done') => async () => {
  const seen = [currentDistrictRequest()];
  await tick();
  seen.push(currentDistrictRequest());
  await later();
  seen.push(currentDistrictRequest());
  return { seen, result };
};

test('withCallerDistrict: the caller\'s district; none before sign-in; an unknown one NOT refused: flagged, and the handler runs', async () => {
  const signedIn = await withCallerDistrict('loadThing', observing())({ auth: { uid: 't-1', token: { [DISTRICT_FIELD]: CURRENT } }, data: {} });
  assert.deepEqual(signedIn.seen, Array(3).fill(who(CURRENT, 'loadThing')), 'across an await and a timer');
  // A sign-in with no district claim: the current district until a claim is required (release R5's undo, stood in).
  const restoreBeforeR5 = standInDistrictTenancyForTest({ claimRequired: false });
  try {
    assert.deepEqual((await withCallerDistrict('x', observing())({ auth: { uid: 't-1', token: {} } })).seen[0], who(CURRENT, 'x'));
  } finally {
    restoreBeforeR5();
  }
  // As shipped since release R5 a claim is required. While one district is known, a sign-in with none is that
  // district's. Once a second district is known it is NOT refused here either: the handler runs, with district null
  // and the flag, and the refusal comes when it asks for its district.
  assert.deepEqual((await withCallerDistrict('x', observing())({ auth: { uid: 't-1', token: {} } })).seen[0], who(CURRENT, 'x'));
  await withSecondDistrict(async () => {
    assert.deepEqual((await withCallerDistrict('x', observing())({ auth: { uid: 't-1', token: {} } })).seen[0], who(null, 'x', true));
  });
  // No sign-in at all: the district is null, and the handler still runs (its own checks decide).
  assert.deepEqual((await withCallerDistrict('beforeSignIn', observing())({ data: {} })).seen[0], who(null, 'beforeSignIn'));
  // A sign-in naming a district the platform does not have: NOT refused here.
  // The handler runs, with district null and the flag, and its own checks
  // decide as before it was wrapped (refusing here is a later step of its own).
  const unknown = await withCallerDistrict('x', observing('ran'))({ auth: { uid: 'u', token: { [DISTRICT_FIELD]: 'no-such-district' } } });
  assert.deepEqual(unknown, { seen: Array(3).fill(who(null, 'x', true)), result: 'ran' });
  // Its own refusal is the one the caller gets, the very error object.
  const own = new Error('the function\'s own check');
  await assert.rejects(withCallerDistrict('x', () => { throw own; })({ auth: { uid: 'u', token: { [DISTRICT_FIELD]: 'no-such-district' } } }), (error) => error === own);
  // A claim that is not text: the same.
  assert.deepEqual((await withCallerDistrict('x', observing())({ auth: { uid: 'u', token: { [DISTRICT_FIELD]: 7 } } })).seen[0], who(null, 'x', true));
  assert.equal(currentDistrictRequest(), null, 'gone after');
});

test('each wrapper gives back the handler\'s own result and its very error, thrown or rejected', async () => {
  const value = { answer: 42 };
  const failure = new Error('handler failed');
  const thrown = () => { throw failure; };
  const rejected = async () => { await tick(); throw failure; };
  const wrappers = [
    (handler) => withCallerDistrict('a', handler)({ auth: null }),
    (handler) => withRecordDistrict('b', handler)({ data: { before: snapshot(null), after: snapshot({}) } }),
  ];
  for (const wrap of wrappers) {
    assert.equal(await wrap(() => value), value, 'a plain value');
    assert.equal(await wrap(async () => value), value, 'a promised value');
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(wrap(thrown), (error) => error === failure);
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(wrap(rejected), (error) => error === failure);
  }
  // Every argument reaches the handler, `this` included (a streaming callable's second argument, for one).
  const response = { sendChunk: () => {} };
  const received = await withCallerDistrict('c', function handler(request, second) { return [request, second, this]; }).call('self', { auth: null }, response);
  assert.deepEqual(received, [{ auth: null }, response, 'self']);
  assert.equal(currentDistrictRequest(), null);
});

test('withRecordDistrict: the district of the record after, else before, else the current district; one snapshot or a change', async () => {
  // With the request's district from the account off (stood in: on as shipped since release R2), the record's own
  // value is taken whatever it is. The as-shipped answer is the next test.
  const restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: false });
  try {
    await recordDistrictWithTheSwitchOff();
  } finally {
    restore();
  }
});

const recordDistrictWithTheSwitchOff = async () => {
  const run = (data) => withRecordDistrict('onGrade', observing())({ data, params: {} }).then((result) => result.seen[0].district);
  assert.equal(await run({ before: snapshot({ [DISTRICT_FIELD]: 'old' }), after: snapshot({ [DISTRICT_FIELD]: 'north-district' }) }), 'north-district');
  assert.equal(await run({ before: snapshot({ [DISTRICT_FIELD]: 'north-district' }), after: snapshot(null) }), 'north-district', 'deleted: from before');
  assert.equal(await run({ before: snapshot({ name: 'x' }), after: snapshot({ name: 'y' }) }), CURRENT, 'unstamped: the current district');
  assert.equal(await run(snapshot({ [DISTRICT_FIELD]: 'north-district' })), 'north-district', 'a created document\'s single snapshot');
  assert.equal(await run(snapshot({ [DISTRICT_FIELD]: '' })), CURRENT, 'an empty district is none');
  assert.equal(await run(undefined), CURRENT);
  assert.equal((await withRecordDistrict('onGrade', observing())({ data: snapshot({}) })).seen[0].name, 'onGrade');
};

test('withRecordDistrict, as shipped (release R2): one district\'s records run as before; a record naming a district the server does not know is refused, logged', async () => {
  const run = (data) => withRecordDistrict('onGrade', observing())({ data, params: {} }).then((result) => result?.seen[0].district);
  assert.equal(await run({ before: snapshot({ [DISTRICT_FIELD]: CURRENT }), after: snapshot(null) }), CURRENT, 'deleted: from before');
  assert.equal(await run({ before: snapshot({ name: 'x' }), after: snapshot({ name: 'y' }) }), CURRENT, 'unstamped: the current district');
  assert.equal(await run(snapshot({ [DISTRICT_FIELD]: CURRENT })), CURRENT, 'a created document\'s single snapshot');
  assert.equal(await run(snapshot({ [DISTRICT_FIELD]: '' })), CURRENT, 'an empty district is none');
  assert.equal(await run(undefined), CURRENT);
  // What changes: before R2 this ran as "north-district" (the test above); now the trigger does not run.
  const logged = await loggedErrors(async () => assert.equal(await run({ before: snapshot({ [DISTRICT_FIELD]: 'old' }), after: snapshot({ [DISTRICT_FIELD]: 'north-district' }) }), undefined));
  assert.deepEqual(logged, [['onGrade: the record names "north-district", which is not a known active district; the trigger did not run.', { name: 'onGrade', district: 'north-district', path: null }]]);
});

test('withEachDistrict: once per district, in turn, each its own request; a failure in one does not skip the next, and the job fails at the end', async (t) => {
  const seen = [];
  const event = { scheduleTime: '2026-12-10T08:00:00Z' };
  const job = withEachDistrict('nightly', async () => ['district-a', 'district-b'], async (received) => {
    assert.equal(received, event);
    const at = currentDistrictRequest();
    await later();
    seen.push([at, currentDistrictRequest()]);
  });
  assert.equal(await job(event), undefined);
  // One after another, not side by side.
  const steps = [];
  await withEachDistrict('nightly', () => ['district-a', 'district-b'], async () => {
    const { district } = currentDistrictRequest();
    steps.push(`start ${district}`);
    await later(5);
    steps.push(`end ${district}`);
  })(event);
  assert.deepEqual(steps, ['start district-a', 'end district-a', 'start district-b', 'end district-b']);
  assert.deepEqual(seen, [
    [who('district-a', 'nightly'), who('district-a', 'nightly')],
    [who('district-b', 'nightly'), who('district-b', 'nightly')],
  ]);
  // The first district fails: the second still runs; the job fails afterwards, naming the first.
  const ran = [];
  const failure = new Error('district-a broke');
  const failing = withEachDistrict('nightly', () => ['district-a', 'district-b'], async () => {
    const { district } = currentDistrictRequest();
    ran.push(district);
    if (district === 'district-a') throw failure;
  });
  const logged = await loggedErrors(() => assert.rejects(failing(event), (error) => {
    assert.match(error.message, /nightly failed for 1 of 2 district\(s\): district-a\./);
    assert.deepEqual(error.failures, [{ district: 'district-a', error: failure }]);
    return true;
  }));
  assert.deepEqual(ran, ['district-a', 'district-b']);
  assert.deepEqual(logged.map(([, details]) => details.district), ['district-a'], 'the failed district is logged');
  // Not told which districts: the one current district. As shipped since release R7 the list is read from the
  // records, so the records here name the one current district as active (what R7's release requires first:
  // the readiness report's line for the current district's record); no switch is stood in.
  const restoreReader = standInDistrictRecordProfilesForTest(async () => ({ [CURRENT]: {} }));
  const restoreProblems = standInDistrictRecordProblemsForTest(async () => []);
  t.after(() => { restoreProblems(); restoreReader(); });
  const defaulted = [];
  await withEachDistrict('nightly', undefined, async () => { defaulted.push(currentDistrictRequest().district); })(event);
  assert.deepEqual(defaulted, [CURRENT]);
  // ONE district (today's only case): nothing caught, nothing logged. The
  // handler's own result, and its very error object, thrown or rejected.
  const value = { swept: 3 };
  assert.equal(await withEachDistrict('nightly', undefined, async () => value)(event), value);
  assert.equal(await withEachDistrict('nightly', () => ['district-a'], () => value)(event), value);
  for (const handler of [() => { throw failure; }, async () => { await tick(); throw failure; }]) {
    // eslint-disable-next-line no-await-in-loop
    const quiet = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', undefined, handler)(event), (error) => error === failure));
    assert.deepEqual(quiet, [], 'no extra log line');
  }
  // A list that is not district ids: refused before any run.
  await assert.rejects(withEachDistrict('nightly', () => ['ok', ''], async () => { throw new Error('ran'); })(event), /not a list of district ids/);
  assert.equal(currentDistrictRequest(), null);
});

test('withEachDistrict: an empty list of districts is a logged error and a failed run, and no pass runs (the jobs design, decision 5)', async () => {
  const event = { scheduleTime: '2026-12-11T00:00:00Z' };
  let ran = 0;
  for (const list of [() => [], async () => []]) {
    // eslint-disable-next-line no-await-in-loop
    const logged = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', list, async () => { ran += 1; })(event), (error) => error.message === 'nightly: no district to run for.'));
    assert.deepEqual(logged, [['nightly: no district to run for; nothing was done.', { name: 'nightly' }]]);
  }
  assert.equal(ran, 0);
  assert.equal(currentDistrictRequest(), null);
  // One district in the list: nothing changes (the handler's own value, no log line).
  const value = { swept: 1 };
  const quiet = await loggedErrors(async () => assert.equal(await withEachDistrict('nightly', () => ['district-a'], async () => value)(event), value));
  assert.deepEqual(quiet, []);
});

test('withEachDistrict told no list: with knownDistrictsFromRecords off (R7\'s undo), the current district; as shipped (release R7, no stand-in), every active record\'s district, sorted, and the one current district alone when it is the one active record', async () => {
  const event = { scheduleTime: '2026-12-11T00:00:00Z' };
  const ranFor = async () => {
    const ran = [];
    await withEachDistrict('nightly', undefined, async () => { ran.push(currentDistrictRequest().district); })(event);
    return ran;
  };
  // The records name B, A and the current district as active (the reader answers only active, valid records).
  let reads = 0;
  let problemReads = 0;
  const restoreReader = standInDistrictRecordProfilesForTest(async () => { reads += 1; return { 'district-b': {}, [CURRENT]: {}, 'district-a': {} }; });
  const restoreProblems = standInDistrictRecordProblemsForTest(async () => { problemReads += 1; return []; });
  try {
    const restoreOff = standInDistrictTenancyForTest({ knownDistrictsFromRecords: false });
    try {
      assert.deepEqual(await ranFor(), [CURRENT], 'switch off: the current district alone, whatever the records say');
      assert.equal(reads, 0, 'switch off: the records are not read');
      assert.equal(problemReads, 0, 'switch off: the records\' problems are not read');
    } finally {
      restoreOff();
    }
    // As shipped (release R7): no switch stood in.
    assert.equal(districtTenancy(), DISTRICT_TENANCY);
    let ran;
    const logged = await loggedErrors(async () => { ran = await ranFor(); });
    assert.deepEqual(ran, ['district-a', 'district-b', CURRENT].sort(), 'as shipped: each active record\'s district, in order');
    assert.ok(reads >= 1, 'as shipped: the records were read');
    assert.ok(problemReads >= 1, 'as shipped: the records\' problems were read');
    assert.deepEqual(logged, [], 'no problem, nothing logged');
  } finally {
    restoreProblems();
    restoreReader();
  }
  // As shipped, ONE district (today's case): its record active and valid, no other. The same one pass as with the switch off.
  const restoreOne = standInDistrictRecordProfilesForTest(async () => ({ [CURRENT]: {} }));
  const restoreNone = standInDistrictRecordProblemsForTest(async () => []);
  try {
    let ran;
    const logged = await loggedErrors(async () => { ran = await ranFor(); });
    assert.deepEqual(ran, [CURRENT]);
    assert.deepEqual(logged, []);
  } finally {
    restoreNone();
    restoreOne();
  }
});

test('withEachDistrict told no list, switch on: records that cannot be read, or no active record, fail the run, logged, and no pass runs', async () => {
  const event = { scheduleTime: '2026-12-11T00:00:00Z' };
  const restore = standInDistrictTenancyForTest({ knownDistrictsFromRecords: true });
  const restoreProblems = standInDistrictRecordProblemsForTest(async () => []);
  let ran = 0;
  try {
    const unreadable = new Error('the records could not be read');
    let restoreReader = standInDistrictRecordProfilesForTest(async () => { throw unreadable; });
    try {
      const logged = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', undefined, async () => { ran += 1; })(event), (error) => error === unreadable));
      assert.deepEqual(logged, [['nightly: the list of districts could not be read; nothing was done.', { name: 'nightly', message: 'the records could not be read' }]]);
    } finally {
      restoreReader();
    }
    // No active record at all: the program's own district has none, so the run fails before any pass.
    restoreReader = standInDistrictRecordProfilesForTest(async () => ({}));
    try {
      const missing = `No active, valid district record for ${CURRENT}, of the program's own list; no district's pass was run.`;
      const logged = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', undefined, async () => { ran += 1; })(event), (error) => error.message === missing));
      assert.deepEqual(logged, [['nightly: the list of districts could not be read; nothing was done.', { name: 'nightly', message: missing }]]);
    } finally {
      restoreReader();
    }
  } finally {
    restoreProblems();
    restore();
  }
  assert.equal(ran, 0, 'no pass ran');
  // A list a job hands in that cannot be read is logged the same way.
  const logged = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', () => { throw new Error('no list'); }, async () => { ran += 1; })(event), /no list/));
  assert.equal(logged.length, 1);
  assert.equal(ran, 0);
});

test('withEachDistrict told no list, switch on: the program\'s own district missing from the active records (B active) fails the run, logged with the records\' problems; no pass runs, not even B\'s', async () => {
  const event = { scheduleTime: '2026-12-11T00:00:00Z' };
  const restore = standInDistrictTenancyForTest({ knownDistrictsFromRecords: true });
  // The current district's record is marked active but malformed, so the reader leaves it out; B is active.
  const problems = [{ id: CURRENT, code: 'malformed', reason: 'The district record is not valid.', problems: ['status is missing'] }];
  const restoreReader = standInDistrictRecordProfilesForTest(async () => ({ 'district-b': {} }));
  let restoreProblems = standInDistrictRecordProblemsForTest(async () => problems);
  let ran = 0;
  try {
    const missing = `No active, valid district record for ${CURRENT}, of the program's own list; no district's pass was run.`;
    const logged = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', undefined, async () => { ran += 1; })(event), (error) => error.message === missing));
    assert.deepEqual(logged, [
      ["District records marked active are left out of the scheduled jobs' districts.", { problems: [{ id: CURRENT, code: 'malformed', reason: 'The district record is not valid.' }] }],
      ['nightly: the list of districts could not be read; nothing was done.', { name: 'nightly', message: missing }],
    ]);
    assert.equal(ran, 0, 'no pass ran, not even B\'s');
    // The same with the record simply absent (no problem to report): the run still fails, logged once.
    restoreProblems();
    restoreProblems = standInDistrictRecordProblemsForTest(async () => []);
    const absent = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', undefined, async () => { ran += 1; })(event), (error) => error.message === missing));
    assert.deepEqual(absent, [['nightly: the list of districts could not be read; nothing was done.', { name: 'nightly', message: missing }]]);
    assert.equal(ran, 0);
  } finally {
    restoreProblems();
    restoreReader();
    restore();
  }
});

test('withEachDistrict told no list, switch on: with two districts in the program\'s own list, the one that is not current missing its active record fails the run; the current one present is not enough', async () => {
  const event = { scheduleTime: '2026-12-11T00:00:00Z' };
  const restore = standInDistrictTenancyForTest({ knownDistrictsFromRecords: true });
  const restoreProgram = standInProgramDistrictIdsForTest(async () => [CURRENT, 'district-p']);
  // The current district and B are active; district-p, also of the program's list, has no active record.
  const restoreReader = standInDistrictRecordProfilesForTest(async () => ({ [CURRENT]: {}, 'district-b': {} }));
  const restoreProblems = standInDistrictRecordProblemsForTest(async () => []);
  let ran = 0;
  try {
    const missing = "No active, valid district record for district-p, of the program's own list; no district's pass was run.";
    const logged = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', undefined, async () => { ran += 1; })(event), (error) => error.message === missing));
    assert.deepEqual(logged, [['nightly: the list of districts could not be read; nothing was done.', { name: 'nightly', message: missing }]]);
    assert.equal(ran, 0, 'no pass ran, not even the current district\'s');
  } finally {
    restoreProblems();
    restoreReader();
    restoreProgram();
    restore();
  }
});

test('withEachDistrict told no list, switch on: a record marked active but left out is logged, and the others still run', async () => {
  const event = { scheduleTime: '2026-12-11T00:00:00Z' };
  const restore = standInDistrictTenancyForTest({ knownDistrictsFromRecords: true });
  const restoreReader = standInDistrictRecordProfilesForTest(async () => ({ [CURRENT]: {} }));
  const restoreProblems = standInDistrictRecordProblemsForTest(async () => [{ id: 'district-b', code: 'malformed', reason: 'The district record is not valid.', problems: ['x'] }]);
  try {
    const ran = [];
    const logged = await loggedErrors(() => withEachDistrict('nightly', undefined, async () => { ran.push(currentDistrictRequest().district); })(event));
    assert.deepEqual(ran, [CURRENT]);
    assert.deepEqual(logged, [["District records marked active are left out of the scheduled jobs' districts.", { problems: [{ id: 'district-b', code: 'malformed', reason: 'The district record is not valid.' }] }]]);
  } finally {
    restoreProblems();
    restoreReader();
    restore();
  }
});

test('withEachDistrict: a district listed twice runs once, in the order first listed', async () => {
  const ran = [];
  await withEachDistrict('nightly', () => ['district-b', 'district-a', 'district-b', 'district-a'], async () => { ran.push(currentDistrictRequest().district); })({});
  assert.deepEqual(ran, ['district-b', 'district-a']);
  // One district named twice is one district: its own value, no log line.
  const value = { swept: 2 };
  const quiet = await loggedErrors(async () => assert.equal(await withEachDistrict('nightly', () => ['district-a', 'district-a'], async () => value)({}), value));
  assert.deepEqual(quiet, []);
});

test('withEachDistrict: a district the server does not know gets no pass; the others run, and the job fails naming it', async () => {
  const ran = [];
  const logged = await loggedErrors(() => assert.rejects(
    withEachDistrict('nightly', () => ['nowhere-district', 'district-a'], async () => { ran.push(currentDistrictRequest().district); })({}),
    (error) => {
      assert.match(error.message, /nightly failed for 1 of 2 district\(s\): nowhere-district\./);
      assert.match(error.failures[0].error.message, /^nightly: nowhere-district is not a known district; its pass was not run/);
      return true;
    },
  ));
  assert.deepEqual(ran, ['district-a']);
  assert.deepEqual(logged.map(([, details]) => details.district), ['nowhere-district']);
  // Alone in the list: refused, logged, and the handler never runs.
  let alone = 0;
  const loggedAlone = await loggedErrors(() => assert.rejects(withEachDistrict('nightly', () => ['nowhere-district'], async () => { alone += 1; })({}), /^Error: nightly: nowhere-district is not a known district/));
  assert.equal(alone, 0);
  assert.equal(loggedAlone.length, 1);
  assert.equal(currentDistrictRequest(), null);
});

test('two requests at once are kept apart; a nested call keeps the outer request', async () => {
  const handler = async () => {
    const seen = [];
    for (let step = 0; step < 4; step += 1) {
      // eslint-disable-next-line no-await-in-loop
      await (step % 2 ? tick() : later());
      seen.push(currentDistrictRequest().district);
    }
    const inner = await withCallerDistrict('inner', async () => currentDistrictRequest())({ auth: { uid: 'x', token: { [DISTRICT_FIELD]: CURRENT } } });
    return { seen, inner };
  };
  const [one, two] = await Promise.all([
    withRecordDistrict('one', handler)({ data: snapshot({ [DISTRICT_FIELD]: 'district-a' }) }),
    withRecordDistrict('two', handler)({ data: snapshot({ [DISTRICT_FIELD]: 'district-b' }) }),
  ]);
  assert.deepEqual(one.seen, Array(4).fill('district-a'));
  assert.deepEqual(two.seen, Array(4).fill('district-b'));
  assert.deepEqual([one.inner, two.inner], [who('district-a', 'one'), who('district-b', 'two')], 'the nested call kept the outer request');
});

/** The modules whose functions run under the wrapper (tests/platform/districtRequestCoverage.test.mjs names the functions). */
const WRAPPING_MODULES = ['functions/accountsFunctions.js', 'functions/authoringFunctions.js', 'functions/classroomFunctions.js', 'functions/classroomSectionEntry.js', 'functions/disciplineFunctions.js', 'functions/entry.js', 'functions/gradingFunctions.js', 'functions/lessonImportFunctions.js', 'functions/liveChallengeFunctions.js', 'functions/mathPathFunctions.js', 'functions/parentNoticeFunctions.js', 'functions/platformEntry.js', 'functions/platformFunctions.js', 'functions/rewardsFunctions.js', 'functions/teachingSettingsFunctions.js', 'functions/testCycleFunctions.js',
  // Wraps nothing: it hands the PIN sign-in its district decision, which the wrapper keeps
  // (piece 3 of docs/plans/2026-12-11-callers-district-design.md).
  'functions/lib/districtSignIn.js',
  // Wraps nothing: it reads the request's district for a scheduled job's scoped walk
  // (docs/plans/2026-12-11-jobs-walk-their-own-district.md).
  'functions/lib/jobWalkScope.js',
  // Wraps nothing: it asks the wrapper's rule for a student in no class, to stamp their question.
  'functions/lib/creationStamp.js',
  // Wraps nothing: it asks the wrapper's kept staff records whose teacher a class with no district has.
  'functions/lib/oneKnownDistrict.js'];

test('APPLIED ONLY WHERE NAMED: the modules that require the wrapper are the named ones, and it installs no guard', () => {
  const found = [];
  const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(c?js|mjs)$/.test(entry.name) && full !== path.join(repoRoot, 'functions/lib/districtRequest.js')) {
        // Code only: a comment may name it.
        if (/districtRequest|withCallerDistrict|withRecordDistrict|withEachDistrict/.test(executableSource(fs.readFileSync(full, 'utf8')))) found.push(path.relative(repoRoot, full));
      }
    }
  };
  walk(path.join(repoRoot, 'functions'));
  assert.deepEqual(found.sort(), [...WRAPPING_MODULES].sort(), 'wrapping more is the lead\'s order, one module per commit');
  // And it does not install the guard.
  assert.doesNotMatch(executableSource(fs.readFileSync(path.join(repoRoot, 'functions/lib/districtRequest.js'), 'utf8')), /installDistrictGuard/);
});

test('withRecordDistrict, with the request\'s district from the account on: a record naming no known active district is refused, logged, and its trigger does not run', async () => {
  const { standInDistrictTenancyForTest } = await import('../../functions/shared/districtTenancy.mjs');
  let ran = 0;
  const trigger = withRecordDistrict('onGrade', async () => { ran += 1; return currentDistrictRequest().district; });
  // A presence record: decided by its own value (a grade or an assignment is decided by its anchor, below).
  const event = (district) => ({ data: { before: snapshot(null), after: { ...snapshot({ [DISTRICT_FIELD]: district }), ref: { path: 'presence/s1' } } } });
  // Off (stood in: on as shipped since release R2): every value runs, as before.
  const restoreOff = standInDistrictTenancyForTest({ requestDistrictFromAccount: false });
  try {
    assert.equal(await trigger(event('nowhere-district')), 'nowhere-district');
  } finally {
    restoreOff();
  }
  assert.equal(ran, 1);
  const restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: true });
  try {
    for (const district of ['nowhere-district', CURRENT.toUpperCase(), ` ${CURRENT}`]) {
      // eslint-disable-next-line no-await-in-loop
      const logged = await loggedErrors(async () => assert.equal(await trigger(event(district)), undefined));
      assert.deepEqual(logged, [[`onGrade: the record names "${district}", which is not a known active district; the trigger did not run.`, { name: 'onGrade', district, path: 'presence/s1' }]]);
    }
    assert.equal(ran, 1, 'none of them ran');
    // A known district, and none at all, still run.
    assert.equal(await trigger(event('district-a')), 'district-a');
    assert.equal(await trigger({ data: { before: snapshot(null), after: snapshot({}) } }), CURRENT);
    assert.equal(ran, 3);
  } finally {
    restore();
  }
  // As shipped (release R2, no stand-in): the same. An unknown value is refused; the current district runs.
  const logged = await loggedErrors(async () => assert.equal(await trigger(event('nowhere-district')), undefined));
  assert.equal(logged.length, 1);
  assert.equal(await trigger(event(CURRENT)), CURRENT);
  assert.equal(ran, 4);
});

test('withRecordDistrict, switch on: a grade or an assignment is decided by what the browser cannot write (its class; an assignment\'s classes and the teachers it names), kept a minute; a mismatch or a missing anchor is refused', async () => {
  const { standInDistrictTenancyForTest } = await import('../../functions/shared/districtTenancy.mjs');
  const { standInRecordAnchorReaderForTest } = require('../../functions/lib/districtRequest.js');
  const anchors = { 'classes/c1': { [DISTRICT_FIELD]: 'district-a' }, 'classes/c-none': { name: 'no district yet' }, 'teacherDirectory/t@example.test': { [DISTRICT_FIELD]: 'district-a' } };
  const asked = [];
  const restoreReader = standInRecordAnchorReaderForTest(async (where) => { asked.push(where); return anchors[where] ?? null; });
  // knownDistrictsFromRecords off, by name (release R7 ships it on): this case's last part is the lead's ruling for
  // that switch off; the next two cases hold it on.
  const restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: true, knownDistrictsFromRecords: false });
  const trigger = withRecordDistrict('onRecord', async () => currentDistrictRequest().district);
  const event = (document, data) => ({ document, data: { before: snapshot(null), after: snapshot(data) } });
  try {
    // A grade: its class decides. Its own value must agree; none takes the class's.
    assert.equal(await trigger(event('grades/s1', { classId: 'c1', [DISTRICT_FIELD]: 'district-a' })), 'district-a');
    assert.equal(await trigger(event('grades/s1', { classId: 'c1' })), 'district-a', 'no district of its own: its class\'s');
    let logged = await loggedErrors(async () => assert.equal(await trigger(event('grades/s1', { classId: 'c1', [DISTRICT_FIELD]: 'district-b' })), undefined));
    assert.deepEqual(logged, [['onRecord: the record names "district-b", but what the browser cannot write (classes/c1) says "district-a"; the trigger did not run.', { name: 'onRecord', district: 'district-b', anchor: 'classes/c1', anchorDistrict: 'district-a', path: 'grades/s1' }]]);
    // No class is no anchor, whoever its teacher of record: never that teacher's staff record (the
    // single-class guard: a grade's classes are asked of rosterMembership, as a list). Two districts are known.
    const restoreTwo = standInProgramDistrictIdsForTest(async () => ['district-a', 'district-b']);
    try {
      // Missing anchors refuse: no class record, a class with no district, no class and no teacher.
      for (const [data, anchor] of [[{ classId: 'c-gone' }, 'classes/c-gone'], [{ classId: 'c-none' }, 'classes/c-none'], [{}, null]]) {
        // eslint-disable-next-line no-await-in-loop
        logged = await loggedErrors(async () => assert.equal(await trigger(event('grades/s2', data)), undefined));
        assert.deepEqual(logged.map(([message, details]) => [message, details.anchor]), [[`onRecord: nothing the browser cannot write gives this record's district (${anchor ?? 'no class'}); the trigger did not run.`, anchor]]);
      }
      logged = await loggedErrors(async () => assert.equal(await trigger(event('grades/s3', { assignedTeacherEmail: 'T@example.test' })), undefined));
    } finally { restoreTwo(); }
    assert.deepEqual(logged.map(([message, details]) => [message, details.anchor]), [["onRecord: nothing the browser cannot write gives this record's district (no class); the trigger did not run.", null]]);
    // While one district is known, a grade in no class is that district's (the integrator's ruling of 2026-12-27),
    // unless it names another; refused as soon as a second district's record says active.
    const restoreOne = standInProgramDistrictIdsForTest(async () => ['district-a']);
    try {
      assert.equal(await trigger(event('grades/s3', { assignedTeacherEmail: 'T@example.test' })), 'district-a', 'its teacher in the same district');
      assert.equal(await trigger(event('grades/s3', {})), 'district-a');
      assert.equal((await loggedErrors(async () => assert.equal(await trigger(event('grades/s3', { [DISTRICT_FIELD]: 'district-b' })), undefined))).length, 1);
      const restoreSecond = standInActiveRecordIdsForTest(async () => ['district-a', 'district-b']);
      try {
        for (const place of ['grades/s3', 'assignments/a0']) {
          // eslint-disable-next-line no-await-in-loop
          assert.equal((await loggedErrors(async () => assert.equal(await trigger(event(place, {})), undefined, place))).length, 1);
        }
      } finally { restoreSecond(); }
    } finally { restoreOne(); }
    // An assignment in no class (the lead's ruling of 2026-12-21): with knownDistrictsFromRecords off and one
    // district in the program's own list, it is that district; a teacher it names must not give another.
    const restorePrograms = standInProgramDistrictIdsForTest(async () => ['district-a']);
    try {
      assert.equal(await trigger(event('assignments/a0', {})), 'district-a', 'no class, no teacher: the one known district');
      assert.equal(await trigger(event('assignments/a0', { ownerEmail: 't@example.test' })), 'district-a', 'no class, a teacher of that district');
      logged = await loggedErrors(async () => assert.equal(await trigger(event('assignments/a0', { [DISTRICT_FIELD]: 'district-b' })), undefined));
      assert.deepEqual(logged.map(([message]) => message), ['onRecord: the record names "district-b", but what the browser cannot write (no class) says "district-a"; the trigger did not run.']);
    } finally {
      restorePrograms();
    }
    // An assignment: its classes, and its owner's staff record when it names one.
    assert.equal(await trigger(event('assignments/a1', { assignedClassIds: ['c1'], ownerEmail: 't@example.test' })), 'district-a');
    logged = await loggedErrors(async () => assert.equal(await trigger(event('assignments/a1', { assignedClassIds: ['c1'], teacherEmail: 't@example.test', [DISTRICT_FIELD]: 'district-b' })), undefined));
    assert.equal(logged.length, 1);
    // Kept a minute: each anchor was read once.
    assert.deepEqual(asked.sort(), ['classes/c-gone', 'classes/c-none', 'classes/c1', 'teacherDirectory/t@example.test']);
    // Any other record is decided as before (its own value, known and active).
    assert.equal(await trigger(event('presence/s1', { [DISTRICT_FIELD]: 'district-b' })), 'district-b');
  } finally {
    restore();
    restoreReader();
  }
  // Off (stood in: on as shipped since release R2): no anchor is read, and every record runs as before.
  asked.length = 0;
  const restoreOff = standInRecordAnchorReaderForTest(async (where) => { asked.push(where); return null; });
  const restoreSwitchOff = standInDistrictTenancyForTest({ requestDistrictFromAccount: false });
  try {
    assert.equal(await withRecordDistrict('onRecord', async () => currentDistrictRequest().district)(event('grades/s1', { classId: 'c1', [DISTRICT_FIELD]: 'district-b' })), 'district-b');
    assert.deepEqual(asked, []);
  } finally {
    restoreSwitchOff();
    restoreOff();
  }
  // As shipped (release R2, no stand-in): the class decides, as with the switch stood in as on above.
  asked.length = 0;
  const restoreShipped = standInRecordAnchorReaderForTest(async (where) => { asked.push(where); return anchors[where] ?? null; });
  try {
    const shipped = withRecordDistrict('onRecord', async () => currentDistrictRequest().district);
    const logged = await loggedErrors(async () => assert.equal(await shipped(event('grades/s1', { classId: 'c1', [DISTRICT_FIELD]: 'district-b' })), undefined));
    assert.equal(logged.length, 1, 'a grade naming another district than its class\'s is refused');
    assert.equal(await shipped(event('grades/s1', { classId: 'c1' })), 'district-a');
    assert.deepEqual(asked, ['classes/c1']);
  } finally {
    restoreShipped();
  }
});

/*
 * K2 (the bot review of #791, reproduced by the audit): a PUBLISHED assignment is written by the browser's
 * publish (src/app/teacher/workspaceAssignmentActions.js), whose payload names its classes and no owner. Until
 * K2 the server's anchor was the owner's staff record alone, so with requestDistrictFromAccount on every
 * published assignment's triggers were refused, stamped or not. These are built from that payload's shape.
 */
const PUBLISH_SOURCE = 'src/app/teacher/workspaceAssignmentActions.js';
/** An assignment as the browser's publish writes it (the keys of assignmentPayloadBase and of each destination's payload). */
const publishedAssignment = (classIds, extra = {}) => ({
  schemaVersion: 5, title: 'Solving Linear Equations', courseId: null, dueAt: null, lateDueAt: null, dueDate: null,
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {}, overridesByClassPeriod: {} }, practice: { defaultState: 'open', overridesByClassId: {}, overridesByClassPeriod: {} } },
  guidedNotesBySection: { classwork: 'automatic', practice: 'off' }, releaseAt: null, prerequisiteAssignmentId: null, completionRule: null,
  warmup: { enabled: false }, dol: { enabled: false }, folder: null, publicationSettings: { strategy: 'hybrid', includeWarmupInClassroom: false, homeworkDueAt: null },
  instructionalPurpose: 'lesson', gradingPurpose: null, preflight: { required: true }, createdAt: new Date(0),
  assignedClassPeriods: classIds.map((_, index) => String(index + 1)), assignedClassIds: classIds, sections: [],
  courseProfile: { course: 'algebra1', courseLevel: 'standard' }, rigorVariant: 'standard', rigorVariantGroupId: null, assignmentKey: 'k-1',
  honorsContractVersion: null, honorsContractScope: null,
  ...extra,
});

test('K2: the browser\'s publish names its classes and no owner (what the assignment fixture below rests on)', () => {
  const source = executableSource(fs.readFileSync(path.join(repoRoot, PUBLISH_SOURCE), 'utf8'));
  const base = source.slice(source.indexOf('const assignmentPayloadBase = {'), source.indexOf('createdAt: new Date(),', source.indexOf('const assignmentPayloadBase = {')));
  const payload = source.slice(source.indexOf('const payload = {', source.indexOf('planAssignmentVariantWrite')), source.indexOf('};', source.indexOf('const payload = {', source.indexOf('planAssignmentVariantWrite'))));
  assert.ok(base.length > 0 && payload.length > 0, 'both payloads are found');
  // The classes it names are the destination's: all of them in the one write, unless there are more than one
  // write carries, when it names the first of them and the rest follow (assignmentClassSaves.js).
  assert.match(payload, /assignedClassIds: classSteps\[0\]/);
  // `firstRoom` is the version's share of the one commit when a publish writes several versions
  // (assignmentClassSaves.js publishFirstRooms); one version has the whole of what a write carries.
  assert.match(source, /const classSteps = classSaveSteps\(\{ storedClassIds: \[\], nextClassIds: destination\.classIds \|\| \[\], firstRoom \}\);/);
  const named = ['c-1', 'c-2', 'c-3', 'c-4', 'c-5', 'c-6'];
  assert.equal(classSaveSteps({ storedClassIds: [], nextClassIds: named })[0], named, 'within the limit, the very list');
  for (const part of [base, payload]) assert.doesNotMatch(part, /\b(ownerEmail|teacherEmail|archivedBy|unpublishedBy)\b/, 'a published assignment names no teacher');
});

test('K2, switch on: a published assignment is decided by its classes (and every teacher it names), stamped from them when it has none; classes in two districts, or a teacher of another district, refuse; a teacher giving no district does not', async () => {
  const { standInRecordAnchorReaderForTest, standInAccountEmailReaderForTest, standInStampFromAnchorForTest } = require('../../functions/lib/districtRequest.js');
  const anchors = {
    'classes/c-a1': { [DISTRICT_FIELD]: 'district-a' },
    'classes/c-a2': { [DISTRICT_FIELD]: 'district-a' },
    'classes/c-b1': { [DISTRICT_FIELD]: 'district-b' },
    'teacherDirectory/t-a@example.test': { [DISTRICT_FIELD]: 'district-a' },
    'teacherDirectory/t-b@example.test': { [DISTRICT_FIELD]: 'district-b' },
  };
  const asked = [];
  const stamped = [];
  const restoreReader = standInRecordAnchorReaderForTest(async (where) => { asked.push(where); return anchors[where] ?? null; });
  const restoreEmails = standInAccountEmailReaderForTest(async (uid) => ({ 'u-a': 'T-A@example.test', 'u-b': 't-b@example.test' })[uid] ?? null);
  const restoreStamp = standInStampFromAnchorForTest(async (where, district) => { stamped.push([where, district]); return true; });
  const restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: true, stampNewWrites: true });
  const event = (data) => ({ document: 'assignments/p1', data: { before: snapshot(null), after: snapshot(data) } });
  const STAMPING = 'absorbSharedStudentControls';
  const OTHERS = ['queueReleasedAssessmentGrades', 'expediteCheckpointsOnSectionClose', 'countReleasedResults', 'shadowAssignmentKeys'];
  const runs = (name) => withRecordDistrict(name, async () => currentDistrictRequest().district);
  try {
    for (const name of [STAMPING, ...OTHERS]) {
      // Stamped and agreeing: runs as its district; nothing is stamped.
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await runs(name)(event(publishedAssignment(['c-a1', 'c-a2'], { [DISTRICT_FIELD]: 'district-a' }))), 'district-a', `${name}: stamped and agreeing`);
      // Unstamped: runs as its classes' district.
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await runs(name)(event(publishedAssignment(['c-a1']))), 'district-a', `${name}: unstamped, its classes' district`);
    }
    // Only the trigger that stamps an assignment stamped it, once, with its classes' district.
    assert.deepEqual(stamped, [['assignments/p1', 'district-a']]);
    // A teacher it names must agree (an email, or a uid through its account's email): one who does runs.
    assert.equal(await runs(STAMPING)(event(publishedAssignment(['c-a1'], { archivedBy: 'u-a', lifecycleHistory: [{ by: 'T-A@example.test' }] }))), 'district-a');
    // A teacher who gives no district is no evidence against the classes' (the lead's ruling of 2026-12-21): a uid
    // with no account, or an email with no staff record, in a class with a district, runs as the class's.
    for (const name of [STAMPING, ...OTHERS]) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await runs(name)(event(publishedAssignment(['c-a1'], { archivedBy: 'u-gone' }))), 'district-a', `${name}: a uid with no account`);
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await runs(name)(event(publishedAssignment(['c-a1'], { unpublishedBy: 't-unlisted@example.test' }))), 'district-a', `${name}: an email with no staff record`);
    }
    // Refused, logged, the handler not run, nothing stamped: classes in two districts; a named teacher of
    // another district (email or uid), beside a teacher who gives none too. (No class: the next test.)
    stamped.length = 0;
    const refused = [
      [publishedAssignment(['c-a1', 'c-b1']), 'classes/c-a1, classes/c-b1'],
      [publishedAssignment(['c-a1'], { unpublishedBy: 't-b@example.test' }), 'classes/c-a1, teacherDirectory/t-b@example.test'],
      [publishedAssignment(['c-a1'], { recoveryContent: { history: [{ by: 'u-b' }] } }), 'classes/c-a1, account:u-b'],
      [publishedAssignment(['c-a1'], { archivedBy: 'u-gone', unpublishedBy: 't-b@example.test' }), 'classes/c-a1, account:u-gone, teacherDirectory/t-b@example.test'],
    ];
    for (const [data, anchor] of refused) {
      for (const name of [STAMPING, ...OTHERS]) {
        // eslint-disable-next-line no-await-in-loop
        const logged = await loggedErrors(async () => assert.equal(await runs(name)(event(data)), undefined, `${name}: ${anchor}`));
        assert.deepEqual(logged.map(([message, details]) => [message, details.anchor]), [[`${name}: nothing the browser cannot write gives this record's district (${anchor ?? 'no class'}); the trigger did not run.`, anchor]]);
      }
    }
    assert.deepEqual(stamped, [], 'nothing refused was stamped');
    // An anchor naming no known active district (a console edit, a script): refused, logged, nothing stamped,
    // whether the record carries that value too or nothing.
    anchors['classes/c-unknown'] = { [DISTRICT_FIELD]: 'nowhere-district' };
    anchors['classes/c-capitals'] = { [DISTRICT_FIELD]: 'DISTRICT-A' };
    for (const [classId, district, data] of [['c-unknown', 'nowhere-district', {}], ['c-unknown', 'nowhere-district', { [DISTRICT_FIELD]: 'nowhere-district' }], ['c-capitals', 'DISTRICT-A', {}]]) {
      for (const name of [STAMPING, ...OTHERS]) {
        // eslint-disable-next-line no-await-in-loop
        const unknown = await loggedErrors(async () => assert.equal(await runs(name)(event(publishedAssignment([classId], data))), undefined, `${name}: ${district}`));
        const expected = data[DISTRICT_FIELD] !== undefined
          ? `${name}: the record names "${district}", which is not a known active district; the trigger did not run.`
          : `${name}: what the browser cannot write (classes/${classId}) names "${district}", which is not a known active district; the trigger did not run.`;
        assert.deepEqual(unknown.map(([message]) => message), [expected]);
      }
    }
    assert.deepEqual(stamped, [], 'nothing naming an unknown district was stamped');
    // A stamp other than its classes' is refused too.
    const logged = await loggedErrors(async () => assert.equal(await runs(STAMPING)(event(publishedAssignment(['c-a1'], { [DISTRICT_FIELD]: 'district-b' }))), undefined));
    assert.equal(logged.length, 1);
  } finally {
    restore();
    restoreStamp();
    restoreEmails();
    restoreReader();
  }
  // Off (stood in: on as shipped since release R2): nothing is read, nothing stamped, and it runs as its own value
  // or the current district.
  asked.length = 0;
  const restoreOff = standInRecordAnchorReaderForTest(async (where) => { asked.push(where); return null; });
  const restoreEmailsOff = standInAccountEmailReaderForTest(async (uid) => { asked.push(`account:${uid}`); return null; });
  const restoreSwitchOff = standInDistrictTenancyForTest({ requestDistrictFromAccount: false });
  try {
    assert.equal(await withRecordDistrict(STAMPING, async () => currentDistrictRequest().district)(event(publishedAssignment(['c-b1'], { archivedBy: 'u-a' }))), CURRENT);
    assert.equal(await withRecordDistrict(STAMPING, async () => currentDistrictRequest().district)(event(publishedAssignment([], { [DISTRICT_FIELD]: 'district-b' }))), 'district-b');
    assert.deepEqual(asked, []);
  } finally {
    restoreSwitchOff();
    restoreEmailsOff();
    restoreOff();
  }
  // As shipped (release R2: both switches on, no stand-in): decided by its classes, as above, and stamped from them.
  asked.length = 0;
  stamped.length = 0;
  const restoreShipped = standInRecordAnchorReaderForTest(async (where) => { asked.push(where); return anchors[where] ?? null; });
  const restoreStampShipped = standInStampFromAnchorForTest(async (where, district) => { stamped.push([where, district]); return true; });
  try {
    assert.equal(await runs(STAMPING)(event(publishedAssignment(['c-a1']))), 'district-a');
    assert.deepEqual(stamped, [['assignments/p1', 'district-a']]);
    const logged = await loggedErrors(async () => assert.equal(await runs(STAMPING)(event(publishedAssignment(['c-a1', 'c-b1']))), undefined));
    assert.equal(logged.length, 1, 'classes in two districts refuse');
  } finally {
    restoreStampShipped();
    restoreShipped();
  }
});

test('an assignment naming a class that was deleted: the classes still there decide; none left is in no class; a class that exists with no district is the one known district\'s, and refuses once a second is known; with knownDistrictsFromRecords on or off', async () => {
  const { standInRecordAnchorReaderForTest, standInStampFromAnchorForTest } = require('../../functions/lib/districtRequest.js');
  const anchors = {
    'classes/c-a1': { [DISTRICT_FIELD]: 'district-a' }, 'classes/c-b1': { [DISTRICT_FIELD]: 'district-b' }, 'classes/c-none': { name: 'no district yet' },
  };
  const restoreReader = standInRecordAnchorReaderForTest(async (where) => anchors[where] ?? null);
  const restorePrograms = standInProgramDistrictIdsForTest(async () => ['district-a']);
  const restoreStamp = standInStampFromAnchorForTest(async () => true);
  const event = (classIds) => ({ document: 'assignments/p1', data: { before: snapshot(null), after: snapshot(publishedAssignment(classIds)) } });
  let restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: true, knownDistrictsFromRecords: false });
  try {
    for (const name of ['absorbSharedStudentControls', 'queueReleasedAssessmentGrades', 'expediteCheckpointsOnSectionClose', 'shadowAssignmentKeys', 'countReleasedResults']) {
      const run = withRecordDistrict(name, async () => currentDistrictRequest().district);
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await run(event(['c-deleted', 'c-a1'])), 'district-a', `${name}: the class still there`);
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await run(event(['c-deleted', 'c-b1'])), 'district-b', `${name}: its district, not the one listed`);
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await run(event(['c-deleted'])), 'district-a', `${name}: none left, in no class`);
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await run(event(['c-deleted', 'c-none'])), 'district-a', `${name}: a class naming none, one district known`);
      const restoreSecond = standInActiveRecordIdsForTest(async () => ['district-a', 'district-b']);
      // eslint-disable-next-line no-await-in-loop
      try { assert.equal((await loggedErrors(async () => assert.equal(await run(event(['c-deleted', 'c-none'])), undefined))).length, 1, `${name}: a second is known`); } finally { restoreSecond(); }
      for (const refused of [['c-deleted', 'c-none', 'c-b1'], ['c-deleted', 'c-a1', 'c-b1']]) {
        // eslint-disable-next-line no-await-in-loop
        const logged = await loggedErrors(async () => assert.equal(await run(event(refused)), undefined, `${name}: ${refused}`));
        assert.equal(logged.length, 1);
      }
    }
    restore();
    restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: true, knownDistrictsFromRecords: true });
    const run = withRecordDistrict('shadowAssignmentKeys', async () => currentDistrictRequest().district);
    assert.equal(await run(event(['c-deleted'])), 'district-a', 'in no class with districts known from records, one known: that one');
    const restoreSecondKnown = standInActiveRecordIdsForTest(async () => ['district-a', 'district-b']);
    try {
      assert.equal((await loggedErrors(async () => assert.equal(await run(event(['c-deleted'])), undefined))).length, 1, 'in no class with districts known from records, a second known: refused');
    } finally { restoreSecondKnown(); }
  } finally {
    restore();
    restoreStamp();
    restorePrograms();
    restoreReader();
  }
});

test('an assignment in no class (the lead\'s ruling of 2026-12-21): with one district known, every assignment trigger runs as that district and the stamping one stamps it, with knownDistrictsFromRecords on or off; refused once a second is known (by its record, with the switch on), with two districts listed, a teacher of another district, or its own other district; a class with no district still refuses', async () => {
  const { standInRecordAnchorReaderForTest, standInAccountEmailReaderForTest, standInStampFromAnchorForTest } = require('../../functions/lib/districtRequest.js');
  const anchors = {
    'classes/c-a1': { [DISTRICT_FIELD]: 'district-a' },
    'classes/c-none': { name: 'no district yet' },
    'teacherDirectory/t-a@example.test': { [DISTRICT_FIELD]: 'district-a' },
    'teacherDirectory/t-b@example.test': { [DISTRICT_FIELD]: 'district-b' },
  };
  const stamped = [];
  const restoreReader = standInRecordAnchorReaderForTest(async (where) => anchors[where] ?? null);
  const restoreEmails = standInAccountEmailReaderForTest(async () => null);
  const restoreStamp = standInStampFromAnchorForTest(async (where, district) => { stamped.push([where, district]); return true; });
  let programs = ['district-a'];
  const restorePrograms = standInProgramDistrictIdsForTest(async () => programs);
  const TRIGGERS = ['absorbSharedStudentControls', 'queueReleasedAssessmentGrades', 'expediteCheckpointsOnSectionClose', 'shadowAssignmentKeys'];
  const event = (data) => ({ document: 'assignments/lib1', data: { before: snapshot(null), after: snapshot(data) } });
  const runs = (name) => withRecordDistrict(name, async () => currentDistrictRequest().district);
  const refusedAs = async (name, data, message) => {
    const logged = await loggedErrors(async () => assert.equal(await runs(name)(event(data)), undefined, `${name} refused`));
    assert.deepEqual(logged.map(([text]) => text), [message]);
  };
  let restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: true, stampNewWrites: true, knownDistrictsFromRecords: false });
  try {
    for (const name of TRIGGERS) {
      // A library item, no teacher named; a server content release, already stamped; one whose classes were all
      // removed (assignedClassIds []); a teacher of that district, or one giving none.
      for (const data of [publishedAssignment([]), publishedAssignment([], { [DISTRICT_FIELD]: 'district-a' }), publishedAssignment([], { ownerEmail: 't-a@example.test' }), publishedAssignment([], { archivedBy: 'u-gone', unpublishedBy: 't-unlisted@example.test' })]) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await runs(name)(event(data)), 'district-a', `${name}: in no class, the one known district`);
      }
    }
    // Only the stamping trigger stamps, and only those that carried none (three of the four shapes above).
    assert.deepEqual(stamped, [['assignments/lib1', 'district-a'], ['assignments/lib1', 'district-a'], ['assignments/lib1', 'district-a']]);
    stamped.length = 0;
    const NONE = (name) => `${name}: nothing the browser cannot write gives this record's district (no class); the trigger did not run.`;
    for (const name of TRIGGERS) {
      // A teacher of another district refuses, as in a class.
      // eslint-disable-next-line no-await-in-loop
      await refusedAs(name, publishedAssignment([], { unpublishedBy: 't-b@example.test' }), `${name}: nothing the browser cannot write gives this record's district (teacherDirectory/t-b@example.test); the trigger did not run.`);
      // Its own district other than the one known refuses.
      // eslint-disable-next-line no-await-in-loop
      await refusedAs(name, publishedAssignment([], { [DISTRICT_FIELD]: 'district-b' }), `${name}: the record names "district-b", but what the browser cannot write (no class) says "district-a"; the trigger did not run.`);
      // A class with no district is the one known district's; beside a second it refuses, whoever it names.
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await runs(name)(event(publishedAssignment(['c-none'], { ownerEmail: 't-a@example.test' }))), 'district-a', name);
      programs = ['district-a', 'district-b'];
      // eslint-disable-next-line no-await-in-loop
      await refusedAs(name, publishedAssignment(['c-none'], { ownerEmail: 't-a@example.test' }), `${name}: nothing the browser cannot write gives this record's district (classes/c-none, teacherDirectory/t-a@example.test); the trigger did not run.`);
      programs = ['district-a'];
    }
    assert.deepEqual(stamped, [['assignments/lib1', 'district-a']], 'stamped once, by the stamping trigger, from the class naming none');
    stamped.length = 0;
    // Two districts in the program's own list: there is no one district to be in.
    programs = ['district-a', 'district-b'];
    for (const name of TRIGGERS) {
      // eslint-disable-next-line no-await-in-loop
      await refusedAs(name, publishedAssignment([]), NONE(name));
    }
    programs = ['district-a'];
    restore();
    // knownDistrictsFromRecords on, once a second district is known: in no class it has no district, and is refused.
    restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: true, stampNewWrites: true, knownDistrictsFromRecords: true });
    const restoreSecond = standInActiveRecordIdsForTest(async () => ['district-a', 'district-b']);
    try {
      for (const name of TRIGGERS) {
        // eslint-disable-next-line no-await-in-loop
        await refusedAs(name, publishedAssignment([]), NONE(name));
      }
    } finally { restoreSecond(); }
    assert.deepEqual(stamped, [], 'nothing refused was stamped');
    // The switch still on, one district known: that district's, as with it off (release R7).
    for (const name of TRIGGERS) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await runs(name)(event(publishedAssignment([]))), 'district-a', `${name}: switch on, in no class, the one known district`);
    }
    assert.deepEqual(stamped, [['assignments/lib1', 'district-a']], 'stamped once, by the stamping trigger');
  } finally {
    restore();
    restorePrograms();
    restoreStamp();
    restoreEmails();
    restoreReader();
  }
});

test('an assignment in no class under knownDistrictsFromRecords (the owner\'s choice (C), 2026-12-21): once a second district is known, with the two-district rules enforced, every assignment trigger runs as the record\'s own district; not enforced, carrying none, or naming a district the server does not know, refused; a teacher of another district still refuses; the flag read fresh, and only for such an assignment; with one district known, that district\'s and the flag not read', async () => {
  const { standInRecordAnchorReaderForTest, standInAccountEmailReaderForTest, standInStampFromAnchorForTest, standInRulesEnforcedForTest } = require('../../functions/lib/districtRequest.js');
  const anchors = {
    'classes/c-a1': { [DISTRICT_FIELD]: 'district-a' },
    'teacherDirectory/t-a@example.test': { [DISTRICT_FIELD]: 'district-a' },
    'teacherDirectory/t-b@example.test': { [DISTRICT_FIELD]: 'district-b' },
  };
  const stamped = [];
  let enforced = true;
  let flagReads = 0;
  const restoreReader = standInRecordAnchorReaderForTest(async (where) => anchors[where] ?? null);
  const restoreEmails = standInAccountEmailReaderForTest(async () => null);
  const restoreStamp = standInStampFromAnchorForTest(async (where, district) => { stamped.push([where, district]); return true; });
  const restoreFlag = standInRulesEnforcedForTest(async () => { flagReads += 1; return enforced; });
  const restoreProfiles = standInDistrictRecordProfilesForTest(async () => ({ 'district-a': {}, 'district-b': {} }));
  // Design (C) is the rule for when a second district is known: its record is active.
  const restoreSecond = standInActiveRecordIdsForTest(async () => ['district-a', 'district-b']);
  const TRIGGERS = ['absorbSharedStudentControls', 'queueReleasedAssessmentGrades', 'expediteCheckpointsOnSectionClose', 'shadowAssignmentKeys'];
  const event = (data) => ({ document: 'assignments/lib1', data: { before: snapshot(null), after: snapshot(data) } });
  const runs = (name) => withRecordDistrict(name, async () => currentDistrictRequest().district);
  const NONE = (name) => `${name}: nothing the browser cannot write gives this record's district (no class); the trigger did not run.`;
  const refusedAs = async (name, data, message) => {
    const logged = await loggedErrors(async () => assert.equal(await runs(name)(event(data)), undefined, `${name} refused`));
    assert.deepEqual(logged.map(([text]) => text), [message]);
  };
  const restore = standInDistrictTenancyForTest({ requestDistrictFromAccount: true, stampNewWrites: true, knownDistrictsFromRecords: true });
  try {
    for (const name of TRIGGERS) {
      // Enforced: a library item, a content release, one whose classes were all removed, each carrying its district;
      // a named teacher of that district, or one giving none, does not change it.
      for (const data of [publishedAssignment([], { [DISTRICT_FIELD]: 'district-b' }), publishedAssignment([], { [DISTRICT_FIELD]: 'district-a', ownerEmail: 't-a@example.test' }), publishedAssignment([], { [DISTRICT_FIELD]: 'district-a', archivedBy: 'u-gone' })]) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await runs(name)(event(data)), data[DISTRICT_FIELD], `${name}: in no class, enforced: its own district`);
      }
      // A teacher of another district refuses, as in a class.
      // eslint-disable-next-line no-await-in-loop
      await refusedAs(name, publishedAssignment([], { [DISTRICT_FIELD]: 'district-a', unpublishedBy: 't-b@example.test' }), `${name}: nothing the browser cannot write gives this record's district (teacherDirectory/t-b@example.test); the trigger did not run.`);
      // Carrying none: refused (line 22 holds R7 for it), and the flag is not read for it.
      const readsBefore = flagReads;
      // eslint-disable-next-line no-await-in-loop
      await refusedAs(name, publishedAssignment([]), NONE(name));
      assert.equal(flagReads, readsBefore, 'no district of its own: nothing to prove, the flag is not read');
      // A district the server does not know: refused before anything (the record's own value is checked first).
      // eslint-disable-next-line no-await-in-loop
      await refusedAs(name, publishedAssignment([], { [DISTRICT_FIELD]: 'district-zz' }), `${name}: the record names "district-zz", which is not a known active district; the trigger did not run.`);
    }
    assert.deepEqual(stamped, [], 'each carried its district: nothing to stamp');
    // In a class, the class decides, enforced or not: the flag is never read.
    const before = flagReads;
    for (const name of TRIGGERS) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await runs(name)(event(publishedAssignment(['c-a1'], { [DISTRICT_FIELD]: 'district-a' }))), 'district-a');
    }
    assert.equal(flagReads, before, 'an assignment in a class never reads the flag');
    // Not enforced (never on, or turned off): refused, and the read is fresh each time.
    enforced = false;
    for (const name of TRIGGERS) {
      const reads = flagReads;
      // eslint-disable-next-line no-await-in-loop
      await refusedAs(name, publishedAssignment([], { [DISTRICT_FIELD]: 'district-a' }), NONE(name));
      assert.equal(flagReads, reads + 1, 'read fresh, once');
    }
    enforced = true;
    assert.equal(await runs('shadowAssignmentKeys')(event(publishedAssignment([], { [DISTRICT_FIELD]: 'district-a' }))), 'district-a', 'enforced again: runs at once');
    // The switch still on, ONE district known (release R7): its district, carrying none or not enforced included.
    assert.deepEqual(stamped, [], 'still nothing stamped');
    const restorePrograms = standInProgramDistrictIdsForTest(async () => ['district-a']);
    const restoreAlone = standInActiveRecordIdsForTest(async () => ['district-a']);
    enforced = false;
    try {
      const reads = flagReads;
      for (const name of TRIGGERS) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await runs(name)(event(publishedAssignment([]))), 'district-a', `${name}: one known, carrying none`);
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await runs(name)(event(publishedAssignment([], { [DISTRICT_FIELD]: 'district-a' }))), 'district-a', `${name}: one known, not enforced`);
      }
      assert.equal(flagReads, reads, 'one known: the flag is not read');
      assert.deepEqual(stamped, [['assignments/lib1', 'district-a']], 'stamped once, by the stamping trigger');
    } finally {
      restoreAlone();
      restorePrograms();
    }
  } finally {
    restoreSecond();
    restore();
    restoreProfiles();
    restoreFlag();
    restoreStamp();
    restoreEmails();
    restoreReader();
  }
});
