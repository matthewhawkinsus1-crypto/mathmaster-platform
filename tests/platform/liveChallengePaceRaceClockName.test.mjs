// WHAT A SCREEN READER SAYS FOR THE ROUND'S CLOCK IS WHAT THE CLOCK SHOWS.
// A Pace Race has no deadline until a closing countdown is set. The student's
// clock showed the time elapsed and was named "0 seconds left" from GO.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server = null;
let ChallengeRound = null;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  ({ ChallengeRound } = await server.ssrLoadModule('/src/components/liveChallenge/LiveChallengeStudent.jsx'));
});
after(async () => { await server?.close(); });

const NOW = 1_800_000_000_000;
// A round `since` ms after GO; `left` is its deadline, null for none.
const clock = (timingMode, left, since = 30_500) => {
  const html = renderToStaticMarkup(React.createElement(ChallengeRound, {
    room: {
      roomId: 'r', currentRound: 0, roundVersion: 1, roundCount: 5, status: 'running', roundState: 'active', timingMode,
      serverNowAtRender: NOW, startsAt: NOW - since, ...(left === null ? {} : { roundEndsAt: NOW + left, endsAt: NOW + left }),
      currentQuestion: { prompt: 'What is 2 + 2?', questionInstanceId: 'q', responseType: 'number' },
    },
    alias: 'A', playerKey: 'p', studentProfile: {}, liveShell: true, beforeQuestion: null,
  }));
  const timers = [...html.matchAll(/<div role="timer" aria-label="([^"]*)"[^>]*>([^<]*)</g)];
  assert.equal(timers.length, 1, 'one clock');
  return { named: timers[0][1], shown: timers[0][2] };
};

test('a Pace Race with no deadline is named by the time elapsed, as it shows', () => {
  assert.deepEqual(clock('pace', null), { named: '31 seconds elapsed', shown: 'Elapsed: 0:31' });
});

test('once a closing countdown is set, the name is the time left', () => {
  assert.equal(clock('pace', 24_500).named, '25 seconds left');
});

test('a timed round, and the wait for GO, are named as they were', () => {
  assert.deepEqual(clock('timed', 44_500), { named: '45 seconds left', shown: '0:45' });
  assert.equal(clock('timed', -2_000).named, '0 seconds left');
  assert.equal(clock('pace', null, -2_500).named, 'Round starts in 3 seconds');
});
