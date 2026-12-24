// GRAB THE GRAPH'S SWITCH AND ITS FOLD.
//
// Off, the built app must be byte for byte main's. The proof is the build (the
// slice's report carries the two-build `diff -r`); this holds the shape that
// makes it so, read from the syntax tree:
//
// - GRAB_THE_GRAPH is false, and vite.config.js defines the constant from it;
// - the lab reaches the handles once, in the consequent of
//   `globalThis.__GRAB_THE_GRAPH__ && canGrab(…) ?`, whose other branch is
//   today's "match" panel;
// - the two later files run nothing when loaded and import nothing the lab
//   does not already load: a top-level Object.freeze(…) and an import of
//   ui/srOnly.js each left code in the lab's chunk with the switch off (tried).
//
// And the plane behind fifteen tools is used as it is: it knows nothing of the
// handles, and the padding they are laid out from is still its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { GRAB_THE_GRAPH } from '../../src/tools/transformations/grabTheGraphSwitch.js';

const { parseAst } = createRequire(import.meta.url)('rolldown/parseAst');
const root = new URL('../../', import.meta.url);
const raw = (file) => readFileSync(new URL(file, root), 'utf8');
const DIR = 'src/tools/transformations/';
const LAB = `${DIR}TransformationsLab.jsx`;
const PANEL = `${DIR}grab/GrabTheGraph.jsx`;
const MODEL = `${DIR}grabTheGraphModel.js`;
const PLANE = 'src/tools/shared/CoordinatePlane.jsx';
const parse = (source) => parseAst(source, { lang: 'jsx', sourceType: 'module' });

const walk = (node, visit, parents = []) => {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parents);
  for (const value of Object.values(node)) {
    for (const child of Array.isArray(value) ? value : [value]) if (child && typeof child.type === 'string') walk(child, visit, [...parents, node]);
  }
};
const isSwitch = (node) => node?.type === 'MemberExpression' && node.object?.name === 'globalThis' && node.property?.name === '__GRAB_THE_GRAPH__';
const guards = (test_) => isSwitch(test_) || (test_?.type === 'LogicalExpression' && test_.operator === '&&' && guards(test_.left));

test('GRAB_THE_GRAPH is off as shipped, and the build folds it', () => {
  assert.equal(GRAB_THE_GRAPH, false, 'turning it on is the owner\'s decision, asked by the integrator');
  const config = raw('vite.config.js');
  assert.match(config, /^import \{ GRAB_THE_GRAPH \} from '\.\/src\/tools\/transformations\/grabTheGraphSwitch\.js'$/m);
  assert.match(config, /^\s*'globalThis\.__GRAB_THE_GRAPH__': JSON\.stringify\(GRAB_THE_GRAPH\),$/m);
});

test('the lab reaches the handles in one folded place, with today\'s panel as the other branch', () => {
  const source = raw(LAB);
  const uses = [];
  walk(parse(source), (node, parents) => {
    if (['Identifier', 'JSXIdentifier'].includes(node.type) && ['GrabTheGraph', 'canGrab'].includes(node.name) && !parents.some((parent) => parent.type === 'ImportDeclaration')) uses.push({ node, parents });
  });
  assert.deepEqual(uses.map(({ node }) => node.name).sort(), ['GrabTheGraph', 'canGrab']);
  for (const { node, parents } of uses) {
    const fold = parents.find((parent) => parent.type === 'ConditionalExpression' && guards(parent.test));
    assert.ok(fold, `${node.name} is behind the switch`);
    const inside = (part) => node.start >= part.start && node.end <= part.end;
    assert.ok(node.name === 'canGrab' ? inside(fold.test) && !isSwitch(fold.test) : inside(fold.consequent));
    assert.match(source.slice(fold.alternate.start, fold.alternate.end), /^<Panel title=\{familyLabel \+ ' transformation'\}>\s*\{mode === 'match' \? <>[\s\S]*Adjust <strong>/, 'today\'s match panel is the other branch');
  }
});

test('the message after Submit and the hints, under every mode\'s panel today, are under the handles too', () => {
  const source = raw(LAB);
  let fold = null;
  walk(parse(source), (node) => { if (node.type === 'ConditionalExpression' && guards(node.test)) fold = node; });
  const text = (node) => source.slice(node.start, node.end);
  // Today: the last two things in the lab's panel, after its six modes.
  const [message, hintPanel] = fold.alternate.children.filter((child) => child.type !== 'JSXText').slice(-2);
  assert.equal(text(message), '{feedbackBlock}');
  assert.equal(hintPanel.openingElement.name.name, 'HintPanel');
  const attributes = (element) => Object.fromEntries(element.openingElement.attributes.map((attribute) => [attribute.name.name, text(attribute.value)]));
  let handles = null;
  walk(fold.consequent, (node) => { if (node.type === 'JSXElement' && node.openingElement.name.name === 'GrabTheGraph') handles = attributes(node); });
  assert.equal(handles.feedback, text(message), 'the same message');
  const { hints, onHintUsed } = attributes(hintPanel);
  assert.deepEqual([handles.hints, handles.onHintUsed], [hints, onHintUsed], 'the same hints');
  assert.match(raw(PANEL), /^ {6}\{feedback\}\n {6}<HintPanel hints=\{hints\} onHintUsed=\{onHintUsed\} \/>$/m, 'and the panel draws both');
});

test('the later files run nothing on load and bring no new import', () => {
  const resolve = (from, specifier) => {
    if (!specifier.startsWith('.')) return specifier;
    const url = new URL(specifier, new URL(from, root));
    return ['', '.js', '.jsx'].map((end) => `${url.href}${end}`).find((href) => existsSync(new URL(href)));
  };
  const importsOf = (file) => parse(raw(file)).body.filter((node) => node.type === 'ImportDeclaration').map((node) => resolve(file, node.source.value));
  const loaded = new Set([...importsOf(LAB), ...importsOf(PLANE)]);
  for (const file of [PANEL, MODEL]) {
    const stray = importsOf(file).filter((href) => !loaded.has(href));
    assert.deepEqual(stray, [], `${file} imports only what the lab or the plane already loads`);
    const running = parse(raw(file)).body.map((node) => (node.type === 'ExportNamedDeclaration' || node.type === 'ExportDefaultDeclaration' ? node.declaration : node)).filter((node) => {
      if (['ImportDeclaration', 'FunctionDeclaration'].includes(node.type)) return false;
      if (node.type !== 'VariableDeclaration') return true;
      return node.declarations.some(({ init }) => {
        let calls = false;
        walk(init, (inner, parents) => {
          if (['CallExpression', 'NewExpression'].includes(inner.type) && !parents.some((parent) => /Function/.test(parent.type))) calls = true;
        });
        return calls;
      });
    });
    assert.deepEqual(running.map((node) => raw(file).slice(node.start, node.start + 60)), [], `${file}: only declarations with nothing to run`);
  }
});

test('the shared plane is drawn as every other tool draws it', () => {
  const plane = raw(PLANE);
  assert.doesNotMatch(plane, /grab/i, 'CoordinatePlane.jsx knows nothing of the handles');
  assert.match(plane, /^ {2}const pad = 42;$/m, 'the plane\'s padding is the one PLANE_BOX lays the handles out from');
  assert.match(raw(PANEL), /PLANE_BOX = \{ width: 560, height: \d+, pad: 42 \}/);
  // Read-only: no onPlot, so the plane has no pointer, key or zoom of its own.
  const element = raw(PANEL).match(/<CoordinatePlane[\s\S]*?\/>/)[0];
  assert.doesNotMatch(element, /onPlot|onMovePoint/);
});
