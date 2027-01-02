import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { screenAsShipped } from './helpers/newStudentScreens.mjs';

test('Path session owns a horizontal viewport lock instead of relying on CSS alone', () => {
  const source = screenAsShipped(readFileSync('src/components/student/PathSessionPlayer.jsx', 'utf8'));
  assert.match(source, /workspaceRef = useRef\(null\)/);
  assert.match(source, /window\.scrollTo\(0, top\)/);
  assert.match(source, /window\.addEventListener\('scroll', scheduleRestore/);
  // The wrapper is the page's <main>, or a plain <div> in a teacher's page (studentScreensInTeacherPages.test.mjs).
  assert.match(source, /<Landmark ref=\{workspaceRef\}\s+style=\{TOOL_WRAPPER\}\s*>/);
  assert.match(source, /<Landmark ref=\{workspaceRef\} style=\{WRAPPER\}>/);
});

test('MathInput focus cannot ask the browser to pan the document', () => {
  const source = readFileSync('src/MathInput.jsx', 'utf8');
  assert.match(source, /focus\?\.\(\{ preventScroll: true \}\)/);
  assert.match(source, /mathField\.focus\(\{ preventScroll: true \}\)/);
  assert.match(source, /contain: 'inline-size'/);
});
