// THE LAST TEN SECONDS LOOK LIKE THE LAST TEN SECONDS, AND NOTHING ELSE DOES.
// A Pace Race has no deadline until a closing countdown is set. Its student's
// banner read "no deadline" as "no time left": red and pulsing from GO.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { roundBannerBackground } from '../../src/platform/liveChallenge/challengeShellModel.js';

let server = null;
let ChallengeRound = null;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  ({ ChallengeRound } = await server.ssrLoadModule('/src/components/liveChallenge/LiveChallengeStudent.jsx'));
});
after(async () => { await server?.close(); });

const NOW = 1_800_000_000_000;
// 30 seconds into a round; `left` is its deadline, null for none.
const banner = (timingMode, left, more = {}) => {
  const html = renderToStaticMarkup(React.createElement(ChallengeRound, {
    room: {
      roomId: 'r', currentRound: 0, roundVersion: 1, roundCount: 5, status: 'running', roundState: 'active', timingMode,
      serverNowAtRender: NOW, startsAt: NOW - 30_000, ...(left === null ? {} : { roundEndsAt: NOW + left, endsAt: NOW + left }),
      currentQuestion: { prompt: 'What is 2 + 2?', questionInstanceId: 'q', responseType: 'number' }, ...more,
    },
    alias: 'A', playerKey: 'p', studentProfile: {}, liveShell: true, beforeQuestion: null,
  }));
  const [red, calm] = [true, false].map((urgent) => html.includes(roundBannerBackground(urgent)));
  assert.notEqual(red, calm, 'one banner');
  assert.equal(html.includes('challengePulse'), red, 'the clock pulses with the red, never without it');
  return red ? 'alarm' : 'calm';
};

test('a Pace Race is calm until its closing countdown has ten seconds left', () => {
  assert.equal(banner('pace', null), 'calm', 'no deadline');
  assert.equal(banner('pace', 25_000), 'calm', 'closing, with time to go');
  assert.equal(banner('pace', 8_000), 'alarm', 'closing, the last ten seconds');
});

test('a timed round is as it was', () => {
  assert.equal(banner('timed', 45_000), 'calm');
  assert.equal(banner('timed', 8_000), 'alarm');
  assert.equal(banner('timed', -2_000), 'calm', 'over');
  assert.equal(banner('timed', 8_000, { roundState: 'closed' }), 'calm', 'closed by the host');
});
