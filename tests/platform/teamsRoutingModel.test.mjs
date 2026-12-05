// The routing screen's lines (teamsRoutingModel.js, phase 2b): every lesson
// section and every TEAMS assignment no lesson goes to, unmatched first, built
// only from the existing route, match and make-up models. Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import { readFileSync } from 'node:fs';

import { buildTeamsRouting, routingMatchPayload, routingTeamsWords, savedRouteOf } from '../../src/platform/gradeTransfer/teamsRoutingModel.js';
import { buildTeamsCopyView } from '../../src/platform/gradeTransfer/teamsGradebookCopyView.js';
import { executableSource } from './helpers/sourceContract.mjs';
import { repo } from './helpers/firstLoadGraph.mjs';

const C = 'alg1p1';
const A = '15001/01';
const targets = [
  { key: `${C}__roots__classwork`, name: 'Roots - Classwork', dueDate: '2026-11-10', closed: true, rows: [] },
  { key: `${C}__lines__classwork`, name: 'Lines - Classwork', dueDate: '2026-11-04', closed: true, rows: [] },
  { key: `${C}__mu__classwork`, name: 'Roots Make-Up - Classwork', dueDate: '2026-11-12', closed: false, rows: [] },
  { key: `${C}__new__classwork`, name: 'Curves - Classwork', dueDate: '2026-11-20', closed: false, rows: [] },
];
const columns = [
  { id: 'A1', name: 'Roots - Classwork', category: 'Daily', dueDate: '2026-11-10', count: 1, max: 100, source: 'created', lessonKey: targets[0].key },
  { id: 'A2', name: '1. Classwork: Lines', category: 'Daily', dueDate: '2026-11-04', count: 1, max: 100, source: 'matched', lessonKey: targets[1].key },
  { id: 'T1', name: 'District Benchmark', category: 'Test', dueDate: '2026-11-05', count: 1, max: 100, source: 'teams', lessonKey: '' },
  { id: 'T2', name: 'Unit 3 Quiz (paper)', category: 'Test', dueDate: '2026-11-06', count: 1, max: 100, source: 'matched', lessonKey: `${C}__makeup:${A}:T2` },
  { id: 'T3', name: 'Notebook Check', category: 'Daily', dueDate: '2026-11-07', count: 1, max: 100, source: 'teams', lessonKey: '' },
];
const copies = buildTeamsCopyView({ sections: [{ sectionRef: A, copy: { readAt: 'x', gradebook: { version: 1, columns, students: [] } } }], targets });
const base = {
  targets, sections: [{ sectionRef: A }], copies,
  teamsColumns: { [A]: { readAt: 'x', columns: columns.map(({ id, name, dueDate }) => ({ id, name, dueDate })) } },
  columnMap: { [`${targets[0].key}@${A}`]: 'A1' },
  matches: { [`${targets[1].key}@${A}`]: { columnId: 'A2' } },
  routes: { [targets[2].key]: { post: 'none' } },
  makeupRules: { [`${A}|T2`]: { options: [{ assignmentId: 'm1', section: '', title: 'Quiz Retake' }], effect: 'raise', cap: 70 } },
};

test('unmatched lessons first, then your own TEAMS assignments, then the rest by due date', () => {
  const { lines, counts } = buildTeamsRouting(base);
  assert.deepEqual(lines.map((line) => [line.kind, line.name, line.unmatched]), [
    ['lesson', 'Curves - Classwork', true],
    ['teams', 'District Benchmark', true],
    ['teams', 'Notebook Check', true],
    ['teams', 'Unit 3 Quiz (paper)', true],
    ['lesson', 'Lines - Classwork', false],
    ['lesson', 'Roots - Classwork', false],
    ['lesson', 'Roots Make-Up - Classwork', false],
  ]);
  assert.deepEqual(counts, { lessons: 4, unmatched: 1, teamsOnly: 3, notSent: 1, withMakeup: 1 });
});

