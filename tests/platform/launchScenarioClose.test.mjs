// CLOSING A LAUNCH SCENARIO (tests/integration/support/launchScenarioClose.mjs):
// which failure a scenario reports when its close also fails, and what the
// listener check says when a listener is left open.
//
// In the Graph the Line launch certification on 22 Dec 2026, a device's Listen
// stream died 3.2 s into Sprint. The named transport fault was raised, then
// the close's listener check ("4 !== 0") replaced it, so the run read as a
// listener leak. Held here, both orders:
//   1. a scenario that failed (the transport fault) keeps its own failure, and
//      the close's listener failure is attached to it, count and names;
//   2. a scenario that passed and leaves listeners open fails on the listener
//      check, which names each one (kind, path, device, when, and whether it
//      opened after its device was shut down).
// And the farm is closed in every case. Both launch certifications (Graph the
// Line, and Live Challenge) use this one close.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { closeScenario, describeOpenListeners } from '../integration/support/launchScenarioClose.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const read = (relative) => executableSource(readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8'));

// The fault as whileTransportHolds names it, quoting the SDK line seen in CI (job 156997612934).
const transportFault = () => new Error(
  "sprint: test transport fault, not the product — a simulated device's Firestore Listen stream died in the test's own gRPC transport "
  + "(worker 3, 2026-12-22T00:10:53.985Z): Firestore (12.17.0): GrpcConnection RPC 'Listen' stream 0x568327bc error. Code: 8 Message: 8 "
  + 'RESOURCE_EXHAUSTED: Received message larger than max (3370884544 vs 17825792)',
);

const OPENED = Date.parse('2026-12-22T00:10:54.100Z');
const STILL_OPEN = [
  { kind: 'invite', studentId: 'll-sprint-s07', path: 'liveChallengeInvites/ll-sprint-s07', openedAtMs: OPENED, openedAfterShutdown: true },
  { kind: 'room', studentId: 'll-sprint-s07', path: 'liveChallengeRooms/room-1', openedAtMs: OPENED + 40, openedAfterShutdown: true },
  { kind: 'standings', studentId: 'll-sprint-s12', path: 'liveChallengeRooms/room-1/standings/current', openedAtMs: OPENED - 900, openedAfterShutdown: false },
  { kind: 'self', studentId: 'll-sprint-s12', path: 'liveChallengeRooms/room-1/players/pk-12', openedAtMs: OPENED - 880, openedAfterShutdown: false },
];

const fakeFarm = ({ open = [], listFails = false } = {}) => {
  const calls = [];
  return {
    calls,
    async shutdown() { calls.push('shutdown'); },
    async listeners() {
      calls.push('listeners');
      return { room: 0, standings: 0, self: 0, summary: 0, players: 0, invite: 0, total: open.length };
    },
    async openListenerList() {
      calls.push('openListenerList');
      if (listFails) throw new Error('worker gone');
      return open.map((entry) => ({ ...entry }));
    },
    async close() { calls.push('close'); },
  };
};
const fakeHost = () => ({ closed: 0, async close() { this.closed += 1; } });

// The certification's own shape (lineGraphLaunchCertification.test.mjs): the
// scenario's error is recorded, rethrown, and handed to the close.
const runScenario = async ({ farm, host, label, body }) => {
  let failure = null;
  try {
    await body();
  } catch (error) {
    failure = error;
    throw error;
  } finally {
    await closeScenario({ host, farm, label, failure });
  }
};

test('1. a transport fault, then listeners left open: the transport fault is reported, the listener count and names attached', async () => {
  const farm = fakeFarm({ open: STILL_OPEN });
  const host = fakeHost();
  const fault = transportFault();
  const reported = await runScenario({ farm, host, label: 'sprint', body: async () => { throw fault; } }).then(() => null, (error) => error);
  assert.equal(reported, fault, 'the scenario\'s own failure is the one reported');
  assert.match(reported.message, /^sprint: test transport fault, not the product/, 'and it still reads as the transport fault');
  assert.match(reported.message, /RESOURCE_EXHAUSTED: Received message larger than max/);
  assert.match(reported.message, /and while closing the scenario: sprint: every listener a device opened was closed\. Still open: /);
  assert.match(reported.message, /4 !== 0/, 'with the count');
  assert.ok(reported.closeFailure instanceof assert.AssertionError, 'the close\'s failure is attached');
  assert.equal(reported.closeFailure.actual, 4);
  assert.equal(reported.closeFailure.expected, 0);
  for (const entry of STILL_OPEN) assert.ok(reported.message.includes(`${entry.kind} ${entry.path} (device ${entry.studentId}`), `names ${entry.path}`);
  assert.match(reported.message, /invite liveChallengeInvites\/ll-sprint-s07 \(device ll-sprint-s07, opened 2026-12-22T00:10:54\.100Z, AFTER its device was shut down\)/);
  assert.match(reported.message, /standings liveChallengeRooms\/room-1\/standings\/current \(device ll-sprint-s12, opened 2026-12-22T00:10:53\.200Z\)(;|$)/);
  assert.equal(host.closed, 1);
  assert.deepEqual(farm.calls, ['shutdown', 'listeners', 'openListenerList', 'close'], 'the farm is still shut down, counted and closed');
});

