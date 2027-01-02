// The secure Test item analysis screen (src/components/teacher/TestItemAnalysis.jsx):
// offered only when the Test's listing says so, loaded only when opened,
// nothing added to any first load, and the counts drawn as the server gave them.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { region } from './helpers/sourceContract.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const CONTROLS = read('src/components/teacher/TestCycleControls.jsx');
const SCREEN = read('src/components/teacher/TestItemAnalysis.jsx');

let vite = null;
before(async () => {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await vite?.close(); });

test('the Test\'s controls offer the analysis only when the listing says it may be opened, and load it only then', () => {
  assert.match(CONTROLS, /^const TestItemAnalysis = lazy\(\(\) => import\('\.\/TestItemAnalysis\.jsx'\)\);$/m);
  assert.equal((CONTROLS.match(/TestItemAnalysis\.jsx/g) || []).length, 1, 'one import of the screen, the lazy one');
  const buttons = region(CONTROLS, "{listing?.itemAnalysis === true && ['test', 'retest'].map((stage) => (", 'item analysis\n');
  assert.match(buttons, /rows\.some\(\(row\) => row\[stage\]\?\.state === 'released'\)/, 'a stage is offered only once a result of it is released');
  const panel = region(CONTROLS, '{listing?.itemAnalysis === true && analysisStage && (', '</Suspense>');
  assert.match(panel, /<TestItemAnalysis\b/);
  // Only these two places name the screen; the listing without the flag (switch off) draws neither.
  assert.equal((CONTROLS.match(/<TestItemAnalysis\b/g) || []).length, 1);
  assert.equal((CONTROLS.match(/listing\?\.itemAnalysis === true/g) || []).length, 2);
});

test('the screen is in no first-load file: not in the lazy screen lists, not in the shared service, not in the later-screen copy', () => {
  for (const file of ['src/app/lazyScreens.js', 'src/app/teacher/teacherPanels.js', 'src/services/testCycleService.js', 'src/platform/district/districtLaterScreens.js']) {
    let source = '';
    try { source = read(file); } catch { continue; }
    assert.doesNotMatch(source, /TestItemAnalysis\.jsx|getTestItemAnalysis\(/, file);
  }
  // It imports nothing TestCycleControls shares, so no shared chunk splits off (a new entry in a first-load preload list).
  const imports = [...SCREEN.matchAll(/^import .* from '([^']+)';$/gm)].map((match) => match[1]).sort();
  assert.deepEqual(imports, ['../../firebase.js', 'firebase/functions', 'react']);
  assert.match(SCREEN, /httpsCallable\(functions, 'getTestItemAnalysis'/);
});

test('rendered: the counts by question and by TEKS, a share only at the minimum, and blanks and unmarked answers apart', async () => {
  const { ItemAnalysisResult } = await vite.ssrLoadModule('/src/components/teacher/TestItemAnalysis.jsx');
  const html = renderToStaticMarkup(React.createElement(ItemAnalysisResult, {
    stageLabel: 'Test',
    result: {
      released: true, stage: 'test', students: 9, notYetReleased: 1, minimumAnswered: 8,
      classes: [{ classId: 'ruiz-p1', name: 'Algebra 1, 1st', students: 5 }, { classId: 'ruiz-p2', name: 'Algebra 1, 2nd', students: 4 }],
      items: [
        { item: 'a2a#1', number: 1, label: 'Domain and range', teks: ['texas:A.2A'], answered: 9, correct: 7, unanswered: 0, ungraded: 0, percentCorrect: 78 },
        { item: 'a3b#1', number: 2, label: 'Slope', teks: ['texas:A.3B'], answered: 6, correct: 2, unanswered: 2, ungraded: 1, percentCorrect: null },
      ],
      teks: [
        { teks: 'texas:A.2A', items: 1, answered: 9, correct: 7, unanswered: 0, ungraded: 0, studentsAnswered: 9, percentCorrect: 78 },
        { teks: 'texas:A.3B', items: 1, answered: 6, correct: 2, unanswered: 2, ungraded: 1, studentsAnswered: 6, percentCorrect: null },
      ],
    },
  }));
  assert.match(html, /9 released results in Algebra 1, 1st \(5\), Algebra 1, 2nd \(4\); 1 not released yet, and not counted\./);
  assert.match(html, /<th scope="row"[^>]*>1. Domain and range<\/th>.*?>78%</);
  assert.match(html, /2. Slope<\/th>.*?Too few to read \(fewer than 8\).*?2 left blank; 1 not yet marked/);
  assert.match(html, /<th scope="row"[^>]*>A.3B<\/th>.*?>6<.*?2 of 6.*?Too few to read/);
  assert.doesNotMatch(html, /texas:/, 'a TEKS is written as on every other screen');
  const partly = renderToStaticMarkup(React.createElement(ItemAnalysisResult, { stageLabel: 'Test', result: { released: false, stage: 'test', students: 0, notYetReleased: 0, tooManyToCount: [{ classId: 'ruiz-p2', name: 'Algebra 1, 2nd' }] } }));
  assert.match(partly, /Too many to count, and not counted here: Algebra 1, 2nd\./);
  const none = renderToStaticMarkup(React.createElement(ItemAnalysisResult, { stageLabel: 'Retest', result: { released: false, stage: 'retest', students: 0, notYetReleased: 3 } }));
  assert.match(none, /No released retest results in your classes yet \(3 finished or in progress, not released\)\./);
  assert.doesNotMatch(none, /<table/);
});
