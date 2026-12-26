// "This week" on a student's profile is read by the teacher (polish walk row 321).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let vite = null;
after(async () => { await vite?.close(); });
const load = async (path) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  return vite.ssrLoadModule(path);
};

const row = async (session) => {
  const { default: View } = await load('/src/components/teacher/StudentLearningProfileView.jsx');
  const html = renderToStaticMarkup(React.createElement(View, { profile: { baseline: { requirement: {} } }, plan: { sessions: [{ skillId: 's', teksCode: 'A.5A', dok: 2, difficultyBand: 3, context: 'course', ...session }] } }));
  return html.slice(html.indexOf('A.5A')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
};

test('no reason speaks to the student, whatever the session is for', async () => {
  const { PURPOSE, STUDENT_EXPLANATION } = await load('/src/platform/path/recommendationV2.js');
  const { TRANSFER_FRAMEWORK_REASON } = await load('/src/platform/path/weeklyTransferFramework.js');
  for (const purpose of Object.values(PURPOSE)) for (const transferFrameworkReason of [null, ...Object.values(TRANSFER_FRAMEWORK_REASON)]) {
    const words = await row({ purpose, transferFrameworkReason, studentExplanation: `you: ${STUDENT_EXPLANATION[purpose]}` });
    assert.doesNotMatch(words, /\byou(r|'re)?\b/i, `${purpose} ${transferFrameworkReason}: ${words}`);
  }
});

test('a session chosen for a test says so, for each reason the planner names', async () => {
  const { TRANSFER_FRAMEWORK_REASON: REASON } = await load('/src/platform/path/weeklyTransferFramework.js');
  assert.match(await row({ purpose: 'transfer', transferFrameworkReason: REASON.TEST_SOON }), /A test is coming up/);
  for (const reason of [REASON.GOAL, REASON.GOAL_WITH_GAP]) assert.match(await row({ purpose: 'transfer', transferFrameworkReason: reason }), /preparing for a test/);
});

test('every level reason the planner can give has words of its own; an unknown one is still shown', async () => {
  const source = (await import('node:fs')).readFileSync(new URL('../../src/platform/path/recommendationV2.js', import.meta.url), 'utf8');
  const target = source.slice(source.indexOf('export const resolveTarget'), source.indexOf('export const scoreCandidate'));
  const reasons = [...new Set([...target.matchAll(/'([a-z0-9]+(?:_[a-z0-9]+){2,})'/g)].map(([, reason]) => reason))];
  assert.ok(reasons.length === 7, String(reasons));
  for (const targetReason of reasons) assert.ok(!(await row({ purpose: 'retention', targetReason })).includes(targetReason.replace(/_/g, ' ')), targetReason);
  assert.match(await row({ purpose: 'retention', targetReason: 'something_new' }), /something new/);
});
