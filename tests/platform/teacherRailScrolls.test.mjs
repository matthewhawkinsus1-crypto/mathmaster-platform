// THE NEW TEACHER VIEW'S RAIL NEVER HIDES ITS LAST PLACES.
//
// It is as tall as the window and stays put, so where the eight places are taller (a phone held sideways, large text)
// it has to scroll by itself: the page's own scrolling never shows what is cut off. On a phone held upright it is the
// bar at the foot, whose "More" sheet opens above it: there nothing may be clipped.
// In a browser: tests/browser/teacherWorkflow/newTeacherViewWidths.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../../src/components/teacher/next/teacherNext.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const [beside, foot] = [...css.matchAll(/(?:^|\n)\s*\.tn-rail \{([^}]*)\}/g)].map(([, body]) => body);

test('the rail beside the page scrolls when its places do not fit, and is never taller than what Safari shows', () => {
  assert.match(beside, /position: sticky/);
  assert.match(beside, /overflow-y: auto/);
  assert.match(beside, /height: 100vh;[\s\S]*height: 100dvh;/, 'the second wins where it is known');
});

test('the bar at the foot does not clip the sheet that "More" opens above it', () => {
  assert.match(foot, /position: fixed/);
  assert.match(foot, /overflow: visible/);
});
