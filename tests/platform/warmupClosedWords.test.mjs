/*
 * A CLOSED WARM-UP DOES NOT SAY WHO CLOSED IT (chromebook-day review, finding 21).
 *
 * getWarmupState says 'closed' both when the teacher closed the Warm-Up and
 * when its own time ran out, and the screen blamed the teacher for both.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the words for a closed Warm-Up are true whoever closed it', () => {
  const view = readFileSync(new URL('../../src/app/student/assignmentWorkspaceView.jsx', import.meta.url), 'utf8');
  const words = view.match(/warmupState\.status === 'closed'\s*\? '([^']+)'/)?.[1];
  assert.equal(words, 'The Warm-Up is closed for this class. Your saved work is available for review, but no new submission is allowed.');
  assert.doesNotMatch(view, /Your teacher closed the Warm-Up/);
});
