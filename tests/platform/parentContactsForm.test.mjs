// PARENT CONTACTS: EACH NAME OVER ITS BOX, EACH BOX INSIDE ITS CARD, EVERYTHING FROM ONE LEFT EDGE.
//
// The labels were centred against their boxes, the date boxes stuck out of the card, and a full-size button stood in
// the middle of a sentence.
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

const open = async () => {
  const Contacts = (await loader.ssrLoadModule('/src/components/teacher/ParentContactCenter.jsx')).default;
  return mount(Contacts, {});
};

test('every box of the form is as wide as its card and no wider, under a name of its own', async () => {
  const { output } = await open();
  assert.equal(output.props.style.textAlign, 'left');
  const labels = all(findElement(output, (element) => element.type === 'form'), (element) => element.type === 'label');
  assert.equal(labels.length, 7);
  for (const label of labels) {
    assert.equal(label.props.style?.display, 'block', words(label));
    const [box] = all(label, (element) => ['input', 'select', 'textarea'].includes(element.type));
    assert.equal(box.props.style.display, 'block', words(label));
    assert.equal(box.props.style.width, '100%', words(label));
    assert.equal(box.props.style.boxSizing, 'border-box', `${words(label)}: its padding is inside its width`);
  }
});

test('"Message a family" inside its sentence reads as a link, and still opens the message', async () => {
  const screen = await open();
  const form = findElement(screen.output, (element) => element.type === 'form');
  const link = all(form, (element) => element.type === 'button' && words(element) === 'Message a family')[0];
  assert.equal(link.props.className, 'tw-link');
  link.props.onClick();
  assert.equal(findElement(screen.output, (element) => element.type === 'form'), null, 'the message view has replaced the form');
});
