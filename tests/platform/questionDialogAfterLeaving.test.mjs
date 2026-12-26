// A DIALOG ANSWERED AFTER THE STUDENT HAS LEFT THE QUESTION CLEARS NOTHING.
//
// "Start this question over?", "Start this question fresh?" and "Start a new problem?" are asked in the app's own dialog.
// It stands above every screen, so it stays when the student goes Back or Forward. On main, "Start over" pressed then
// cleared the saved work of the question they had left (seen 25 December 2026; the browser part is in
// tests/browser/teacherWorkflow/stepAlgebraOperandDraftJourneys.mjs, "leftasking"). Here each of the three runs as written:
// left, or another question's work on the same screen (My Math Path keeps one), and nothing is cleared; still there, it is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const engine = executableSource(readFileSync(new URL('../../src/QuestionEngine.jsx', import.meta.url), 'utf8'));
const [onPage] = engine.match(/useEffect\(\(\) => \{ draftOnPageRef\.current = draftKey;.*$/m) || assert.fail('the screen says whose work it holds');
const THREE = [
  ['handleRequestNewQuestion', 'const handleRequestNewQuestion', 'const handleRecoverQuestionModule'],
  ['handleRecoverQuestionModule', 'const handleRecoverQuestionModule', 'const handleResetQuestion'],
  ['handleResetQuestion', 'const handleResetQuestion', 'const openScratchpad'],
];

/** Runs one handler as written; `meanwhile` happens while the dialog is open. Returns the names it called after the answer. */
const press = async ([name, from, to], { answer = true, meanwhile = () => {} } = {}) => {
  const body = region(engine, from, to, name);
  const called = [];
  const page = { draft: { current: null }, may: { current: true }, clean: null };
  const show = (draftKey) => {
    page.clean?.();
    new Function('useEffect', 'draftOnPageRef', 'draftKey', onPage)((effect, on) => { assert.deepEqual(on, [draftKey]); page.clean = effect(); }, page.draft, draftKey);
  };
  show('one');
  let answered = false;
  const known = {
    draftOnPageRef: page.draft, mayStartOverRef: page.may, draftKey: 'one', resolvedActivityPolicy: { allowReplacement: true }, replacementWarning: 'w',
    locked: false, resettingQuestion: false, submitting: false, requesting: false, record: {}, START_OVER: 'Start over', EMPTY_ANSWER_STATE: {}, lastMissShownRef: {},
    confirmAction: async () => { meanwhile({ show, leave: () => page.clean(), close: () => { page.may.current = false; } }); answered = true; return answer; },
  };
  const scope = new Proxy(known, {
    has: (target, key) => typeof key === 'string' && !(key in globalThis),
    get: (target, key) => (key === Symbol.unscopables ? undefined : key in target ? target[key] : (...given) => { if (answered) called.push([key, ...given]); }),
  });
  await new Function('scope', `with (scope) { ${body}; return ${name}(); }`)(scope);
  return called;
};
const cleared = (called) => called.filter(([name]) => /DraftFamily|forgetToolDrafts|onRequestNewQuestion/.test(name)).map(([name]) => name);

test('still on the question: each does what it did', async () => {
  assert.deepEqual(cleared(await press(THREE[0])), ['onRequestNewQuestion', 'removeQuestionDraftFamily', 'forgetToolDrafts']);
  assert.deepEqual(cleared(await press(THREE[1])), ['quarantineQuestionDraftFamily', 'forgetToolDrafts']);
  assert.deepEqual(cleared(await press(THREE[2])), ['resetQuestionDraftFamily', 'forgetToolDrafts']);
  for (const one of THREE) assert.deepEqual(await press(one, { answer: false }), [], `${one[0]}: Cancel`);
});

test('left while it asked, or another question on the same screen: nothing is cleared, by any of the three', async () => {
  for (const one of THREE) {
    assert.deepEqual(await press(one, { meanwhile: ({ leave }) => leave() }), [], `${one[0]}: left`);
    assert.deepEqual(await press(one, { meanwhile: ({ show }) => show('two') }), [], `${one[0]}: the next question on the same screen`);
    assert.ok(cleared(await press(one, { meanwhile: ({ show }) => show('one') })).length, `${one[0]}: the same question drawn again is still there`);
  }
});

test('closed while it asked: starting over clears nothing; a question that cannot open can still be started fresh', async () => {
  assert.deepEqual(await press(THREE[2], { meanwhile: ({ close }) => close() }), []);
  assert.ok(cleared(await press(THREE[1], { meanwhile: ({ close }) => close() })).length);
  assert.match(engine, /mayStartOverRef\.current = !\(locked \|\| resettingQuestion \|\| submitting \|\| requesting\);/);
});
