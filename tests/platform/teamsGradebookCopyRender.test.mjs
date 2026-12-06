// The whole TEAMS gradebook in Grade Export (TeamsGradebookMirror.jsx
// TeamsGradebookCopy), rendered through Vite SSR from the view the copy makes
// (teamsGradebookCopyView.js). Synthetic data.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { buildTeamsGradebookCopy } from '../../functions/shared/teamsGradebookCopy.mjs';
import { normalizeTeamsReadback } from '../../functions/shared/teamsSyncServer.mjs';
import { buildTeamsCopyView } from '../../src/platform/gradeTransfer/teamsGradebookCopyView.js';

// One Vite server for the file: the screen's module graph loads Firebase once.
let vite = null;
const screen = async () => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  return vite.ssrLoadModule('/src/components/teacher/TeamsGradebookMirror.jsx');
};
after(async () => { await vite?.close(); });

const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ');
const REF = '15001/01';

const viewOf = ({ averages = { 1500101: 91, 1500102: 'NG' }, sections = null } = {}) => {
  const gradebook = normalizeTeamsReadback({
    markingPeriods: [{ id: '3' }],
    roster: [{ sisStudentId: '1500101' }, { sisStudentId: '1500102' }, { sisStudentId: '1500109' }],
    columns: [
      { id: 'C1', name: '1. Warm-up: Systems', category: 'Daily', markingPeriod: '3', dueDate: '2026-11-17', weight: 1, max: 100 },
      { id: 'C2', name: 'District M3 T1 Assessment', category: 'Test', markingPeriod: '3', dueDate: '2026-11-12', weight: 1, max: 100 },
      { id: 'C3', name: '2. Classwork: Systems', category: 'Daily', markingPeriod: '3', dueDate: '2026-11-17', weight: 0, max: 100 },
    ],
    cells: { C1: { 1500101: 90, 1500102: 0 }, C2: { 1500101: 92 }, C3: {} },
    ...(averages ? { averages } : {}),
  }, REF);
  const copy = buildTeamsGradebookCopy({ gradebook, plans: [{ key: 'w', targetKey: 'warmup', sectionRef: REF, columnId: 'C1', columnSource: 'created' }], at: '2026-12-02T15:00:00.000Z' });
  return buildTeamsCopyView({
    sections: sections || [{ sectionRef: REF, copy: { readAt: copy.readAt, gradebook: copy } }],
    targets: [{ key: 'warmup', name: 'Systems - Warm-Up' }],
    studentIdFor: (sis) => ({ 1500101: 'u-ada', 1500102: 'u-ben' })[sis] || '',
    labelFor: ({ studentId }) => ({ 'u-ada': 'Ada Lovelace', 'u-ben': 'Ben Ito' })[studentId],
  });
};

