// "NEW LEADER" IS SAID OF A LEADER.
//
// The teacher's computer announced the first row of the board at the end of a round. After a first round nobody got
// right, that row was simply the first of a class on 0: the voice said "New leader", and the student who took the
// lead in the next round, being the same first row, was never announced.
import test from 'node:test';
import assert from 'node:assert/strict';

import { LiveChallengeAudioDirector } from '../../src/platform/liveChallenge/liveChallengeAudio.js';

const NEW_LEADER = 'new_leader.wav';
const rows = (...entries) => entries.map(([playerKey, rank, score]) => ({ playerKey, rank, score }));

const host = async (t) => {
  const heard = [];
  class FakeAudio {
    constructor(src) { this.src = src; }
    addEventListener() {}
    play() { heard.push(this.src.split('/').pop()); return Promise.resolve(); }
    pause() {}
  }
  let now = 0;
  const director = new LiveChallengeAudioDirector({ AudioClass: FakeAudio, fetchImpl: async () => ({ ok: false }), now: () => now, locks: null });
  t.after(() => director.dispose());
  await director.prime();
  const see = (room, leaderboard, remainingMs) => { now += 3000; director.sync({ room: { roomId: 'r', roundCount: 4, status: 'running', ...room }, leaderboard, remainingMs, nowMs: now }); };
  return (round, board) => {
    const from = heard.length;
    see({ currentRound: round, roundState: 'open', roundEndsAt: { seconds: 10 + round } }, board, 5000);
    see({ currentRound: round, roundState: 'closed', roundEndsAt: { seconds: 10 + round } }, board, 0);
    see({ currentRound: round, roundState: 'closed', roundEndsAt: { seconds: 10 + round } }, board, 0);
    return heard.slice(from).filter((file) => file === NEW_LEADER).length;
  };
};

test('a round that leaves everyone on 0 announces no leader, and the first real one is announced', async (t) => {
  const playRound = await host(t);
  assert.equal(playRound(0, rows(['a', 1, 0], ['b', 1, 0], ['c', 1, 0])), 0, 'nobody has a point');
  assert.equal(playRound(1, rows(['a', 1, 900], ['b', 2, 0], ['c', 2, 0])), 1, 'a takes the lead');
  assert.equal(playRound(2, rows(['a', 1, 1800], ['b', 2, 900], ['c', 3, 0])), 0, 'and keeps it');
  assert.equal(playRound(3, rows(['b', 1, 2700], ['a', 2, 1800], ['c', 3, 0])), 1, 'b passes them');
});

test('a shared first place is nobody\'s lead', async (t) => {
  const playRound = await host(t);
  assert.equal(playRound(0, rows(['a', 1, 900], ['b', 1, 900], ['c', 3, 0])), 0, 'tied for first');
  assert.equal(playRound(1, rows(['b', 1, 1800], ['a', 2, 900], ['c', 3, 0])), 1, 'the tie is broken');
});

test('a first row on 0 is no leader, even when nobody shares its rank', async (t) => {
  const alone = await host(t);
  assert.equal(alone(0, rows(['a', 1, 0])), 0, 'one student, no points');
  assert.equal(alone(1, rows(['a', 1, 900])), 1, 'and then a real lead');
  const listed = await host(t);
  assert.equal(listed(0, rows(['a', 1, 0], ['b', 2, 0])), 0, 'two on 0, with ranks of their own');
  assert.equal(listed(1, rows(['b', 1, 900], ['a', 2, 0])), 1, 'b takes the lead');
});
