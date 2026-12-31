/*
 * PLANE SPACE IN "VIEW STUDENT WORK": THE DIALOG AS DRAWN (owed to the grading audit of patch 9).
 *
 * planeSpaceStudentWork.test.mjs reads the dialog's source. The audit changed
 * one number in the helper that puts the holder into the drawn dialog, the
 * section was gone, and every test there stayed green: only the browser
 * journey saw it, and no workflow runs that. This draws the real dialog in
 * node, with the switch on and with it off, and looks for the holder where a
 * teacher would see it: after the heading, before the scratchpad.
 *
 * It also holds what the teacher reads when the server cannot be asked.
 */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { startRerenderingLoader, findElement, RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';

const DIALOG = '/src/app/teacher/controls/teacherDialogViews.jsx';
const ANSWER = { studentId: 'student-1', assignmentId: 'assignment-1', questionIndex: 2, dataUrl: '', pages: [], missing: true };

// The dialog's module reads the switch once, when it loads: one loader for each setting.
const loaders = [];
const drawnWith = async (planeSpace, answer) => {
  globalThis.__PLANE_SPACE__ = planeSpace;
  const loader = await startAppModuleLoader({ components: true });
  loaders.push(loader);
  const { createTeacherDialogViews } = await loader.ssrLoadModule(DIALOG);
  const draw = (shownAnswer) => createTeacherDialogViews([], () => {}, shownAnswer, false)[2]();
  return { draw, drawn: draw(answer) };
};
after(async () => { delete globalThis.__PLANE_SPACE__; await Promise.all(loaders.map((loader) => loader.close())); });

const childrenOf = (element) => [element?.props?.children].flat(Infinity).filter((child) => child && typeof child === 'object');
const isHolder = (element) => element?.props?.['data-plane-space-student-work-holder'] === '';
const every = (element) => [element, ...childrenOf(element).flatMap(every)];

test('switch on: the holder is in the drawn dialog, after the heading and before the scratchpad', async () => {
  const { draw, drawn } = await drawnWith(true, ANSWER);
  const box = childrenOf(drawn)[0];
  const parts = childrenOf(box);
  assert.equal(parts.length, 3, 'the heading, the holder, the scratchpad');
  assert.equal(isHolder(parts[1]), true, 'the holder is the middle part');
  assert.equal(every(parts[0]).some((element) => element?.props?.id === 'student-work-title'), true, 'the heading comes first');
  assert.equal(every(drawn).filter(isHolder).length, 1, 'one holder, and no other');
  assert.equal(typeof (parts[1].ref ?? parts[1].props.ref), 'function', 'the holder asks for the code that fills it');
  // The same answer drawn again keeps the same holder, so the code is asked for once; another answer gets another.
  const again = childrenOf(childrenOf(draw(ANSWER))[0])[1];
  assert.equal(again.key, parts[1].key);
  const other = childrenOf(childrenOf(draw({ ...ANSWER, questionIndex: 3 }))[0])[1];
  assert.notEqual(other.key, parts[1].key);
  assert.equal(draw(null), null, 'no dialog open: nothing drawn');
});

test('switch off: the drawn dialog has no holder, and its two parts as before', async () => {
  const { drawn } = await drawnWith(false, ANSWER);
  assert.equal(every(drawn).filter(isHolder).length, 0);
  assert.equal(childrenOf(childrenOf(drawn)[0]).length, 2, 'the heading and the scratchpad');
});

// The section itself, with the server's answer given by the test (helpers/planeSpaceInspectorStandIn.mjs).
const STAND_IN = path.join(path.dirname(fileURLToPath(import.meta.url)), 'helpers/planeSpaceInspectorStandIn.mjs');
const sectionAfter = async (answer) => {
  globalThis.__planeSpaceInspectorStandIn = answer;
  const loader = await startRerenderingLoader({ standIns: [{ find: /^.*\/responseInspectorService\.js$/, replacement: STAND_IN }] });
  loaders.push(loader);
  const module = await loader.ssrLoadModule('/src/tools/planeSpace/PlaneSpaceStudentWork.jsx');
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const view = mount(module.default, { studentId: 'student-1', assignmentId: 'assignment-1', questionIndex: 2 });
  await new Promise((resolve) => { setTimeout(resolve, 0); });
  delete globalThis.__planeSpaceInspectorStandIn;
  return { output: view.output, words: module.PLANE_SPACE_STUDENT_WORK_NOT_OPENED };
};
const PLANES = { question: { type: 'planeSpace' }, view: { surface: 'planeSpace', facts: [{ label: 'Plane A', value: 'x = 1' }] } };

test('the server cannot be asked: the teacher is told, and not left with "No saved scratchpad" alone', async () => {
  const { output, words } = await sectionAfter(() => Promise.reject(new Error('unavailable')));
  const note = findElement(output, (element) => element.props['data-plane-space-student-work-not-opened'] === '');
  assert.ok(note, 'a note is drawn');
  assert.equal(note.props.role, 'status');
  assert.equal([note.props.children].flat().join('').trim(), words);
  assert.match(words, /could not be opened/);
  assert.match(words, /^If this is a Plane Space question/, 'it does not claim to know the question is Plane Space');
  assert.doesNotMatch(words, /unavailable|Error|internal/, 'the server\'s own words are not shown');
});

test('the server answers: the planes are drawn, and no note; another kind of question draws nothing', async () => {
  const planes = await sectionAfter(() => Promise.resolve(PLANES));
  assert.ok(findElement(planes.output, (element) => element.props['data-plane-space-student-work'] === ''));
  assert.equal(findElement(planes.output, (element) => element.props['data-plane-space-student-work-not-opened'] === ''), null);
  const other = await sectionAfter(() => Promise.resolve({ question: { type: 'coordinatePlane' }, view: { facts: [{ label: 'Point', value: '(1, 2)' }] } }));
  assert.equal(other.output, null);
});
