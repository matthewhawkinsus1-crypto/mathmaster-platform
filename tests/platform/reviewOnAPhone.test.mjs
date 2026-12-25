import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(`src/components/teacher/${path}`, 'utf8');

// Polish walk, row 485: on a phone a live tile cut the lesson's name before its
// number, a table ran off the screen, and the review's foot took a fifth of it.
test('a live tile shows the whole name of the lesson', () => {
  const monitor = read('LiveClassMonitor.jsx');
  const at = monitor.indexOf('<PromptLine live={live} />');
  assert.ok(at > 0, 'the line that ends in the question, or the lesson, is there');
  const line = monitor.slice(0, at).split('<div style=').at(-1);
  assert.doesNotMatch(line, /ellipsis|nowrap/);
  assert.match(line, /overflowWrap: 'anywhere'/);
});

test('the adaptive preview is a card for each question on a phone, and still a table to a screen reader', () => {
  const css = read('adaptivePreview.css');
  assert.match(css, /@media \(max-width: 767px\) \{\s*\.adaptive-preview-table \{\s*min-width: 0;/);
  assert.match(css, /td\[data-label\]::before/);
  const preview = read('AdaptivePreview.jsx');
  assert.doesNotMatch(preview, /minWidth: 620/);
  assert.match(preview, /<table role="table" className="adaptive-preview-table"/);
  assert.equal((preview.match(/<t[dh]\b/g) || []).length, (preview.match(/role="(cell|columnheader)"/g) || []).length);
  assert.match(preview, /data-label=\{delivery\.label\}/);
});

test('on a phone "Ready to create" waits for the step that creates; a problem never waits', () => {
  assert.match(read('LessonPreflightModal.jsx'), /\{\(!isNarrow \|\| isLastStep \|\| readiness\.total > 0 \|\| answerFormGate\.blocked\) && <span role=/);
});
