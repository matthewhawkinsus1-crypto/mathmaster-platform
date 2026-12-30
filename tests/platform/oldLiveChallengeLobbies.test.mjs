// What makes a Live Challenge record old, in words and at the edges, and that
// the list can only read (scripts/lib/oldLiveChallengeLobbies.mjs). The command
// itself, on the emulator: tests/integration/oldLiveChallengeLobbies.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  OLD_AFTER_MS, PLAYER_FIELDS, PRIVATE_FIELDS, REASON, ROOM_FIELDS, ageOf, findOldLobbies, lastHappenedMs, reportLines, stateWords, whyStillOpen,
} from '../../scripts/lib/oldLiveChallengeLobbies.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const NOW = Date.UTC(2026, 11, 30, 12);
const at = (ms) => ({ toMillis: () => ms });

test('old is 12 hours with nothing happening: the app\'s own measure of a stale lobby', () => {
  const source = readFileSync(new URL('../../functions/accountsFunctions.js', import.meta.url), 'utf8');
  const [, product] = source.match(/^const LIVE_CHALLENGE_LATE_INVITE_MAX_AGE_MS = ([\d_ *]+);$/m);
  assert.equal(product.split('*').reduce((total, part) => total * Number(part.trim().replaceAll('_', '')), 1), OLD_AFTER_MS);
  const lobby = (ms) => ({ status: 'lobby', createdAt: at(ms) });
  assert.equal(ageOf({ room: lobby(NOW - OLD_AFTER_MS + 1), nowMs: NOW }), 'recent');
  assert.equal(ageOf({ room: lobby(NOW - OLD_AFTER_MS), nowMs: NOW }), 'old');
});

test('each time the game keeps can show it is in use; an ended game is never old; one with no time is', () => {
  const longAgo = at(NOW - 90 * OLD_AFTER_MS);
  for (const field of ['createdAt', 'updatedAt', 'startsAt', 'roundStartedAt', 'roundClosedAt', 'pausedAt']) {
    const room = { status: 'running', createdAt: longAgo, [field]: at(NOW - 1) };
    assert.equal(ageOf({ room, nowMs: NOW }), 'recent', field);
    assert.ok(ROOM_FIELDS.includes(field), `${field} is read`);
  }
  assert.equal(ageOf({ room: { status: 'lobby', createdAt: longAgo }, privateState: { hostHeardAt: at(NOW - 1) }, nowMs: NOW }), 'recent');
  assert.equal(ageOf({ room: { status: 'lobby', createdAt: longAgo }, playerMs: NOW - 1, nowMs: NOW }), 'recent', 'a student joined or answered');
  for (const status of ['finished', 'cancelled']) assert.equal(ageOf({ room: { status, createdAt: longAgo }, nowMs: NOW }), 'ended');
  assert.equal(ageOf({ room: { status: 'lobby' }, nowMs: NOW }), 'old');
  assert.equal(lastHappenedMs({ room: {}, madeMs: 7 }), 7, 'the record\'s own making, when the game kept no time');
  assert.equal(lastHappenedMs({ room: { createdAt: at(5) }, madeMs: 7 }), 5, 'and only then: a record copied later is as old as its game');
  // The other forms a time was stored in.
  for (const stored of [NOW - 1, new Date(NOW - 1), new Date(NOW - 1).toISOString()]) assert.equal(ageOf({ room: { status: 'lobby', createdAt: stored }, nowMs: NOW }), 'recent');
});

test('why it is still open, the state in words, and never the stored text', () => {
  assert.equal(whyStillOpen({ room: {}, privateState: null }), REASON.NO_PRIVATE_HALF);
  const listed = { serverSweepDueAt: at(1), hostHeardAt: at(1) };
  assert.equal(whyStillOpen({ room: { status: 'lobby' }, privateState: listed }), REASON.ON_THE_LIST);
  // The server never ends these three, on its list or off it (finishAllowed, planServerSweep).
  assert.equal(whyStillOpen({ room: { status: 'lobby', assignmentId: 'a' }, privateState: listed }), REASON.WARM_UP);
  assert.equal(whyStillOpen({ room: { status: 'running', pausedAt: at(1) }, privateState: listed }), REASON.PAUSED);
  assert.equal(whyStillOpen({ room: { status: 'lobby' }, privateState: { serverSweepDueAt: at(1) } }), REASON.NEVER_HEARD);
  assert.equal(whyStillOpen({ room: { status: 'running', pausedAt: at(1), assignmentId: 'a' }, privateState: {} }), REASON.WARM_UP);
  assert.equal(whyStillOpen({ room: { status: 'running', pausedAt: at(1) }, privateState: {} }), REASON.PAUSED);
  assert.equal(whyStillOpen({ room: { status: 'lobby' }, privateState: {} }), REASON.NEVER_HEARD);
  assert.equal(whyStillOpen({ room: { status: 'lobby' }, privateState: { hostHeardAt: at(1) } }), REASON.OFF_THE_LIST);
  assert.equal(stateWords({ status: 'running', currentRound: -1 }), 'started, never finished: no round on record');
  assert.equal(stateWords({ status: 'running', currentRound: 0 }), 'started, never finished: round 1');
  assert.equal(stateWords({ status: 'A Name' }), 'a state the app does not know');
  const entry = { id: 'a name @ somewhere\n', madeMs: NOW, lastMs: NOW, kind: 'lobby', state: 's', joined: 0, invited: 0, why: 'w' };
  assert.doesNotMatch(reportLines({ read: 1, ended: 0, recent: 0, lobbyOrRunning: 0, old: [entry] }, NOW).join('\n'), /a name/);
});

