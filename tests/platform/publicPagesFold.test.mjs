// THE PUBLIC PAGES' SWITCH AND ITS FOLD (docs/handoffs/lanes/public-pages.md).
//
// With the switch off the build must be byte for byte main's: no address, no
// page, no file. That holds only for one shape of the fold, so the shape is
// held here, read from the syntax tree, not the spelling:
//
// - PUBLIC_PAGES is false, and vite.config.js defines
//   globalThis.__PUBLIC_PAGES__ from it;
// - main.jsx tests the switch in one place: a conditional whose other branch
//   is <AppShell /> itself, so off it is today's line;
// - publicPageSlot.js keeps its lazy() in the consequent of a switch test,
//   runs nothing at the top level, imports only react, and is imported only
//   by main.jsx;
// - publicPagePaths.js imports nothing and runs nothing;
// - the page and its words are reached only through that lazy().
//
// The proof is still the build: the lane page carries the two-build
// `diff -r`. This test is the shape's guard between builds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { PUBLIC_PAGES } from '../../src/platform/publicPages/publicPagesSwitch.js';
import { publicPageAt, publicPageIds, publicPageLabel, publicPagePath } from '../../src/app/public/publicPagePaths.js';
import { isSwitch, switchConditionals, switchGuards, switchMentions, walk } from './helpers/publicPagesSwitchFold.mjs';

const { parseAst } = createRequire(import.meta.url)('rolldown/parseAst');
const root = new URL('../../', import.meta.url);
const raw = (file) => readFileSync(new URL(file, root), 'utf8');
const MAIN = 'src/main.jsx';
const SLOT = 'src/app/public/publicPageSlot.js';
const PATHS = 'src/app/public/publicPagePaths.js';

const squash = (text) => text.replace(/\s+/g, ' ').trim();
const sourceFilesUnder = (dir, found = []) => {
  for (const entry of readdirSync(new URL(`${dir}/`, root), { withFileTypes: true })) {
    if (entry.isDirectory()) sourceFilesUnder(`${dir}/${entry.name}`, found);
    else if (/\.(jsx?|mjs)$/.test(entry.name)) found.push(`${dir}/${entry.name}`);
  }
  return found;
};

test('PUBLIC_PAGES is off as shipped, and the build folds it', () => {
  assert.equal(PUBLIC_PAGES, false, 'turning the public pages on is the owner\'s decision, after his own review of their words');
  const config = raw('vite.config.js');
  assert.match(config, /^import \{ PUBLIC_PAGES \} from '\.\/src\/platform\/publicPages\/publicPagesSwitch\.js'$/m);
  assert.match(config, /^\s*'globalThis\.__PUBLIC_PAGES__': JSON\.stringify\(PUBLIC_PAGES\),$/m);
});

test('main.jsx reaches the pages in one folded conditional whose other branch is <AppShell /> itself', () => {
  const { source, found } = switchConditionals(MAIN);
  assert.equal(found.length, 1, 'one conditional in main.jsx tests the switch');
  assert.equal(switchMentions(MAIN).length, 1, 'and nothing else in main.jsx names it');
  const [node] = found;
  assert.equal(squash(source.slice(node.test.start, node.test.end)), 'globalThis.__PUBLIC_PAGES__ && publicPageAt(window.location.pathname)',
    'the switch is asked first, so off nothing after it runs');
  assert.equal(squash(source.slice(node.alternate.start, node.alternate.end)), '<AppShell />', 'off, the app is drawn exactly as before');
  assert.equal(squash(source.slice(node.consequent.start, node.consequent.end)), '<PublicPageSlot page={publicPageAt(window.location.pathname)} />');
  const names = source.split('\n').filter((line) => /publicPage|PublicPage/.test(line)).map((line) => line.trim()).filter((line) => !line.startsWith('//') && !line.startsWith('{/*'));
  assert.deepEqual(names, [
    "import { PublicPageSlot } from './app/public/publicPageSlot.js';",
    "import { publicPageAt } from './app/public/publicPagePaths.js';",
    '{globalThis.__PUBLIC_PAGES__ && publicPageAt(window.location.pathname)',
    '? <PublicPageSlot page={publicPageAt(window.location.pathname)} />',
  ], 'nothing else in main.jsx names the pages');
});

