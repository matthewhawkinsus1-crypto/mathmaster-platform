// AFTER A GRADE, ONLY THE CHOICE THE STUDENT MADE IS OUTLINED IN THE MARK'S COLOUR.
//
// A graded choice field drew every option the student did NOT choose in the
// mark's colour, and the one they chose in blue: after a miss every other
// option was red, and after a right answer every other option was green. An
// option that was not chosen was not marked, so it says nothing, and the red
// or green is on the one that was.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

const RED = '2px solid #d93025';
const GREEN = '2px solid #188038';
const BLUE = '2px solid #1a73e8';
const PLAIN = '2px solid var(--mm-border)';

let loader = null;
let Grader = null;
let mount = null;
before(async () => {
  loader = await startRerenderingLoader();
  Grader = (await loader.ssrLoadModule('/src/MultiAnswerGrader.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); });

const QUESTION = {
  type: 'multiAnswer', questionId: 'graded-choice', prompt: 'Pick one.',
  answerFields: [{ id: 'pick', label: 'Choice', answer: 'Lemur', options: ['Quokka', 'Ibex', 'Lemur', 'Okapi'] }],
};

const buttons = (node, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => buttons(child, found));
  else if (node && typeof node === 'object' && node.props) {
    if (node.type === 'button') found.push(node);
    buttons(node.props.children, found);
  }
  return found;
};
// The choice group as the grader hands it its props, then drawn itself (the shim does not draw children).
const outlines = (view) => {
  const group = findElement(view.output, (element) => typeof element.type === 'function' && Array.isArray(element.props?.options) && typeof element.props?.onSelect === 'function');
  assert.ok(group, 'the choice group is drawn');
  return Object.fromEntries(buttons(mount(group.type, group.props).output).map((button) => [button.props['aria-label'], button.props.style.border]));
};
const PROPS = { question: QUESTION, onStateChange: () => {}, onUndoStateChange: () => {}, feedback: null, draftKey: null };
const opened = () => mount(Grader, PROPS);
const choose = (view, option) => findElement(view.output, (element) => typeof element.props?.onSelect === 'function').props.onSelect(option);
const marked = (view, isCorrect) => view.update({ ...PROPS, feedback: { isCorrect, partGrades: [{ id: 'pick', isCorrect }] } });

test('before a grade the chosen option is blue and the others plain', () => {
  const view = opened();
  assert.deepEqual(outlines(view), { Quokka: PLAIN, Ibex: PLAIN, Lemur: PLAIN, Okapi: PLAIN });
  choose(view, 'Ibex');
  assert.deepEqual(outlines(view), { Quokka: PLAIN, Ibex: BLUE, Lemur: PLAIN, Okapi: PLAIN });
});

test('after a miss only the chosen option is red', () => {
  const view = opened();
  choose(view, 'Ibex');
  marked(view, false);
  assert.deepEqual(outlines(view), { Quokka: PLAIN, Ibex: RED, Lemur: PLAIN, Okapi: PLAIN });
});

test('after a right answer only the chosen option is green', () => {
  const view = opened();
  choose(view, 'Lemur');
  marked(view, true);
  assert.deepEqual(outlines(view), { Quokka: PLAIN, Ibex: PLAIN, Lemur: GREEN, Okapi: PLAIN });
});

test('a graded question with nothing chosen outlines no option', () => {
  const view = opened();
  marked(view, false);
  assert.deepEqual(outlines(view), { Quokka: PLAIN, Ibex: PLAIN, Lemur: PLAIN, Okapi: PLAIN });
});
