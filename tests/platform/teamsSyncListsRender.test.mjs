// The two lists of a class in Grade Export's "Automatic TEAMS sync", rendered
// through Vite SSR: the checklist that removes several lessons at once
// (TeamsRemovalList.jsx; the owner, 2026-12-02) and the dropdowns that match
// lessons to TEAMS assignments (TeamsMatchList.jsx). What a teacher, a
// keyboard and a screen reader are given. Synthetic data.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { applyPendingTeamsOps } from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';

// One Vite server for the file.
let vite = null;
const load = async (file) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  return (await vite.ssrLoadModule(`/src/components/teacher/${file}`)).default;
};
after(async () => { await vite?.close(); });

const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const CLASS = 'c-alg1-p1';
const TARGETS = ['Classwork', 'DOL', 'Practice', 'Warm-Up'].flatMap((part) => ['Nth Roots', 'Radicals', 'Slope'].map((lesson) => ({
  key: `${CLASS}__${lesson.toLowerCase().replace(' ', '-')}__${part.toLowerCase()}`, name: `${lesson} - ${part}`, dueDate: '2026-11-20', assignedDate: '2026-11-18', closed: true,
})));
const keyOf = (name) => TARGETS.find((target) => target.name === name).key;
const noop = () => {};

const removalList = async (props = {}) => {
  const TeamsRemovalList = await load('TeamsRemovalList.jsx');
  return renderToStaticMarkup(React.createElement(TeamsRemovalList, {
    classId: CLASS, className: 'Algebra I - 1', targets: TARGETS, state: { sections: [{ sectionRef: '15001/01' }], removals: {}, lastStep: null },
    ticked: new Set(), onTicked: noop, onRemove: noop, onRestore: noop, onConfirm: noop, ...props,
  }));
};

test('every lesson is a labelled tick box, and Remove waits for a tick', async () => {
  const markup = await removalList();
  const boxes = markup.match(/<input type="checkbox"[^>]*>/g) || [];
  assert.equal(boxes.length, TARGETS.length, 'one box for each lesson that can be removed');
  // Each box is inside its own label, with the lesson's name: the whole row is the target.
  const rows = markup.match(/<li data-teams-remove-option="[^"]+"><label style="[^"]*">.*?<\/label><\/li>/g) || [];
  assert.equal(rows.length, TARGETS.length);
  assert.ok(rows.every((row) => /min-height:44px/.test(row)), 'each row is at least 44px tall');
  assert.match(rows[0], /<input type="checkbox"[^>]*data-key="[^"]+"[^>]*\/><span>Nth Roots - Classwork<\/span>/, 'in name order');
  assert.doesNotMatch(markup, /checked=""/, 'nothing is ticked to begin with');
  // The group is named, and the list is reachable and scrollable by keyboard.
  assert.match(markup, /<fieldset[^>]*data-teams-remove-choices[^>]*><legend[^>]*>Lessons to remove from TEAMS for Algebra I - 1<\/legend>/);
  assert.match(markup, /<ul[^>]*tabindex="0"[^>]*aria-label="Lessons that can be removed from TEAMS for Algebra I - 1"/);
  assert.match(markup, /<label for="teams-remove-search-c-alg1-p1"[^>]*>Find a lesson<input id="teams-remove-search-c-alg1-p1"/, 'the search is labelled');
  const remove = /<button[^>]*data-teams-remove-many[^>]*>([^<]*)<\/button>/.exec(markup);
  assert.match(remove[0], /disabled=""/, 'nothing to remove until a lesson is ticked');
  assert.equal(remove[1], 'Remove from TEAMS…');
  assert.match(text(markup), /0 of 12 ticked/);
  assert.doesNotMatch(markup, /role="dialog"/, 'no question until Remove is pressed');
});

test('ticked lessons are counted on the button, and the count is announced', async () => {
  const ticked = new Set([keyOf('Slope - DOL'), keyOf('Nth Roots - Warm-Up'), 'c-alg1-p1__gone__dol']);
  const markup = await removalList({ ticked });
  assert.equal((markup.match(/checked=""/g) || []).length, 2);
  const remove = /<button[^>]*data-teams-remove-many[^>]*>([^<]*)<\/button>/.exec(markup);
  assert.doesNotMatch(remove[0], /disabled/);
  assert.equal(remove[1], 'Remove 2 from TEAMS…', 'a tick for a lesson no longer in the list is not counted');
  assert.match(markup, /<span class="tw-small" role="status">2 of 12 ticked<\/span>/);
  assert.match(text(markup), /Tick all 12 shown/);
  assert.match(text(markup), /Untick all/);
});