test('the whole TEAMS gradebook renders every assignment, every grade and TEAMS\'s average, and says what it could not read', async () => {
  const { TeamsGradebookCopy } = await screen();
  const render = (section) => text(renderToStaticMarkup(React.createElement(TeamsGradebookCopy, { section, className: 'Period 1' })));

  const [section] = viewOf();
  const shown = render(section);
  assert.match(shown, /TEAMS 15001\/01, marking period 3: 3 students, 3 assignments \(1 from MathMaster, 2 only in TEAMS\)/);
  assert.match(shown, /Student TEAMS average 1\. Warm-up: Systems Daily · Nov 17 MathMaster District M3 T1 Assessment Test · Nov 12 2\. Classwork: Systems Daily · Nov 17 · not counted Ada/);
  assert.match(shown, /Ada Lovelace 91 90 92 —/);
  assert.match(shown, /Ben Ito NG 0 — —/);
  assert.match(shown, /Not in MathMaster · ID 1500109 — — — —/);
  assert.match(shown, /1 student is in TEAMS but not in this MathMaster class/);
  assert.doesNotMatch(shown, /averages were not read/);

  const [noAverages] = viewOf({ averages: null });
  assert.match(render(noAverages), /TEAMS's averages were not read\. Update the MathMaster TEAMS extension to 0\.5\.2 and press Preview\./);
  assert.match(render(noAverages), /Ada Lovelace 90 92 —/, 'no average column value, not a dash, when it was not read');

  const [unread, large] = viewOf({ sections: [{ sectionRef: '15001/55', copy: null }, { sectionRef: '15001/66', copy: { tooLarge: true } }] });
  assert.match(render(unread), /TEAMS 15001\/55: no copy yet\. Press Preview in the MathMaster TEAMS extension; it changes nothing in TEAMS\./);
  assert.match(render(large), /TEAMS 15001\/66 has too many grades to keep a copy of\./);
});

test('the make-up list shows each TEAMS assignment with its make-up, and says when a class has none to choose', async () => {
  const { TeamsMakeupList } = await screen();
  const rows = [
    { key: 'district|test', name: 'District M3 T1 Assessment', category: 'Test', due: 'Nov 12', mathmaster: false, columns: [], current: { assignmentId: 'm1', title: 'M3 T1 Make-Up', section: '', effect: 'link', cap: 70 } },
    { key: 'warm|daily', name: '1. Warm-up: Systems', category: 'Daily', due: 'Nov 17', mathmaster: true, columns: [], current: 'mixed' },
    { key: 'gone|daily', name: 'Quiz', category: 'Daily', due: '', mathmaster: false, columns: [], current: { assignmentId: 'old', title: 'Old Retest', section: '', effect: 'link', cap: 70 } },
  ];
  const markup = renderToStaticMarkup(React.createElement(TeamsMakeupList, { rows, assignments: [{ id: 'm1', title: 'M3 T1 Make-Up' }, { id: 'm2', title: 'Systems Recovery' }] }));
  const shown = text(markup);
  assert.match(shown, /Make-ups for grades below 70/);
  assert.match(shown, /District M3 T1 Assessment · Test · due Nov 12 · in TEAMS only/);
  assert.match(shown, /1\. Warm-up: Systems · Daily · due Nov 17 · MathMaster/);
  assert.match(markup, /<option value="m1" selected="">M3 T1 Make-Up<\/option>/);
  assert.match(markup, /<option value="__mixed" disabled="" selected="">Different in each section<\/option>/);
  assert.match(markup, /<option value="old" selected="">Old Retest<\/option>/, 'a make-up no longer listed stays shown');
  // One choice of make-up for each TEAMS assignment. (An assignment with a
  // make-up also has what the make-up does: a link only, or raise the grade.)
  assert.equal((markup.match(/<select id="makeup-/g) || []).length, 3);
  assert.equal((markup.match(/<option value="link" selected="">Link only<\/option>/g) || []).length, 2, 'a make-up saved before rules is a link (buildTeamsMakeupRows says so)');
  assert.match(markup, /<label for="makeup-district\|test"/, 'each choice is labelled');

  const none = text(renderToStaticMarkup(React.createElement(TeamsMakeupList, { rows, assignments: [] })));
  assert.match(none, /This class has no MathMaster assignments to choose yet\./);
  assert.equal(renderToStaticMarkup(React.createElement(TeamsMakeupList, { rows: [], assignments: [] })), '');
});

// Review round 2 of #727: a row whose sections differ shows each section's
// stored rule, and a several-option one can be given to every section whole.
test('a make-up row whose sections differ shows each section\'s stored rule', async () => {
  const { TeamsMakeupList } = await screen();
  const several = { assignmentId: 'm1', title: 'Practice A', section: '', effect: 'raise', cap: 70, options: [{ assignmentId: 'm1', section: '', title: 'Practice A' }, { assignmentId: 'm2', section: '', title: 'Practice B' }], need: 'all' };
  const one = { assignmentId: 'm1', title: 'Practice A', section: '', effect: 'raise', cap: 70 };
  const rows = [{ key: 'quiz|daily', name: 'Quiz 3', category: 'Daily', due: 'Nov 12', mathmaster: true, columns: [], current: 'mixed', stored: [
    { sectionRef: '15001/05', columnId: 'C3', choice: several },
    { sectionRef: '15001/55', columnId: 'D3', choice: one },
  ] }];
  const markup = renderToStaticMarkup(React.createElement(TeamsMakeupList, { rows, assignments: [{ id: 'm1', title: 'Practice A' }, { id: 'm2', title: 'Practice B' }] }));
  const shown = text(markup);
  assert.match(shown, /TEAMS 15001\/05: Raises Quiz 3 to the average of all 2, at most 70, once a student finishes every one: Practice A and Practice B\./);
  assert.match(shown, /TEAMS 15001\/55: Raises Quiz 3 to the make-up score, at most 70, once a student finishes Practice A\./);
  assert.equal((markup.match(/data-teams-makeup-use-everywhere/g) || []).length, 1, 'only the several-option rule offers "Use this in every section"');
});

