// Grade Export's make-up list with make-up rules (plan 2026-12-03, phase 1b):
// each make-up is "Link only" or "Raise the grade", with a cap, and a warning
// when the make-up also counts in TEAMS on its own. Rendered through Vite SSR
// (as tests/platform/teamsGradebookCopyRender.test.mjs). What the list is
// built from and what it saves: tests/platform/teamsMakeupRules.test.mjs.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { teamsMakeupParts } from '../../src/platform/gradeTransfer/teamsGradebookCopyView.js';

let vite = null;
const screen = async () => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  return vite.ssrLoadModule('/src/components/teacher/TeamsGradebookMirror.jsx');
};
after(async () => { await vite?.close(); });

const CLASS = 'alg1p1';
const targets = [{ key: `${CLASS}__mu1`, name: 'Quiz 1 make-up' }, { key: `${CLASS}__l1__warmup`, name: 'L1 - Warm-Up' }, { key: `${CLASS}__l1__dol`, name: 'L1 - DOL' }];

test('the make-up list offers Link only or Raise the grade, a cap, and warns when the work would help twice', async () => {
  const { TeamsMakeupList } = await screen();
  const assignments = [{ id: 'mu1', title: 'Quiz 1 make-up' }, { id: 'l1', title: 'Lesson 1' }];
  const draw = (props) => renderToStaticMarkup(React.createElement(TeamsMakeupList, { assignments, partsFor: (id) => teamsMakeupParts(targets, CLASS, id), ...props }));
  const plain = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');
  const row = (current, extra = {}) => ({ key: 'paper|test', name: 'Paper test', category: 'Test', due: 'Nov 10', mathmaster: false, columns: [], current, ...extra });
  const raised = draw({ rows: [row({ assignmentId: 'mu1', title: 'Quiz 1 make-up', section: '', effect: 'raise', cap: 80 })], countsOnItsOwn: () => true });
  assert.match(raised, /<option value="raise" selected="">Raise the grade<\/option><option value="link">Link only<\/option>/);
  assert.match(raised, /Highest grade it can give\s*<input[^>]*type="number"[^>]*min="1"[^>]*max="100"[^>]*value="80"/);
  assert.match(plain(raised), /the next sync raises their grade here to their make-up score, up to 80\. It never lowers a grade, and a grade it has raised stays raised if you change this later\./);
  assert.match(plain(raised), /only in TEAMS, so only a grade already there is raised: a blank stays blank\./);
  assert.match(plain(raised), /This make-up also counts in TEAMS as its own grade, so the same work helps a student twice\./);
  assert.doesNotMatch(plain(draw({ rows: [row({ assignmentId: 'mu1', title: 'Quiz 1 make-up', section: '', effect: 'raise', cap: 70 })] })), /helps a student twice/, 'no warning when it does not count on its own');
  // A link: no cap to set and no talk of raising; the warning is for a raise.
  const linked = draw({ rows: [row({ assignmentId: 'mu1', title: 'Quiz 1 make-up', section: '', effect: 'link', cap: 70 })], countsOnItsOwn: () => true });
  assert.match(linked, /<option value="link" selected="">Link only<\/option>/);
  assert.doesNotMatch(linked, /type="number"/);
  assert.doesNotMatch(plain(linked), /helps a student twice|raises their grade/);
  // No make-up: only the choice of work.
  const none = draw({ rows: [row(null)] });
  assert.equal((none.match(/<select/g) || []).length, 1);
  // A lesson with parts asks which part counts; a make-up with no grades yet says so.
  const parts = draw({ rows: [row({ assignmentId: 'l1', title: 'Lesson 1', section: 'dol', effect: 'raise', cap: 70 }, { mathmaster: true })] });
  assert.match(parts, /<option value="warmup">Warm-Up<\/option><option value="dol" selected="">DOL<\/option>/);
  assert.doesNotMatch(plain(parts), /a blank stays blank/, 'a lesson\'s own assignment is raised like any grade');
  assert.match(plain(parts), /A student who turned nothing in counts as 0\./);
  // A make-up with no effect saved shows as a raise: that is how a new one starts.
  assert.match(draw({ rows: [row({ assignmentId: 'mu1', title: 'Quiz 1 make-up', section: '' })] }), /<option value="raise" selected="">Raise the grade<\/option>/);
  assert.match(plain(draw({ rows: [row({ assignmentId: 'gone', title: 'Old work', section: '', effect: 'raise', cap: 70 })] })), /This make-up has no grades to send yet, so it raises nothing until it does\./);
  assert.match(plain(draw({ rows: [row('mixed')] })), /A grade is raised only when every section has the same make-up\./);
});

