// A DISTRICT'S PROFILE FROM A FILE (gap 4 of the two-district rehearsal; scripts/lib/districtProfileFile.mjs,
// scripts/write-district-record.mjs --profile). The emulator suite, tests/integration/districtRecords/, runs the
// script's write; this holds the file's rules and the script's dry run and refusals, which read and write nothing.
//
//   - a sound file gives exactly the profile, and the two documents, a district of the program's own list would;
//   - every problem is reported, at once: unknown fields, missing ones, a bad id, every section's own problems,
//     a value that looks like a secret; a district the program's own list has is refused; nothing is defaulted
//     beyond what the program's own list gets;
//   - the plan fingerprint covers the file's exact contents and the aliases;
//   - the script: the dry run prints the documents, the fingerprint and the note that the record is INERT until
//     knownDistrictsFromRecords; --execute without the fingerprint, or with an old one, is refused before
//     anything is opened; --profile with --district is refused; the built-in list's dry run is unchanged.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import {
  DISTRICT_FROM_FILE_NOTE, PROFILE_FILE_OPTIONAL, PROFILE_FILE_REQUIRED, profileFilePlanFingerprint, readDistrictProfileFile,
} from '../../scripts/lib/districtProfileFile.mjs';
import { districtRecordWrites, recordPlanFingerprint, writeDistrictRecord } from '../../scripts/lib/districtRecordWriter.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FIXTURE = path.join(root, 'tests/platform/fixtures/madeUpDistrictProfile.json');
const SOUND = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
const read = (value) => readDistrictProfileFile(typeof value === 'string' ? value : JSON.stringify(value));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'district-profile-file-'));
const fileWith = (name, value) => {
  const file = path.join(work, name);
  fs.writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value, null, 2));
  return file;
};
const script = (args) => spawnSync(process.execPath, ['scripts/write-district-record.mjs', ...args], {
  cwd: root, encoding: 'utf8', env: { ...process.env, FIRESTORE_EMULATOR_HOST: '', GOOGLE_APPLICATION_CREDENTIALS: '/nonexistent' },
});

test('a sound file gives exactly the profile, and the documents, the program\'s own list would', () => {
  const { profile, problems } = read(SOUND);
  assert.deepEqual(problems, []);
  const { id, ...overrides } = SOUND;
  assert.deepEqual(profile, buildDistrictProfile(id, overrides));
  assert.ok(Object.isFrozen(profile));
  assert.deepEqual(districtRecordFromProfile(profile), districtRecordFromProfile(buildDistrictProfile(id, overrides)));
  // The fields: the four required, the profile's own sections, nothing else.
  assert.deepEqual([...PROFILE_FILE_REQUIRED], ['id', 'name', 'shortName', 'state']);
  assert.deepEqual([...PROFILE_FILE_OPTIONAL].sort(), ['features', 'gradebook', 'identity', 'rostering', 'settings', 'version']);
});

test('every problem is reported at once, and nothing is guessed', () => {
  const { profile, problems } = read({ id: 'Bad Id', name: '', state: 3, extra: 1, aliases: ['x'], features: { nope: true }, settings: { apiKey: 'x' } });
  assert.equal(profile, null);
  for (const expected of [
    /Unknown field "aliases"/, /Unknown field "extra"/, /^name is required/, /^shortName is required/, /^state is required/,
    /Unknown setting "apiKey"/, /Unknown feature switch "nope"/, /"Bad Id" is not a district id/,
  ]) assert.ok(problems.some((problem) => expected.test(problem)), `${expected} in ${JSON.stringify(problems, null, 1)}`);
  // One section's problem does not hide another's, nor the record's own (a value that looks like a secret).
  const two = read({ ...SOUND, gradebook: { adapter: 'none', name: 'X' }, identity: { secretToken: 'abc' } }).problems;
  assert.equal(two.length, 2, JSON.stringify(two));
  assert.match(two[0], /gradebook\.name must be empty/);
  assert.match(two[1], /connectors\.identity\.secretToken looks like a secret/);
  assert.match(read({ ...SOUND, identity: { clientSecret: 'abc' } }).problems.join(), /clientSecret looks like a secret/);
  // A profile that builds is still not handed back while the file has any problem.
  assert.equal(read({ ...SOUND, extra: 1 }).profile, null, 'an unknown field');
  assert.equal(read({ ...SOUND, id: resolveDistrictProfile().id }).profile, null, 'a district of the program\'s own list');
  // Not JSON, not an object.
  assert.match(read('{nope').problems[0], /^The file is not JSON/);
  assert.deepEqual(read('[]').problems, ['The file must hold one JSON object.']);
  // Nothing defaulted: each required field, left out, is a problem.
  for (const field of PROFILE_FILE_REQUIRED) {
    const { [field]: _left, ...rest } = SOUND;
    assert.ok(read(rest).problems.some((problem) => problem.startsWith(`${field} is required`)), field);
  }
});

