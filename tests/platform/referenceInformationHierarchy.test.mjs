import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { resolveReferenceInfo } from '../../src/referenceInfo.js';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';

const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');

test('scenario automatically becomes prominent reference information', () => {
  const info = resolveReferenceInfo({
    prompt: 'Build a model for the money collected.',
    scenario: 'A student group sells chocolate bars for $2 each. M(x) gives the money collected after selling x bars.',
  });
  assert.equal(info.source, 'scenario');
  assert.match(info.statements[0].text, /\$2 each/);
});

test('scenario fallback stays hidden when it only repeats the task', () => {
  const info = resolveReferenceInfo({
    prompt: 'Andrew is at an amusement park. The roller coaster ride lasts 3 minutes and reaches a maximum speed of 75 miles per hour. Identify the domain and range.',
    scenario: 'A roller coaster ride lasts 3 minutes and reaches a maximum speed of 75 miles per hour.',
  });
  assert.equal(info, null);
});

test('mostly repeated authored referenceInfo stays hidden', () => {
  const info = resolveReferenceInfo({
    prompt: 'Natalia fills a tub at 12 gallons per minute. Let t be time in minutes and V be water added in gallons. Use the first 4 minutes.',
    referenceInfo: {
      statements: [
        'The tub fills at 12 gallons per minute.',
        't represents time in minutes.',
        'V represents the amount of water added in gallons.',
        'Use the interval 0 ≤ t ≤ 4.',
      ],
    },
  });
  assert.equal(info, null);
});

test('authored referenceInfo overrides scenario fallback', () => {
  const info = resolveReferenceInfo({
    scenario: 'Long scenario fallback.',
    referenceInfo: {
      title: 'Chocolate Bar Sales',
      statements: ['Chocolate bars sell for $2 each.', 'M(x) is money collected.'],
    },
  });
  assert.equal(info.source, 'authored');
  assert.equal(info.title, 'Chocolate Bar Sales');
  assert.equal(info.statements.length, 2);
});

test('V5 compiler preserves authored referenceInfo', () => {
  const compiled = compileAuthoringIntentV5({
    schemaVersion: 5,
    assignment: { title: 'Reference Test', courseId: 'algebra1' },
    sections: [{
      role: 'classwork',
      title: 'Classwork',
      questions: [{
        standard: 'A.3C',
        prompt: 'Identify the input and output.',
        scenario: 'Tickets cost $5 each.',
        referenceInfo: { statements: ['Tickets cost $5 each.'] },
        studentActions: ['identifyQuantities'],
        quantities: [{ id: 'tickets', label: 'Tickets' }, { id: 'cost', label: 'Cost' }],
        correctIndependentId: 'tickets',
        correctDependentId: 'cost',
      }],
    }],
  });
  assert.equal(compiled.package.sections[0].questions[0].referenceInfo.statements[0], 'Tickets cost $5 each.');
});

test('QuestionEngine keeps reference facts with Your Task, and Guided Notes in the Notes pop-up', async () => {
  const engine = await read('src/QuestionEngine.jsx');
  const viewport = await read('src/components/student/MobileViewportContainer.jsx');
  const referenceIndex = engine.indexOf('<ReferenceInfoCard referenceInfo={referenceInfo} />');
  const workspaceIndex = engine.indexOf('className="mathmaster-question-tool-workspace"');
  const guidedDeclarationIndex = engine.indexOf('const guidedCoach = (');
  // Guided Notes left the page on 2026-12-02 (students met too much before the answer box): they are drawn
  // in the Notes pop-up, which the work bar's Notes button opens, and nowhere in the work area.
  const notesSheetIndex = engine.indexOf('data-notes-sheet=""');
  const guidedIndex = engine.indexOf('{guidedNotesAvailable ? guidedCoach : null}', notesSheetIndex);
  assert.ok(notesSheetIndex > workspaceIndex);
  assert.equal((engine.match(/\{[^{}]*\bguidedCoach\b[^{}]*\}/g) || []).length, 1, 'drawn in one place');
  assert.ok(referenceIndex > 0);
  assert.ok(workspaceIndex > referenceIndex);
  assert.ok(guidedDeclarationIndex > 0);
  assert.ok(guidedIndex > workspaceIndex);
  assert.match(engine, /const guidedCoach = \([\s\S]*<GuidedClassworkCoach/);
  assert.match(engine, /taskContextPanel=\{questionReferencePanel\}/);
  assert.match(viewport, /mathmaster-desktop-question-anchor[\s\S]*mathmaster-question-task-context[\s\S]*taskContextPanel/);
  assert.match(viewport, /prompt-body[\s\S]*taskContextPanel/);
  assert.match(viewport, /\{!workspaceActive && contextPanel\}[\s\S]*<div ref=\{workspaceRef\} className="math-tool-workspace"/, 'attempt/tools context remains outside the task anchor in normal mode and is suppressed in solver workspace mode');
  assert.match(engine, /suppressScenarioDisplay/);
});

test('desktop assignments keep Your Task as the persistent prompt instead of duplicating it in workflows', async () => {
  const engine = await read('src/QuestionEngine.jsx');
  const css = await read('src/App.css');
  assert.match(engine, /<WorkflowRunner[\s\S]*showPrompt=\{false\}/);
  assert.match(engine, /overflow: 'visible'/);
  assert.match(css, /\.mathmaster-desktop-question-content \.mathmaster-desktop-question-anchor\s*\{[\s\S]*position:\s*sticky/);
  assert.match(css, /top:\s*var\(--mm-sticky-task-top\)/);
});

test('Guided Notes are optional help: off the page until the student opens Notes', async () => {
  // Folded by default until 2026-12-02; now not in the page at all. The note is whole where it is shown,
  // and the Notes button is offered only where there is something to show.
  const coach = await read('src/GuidedClassworkCoach.jsx');
  assert.doesNotMatch(coach, /guided-collapsed|aria-expanded/);
  assert.match(coach, /Tips · Step/);
  // "Tips" on every screen; the code and the saved settings keep guidedNotes.
  for (const file of ['../../src/GuidedClassworkCoach.jsx', '../../src/components/teacher/LessonPreflightModal.jsx', '../../src/LoginScreen.jsx']) {
    const shown = (await readFile(new URL(file, import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(shown, /guided notes/i, file);
  }
  const engine = await read('src/QuestionEngine.jsx');
  assert.match(engine, /const \[notesOpen, setNotesOpen\] = useState\(false\);/, 'closed until asked for');
  // Something to show: a card of the lesson's (unless none of them has a built-in card), or a note for this question.
  assert.match(engine, /const lessonNotesAvailable = \(pinnedCards\.length > 0 && !noBuiltInCards\) \|\| guidedNotesAvailable \|\| classworkNotesOffered;/);
  // ...or how the tool on screen is worked, which the tool hands up (2026-12-03): the page's "How to do this" fold
  // is drawn in the pop-up instead, opened. The nudge to write notes down is for the lesson's notes only.
  assert.match(engine, /const notesAvailable = lessonNotesAvailable \|\| Boolean\(toolDirections\);/);
  assert.match(engine, /onToolDirections=\{setToolDirections\}/);
  assert.match(engine, /const notesNudge = lessonNotesAvailable && !notesSeen/);
  assert.match(engine, /<TaskDirectionsOpen>[\s\S]{0,400}\{toolDirections\}/);
  assert.match(engine, /\{notesOpen && notesAvailable \? \(\s*<SupportSheet/);
  assert.match(engine, /\{notesAvailable \? \(\s*<button[\s\S]{0,200}data-notes-control=""[\s\S]{0,600}onClick=\{openNotes\}/);
});
