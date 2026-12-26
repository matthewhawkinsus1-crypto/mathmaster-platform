// "END THIS GAME?" COVERS THE PROJECTOR.
//
// The dialog's backdrop is a fixed layer (challengeShellCss), but the projector's own `.mm-arena-shell > *` rule, which
// comes later at the same weight, made every child of the stage a relative one. The question opened as another row at
// the bottom of the page and squeezed the results out of their panels.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

let vite = null;
before(async () => {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await vite?.close(); });

/* What the page's own styles leave on one element that is a child of the stage: the heaviest rule wins, then the
   later one, as in a browser. Only the plain selectors this page uses for it. */
const settle = (css, property) => {
  const matches = (selector) => /^(?:\.mm-arena-shell > )?(?:\*|\.mm-shell-dialog-backdrop)$/.test(selector) && selector !== '*';
  let won = null;
  for (const [, selectors, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const value = body.match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`))?.[1]?.trim();
    if (!value) continue;
    for (const selector of selectors.split(',').map((part) => part.trim())) {
      if (!matches(selector)) continue;
      const weight = (selector.match(/\./g) || []).length;
      if (!won || weight >= won.weight) won = { value, weight };
    }
  }
  return won?.value;
};

test('the projector\'s End Game question is a layer over the whole screen', async () => {
  const { default: Projector } = await vite.ssrLoadModule('/src/components/liveChallenge/LiveChallengeArenaProjector.jsx');
  const startsAt = Date.now() - 2000;
  const page = renderToStaticMarkup(React.createElement(Projector, {
    room: { roomId: 'r', title: 'Period 1', status: 'running', roundState: 'open', currentRound: 0, roundCount: 3, startsAt, endsAt: startsAt + 60_000, currentQuestion: { prompt: 'x' } },
    joinedCount: 3, onExit() {},
  }));
  const css = [...page.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1].replace(/&gt;/g, '>')).join('\n');
  assert.match(css, /\.mm-arena-shell > \*/, 'the stage lays out its children');
  assert.match(css, /\.mm-shell-dialog-backdrop/, 'and carries the dialog\'s own style');
  assert.equal(settle(css, 'position'), 'fixed');
  assert.equal(settle(css, 'z-index'), '20000');
});
