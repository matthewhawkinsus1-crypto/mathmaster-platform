// WHAT A FILE UNDER scripts/ CAN REACH BY LOADING (tests/platform/operatorToolsOneOpener.test.mjs).
//
// A static walk of the load graph from a file: every import, dynamic import,
// require and createRequire'd require whose module is ONE literal (a load by a
// computed name is refused on its own, outside a listed few), followed
// through every file of the repository it resolves to, the functions code
// included. It answers two questions:
//
//   reachesTheSdk   can the file reach an INITIALISED Admin SDK, or a Google
//                   client that opens a project on its own, other than through
//                   the one opener? It can when the walk meets, anywhere:
//                     - firebase-admin or firebase-admin/app (initializeApp);
//                     - a path into node_modules/firebase-admin (any string
//                       in the file naming one, computed or not);
//                     - @google-cloud/firestore (new Firestore() opens a
//                       project with no firebase-admin at all);
//                     - functions/index.js, which initialises the SDK when
//                       it is loaded;
//                   and, in a file under scripts/ itself, also: any other
//                   part of firebase-admin, @google-cloud/*,
//                   google-auth-library, googleapis, or firebase-admin/firestore
//                   for anything but FieldValue, FieldPath and Timestamp
//                   (getFirestore() works once anything has initialised).
//   computedLoaders the files of the given list (those that load by a
//                   computed name, so could load anything) the walk meets.
//
// The walk stops at the one opener: what it opens is decided there.

import fs from 'node:fs';
import path from 'node:path';

import { executableSource } from './sourceContract.mjs';