test('each lesson says where it goes, and a match choice lists only TEAMS assignments no other lesson goes to', () => {
  const { lines } = buildTeamsRouting(base);
  const line = (name) => lines.find((entry) => entry.name === name);
  assert.equal(routingTeamsWords(line('Roots - Classwork').sections[0], ''), 'The sync writes to "Roots - Classwork".');
  assert.equal(routingTeamsWords(line('Lines - Classwork').sections[0], ''), 'Matched to your "1. Classwork: Lines".');
  assert.equal(routingTeamsWords(line('Roots Make-Up - Classwork').sections[0], 'none'), 'Not sent: no TEAMS assignment.');
  assert.deepEqual(line('Curves - Classwork').sections[0].options.map((option) => option.id), ['T1', 'T2', 'T3'], 'not A1 (the sync writes it) nor A2 (matched)');
  assert.equal(line('Unit 3 Quiz (paper)').makeup.current.title, 'Quiz Retake', 'the hand-made assignment\'s rule is on its line');
});

test('a match chosen moves that TEAMS assignment off the list of your own, and is saved with every other saved match', () => {
  const pendingMatches = { [`${targets[3].key}@${A}`]: 'T1' };
  const { lines, table } = buildTeamsRouting({ ...base, pendingMatches });
  assert.equal(lines.some((line) => line.name === 'District Benchmark'), false);
  assert.equal(lines.find((line) => line.name === 'Curves - Classwork').unmatched, false);
  assert.deepEqual(routingMatchPayload(table, pendingMatches), [
    { targetKey: targets[1].key, sectionRef: A, columnId: 'A2' },
    { targetKey: targets[2].key, sectionRef: A, columnId: null },
    { targetKey: targets[3].key, sectionRef: A, columnId: 'T1' },
  ], 'the one the sync writes is not sent; the saved match is kept');
});

test('nothing is proposed: a lesson whose name fits a TEAMS assignment stays unmatched until the teacher chooses', () => {
  const named = [...columns, { id: 'T9', name: '4. Classwork: Curves', category: 'Daily', dueDate: '2026-11-20', source: 'teams', lessonKey: '' }];
  const { lines } = buildTeamsRouting({ ...base, matchesReviewedAt: null, teamsColumns: { [A]: { readAt: 'x', columns: named } } });
  assert.equal(lines.find((line) => line.name === 'Curves - Classwork').sections[0].columnId, '');
});

test('a route the screen does not know yet (a fourth one) is kept as saved, not shown as Counted', () => {
  assert.equal(savedRouteOf({ k: { post: 'extra' } }, 'k'), 'extra');
  const { lines } = buildTeamsRouting({ ...base, routes: { [targets[3].key]: { post: 'extra' } } });
  assert.equal(lines.find((line) => line.name === 'Curves - Classwork').route, 'extra');
  const screen = executableSource(readFileSync(path.join(repo, 'src/components/teacher/TeamsRoutingScreen.jsx'), 'utf8'));
  assert.match(screen, /!TEAMS_ROUTE_CHOICES\.some\(\(choice\) => choice\.value === line\.route\) && <option value=\{line\.route\}>/);
});

test('the screen saves only through the existing setters, and works out no grade', () => {
  const screen = executableSource(readFileSync(path.join(repo, 'src/components/teacher/TeamsRoutingScreen.jsx'), 'utf8'));
  const called = [...new Set([...screen.matchAll(/api\.(\w+)\(/g)].map((found) => found[1]))].sort();
  assert.deepEqual(called, ['getTeamsSyncMirror', 'getTeamsSyncState', 'setTeamsSyncMakeupRule', 'setTeamsSyncMatches', 'setTeamsSyncRoute']);
  assert.doesNotMatch(screen, /teamsMakeupRules\.mjs|applyTeamsMakeup|publishTeamsSyncTargets/, 'no grade logic and no publish');
  const model = executableSource(readFileSync(path.join(repo, 'src/platform/gradeTransfer/teamsRoutingModel.js'), 'utf8'));
  assert.deepEqual([...model.matchAll(/^import .* from '([^']+)';$/gm)].map((found) => found[1]), ['./teamsSyncMatch.js', './teamsGradebookCopyView.js']);
});
