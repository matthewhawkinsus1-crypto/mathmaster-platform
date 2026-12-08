/*
 * ONE UNDO: THE WORK BAR'S. A TOOL KEEPS ITS OWN CLEAR (owner decision
 * 2026-10-23; R-14 in docs/qa/student-ux-platform-pass.md).
 *
 * A student saw "↶ Undo ↷ Redo Start over" inside the tool and "↶ Undo" in the
 * work bar under it, two Undo buttons for one history (walkthrough 2026-10-22,
 * DOL #3 PR 3). Every tool feeds its work to useMathUndoHistory or
 * useActiveUndoOwner, and the work bar's UniversalUndoButton takes it back. A
 * tool that covers the work bar (an enlarged graph, an enlarged figure) shows
 * that same button or publishes the same capability, never a second history.
 * Start over / Clear stays with the tool.
 *
 * Read from source: no student-facing component renders a button named Undo or
 * Redo, or one showing ↶ or ↷, except UniversalUndoButton itself.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { executableSource } from './helpers/sourceContract.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const SRC = join(root, 'src');
// Teacher and admin screens are not the student's work surface.
const SKIP = new Set(['components/teacher', 'components/admin', 'components/common/UniversalUndoButton.jsx']);

/*
 * THE ONE APPROVED EXCEPTION (owner decision, review of #742–#747): the
 * graphing calculator's own Undo and Redo for ITS LIST OF LINES. The
 * calculator is the student's own tool, laid out as the test-day calculator
 * is, and that calculator has them; students should meet the same buttons
 * here. They undo the calculator's list only (graphingCalculatorState.js);
 * nothing in it can reach an answer (the test below proves it).
 *
 * The exemption is those two buttons and nothing else: they are cut out of
 * GraphingCalculatorPanel.jsx by their data attributes, and the rest of the
 * panel is checked like every other file. Any other Undo in the panel fails.
 */
const CALCULATOR_PANEL = 'components/assessment/GraphingCalculatorPanel.jsx';
const CALCULATOR_LIST_UNDO = /<button\b[^>]*\bdata-graphing-(?:undo|redo)=""[^>]*\bonClick=\{(?:undo|redo)\}[^>]*>[\s\S]*?<\/button>/g;
const withoutListUndo = (rel, source) => {
  if (rel !== CALCULATOR_PANEL) return source;
  const cut = source.match(CALCULATOR_LIST_UNDO) || [];
  assert.equal(cut.length, 2, 'the calculator\'s list Undo and Redo, exactly: the exemption covers these two buttons only');
  return source.replace(CALCULATOR_LIST_UNDO, '');
};

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  const rel = relative(SRC, path).split('\\').join('/');
  if ([...SKIP].some((skip) => rel === skip || rel.startsWith(`${skip}/`))) return [];
  if (statSync(path).isDirectory()) return walk(path);
  return name.endsWith('.jsx') ? [path] : [];
});

const RENDERED_UNDO = [
  // aria-label="Undo", aria-label={`Undo on ${…}`}, aria-label="Redo"
  /aria-label=(?:"|\{`|\{')\s*(?:Undo|Redo)\b/,
  // a button whose text is or starts with the glyph or the word
  />\s*[↶↷](?!\s*out)[^<]*</,
  />\s*(?:Undo|Redo)\b[^<]*<\/(?:button|FocusSafeButton)>/,
];

test('no student-facing tool renders an Undo or Redo of its own', () => {
  const offenders = [];
  for (const file of walk(SRC)) {
    const source = withoutListUndo(relative(SRC, file).split('\\').join('/'), executableSource(readFileSync(file, 'utf8')));
    const hits = RENDERED_UNDO.filter((pattern) => pattern.test(source));
    if (hits.length) offenders.push(`${relative(root, file)} (${hits.map(String).join(', ')})`);
  }
  assert.deepEqual(offenders, [], 'Undo belongs to the work bar; a tool keeps only its Start over or Clear');
});

test('the graphing calculator\'s own Undo and Redo touch its list and nothing else', () => {
  const panel = executableSource(readFileSync(join(SRC, 'components/assessment/GraphingCalculatorPanel.jsx'), 'utf8'));
  // Every undo and redo in the panel is the list reducer's.
  assert.match(panel, /const undo = \(\) => \{\s*if \(!canUndo\(calculator\)\) return;\s*dispatch\(\{ type: 'undo' \}\);/);
  assert.match(panel, /const redo = \(\) => \{\s*if \(!canRedo\(calculator\)\) return;\s*dispatch\(\{ type: 'redo' \}\);/);
  // And the panel is handed nothing of the question's: no answer, no draft, no way to submit.
  assert.doesNotMatch(panel, /onAnswer|setAnswer|draftKey|onAction|gradeResponse|submitAnswer/);
});

test('the calculator\'s exemption is only its list Undo and Redo: another Undo in the panel is still caught', () => {
  const panel = executableSource(readFileSync(join(SRC, CALCULATOR_PANEL), 'utf8'));
  const rest = withoutListUndo(CALCULATOR_PANEL, panel);
  assert.ok(!RENDERED_UNDO.some((pattern) => pattern.test(rest)), 'nothing else in the panel is an Undo');
  // A second Undo added anywhere else in the panel is not exempt.
  const added = `${panel}\n<button type="button" onClick={undoAnswer}>↶ Undo</button>`;
  assert.ok(RENDERED_UNDO.some((pattern) => pattern.test(withoutListUndo(CALCULATOR_PANEL, added))));
});

test('"Choose a different calculator" does not look like an undo arrow', () => {
  const icons = readFileSync(join(SRC, 'components/calculator/graphing/calcIcons.jsx'), 'utf8');
  const pathOf = (name) => new RegExp(`export const ${name} = \\(\\) => <Icon><path d="([^"]+)"`).exec(icons)?.[1];
  const swap = pathOf('SwitchIcon');
  assert.ok(swap, 'the switch icon is found');
  // A curved arrow (an arc, "a") is what Undo and Redo use; the switch icon's arrows are straight.
  assert.doesNotMatch(swap, /[aAcCqQsS]/, 'no curve in the switch icon');
  assert.match(icons, /export const UndoIcon = \(\) => <Icon><path d="M9 7 4 12l5 5" \/><path d="M4 12h10a6 6 0 0 1 6 6" \/><\/Icon>;/);
});

test('the patterns catch the controls they were written for', () => {
  const caught = (jsx) => RENDERED_UNDO.some((pattern) => pattern.test(jsx));
  assert.ok(caught('<FocusSafeButton onClick={undo} enabled={canUndo} aria-label="Undo">↶ Undo</FocusSafeButton>'));
  assert.ok(caught('<FocusSafeButton onClick={redo} enabled={Boolean(redoDepth)} aria-label="Redo" title="Redo">↷</FocusSafeButton>'));
  assert.ok(caught('<button type="button" onClick={() => undoGraph(graph.key)} aria-label={`Undo on ${graph.title}`}>\n  ↶ Undo\n</button>'));
  assert.ok(caught('<button type="button" onClick={undo}>Undo placement</button>'));
  assert.ok(!caught("capabilities={{ undo: { label: '↶ Undo', onAction: undo } }}"), 'a capability handed to the work bar is not a second button');
  assert.ok(!caught('<button type="button" onClick={startOver}>Start over</button>'));
  assert.ok(!caught("{ label: '↷ out', insert: 'out' }"), 'MathInput\'s "↷ out" leaves a fraction; it is not Redo');
});
