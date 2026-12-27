// IN A RECOVERY THE REVIEW NAMES THE BUTTON THAT IS THERE.
//
// A Recovery turned in as a whole calls each question's button "Save answer"
// (SectionRecoveryRunner.jsx). The review above it said "Review all parts, then
// submit", and the one button that says Submit turns the Recovery in: a student
// who followed the words lost the answer on the screen. Everywhere else the
// heading is as it was.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const source = (path) => executableSource(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
let loader = null;
let Grader = null;
let mount = null;
before(async () => {
  loader = await startRerenderingLoader();
  Grader = (await loader.ssrLoadModule('/src/MultiAnswerGrader.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); });

const question = { type: 'multiAnswer', questionId: 'r1', prompt: 'Find the zeros.', answerFields: [{ id: 'a', label: 'Smaller zero', type: 'text', answer: '-8' }, { id: 'b', label: 'Larger zero', type: 'text', answer: '-5' }] };
const pressButton = (view, words) => findElement(view.output, (node) => node.type === 'button' && [node.props.children].flat(Infinity).join('').trim() === words).props.onClick();
/** The review's heading and what a screen reader is told, with both parts answered. */
const reviewOf = (props) => {
  const view = mount(Grader, { question, onStateChange() {}, onUndoStateChange() {}, feedback: null, draftKey: null, partByPart: true, ...props });
  for (const [value, next] of [['-8', 'Next part'], ['-5', 'Review all parts']]) {
    const box = findElement(view.output, (node) => typeof node.props?.onChange === 'function' && ('ariaLabel' in node.props || node.type === 'input'));
    if (box.type === 'input') box.props.onChange({ target: { value } }); else box.props.onChange(value);
    pressButton(view, next);
  }
  const words = (match) => [findElement(view.output, match).props.children].flat(Infinity).join('').trim();
  return [words((node) => node.type === 'h3'), words((node) => node.props?.['data-part-announcer'] === 'true')];
};

test('a Recovery says to save the answer; every other place says what it said', () => {
  const save = 'Review all parts, then save your answer';
  const submit = 'Review all parts, then submit';
  assert.deepEqual(reviewOf({ verdictsWithheld: true, savesFirst: true }), [save, save]);
  assert.deepEqual(reviewOf({ verdictsWithheld: true }), [submit, submit], 'an exit ticket or a Test');
  assert.deepEqual(reviewOf({}), ['Review all parts', 'Review all parts'], 'practice');
  assert.deepEqual(reviewOf({ savesFirst: true }), ['Review all parts', 'Review all parts'], 'practice, whatever its button is called');
});

test('only a host that names its own button outside a secure Test gets it, and the Recovery is the only one', () => {
  assert.match(source('src/QuestionEngine.jsx'), /<MultiAnswerGrader [^\n]*savesFirst=\{Boolean\(hostSubmitLabel\) && !secureTest\}/);
  const hosts = readdirSync(new URL('../../src', import.meta.url), { recursive: true })
    .filter((path) => path.endsWith('.jsx') && /<QuestionEngine\b/.test(source(`src/${path}`)) && /\bsubmitLabel=/.test(source(`src/${path}`)));
  assert.deepEqual(hosts.map((path) => path.replaceAll('\\', '/')).sort(), ['components/question/RichQuestionRuntime.jsx', 'components/student/SectionRecoveryRunner.jsx']);
  const test = source('src/components/question/RichQuestionRuntime.jsx');
  assert.match(test, /submitLabel=\{policy\.secure \?[^}]*: null\}/, 'a Test names its button only when it is secure,');
  assert.match(test, /secureTest=\{policy\.secure\}/, 'and then says it is a secure Test');
  assert.match(source('src/components/student/SectionRecoveryRunner.jsx'), /submitLabel="Save answer"/);
});
