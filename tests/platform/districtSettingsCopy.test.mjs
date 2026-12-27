// THE SETTINGS COPY TOOL, WITHOUT A DATABASE (scripts/copy-district-settings.mjs;
// scripts/lib/districtSettingsCopy.mjs). The emulator suite,
// tests/integration/districtSettingsCopy/, runs the copy itself; this holds
// what needs no database:
//
//   - the ten copies are exactly the documents and paths the design and
//     functions/shared/sharedSettingsDocs.mjs name, and serverGrading is not one;
//   - a document's hash is its values', the same for the same values in any
//     order, and different for any change, a date's kind included;
//   - nothing is written, or even read, without every part of the command typed.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { DISTRICT_SETTINGS_PLACES, SHARED_SETTINGS_NAMES, SharedSettingsError, districtSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';
import { compareSentence, differingFields, documentHash, readSettingsCopyPlan, settingsCopyDocuments, typedProblems } from '../../scripts/lib/districtSettingsCopy.mjs';
import { DISTRICT_SETTINGS_DOCS, PLATFORM_SETTINGS_DOCS } from './tenancy/tenancyInventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('the ten copies are the design\'s: seven settings and three status documents, each to the district\'s own place', () => {
  assert.deepEqual(settingsCopyDocuments('made-up-district'), [
    { name: 'classSchedule', from: 'settings/classSchedule', to: 'districts/made-up-district/settings/classSchedule' },
    { name: 'gradingPeriods', from: 'settings/gradingPeriods', to: 'districts/made-up-district/settings/gradingPeriods' },
    { name: 'courseProfiles', from: 'settings/courseProfiles', to: 'districts/made-up-district/settings/courseProfiles' },
    { name: 'assignmentFolders', from: 'settings/assignmentFolders', to: 'districts/made-up-district/settings/assignmentFolders' },
    { name: 'classPacing', from: 'settings/classPacing', to: 'districts/made-up-district/settings/classPacing' },
    { name: 'weeklyPathGoals', from: 'settings/weeklyPathGoals', to: 'districts/made-up-district/settings/weeklyPathGoals' },
    { name: 'skillOverrides', from: 'settings/skillOverrides', to: 'districts/made-up-district/settings/skillOverrides' },
    { name: 'disciplineForm', from: 'disciplineStatus/form', to: 'districts/made-up-district/status/disciplineForm' },
    { name: 'familyMessaging', from: 'disciplineStatus/familyMessaging', to: 'districts/made-up-district/status/familyMessaging' },
    { name: 'teamsNotices', from: 'disciplineStatus/teamsNotices', to: 'districts/made-up-district/status/teamsNotices' },
  ]);
  // Every shared document but the platform's own (P3) has a place; the settings among them are the inventory's.
  assert.deepEqual(Object.keys(DISTRICT_SETTINGS_PLACES).sort(), SHARED_SETTINGS_NAMES.filter((name) => !PLATFORM_SETTINGS_DOCS.includes(name)).sort());
  assert.deepEqual(Object.keys(DISTRICT_SETTINGS_PLACES).filter((name) => DISTRICT_SETTINGS_PLACES[name] === 'settings').sort(), [...DISTRICT_SETTINGS_DOCS].sort());
  assert.ok(Object.isFrozen(DISTRICT_SETTINGS_PLACES));
  // The policy beside the copies is never one of them.
  assert.ok(settingsCopyDocuments('made-up-district').every(({ to }) => !to.endsWith('/policy')));
});

test('a district id is the district record\'s kind, and only the ten have a place', () => {
  for (const id of ['a', 'tx-desoto', 'district-2']) assert.equal(districtSettingsPath(id, 'classSchedule')[1], id);
  for (const id of ['', 'Upper', 'two words', 'a/b', '-lead', 'trail-', 'double--hyphen', 7, null, undefined]) {
    assert.throws(() => districtSettingsPath(id, 'classSchedule'), SharedSettingsError, String(id));
  }
  for (const name of ['serverGrading', 'policy', 'form', '', 'constructor', undefined]) {
    assert.throws(() => districtSettingsPath('a', name), SharedSettingsError, String(name));
  }
});

test('a document\'s hash is its values\': any order the same, any change different, a missing document none', () => {
  const when = new Date('2026-12-01T15:00:00.000Z');
  const one = documentHash({ a: 1, b: { c: [1, 2], d: 'x' }, at: when });
  assert.match(one, /^[0-9a-f]{64}$/);
  assert.equal(documentHash({ at: new Date(when), b: { d: 'x', c: [1, 2] }, a: 1 }), one, 'the order of fields does not matter');
  assert.notEqual(documentHash({ a: 1, b: { c: [2, 1], d: 'x' }, at: when }), one, 'the order of a list does');
  assert.notEqual(documentHash({ a: 2, b: { c: [1, 2], d: 'x' }, at: when }), one);
  assert.notEqual(documentHash({ a: 1, b: { c: [1, 2], d: 'x' }, at: when.toISOString() }), one, 'a date is not its text');
  assert.notEqual(documentHash({ a: 1, b: { c: [1, 2], d: 'x' }, at: when, extra: null }), one, 'an added field, even empty');
  assert.equal(documentHash(null), null);
  assert.equal(documentHash(undefined), null);
});

test('the fields that differ are named, never their values', () => {
  assert.deepEqual(differingFields({ a: 1, b: { c: 1 }, same: 'x' }, { a: 2, b: { c: 1 }, same: 'x', added: true }), ['a', 'added']);
  assert.deepEqual(differingFields({ a: 1 }, { a: 1 }), []);
});

