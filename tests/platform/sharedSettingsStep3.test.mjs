// STEP 3 OF THE SETTINGS MOVE, THE SERVER'S HALF, BEHIND TWO SWITCHES, BOTH ON AS SHIPPED: THE DUAL WRITE
// (release R1) AND THE READ (the second settings release)
// (functions/shared/sharedSettingsDocs.mjs, functions/lib/sharedSettings.js;
// docs/plans/2026-12-10-district-settings-per-district-design.md, migration steps 2 and 4).
//
// Proven here, against a recording stand-in for the database:
//   - SWITCHES OFF, NOTHING CHANGES: every reference the server makes to a shared settings document (found by
//     reading the server's code, and pinned) is RUN, the way that reference makes it, and its calls on the
//     database are exactly today's, call for call and argument for argument, with the same answer: with the
//     dual write set false (the read switch as shipped, on: alone it counts for nothing), with both set false, inside a district's request
//     and outside one. A release with the dual write off is the undo.
//   - BEFORE THE SECOND SETTINGS RELEASE, and its undo (dual write on, read off): every read is today's; every write is one batch of the request's
//     district's own copy and the shared document, with the very value and options. Since release R2 the
//     request's district is read from the account or record (requestDistrictFromAccount on): with one district,
//     the current district's copy, as before; in another district's request, that district's.
//   - serverGrading, whatever the switches: today's calls. The district is asked (requestDistrict()) only when
//     a switch is on for the call: a sign-in the platform would refuse is not refused by a switch that is off.
//   - SWITCHES ON (through the test hook): the district requestDistrict() names reads its own copy (with
//     requestDistrictFromAccount off, the one current district for everyone; on, the request's district);
//     a district with no copy reads the shared document and the fall-back is logged (the district and the
//     document, never a person); a write is ONE batch of the district's copy and the shared document, both
//     or neither (the design's step 4), with the very value and options; two districts' requests at once
//     each reach their own; each switch does only its own half.
//   - The stores that reach the shared module directly (latePassStore, rewardActionStore, myTeamsPassFacts)
//     are loaded only after the server has bound it.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';

import { sharedSettingsDocs, sharedSettingsPath, DISTRICT_SETTINGS_PLACES } from '../../functions/shared/sharedSettingsDocs.mjs';
import { DISTRICT_FIELD, districtTenancy, setOnlyKnownDistrict, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { noDistrictRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';
import { functionsDeclarationAsWritten, withoutDistrictRequest } from './helpers/functionsBackendSource.mjs';
import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { DISTRICT_TENANCY } from '../../functions/shared/districtTenancy.mjs';

// claimRequired is on as shipped (release R5): the request wrapper asks which districts' records are active. None
// is here (one district is known), and nothing reaches a database.
after(noDistrictRecords());

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const serverRequire = createRequire(path.join(root, 'functions/lib/sharedSettings.js'));
const wrapper = serverRequire('./sharedSettings.js');
const { standInDistrictRecordProfilesForTest, withCallerDistrict, withRecordDistrict } = serverRequire('./districtRequest.js');
// SINCE RELEASE R7 (knownDistrictsFromRecords on as shipped) the wrapper reads the active district records'
// profiles before each wrapped request, through firebase-admin, which has no app in a unit test (the read would
// fail, be logged, and the districts known before kept). Here it reads this instead, every read counted: no
// district beyond the checked-in list has an active record, as today. The cases that stand the switch in as off
// (R7's undo) hold that nothing is read at all.
const recordProfileReads = { count: 0 };
standInDistrictRecordProfilesForTest(async () => { recordProfileReads.count += 1; return {}; });
const logger = serverRequire('firebase-functions/logger');

// ---------------------------------------------------------------------------------------------------------
// The recording database.
// ---------------------------------------------------------------------------------------------------------

/**
 * Records every call and its arguments. `present(path)` says whether a document exists; `failSet(path)` gives
 * the error its write fails with, or nothing.
 */
const recordingDb = ({ present = () => true, failSet = () => null, failCommit = null } = {}) => {
  const calls = [];
  const snap = (where) => ({ id: where.split('/').at(-1), exists: present(where), data: () => (present(where) ? { from: where } : undefined) });
  const collection = (where) => {
    calls.push(['collection', where]);
    return { doc: (id) => { calls.push(['doc', `${where}/${id}`]); return docRef(`${where}/${id}`); } };
  };
  const docRef = (where) => ({
    path: where,
    get: (...args) => { calls.push(['get', where, args]); return Promise.resolve(snap(where)); },
    set: (...args) => {
      calls.push(['set', where, args]);
      const failure = failSet(where);
      return failure ? Promise.reject(failure) : Promise.resolve(`wrote ${where}`);
    },
    collection: (name) => collection(`${where}/${name}`),
  });
  const transaction = { get: (reference, ...args) => { calls.push(['tx.get', reference.path, args]); return Promise.resolve(snap(reference.path)); } };
  const batch = () => {
    const pending = [];
    calls.push(['batch']);
    return {
      set: (reference, ...args) => { calls.push(['batch.set', reference.path, args]); pending.push(reference.path); },
      commit: () => {
        calls.push(['commit', [...pending]]);
        return failCommit ? Promise.reject(failCommit) : Promise.resolve(pending.map((where) => `wrote ${where}`));
      },
    };
  };
  return { calls, transaction, collection, batch, reads: () => calls.filter(([kind]) => ['get', 'tx.get', 'set', 'batch.set', 'commit'].includes(kind)) };
};

/** Today's calls for one reference, written out as the code read before the settings accessor (step 1). */
const todaysCalls = ({ op, name, args }) => {
  const [collection, id] = sharedSettingsPath(name);
  const where = `${collection}/${id}`;
  const reach = [['collection', collection], ['doc', where]];
  if (op === 'get') return [...reach, ['get', where, []]];
  if (op === 'txGet') return [...reach, ['tx.get', where, []]];
  return [...reach, ['set', where, args]];
};

// ---------------------------------------------------------------------------------------------------------
// Every reference the server makes, read from its code.
// ---------------------------------------------------------------------------------------------------------

const serverFiles = () => {
  const found = [];
  const walk = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(c?js|mjs)$/.test(entry.name)) found.push(full);
    }
  };
  walk(path.join(root, 'functions'));
  return found;
};

