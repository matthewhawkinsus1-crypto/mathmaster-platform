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
