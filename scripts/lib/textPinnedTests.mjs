// WHICH TESTS FIND BACKEND CODE BY ITS TEXT
// (docs/plans/2026-12-10-text-pinned-tests-audit.md; asked by the lead, 2026-12-10).
//
// A test "reads backend text" when it reads a file under functions/ as text
// (readFileSync / readFile / componentSource / functionsSource-style helpers
// with a functions/ path, or new URL('…/functions/…') handed to a reader), or
// calls one of the backend-source helpers of tests/platform/helpers/
// (functionsBackendSource and its siblings). It then "locates code by text"
// when it uses any of: indexOf / lastIndexOf, slice / substring / substr,
// split, match / matchAll / search / RegExp test / exec, includes, region(),
// a count of matches, or a parsed declaration (functionsDeclaration,
// topLevelDeclaration). An `import` of a backend module is not reading it as
// text and is not counted.
//
// Each test is given the techniques it uses, from the most fragile:
//   cut         a piece cut out between two markers: indexOf/lastIndexOf with
//               slice/substring/substr, region(), or split
//   declaration one top-level statement found by the parser
//               (functionsDeclaration / topLevelDeclaration / functionsModuleDefining)
//   whole       a pattern over a whole file or the whole backend
//   count       a number of matches compared with a number
//
// This reads the tests' syntax with the TypeScript compiler (a parser only;
// nothing is type-checked). It is a tool for people, not part of any gate:
// nothing imports it from tests/.

import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);

/** The TypeScript compiler, from the project if present, else the copy the cloud image carries. */
export const loadTypeScript = () => {
  for (const candidate of ['typescript', '/opt/node-tools/node_modules/typescript']) {
    try { return require(candidate); } catch { /* next */ }
  }
  throw new Error('The TypeScript compiler (used only as a parser) is not installed: npm i --no-save typescript');
};

export const BACKEND_HELPERS = Object.freeze([
  'functionsBackendSource', 'functionsBackendSourceAsWritten', 'functionsModuleDefining', 'functionsDeclaration',
  'functionsBackendPaths', 'functionsDomainPaths',
]);
const DECLARATION_HELPERS = new Set(['functionsDeclaration', 'topLevelDeclaration', 'functionsModuleDefining']);
const READERS = new Set(['readFileSync', 'readFile', 'componentSource', 'read', 'readSource', 'source', 'readText', 'fileText', 'sourceOf', 'textOf', 'load']);
const CUT_OPS = new Set(['indexOf', 'lastIndexOf', 'slice', 'substring', 'substr', 'split', 'region', 'search']);
const PATTERN_OPS = new Set(['match', 'matchAll', 'test', 'exec', 'includes', 'doesNotMatch', 'startsWith', 'endsWith']);
const BACKEND_PATH = /(?:^|[/'"`])functions\/[\w./-]*\.(?:js|mjs|cjs)\b|(?:^|[/'"`])functions\/(?:lib|shared)\/?['"`]|['"`]functions['"`]/;

const walk = (root, dir) => readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
  if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
  const rel = `${dir}/${entry.name}`;
  if (entry.isDirectory()) return walk(root, rel);
  return /\.(?:mjs|js|cjs)$/.test(entry.name) ? [rel] : [];
});

/** The test files under tests/ (a *.test.* file anywhere below it). */
export const testFiles = (root) => walk(root, 'tests').filter((file) => /\.test\.(?:mjs|js|cjs)$/.test(file)).sort();

/**
 * What one test file does with backend text: { reads, helpers, techniques, ops }
 * or null when it reads no backend text.
 */
export const classifyTestFile = (ts, file, text) => {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const reads = new Set();
  const helpers = new Set();
  const ops = {};
  let countCompare = false;
  const calleeName = (call) => (ts.isIdentifier(call.expression) ? call.expression.text
    : ts.isPropertyAccessExpression(call.expression) ? call.expression.name.text : '');
  const backendPathIn = (node) => {
    if (!node) return null;
    const textOf = node.getText(sf);
    const found = textOf.match(/functions\/[\w./-]*\.(?:js|mjs|cjs)/);
    return found ? found[0] : (BACKEND_PATH.test(textOf) ? 'functions/' : null);
  };
  // Constants holding a backend path: const FILE = 'functions/x.js' or new URL('../../functions/x.js', …).
  const pathConstants = new Map();
  const visitConsts = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer
      && !ts.isArrowFunction(node.initializer) && !ts.isFunctionExpression(node.initializer)) {
      const found = backendPathIn(node.initializer);
      if (found && node.initializer.getText(sf).length < 400) pathConstants.set(node.name.text, found);
    }
    ts.forEachChild(node, visitConsts);
  };
  visitConsts(sf);
  const visit = (node) => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isCallExpression(node)) {
      const name = calleeName(node);
      if (BACKEND_HELPERS.includes(name) || name === 'topLevelDeclaration') helpers.add(name);
      if (READERS.has(name)) {
        for (const arg of node.arguments) {
          const direct = backendPathIn(arg);
          if (direct) reads.add(direct);
          const id = ts.isIdentifier(arg) ? arg.text : null;
          if (id && pathConstants.has(id)) reads.add(pathConstants.get(id));
        }
      }
      if (CUT_OPS.has(name) || PATTERN_OPS.has(name) || DECLARATION_HELPERS.has(name)) ops[name] = (ops[name] || 0) + 1;
    }
    if (ts.isBinaryExpression(node) && /^(?:===|==|!==|!=|<|>|<=|>=)$/.test(node.operatorToken.getText(sf))) {
      const sides = `${node.left.getText(sf)} ${node.right.getText(sf)}`;
      if (/match(?:All)?\(|\.length\b|\.size\b/.test(sides) && /\bmatch(?:All)?\(/.test(sides)) countCompare = true;
    }
    if (ts.isCallExpression(node) && /^(?:equal|strictEqual|deepEqual)$/.test(calleeName(node))
      && node.arguments[0] && /match(?:All)?\(/.test(node.arguments[0].getText(sf))) countCompare = true;
    ts.forEachChild(node, visit);
  };
  visit(sf);
  if (!reads.size && !helpers.size) return null;
  const techniques = [];
  const has = (...names) => names.some((name) => ops[name]);
  if (has('slice', 'substring', 'substr', 'split', 'region') && has('indexOf', 'lastIndexOf', 'search', 'region', 'split')) techniques.push('cut');
  else if (has('region', 'split')) techniques.push('cut');
  if (helpers.has('functionsDeclaration') || helpers.has('topLevelDeclaration') || helpers.has('functionsModuleDefining')) techniques.push('declaration');
  if (has('match', 'matchAll', 'test', 'exec', 'includes', 'doesNotMatch', 'startsWith', 'endsWith')) techniques.push('whole');
  if (countCompare) techniques.push('count');
  return { reads: [...reads].sort(), helpers: [...helpers].sort(), techniques, ops };
};

/** Every test under tests/ that reads backend text, with what it does with it. */
export const listTextPinnedTests = (root) => {
  const ts = loadTypeScript();
  const out = [];
  for (const file of testFiles(root)) {
    const found = classifyTestFile(ts, file, readFileSync(path.join(root, file), 'utf8'));
    if (found && found.techniques.length) out.push({ file, ...found });
  }
  return out;
};
