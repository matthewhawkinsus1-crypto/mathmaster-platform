// THE PROJECTOR SAYS WHAT A GRAPH THE LINE ROUND ASKS.
//
// "Place two points — let go to check." stood on the projector over a round whose students were choosing an equation.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { LINE_GRAPH_FORMAT, LINE_ITEM_TYPE, lineGraphModeOfFormat } from '../../functions/shared/lineGraphRules.mjs';

let vite = null;
before(async () => {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await vite?.close(); });

const mode = lineGraphModeOfFormat(LINE_GRAPH_FORMAT.CLASSIC);
const projector = async (config) => {
  const { default: Projector } = await vite.ssrLoadModule('/src/components/liveChallenge/LiveChallengeArenaProjector.jsx');
  const startsAt = Date.now() - 2000;
  return renderToStaticMarkup(React.createElement(Projector, {
    room: { roomId: 'r', title: 'Period 1', challengeMode: mode, status: 'running', roundState: 'open', currentRound: 0, roundCount: 3, roundSeconds: 60, startsAt, endsAt: startsAt + 60_000, roundStartedAt: startsAt, roundEndsAt: startsAt + 60_000, lineGraph: { config } },
    joinedCount: 3, onExit() {},
  })).replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, ' ');
};

test('a naming round is not told to place points, whichever line each student has', async () => {
  assert.ok(mode, 'the classic Graph the Line mode');
  for (const sameEquations of [true, false]) {
    const drawn = await projector({ itemTypes: [LINE_ITEM_TYPE.GRAPH], sameEquations });
    assert.match(drawn, /Place two points — let go to check\./, 'drawing is as it was');
    const chosen = await projector({ itemTypes: [LINE_ITEM_TYPE.NAME], nameStyle: 'choose', sameEquations });
    assert.doesNotMatch(chosen, /Place two points/);
    assert.match(chosen, /Choose its equation\./);
    const built = await projector({ itemTypes: [LINE_ITEM_TYPE.NAME], nameStyle: 'build', sameEquations });
    assert.match(built, /Build its equation\./);
    const both = await projector({ itemTypes: [LINE_ITEM_TYPE.GRAPH, LINE_ITEM_TYPE.NAME], nameStyle: 'choose', sameEquations });
    assert.doesNotMatch(both, /Place two points/);
    assert.match(both, /Draw it or name it, as your screen asks\./);
  }
});
