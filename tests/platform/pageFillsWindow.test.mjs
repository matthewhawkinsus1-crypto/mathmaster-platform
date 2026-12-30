// Polish walk row 33: the teacher's screen and sign-in fill the window; a student's pages keep the
// 1126px column that the exam calculator's place is worked out from (examToolLayout.js). The width
// on a real page: tests/browser/accessibilityTeacherLandmarks.mjs (L6).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCss } from './helpers/cssRules.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('exactly the teacher\'s screen and sign-in are let out of the column', () => {
  const rules = parseCss(read('src/index.css')).filter((rule) => rule.selectors.some((selector) => selector.startsWith('#root:has(')));
  assert.equal(rules.length, 1);
  const named = rules[0].selectors.join(',').match(/\.[\w-]+/g).sort();
  assert.deepEqual(named, ['.mm-dashboard-shell', '.mm-login']);
  // Each name is one a single screen draws, so no student's page can match.
  const teacher = read('src/app/teacher/TeacherWorkspace.jsx');
  assert.match(teacher, /className="mm-dashboard-shell"/);
  assert.match(read('src/LoginScreen.jsx'), /className="mm-login"/);
  assert.doesNotMatch(teacher.match(/className="mm-dashboard-shell" style=\{\{[^}]*/)[0], /maxWidth/, 'the sheet limits it on a very wide screen (App.css), not the element');
});
