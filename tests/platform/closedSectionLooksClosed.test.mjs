import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describeRuntimeSaveLine, saveLineWhenClosed } from '../../src/platform/student/saveStatusModel.js';

// A student on a Warm-Up question when it closed kept a white answer box with
// the ring of the box being typed in, over "Draft saved on this device. You
// may keep working." The box takes no typing (polish walk, row 322).
const read = (path) => readFileSync(path, 'utf8');

test('the save line never says to keep working in a closed section, and still says what is saved', () => {
  assert.equal(saveLineWhenClosed(describeRuntimeSaveLine({ persistenceStatus: 'queued' })), 'Draft saved on this device.');
  assert.equal(saveLineWhenClosed(describeRuntimeSaveLine({ persistenceStatus: 'syncing', pendingGradeCount: 1 })), 'Answer saved on this device · sending it to MathMaster.');
  assert.doesNotMatch(saveLineWhenClosed(describeRuntimeSaveLine({ persistenceStatus: 'needs-review', outboxDepth: 1 })), /keep working/);
  assert.equal(saveLineWhenClosed(null), null);
  const workspace = read('src/app/student/assignmentWorkspaceView.jsx');
  assert.match(workspace, /assignmentLocked=\{currentSectionClosed\}/);
  assert.match(workspace, /currentSectionClosed \? saveLineWhenClosed\(studentSaveLine\) : studentSaveLine/);
});

test('a closed section\'s answer box is drawn closed; a finished correct answer is not', () => {
  assert.match(read('src/QuestionEngine.jsx'), /data-work-closed=\{assignmentLocked && !isCorrect \? 'true' : undefined\}/);
  const rule = read('src/index.css').match(/\[data-work-closed='true'\] :is\(math-field, input, textarea, select\) \{[^}]*\}/)[0];
  for (const line of ['background: var(--mm-surface-control) !important', 'box-shadow: none !important', 'outline: none !important']) assert.ok(rule.includes(line), line);
});

test('a reason several lines long stays inside its frame', () => {
  assert.match(read('src/App.css'), /\.mathmaster-question-attempt-strip \{[^}]*border-radius: 24px;/);
});
