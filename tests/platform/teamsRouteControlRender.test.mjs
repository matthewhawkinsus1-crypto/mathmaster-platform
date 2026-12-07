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

test('each lesson has a labelled choice of Counted, #Count 0, Extra credit or Not sent', async () => {
  const markup = await line();
  assert.match(markup, /<select[^>]*aria-label="How Systems Make-Up goes to TEAMS"/);
  // Extra credit was added with the extra credit route (teamsSyncExtraCredit.test.mjs).
  // On by default (live check of 2026-12-06); in a class whose stored
  // extra credit writes are false it is shown but cannot be chosen.
  assert.deepEqual(options(markup), [['', 'Counted'], ['zero', '#Count 0 (make-up, "MU:")'], ['extra', 'Extra credit'], ['none', 'Not sent']]);
  assert.doesNotMatch(markup, /disabled=""/);
  const off = await line({ extraCreditWrites: false });
  assert.deepEqual(options(off), [['', 'Counted'], ['zero', '#Count 0 (make-up, "MU:")'], ['extra', 'Extra credit (off for this class)'], ['none', 'Not sent']]);
  assert.match(off, /<option value="extra" disabled="">/);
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

test('the matching list says which lessons are not sent, so "New TEAMS assignment" is not read as a promise', async () => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  const TeamsMatchList = (await vite.ssrLoadModule('/src/components/teacher/TeamsMatchList.jsx')).default;
  const targets = ['Systems Make-Up', 'Systems - Classwork'].map((name, index) => ({ key: `alg1p1__systems__${index ? 'classwork' : 'makeup'}`, name, dueDate: '2026-11-17', assignedDate: '2026-11-16', closed: true }));
  const render = (routes) => renderToStaticMarkup(React.createElement(TeamsMatchList, {
    classId: 'alg1p1', className: 'Algebra I - 1', targets, sections: [{ sectionRef: '15001/01' }],
    teamsColumns: { '15001/01': { readAt: '2026-12-02T15:00:00Z', columns: [] } }, matches: {}, columnMap: {}, routes, onSave: () => {},
  }));
  const pill = /Not sent to TEAMS: the sync makes and writes nothing for it/g;
  assert.equal((render({ alg1p1__systems__makeup: { post: 'none' } }).match(pill) || []).length, 1);
  assert.match(render({ alg1p1__systems__makeup: { post: 'none' } }), /data-teams-match="alg1p1__systems__makeup@15001\/01">(?:(?!<\/li>).)*Not sent to TEAMS/s);
  assert.equal((render({ alg1p1__systems__makeup: { post: 'zero' } }).match(pill) || []).length, 0);
  assert.equal((render(undefined).match(pill) || []).length, 0);
  assert.match(render(undefined), /unless you set it to Not sent in the TEAMS gradebook above/);
});
