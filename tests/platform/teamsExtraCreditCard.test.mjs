// EXTRA CREDIT ON THE STUDENT'S TEAMS CARD (owner 2026-12-03, decisions 14
// and 15; decision 15 lifted after the live check of 2026-12-06). An extra
// credit assignment says "Extra credit"; it is never missing, never offers a
// make-up, and never appears in "what is lowering your grade". Its score is
// in the sums by TEAMS's measured rule (earned points only), so a class with
// extra credit shows its projected average whenever the sums give TEAMS's
// own, as any class does.
// functions/shared/myTeamsGrades.mjs (the server), src/platform/student/
// (the client's reader and the card's words), MyTeamsGrade.jsx (the screen).
// The class is tests/platform/fixtures/myTeamsExtraCredit.mjs, answered by
// the server's own planner. Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

import { MY_TEAMS_STATUS } from '../../functions/shared/myTeamsGrades.mjs';
import * as cardModule from '../../functions/shared/myTeamsGrades.mjs';
import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { buildTeamsGradebook, teamsItemsFor, TEAMS_FILTER } from '../../src/platform/student/teamsGradebookModel.js';
import { buildMyTeamsExtraCreditFixture, extraCreditCaps, planExtraCreditClass, TEAMS_EXTRA_NAMES, TEAMS_EXTRA_NOW } from './fixtures/myTeamsExtraCredit.mjs';

const answer = (options) => buildMyTeamsExtraCreditFixture(options).classes[0];
const named = (items, name) => items.find((item) => item.name === name);
const card = (options) => buildTeamsGradebook(normalizeMyTeamsGrades({ classes: [answer(options)] }).classes[0], { now: new Date(TEAMS_EXTRA_NOW) });

test('an extra credit assignment says "Extra credit" and is never missing, never a 0, never a make-up', () => {
  const sent = answer();
  // The teacher's own assignment TEAMS marks Extra Credit Only, with no grade for Ada.
  const bonus = named(sent.items, TEAMS_EXTRA_NAMES.bonus);
  assert.deepEqual([bonus.status, bonus.score, bonus.extraCredit, bonus.makeup, bonus.impact], [MY_TEAMS_STATUS.EXTRA_CREDIT, null, true, null, 0]);
  // A MathMaster Warm-Up routed Extra credit, 45 in TEAMS: below 70, and its
  // Recovery would be offered on ordinary work. Not on extra credit.
  const challenge = named(sent.items, TEAMS_EXTRA_NAMES.challenge);
  assert.deepEqual([challenge.status, challenge.score, challenge.extraCredit, challenge.makeup], [MY_TEAMS_STATUS.GRADED, 45, true, null]);
  assert.equal(named(answer({ routes: false, bonusExtraCredit: false }).items, TEAMS_EXTRA_NAMES.challenge).makeup?.kind, 'recovery', 'as ordinary work it would offer one');
  // Routed Extra credit, closed, Ada's grade 0: never sent, so nothing waits and nothing can be locked in.
  const graphing = named(sent.items, TEAMS_EXTRA_NAMES.graphing);
  assert.deepEqual([graphing.status, graphing.score, graphing.extraCredit, graphing.sendRequest.canRequest], [MY_TEAMS_STATUS.EXTRA_CREDIT, null, true, false]);
  // Ordinary work keeps its own rules: missing is missing, a low test has its retest.
  assert.equal(named(sent.items, TEAMS_EXTRA_NAMES.slope).status, MY_TEAMS_STATUS.MISSING);
  assert.equal(named(sent.items, TEAMS_EXTRA_NAMES.test).makeup?.kind, 'retest');
  assert.equal('extraCredit' in named(sent.items, TEAMS_EXTRA_NAMES.homework), false);
});

