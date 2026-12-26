// WHAT THE SETUP SAYS OF "TOP 5 ONLY" IS TRUE OF A SMALL CLASS.
//
// "The class sees the top 5." A first game with three students shows no names at all: the public rule (LC22) never
// lets the class work out who is last. The rule stands; the setup says so, and says which choice shows the board.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { publicStandingsRows } from '../../functions/shared/liveChallengePrivacy.mjs';

const board = (count) => Array.from({ length: count }, (_, index) => ({ playerKey: `p${index}`, alias: `P${index}`, rank: index + 1, score: 1000 - index * 100 }));
const named = (count) => publicStandingsRows({}, board(count), { spaceForRows: 10 }).rows.length;

test('three players or fewer are not named, four are, and the setup says it', () => {
  assert.deepEqual([1, 2, 3].map(named), [0, 0, 0]);
  assert.ok(named(4) > 0);
  const setup = readFileSync('src/components/liveChallenge/LiveChallengeTeacher.jsx', 'utf8');
  const sentence = setup.match(/'(Nobody is shown in last place:[^']*)'/)?.[1] || '';
  assert.match(sentence, /top 5 at most/);
  assert.match(sentence, /With 3 players or fewer the standings show no names/);
  assert.match(sentence, /choose Full standings/);
});
