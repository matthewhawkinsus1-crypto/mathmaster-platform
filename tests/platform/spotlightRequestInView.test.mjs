import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// A teacher asked a student to present, and nothing changed on the student's
// screen: the request was at the top of a page scrolled past it (polish walk,
// row 231).
test('the request to present stays in view, under the name bar and never over it', () => {
  const shell = readFileSync('src/app/student/studentShellViews.jsx', 'utf8');
  const style = shell.match(/data-spotlight-request style=\{\{([^}]*(?:\{[^}]*\}[^}]*)*)\}\}/)[1];
  assert.match(style, /position: 'sticky'/);
  assert.match(style, /top: `calc\(var\(\$\{STUDENT_IDENTITY_STACK_OFFSET\}, 38px\) \+ 8px\)`/);
  assert.match(style, /zIndex: STUDENT_IDENTITY_Z_INDEX - 2,/);
});
