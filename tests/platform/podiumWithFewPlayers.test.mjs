// How a game ends on the projector when few places may be shown (polish walk row 22). Nobody is ever
// shown as last, so a small or tied game has one, two or no steps: the screen says what it shows.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let vite = null;
after(async () => { await vite?.close(); });
const NAMES = ['Nova Panther', 'Comet Otter', 'Solar Fox', 'Lunar Wolf', 'Pixel Bear', 'Orbit Hawk', 'Echo Lynx'];
const players = (count, tied = false) => NAMES.slice(0, count).map((alias, index) => ({ playerKey: `p${index}`, alias, rank: tied ? 1 : index + 1, totalPoints: tied ? 0 : 1000 - index * 100 }));
const finish = async (leaderboard, room = {}) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  const { default: Projector } = await vite.ssrLoadModule('/src/components/liveChallenge/LiveChallengeArenaProjector.jsx');
  const markup = renderToStaticMarkup(React.createElement(Projector, { room: { roomId: 'r1', status: 'finished', roundCount: 3, currentRound: 3, ...room }, leaderboard, joinedCount: leaderboard.length }));
  const start = markup.indexOf('class="mm-arena-finish"');
  assert.ok(start > 0, 'the finish is drawn');
  const body = markup.slice(start);
  return { title: body.match(/<h2[^>]*>(.*?)<\/h2>/)[1], steps: [...body.matchAll(/data-mm-podium="(\d)"/g)].map(([, place]) => Number(place)), text: body.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' '), body };
};

test('the title says what is shown, and no step stands empty', async () => {
  for (const [count, tied, title, steps] of [
    [2, false, 'Great work, everyone!', []], [3, false, 'Great work, everyone!', []], [4, true, 'Great work, everyone!', []],
    [4, false, 'Challenge Winner', [1]], [5, false, 'Top Two', [2, 1]], [6, false, 'Final Podium', [2, 1, 3]],
  ]) {
    const seen = await finish(players(count, tied));
    assert.deepEqual([seen.title, seen.steps], [title, steps], `${count} players${tied ? ', tied' : ''}`);
    const grid = seen.body.match(/grid-template-columns:([^;"]*)[^>]*><div class="mm-arena-podium-place"/);
    if (steps.length) assert.equal(grid[1].split('minmax').length - 1, steps.length, 'one column for each step');
  }
});

test('with no place shown it names nobody, ranks by nothing, and says where each place is', async () => {
  const { text } = await finish(players(3));
  for (const name of NAMES) assert.ok(!text.includes(name), name);
  assert.doesNotMatch(text, /Ranked by|Podium/);
  assert.match(text, /3 players finished\.\s+Everyone sees their own final place on their device\./);
});

test('with places shown the ranking is still explained and the rest are still only counted', async () => {
  const { text } = await finish(players(4));
  assert.match(text, /Ranked by/);
  assert.ok(text.includes(NAMES[0]) && !NAMES.slice(1).some((name) => text.includes(name)));
});