test('a lesson being removed leaves the checklist at once and reads "Saving…", with nothing to press until the server answers', async () => {
  const server = { sections: [{ sectionRef: '15001/01' }], removals: {}, lastStep: null };
  const state = applyPendingTeamsOps(server, [{ kind: 'remove', targetKeys: [keyOf('Slope - DOL'), keyOf('Radicals - DOL')], at: '2026-12-02T15:00:00Z' }]);
  const markup = await removalList({ state });
  assert.equal((markup.match(/data-teams-remove-option=/g) || []).length, TARGETS.length - 2);
  const removed = markup.match(/<li class="tw-stack"[^>]*data-teams-removal="[^"]+"[^>]*>.*?<\/li>/g) || [];
  assert.equal(removed.length, 2);
  removed.forEach((entry) => {
    assert.match(entry, /data-pending="true"/);
    assert.match(text(entry), /Saving…/);
    assert.match(entry, /<button[^>]*disabled=""[^>]*>Send to TEAMS again<\/button>/, 'it cannot be sent again before it is saved');
  });
  assert.match(removed[0], /aria-label="Send to TEAMS again: Radicals - DOL"/, 'each lesson\'s button says which lesson');
});

test('a removed lesson holding grades asks for the typed count, as before', async () => {
  const dol = keyOf('Slope - DOL');
  const state = {
    sections: [{ sectionRef: '15001/01' }],
    removals: { [dol]: { requestedAt: '2026-11-18T10:00:00Z' } },
    lastStep: { at: '2026-11-18T12:00:00Z', removals: [{ targetKey: dol, sectionRef: '15001/01', state: 'confirm', gradeCount: 7 }] },
  };
  const markup = await removalList({ state });
  assert.match(text(markup), /Slope - DOL TEAMS 15001\/01 Has grades in TEAMS\. Confirm below before it is removed\. 7 grades\./);
  assert.match(markup, /<label for="teams-confirm-c-alg1-p1-[^"]+"[^>]*>Type 7 to remove its 7 TEAMS grades with it<input/);
  assert.match(markup, /<button[^>]*disabled=""[^>]*>Remove with its grades<\/button>/, 'not until the count is typed');
  assert.match(text(markup), /Lessons to remove from TEAMS for Algebra I - 1/, 'the other lessons can still be ticked');
});

test('a class with nothing left to remove says so', async () => {
  const state = { sections: [{ sectionRef: '15001/01' }], removals: Object.fromEntries(TARGETS.map((target) => [target.key, { requestedAt: '2026-12-01T10:00:00Z' }])), lastStep: null };
  const markup = await removalList({ state });
  assert.match(text(markup), /No lessons to remove\./);
  assert.doesNotMatch(markup, /data-teams-remove-many/);
});

