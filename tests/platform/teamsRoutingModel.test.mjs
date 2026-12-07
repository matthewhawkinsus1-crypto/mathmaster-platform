// The routing screen's lines (teamsRoutingModel.js, phase 2b): every lesson
// section and every TEAMS assignment no lesson goes to, unmatched first, built
// only from the existing route, match and make-up models. Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import { readFileSync } from 'node:fs';

import { buildTeamsRouting, ROUTING_MAKEUP_MIXED_SEVERAL, ROUTING_MAKEUP_SEVERAL, routingMakeupToSave, routingMatchPayload, routingTeamsWords, savedRouteOf } from '../../src/platform/gradeTransfer/teamsRoutingModel.js';
import { buildTeamsCopyView, buildTeamsMakeupRows } from '../../src/platform/gradeTransfer/teamsGradebookCopyView.js';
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
  // setTeamsSyncCategory: Daily or Test (owner 2026-12-07), the same kind of setter as the route.
  assert.deepEqual(called, ['getTeamsSyncMirror', 'getTeamsSyncState', 'setTeamsSyncCategory', 'setTeamsSyncMakeupRule', 'setTeamsSyncMatches', 'setTeamsSyncRoute']);
  assert.doesNotMatch(screen, /teamsMakeupRules\.mjs|applyTeamsMakeup|publishTeamsSyncTargets/, 'no grade logic and no publish');
  const model = executableSource(readFileSync(path.join(repo, 'src/platform/gradeTransfer/teamsRoutingModel.js'), 'utf8'));
  assert.deepEqual([...model.matchAll(/^import .* from '([^']+)';$/gm)].map((found) => found[1]), ['./teamsSyncMatch.js', './teamsGradebookCopyView.js']);
});

