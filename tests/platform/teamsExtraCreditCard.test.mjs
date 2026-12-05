// EXTRA CREDIT ON THE STUDENT'S TEAMS CARD (owner 2026-12-03, decisions 14
// and 15). An extra credit assignment says "Extra credit"; it is never
// missing, never offers a make-up, and never appears in "what is lowering
// your grade". Until the owner's live check of how TEAMS counts it, a class
// with extra credit shows no projected average (nor a what-if, nor what can
// still be reached), and still shows TEAMS's own average.
// functions/shared/myTeamsGrades.mjs (the server), src/platform/student/
// (the client's reader and the card's words), MyTeamsGrade.jsx (the screen).
// The class is tests/platform/fixtures/myTeamsExtraCredit.mjs, answered by
// the server's own planner. Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

import { EXTRA_CREDIT_NO_ESTIMATE, MY_TEAMS_STATUS } from '../../functions/shared/myTeamsGrades.mjs';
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

test('decision 15: a class with extra credit shows TEAMS\'s average and no estimate of any kind', () => {
  const sent = answer();
  assert.equal(sent.average, 60);
  assert.deepEqual([sent.projected.shown, sent.projected.value, sent.projected.note], [false, null, EXTRA_CREDIT_NO_ESTIMATE]);
  assert.equal(sent.possible.shown, false);
  assert.deepEqual(sent.moves, []);
  sent.items.forEach((item) => assert.deepEqual([item.whatIf, item.sandbox, item.impact], [null, null, 0], item.name));
  // A what-if gets no average either.
  const asked = planExtraCreditClass().finish(extraCreditCaps(), { whatIfScores: { [named(sent.items, TEAMS_EXTRA_NAMES.slope).key]: 100 } }).classes[0];
  assert.equal(asked.whatIf.average, null);
  // The same class with no extra credit: the estimate is back. Only extra credit hid it.
  const plain = answer({ routes: false, bonusExtraCredit: false });
  assert.equal(plain.projected.shown, true);
  assert.equal(plain.projected.note, undefined);
  assert.equal(named(plain.items, TEAMS_EXTRA_NAMES.bonus).status, MY_TEAMS_STATUS.MISSING, 'ordinary work skipped is missing');
  assert.ok(named(plain.items, TEAMS_EXTRA_NAMES.bonus).impact > 0);
  // Extra credit TEAMS marks on the teacher's own assignment alone is enough.
  assert.equal(answer({ routes: false }).projected.shown, false);
});

test('the card: "Extra credit" in plain words, never under Missing or "Lowering my grade", and the note in place of the estimate', () => {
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
  assert.equal(view.projected, null);
  assert.equal(view.projectedNote, EXTRA_CREDIT_NO_ESTIMATE);
  assert.deepEqual(view.whatIfItems, []);
  const listed = (filter) => teamsItemsFor(view, filter).flatMap((group) => group.items).map((item) => item.name);
  for (const name of [TEAMS_EXTRA_NAMES.bonus, TEAMS_EXTRA_NAMES.challenge, TEAMS_EXTRA_NAMES.graphing]) {
    assert.ok(!listed(TEAMS_FILTER.MISSING).includes(name), `${name} is not missing`);
    assert.ok(!view.lowering.some((item) => item.name === name), `${name} is not lowering the grade`);
  }
  assert.ok(listed(TEAMS_FILTER.MISSING).includes(TEAMS_EXTRA_NAMES.slope));
  // Every sentence a 9th grader reads here is short and plain.
  for (const sentence of EXTRA_CREDIT_NO_ESTIMATE.split(/(?<=\.)\s/)) assert.ok(sentence.split(/\s+/).length <= 20, sentence);
});

test('the screen draws the note where the projected average would be, and marks extra credit grades', () => {
  const screen = fs.readFileSync(new URL('../../src/components/student/MyTeamsGrade.jsx', import.meta.url), 'utf8');
  assert.match(screen, /\{!gradebook\.projected && gradebook\.projectedNote && \(\s*<p data-teams-projected-note[^>]*>\s*\{gradebook\.projectedNote\}/);
  assert.match(screen, /data-teams-extra-credit=\{item\.extraCredit \? 'true' : undefined\}/);
});
