// One lesson's line in Grade Export's TEAMS gradebook mirror, rendered
// through Vite SSR: the control that says how the lesson goes to TEAMS
// (Counted, #Count 0, Not sent; owner 2026-12-03). Synthetic data.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let vite = null;
after(async () => { await vite?.close(); });
const line = async (props = {}) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  const { MirrorLesson } = await vite.ssrLoadModule('/src/components/teacher/TeamsGradebookMirror.jsx');
  const lesson = { targetKey: 'alg1p1__systems__makeup', name: 'Systems Make-Up', current: true, tone: 'primary', text: 'A sync sends: 2 new grades', changedSince: 0, own: false, route: '', ...(props.lesson || {}) };
  return renderToStaticMarkup(React.createElement(MirrorLesson, {
    route: lesson.route, choosing: true, checked: true, saving: false, sendingOnce: false, actions: {}, ...props, lesson,
  }));
};
const selected = (markup) => /<option value="([^"]*)" selected="">/.exec(markup)?.[1];
const options = (markup) => [...markup.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map((found) => [found[1], found[2].replace(/&quot;/g, '"')]);

test('each lesson has a labelled choice of Counted, #Count 0 or Not sent', async () => {
  const markup = await line();
  assert.match(markup, /<select[^>]*aria-label="How Systems Make-Up goes to TEAMS"/);
  assert.deepEqual(options(markup), [['', 'Counted'], ['zero', '#Count 0 (make-up, "MU:")'], ['none', 'Not sent']]);
  assert.equal(selected(markup), '');
  assert.match(markup, /data-teams-route="counted"/);
  assert.match(markup, /type="checkbox" aria-label="Sync Systems Make-Up"/);
  assert.match(markup, /Send this one now/);
  assert.match(markup, /Sync only this/);
});

test('a lesson that is not sent has no box to check and nothing to send now', async () => {
  const markup = await line({ lesson: { route: 'none', text: 'Not sent to TEAMS', tone: 'neutral' } });
  assert.equal(selected(markup), 'none');
  assert.match(markup, /data-teams-route="none"/);
  assert.match(markup, />Not sent to TEAMS</);
  assert.doesNotMatch(markup, /type="checkbox"/);
  assert.doesNotMatch(markup, /Send this one now|Sync only this/);
  assert.match(markup, /<select/, 'it can still be set back');
});

test('a #Count 0 make-up on the teacher\'s own TEAMS assignment says its #Count and name stay', async () => {
  const own = await line({ lesson: { route: 'zero', own: true } });
  assert.equal(selected(own), 'zero');
  assert.match(own, /Your own TEAMS assignment: its #Count and name stay as you set them/);
  assert.match(own, /type="checkbox"/);
  assert.doesNotMatch(await line({ lesson: { route: 'zero', own: false } }), /Your own TEAMS assignment/);
});

test('the choice just made shows before the server answers, and a removed lesson has none', async () => {
  const pending = await line({ route: 'none', lesson: { route: '' } });
  assert.equal(selected(pending), 'none');
  assert.doesNotMatch(pending, /type="checkbox"/);
  assert.doesNotMatch(await line({ lesson: { removal: true } }), /<select/);
  assert.match(await line({ saving: true }), /<select[^>]*disabled=""/);
});