// THE ROUTING SCREEN NEVER NARROWS A MAKE-UP RULE (review of #731). Its
// control edits one option; it rebuilt every change as a one-option rule and
// dropped `options` and `need`, so after phase 3 "all of A, B, C" would have
// been saved as "A alone". A several-option rule is shown read-only there,
// and any save that does not keep its options and need is refused.
test('the routing screen never saves a narrower make-up rule than the one stored', () => {
  const options = [{ assignmentId: 'mA', section: '', title: 'A' }, { assignmentId: 'mB', section: 'practice', title: 'B' }, { assignmentId: 'mC', section: '', title: 'C' }];
  const row = { key: 'quiz|test', current: { assignmentId: 'mA', section: '', title: 'A', effect: 'raise', cap: 70, options, need: 'all' } };
  // What the old control sent for a change of cap: one option, no need.
  assert.deepEqual(routingMakeupToSave(row, { assignmentId: 'mA', effect: 'raise', cap: 80, section: '' }), { refused: ROUTING_MAKEUP_SEVERAL });
  // Another work in the first slot, or "No make-up": refused too.
  assert.deepEqual(routingMakeupToSave(row, { assignmentId: 'mZ', effect: 'raise', cap: 70, section: '' }), { refused: ROUTING_MAKEUP_SEVERAL });
  assert.deepEqual(routingMakeupToSave(row, null), { refused: ROUTING_MAKEUP_SEVERAL });
  // Options kept but "any one" instead of "all": refused (it is a different rule).
  assert.deepEqual(routingMakeupToSave(row, { ...row.current, need: 1 }), { refused: ROUTING_MAKEUP_SEVERAL });
  // The whole stored choice with a new cap: sent whole.
  assert.deepEqual(routingMakeupToSave(row, { ...row.current, cap: 80 }), {
    rule: { options: options.map(({ assignmentId, section }) => ({ assignmentId, section })), need: 'all', cap: 80, effect: 'raise' },
  });
  // One option stored: changes as before, and "No make-up" clears it.
  const one = { key: 'q2|test', current: { assignmentId: 'mA', section: '', effect: 'raise', cap: 70 } };
  assert.deepEqual(routingMakeupToSave(one, { assignmentId: 'mB', effect: 'raise', cap: 70, section: 'practice' }), { rule: { options: [{ assignmentId: 'mB', section: 'practice' }], cap: 70, effect: 'raise' } });
  assert.deepEqual(routingMakeupToSave(one, null), { rule: null });
  assert.deepEqual(routingMakeupToSave({ key: 'none', current: null }, { assignmentId: 'mA', effect: 'raise', cap: 70, section: '' }).rule.options.length, 1);
  // The screen: the save goes through the guard, and a several-option rule is read-only there.
  const screen = executableSource(readFileSync(path.join(repo, 'src/components/teacher/TeamsRoutingScreen.jsx'), 'utf8'));
  assert.match(screen, /const saving = routingMakeupToSave\(row, chosen\);\s*if \(saving\.refused\)/);
  assert.match(screen, /api\.setTeamsSyncMakeupRule\(\{ classId, columns: row\.columns, rule: saving\.rule \}\)/);
  assert.doesNotMatch(screen, /makeupRuleToSave\(/, 'no other way to build the rule sent');
  assert.match(screen, /if \(shown && makeupChoiceOptions\(shown\)\.length > 1\) \{[\s\S]{0,400}data-routing-makeup-several/);
});

// Review round 2 of #731 (Note 1): a row whose sections differ skipped the
// guard above, so choosing one make-up there wrote a one-option rule to every
// section, replacing a several-option rule the teacher could not see.
test('a row whose sections differ never replaces a several-option rule, and shows each section\'s stored rule', () => {
  const B = '15001/55';
  const twoCopies = [
    { sectionRef: A, read: true, columns: [{ id: 'Q1', name: 'Quiz 3', category: 'Daily', due: 'Nov 12', source: 'teams' }] },
    { sectionRef: B, read: true, columns: [{ id: 'Q2', name: 'Quiz 3', category: 'Daily', due: 'Nov 12', source: 'teams' }] },
  ];
  const several = { options: [{ assignmentId: 'mA', section: '', title: 'A' }, { assignmentId: 'mB', section: '', title: 'B' }], need: 'all', effect: 'raise', cap: 70 };
  const [row] = buildTeamsMakeupRows({ copies: twoCopies, makeupRules: { [`${A}|Q1`]: several, [`${B}|Q2`]: { options: [{ assignmentId: 'mA', section: '', title: 'A' }], effect: 'raise', cap: 70 } } });
  assert.equal(row.current, 'mixed');
  assert.deepEqual(routingMakeupToSave(row, { assignmentId: 'mA', effect: 'raise', cap: 70, section: '' }), { refused: ROUTING_MAKEUP_MIXED_SEVERAL }, 'one option for every section would narrow "all of A, B"');
  assert.deepEqual(routingMakeupToSave(row, { assignmentId: 'mZ', effect: 'link', cap: 70, section: '' }), { refused: ROUTING_MAKEUP_MIXED_SEVERAL });
  assert.deepEqual(routingMakeupToSave(row, null), { refused: ROUTING_MAKEUP_MIXED_SEVERAL }, 'nor clear it');
  // The several-option rule itself, given to every section: saved whole.
  assert.deepEqual(routingMakeupToSave(row, row.stored[0].choice).rule, { options: [{ assignmentId: 'mA', section: '' }, { assignmentId: 'mB', section: '' }], need: 'all', cap: 70, effect: 'raise' });
  // Sections that differ with one option each: saved as before.
  const [plain] = buildTeamsMakeupRows({ copies: twoCopies, makeupRules: { [`${A}|Q1`]: { options: [{ assignmentId: 'mA', section: '' }], effect: 'raise', cap: 70 }, [`${B}|Q2`]: { options: [{ assignmentId: 'mB', section: '' }], effect: 'raise', cap: 70 } } });
  assert.equal(plain.current, 'mixed');
  assert.deepEqual(routingMakeupToSave(plain, { assignmentId: 'mA', effect: 'raise', cap: 70, section: '' }), { rule: { options: [{ assignmentId: 'mA', section: '' }], cap: 70, effect: 'raise' } });
  // The screen lists each section's stored rule on such a row.
  const screen = executableSource(readFileSync(path.join(repo, 'src/components/teacher/TeamsRoutingScreen.jsx'), 'utf8'));
  assert.match(screen, /\{mixed && \(\s*<ul[^>]*data-routing-makeup-stored>\s*\{\(row\.stored \|\| \[\]\)\.map\(\(entry\) => \([\s\S]{0,400}TEAMS \{entry\.sectionRef\}: \{entry\.choice \? makeupRuleSummary\(/);
});

// Review round 2 of #728, on this screen too: Extra credit cannot be chosen
// while the class's extra credit writes are off.
test('the routing screen\'s route picker offers Extra credit unless the class\'s stored writes are off', () => {
  const screen = executableSource(readFileSync(path.join(repo, 'src/components/teacher/TeamsRoutingScreen.jsx'), 'utf8'));
  assert.match(screen, /const extraCreditWrites = state\?\.capabilities\?\.extraCreditWrites !== false;/);
  assert.match(screen, /\{teamsRouteChoices\(extraCreditWrites\)\.map\(\(choice\) => <option key=\{choice\.value\} value=\{choice\.value\} disabled=\{choice\.disabled\}>/);
  assert.match(screen, /countsOnItsOwn=\{countsOnItsOwn\} extraCreditWrites=\{extraCreditWrites\} \/>/);
  const setRoute = screen.slice(screen.indexOf('setRoute: (targetKey, post, name) => {'), screen.indexOf('setMatch: (rowKey, columnId, name) => {'));
  assert.ok(setRoute.indexOf("if (post === 'extra' && !extraCreditWrites)") > 0 && setRoute.indexOf("if (post === 'extra' && !extraCreditWrites)") < setRoute.indexOf('setPendingRoutes'), 'refused before it is shown or sent');
});