test('a district of the program\'s own list is refused: its record comes from its checked-in profile', () => {
  const current = resolveDistrictProfile();
  const { problems } = read({ id: current.id, name: 'Anything', shortName: 'Any', state: 'TX' });
  assert.equal(problems.length, 1);
  assert.match(problems[0], new RegExp(`"${current.id}" is in the program's own list: .*--district ${current.id}`));
});

test('the plan fingerprint covers the file\'s exact contents and the aliases', () => {
  const text = JSON.stringify(SOUND);
  const base = profileFilePlanFingerprint({ fileFingerprint: read(text).fingerprint, options: { aliases: [] } });
  assert.match(base, /^[0-9a-f]{16}$/);
  assert.equal(profileFilePlanFingerprint({ fileFingerprint: read(text).fingerprint, options: { aliases: [] } }), base, 'the same file, the same plan');
  assert.notEqual(profileFilePlanFingerprint({ fileFingerprint: read(`${text} `).fingerprint, options: { aliases: [] } }), base, 'one byte more');
  assert.notEqual(profileFilePlanFingerprint({ fileFingerprint: read(JSON.stringify({ ...SOUND, name: 'Other' })).fingerprint, options: { aliases: [] } }), base);
  assert.notEqual(profileFilePlanFingerprint({ fileFingerprint: read(text).fingerprint, options: { aliases: ['made-up'] } }), base, 'the aliases');
  // Finding 12: the project is in it; a dry run for one project is never the plan for another.
  const forProject = (project) => profileFilePlanFingerprint({ fileFingerprint: read(text).fingerprint, options: { aliases: [] }, project });
  assert.notEqual(forProject('demo-a'), forProject('demo-b'));
  assert.notEqual(forProject('demo-a'), base);
  assert.equal(forProject('demo-a'), forProject('demo-a'));
});

test('the script\'s dry run: the documents, the fingerprint and the INERT note; nothing opened', async () => {
  const dry = script(['--profile', FIXTURE, '--project', 'demo-never-opened']);
  assert.equal(dry.status, 0, dry.stderr);
  const printed = JSON.parse(dry.stdout.slice(0, dry.stdout.indexOf('\nPLAN FINGERPRINT')));
  assert.deepEqual(printed, JSON.parse(JSON.stringify(await writeDistrictRecord({ profile: read(SOUND).profile }))));
  const fingerprint = /PLAN FINGERPRINT for project demo-never-opened: ([0-9a-f]{16})/.exec(dry.stdout)[1];
  assert.equal(fingerprint, profileFilePlanFingerprint({ fileFingerprint: read(fs.readFileSync(FIXTURE, 'utf8')).fingerprint, options: { aliases: [] }, project: 'demo-never-opened' }));
  assert.ok(dry.stdout.includes(DISTRICT_FROM_FILE_NOTE), 'the record is said to be inert');
  assert.match(DISTRICT_FROM_FILE_NOTE, /INERT[\s\S]*knownDistrictsFromRecords/);
  // With an alias: another plan.
  assert.notEqual(/PLAN FINGERPRINT for project [^:]+: ([0-9a-f]{16})/.exec(script(['--profile', FIXTURE, '--project', 'demo-never-opened', '--alias', 'made-up']).stdout)[1], fingerprint);
  // Without --project: no fingerprint, and it says why.
  const noProject = script(['--profile', FIXTURE]);
  assert.doesNotMatch(noProject.stdout, /PLAN FINGERPRINT/);
  assert.match(noProject.stdout, /The plan fingerprint is for one project: run this again with --project <project-id> to get it\./);
});

