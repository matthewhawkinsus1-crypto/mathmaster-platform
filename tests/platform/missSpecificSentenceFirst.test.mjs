/*
 * AFTER A MISS, THE MOST SPECIFIC SENTENCE COMES FIRST (browser check of the
 * Thanksgiving packets, docs/reviews/2026-11-21-thanksgiving-packet-tool-check.md,
 * "Every tool (the question frame)").
 *
 * The box below a question said "Not quite. You can try again — tries are
 * unlimited on this question." and only under it the miss's own message, the
 * one that says what to fix. The box now leads with that message on a miss;
 * "Your last try" keeps the same order once the student edits. A correct
 * outcome keeps its sentence first. (A tool's result area is pinned in
 * toolAttemptOutcomeOffers.test.mjs, rendered.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { executableSource, region } from './helpers/sourceContract.mjs';

const engine = executableSource(readFileSync(new URL('../../src/QuestionEngine.jsx', import.meta.url), 'utf8'));

test('the outcome box leads a miss with its own message, before the generic sentence', () => {
  const box = region(engine, '{feedback && !feedback.blocked && showOutcomeFeedback && !outcomeInTool', '</div>\n      )}', 'the engine outcome box');
  const first = box.indexOf('{missSpecificFirst ? (');
  const generic = box.indexOf('{attemptOutcomeText}');
  assert.ok(first >= 0 && generic >= 0, 'both are in the box');
  assert.ok(first < generic, 'the miss message is drawn before the outcome sentence');
  // Drawn once: the later block is only for when it did not lead.
  assert.match(box, /\{attemptOutcomeSpecific && !missSpecificFirst && \(/);
  // Only a miss leads with it.
  const rule = region(engine, 'const missSpecificFirst = ', ';', 'the rule');
  assert.match(rule, /!feedback\.isCorrect/);
  assert.match(rule, /attemptOutcomeSpecific/);
});

test('"Your last try" keeps the same order', () => {
  const last = region(engine, 'className="mathmaster-previous-miss"', '</div>\n      )}', 'your last try');
  const specific = last.indexOf('previousMiss.specific ?');
  const generic = last.indexOf('{previousMiss.text}');
  assert.ok(specific >= 0 && generic >= 0);
  assert.ok(specific < generic, 'the specific words, then the outcome sentence');
});
