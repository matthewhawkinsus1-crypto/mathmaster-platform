// A4 SCRIPT 2 WITHOUT A DATABASE (scripts/lib/districtMessagingSwitches.mjs): what is asked, what reaches real
// families, and guard 16. The writes, the refusals that read the project, the way back and the callable's value are
// held on the emulator: tests/integration/districtMessagingSwitches/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { deploymentProblems, reachOf, reachesRealFamilies, readRequest } from '../../scripts/lib/districtMessagingSwitches.mjs';

test('what is asked: a district typed out, at least one switch, test students only for test mode', () => {
  assert.deepEqual(readRequest({ district: 'district-b', family: 'test', testStudents: '700001, 700002' }).request, {
    district: 'district-b', familyMessaging: { mode: 'test', testDistrictIds: ['700001', '700002'] }, teamsNotices: null,
  });
  assert.match(readRequest({ district: null, family: 'off' }).problems.join(' '), /never defaulted/);
  assert.match(readRequest({ district: 'district-b' }).problems.join(' '), /Ask for --family-messaging/);
  assert.match(readRequest({ district: 'district-b', family: 'test' }).problems.join(' '), /needs --test-students/);
  assert.match(readRequest({ district: 'district-b', family: 'live', testStudents: '1' }).problems.join(' '), /for --family-messaging test only/);
  assert.match(readRequest({ district: 'district-b', family: 'loud' }).problems.join(' '), /off, test or live/);
  assert.match(readRequest({ district: 'district-b', teams: 'maybe' }).problems.join(' '), /on or off/);
  assert.match(readRequest({ district: 'District B', teams: 'off' }).problems.join(' '), /lowercase/);
});

test('what reaches real families: family test and live, and TEAMS on (the audit\'s second change)', () => {
  assert.equal(reachesRealFamilies({ familyMessaging: { mode: 'off' }, teamsNotices: { mode: 'off' } }), false);
  assert.equal(reachesRealFamilies({ familyMessaging: { mode: 'test' } }), true);
  assert.equal(reachesRealFamilies({ familyMessaging: { mode: 'live' } }), true);
  assert.equal(reachesRealFamilies({ teamsNotices: { mode: 'on' } }), true);
  assert.ok(reachOf('familyMessaging', { mode: 'off' }) < reachOf('familyMessaging', { mode: 'test' }));
  assert.ok(reachOf('familyMessaging', { mode: 'test' }) < reachOf('familyMessaging', { mode: 'live' }));
  assert.ok(reachOf('teamsNotices', { mode: 'off' }) < reachOf('teamsNotices', { mode: 'on' }));
});

test('guard 16: at --execute against a live project, the checkout must be what the deployed functions run', async () => {
  const head = 'c'.repeat(40);
  const clean = { headSha: head, porcelain: '', hidden: [], differs: [], unexpectedIgnored: [], untracked: [] };
  let asked = 0;
  const answering = (result) => async () => { asked += 1; return { ok: true, json: async () => ({ result }) }; };
  const base = { execute: true, backend: 'live', project: 'mathmaster-live', checkout: clean };
  assert.deepEqual(await deploymentProblems({ ...base, fetchImpl: answering({ gitSha: head, treeClean: true }) }), []);
  assert.match((await deploymentProblems({ ...base, fetchImpl: answering({ gitSha: 'd'.repeat(40), treeClean: true }) })).join(' '), /guard 16/);
  assert.match((await deploymentProblems({ ...base, checkout: { ...clean, porcelain: ' M x\n' }, fetchImpl: answering({ gitSha: head, treeClean: true }) })).join(' '), /not committed/);
  asked = 0;
  assert.deepEqual(await deploymentProblems({ ...base, execute: false, fetchImpl: answering({}) }), []);
  assert.deepEqual(await deploymentProblems({ ...base, backend: 'emulator', fetchImpl: answering({}) }), []);
  assert.equal(asked, 0);
});

