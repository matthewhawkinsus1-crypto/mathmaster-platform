// STEP 3 OF THE SETTINGS MOVE, THE SERVER'S HALF, BEHIND TWO SWITCHES THAT ARE OFF
// (functions/shared/sharedSettingsDocs.mjs, functions/lib/sharedSettings.js;
// docs/plans/2026-12-10-district-settings-per-district-design.md, migration steps 2 and 4).
//
// Proven here, against a recording stand-in for the database:
//   - SWITCHES OFF, NOTHING CHANGES: every reference the server makes to a shared settings document (found by
//     reading the server's code, and pinned) is RUN, the way that reference makes it, and its calls on the
//     database are exactly today's, call for call and argument for argument, with the same answer: as shipped
//     (the switches absent), with the switches set false, inside a district's request and outside one.
//   - Switches on but no district known (outside a request, or a sign-in naming a district the platform does
//     not have), and serverGrading always: today's calls again.
//   - SWITCHES ON (through the test hook): a district's request reads its own copy; a district with no copy
//     reads the shared document and the fall-back is logged (the district and the document, never a person);
//     a write goes to the district's copy first, then the shared one; a failed district write is the write's
//     failure and the shared one is not tried; a failed shared write is logged and not undone; two districts'
//     requests at once each reach their own; each switch does only its own half.
//   - The stores that reach the shared module directly (latePassStore, rewardActionStore, myTeamsPassFacts)
//     are loaded only after the server has bound it.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { sharedSettingsDocs, sharedSettingsPath, DISTRICT_SETTINGS_PLACES } from '../../functions/shared/sharedSettingsDocs.mjs';
import { DISTRICT_FIELD, districtTenancy, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const serverRequire = createRequire(path.join(root, 'functions/lib/sharedSettings.js'));
const wrapper = serverRequire('./sharedSettings.js');
const { withCallerDistrict, withRecordDistrict } = serverRequire('./districtRequest.js');
const logger = serverRequire('firebase-functions/logger');

// ---------------------------------------------------------------------------------------------------------
// The recording database.
// ---------------------------------------------------------------------------------------------------------

/**
 * Records every call and its arguments. `present(path)` says whether a document exists; `failSet(path)` gives
 * the error its write fails with, or nothing.
 */
const recordingDb = ({ present = () => true, failSet = () => null } = {}) => {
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
  return { calls, transaction, collection, reads: () => calls.filter(([kind]) => kind === 'get' || kind === 'tx.get' || kind === 'set') };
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
  assert.equal(found.length, 36);
  for (const line of found) assert.doesNotThrow(() => sharedSettingsPath(line.split(' ')[2]), line);
});

