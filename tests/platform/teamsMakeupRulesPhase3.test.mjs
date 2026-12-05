// MAKE-UP RULES, PHASE 3 (plan 2026-12-03; owner's ask of Dec 3): several
// options per rule — "any one", "any N", "all" — one make-up for several
// assignments, an option under review, and a confirmed zero on an option.
//
// The arithmetic is functions/shared/teamsMakeupRules.mjs; the publish and
// the student's card both call it. Synthetic students only.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import * as rules from '../../functions/shared/teamsMakeupRules.mjs';
import * as card from '../../functions/shared/myTeamsGrades.mjs';
import { answerAll } from './fixtures/teamsMakeupOneOptionScenarios.mjs';

/* ───────────── backward compatible ───────────── */

// EVERY ONE-OPTION RULE BEHAVES EXACTLY AS BEFORE. The golden answers were
// made by the code on main before phase 3 (commit 1142d8b), from the same
// scenarios: the publish's targets, raises, record and report, and the
// student's whole card with its what-if and next steps.
test('every one-option rule gives exactly the answers it gave before phase 3', () => {
  const golden = JSON.parse(readFileSync(new URL('./fixtures/teamsMakeupOneOptionGolden.json', import.meta.url), 'utf8'));
  const now = answerAll({ rules, card });
  assert.equal(now.publish.length, golden.publish.length);
  now.publish.forEach((scenario, index) => assert.deepEqual(scenario, golden.publish[index], `publish: ${scenario.name}`));
  assert.equal(now.cards.length, golden.cards.length);
  now.cards.forEach((scenario, index) => assert.deepEqual(scenario, golden.cards[index], `card: ${scenario.name}`));
});