export const THE_OPENER = 'scripts/lib/districtDataCli.mjs';
const FIRESTORE_VALUES = new Set(['FieldValue', 'FieldPath', 'Timestamp']);
// A load whose module is one literal: import ... from '...', import('...'), require('...'), fooRequire('...').
// (`import './x.js';`, which loads for its effect alone, included.)
const LITERAL_LOAD = /(?<![.\w$])(?:(import|require|[A-Za-z_$][\w$]*Require)\s*\(\s*|\bfrom\s+|\bimport\s+)(['"`])([^'"`\n$]+)\2/g;
// createRequire(<base>)('<module>') in one expression.
const INLINE_CREATE_REQUIRE = /createRequire\(((?:[^()]|\([^()]*\))*)\)\s*\(\s*(['"`])([^'"`\n$]+)\2/g;
const CREATE_REQUIRE_BINDING = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*createRequire\(((?:[^()]|\([^()]*\))*)\)/g;
// A name given to require itself, or to a require another binding made: const r = require; const load = functionsRequire;
const REQUIRE_ALIAS = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\s*[;,\n]/g;

/** Every name in a text that loads a module when called: require, import, any fooRequire, and every name bound to one. */
export const loaderNames = (text) => {
  const names = new Map([...text.matchAll(CREATE_REQUIRE_BINDING)].map((match) => [match[1], match[2]]));
  const isLoader = (name) => name === 'require' || name.endsWith('Require') || names.has(name);
  for (let changed = true; changed;) {
    changed = false;
    for (const match of text.matchAll(REQUIRE_ALIAS)) {
      if (!names.has(match[1]) && isLoader(match[2]) && match[2] !== 'createRequire') {
        names.set(match[1], names.get(match[2]) ?? null);
        changed = true;
      }
    }
  }
  return names;
};
const NAMES_A_PATH_INTO_THE_SDK = /['"`][^'"`\n]*node_modules\/firebase-admin[^'"`\n]*['"`]/;

/** Where a createRequire'd function resolves relative modules from: a functions/... literal in its base, else the file's own folder. */
const baseOf = (argument, fileDir, root) => {
  const literal = argument.match(/['"`]([^'"`]*functions[^'"`]*)['"`]/);
  if (!literal) return fileDir;
  const target = /import\.meta\.url|__dirname/.test(argument) && !/\b(?:repoRoot|ROOT|repo|root)\b/.test(argument)
    ? path.resolve(fileDir, literal[1])
    : path.resolve(root, literal[1]);
  return path.dirname(target);
};

const resolveFile = (base) => [base, `${base}.js`, `${base}.mjs`, `${base}.cjs`, path.join(base, 'index.js')]
  .find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile()) ?? null;

/** The names a load of firebase-admin/firestore binds, or null when it binds the whole module (or cannot be told). */
const boundNames = (text, index) => {
  const before = text.slice(Math.max(0, index - 300), index).replace(/\s*\bfrom\s*$/, '');
  // import { A } from '...'; const { A } = r('...'); const { A } = createRequire(...)('...'); const { A } = await import('...').
  const destructured = before.match(/(?:import\s*\{([^}]*)\}\s*$)|(?:\{([^}]*)\}\s*=\s*(?:await\s+)?[^;={}]*\(\s*$)|(?:\{([^}]*)\}\s*=\s*await\s+import\s*\(\s*$)/);
  if (!destructured) return null;
  return (destructured[1] ?? destructured[2] ?? destructured[3]).split(',').map((name) => name.trim().split(/\s+as\s+|\s*:\s*/)[0].trim()).filter(Boolean);
};

/** Every literal load in one file: { module, from } with `from` the folder a relative module resolves against. */
export const loadsOf = (root, file) => {
  const text = executableSource(fs.readFileSync(path.join(root, file), 'utf8'));
  const fileDir = path.dirname(path.join(root, file));
  const bound = loaderNames(text);
  const bases = Object.fromEntries([...bound].filter(([, argument]) => argument !== null).map(([name, argument]) => [name, baseOf(argument, fileDir, root)]));
  const loads = [];
  // Calls of a bound name that is not itself require or a fooRequire (const r = createRequire(...); r('./x')).
  for (const name of bound.keys()) {
    if (name === 'require' || name.endsWith('Require')) continue;
    const call = new RegExp(`(?<![.\\w$])${name.replace(/\$/g, '\\$')}\\s*\\(\\s*(['"\`])([^'"\`\\n$]+)\\1`, 'g');
    for (const match of text.matchAll(call)) loads.push({ module: match[2], from: bases[name] ?? fileDir, index: match.index + match[0].length - match[2].length - 2 });
  }
  for (const match of text.matchAll(INLINE_CREATE_REQUIRE)) loads.push({ module: match[3], from: baseOf(match[1], fileDir, root), index: match.index + match[0].length - match[3].length - 2 });
  for (const match of text.matchAll(LITERAL_LOAD)) {
    if (match[1] === 'createRequire') continue;
    loads.push({ module: match[3], from: (match[1] && bases[match[1]]) || fileDir, index: match.index + match[0].length - match[3].length - 2 });
  }
  return { text, loads, namesAPathIntoTheSdk: NAMES_A_PATH_INTO_THE_SDK.test(text) };
};

/** What a load reaching a package means here, or '' when nothing. `inScripts`: the loading file is under scripts/. */
const packageOpens = (module, inScripts, text, index) => {
  if (/^firebase-admin(?:\/app)?$/.test(module) || /^@google-cloud\/firestore(?:\/|$)/.test(module) || /node_modules\/firebase-admin/.test(module)) return module;
  if (!inScripts) return '';
  if (/^(?:@google-cloud\/|google-auth-library|googleapis)/.test(module)) return module;
  if (module === 'firebase-admin/firestore') {
    // X('firebase-admin/firestore').FieldPath: one value, read off the module.
    const member = text.slice(index).match(/^(['"`])firebase-admin\/firestore\1\s*\)\s*\.\s*([A-Za-z_$][\w$]*)/);
    if (member) return FIRESTORE_VALUES.has(member[2]) ? '' : `firebase-admin/firestore (its ${member[2]})`;
    const names = boundNames(text, index);
    return names && names.length && names.every((name) => FIRESTORE_VALUES.has(name)) ? '' : 'firebase-admin/firestore (for more than FieldValue, FieldPath and Timestamp)';
  }
  return module.startsWith('firebase-admin/') ? module : '';
};

/**
 * Walk from `file` (repository-relative). Returns { reachesTheSdk: [why...], computedLoaders: [file...] }.
 * `computed` is the set of files that load by a computed name.
 */
export const walkFrom = (root, file, computed = new Set()) => {
  const seen = new Set();
  const reachesTheSdk = [];
  const computedLoaders = [];
  const visit = (current) => {
    if (seen.has(current)) return;
    seen.add(current);
    if (current === THE_OPENER) return;
    if (current === 'functions/index.js') { reachesTheSdk.push('functions/index.js (initialises the SDK when loaded)'); return; }
    if (current !== file && computed.has(current)) computedLoaders.push(current);
    const { text, loads, namesAPathIntoTheSdk } = loadsOf(root, current);
    const inScripts = current.startsWith('scripts/');
    if (namesAPathIntoTheSdk) reachesTheSdk.push(`${current}: a path into node_modules/firebase-admin`);
    for (const load of loads) {
      if (load.module.startsWith('.') || load.module.startsWith('/')) {
        const target = resolveFile(path.resolve(load.from, load.module));
        if (target && target.startsWith(`${root}${path.sep}`)) visit(path.relative(root, target).split(path.sep).join('/'));
        continue;
      }
      const opens = packageOpens(load.module, inScripts, text, load.index);
      if (opens) reachesTheSdk.push(`${current}: ${opens}`);
    }
  };
  visit(file);
  return { reachesTheSdk: [...new Set(reachesTheSdk)], computedLoaders: [...new Set(computedLoaders)].sort() };
};

/** Every .mjs, .cjs and .js file under a folder of the repository, node_modules left out. */
export const codeFilesUnder = (root, directory) => fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
  const relative = `${directory}/${entry.name}`;
  if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : codeFilesUnder(root, relative);
  return /\.(?:mjs|cjs|js)$/.test(entry.name) ? [relative] : [];
});
