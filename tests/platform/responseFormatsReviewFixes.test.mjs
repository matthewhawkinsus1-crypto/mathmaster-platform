/**
 * Answer Formats: two fixes from review (round 2), first found on #712's
 * screenshots and ported here so the tool itself carries them.
 *
 *   1. A miss shows its own message. The check row's attempt outcome is
 *      where QuestionEngine puts an authored misconception message
 *      (missFeedback). With showDetail={false} it was computed and never
 *      shown. Only the "Focus on" line is left out (the ✓ / ✗ beside each
 *      part already says which to revisit).
 *   2. An answered multiselect or table shows no grey squares. A locked
 *      question disables its native checkboxes, and index.css's
 *      `#root input:disabled { opacity: 1 }` outranks `.mm-rf-native`'s
 *      opacity 0, so each card and cell showed a grey square.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const stripCssComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

test('the check row shows a miss its own message, and leaves out only the focus line', () => {
  const source = read('src/tools/responseFormats/ResponseFormats.jsx');
  const start = source.indexOf('function CheckRow');
  assert.ok(start >= 0, 'the check row exists');
  const end = source.indexOf('\nfunction ', start + 1);
  const row = source.slice(start, end > 0 ? end : undefined);
  const outcomes = row.match(/<AttemptOutcome\b[^>]*\/>/g) || [];
  assert.equal(outcomes.length, 1, 'the check row renders one attempt outcome');
  assert.doesNotMatch(outcomes[0], /showDetail=\{\s*false\s*\}/, 'the miss detail (the authored message) is not switched off');
  assert.match(outcomes[0], /showFocus=\{\s*false\s*\}/, 'only the focus line is left out');

  // What those props mean, in the shared outcome: detail carries the message,
  // focus is a separate part of it.
  const shell = read('src/tools/shared/ToolShell.jsx');
  assert.match(shell, /const detail = showDetail && outcome \? \[outcome\.detail, showFocus \? outcome\.focus : ''\]/);
});

test('a disabled (answered) native checkbox stays invisible over its drawn box', () => {
  const css = stripCssComments(read('src/tools/responseFormats/ResponseFormats.css'));
  const rule = /#root\s+\.mm-rf-native:disabled\s*\{([^}]*)\}/.exec(css);
  assert.ok(rule, 'a #root-scoped rule for the disabled native input');
  assert.match(rule[1], /opacity:\s*0\s*;?/);
  // It must outrank index.css's rule that makes every disabled input opaque:
  // #root + class + pseudo-class beats #root + element + pseudo-class.
  const index = stripCssComments(read('src/index.css'));
  assert.match(index, /#root input:disabled[\s\S]*?\{[^}]*opacity:\s*1/, 'the rule it has to outrank is still there');
});
