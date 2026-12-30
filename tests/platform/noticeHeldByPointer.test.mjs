// The notices journey holds a notice open by resting the pointer on it, with
// the event the app's notice listens for
// (tests/browser/teacherWorkflow/noticesAboveFooterJourneys.mjs, src/ui/Toast.jsx).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource } from './helpers/sourceContract.mjs';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));

test('the journey sends the pointer event a notice is held by, not a mouse event it never hears', () => {
  const toast = read('src/ui/Toast.jsx');
  // React's onPointerEnter comes from the browser's "pointerover"; a "mouseover" gives onMouseEnter, which the notice does not have.
  assert.match(toast, /onPointerEnter=\{\(event\) => \{ if \(event\.pointerType === 'mouse'\) onPause\?\.\(toast\.id, 'hover'\); \}\}/);
  assert.doesNotMatch(toast, /onMouse(Enter|Over)=/);
  const journey = read('tests/browser/teacherWorkflow/noticesAboveFooterJourneys.mjs');
  assert.match(journey, /locator\('\.mm-toast'\)\.first\(\)\.dispatchEvent\('pointerover', \{ pointerType: 'mouse' \}\);/);
  assert.doesNotMatch(journey, /dispatchEvent\('mouse/);
  // The check itself still wants the notice on the screen.
  assert.match(journey, /check\(refused\.toasts > 0 && refused\.onScreen && !refused\.covered\.length && reason\.notices\.every\(\(bottom\) => bottom <= reason\.top\)/);
});
