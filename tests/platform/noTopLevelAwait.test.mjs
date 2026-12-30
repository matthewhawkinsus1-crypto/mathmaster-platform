/*
 * NO MODULE OF THE APP WAITS AS IT LOADS.
 *
 * The first load is joined into a few files (scripts/lib/firstLoadChunks.mjs).
 * A module that waits as it loads (an `await` outside every function) for an
 * import() can then be in the very file that import() needs: neither ends, and
 * the page stays blank with no error. The browser harness met this. The build
 * does not warn, and filesImportingEachOther follows only what is imported at
 * once.
 *
 * Read here: src/ and functions/shared/. Packages in node_modules are not.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseAst } from 'rolldown/parseAst';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** The line of each `await` that runs as the module loads. */
const waitsAsItLoads = (code) => {
  const lines = [];
  const visit = (node) => {
    if (Array.isArray(node)) { node.forEach(visit); return; }
    if (!node || typeof node !== 'object') return;
    // What a function holds waits when it is called.
    if (/Function/.test(node.type || '')) return;
    if (node.type === 'AwaitExpression' || (node.type === 'ForOfStatement' && node.await)
      || (node.type === 'VariableDeclaration' && node.kind === 'await using')) {
      lines.push(code.slice(0, node.start).split('\n').length);
    }
    Object.values(node).forEach(visit);
  };
  visit(parseAst(code, { lang: 'jsx' }));
  return lines;
};

test('an await outside every function is found, with its line, and one inside a function is not', () => {
  assert.deepEqual(waitsAsItLoads("import a from 'a'; // é — 🙂\n\nconst b = await import('./b.js');\nexport default () => <p>{b}{a}</p>;"), [3]);
  assert.deepEqual(waitsAsItLoads("let b = null;\nif (globalThis.x) {\n  b = globalThis.y ? (await import('./b.js')).b : 1;\n}\nfor await (const c of b) console.log(c);"), [3, 5]);
  assert.deepEqual(waitsAsItLoads('await using a = b();'), [1]);
  assert.deepEqual(waitsAsItLoads([
    'const a = async () => { await 1; };',
    'async function b() { for await (const c of a()) await c; }',
    'class D { async e() { await 1; } f = async () => { await 1; }; }',
    '// await in a comment',
    "const g = 'await 1';",
  ].join('\n')), []);
});

test('no module in src/ or functions/shared/ waits as it loads', () => {
  const files = ['src', 'functions/shared'].flatMap((folder) => {
    const found = readdirSync(path.join(repo, folder), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && /\.(?:m?js|jsx)$/.test(entry.name))
      .map((entry) => path.join(entry.parentPath, entry.name));
    assert.ok(found.length > 100, `${folder}: only ${found.length} modules were found to read`);
    return found;
  });
  const waiting = files.flatMap((file) => {
    const code = readFileSync(file, 'utf8');
    // Most hold no `await` at all: only the others are parsed.
    return /\bawait\b/.test(code) ? waitsAsItLoads(code).map((line) => `${path.relative(repo, file)}:${line}`) : [];
  });
  assert.deepEqual(waiting, [], 'an await outside every function can leave the page blank with no error: wait inside a function instead');
});
