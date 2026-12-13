/*
 * THE PILOT RESULTS REPORT IS SERVER-ONLY (the lead, 2026-12-13: the owner's
 * first-load rule is zero bytes).
 *
 * 1. Nothing under src/ reaches a pilot module: every import and dynamic
 *    import, followed file to file from every file under src/ (into
 *    functions/shared/ too, where the browser shares code), never lands on
 *    functions/shared/pilotReport.mjs, functions/lib/pilot*.js or
 *    functions/pilotReportFunctions.js.
 * 2. The pilot report's two root-only callables are named in a list of their
 *    own, marked pure (functions/shared/rolePolicy.mjs), so the bundler drops
 *    it from the browser's code although rolePolicy.mjs is in the first load;
 *    the administrative list beside it is marked pure too (server and tests only).
 *
 * The browser still carries the switch's own entry (DISTRICT_FEATURES.pilotReport
 * and its line in src/platform/district/districtLaterScreens.js): that is the
 * switch, not the report, and it is a name and a label, no code.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PILOT_MODULE = /^functions\/(shared\/pilotReport\.mjs|lib\/pilot[^/]*\.js|pilotReportFunctions\.js)$/;
const EXTENSIONS = ['', '.js', '.jsx', '.mjs', '.ts', '.tsx', '/index.js', '/index.jsx', '/index.mjs'];

const filesUnder = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? filesUnder(full) : /\.(jsx?|mjs|tsx?)$/.test(name) ? [full] : [];
});

/** Every relative specifier a file imports, re-exports or imports dynamically (comments removed). */
export const specifiersOf = (source) => {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
  return [...code.matchAll(/\b(?:import|export)\s[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)|\bimport\s+['"]([^'"]+)['"]/g)]
    .map((match) => match[1] || match[2] || match[3])
    .filter((specifier) => specifier.startsWith('.'));
};

const resolve = (from, specifier) => {
  const base = path.resolve(path.dirname(from), specifier.replace(/\?.*$/, ''));
  const found = EXTENSIONS.map((extension) => base + extension).find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
  return found || null;
};

/** The files reachable from `starts`, and for each the file that first imported it. */
export const reachable = (starts) => {
  const from = new Map(starts.map((file) => [file, null]));
  const queue = [...starts];
  while (queue.length) {
    const file = queue.shift();
    for (const specifier of specifiersOf(readFileSync(file, 'utf8'))) {
      const target = resolve(file, specifier);
      if (target && !from.has(target)) {
        from.set(target, file);
        queue.push(target);
      }
    }
  }
  return from;
};

test('the import scan finds static, re-exported, dynamic and bare imports, and skips comments', () => {
  const source = [
    "import a from './a.js';",
    "import { b } from \"../b.mjs\";",
    "export { c } from './c.js';",
    "const d = () => import('./d.jsx');",
    "import './e.css';",
    "import pkg from 'react';",
    "// import gone from './commented.js';",
    "/* import alsoGone from './block.js'; */",
  ].join('\n');
  assert.deepEqual(specifiersOf(source), ['./a.js', '../b.mjs', './c.js', './d.jsx', './e.css']);
});

test('nothing under src/ reaches a pilot report module', () => {
  const graph = reachable(filesUnder(path.join(root, 'src')));
  const relative = (file) => path.relative(root, file).split(path.sep).join('/');
  assert.ok([...graph.keys()].some((file) => relative(file).startsWith('functions/shared/')), 'the walk follows src/ into functions/shared/');
  const pilots = [...graph.keys()].filter((file) => PILOT_MODULE.test(relative(file)));
  const chain = (file) => {
    const steps = [];
    for (let at = file; at; at = graph.get(at)) steps.unshift(relative(at));
    return steps.join(' -> ');
  };
  assert.deepEqual(pilots.map(chain), [], 'a pilot module is reachable from src/');
});

test('the pilot report\'s root-only callables are a pure list of their own', async () => {
  const source = readFileSync(path.join(root, 'functions/shared/rolePolicy.mjs'), 'utf8');
  assert.match(source, /export const PILOT_REPORT_ADMIN_OPERATIONS = \/\* @__PURE__ \*\/ Object\.freeze\(\[/);
  // The list beside it too: only the server and the tests read it, so the browser carries neither.
  assert.match(source, /export const ADMIN_ONLY_OPERATIONS = \/\* @__PURE__ \*\/ Object\.freeze\(\[/);
  const policy = await import('../../functions/shared/rolePolicy.mjs');
  assert.deepEqual([...policy.PILOT_REPORT_ADMIN_OPERATIONS], ['createPilot', 'storePilotWeeks']);
  ['createPilot', 'storePilotWeeks'].forEach((name) => {
    assert.equal(policy.ADMIN_ONLY_OPERATIONS.includes(name), false, `${name} is not in the list the browser carries`);
    assert.equal(policy.requiresRootAdmin(name), true, `${name} still requires the root administrator`);
  });
});