test('decision 15 lifted: a class with extra credit shows the projection when the sums give TEAMS\'s average', () => {
  const sent = answer();
  assert.equal(sent.average, 97, 'TEAMS: Daily (80 + 45 extra credit) / 100, Test 55');
  assert.deepEqual([sent.projected.shown, sent.projected.value, 'note' in sent.projected], [true, 60, false], 'Slope missing as 0: Daily 125 / 200');
  assert.equal(sent.possible.shown, true);
  assert.equal(cardModule.EXTRA_CREDIT_NO_ESTIMATE, undefined, 'the class-wide "no estimate" sentence is gone');
  // Extra credit is never a cost: no impact, and a graded one has no what-if (nothing raises it).
  for (const name of [TEAMS_EXTRA_NAMES.bonus, TEAMS_EXTRA_NAMES.challenge, TEAMS_EXTRA_NAMES.graphing]) {
    const item = named(sent.items, name);
    assert.deepEqual([item.impact, item.whatIf], [0, null], name);
  }
  // Ordinary work still costs: the missing Slope is lowering the grade.
  assert.ok(named(sent.items, TEAMS_EXTRA_NAMES.slope).impact > 0);
  // A what-if gets its average: the Slope at 100 is Daily 225 / 200 = 112.5, 0.6 x 112.5 + 0.4 x 55 = 89.5, 90.
  const asked = planExtraCreditClass().finish(extraCreditCaps(), { whatIfScores: { [named(sent.items, TEAMS_EXTRA_NAMES.slope).key]: 100 } }).classes[0];
  assert.equal(asked.whatIf.average, null, 'a closed lesson with no make-up earns nothing more, so the realistic what-if has nothing to hold');
  const pretend = planExtraCreditClass().finish(extraCreditCaps(), { sandbox: true, whatIfScores: { [named(sent.items, TEAMS_EXTRA_NAMES.slope).key]: 100 } }).classes[0];
  assert.equal(pretend.whatIf.average, 90);
  // TEAMS's average not what the sums give: no estimate, exactly as for any class.
  const differs = answer({ average: 60 });
  assert.deepEqual([differs.average, differs.projected.shown, differs.possible.shown, differs.moves], [60, false, false, []]);
  // The same class with no extra credit: the Bonus skipped is missing.
  const plain = answer({ routes: false, bonusExtraCredit: false });
  assert.equal(plain.projected.shown, true);
  assert.equal(named(plain.items, TEAMS_EXTRA_NAMES.bonus).status, MY_TEAMS_STATUS.MISSING, 'ordinary work skipped is missing');
  assert.ok(named(plain.items, TEAMS_EXTRA_NAMES.bonus).impact > 0);
});

test('the card: "Extra credit" in plain words, never under Missing or "Lowering my grade", and the projection shown', () => {
  const view = card();
  const bonus = named(view.items, TEAMS_EXTRA_NAMES.bonus);
  assert.equal(bonus.statusLabel, 'Extra credit');
  assert.equal(bonus.extraCredit, true);
  assert.ok(bonus.notes.includes('Extra credit. It can only help your grade. Skipping it does not count against you.'));
  assert.equal(bonus.lowering, false);
  assert.deepEqual(bonus.actions, []);
  const challenge = named(view.items, TEAMS_EXTRA_NAMES.challenge);
  assert.deepEqual([challenge.statusLabel, challenge.scoreText, challenge.lowering, challenge.raiseLine], ['Extra credit', '45', false, null]);
  assert.ok(challenge.notes.includes('Extra credit. It can only help your grade.'));
  assert.equal(view.projected?.text, '60');
  assert.equal('projectedNote' in view, false);
  const listed = (filter) => teamsItemsFor(view, filter).flatMap((group) => group.items).map((item) => item.name);
  for (const name of [TEAMS_EXTRA_NAMES.bonus, TEAMS_EXTRA_NAMES.challenge, TEAMS_EXTRA_NAMES.graphing]) {
    assert.ok(!listed(TEAMS_FILTER.MISSING).includes(name), `${name} is not missing`);
    assert.ok(!view.lowering.some((item) => item.name === name), `${name} is not lowering the grade`);
  }
  assert.ok(listed(TEAMS_FILTER.MISSING).includes(TEAMS_EXTRA_NAMES.slope));
  // "Lowering my grade" is no longer empty in a class with extra credit.
  assert.deepEqual(view.lowering.map((item) => item.name).sort(), [TEAMS_EXTRA_NAMES.slope, TEAMS_EXTRA_NAMES.test].sort());
});

