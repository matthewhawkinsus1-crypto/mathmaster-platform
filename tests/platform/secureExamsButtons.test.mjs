// SECURE EXAMS' BOXES AND BUTTONS ARE THE PRODUCT'S OWN, AND SUBMIT STANDS APART.
//
// "Question count" was a bare browser box, and the monitor's Pause, +5 min and Submit were small grey browser buttons
// side by side. Submit ends the student's test: it is in the danger colour, with a wider gap before it.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
before(async () => {
  loader = await startRerenderingLoader();
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); });

// Every element `match` accepts, in the order drawn; and the words an element draws itself.
const all = (node, match, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, match, found));
  else if (node && typeof node === 'object' && 'props' in node) {
    if (match(node)) found.push(node);
    all(node.props?.children, match, found);
  }
  return found;
};
const words = (node) => (Array.isArray(node) ? node.map(words).join('') : node && typeof node === 'object' ? words(node.props?.children) : typeof node === 'string' || typeof node === 'number' ? String(node) : '');

const screens = async () => ({
  Dashboard: (await loader.ssrLoadModule('/src/components/assessment/TeacherSecureExamDashboard.jsx')).default,
  Monitor: (await loader.ssrLoadModule('/src/components/assessment/ProctorLiveMonitor.jsx')).default,
  service: await loader.ssrLoadModule('/src/services/secureExamService.js'),
});

test('the practice test\'s three boxes look alike', async () => {
  const { Dashboard } = await screens();
  const form = findElement(mount(Dashboard, { students: [] }).output, (element) => element.type === 'form');
  const boxes = all(form, (element) => ['select', 'input'].includes(element.type));
  assert.equal(boxes.length, 3);
  for (const box of boxes) {
    assert.match(box.props.style.border || '', /^1px solid var\(--mm-/);
    assert.deepEqual(box.props.style, boxes[0].props.style);
  }
});

test('in the monitor every button is styled, and Submit is the dangerous one, apart from the rest', async (t) => {
  const { Monitor, service } = await screens();
  // The sandbox's own session (secureExamService.js, mockLocal), listed by the monitor as the server's would be.
  const { session } = await service.createSecureExamSession({ studentId: 's1', examType: 'digitalSAT', questionCount: 2 });
  assert.ok(session.examSessionId);
  // Pause is offered once the student has begun (secureExamNavigationModel.js).
  await service.startSecureExamSession({ examSessionId: session.examSessionId });
  globalThis.window ??= globalThis;
  const { output, unmount } = await (async () => {
    const screen = mount(Monitor, { students: [] });
    for (let turn = 0; turn < 50 && !findElement(screen.output, (element) => element.type === 'button' && words(element) === 'Submit'); turn += 1) await new Promise((done) => { setTimeout(done, 5); });
    return { output: screen.output, unmount: screen.unmount };
  })();
  t.after(unmount);
  const buttons = all(output, (element) => element.type === 'button');
  assert.deepEqual(buttons.map(words), ['Refresh', 'Pause', '+5 min', 'Submit']);
  for (const button of buttons) {
    assert.match(button.props.className || '', /\btw-btn\b/, words(button));
    assert.equal(button.props.type, 'button', words(button));
  }
  assert.deepEqual(buttons.filter((button) => /tw-btn--danger/.test(button.props.className)).map(words), ['Submit']);
  assert.ok(buttons[3].props.style?.marginLeft >= 12, 'a gap wider than the row\'s own');
  const row = findElement(output, (element) => element.type === 'div' && [].concat(element.props.children).includes(buttons[3]));
  assert.deepEqual([row.props.style.flexWrap, row.props.style.whiteSpace], ['nowrap', 'nowrap'], 'the three stay side by side: Submit does not drop to a line of its own');
});