test('SWITCHES OFF: every server reference makes exactly today\'s calls and gets today\'s answer', async () => {
  await wrapper.sharedSettingsBound();
  assert.notEqual(districtTenancy().readDistrictSettings, true, 'shipped off');
  assert.notEqual(districtTenancy().dualWriteDistrictSettings, true, 'shipped off');
  const conditions = [
    ['as shipped, in a district\'s request', (run) => inDistrict('district-a', run)],
    ['as shipped, outside any request', (run) => run()],
    ['set false, in a district\'s request', (run) => withSwitches({ readDistrictSettings: false, dualWriteDistrictSettings: false }, () => inDistrict('district-a', run))],
    ['set false, a signed-in caller', (run) => withSwitches({ readDistrictSettings: false, dualWriteDistrictSettings: false }, () => signedInTo('district-a', run))],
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
});

test('switches ON but no district known, and serverGrading always: today\'s calls', async () => {
  await wrapper.sharedSettingsBound();
  const on = { readDistrictSettings: true, dualWriteDistrictSettings: true };
  const conditions = [
    ['outside any request', (run) => run()],
    ['a sign-in naming a district the platform does not have', (run) => signedInTo('no-such-district', run)],
  ];
  for (const reference of serverReferences()) {
    const cases = reference.name === 'serverGrading' ? [...conditions, ['serverGrading in a district\'s request', (run) => inDistrict('district-a', run)]] : conditions;
    for (const [condition, around] of cases) {
      const db = recordingDb();
      // eslint-disable-next-line no-await-in-loop
      const { lines, result: { args } } = await logged(() => withSwitches(on, () => around(() => runReference(reference, db))));
      assert.deepEqual(db.calls, todaysCalls({ ...reference, args }), `${label(reference)}, ${condition}`);
      assert.deepEqual(lines.info.concat(lines.error), [], 'nothing logged');
    }
  }
  assert.equal(Object.hasOwn(DISTRICT_SETTINGS_PLACES, 'serverGrading'), false, 'the platform\'s (P3)');
});

// ---------------------------------------------------------------------------------------------------------
// Switches on: a district's own copy.
// ---------------------------------------------------------------------------------------------------------

const ON = { readDistrictSettings: true, dualWriteDistrictSettings: true };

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

test('READ ON: a district with no copy reads the shared document, and the fall-back is logged with the district and document only', async () => {
  await wrapper.sharedSettingsBound();
  const db = recordingDb({ present: (where) => !where.startsWith('districts/') });
  const { lines, result } = await logged(() => withSwitches(ON, () => inDistrict('district-b', async () => [
    (await wrapper.getSharedSetting(db, 'gradingPeriods')).data(),
    (await wrapper.txGetSharedSetting(db, db.transaction, 'familyMessaging')).data(),
  ])));
  assert.deepEqual(result, [{ from: 'settings/gradingPeriods' }, { from: 'disciplineStatus/familyMessaging' }]);
  assert.deepEqual(db.reads(), [
    ['get', 'districts/district-b/settings/gradingPeriods', []], ['get', 'settings/gradingPeriods', []],
    ['tx.get', 'districts/district-b/status/familyMessaging', []], ['tx.get', 'disciplineStatus/familyMessaging', []],
  ], 'its own copy first, then the shared one');
  assert.deepEqual(lines.info.map(([, details]) => details), [
    { event: 'sharedSettingsFallback', district: 'district-b', document: 'gradingPeriods', request: 'settingsStep3Test' },
    { event: 'sharedSettingsFallback', district: 'district-b', document: 'familyMessaging', request: 'settingsStep3Test' },
  ], 'the district, the document and the request\'s name: never a person');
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

test('DUAL WRITE ON: the district\'s copy first, then the shared document, with the very value and options', async () => {
  await wrapper.sharedSettingsBound();
  const value = { mode: 'live' };
  for (const [name, options, own, shared] of [
    ['familyMessaging', { merge: true }, 'districts/district-a/status/familyMessaging', 'disciplineStatus/familyMessaging'],
    ['teamsNotices', undefined, 'districts/district-a/status/teamsNotices', 'disciplineStatus/teamsNotices'],
    ['disciplineForm', { merge: true }, 'districts/district-a/status/disciplineForm', 'disciplineStatus/form'],
  ]) {
    const db = recordingDb();
    const args = options ? [value, options] : [value];
    // eslint-disable-next-line no-await-in-loop
    const answer = await withSwitches(ON, () => inDistrict('district-a', () => wrapper.setSharedSetting(db, name, ...args)));
    assert.equal(answer, `wrote ${own}`, 'the district\'s write is the answer');
    assert.deepEqual(db.reads(), [['set', own, args], ['set', shared, args]], name);
    const [first, second] = db.reads();
    assert.ok(first[2][0] === value && second[2][0] === value, 'the very value, both places');
    if (options) assert.ok(first[2][1] === options && second[2][1] === options, 'the very options, both places');
  }
});

test('DUAL WRITE ON: a failed district write is the write\'s failure, and the shared document is not written', async () => {
  await wrapper.sharedSettingsBound();
  const refused = new Error('permission-denied');
  const db = recordingDb({ failSet: (where) => (where.startsWith('districts/') ? refused : null) });
  const { lines } = await logged(() => withSwitches(ON, () => inDistrict('district-a', () => assert.rejects(
    wrapper.setSharedSetting(db, 'teamsNotices', { mode: 'off' }), (error) => error === refused,
  ))));
  assert.deepEqual(db.reads(), [['set', 'districts/district-a/status/teamsNotices', [{ mode: 'off' }]]]);
  assert.deepEqual(lines.error, [], 'the caller has the error; nothing else is logged');
});

test('DUAL WRITE ON: a failed shared write is logged and not undone; the write answers as written', async () => {
  await wrapper.sharedSettingsBound();
  const db = recordingDb({ failSet: (where) => (where.startsWith('disciplineStatus/') ? new Error('unavailable') : null) });
  const { lines, result } = await logged(() => withSwitches(ON, () => inDistrict('district-a', () => wrapper.setSharedSetting(db, 'familyMessaging', { on: true }, { merge: true }))));
  assert.equal(result, 'wrote districts/district-a/status/familyMessaging');
  assert.deepEqual(db.reads().map(([kind, where]) => [kind, where]), [['set', 'districts/district-a/status/familyMessaging'], ['set', 'disciplineStatus/familyMessaging']], 'nothing written back or deleted');
  assert.deepEqual(lines.error.map(([, details]) => details), [{
    event: 'sharedSettingsSharedWriteFailed', district: 'district-a', document: 'familyMessaging', request: 'settingsStep3Test', error: 'unavailable',
  }]);
});

test('each switch does only its own half', async () => {
  await wrapper.sharedSettingsBound();
  const db = recordingDb();
  await withSwitches({ readDistrictSettings: true, dualWriteDistrictSettings: false }, () => inDistrict('district-a', async () => {
    await wrapper.setSharedSetting(db, 'teamsNotices', { mode: 'off' });
  }));
  assert.deepEqual(db.reads(), [['set', 'disciplineStatus/teamsNotices', [{ mode: 'off' }]]], 'read on, dual write off: the shared document only');
  const db2 = recordingDb();
  await withSwitches({ readDistrictSettings: false, dualWriteDistrictSettings: true }, () => inDistrict('district-a', async () => {
    await wrapper.getSharedSetting(db2, 'classSchedule');
    await wrapper.txGetSharedSetting(db2, db2.transaction, 'teamsNotices');
  }));
  assert.deepEqual(db2.reads(), [['get', 'settings/classSchedule', []], ['tx.get', 'disciplineStatus/teamsNotices', []]], 'dual write on, read off: reads the shared document');
});

test('the district of the request is learned in one place, from the request context', () => {
  const { requestDistrictOf } = wrapper;
  assert.equal(requestDistrictOf(null), null);
  assert.equal(requestDistrictOf({ district: 'district-a', name: 'x', unknownDistrict: false }), 'district-a');
  assert.equal(requestDistrictOf({ district: null, name: 'x', unknownDistrict: true }), null);
  assert.equal(requestDistrictOf({ district: 'district-a', name: 'x', unknownDistrict: true }), null, 'an unknown district is never read as one');
  assert.equal(requestDistrictOf({ district: '', name: 'x', unknownDistrict: false }), null);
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
  assert.deepEqual([...reaching].sort(), ['latePassStore.mjs', 'myTeamsPassFacts.mjs', 'rewardActionStore.mjs']);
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
    assert.doesNotMatch(code, /require\([^)]*shared\/(?:latePassStore|rewardActionStore|myTeamsPassFacts)\.mjs/, `${file}: loaded only by import()`);
  }
  assert.deepEqual(loaders.sort(), [
    'functions/lib/latePassFacts.js latePassStore.mjs',
    'functions/lib/latePassSteps.js latePassStore.mjs',
    'functions/lib/latePassSteps.js myTeamsPassFacts.mjs',
    'functions/rewardsFunctions.js latePassStore.mjs',
    'functions/rewardsFunctions.js rewardActionStore.mjs',
  ]);
});

test('loaded through its server loader, a store reads a district\'s own copy when the switch is on (a fresh process)', () => {
  for (const [loaderFile, loader] of [['functions/lib/latePassFacts.js', 'latePassModules'], ['functions/lib/latePassSteps.js', 'stepModules']]) {
    const script = `
      import { createRequire } from 'node:module';
      const require = createRequire(${JSON.stringify(path.join(root, loaderFile))});
      const loaded = await require(${JSON.stringify(path.join(root, loaderFile))}).${loader}();
      const { standInDistrictTenancyForTest, DISTRICT_FIELD } = await import(${JSON.stringify(path.join(root, 'functions/shared/districtTenancy.mjs'))});
      const { withRecordDistrict } = require(${JSON.stringify(path.join(root, 'functions/lib/districtRequest.js'))});
      const { sharedSettingsDocs } = await import(${JSON.stringify(path.join(root, 'functions/shared/sharedSettingsDocs.mjs'))});
      standInDistrictTenancyForTest({ readDistrictSettings: true });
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