test('an --execute is refused, with every reason, until every part is typed', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'settings-copy-typed-'));
  const full = { project: 'p', confirmProject: 'p', district: 'a', plan: 'f'.repeat(64), operator: 'A Person', outDir: path.join(out, 'new') };
  try {
    assert.deepEqual(typedProblems(full), []);
    assert.match(typedProblems({ ...full, confirmProject: 'q' }).join(), /--confirm-project must repeat --project exactly/);
    assert.match(typedProblems({ ...full, confirmProject: undefined }).join(), /--confirm-project must repeat/);
    assert.match(typedProblems({ ...full, district: '' }).join(), /--district <id> is needed/);
    assert.match(typedProblems({ ...full, district: 'Not An Id' }).join(), /is not a district id/);
    assert.match(typedProblems({ ...full, plan: '' }).join(), /--plan <fingerprint> is needed/);
    assert.match(typedProblems({ ...full, operator: ' ' }).join(), /--operator/);
    assert.match(typedProblems({ ...full, outDir: '' }).join(), /--out <new-directory> is needed/);
    fs.writeFileSync(path.join(out, 'a report'), 'x');
    assert.match(typedProblems({ ...full, outDir: out }).join(), /is not empty/);
    assert.equal(typedProblems({}).length, 5, 'every reason at once');
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

// The script itself, in the forms that open no database. No emulator is set, so a form that tried to read
// would fail on credentials; each of these answers first.
const script = (...args) => {
  const environment = { ...process.env };
  delete environment.FIRESTORE_EMULATOR_HOST;
  return spawnSync(process.execPath, ['scripts/copy-district-settings.mjs', ...args], { cwd: root, encoding: 'utf8', env: environment });
};

test('with no project the script lists the ten copies and opens no database', () => {
  const run = script();
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /THE TEN COPIES\. No database was opened\./);
  assert.match(run.stdout, /disciplineStatus\/form +-> districts\/\{district\}\/status\/disciplineForm/);
  assert.match(run.stdout, /settings\/serverGrading is not copied/);
  assert.equal(run.stdout.match(/ -> districts\//g).length, 10);
  assert.match(script('--district', 'made-up-district').stdout, /settings\/classPacing +-> districts\/made-up-district\/settings\/classPacing/);
});

test('a command missing any part reads nothing and writes nothing (exit 2)', () => {
  const cases = [
    [['--execute', '--project', 'p', '--district', 'a', '--plan', 'f', '--operator', 'A', '--out', '/nonexistent-dir-x'], /--confirm-project must repeat --project exactly/],
    [['--execute', '--project', 'p', '--confirm-project', 'p', '--plan', 'f', '--operator', 'A', '--out', '/nonexistent-dir-x'], /--district <id> is needed/],
    [['--execute', '--project', 'p', '--confirm-project', 'p', '--district', 'a', '--operator', 'A', '--out', '/nonexistent-dir-x'], /--plan <fingerprint> is needed/],
    [['--project', 'p'], /--district <id> is needed with --project/],
    [['--overwrite'], /--overwrite: only with --execute/],
    [['--project', 'p', '--district', 'a', '--plan', 'f'], /--plan: only with --execute/],
    [['--district', 'Not_An_Id'], /is not a district id/],
    [['--exceute'], /Unknown argument "--exceute"/],
  ];
  for (const [args, reason] of cases) {
    const run = script(...args);
    assert.equal(run.status, 2, `${args.join(' ')}: ${run.stdout}${run.stderr}`);
    assert.match(run.stderr, reason, args.join(' '));
    assert.doesNotMatch(run.stdout, /DRY RUN|EMULATOR|COPIED/);
  }
});

test('the plan fingerprint holds the project: the same documents, read for another project, are another plan (audit finding 12)', async () => {
  const snapshot = (data) => ({ exists: data !== null, data: () => data });
  const db = { doc: (place) => ({ path: place }), getAll: async (...refs) => refs.map((ref) => snapshot(ref.path.startsWith('settings/') ? { made: 'up' } : null)) };
  const one = await readSettingsCopyPlan({ db, district: 'made-up-isd', project: 'demo-a' });
  assert.match(one.fingerprint, /^[0-9a-f]{64}$/);
  assert.equal((await readSettingsCopyPlan({ db, district: 'made-up-isd', project: 'demo-a' })).fingerprint, one.fingerprint, 'the same project, the same plan');
  assert.notEqual((await readSettingsCopyPlan({ db, district: 'made-up-isd', project: 'demo-b' })).fingerprint, one.fingerprint, 'another project, another plan');
});

test('the compare says "Nothing differs" only when nothing is left to copy, none differs, and no copy stands where the shared document is gone', async () => {
  const snapshot = (data) => ({ exists: data !== undefined, data: () => data });
  const planOf = (documents) => readSettingsCopyPlan({ db: { doc: (place) => ({ path: place }), getAll: async (...refs) => refs.map((ref) => snapshot(documents[ref.path])) }, district: 'made-up-isd', project: 'demo-a' });
  const said = async (documents) => compareSentence((await planOf(documents)).entries);
  const OWN = 'districts/made-up-isd/settings/classSchedule';
  assert.equal(await said({}), 'Nothing differs.', 'neither place has any');
  assert.equal(await said({ 'settings/classSchedule': { a: 1 }, [OWN]: { a: 1 } }), 'Nothing differs.');
  assert.equal(await said({ 'settings/classSchedule': { a: 1 } }), 'SOMETHING DIFFERS: not copied: classSchedule.');
  assert.equal(await said({ 'settings/classSchedule': { a: 1 }, [OWN]: { a: 2 }, 'settings/classPacing': { b: 1 } }), 'SOMETHING DIFFERS: not copied: classPacing; differ: classSchedule.');
  assert.equal(await said({ [OWN]: { a: 1 } }), 'SOMETHING DIFFERS: copied, and the shared document is gone: classSchedule.');
});