test('the command line: anything that reaches real families needs its own typed flag at --execute, and the way back takes nothing but the receipt; refused before anything opens', async () => {
  const { spawnSync } = await import('node:child_process');
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.endsWith('EMULATOR_HOST')));
  const base = ['scripts/set-district-messaging-switches.mjs', '--project', 'demo-x', '--confirm-project', 'demo-x', '--district', 'district-b', '--operator-email', 'o@x.org',
    '--execute', '--plan', 'p', '--operator', 'O', '--out', '/nonexistent-messaging-switches-out', '--i-understand-this-writes'];
  for (const asked of [['--family-messaging', 'live'], ['--family-messaging', 'test', '--test-students', '1'], ['--teams-notices', 'on']]) {
    const run = spawnSync(process.execPath, [...base, ...asked], { encoding: 'utf8', env });
    assert.equal(run.status, 2, asked.join(' '));
    assert.match(run.stderr, /--i-understand-this-reaches-real-families/, asked.join(' '));
    assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, 'nothing was opened');
  }
  const quiet = spawnSync(process.execPath, [...base, '--family-messaging', 'off', '--teams-notices', 'off'], { encoding: 'utf8', env });
  assert.doesNotMatch(quiet.stderr, /reaches-real-families/, 'off reaches no one');
  const back = spawnSync(process.execPath, ['scripts/set-district-messaging-switches.mjs', '--turn-back', '--receipt', 'r.json', '--district', 'district-b', '--project', 'demo-x', '--confirm-project', 'demo-x', '--operator-email', 'o@x.org'], { encoding: 'utf8', env });
  assert.equal(back.status, 2);
  assert.match(back.stderr, /takes everything from the receipt/);
});

test('the command itself refuses and exits on guard 16 before it opens the database (the first audit\'s ask: the function is tested above, this holds its use)', () => {
  const source = fs.readFileSync(new URL('../../scripts/set-district-messaging-switches.mjs', import.meta.url), 'utf8');
  const call = source.indexOf('const deployment = await deploymentProblems({ execute, backend: decision.backend, project, checkout: execute && decision.backend === \'live\' ? readCheckout(');
  const open = source.indexOf('const { db } = openDatabase(project);');
  assert.ok(call > 0, 'the command asks deploymentProblems, with --execute, the backend and this checkout read only for a live --execute');
  assert.ok(open > call, 'and asks it before the database is opened');
  const between = source.slice(call, open);
  assert.match(between, /\nif \(deployment\.length\) \{\n[^}]*process\.exit\(1\);\n\}\n/, 'a refusal from it ends the run, before anything opens');
  const decided = source.indexOf('const decision = decideBackend({ project, services: [\'firestore\'] });');
  assert.ok(decided > 0 && decided < call, 'the backend is decided first, from the project typed');
});

// R5-PRE4 (audit four's ask). The emulator suite builds its own copy of the district helper, so it cannot see
// the command's own. Held here on the command's text: the helper handed to the run is withEachDistrict, loaded
// from the backend, and the libraries the run is handed are the ones that carry it. Without it the real command
// is refused once claimRequired is on, nothing is written and its receipt stays pending.
test('R5-PRE4: the command hands the run the backend\'s own district helper, and nothing else starts the current district\'s writes', () => {
  const source = fs.readFileSync(new URL('../../scripts/set-district-messaging-switches.mjs', import.meta.url), 'utf8');
  assert.match(source, /\n    const \{ withEachDistrict \} = load\('\.\.\/functions\/lib\/districtRequest\.js'\);\n/);
  assert.match(source, /\n      runInDistrict: \(district, work\) => withEachDistrict\('set-district-messaging-switches', async \(\) => \[district\], \(\) => work\(\)\)\(\),\n    \};\n/);
  assert.equal(source.match(/runInDistrict/g).length, 2, 'named once in its comment and once where it is made');
  assert.equal(source.match(/withEachDistrict/g).length, 2, 'loaded once, used once');
  assert.match(source, /const result = await runMessagingSwitches\(\{\n      db, project, request, switches, currentDistrict: resolveDistrictProfile\(\)\.id, libraries, operatorEmail,/);
  assert.equal(source.match(/runMessagingSwitches\(/g).length, 1, 'the run is started in one place, with those libraries');
});
