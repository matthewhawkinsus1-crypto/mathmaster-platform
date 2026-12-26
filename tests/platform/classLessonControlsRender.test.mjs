// The lesson controls of a class as they are drawn (polish walk row 46): the first lesson of the day
// is open, and each further one is a line that says what is open and when.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let vite = null;
after(async () => { await vite?.close(); });

const row = (kind, label, headline) => ({ kind, label, headline, status: 'active', relation: 'today', tone: 'success', schedule: '', overrides: [], countdownEndsAt: null, actions: [{ id: 'toggle', label: `Close ${label}` }], state: {} });
const lesson = (id, group = 'today') => ({
  assignment: { id, title: `Lesson ${id}`, dueAt: '2026-09-04T23:59' }, lifecycle: { isOpen: true }, group,
  rows: [row('warmup', 'Warm-Up', `Open now · closes 11:1${id} AM`), row('classwork', 'Classwork', 'Open for new work'), row('dol', 'DOL', 'Opens automatically at 11:35 AM')],
});
const draw = async (lessons) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  const { default: ClassLessonControls } = await vite.ssrLoadModule('/src/components/teacher/ClassLessonControls.jsx');
  const markup = renderToStaticMarkup(React.createElement(ClassLessonControls, { lessons: { today: [], open: [], earlier: [], ...lessons }, classContext: { classId: 'c1', classPeriod: 'Period 1' }, classLabel: 'Algebra' }));
  const folds = [...markup.matchAll(/<details class="tw-disclosure"([^>]*)><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map(([, attributes, summary, body]) => ({ open: /\bopen\b/.test(attributes), summary: summary.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), body }));
  return { markup, folds, outside: markup.replace(/<details class="tw-disclosure"[\s\S]*?<\/details>/g, '') };
};
const cards = (markup) => (markup.match(/<article/g) || []).length;

test('two lessons today: the first is drawn whole, the second is one closed line saying its times', async () => {
  const { folds, outside } = await draw({ today: [lesson('1'), lesson('2')] });
  assert.equal(cards(outside), 1);
  assert.match(outside, /Lesson 1/);
  assert.equal(folds.length, 1);
  assert.equal(folds[0].open, false);
  assert.equal(folds[0].summary, 'Lesson 2 Warm-Up: Open now · closes 11:12 AM · DOL: Opens automatically at 11:35 AM');
  for (const label of ['Close Warm-Up', 'Close Classwork', 'Close DOL']) assert.ok(folds[0].body.includes(label), `${label} is one press away`);
});

test('one lesson today is drawn whole, with nothing folded', async () => {
  const { folds, outside } = await draw({ today: [lesson('1')] });
  assert.equal(folds.length, 0);
  assert.equal(cards(outside), 1);
});

test('still open and earlier lessons are folded, each with its count and every lesson inside', async () => {
  const { folds } = await draw({ today: [lesson('1')], open: [lesson('2', 'open'), lesson('3', 'open')], earlier: [lesson('4', 'earlier')] });
  assert.deepEqual(folds.map((fold) => [fold.summary.replace(/ open a .*/, ''), cards(fold.body)]), [['Still open this week 2', 2], ['Earlier lessons 1', 1]]);
});