const ACCESSOR_FILES = ['functions/lib/sharedSettings.js', 'functions/shared/sharedSettingsDocs.mjs'];

/** Each reference: { file, op, name, options } where options says whether the write passes its options. */
const serverReferences = () => {
  const references = [];
  for (const full of serverFiles()) {
    const file = path.relative(root, full);
    if (ACCESSOR_FILES.includes(file)) continue;
    const code = executableSource(readFileSync(full, 'utf8'));
    const constant = (token) => {
      if (/^["']/.test(token)) return token.slice(1, -1);
      const declared = code.match(new RegExp(`const\\s+${token}\\s*=\\s*["']([A-Za-z]+)["']`));
      return declared ? declared[1] : `<${token}>`;
    };
    const patterns = [
      ['get', /(?<![\w.])getSharedSetting\(\s*db\s*,\s*([A-Za-z_]+|["'][A-Za-z]+["'])\s*\)/g],
      ['txGet', /(?<![\w.])txGetSharedSetting\(\s*db\s*,\s*transaction\s*,\s*([A-Za-z_]+|["'][A-Za-z]+["'])\s*\)/g],
      ['set', /(?<![\w.])setSharedSetting\(\s*db\s*,\s*([A-Za-z_]+|["'][A-Za-z]+["'])\s*,/g],
      ['get', /sharedSettingsDocs\(db\)\.get\(\s*([A-Za-z_]+|["'][A-Za-z]+["'])\s*\)/g],
      ['txGet', /sharedSettingsDocs\(db\)\.txGet\(\s*transaction\s*,\s*([A-Za-z_]+|["'][A-Za-z]+["'])\s*\)/g],
    ];
    for (const [op, pattern] of patterns) {
      for (const match of code.matchAll(pattern)) {
        let options = false;
        if (op === 'set') {
          // The write's own argument list: its options are a trailing `{ merge: true }` at depth one.
          let depth = 0;
          let end = match.index + match[0].indexOf('(');
          for (; end < code.length; end += 1) {
            if ('([{'.includes(code[end])) depth += 1;
            if (')]}'.includes(code[end])) { depth -= 1; if (depth === 0) break; }
          }
          options = /,\s*\{\s*merge:\s*true\s*\}\s*$/.test(code.slice(match.index, end));
        }
        references.push({ file, op, name: constant(match[1]), options });
      }
    }
    // Nothing else on the server reaches a shared settings document: no reference taken to read or write through.
    assert.doesNotMatch(code, /sharedSettingRef\(|sharedSettingsDocs\(db\)\.ref\(/, `${file} reaches a shared settings document by its reference`);
  }
  return references.sort((a, b) => `${a.file} ${a.op} ${a.name}`.localeCompare(`${b.file} ${b.op} ${b.name}`));
};

// The server's references (the 31 counted before step 3, with the two outboxes' reference now its five uses).
const PINNED = [
  'functions/accountsFunctions.js get courseProfiles',
  'functions/authoringFunctions.js get serverGrading',
  'functions/authoringFunctions.js get serverGrading',
  'functions/authoringFunctions.js get serverGrading',
  'functions/disciplineFunctions.js get disciplineForm',
  'functions/functionsCommon.js get classSchedule',
  'functions/gradingFunctions.js get classSchedule',
  'functions/gradingFunctions.js get classSchedule',
  'functions/gradingFunctions.js get classSchedule',
  'functions/gradingFunctions.js get classSchedule',
  'functions/gradingFunctions.js get classSchedule',
  'functions/gradingFunctions.js get classSchedule',
  'functions/gradingFunctions.js get serverGrading',
  'functions/gradingFunctions.js get serverGrading',
  'functions/gradingFunctions.js get serverGrading',
  'functions/gradingFunctions.js get serverGrading',
  'functions/gradingFunctions.js get serverGrading',
  'functions/lib/disciplineFormBatch.js get classSchedule',
  'functions/lib/disciplineFormBatch.js get familyMessaging',
  'functions/lib/disciplineFormBatch.js set disciplineForm merge',
  'functions/lib/familyMessageOutbox.js get familyMessaging',
  'functions/lib/familyMessageOutbox.js set familyMessaging merge',
  'functions/lib/familyMessageOutbox.js txGet familyMessaging',
  'functions/lib/latePassSteps.js get gradingPeriods',
  'functions/lib/teamsNoticeOutbox.js get teamsNotices',
  'functions/lib/teamsNoticeOutbox.js set teamsNotices',
  'functions/lib/teamsNoticeOutbox.js txGet teamsNotices',
  'functions/lib/teamsNoticeOutbox.js txGet teamsNotices',
  'functions/lib/teamsSyncScheduledTargets.js get gradingPeriods',
  'functions/lib/weeklyPathFreezeInputs.js get weeklyPathGoals',
  // The class's week start, read the same way for the publisher and the history (F9, docs/plans/2026-12-11-my-path-journey.md).
  'functions/lib/weeklyPathFreezeInputs.js get weeklyPathGoals',
  'functions/lib/weeklyPathServerPlan.js get classPacing',
  'functions/lib/weeklyPathServerPlan.js get skillOverrides',
  'functions/mathPathFunctions.js get courseProfiles',
  'functions/mathPathFunctions.js get courseProfiles',
  'functions/shared/latePassStore.mjs get gradingPeriods',
  'functions/shared/latePassStore.mjs txGet gradingPeriods',
  'functions/shared/rewardActionStore.mjs get gradingPeriods',
  'functions/testCycleFunctions.js get classSchedule',
];
const label = ({ file, op, name, options }) => `${file} ${op} ${name}${options ? ' merge' : ''}`;

/** Runs one reference the way its file makes it: the CommonJS modules through the wrapper, the shared stores through the shared module. */
const runReference = async (reference, db) => {
  const { file, op, name, options } = reference;
  const value = { written: `${file} ${name}` };
  const args = options ? [value, { merge: true }] : [value];
  const viaWrapper = file.endsWith('.js');
  let answer;
  if (op === 'get') answer = viaWrapper ? await wrapper.getSharedSetting(db, name) : await sharedSettingsDocs(db).get(name);
  else if (op === 'txGet') answer = viaWrapper ? await wrapper.txGetSharedSetting(db, db.transaction, name) : await sharedSettingsDocs(db).txGet(db.transaction, name);
  else answer = viaWrapper ? await wrapper.setSharedSetting(db, name, ...args) : await sharedSettingsDocs(db).set(name, ...args);
  return { answer: typeof answer === 'string' ? answer : { exists: answer.exists, data: answer.data() }, args };
};

// The made-up districts a record names: with the request's district from the record on, a trigger runs only
// for a district the server knows (withRecordDistrict refuses any other).
standInDistrictProfilesForTest(Object.fromEntries(['district-a', 'district-b'].map((id) => [id, { name: `District ${id}`, shortName: id, state: 'TX' }])));
const inDistrict = (district, run) => withRecordDistrict('settingsStep3Test', run)({ data: { exists: true, data: () => ({ [DISTRICT_FIELD]: district }) } });
const signedInTo = (district, run) => withCallerDistrict('settingsStep3Test', run)({ auth: { uid: 'u', token: { [DISTRICT_FIELD]: district } } });

/** The logger lines written while `run` runs, by level. */
const logged = async (run) => {
  const lines = { info: [], warn: [], error: [] };
  const originals = { info: logger.info, warn: logger.warn, error: logger.error };
  for (const level of Object.keys(lines)) logger[level] = (...args) => { lines[level].push(args); };
  try {
    return { result: await run(), lines };
  } finally {
    Object.assign(logger, originals);
  }
};

const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await run();
  } finally {
    restore();
  }
};

// ---------------------------------------------------------------------------------------------------------
// Switches off: nothing changes.
// ---------------------------------------------------------------------------------------------------------

test('the server\'s references are the pinned ones, each a name the accessor knows', () => {
  const found = serverReferences().map(label);
  assert.deepEqual(found, [...PINNED].sort((a, b) => a.localeCompare(b)), 'a reference was added, moved or removed: add it here, and it is run below');
  assert.equal(found.length, 39);
  for (const line of found) assert.doesNotThrow(() => sharedSettingsPath(line.split(' ')[2]), line);
});

test('SWITCHES OFF: every server reference makes exactly today\'s calls and gets today\'s answer', async () => {
  await wrapper.sharedSettingsBound();
  assert.equal(districtTenancy().readDistrictSettings, true, 'shipped on (the second settings release)');
  assert.equal(districtTenancy().dualWriteDistrictSettings, true, 'shipped on (release R1)');
  // R2's two switches (on as shipped since release R2) named off as well, and R7's (knownDistrictsFromRecords, on
  // as shipped since release R7): every switch off, as the title says.
  const BEFORE_R2 = { issueDistrictClaim: false, requestDistrictFromAccount: false, knownDistrictsFromRecords: false };
  const readsBefore = recordProfileReads.count;
  const conditions = [
    ['the dual write set false, in a district\'s request', (run) => withSwitches({ ...BEFORE_R2, dualWriteDistrictSettings: false }, () => inDistrict('district-a', run))],
    ['the dual write set false, outside any request', (run) => withSwitches({ ...BEFORE_R2, dualWriteDistrictSettings: false }, run)],
    ['set false, in a district\'s request', (run) => withSwitches({ ...BEFORE_R2, readDistrictSettings: false, dualWriteDistrictSettings: false }, () => inDistrict('district-a', run))],
    ['set false, a signed-in caller', (run) => withSwitches({ ...BEFORE_R2, readDistrictSettings: false, dualWriteDistrictSettings: false }, () => signedInTo('district-a', run))],
  ];
  for (const reference of serverReferences()) {
    for (const [condition, around] of conditions) {
      const db = recordingDb();
      // eslint-disable-next-line no-await-in-loop
      const { lines, result: { answer, args } } = await logged(() => around(() => runReference(reference, db)));
      const today = todaysCalls({ ...reference, args });
      assert.deepEqual(db.calls, today, `${label(reference)}, ${condition}`);
      const where = today.at(-1)[1];
      assert.deepEqual(answer, reference.op === 'set' ? `wrote ${where}` : { exists: true, data: { from: where } }, `${label(reference)}, ${condition}: today's answer`);
      if (reference.op === 'set') assert.equal(db.calls.at(-1)[2][0], args[0], 'the very value');
      assert.deepEqual([lines.info, lines.warn, lines.error], [[], [], []], 'nothing logged');
    }
  }
  assert.equal(recordProfileReads.count, readsBefore, 'with knownDistrictsFromRecords off the district records are never read');
});

test('BEFORE THE SECOND SETTINGS RELEASE, and its undo (dual write on, read off): every read is today\'s; every write is one batch of the current district\'s copy and the shared document', async () => {
  await wrapper.sharedSettingsBound();
  const READ_OFF = { readDistrictSettings: false };
  assert.equal(DISTRICT_TENANCY.dualWriteDistrictSettings, true, 'the dual write ships on (release R1)');
  const current = resolveDistrictProfile().id;
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, true, 'the request\'s district from the account ships on (release R2)');
  // [condition, around, the district whose copy is written]. With requestDistrictFromAccount off (as shipped
  // before release R2, stood in), requestDistrict() is the one current district, in a district's request or
  // outside one. As shipped since R2 it is the request's district: in the current district's request and outside
  // any request, the current district, as before; in another district's request, that district's (what changes).
  const conditions = [
    // (claimRequired, on as shipped since release R5, is stood in as off with requestDistrictFromAccount: R5's undo
    // comes before R2's. Outside any request it decides alone: off, the current district, as from R2 until R5; as
    // shipped, once a second district is known there is no district, and the write is refused; while one is known, a
    // sign-in with no label is that district's; those are the last assertions of this test.)
    // (knownDistrictsFromRecords, on as shipped since release R7, is stood in as off with them: R7's undo comes first.)
    ['before R2, in a district\'s request', (run) => withSwitches({ ...READ_OFF, requestDistrictFromAccount: false, claimRequired: false, knownDistrictsFromRecords: false }, () => inDistrict('district-a', run)), current],
    ['before R2, outside any request', (run) => withSwitches({ ...READ_OFF, requestDistrictFromAccount: false, claimRequired: false, knownDistrictsFromRecords: false }, run), current],
    ['as R7 shipped, in the current district\'s request', (run) => withSwitches(READ_OFF, () => inDistrict(current, run)), current],
    ['with R5 off, outside any request', (run) => withSwitches({ ...READ_OFF, claimRequired: false }, run), current],
    ['as R7 shipped, in another district\'s request', (run) => withSwitches(READ_OFF, () => inDistrict('district-a', run)), 'district-a'],
  ];
  let writes = 0;
  const readsBefore = recordProfileReads.count;
  for (const reference of serverReferences()) {
    for (const [condition, around, district] of conditions) {
      const db = recordingDb();
      // eslint-disable-next-line no-await-in-loop
      const { lines, result: { answer, args } } = await logged(() => around(() => runReference(reference, db)));
      const today = todaysCalls({ ...reference, args });
      const where = today.at(-1)[1];
      if (reference.op === 'set') {
        writes += 1;
        const own = `districts/${district}/${DISTRICT_SETTINGS_PLACES[reference.name]}/${reference.name}`;
        assert.deepEqual(db.calls, [
          ...today.slice(0, 2),
          ['collection', 'districts'], ['doc', `districts/${district}`], ['collection', `districts/${district}/${DISTRICT_SETTINGS_PLACES[reference.name]}`], ['doc', own],
          ['batch'], ['batch.set', own, args], ['batch.set', where, args], ['commit', [own, where]],
        ], `${label(reference)}, ${condition}: one batch of both`);
        assert.equal(answer, `wrote ${own}`, `${label(reference)}, ${condition}: the district's write result is the answer`);
        const [first, second] = db.reads();
        assert.ok(first[2][0] === args[0] && second[2][0] === args[0], 'the very value, both places');
        if (args.length > 1) assert.ok(first[2][1] === args[1] && second[2][1] === args[1], 'the very options, both places');
      } else {
        assert.deepEqual(db.calls, today, `${label(reference)}, ${condition}: today's read`);
        assert.deepEqual(answer, { exists: true, data: { from: where } }, `${label(reference)}, ${condition}: today's answer`);
      }
      assert.deepEqual([lines.info, lines.warn, lines.error], [[], [], []], 'nothing logged');
    }
  }
  // What release R7 adds, as shipped: the wrapper's own read of the district records before each wrapped request
  // (the two "in a district's request" conditions that stand no switch in); the settings calls above are unchanged.
  assert.ok(recordProfileReads.count - readsBefore >= 2 * serverReferences().length, 'R7: the district records are read before each wrapped request');
  assert.equal(writes, conditions.length * serverReferences().filter(({ op }) => op === 'set').length);
  assert.ok(writes > 0, 'the server\'s writes were run');
  // As shipped since release R5, once a second district is known, outside any request: a write has no district to be
  // written for. It is refused, and neither place is written. (A read is today's: with the read switch off it never
  // asks the district.)
  await withSecondDistrict(async () => {
    await signedInTo(current, () => {}); // a wrapped request hands in that no one district is the only one known
    for (const reference of serverReferences().filter(({ op }) => op === 'set')) {
      const db = recordingDb();
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(runReference(reference, db), /This account is not assigned to a district\./, label(reference));
      assert.deepEqual(db.calls.filter(([method]) => method === 'batch.set' || method === 'commit' || method === 'set'), [], `${label(reference)}: nothing written`);
    }
  });
  // While one district is known, a sign-in that names none is that district's: one batch of its copy and the shared one.
  for (const reference of serverReferences().filter(({ op }) => op === 'set')) {
    const db = recordingDb();
    // eslint-disable-next-line no-await-in-loop
    const { result: { args } } = await logged(() => signedInTo(undefined, () => runReference(reference, db)));
    const where = todaysCalls({ ...reference, args }).at(-1)[1];
    const own = `districts/${current}/${DISTRICT_SETTINGS_PLACES[reference.name]}/${reference.name}`;
    assert.deepEqual(db.reads(), [['batch.set', own, args], ['batch.set', where, args], ['commit', [own, where]]], `${label(reference)}: written for the one district`);
  }
});

test('AS SHIPPED (both on): every reference in the current district\'s request, or outside any, reads that district\'s own copy alone, and writes it with the shared one', async () => {
  await wrapper.sharedSettingsBound();
  assert.deepEqual([DISTRICT_TENANCY.readDistrictSettings, DISTRICT_TENANCY.dualWriteDistrictSettings, DISTRICT_TENANCY.requestDistrictFromAccount], [true, true, true]);
  const current = resolveDistrictProfile().id;
  let reads = 0;
  for (const reference of serverReferences()) {
    for (const [condition, around] of [['its request', (run) => inDistrict(current, run)], ['outside any request', (run) => run()]]) {
      const db = recordingDb();
      // eslint-disable-next-line no-await-in-loop
      const { lines, result: { answer, args } } = await logged(() => around(() => runReference(reference, db)));
      const shared = sharedSettingsPath(reference.name).join('/');
      const place = DISTRICT_SETTINGS_PLACES[reference.name];
      const own = place ? `districts/${current}/${place}/${reference.name}` : shared;
      if (reference.op === 'set') {
        assert.deepEqual(db.reads(), [['batch.set', own, args], ['batch.set', shared, args], ['commit', [own, shared]]], `${label(reference)}, ${condition}`);
      } else {
        reads += 1;
        assert.deepEqual(db.reads(), [[reference.op === 'txGet' ? 'tx.get' : 'get', own, []]], `${label(reference)}, ${condition}: one read, as before`);
        assert.deepEqual(answer, { exists: true, data: { from: own } });
      }
      assert.deepEqual([lines.info, lines.warn, lines.error], [[], [], []], 'nothing logged');
    }
  }
  assert.ok(reads > 60, 'the server\'s reads were run');
});

test('serverGrading, whatever the switches, makes today\'s calls; a switch that is off never asks the district', async () => {
  await wrapper.sharedSettingsBound();
  const everything = { readDistrictSettings: true, dualWriteDistrictSettings: true, requestDistrictFromAccount: true };
  for (const reference of serverReferences().filter(({ name }) => name === 'serverGrading')) {
    for (const [condition, around] of [['outside any request', (run) => run()], ['in a district\'s request', (run) => inDistrict('district-a', run)]]) {
      const db = recordingDb();
      // eslint-disable-next-line no-await-in-loop
      const { result: { args } } = await logged(() => withSwitches(everything, () => around(() => runReference(reference, db))));
      assert.deepEqual(db.calls, todaysCalls({ ...reference, args }), `${label(reference)}, ${condition}`);
    }
  }
  assert.equal(Object.hasOwn(DISTRICT_SETTINGS_PLACES, 'serverGrading'), false, 'the platform\'s (P3)');
  // A sign-in naming a district the platform does not have: requestDistrict() refuses it once
  // requestDistrictFromAccount is on. A settings switch that is off for the call never asks, so nothing is refused.
  for (const reference of serverReferences()) {
    // Only the other half's switch on: the dual write (on as shipped) is set off explicitly for a write.
    const offForThisCall = reference.op === 'set'
      ? { readDistrictSettings: true, dualWriteDistrictSettings: false, requestDistrictFromAccount: true }
      : { readDistrictSettings: false, dualWriteDistrictSettings: true, requestDistrictFromAccount: true };
    const db = recordingDb();
    // eslint-disable-next-line no-await-in-loop
    const { result: { args } } = await logged(() => withSwitches(offForThisCall, () => signedInTo('no-such-district', () => runReference(reference, db))));
    assert.deepEqual(db.calls, todaysCalls({ ...reference, args }), `${label(reference)}: not asked, not refused`);
  }
});

// ---------------------------------------------------------------------------------------------------------
// Switches on: a district's own copy.
// ---------------------------------------------------------------------------------------------------------

const ON = { readDistrictSettings: true, dualWriteDistrictSettings: true, requestDistrictFromAccount: true };
const CURRENT = resolveDistrictProfile().id;

test('READ ON: a district\'s request reads its own copy, and only that, when it has one', async () => {
  await wrapper.sharedSettingsBound();
  for (const [name, own] of [['classSchedule', 'districts/district-a/settings/classSchedule'], ['teamsNotices', 'districts/district-a/status/teamsNotices']]) {
    const db = recordingDb();
    // eslint-disable-next-line no-await-in-loop
    const { lines, result } = await logged(() => withSwitches(ON, () => inDistrict('district-a', async () => [
      (await wrapper.getSharedSetting(db, name)).data(),
      (await wrapper.txGetSharedSetting(db, db.transaction, name)).data(),
      (await sharedSettingsDocs(db).get(name)).data(),
    ])));
    assert.deepEqual(result, [{ from: own }, { from: own }, { from: own }], name);
    assert.deepEqual(db.reads(), [['get', own, []], ['tx.get', own, []], ['get', own, []]], `${name}: the shared document is not read`);
    assert.deepEqual(lines.info, [], 'no fall-back');
  }
});

test('READ ON: the district is requestDistrict()\'s: the current district for everyone while requestDistrictFromAccount is off, and outside any request', async () => {
  await wrapper.sharedSettingsBound();
  const own = `districts/${CURRENT}/settings/classSchedule`;
  const db = recordingDb();
  const read = () => wrapper.getSharedSetting(db, 'classSchedule');
  // requestDistrictFromAccount stood in as off: it is on as shipped since release R2 (ON, below, has it on).
  // (claimRequired, on as shipped since release R5, is stood in as off for the reads outside any request: as
  // shipped, once a second district is known there is no district there, and the read is refused; while one is known,
  // a sign-in with no label reads that district's copy; the last assertions.)
  setOnlyKnownDistrict(null);
  await withSwitches({ readDistrictSettings: true, dualWriteDistrictSettings: true, requestDistrictFromAccount: false, claimRequired: false }, async () => {
    await inDistrict('district-a', read);
    await signedInTo('district-b', read);
    await read();
  });
  await withSwitches({ ...ON, claimRequired: false }, read);
  assert.deepEqual(db.reads(), [['get', own, []], ['get', own, []], ['get', own, []], ['get', own, []]]);
  // requestDistrictFromAccount on: a sign-in naming a district the platform does not have is refused, and nothing is read.
  const refused = recordingDb();
  await withSwitches(ON, () => signedInTo('no-such-district', () => assert.rejects(wrapper.getSharedSetting(refused, 'classSchedule'), /not assigned to a district/)));
  assert.deepEqual(refused.reads(), []);
  // As shipped since R5 with the read switch on, once a second district is known, outside any request: refused, and
  // nothing is read.
  await withSecondDistrict(async () => {
    await signedInTo(CURRENT, () => {}); // a wrapped request hands in that no one district is the only one known
    await withSwitches(ON, () => assert.rejects(wrapper.getSharedSetting(refused, 'classSchedule'), /not assigned to a district/));
  });
  assert.deepEqual(refused.reads(), []);
  // While one district is known, a sign-in that names none reads that district's copy.
  const served = recordingDb();
  await withSwitches(ON, () => signedInTo(undefined, () => wrapper.getSharedSetting(served, 'classSchedule')));
  assert.deepEqual(served.reads(), [['get', own, []]]);
});

test('READ ON: the shared documents\' own district, with no copy, reads the shared document, and the fall-back is logged with the district and document only', async () => {
  await wrapper.sharedSettingsBound();
  assert.equal(CURRENT, CURRENT_DISTRICT_ID, 'the district the shared documents belong to');
  const db = recordingDb({ present: (where) => !where.startsWith('districts/') });
  const { lines, result } = await logged(() => withSwitches(ON, async () => [
    (await wrapper.getSharedSetting(db, 'gradingPeriods')).data(),
    (await wrapper.txGetSharedSetting(db, db.transaction, 'familyMessaging')).data(),
  ]));
  assert.deepEqual(result, [{ from: 'settings/gradingPeriods' }, { from: 'disciplineStatus/familyMessaging' }]);
  assert.deepEqual(db.reads(), [
    ['get', `districts/${CURRENT}/settings/gradingPeriods`, []], ['get', 'settings/gradingPeriods', []],
    ['tx.get', `districts/${CURRENT}/status/familyMessaging`, []], ['tx.get', 'disciplineStatus/familyMessaging', []],
  ], 'its own copy first, then the shared one');
  assert.deepEqual(lines.info.map(([, details]) => details), [
    { event: 'sharedSettingsFallback', district: CURRENT, document: 'gradingPeriods' },
    { event: 'sharedSettingsFallback', district: CURRENT, document: 'familyMessaging' },
  ], 'the district and the document: never a person');
});

test('READ ON: a record whose district is missing, null or an empty text is served with the first district\'s settings, while one district is known', async () => {
  await wrapper.sharedSettingsBound();
  const own = `districts/${CURRENT}/settings/classSchedule`;
  for (const label of [undefined, null, '']) {
    const db = recordingDb();
    // eslint-disable-next-line no-await-in-loop
    const from = await withSwitches(ON, () => inDistrict(label, async () => (await wrapper.getSharedSetting(db, 'classSchedule')).data().from));
    assert.equal(from, own, `district ${JSON.stringify(label)}`);
    const bare = recordingDb({ present: (where) => !where.startsWith('districts/') });
    // eslint-disable-next-line no-await-in-loop
    const { result } = await logged(() => withSwitches(ON, () => inDistrict(label, async () => (await wrapper.getSharedSetting(bare, 'classSchedule')).data().from)));
    assert.equal(result, 'settings/classSchedule', 'and the shared one while it has no copy');
  }
});

test('READ ON: any other district with no copy gets a missing document, for every one of the ten, and the shared one is never read', async () => {
  await wrapper.sharedSettingsBound();
  for (const [name, place] of Object.entries(DISTRICT_SETTINGS_PLACES)) {
    const own = `districts/district-b/${place}/${name}`;
    const db = recordingDb({ present: (where) => !where.startsWith('districts/') });
    // eslint-disable-next-line no-await-in-loop
    const { lines, result } = await logged(() => withSwitches(ON, () => inDistrict('district-b', async () => [
      await wrapper.getSharedSetting(db, name), await wrapper.txGetSharedSetting(db, db.transaction, name), await sharedSettingsDocs(db).get(name),
    ])));
    assert.deepEqual(result.map((snapshot) => [snapshot.exists, snapshot.data()]), [[false, undefined], [false, undefined], [false, undefined]], name);
    assert.deepEqual(db.reads(), [['get', own, []], ['tx.get', own, []], ['get', own, []]], name);
    assert.deepEqual(lines.info[0][1], { event: 'districtSettingsMissing', district: 'district-b', document: name });
  }
});

test('two districts\' requests at once each read their own copy', async () => {
  await wrapper.sharedSettingsBound();
  const db = recordingDb();
  const pause = () => new Promise((resolve) => { setTimeout(resolve, 1); });
  const read = (district) => inDistrict(district, async () => {
    await pause();
    const first = (await wrapper.getSharedSetting(db, 'classSchedule')).data().from;
    await pause();
    return [first, (await wrapper.getSharedSetting(db, 'courseProfiles')).data().from];
  });
  const [a, b] = await withSwitches(ON, () => Promise.all([read('district-a'), read('district-b')]));
  assert.deepEqual(a, ['districts/district-a/settings/classSchedule', 'districts/district-a/settings/courseProfiles']);
  assert.deepEqual(b, ['districts/district-b/settings/classSchedule', 'districts/district-b/settings/courseProfiles']);
});

test('DUAL WRITE ON: one batch of the district\'s copy and the shared document, with the very value and options', async () => {
  await wrapper.sharedSettingsBound();
  const value = { mode: 'live' };
  for (const [name, options, own, shared] of [
    ['familyMessaging', { merge: true }, `districts/${CURRENT}/status/familyMessaging`, 'disciplineStatus/familyMessaging'],
    ['teamsNotices', undefined, `districts/${CURRENT}/status/teamsNotices`, 'disciplineStatus/teamsNotices'],
    ['disciplineForm', { merge: true }, `districts/${CURRENT}/status/disciplineForm`, 'disciplineStatus/form'],
  ]) {
    const db = recordingDb();
    const args = options ? [value, options] : [value];
    // eslint-disable-next-line no-await-in-loop
    const answer = await withSwitches(ON, () => wrapper.setSharedSetting(db, name, ...args));
    assert.equal(answer, `wrote ${own}`, 'the district\'s write result is the answer');
    assert.deepEqual(db.reads(), [['batch.set', own, args], ['batch.set', shared, args], ['commit', [own, shared]]], `${name}: one batch, nothing written alone`);
    const [first, second] = db.reads();
    assert.ok(first[2][0] === value && second[2][0] === value, 'the very value, both places');
    if (options) assert.ok(first[2][1] === options && second[2][1] === options, 'the very options, both places');
  }
});

test('DUAL WRITE ON: a failed batch is the write\'s failure, and nothing is written alone', async () => {
  await wrapper.sharedSettingsBound();
  const refused = new Error('unavailable');
  const db = recordingDb({ failCommit: refused });
  const { lines } = await logged(() => withSwitches(ON, () => assert.rejects(
    wrapper.setSharedSetting(db, 'teamsNotices', { mode: 'off' }), (error) => error === refused,
  )));
  assert.deepEqual(db.reads().filter(([kind]) => kind === 'set'), [], 'no write outside the batch');
  assert.deepEqual(lines.error, [], 'the caller has the error; nothing else is logged');
});

test('BOTH ON: any other district\'s write goes to its own copy alone, with the very value and options; the shared one is not its to change', async () => {
  await wrapper.sharedSettingsBound();
  const value = { mode: 'live' };
  for (const [name, options] of [['familyMessaging', { merge: true }], ['teamsNotices', undefined], ['disciplineForm', { merge: true }]]) {
    const db = recordingDb();
    const args = options ? [value, options] : [value];
    // eslint-disable-next-line no-await-in-loop
    const answer = await withSwitches(ON, () => inDistrict('district-a', () => wrapper.setSharedSetting(db, name, ...args)));
    const own = `districts/district-a/status/${name}`;
    assert.equal(answer, `wrote ${own}`);
    assert.deepEqual(db.reads(), [['set', own, args]], name);
    assert.ok(db.reads()[0][2][0] === value, 'the very value');
  }
});

test('the read switch counts only with the dual write on: a district\'s copy that writes do not reach would go stale', async () => {
  await wrapper.sharedSettingsBound();
  // Read on, dual write off (set off explicitly: it ships on): the combination is not possible. Every read and
  // write is today's.
  const db = recordingDb();
  await withSwitches({ readDistrictSettings: true, dualWriteDistrictSettings: false, requestDistrictFromAccount: true }, () => inDistrict('district-a', async () => {
    await wrapper.getSharedSetting(db, 'classSchedule');
    await wrapper.txGetSharedSetting(db, db.transaction, 'teamsNotices');
    await wrapper.setSharedSetting(db, 'teamsNotices', { mode: 'off' });
  }));
  assert.deepEqual(db.reads(), [['get', 'settings/classSchedule', []], ['tx.get', 'disciplineStatus/teamsNotices', []], ['set', 'disciplineStatus/teamsNotices', [{ mode: 'off' }]]],
    'read on alone: the shared documents only, as if both were off');
  // Dual write on, read off: writes reach both (the copies are kept current before anyone reads them); reads the shared document.
  const db2 = recordingDb();
  await withSwitches({ readDistrictSettings: false, dualWriteDistrictSettings: true, requestDistrictFromAccount: true }, () => inDistrict('district-a', async () => {
    await wrapper.getSharedSetting(db2, 'classSchedule');
    await wrapper.txGetSharedSetting(db2, db2.transaction, 'teamsNotices');
    await wrapper.setSharedSetting(db2, 'teamsNotices', { mode: 'off' });
  }));
  assert.deepEqual(db2.reads(), [
    ['get', 'settings/classSchedule', []], ['tx.get', 'disciplineStatus/teamsNotices', []],
    ['batch.set', 'districts/district-a/status/teamsNotices', [{ mode: 'off' }]], ['batch.set', 'disciplineStatus/teamsNotices', [{ mode: 'off' }]],
    ['commit', ['districts/district-a/status/teamsNotices', 'disciplineStatus/teamsNotices']],
  ], 'dual write on, read off: reads the shared document, writes both');
});

test('the settings module learns the district from requestDistrict() alone, and wraps nothing', () => {
  const code = executableSource(readFileSync(path.join(root, 'functions/lib/sharedSettings.js'), 'utf8'));
  assert.doesNotMatch(code, /districtRequest|districtGuard|withCallerDistrict|withRecordDistrict|withEachDistrict|callerDistrictId/);
  assert.match(code, /requestDistrict\(\)/);
});

// ---------------------------------------------------------------------------------------------------------
// The stores that reach the shared module directly are loaded after the server has bound it.
// ---------------------------------------------------------------------------------------------------------

/** The shared modules whose static imports reach sharedSettingsDocs.mjs. */
const modulesReachingSettings = () => {
  const directory = path.join(root, 'functions/shared');
  const files = readdirSync(directory).filter((name) => name.endsWith('.mjs'));
  const imports = Object.fromEntries(files.map((name) => [name, [...readFileSync(path.join(directory, name), 'utf8')
    .matchAll(/^\s*(?:import|export)\s[^;]*?from\s+["']\.\/([\w.]+\.mjs)["']/gm)].map((match) => match[1])]));
  const reaching = new Set(['sharedSettingsDocs.mjs']);
  for (let grew = true; grew;) {
    grew = false;
    for (const name of files) if (!reaching.has(name) && imports[name].some((dependency) => reaching.has(dependency))) { reaching.add(name); grew = true; }
  }
  reaching.delete('sharedSettingsDocs.mjs');
  return reaching;
};

test('every server loader of a store that reaches the settings awaits the binding before it imports', () => {
  const reaching = modulesReachingSettings();
  assert.deepEqual([...reaching].sort(), ['classChoicesStore.mjs', 'latePassStore.mjs', 'myTeamsPassFacts.mjs', 'rewardActionStore.mjs']);
  const loaders = [];
  for (const full of serverFiles()) {
    const file = path.relative(root, full);
    if (file.startsWith('functions/shared/')) continue;
    const code = executableSource(readFileSync(full, 'utf8'));
    for (const match of code.matchAll(/import\(\s*["'](?:\.\.?\/)+shared\/([\w.]+\.mjs)["']\s*\)/g)) {
      if (!reaching.has(match[1])) continue;
      loaders.push(`${file} ${match[1]}`);
      // The loader's own body, from its `if (!…)` guard to the import, awaits the binding.
      const before = code.slice(code.lastIndexOf('if (!', match.index), match.index);
      assert.match(before, /sharedSettingsBound\(\)/, `${file} loads ${match[1]} before the server has bound the shared settings`);
    }
    assert.doesNotMatch(code, /require\([^)]*shared\/(?:classChoicesStore|latePassStore|rewardActionStore|myTeamsPassFacts)\.mjs/, `${file}: loaded only by import()`);
  }
  assert.deepEqual(loaders.sort(), [
    'functions/lib/latePassFacts.js latePassStore.mjs',
    'functions/lib/latePassSteps.js latePassStore.mjs',
    'functions/lib/latePassSteps.js myTeamsPassFacts.mjs',
    'functions/rewardsFunctions.js latePassStore.mjs',
    'functions/rewardsFunctions.js rewardActionStore.mjs',
    'functions/teachingSettingsFunctions.js classChoicesStore.mjs',
  ]);
});

test('loaded through its server loader, a store reads a district\'s own copy when the switch is on (a fresh process)', () => {
  for (const [loaderFile, loader] of [['functions/lib/latePassFacts.js', 'latePassModules'], ['functions/lib/latePassSteps.js', 'stepModules']]) {
    const script = `
      import { createRequire } from 'node:module';
      const require = createRequire(${JSON.stringify(path.join(root, loaderFile))});
      const loaded = await require(${JSON.stringify(path.join(root, loaderFile))}).${loader}();
      const { standInDistrictProfilesForTest, standInDistrictTenancyForTest, DISTRICT_FIELD } = await import(${JSON.stringify(path.join(root, 'functions/shared/districtTenancy.mjs'))});
      standInDistrictProfilesForTest({ 'district-a': { name: 'District district-a', shortName: 'district-a', state: 'TX' } });
      const { withRecordDistrict } = require(${JSON.stringify(path.join(root, 'functions/lib/districtRequest.js'))});
      const { sharedSettingsDocs } = await import(${JSON.stringify(path.join(root, 'functions/shared/sharedSettingsDocs.mjs'))});
      standInDistrictTenancyForTest({ readDistrictSettings: true, dualWriteDistrictSettings: true, requestDistrictFromAccount: true });
      const read = [];
      const db = { collection: (c) => ({ doc: (d) => ({ collection: (c2) => ({ doc: (d2) => ({ get: async () => { read.push([c, d, c2, d2].join('/')); return { exists: true, data: () => ({}) }; } }) }),
        get: async () => { read.push(c + '/' + d); return { exists: true, data: () => ({}) }; } }) }) };
      await withRecordDistrict('t', async () => sharedSettingsDocs(db).get('gradingPeriods'))({ data: { exists: true, data: () => ({ [DISTRICT_FIELD]: 'district-a' }) } });
      console.log(JSON.stringify({ store: typeof loaded.store.spendLatePass, read }));
    `;
    const run = spawnSync(process.execPath, ['--input-type=module', '-e', script], { cwd: root, encoding: 'utf8', timeout: 60000 });
    assert.equal(run.status, 0, run.stderr);
    assert.deepEqual(JSON.parse(run.stdout.trim().split('\n').at(-1)), { store: 'function', read: ['districts/district-a/settings/gradingPeriods'] }, loaderFile);
  }
});

// ---------------------------------------------------------------------------------------------------------
// When the read switch may be turned on (the lead, 2026-12-11).
// ---------------------------------------------------------------------------------------------------------

/**
 * Every deployed function whose run reads or writes a shared settings document (traced from the 36 references
 * to the functions that reach them, 2026-12-11). A function added that reads settings belongs here.
 */
const SETTINGS_READING_FUNCTIONS = Object.freeze([
  // Scheduled jobs and the trigger.
  'finalizeStudentResponseCheckpoints', 'publishTeamsSyncTargetsOnSchedule', 'submitDisciplineFormsOnSchedule', 'syncGradeToClassroom',
  // functions/gradingFunctions.js.
  'ingestStudentSubmissions', 'advanceSectionRecovery', 'resolveHeldSectionRecovery', 'loadMyReviewWork', 'resolveStudentPersistenceHold',
  'sweepStudentResponseCheckpoints', 'getStudentPersistenceRecoveryReport', 'applyWorkspaceDraftRecovery', 'reviewLateAnswers', 'getMyTeamsGrades',
  'getClassTeamsOutlook', 'getStudentTeamsGrades', 'familyOutreach',
  // functions/testCycleFunctions.js (through readBellSchedule).
  'startSecureExamSession', 'issueSecureExamQuestion', 'saveSecureExamDraft', 'submitSecureExamResponse', 'finalizeSecureExam',
  'getStudentTestCycle', 'issueTestCycleCorrectionQuestion', 'teacherTestCycleAction', 'listTeacherTestCycleRecords',
  'updateTestCycleAvailability', 'runTestCycleBulkAction',
  // Already under the wrapper when traced.
  'commitAssignmentContentUpgrade', 'commitTeacherQuestionRepair', 'repairCollapsedQuestions', 'migrateClassesFromPeriods', 'listDisciplineIncidents',
  'submitDisciplineFormsNow', 'queueFamilyMessages', 'resolveFamilyMessage', 'familyMessageOutbox', 'setFamilyMessagingMode',
  'startMyMathPathSession', 'issueNextQuestion', 'resolveWeeklyPathGoalSnapshot', 'redeemPracticePass', 'checkPracticePassUse',
  'checkLatePassUse', 'useLatePass', 'getLatePassClassSummary', 'prepareTeamsNotices', 'queueTeamsNotices', 'resolveTeamsNotice',
  'teamsNoticeOutbox', 'setTeamsNoticeSwitch',
  // One class's pacing, weekly Path goal or skill choices.
  'teachingSettings',
]);

/** Whether a function's handler runs under the request wrapper, given its own name (read from its code). */
const wrappedAs = (name, declaration) => new RegExp(`\\b(?:withCallerDistrict|withRecordDistrict|withEachDistrict)\\(\\s*["']${name}["']`)
  .test(executableSource(declaration));
const runsUnderWrapper = (name) => wrappedAs(name, functionsDeclarationAsWritten(name));

/** Why readDistrictSettings may not be on with these switches and these functions outside the wrapper; [] when it may. */
export const settingsReadSwitchProblems = (switches, unwrapped) => {
  if (switches.readDistrictSettings !== true) return [];
  const problems = [];
  if (switches.requestDistrictFromAccount !== true) problems.push('requestDistrictFromAccount is off: every request would read the current district\'s copy');
  if (unwrapped.length) problems.push(`${unwrapped.length} function(s) that read settings run outside the request wrapper: ${unwrapped.join(', ')}`);
  return problems;
};

test('the read switch may be on only after requestDistrictFromAccount, and only when every function that reads settings runs under the wrapper', () => {
  const deployed = new Set(listDeployableFunctions().functions.map(({ name }) => name));
  assert.deepEqual(SETTINGS_READING_FUNCTIONS.filter((name) => !deployed.has(name)), [], 'each is a deployed function');
  assert.equal(new Set(SETTINGS_READING_FUNCTIONS).size, SETTINGS_READING_FUNCTIONS.length);
  const unwrapped = SETTINGS_READING_FUNCTIONS.filter((name) => !runsUnderWrapper(name));
  console.log(`Functions that read shared settings: ${SETTINGS_READING_FUNCTIONS.length}; not yet under the request wrapper: ${unwrapped.length}.`);
  // Every one runs under the wrapper since gradingFunctions.js and testCycleFunctions.js were wrapped (2026-12-11).
  assert.deepEqual(unwrapped, [], 'every function that reads settings runs under the request wrapper');
  // The reading of the code tells the two kinds apart: each declaration with the wrapper taken out reads as unwrapped.
  assert.deepEqual(SETTINGS_READING_FUNCTIONS.filter((name) => wrappedAs(name, withoutDistrictRequest(functionsDeclarationAsWritten(name)))), [], 'the reading finds the unwrapped kind too');
  assert.deepEqual(settingsReadSwitchProblems(DISTRICT_TENANCY, unwrapped), [], 'readDistrictSettings is on too early');
  // The check itself.
  assert.deepEqual(settingsReadSwitchProblems({ readDistrictSettings: false }, ['x']), []);
  assert.equal(settingsReadSwitchProblems({ readDistrictSettings: true, requestDistrictFromAccount: true }, []).length, 0);
  assert.match(settingsReadSwitchProblems({ readDistrictSettings: true, requestDistrictFromAccount: false }, []).join(), /requestDistrictFromAccount is off/);
  assert.match(settingsReadSwitchProblems({ readDistrictSettings: true, requestDistrictFromAccount: true }, ['a', 'b']).join(), /2 function\(s\) .*a, b/);
});
