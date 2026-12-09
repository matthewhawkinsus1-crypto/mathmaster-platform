import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  clearPerformanceDiagnostics,
  getPerformanceDiagnostics,
  installPerformanceDiagnostics,
  recordPerformanceSample,
  startPerformanceSpan,
} from '../../src/platform/performance/performanceTelemetry.js';
import { region } from './helpers/sourceContract.mjs';
import { appFactorySource } from './helpers/appScreens.mjs';

test('performance telemetry calculates bounded p50/p95 aggregates without accepting sensitive dimensions', () => {
  clearPerformanceDiagnostics();
  for (let duration = 1; duration <= 100; duration += 1) {
    recordPerformanceSample('grading_ms', duration, {
      flow: 'ordinary', answer: 'secret answer', questionText: 'private prompt', userId: 'student-1',
    });
  }
  const diagnostics = getPerformanceDiagnostics().grading_ms;
  assert.equal(diagnostics.count, 100);
  assert.equal(diagnostics.p50, 50);
  assert.equal(diagnostics.p95, 95);
  assert.deepEqual(diagnostics.latest.dimensions, { flow: 'ordinary' });
});

test('spans finish once and diagnostics surface only exposes snapshots', async () => {
  clearPerformanceDiagnostics();
  const span = startPerformanceSpan('route_transition_ms');
  await Promise.resolve();
  assert.ok(span.finish().durationMs >= 0);
  assert.equal(span.finish(), null);
  const target = {};
  installPerformanceDiagnostics(target);
  assert.deepEqual(Object.keys(target.__MATHMASTER_PERFORMANCE__), ['snapshot']);
});

test('student performance architecture keeps tools lazy, secure prefetch guarded, and acknowledgement ahead of server work', async () => {
  const [registry, app, engine, firebase] = await Promise.all([
    readFile(new URL('../../src/tools/toolRegistry.js', import.meta.url), 'utf8'),
    readFile(new URL('../../src/App.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../../src/QuestionEngine.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../../src/firebase.js', import.meta.url), 'utf8'),
  ]);
  assert.match(registry, /dataModelingLab:\s*\(\) => import\(/);
  assert.doesNotMatch(registry, /import DataModelingLab from/);
  assert.match(app, /secure: isTestCycleAssignment\(activeAssignmentData\)/);
  // Since the App split handleGradeSubmit is createGradingControls's
  // (src/app/student/gradingControls.js), which App calls.
  const submitRegion = region(appFactorySource('createGradingControls'), 'const handleGradeSubmit', 'const handleStepGrade', 'handleGradeSubmit');
  const durableSubmitRegion = region(submitRegion, 'const assignment = localAssignment', null, 'the durable submit');
  assert.ok(durableSubmitRegion.indexOf('await enqueueDurableAction') >= 0);
  assert.ok(durableSubmitRegion.indexOf('setTracker(updatedTracker)') >= 0);
  assert.ok(durableSubmitRegion.indexOf('await enqueueDurableAction') < durableSubmitRegion.indexOf('setTracker(updatedTracker)'));
  assert.ok(engine.indexOf("startPerformanceSpan('submit_local_ack_ms'") < engine.indexOf('await onGrade('));
  assert.match(firebase, /persistentLocalCache\(\{ tabManager: persistentMultipleTabManager\(\) \}\)/);
  // Declared lazily in app/lazyScreens.js since the App split, and memoised
  // there: App keeps its props the same until what they mean changes.
  // (Through QuestionEngineGate.jsx since 2026-12-09: the engine itself,
  // imported statically there, so it is still one lazy load, behind the Late
  // Pass choice on a closed assignment's no-credit copy.)
  assert.match(readFileSync(new URL('../../src/app/lazyScreens.js', import.meta.url), 'utf8'), /export const QuestionEngine = memo\(lazy\(\(\) => import\('\.\.\/QuestionEngineGate\.jsx'\)\)\)/);
  assert.match(readFileSync(new URL('../../src/QuestionEngineGate.jsx', import.meta.url), 'utf8'), /^import QuestionEngine from '\.\/QuestionEngine\.jsx';$/m);
  // Mounted by createAssignmentWorkspaceView (src/app/student/assignmentWorkspaceView.jsx)
  // since the App split (slice 7): it imports the lazy one, and App calls it.
  const workspace = appFactorySource('createAssignmentWorkspaceView');
  assert.match(workspace, /^import \{[^}]*\bQuestionEngine\b[^}]*\} from '\.\.\/lazyScreens\.js';$/m);
  const questionMount = workspace.match(/<QuestionEngine[\s\S]*?\/>/)?.[0] || '';
  assert.match(questionMount, /key=\{`\$\{activeAssignmentId\}-\$\{currentQuestionIndex\}-\$\{currentRecord\.variantIndex\}/);
  assert.doesNotMatch(questionMount.split('question=')[0], /lastResponseKey|attemptCount|teacherLearningProfiles/);
});
