/*
 * WHAT A TEACHER AND A STUDENT READ WHILE A ROUND'S CLOCK COMES FROM ITS
 * QUESTION: a build with LIVE_CHALLENGE_CAREFUL_CLOCK on, drawn by Vite's SSR
 * loader (one server a file: a second would start the app's Firestore again).
 * No screen may promise "45 seconds each", because no round runs that. The
 * build as shipped, off, is main's byte for byte (slice-patches note), and
 * liveChallengeCarefulClock.test.mjs holds the define to the constant.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server = null;
let LiveChallengeTeacher = null;
let StudentLobbyCard = null;
before(async () => {
  server = await createServer({
    server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', define: { 'globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__': 'true' },
  });
  ({ default: LiveChallengeTeacher } = await server.ssrLoadModule('/src/components/liveChallenge/LiveChallengeTeacher.jsx'));
  ({ StudentLobbyCard } = await server.ssrLoadModule('/src/components/liveChallenge/ChallengeStudentShell.jsx'));
});
after(async () => { await server?.close(); });
const seen = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');

test('the setup offers the three times that differ, and says what they mean', () => {
  const html = renderToStaticMarkup(React.createElement(LiveChallengeTeacher, {
    allStudents: [{ id: 's1', classId: 'c1' }], classes: [{ classId: 'c1', name: 'Period 1', course: 'algebra1', status: 'active' }], signedInEmail: 'teacher@example.com',
  }));
  const [, select] = html.match(/Time per round\s*(<select[\s\S]*?<\/select>)/);
  assert.deepEqual([...select.matchAll(/<option value="(\d+)"/g)].map((match) => Number(match[1])), [45, 60, 90]);
  assert.match(seen(html), /MathMaster gives each question the time it needs\. 45 is the usual time\. 60 gives a third more, and 90 gives half as much again\./);
});

test('the student\'s lobby does not promise a time; a rush still names its own', () => {
  const lobby = (room) => seen(renderToStaticMarkup(React.createElement(StudentLobbyCard, { room, alias: 'Otter' })));
  const classic = lobby({ challengeMode: 'standard', roundCount: 10, roundSeconds: 45, timingMode: 'timed' });
  assert.match(classic, /10 rounds · each question has its own time/);
  assert.doesNotMatch(classic, /45/);
  assert.match(lobby({ challengeMode: 'standard', roundCount: 10, roundSeconds: 45, timingMode: 'pace' }), /Pace Race/);
  assert.match(lobby({ challengeMode: 'graphFeatureRush', roundCount: 3, roundSeconds: 60 }), /3 rounds · 60s each/);
});
