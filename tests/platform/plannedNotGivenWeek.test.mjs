// A PLAN MADE JUST NOW IS NOT CALLED THE STUDENT'S WEEK (Students, a student, Learning Profile; and the student drawer).
//
// Both screens plan again from today's evidence, and listed the result under "This week": a student given A.2A, A.3B
// and A.5A was shown A2.5A and A2.8A. The list says what it is, and that the given sessions can be different.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';

let loader; let View; let mount;
before(async () => {
  loader = await startAppModuleLoader({ components: true });
  View = (await loader.ssrLoadModule('/src/components/teacher/StudentLearningProfileView.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(() => loader?.close());

const words = (node) => (Array.isArray(node) ? node.map(words).join('') : node && typeof node === 'object' ? words(node.props?.children) : typeof node === 'string' || typeof node === 'number' ? String(node) : '');
const profile = { skillsWithEvidence: 0, dokProfile: {}, difficultyProfile: {}, baseline: { established: true } };
const session = { slot: 1, skillId: 'teks:A.5A', teksCode: 'A.5A', dok: 2, difficultyBand: 3, context: 'course' };
const shown = (plan) => words(mount(View, { studentName: 'Sample Student', profile, plan }).output).replace(/\s+/g, ' ');

test('the list of a plan made now says so, and does not call itself the week', () => {
  const text = shown({ sessions: [session] });
  assert.match(text, /Planned from today's evidence ?What MathMaster would choose now\. The sessions this student was given this week can be different\./);
  assert.doesNotMatch(text, /This week/);
});

test('with nothing planned, neither line is shown', () => {
  assert.doesNotMatch(shown({ sessions: [] }), /Planned from|would choose now/);
});