test('2. no transport fault, listeners left open: the listener check fails the run, naming each listener', async () => {
  const farm = fakeFarm({ open: STILL_OPEN });
  const reported = await runScenario({ farm, host: fakeHost(), label: 'classic', body: async () => {} }).then(() => null, (error) => error);
  assert.ok(reported instanceof assert.AssertionError, 'a scenario that passed still fails on a listener left open');
  assert.equal(reported.actual, 4);
  assert.equal(reported.expected, 0);
  assert.match(reported.message, /^classic: every listener a device opened was closed\. Still open: invite liveChallengeInvites\/ll-sprint-s07 /);
  for (const entry of STILL_OPEN) assert.ok(reported.message.includes(`${entry.kind} ${entry.path} (device ${entry.studentId}`), `names ${entry.path}`);
  assert.deepEqual(farm.calls, ['shutdown', 'listeners', 'openListenerList', 'close']);
});

test('3. every listener closed: a passing scenario passes, and a failing one keeps its failure unchanged', async () => {
  const passing = fakeFarm();
  await runScenario({ farm: passing, host: fakeHost(), label: 'rush', body: async () => {} });
  assert.deepEqual(passing.calls, ['shutdown', 'listeners', 'close'], 'nothing to name, nothing listed');
  const failing = fakeFarm();
  const fault = transportFault();
  const before = fault.message;
  const reported = await runScenario({ farm: failing, host: fakeHost(), label: 'rush', body: async () => { throw fault; } }).then(() => null, (error) => error);
  assert.equal(reported, fault);
  assert.equal(reported.message, before, 'nothing attached when the close succeeded');
  assert.equal(reported.closeFailure, undefined);
});

test('4. a close that throws on its own (host or farm shutdown) is attached to a failed scenario, reported for a passing one; the farm is closed either way', async () => {
  const brokenShutdown = () => ({ ...fakeFarm(), calls: [], async shutdown() { throw new Error('a worker did not answer'); }, async close() { this.calls.push('close'); } });
  const failedFarm = brokenShutdown();
  const fault = transportFault();
  const reported = await runScenario({ farm: failedFarm, host: fakeHost(), label: 'sprint', body: async () => { throw fault; } }).then(() => null, (error) => error);
  assert.equal(reported, fault);
  assert.match(reported.message, /and while closing the scenario: a worker did not answer/);
  assert.deepEqual(failedFarm.calls, ['close']);
  const passedFarm = brokenShutdown();
  const own = await runScenario({ farm: passedFarm, host: fakeHost(), label: 'sprint', body: async () => {} }).then(() => null, (error) => error);
  assert.equal(own?.message, 'a worker did not answer', 'a passing scenario reports the close\'s own failure');
  assert.deepEqual(passedFarm.calls, ['close']);
});

test('5. when the open listeners cannot be listed, the check still fails, with the count', async () => {
  const farm = fakeFarm({ open: STILL_OPEN.slice(0, 2), listFails: true });
  const reported = await runScenario({ farm, host: fakeHost(), label: 'sprint', body: async () => {} }).then(() => null, (error) => error);
  assert.ok(reported instanceof assert.AssertionError);
  assert.equal(reported.actual, 2);
  assert.match(reported.message, /Still open: \(could not list them: worker gone\)/);
});

test('6. a long list is cut at 20 lines, saying how many more', () => {
  const many = Array.from({ length: 23 }, (_, index) => ({ kind: 'players', studentId: `s${index}`, path: `liveChallengeRooms/r/players`, openedAtMs: OPENED, openedAfterShutdown: false }));
  const text = describeOpenListeners(many);
  assert.equal(text.split('; ').length, 21);
  assert.match(text, /; and 3 more$/);
  assert.equal(describeOpenListeners([]), 'none named');
});