test('publicPageSlot.js leaves nothing behind with the switch off', () => {
  const source = raw(SLOT);
  const ast = parseAst(source, { lang: 'js', sourceType: 'module' });
  const folded = (parents, node) => parents.some((parent, index) => parent.type === 'ConditionalExpression'
    && switchGuards(parent.test) && (parents[index + 1] ?? node) === parent.consequent);
  const unfolded = [];
  walk(ast, (node, parents) => {
    const lazyCall = node.type === 'CallExpression' && node.callee?.name === 'lazy';
    if ((node.type === 'ImportExpression' || lazyCall) && !folded(parents, node)) unfolded.push(squash(source.slice(node.start, node.end)).slice(0, 80));
  });
  assert.deepEqual(unfolded, [], 'every lazy() and import() is in the consequent of a globalThis.__PUBLIC_PAGES__ test');
  const fetched = [];
  walk(ast, (node) => { if (node.type === 'ImportExpression') fetched.push(node.source.value); });
  assert.deepEqual(fetched, ['./PublicPage.jsx'], 'the page is fetched on demand, and it is the only thing fetched');

  assert.deepEqual(ast.body.filter((node) => node.type === 'ImportDeclaration').map((node) => node.source.value), ['react'],
    'react only: the first load already has it');
  const declarationOnly = (node) => {
    const inner = node.type === 'ExportNamedDeclaration' || node.type === 'ExportDefaultDeclaration' ? node.declaration : node;
    if (!inner) return true;
    if (['ImportDeclaration', 'FunctionDeclaration'].includes(inner.type)) return true;
    if (inner.type !== 'VariableDeclaration') return false;
    return inner.declarations.every((entry) => entry.init?.type === 'ConditionalExpression' && isSwitch(entry.init.test) && entry.init.alternate.type === 'Literal');
  };
  assert.deepEqual(ast.body.filter((node) => !declarationOnly(node)).map((node) => squash(source.slice(node.start, node.end)).slice(0, 80)), [],
    'every top-level statement is a function, or folded');
});

test('publicPagePaths.js imports nothing and runs nothing', () => {
  const source = raw(PATHS);
  const ast = parseAst(source, { lang: 'js', sourceType: 'module' });
  const running = ast.body.filter((node) => !(node.type === 'ExportNamedDeclaration' && node.declaration?.type === 'VariableDeclaration'
    && node.declaration.declarations.every((entry) => entry.init?.type === 'ArrowFunctionExpression')));
  assert.deepEqual(running.map((node) => squash(source.slice(node.start, node.end)).slice(0, 80)), [],
    'only exported functions: an import, or a value built at the top level, can be kept by the build when nothing asks for it');
});

test('only main.jsx imports the slot, and the page and its words are reached only through it', () => {
  const importers = (needle) => sourceFilesUnder('src').filter((file) => raw(file).split('\n')
    .some((line) => /^\s*(import|export)\b.*from\s/.test(line) && line.includes(needle))).sort();
  assert.deepEqual(importers('publicPageSlot.js'), [MAIN],
    'a second importer in a later-loaded file keeps a bare import of the first load there, switch off or not (tried)');
  assert.deepEqual(importers('PublicPage.jsx'), [], 'the page is never imported statically');
  assert.deepEqual(importers('publicPageWords.js'), ['src/app/public/PublicPage.jsx'], 'the words come with the page');
  assert.deepEqual(importers('publicPages.css'), [], 'the styles come with the page (a bare import there)');
  assert.match(raw('src/app/public/PublicPage.jsx'), /^import '\.\/publicPages\.css';$/m);
});

test('the three addresses, and nothing else, are public pages', () => {
  assert.deepEqual(publicPageIds(), ['privacy', 'terms', 'contact']);
  assert.deepEqual(publicPageIds().map(publicPagePath), ['/privacy', '/terms', '/contact']);
  assert.deepEqual(publicPageIds().map(publicPageLabel), ['Privacy', 'Terms', 'Contact']);
  for (const id of publicPageIds()) {
    assert.equal(publicPageAt(`/${id}`), id);
    assert.equal(publicPageAt(`/${id}/`), id, 'a trailing slash is the same page');
    assert.equal(publicPageAt(`/${id.toUpperCase()}`), id, 'capitals are the same page');
    assert.equal(publicPageAt(`/${id}/more`), null, 'a longer address is the app\'s');
    assert.equal(publicPageAt(`/teacher/${id}`), null);
  }
  for (const other of ['/', '', '/index.html', '/assignments', '/grades', '/teacher', '/privacy.html', '/private', undefined, null]) {
    assert.equal(publicPageAt(other), null, `${other} is the app's, exactly as before`);
  }
});