test('the script\'s refusals, before anything is opened', () => {
  const bad = script(['--profile', fileWith('bad.json', { id: 'made-up-isd', name: '', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /REFUSED\. The profile file .* has 4 problem\(s\); nothing was read or written/);
  assert.match(bad.stderr, /Unknown field "extra"[\s\S]*name is required[\s\S]*shortName is required[\s\S]*state is required/);
  const both = script(['--profile', FIXTURE, '--district', 'made-up-isd']);
  assert.equal(both.status, 2);
  assert.match(both.stderr, /not both/);
  const unread = script(['--profile', path.join(work, 'missing.json')]);
  assert.equal(unread.status, 2);
  // --execute: without the dry run's fingerprint, or with one for another file, refused; the project is never opened.
  const fingerprint = /PLAN FINGERPRINT for project [^:]+: ([0-9a-f]{16})/.exec(script(['--profile', FIXTURE, '--project', 'demo-never-opened']).stdout)[1];
  // A plan made for another project is refused (finding 12).
  const elsewhere = /PLAN FINGERPRINT for project [^:]+: ([0-9a-f]{16})/.exec(script(['--profile', FIXTURE, '--project', 'demo-elsewhere']).stdout)[1];
  const keys = ['--operator', 'Pat Operator', '--out', path.join(work, 'receipt-never-written')];
  const wrongProject = script(['--profile', FIXTURE, '--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened', '--plan', elsewhere, ...keys]);
  assert.equal(wrongProject.status, 1);
  assert.match(wrongProject.stderr, /--plan does not match what would be written now/);
  const none = script(['--profile', FIXTURE, '--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened']);
  assert.equal(none.status, 2);
  assert.match(none.stderr, /--execute needs --plan <fingerprint>, the one the dry run printed\.[\s\S]*Nothing was read or written\./);
  const changed = fileWith('changed.json', { ...SOUND, name: 'Made Up ISD, renamed' });
  const old = script(['--profile', changed, '--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened', '--plan', fingerprint, ...keys]);
  assert.equal(old.status, 1);
  assert.match(old.stderr, /--plan does not match what would be written now: the file or the aliases changed since the dry run\. Run the dry run again and read it\. Nothing was read or written\.[\s\S]*INERT/);
});

test('the program\'s own list: the dry run prints its plan fingerprint too (audit finding 8), and no note', async () => {
  const dry = script(['--project', 'demo-never-opened']);
  assert.equal(dry.status, 0, dry.stderr);
  const result = await writeDistrictRecord({ profile: resolveDistrictProfile() });
  const plan = recordPlanFingerprint(result.writes, 'demo-never-opened');
  assert.match(plan, /^[0-9a-f]{16}$/);
  assert.equal(dry.stdout, `${JSON.stringify(result, null, 2)}\n\nPLAN FINGERPRINT for project demo-never-opened: ${plan}\nDry run: nothing was read or written. To write these two documents, add --execute --confirm-project demo-never-opened --plan ${plan}.\n`);
  assert.doesNotMatch(dry.stdout, /INERT|^Backend: /m);
  // The fingerprint is over exactly the two documents and the project: another alias, or another project, another plan.
  const withAlias = /PLAN FINGERPRINT for project [^:]+: ([0-9a-f]{16})/.exec(script(['--project', 'demo-never-opened', '--alias', 'made-up']).stdout)[1];
  assert.notEqual(withAlias, plan);
  assert.equal(recordPlanFingerprint(districtRecordWrites(resolveDistrictProfile(), { aliases: ['made-up'] }), 'demo-never-opened'), withAlias);
  assert.notEqual(/PLAN FINGERPRINT for project [^:]+: ([0-9a-f]{16})/.exec(script(['--project', 'demo-elsewhere']).stdout)[1], plan);
  // With no project: the documents, no fingerprint, and why.
  assert.equal(script([]).stdout, `${JSON.stringify(result, null, 2)}\n\nDry run: nothing was read or written. The plan fingerprint is for one project: run this again with --project <project-id> to get it.\n`);
});

test('the program\'s own list: --execute needs the project twice and the dry run\'s plan; an unknown argument is refused; nothing is opened', () => {
  const keys = ['--operator', 'Pat Operator', '--out', path.join(work, 'receipt-never-written')];
  const plan = /PLAN FINGERPRINT for project [^:]+: ([0-9a-f]{16})/.exec(script(['--project', 'demo-never-opened']).stdout)[1];
  const cases = [
    [['--exectue', '--project', 'demo-never-opened'], 2, /Unknown argument "--exectue"/],
    [['--execute'], 2, /--execute needs --project <project-id>, typed out\./],
    [['--execute', '--project', 'demo-never-opened', '--plan', plan], 2, /--execute needs --confirm-project <project-id>, the same project typed a second time\./],
    [['--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-openex', '--plan', plan], 2, /--execute needs --confirm-project/],
    [['--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened'], 2, /--execute needs --plan <fingerprint>/],
    [['--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened', '--plan', '0000000000000000', ...keys], 1, /--plan does not match what would be written now: the district, its profile or the aliases changed since the dry run/],
    [['--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened', '--plan', plan, '--alias', 'added-later', ...keys], 1, /--plan does not match/],
    [['--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened', '--plan', plan, '--out', path.join(work, 'receipt-x')], 2, /--execute needs --operator "<your full name>": the receipt says by whom\./],
    [['--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened', '--plan', plan, '--operator', 'Pat'], 2, /--execute needs --out <new-directory> for the receipt\./],
    [['--execute', '--project', 'demo-never-opened', '--confirm-project', 'demo-never-opened', '--plan', plan, '--operator', 'Pat', '--out', 'inside-the-repository'], 2, /is inside the repository/],
    [['--operator', 'Pat'], 2, /--operator means nothing without --execute/],
    [['--district', 'no-such-district'], 2, /No district profile for "no-such-district"\. The program's own list does not have it/],
    [['--plan', plan, '--confirm-project', 'x'], 2, /--confirm-project, --plan mean nothing without --execute/],
    [['--district', 'a', '--district', 'b'], 2, /--district was given twice/],
  ];
  for (const [args, status, refusal] of cases) {
    const run = script(args);
    assert.equal(run.status, status, `${args.join(' ')}\n${run.stdout}${run.stderr}`);
    assert.match(run.stderr, refusal, args.join(' '));
    assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, `${args.join(' ')}: nothing was opened`);
  }
  // The lead's N4: an unknown district is a plain sentence, never a stack.
  assert.doesNotMatch(script(['--district', 'no-such-district']).stderr, /^\s+at |DistrictProfileError|file:\/\//m);
});