test('the count to compare with the maintenance check is of the states that check asks for', () => {
  const source = readFileSync(new URL('../../scripts/lib/maintenanceMode.mjs', import.meta.url), 'utf8');
  assert.match(source, /collection\('liveChallengeRooms'\)\.where\('status', 'in', \['lobby', 'running'\]\)/);
});

test('none at all is said plainly', () => {
  assert.equal(reportLines({ read: 0, ended: 0, recent: 0, lobbyOrRunning: 0, old: [] }, NOW)[0], 'TOTAL OLD RECORDS LEFT OPEN: 0');
});

test('it can only read: a database with nothing but the reads it names is enough, and only the named fields are asked for', async () => {
  const asked = [];
  // Anything reached for that is not here throws.
  const only = (name, reads) => new Proxy(reads, {
    get(target, key) {
      if (key === 'then' || typeof key === 'symbol') return undefined;
      if (!Object.hasOwn(target, key)) throw new Error(`${name}.${String(key)} is not one of the reads`);
      return target[key];
    },
  });
  const latest = only('latest', { limit: () => latest, select: (...fields) => { asked.push(...fields); return latest; }, get: async () => ({ docs: [{ data: () => ({ updatedAt: at(NOW - OLD_AFTER_MS) }) }] }) });
  const players = (n) => only('players', { orderBy: () => latest, count: () => only('count', { get: async () => ({ data: () => ({ count: n }) }) }) });
  const doc = only('room', {
    id: 'Room1', data: () => ({ status: 'lobby', createdAt: at(NOW - 2 * OLD_AFTER_MS) }), createTime: at(NOW),
    ref: only('ref', { collection: (name) => { asked.push(`room/${name}`); return players(2); } }),
  });
  const query = only('query', { limit: () => query, get: async () => ({ docs: [doc] }) });
  const db = only('db', {
    collection: (name) => only(name, name === 'liveChallengeRooms'
      ? { select: (...fields) => { asked.push(...fields); return query; } }
      : { doc: () => only('private', { collection: () => { asked.push(`${name}/players`); return players(3); } }) }),
    getAll: async (...args) => { asked.push(...args.at(-1).fieldMask); return [{ exists: true, data: () => ({}) }]; },
  });
  const found = await findOldLobbies({ db, nowMs: NOW });
  assert.deepEqual(found.old.map(({ id, joined, invited }) => [id, joined, invited]), [['Room1', 2, 3]]);
  assert.equal(found.old[0].lastMs, NOW - OLD_AFTER_MS, 'last used is when a player last did something');
  assert.deepEqual([...new Set(asked)].sort(), [...new Set([...ROOM_FIELDS, ...PRIVATE_FIELDS, ...PLAYER_FIELDS, 'room/players', 'liveChallengePrivate/players'])].sort());
  assert.deepEqual([...PLAYER_FIELDS], ['updatedAt']);
  for (const field of ['title', 'teacherEmail', 'className', 'classId', 'classPeriod', 'alias', 'questionIds']) assert.ok(!asked.includes(field), field);
});

test('the command hands the database to the list and does nothing else with it', () => {
  const source = executableSource(readFileSync(new URL('../../scripts/list-old-live-challenge-lobbies.mjs', import.meta.url), 'utf8'));
  assert.equal(source.match(/\bopenDatabase\b/g).length, 2, 'imported, and called once');
  assert.match(source, /const \{ db \} = openDatabase\(project\);/);
  assert.equal(source.match(/\bdb\b/g).length, 2, 'named where it is opened, and where it is handed over');
  assert.match(source, /await findOldLobbies\(\{ db, nowMs \}\)/);
  assert.deepEqual([...source.matchAll(/from '([^']+)'|import '([^']+)'/g)].map((match) => match[1] ?? match[2]).sort(),
    ['./lib/districtDataCli.mjs', './lib/oldLiveChallengeLobbies.mjs', './lib/operatorLoadGuard.mjs'], 'nothing else that could write a file or open anything');
  assert.doesNotMatch(source, /\b(?:require|eval)\b|import\(/);
});