test('the screen marks extra credit grades and has no "no estimate" note any more', () => {
  const screen = fs.readFileSync(new URL('../../src/components/student/MyTeamsGrade.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(screen, /data-teams-projected-note|projectedNote/);
  assert.match(screen, /data-teams-extra-credit=\{item\.extraCredit \? 'true' : undefined\}/);
});

// TEAMS'S OWN SETTING IS TRUSTED (review of #728, 2026-12-05). A lesson routed
// Extra credit but matched to the teacher's own TEAMS assignment, which TEAMS
// shows as Extra Credit Only N, is an ordinary grade: the sync never changes
// a teacher's own assignment, so the card must not say "It can only help your
// grade. Skipping it does not count against you." The route is used only
// where TEAMS's setting is unknown AND the sync makes the assignment.
import { planMyTeamsGrades } from '../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../functions/shared/teamsGradebookCopy.mjs';

test('extra credit: TEAMS\'s own Extra Credit Only wins over the route; the route counts only where unknown and the sync makes the assignment', () => {
  const NOW = Date.parse('2026-12-02T17:00:00Z');
  const CLASS = 'alg1-p2';
  const SECTION = '15001/02';
  const KEY = `${CLASS}__a-quiz`;
  const student = { studentId: 'u-ada', sisStudentId: '150021', createdAt: '2026-08-13T14:00:00Z' };
  const plan = ({ column, matched = true, route = true, writes = true }) => planMyTeamsGrades({
    student, classId: CLASS, className: 'Algebra I', now: NOW,
    classState: {
      sections: [{ sectionRef: SECTION, label: '' }],
      matchesReviewedAt: '2026-11-20T00:00:00Z',
      ...(column && matched ? { matches: { [`${KEY}@${SECTION}`]: { columnId: 'Q1', columnName: 'Quiz' } } } : {}),
      ...(column && !matched ? { columnMap: { [`${KEY}@${SECTION}`]: 'Q1' } } : {}),
      routes: route ? { [KEY]: { post: 'extra', at: '2026-11-29T00:00:00Z', by: 'teacher@example.org' } } : {},
      capabilities: { provisional: 'assignment-weight-zero', extraCreditWrites: writes },
    },
    copies: [{
      sectionRef: SECTION,
      copy: {
        version: TEAMS_COPY_VERSION, sectionRef: SECTION, readAt: '2026-12-02T00:00:00.000Z', markingPeriod: '3', averagesRead: true,
        columns: [
          { id: 'HW', name: 'Homework', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-10', dueDate: '2026-11-10', count: 1, max: 100, source: 'teams', lessonKey: '', extraCredit: false },
          ...(column ? [{ id: 'Q1', name: 'Quiz', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-25', dueDate: '2026-11-25', count: 1, max: 100, lessonKey: KEY, ...column }] : []),
        ],
        students: [{ sis: student.sisStudentId, average: 80, grades: { HW: 80 } }, { sis: '150022', average: 90, grades: { HW: 90, Q1: 90 } }],
      },
    }],
    targets: [{
      key: KEY, classId: CLASS, name: 'Quiz', category: 'Daily', assignedDate: '2026-11-25', dueDate: '2026-11-25', closed: true, countedWeight: 1,
      rows: [], withheld: [], excused: [], unresolved: [{ studentId: student.studentId, sisStudentId: student.sisStudentId, reason: 'No finalized canonical grade' }],
    }],
  }).finish({}, {}).classes[0];
  const quiz = (options) => plan(options).items.find((item) => item.name === 'Quiz');
  const words = (options) => buildTeamsGradebook(normalizeMyTeamsGrades({ classes: [plan(options)] }).classes[0], { now: new Date(NOW) }).items.find((item) => item.name === 'Quiz');
  const ordinary = { source: 'matched', extraCredit: false };
  // The review's case: routed Extra credit, matched to the teacher's own, TEAMS says N.
  assert.equal(quiz({ column: ordinary }).extraCredit, undefined);
  assert.equal(quiz({ column: ordinary }).status, MY_TEAMS_STATUS.MISSING, 'skipped, it is missing, as TEAMS counts it');
  assert.doesNotMatch(JSON.stringify(words({ column: ordinary })), /can only help|does not count against you/);
  // TEAMS says Y: extra credit, whatever the route.
  assert.equal(quiz({ column: { source: 'matched', extraCredit: true }, route: false }).extraCredit, true);
  // A column the sync made, TEAMS says N (the Y not set yet): TEAMS is trusted.
  assert.equal(quiz({ column: { source: 'created', extraCredit: false }, matched: false }).extraCredit, undefined);
  // Unknown (an extension older than 0.7.0): the route counts only where the sync made the assignment.
  assert.equal(quiz({ column: { source: 'matched', extraCredit: null } }).extraCredit, undefined, 'the teacher\'s own, unread: not extra credit');
  assert.equal(quiz({ column: { source: 'created', extraCredit: null }, matched: false }).extraCredit, true, 'the sync\'s own, unread: the route');
  // No TEAMS assignment yet: the sync will make it with Y.
  assert.equal(quiz({ column: null }).extraCredit, true);
  assert.equal(quiz({ column: null, route: false }).extraCredit, undefined);
  // Review round 2 of #728: while the class's extra credit writes are off, a
  // route saved before the server refused it is Counted on the card, so it is
  // never shown as extra credit TEAMS does not have, and the class keeps its
  // projected average.
  assert.equal(quiz({ column: null, writes: false }).extraCredit, undefined);
  assert.equal(quiz({ column: { source: 'created', extraCredit: null }, matched: false, writes: false }).extraCredit, undefined);
  assert.deepEqual(plan({ column: null, writes: false }).projected, plan({ column: null, route: false }).projected, 'the projection is as for a Counted lesson');
  assert.notDeepEqual(plan({ column: null }).projected, plan({ column: null, route: false }).projected, '(with writes on, extra credit changes it)');
});