test('each lesson\'s dropdown is labelled with the lesson, holds the section\'s TEAMS assignments, and shows what is saved, suggested or in conflict', async () => {
  const TeamsMatchList = await load('TeamsMatchList.jsx');
  const columns = [
    { id: 'T1', name: '1. Warm-up: Nth Roots', dueDate: '2026-11-20', assignedDate: '2026-11-18' },
    { id: 'T2', name: '2. DOL/ET: Slope', dueDate: '2026-11-20', assignedDate: '2026-11-18' },
    { id: 'T3', name: 'Quiz 4', dueDate: '', assignedDate: '' },
  ];
  const render = (props = {}) => renderToStaticMarkup(React.createElement(TeamsMatchList, {
    classId: CLASS, className: 'Algebra I - 1', targets: TARGETS,
    sections: [{ sectionRef: '15001/01' }, { sectionRef: '15001/51' }],
    teamsColumns: { '15001/01': { readAt: '2026-12-02T15:00:00Z', columns } },
    matches: { [`${keyOf('Radicals - Practice')}@15001/01`]: { columnId: 'T3' } },
    columnMap: { [`${keyOf('Slope - Classwork')}@15001/01`]: 'T3' },
    onSave: noop,
    ...props,
  }));
  const markup = render();
  const selects = markup.match(/<select[^>]*>.*?<\/select>/g) || [];
  assert.equal(selects.length, TARGETS.length - 1, 'one dropdown for each lesson section the sync does not already write');
  // Every dropdown has its lesson as its label.
  const rows = markup.match(/<li class="tw-stack"[^>]*data-teams-match="[^"]+">.*?<\/li>/g) || [];
  assert.equal(rows.length, TARGETS.length);
  rows.filter((row) => row.includes('<select')).forEach((row) => {
    const id = /<label for="([^"]+)"/.exec(row)[1];
    assert.ok(row.includes(`<select id="${id}"`), 'the label is the dropdown\'s own');
  });
  const rowOf = (name) => rows.find((row) => row.includes(`>${name}</label>`));
  // Until the teacher reaches for a dropdown it holds what it shows closed:
  // "New TEAMS assignment" and the one chosen. (Reaching for it lists them all: the next test.)
  assert.match(selects[0], /^<select[^>]*><option value="" selected="">New TEAMS assignment \(the sync makes it\)<\/option><\/select>$/);
  assert.match(rowOf('Nth Roots - Warm-Up'), /<option value="">New TEAMS assignment \(the sync makes it\)<\/option><option value="T1" selected="">1\. Warm-up: Nth Roots · due 11\/20<\/option><\/select>/, 'with its due date');
  assert.match(rowOf('Radicals - Practice'), /<option value="T3" selected="">/, 'a saved match is shown');
  assert.doesNotMatch(rowOf('Radicals - Practice'), /Suggested/);
  assert.match(rowOf('Nth Roots - Warm-Up'), /<option value="T1" selected="">[\s\S]*Suggested/, 'a suggestion is chosen and marked');
  assert.match(rowOf('Slope - DOL'), /<option value="T2" selected="">[\s\S]*Suggested/);
  assert.match(text(rowOf('Slope - Classwork')), /The sync already writes to "Quiz 4"\./);
  // The section that was not read is named, and Save waits for it.
  assert.match(text(markup), /MathMaster has not read TEAMS 15001\/51 yet\./);
  assert.match(markup, /<button[^>]*disabled=""[^>]*data-teams-match-save[^>]*>Save matches<\/button>/);

  const read = render({ teamsColumns: { '15001/01': { readAt: '2026-12-02T15:00:00Z', columns }, '15001/51': { readAt: '2026-12-02T15:00:00Z', columns: [] } } });
  assert.doesNotMatch(/<button[^>]*data-teams-match-save[^>]*>/.exec(read)[0], /disabled/, 'every section read, nothing chosen twice: Save is offered');
  const saving = render({ saving: true, teamsColumns: { '15001/01': { readAt: '2026-12-02T15:00:00Z', columns } }, sections: [{ sectionRef: '15001/01' }] });
  assert.match(saving, /<button[^>]*disabled=""[^>]*data-teams-match-save[^>]*>Saving…<\/button>/);
  assert.equal((saving.match(/<select[^>]*disabled=""/g) || []).length, TARGETS.length - 1, 'no choice can change while the save is on its way');
});

test('a dropdown lists every TEAMS assignment the moment the teacher reaches for it, by keyboard, mouse or touch', async () => {
  const { componentSource, executableSource, region } = await import('./helpers/sourceContract.mjs');
  const source = executableSource(componentSource('src/components/teacher/TeamsMatchList.jsx'));
  const row = region(source, 'const MatchRow = memo(function MatchRow(', '\n});', 'one dropdown');
  // Before: the one chosen (if any). After: all of them, for good.
  assert.match(row, /const listed = reached \? columns : columns\.filter\(\(column\) => column\.id === value\);/);
  assert.match(row, /const reach = reached \? undefined : \(\) => setReached\(true\);/, 'once reached, it keeps the whole list');
  assert.doesNotMatch(row, /setReached\(false\)/);
  // Focus is the keyboard and a screen reader; pointer, mouse and touch going
  // down all come before the browser opens the list.
  for (const event of ['onFocus', 'onPointerDown', 'onMouseDown', 'onTouchStart', 'onKeyDown']) {
    assert.match(row, new RegExp(`${event}=\\{reach\\}`), `${event} lists them all`);
  }
  assert.match(row, /\{listed\.map\(\(column\) => \(\s*<option key=\{column\.id\} value=\{column\.id\}>/);
});