test('7. the Graph the Line certification hands each scenario\'s failure to the shared close, in all three scenarios', () => {
  const certification = read('integration/lineGraphLaunch/lineGraphLaunchCertification.test.mjs');
  assert.match(certification, /const \{ closeScenario \} = await import\('\.\.\/support\/launchScenarioClose\.mjs'\);/);
  assert.doesNotMatch(certification, /const closeScenario = /, 'no local copy that could drift');
  for (const label of ['sprint', 'classic', 'rush']) {
    const pattern = new RegExp(`let failure = null;\\s*try \\{\\s*await whileTransportHolds\\(farm, '${label}', [\\s\\S]*?\\} catch \\(error\\) \\{\\s*failure = error;\\s*throw error;\\s*\\} finally \\{\\s*await closeScenario\\(\\{ host, farm, label: '${label}', failure \\}\\);\\s*\\}`);
    assert.match(certification, pattern, `${label}: its failure is recorded, rethrown and handed to the close`);
  }
});

test('8. every listener a simulated device opens is counted with its path, and the farm can list them', () => {
  const sim = read('integration/support/liveChallengeSimStudent.mjs');
  assert.match(sim, /const counted = \(kind, path, stop\) => countListener\(kind, stop, \{ studentId, path, openedAfterShutdown: device\.closed === true \}\);/);
  const expected = {
    players: '`liveChallengeRooms/${wanted}/players`, device.service.watchLiveChallengePlayers(wanted,',
    standings: '`liveChallengeRooms/${wantedRoom}/standings/current`, device.service.watchLiveChallengeStandings(wantedRoom,',
    self: '`liveChallengeRooms/${wantedRoom}/players/${key}`, device.service.watchLiveChallengePlayer(wantedRoom, key,',
    summary: '`liveChallengeRooms/${summaryRoom}/playerSummaries/${studentId}`, device.service.watchLiveChallengePlayerSummary(summaryRoom, studentId,',
    room: '`liveChallengeRooms/${roomId}`, device.service.watchLiveChallengeRoom(roomId,',
    invite: '`liveChallengeInvites/${studentId}`, device.service.watchLiveChallengeInvite(studentId,',
  };
  for (const [kind, rest] of Object.entries(expected)) {
    assert.ok(sim.includes(`device.stops.${kind} = counted('${kind}', ${rest}`), `${kind}: counted with its path`);
  }
  assert.equal((sim.match(/= counted\('/g) || []).length, 6, 'six listener kinds, each counted');
  assert.equal((sim.match(/\bcountListener\b/g) || []).length, 2, 'the module counter is defined once and used only through counted');
  assert.match(sim, /openListenerEntries\.delete\(id\);/, 'a closed listener leaves the list');
  assert.match(read('integration/support/deviceFarmWorker.mjs'), /openListenerList: \(\) => openListenerList\(\),/);
  assert.match(read('integration/support/deviceFarm.mjs'), /async openListenerList\(\) \{\s*return \(await everyWorker\('openListenerList', \{\}\)\)\.flat\(\);/);
});

test('9. the Live Challenge launch certification hands each scenario\'s failure to the same shared close, in all five scenarios', () => {
  const certification = read('integration/liveChallengeLaunch/liveChallengeLaunchCertification.test.mjs');
  assert.match(certification, /const \{ closeScenario \} = await import\('\.\.\/support\/launchScenarioClose\.mjs'\);/);
  assert.doesNotMatch(certification, /const closeScenario = /, 'no local copy that could drift');
  const closes = certification.match(/await closeScenario\(\{[^)]*\}\);/g) || [];
  assert.equal(closes.length, 5, 'five scenarios close');
  closes.forEach((call) => assert.match(call, /, failure \}\);$/, `${call}: hands the scenario's failure to the close`));
  const handed = certification.match(/\} catch \(error\) \{\s*failure = error;\s*throw error;\s*\} finally \{\s*(?:try \{\s*)?await closeScenario\(\{ host, farm, label(?:: '[a-z]+')?, failure \}\);/g) || [];
  assert.equal(handed.length, 5, 'each records its failure, rethrows it and hands it to the close in its finally');
  const scenarios = certification.split(/\n\s*test\(/).slice(1).filter((body) => /closeScenario\(/.test(body));
  assert.equal(scenarios.length, 5);
  for (const body of scenarios) {
    const declared = body.indexOf('let failure = null;');
    assert.ok(declared >= 0 && declared < body.indexOf('try {'), `${body.slice(0, 60)}: its failure is declared before its try`);
  }
});
