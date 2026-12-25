import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { appFactorySource } from './helpers/appScreens.mjs';

const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');

test('QuestionEngine owns a compact task prompt and leaves the one next-question action to the bar', async () => {
  const [engine, viewport, prompt, css] = await Promise.all([
    read('src/QuestionEngine.jsx'),
    read('src/components/student/MobileViewportContainer.jsx'),
    read('src/QuestionPrompt.jsx'),
    read('src/index.css'),
  ]);
  assert.match(viewport, /mathmaster-desktop-question-anchor/);
  assert.match(engine, /mathmaster-question-tool-workspace/);
  // Exactly one way on (polish walk, row 415): the action bar's button. No card repeats it, and no style is left for one.
  assert.equal((engine.match(/onClick=\{onNextQuestion\}|onClick=\{barContinueAction\.onClick\}/g) || []).length, 1);
  assert.equal((engine.match(/'Next question →'/g) || []).length, 1);
  assert.doesNotMatch(`${engine}${css}`, /mathmaster-success-next-question/);
  assert.match(viewport, /variant="task"/);
  assert.match(prompt, /Your task/);
  assert.match(prompt, /borderLeft: isTask \? '5px solid #5f8fd8'/);
  assert.match(css, /mathmaster-question-engine-has-anchor[\s\S]*mathmaster-question-prompt-prominent/);
});

test('unified assignment navigator reports section completion and supports section/question navigation', async () => {
  // Since the App split (slice 7) createAssignmentWorkspaceView draws the
  // navigator (src/app/student/assignmentWorkspaceView.jsx); App calls it once.
  const app = appFactorySource('createAssignmentWorkspaceView');
  assert.match(app, /currentSectionCompletedCount/);
  assert.match(app, /currentSectionRemainingCount/);
  assert.match(app, /mathmaster-assignment-unified-nav/);
  assert.match(app, /mathmaster-section-tab/);
  assert.match(app, /currentNavigationSection\?\.entries/);
  assert.match(app, /mathmaster-unified-next/);
});