// PHASE 3: several options. Each option has its own choice of work and a
// Remove button, "How many are needed" offers any one / any N / all, the row
// ends in one line saying what the rule does, and a make-up used by another
// TEAMS assignment says so.
test('a make-up with several options: the options, how many are needed, the summary, and "also makes up"', async () => {
  const { TeamsMakeupList } = await screen();
  const assignments = [{ id: 'mu1', title: 'Quiz 1 make-up' }, { id: 'l1', title: 'Lesson 1' }, { id: 'mu2', title: 'Practice B' }];
  const plain = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');
  const options = [{ assignmentId: 'mu1', section: '', title: 'Quiz 1 make-up' }, { assignmentId: 'mu2', section: '', title: 'Practice B' }];
  const current = (need) => ({ assignmentId: 'mu1', title: 'Quiz 1 make-up', section: '', effect: 'raise', cap: 70, options, need });
  const rows = (need) => [
    { key: 'quiz 3|daily', name: 'Quiz 3', category: 'Daily', due: 'Nov 12', mathmaster: true, columns: [], current: current(need) },
    { key: 'quiz 4|daily', name: 'Quiz 4', category: 'Daily', due: 'Nov 19', mathmaster: true, columns: [], current: { assignmentId: 'mu1', title: 'Quiz 1 make-up', section: '', effect: 'raise', cap: 70 } },
  ];
  const markup = renderToStaticMarkup(React.createElement(TeamsMakeupList, { assignments, partsFor: (id) => teamsMakeupParts(targets, CLASS, id), rows: rows(1) }));
  const words = plain(markup);
  assert.match(markup, /aria-label="Option 2 for Quiz 3"[^>]*>.*<option value="mu2" selected="">Practice B<\/option>/s);
  assert.match(markup, /aria-label="Remove Practice B from the make-up for Quiz 3"/);
  assert.match(markup, /How many are needed\s*<select[^>]*><option value="1" selected="">Any one of them<\/option><option value="all">All of them<\/option><\/select>/);
  assert.match(words, /Raises Quiz 3 to the best score, at most 70, once a student finishes any one of Quiz 1 make-up or Practice B\./);
  assert.match(words, /Also makes up: Quiz 4\. Each is raised on its own, so one make-up can raise all of them\./);
  assert.match(words, /Also makes up: Quiz 3\./, 'and the other row names this one');
  assert.match(words, /An option under integrity review does not count until you close the review\./);
  assert.match(markup, /data-teams-makeup-add/, 'another option can be added');
  // "All of them": said so, and "and" between the options.
  const all = plain(renderToStaticMarkup(React.createElement(TeamsMakeupList, { assignments, partsFor: (id) => teamsMakeupParts(targets, CLASS, id), rows: rows('all') })));
  assert.match(all, /once a student finishes every one: Quiz 1 make-up and Practice B\./);
  assert.match(all, /When a student has finished every option and they have closed, the next sync raises their grade here, up to 70\./);
  // A one-option row has no "how many" and no Remove.
  const single = renderToStaticMarkup(React.createElement(TeamsMakeupList, { assignments, partsFor: (id) => teamsMakeupParts(targets, CLASS, id), rows: [rows(1)[1]] }));
  assert.doesNotMatch(single, /How many are needed|Remove /);
});
