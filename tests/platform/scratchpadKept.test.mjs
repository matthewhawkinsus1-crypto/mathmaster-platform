/*
 * MY MATH PATH, CORRECTIONS AND RECOVERY KEEP A SCRATCHPAD DRAWING (polish walk row 494).
 *
 * Drawn, closed and opened again in a browser by tests/browser/scratchpadKept.mjs, which is
 * run by hand. This holds the three lines it rests on.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (name) => executableSource(readFileSync(new URL(`../../src/${name}`, import.meta.url), 'utf8'));

test('the engine opens what was saved here when its host keeps nothing, for this question only', () => {
  const engine = read('QuestionEngine.jsx');
  const open = region(engine, 'const openScratchpad = async () => {', 'const saveScratchpad = async', 'opening');
  assert.match(open, /await onLoadScratchpad\?\.\(\)\s*\|\| \(scratchpadSavedForRef\.current === draftKey \? \{ pages: scratchpadPages \} : null\)/);
  const save = region(engine, 'const saveScratchpad = async', 'setScratchpadDataUrl(list[0]', 'saving');
  assert.match(save, /scratchpadSavedForRef\.current = draftKey;/);
});

test('Recovery gives each question its own pages back, from memory only', () => {
  const runner = read('components/student/SectionRecoveryRunner.jsx');
  assert.match(runner, /onLoadScratchpad=\{async \(\) => scratchpads\?\.current\[pin\.fingerprint\] \|\| null\}/);
  assert.match(runner, /onSaveScratchpad=\{async \(pages\) => \{ if \(scratchpads\) scratchpads\.current\[pin\.fingerprint\] = \{ pages \}; \}\}/);
  assert.match(region(runner, 'function AssessmentRunner(', 'const submittedIds', 'the runner'), /const scratchpads = useRef\(\{\}\);/);
});
