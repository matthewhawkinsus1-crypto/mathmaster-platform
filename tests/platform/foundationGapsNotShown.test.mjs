// NO SCREEN SHOWS A COUNT OF FOUNDATION GAPS, BECAUSE NOTHING COUNTS THEM (Q460).
//
// The student's Learning Profile and the Path Simulator showed "Foundation gaps 0, none blocking current work" for
// every student, with evidence or without: nothing hands the profile a number, so it is always 0.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';

let loader; let mount; const load = {};
before(async () => {
  loader = await startAppModuleLoader({ components: true });
  for (const name of ['StudentLearningProfileView', 'WeeklyPathExplainer']) load[name] = (await loader.ssrLoadModule(`/src/components/teacher/${name}.jsx`)).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(() => loader?.close());

const all = (node) => (Array.isArray(node) ? node.map(all).join(' ') : node && typeof node === 'object' ? `${node.props?.label || ''} ${node.props?.title || ''} ${all(node.props?.children)}` : typeof node === 'string' || typeof node === 'number' ? String(node) : '');

test('the Learning Profile keeps its three figures and has no foundation gaps', () => {
  const profile = { skillsWithEvidence: 4, courseMastery: 0.6, dokProfile: {}, difficultyProfile: {}, baseline: { established: true } };
  const text = all(mount(load.StudentLearningProfileView, { studentName: 'Sample Student', profile, plan: { sessions: [] } }).output);
  ['Course mastery', 'Working difficulty', 'Retention'].forEach((label) => assert.match(text, new RegExp(label)));
  assert.doesNotMatch(text, /foundation gaps|none blocking/i);
});

test('the Path Simulator, for a student past the baseline, has none either', () => {
  const codes = ['A.5A', 'A.3A', 'A.9A', 'A.2A', 'A.7A'];
  const questions = codes.flatMap((code) => [1, 2, 3, 4].map((index) => ({ questionId: `${code}-${index}`, activityRole: index % 2 ? 'classwork' : 'dol', type: 'algebra', prompt: 'Solve.', teks: code, standards: { primary: [code] }, dok: 2 })));
  const right = { status: 'correct', attemptCount: 1, totalAttempts: 1, partialCredit: 100, bestPartialCredit: 100, lastAttemptAt: '2026-12-10T15:00:00Z' };
  const assignment = (id) => ({ id, title: id, courseId: 'algebra1', assignmentType: id, questions });
  const learner = { id: 'sample', gradesByAssignment: Object.fromEntries(['one', 'two'].map((id) => [id, Object.fromEntries(questions.map((_, index) => [index, right]))])) };
  const text = all(mount(load.WeeklyPathExplainer, { learner, assignments: [assignment('one'), assignment('two')], now: Date.parse('2026-12-16T17:00:00Z') }).output);
  assert.match(text, /Stable band/, 'the figures are drawn');
  assert.match(text, /Course mastery/);
  assert.doesNotMatch(text, /foundation gaps/i);
});
