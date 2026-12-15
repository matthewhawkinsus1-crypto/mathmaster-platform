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
//                     - any other of Google's client packages
//                       (scripts/lib/googleClientPackages.mjs: the client
//                       SDK, the firebase CLI, @google-cloud/*, gaxios, ...),
//                       and a path into one: each opens a project with no
//                       firebase-admin at all (firebase-functions only from a
//                       file under scripts/: deployed code loads it);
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
import { createRequire } from 'node:module';
import path from 'node:path';

import { googleClientPackageInPath, isGoogleClientPackage, packageOfSpecifier } from '../../../scripts/lib/googleClientPackages.mjs';


/**
 * A text with its comments blanked (newlines kept), read the way JavaScript reads it: a "/*" or "//" inside a
 * string, a template or a regular expression is not a comment, so it cannot hide the code after it (the re-check
 * of 1afd2ede). A "/" is a regular expression where an expression may start, as a parser decides.
 */
export const withoutComments = (text) => scanSource(text).text;

/** withoutComments, and where its strings are: `inString(index)` is true inside a string or a template's text. */
export const scanSource = (text) => {
  const source = String(text ?? '');
  const spans = [];
  let out = '';
  let i = 0;
  const templates = []; // for each open template: the depth of ${ } braces inside its current expression
  let lastSignificant = '';
  let lastWord = '';
  const regexMayStart = () => lastSignificant === '' || /[(,=:[!&|?{};+\-*%<>~^]/.test(lastSignificant)
    || /^(?:return|typeof|case|do|else|in|of|new|delete|void|throw|instanceof|yield|await)$/.test(lastWord);
  const copyQuoted = (quote) => {
    const start = i;
    out += source[i++];
    while (i < source.length && source[i] !== quote && source[i] !== '\n') {
      if (source[i] === '\\') out += source[i++];
      out += source[i++] ?? '';
    }
    out += source[i++] ?? '';
    spans.push([start, i]);
  };
  const copyTemplateText = () => {
    // From inside a template's text to its end or to a ${, which opens an expression.
    const start = i;
    const done = () => spans.push([start, i]);
    while (i < source.length) {
      if (source[i] === '\\') { out += source[i++] + (source[i++] ?? ''); continue; }
      if (source[i] === '`') { out += source[i++]; templates.pop(); done(); return; }
      if (source[i] === '$' && source[i + 1] === '{') { out += '${'; i += 2; templates[templates.length - 1] = 0; done(); return; }
      out += source[i++];
    }
    done();
  };
  while (i < source.length) {
    const c = source[i];
    const next = source[i + 1];
    if (c === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') { out += ' '; i += 1; }
      continue;
    }
    if (c === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      const stop = end === -1 ? source.length : end + 2;
      out += source.slice(i, stop).replace(/[^\n]/g, ' ');
      i = stop;
      continue;
    }
    if (c === '"' || c === "'") { copyQuoted(c); lastSignificant = c; lastWord = ''; continue; }
    if (c === '`') { out += c; i += 1; templates.push(-1); copyTemplateText(); lastSignificant = '`'; lastWord = ''; continue; }
    if (c === '/' && regexMayStart()) {
      out += source[i++];
      let inClass = false;
      while (i < source.length && source[i] !== '\n') {
        const r = source[i];
        out += source[i++];
        if (r === '\\') { out += source[i++] ?? ''; continue; }
        if (r === '[') inClass = true;
        else if (r === ']') inClass = false;
        else if (r === '/' && !inClass) break;
      }
      while (i < source.length && /[a-z]/i.test(source[i])) out += source[i++];
      lastSignificant = '/';
      lastWord = '';
      continue;
    }
    if (templates.length && templates[templates.length - 1] >= 0) {
      if (c === '{') templates[templates.length - 1] += 1;
      else if (c === '}') {
        if (templates[templates.length - 1] === 0) { out += c; i += 1; copyTemplateText(); lastSignificant = '`'; continue; }
        templates[templates.length - 1] -= 1;
      }
    }
    out += c;
    i += 1;
    if (/[A-Za-z_$0-9]/.test(c)) {
      lastWord = /[A-Za-z_$0-9]/.test(source[i - 2] ?? '') ? lastWord + c : c;
      lastSignificant = c;
    } else if (!/\s/.test(c)) {
      lastSignificant = c;
      lastWord = '';
    }
  }
  return { text: out, inString: (index) => spans.some(([start, end]) => index > start && index < end - 1) };
};

export const THE_OPENER = 'scripts/lib/districtDataCli.mjs';
const FIRESTORE_VALUES = new Set(['FieldValue', 'FieldPath', 'Timestamp']);
// A load whose module is one literal: import ... from '...', import('...'), require('...'), fooRequire('...').
// (`import './x.js';`, which loads for its effect alone, included.)
const LITERAL_LOAD = /(?<![.\w$])(?:(import|require|[A-Za-z_$][\w$]*Require)\s*\(\s*|\bfrom\s+|\bimport\s+)(['"`])([^'"`\n$]+)\2/g;
// createRequire(<base>)('<module>') in one expression.
const CREATE_REQUIRE_CALL = /\bcreateRequire\s*\(/g;
const CREATE_REQUIRE_BINDING = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*createRequire\s*\(/g;
// A name given to require itself, or to a require another binding made: const r = require; const load = functionsRequire;
const REQUIRE_ALIAS = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\s*[;,\n]/g;

/** Every name in a text that loads a module when called: require, import, any fooRequire, and every name bound to one. */
export const loaderNames = (text) => {
  const names = new Map([...text.matchAll(CREATE_REQUIRE_BINDING)].map((match) => [match[1], argumentAt(text, match.index + match[0].length - 1)]));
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
const PATH_INTO_A_PACKAGE = /['"`][^'"`\n]*node_modules\/((?:@[^/'"`\n]+\/)?[^/'"`\n]+)/g;
/** The first of Google's client packages a string in the text names a path into (firebase-functions aside), or ''. */
const pathIntoTheSdkNamed = (text) => [...text.matchAll(PATH_INTO_A_PACKAGE)].map((match) => match[1]).find((name) => name !== 'firebase-functions' && isGoogleClientPackage(name)) ?? '';

/** Where a createRequire'd function resolves relative modules from: a functions/... literal in its base, else the file's own folder. */
const baseOf = (argument, fileDir, root) => {
  // The path written in the argument: its last string or template, with any ${...} left out.
  const written = [...argument.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)].map((match) => match[2].replace(/\$\{[^}]*\}/g, '')).pop();
  if (!written) return fileDir;
  const fromRoot = /\b(?:repoRoot|ROOT|repo|root)\b/.test(argument) || !/import\.meta\.url|__dirname|__filename/.test(argument);
  return path.dirname(path.resolve(fromRoot ? root : fileDir, written.replace(/^\/+/, '')));
};

/** Where the call holding the module string at `index` begins: the "(" (or "from") just before its quote. */
const callStartOf = (text, index) => {
  const before = text.slice(0, index);
  const at = Math.max(before.lastIndexOf('('), before.lastIndexOf('from'), before.lastIndexOf('import'));
  return at < 0 ? index : at;
};

/** The text between the parenthesis at `open` and the one that closes it. */
const argumentAt = (text, open) => {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '(') depth += 1;
    else if (text[i] === ')' && --depth === 0) return text.slice(open + 1, i);
  }
  return text.slice(open + 1);
};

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
  const scanned = scanSource(fs.readFileSync(path.join(root, file), 'utf8'));
  const { text } = scanned;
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
  // createRequire(<base>)('<module>') in one expression, its base however deep its parentheses go.
  for (const match of text.matchAll(CREATE_REQUIRE_CALL)) {
    const open = match.index + match[0].length - 1;
    const argument = argumentAt(text, open);
    const after = text.slice(open + argument.length + 2).match(/^\s*\(\s*(['"`])([^'"`\n$]+)\1/);
    if (after) loads.push({ module: after[2], from: baseOf(argument, fileDir, root), index: open + argument.length + 2 + after[0].length - after[2].length - 2 });
  }
  for (const match of text.matchAll(LITERAL_LOAD)) {
    if (match[1] === 'createRequire') continue;
    loads.push({ module: match[3], from: (match[1] && bases[match[1]]) || fileDir, index: match.index + match[0].length - match[3].length - 2 });
  }
  // A load written inside a string (a message, code generated as text) is not a load.
  return { text, loads: loads.filter((load) => !scanned.inString(callStartOf(text, load.index))), namesAPathIntoTheSdk: pathIntoTheSdkNamed(text) };
};

/** What a load reaching a package means here, or '' when nothing. `inScripts`: the loading file is under scripts/. */
const packageOpens = (module, inScripts, text, index) => {
  if (/^firebase-admin(?:\/app)?$/.test(module) || /node_modules\/firebase-admin/.test(module)) return module;
  // Google's client libraries open a project with no firebase-admin at all, wherever they are loaded from.
  const named = packageOfSpecifier(module);
  if (named !== 'firebase-admin' && named !== 'firebase-functions' && isGoogleClientPackage(named)) return module;
  if (!inScripts) return '';
  if (named === 'firebase-functions') return module;
  if (module === 'firebase-admin/firestore') {
    const member = text.slice(index).match(/^(['"`])firebase-admin\/firestore\1\s*\)\s*\.\s*([A-Za-z_$][\w$]*)/);
    if (member) return FIRESTORE_VALUES.has(member[2]) ? '' : `firebase-admin/firestore (its ${member[2]})`;
    const names = boundNames(text, index);
    return names && names.length && names.every((name) => FIRESTORE_VALUES.has(name)) ? '' : 'firebase-admin/firestore (for more than FieldValue, FieldPath and Timestamp)';
  }
  return module.startsWith('firebase-admin/') ? module : '';
};

/** Where Node would load `module` from, asked from the folder `from`: a file, or null when Node cannot resolve it. */
const nodeResolves = (module, from) => {
  try {
    return createRequire(path.join(from, '__walk__.js')).resolve(module);
  } catch {
    return null;
  }
};

/**
 * Walk from `file` (repository-relative). Returns { reachesTheSdk: [why...], computedLoaders: [file...],
 * unresolved: [what...], outside: [what...] }. Each module is resolved by Node's own resolver (a relative path, a
 * package's "main" and "exports", the nearest package.json's "imports"), so what is followed is what Node would load.
 * `computed` is the set of files that load by a computed name.
 *
 * A load by a path outside the checkout (an absolute path, or a relative one that climbs out of `root`) is not the
 * repository's code: it is listed in `outside` and neither resolved nor read, so the answer is the same whether or
 * not that path exists on the machine running the walk (#783: an absolute fallback into a global install exists in
 * one container and not on GitHub's runner). A load inside the checkout that does not resolve is still `unresolved`.
 *
 * `memo` (from newWalkMemo, optional) lets walks over one unchanged tree share what each file loads and where each
 * load resolves: every file is then read, scanned and resolved once, however many walks pass through it. The result
 * is the same with or without it.
 */
export const walkFrom = (root, file, computed = new Set(), memo = null) => {
  const loadsIn = (current) => {
    if (!memo) return loadsOf(root, current);
    const key = `${root}\0${current}`;
    if (!memo.loads.has(key)) memo.loads.set(key, loadsOf(root, current));
    return memo.loads.get(key);
  };
  const resolveFrom = (module, from) => {
    if (!memo) return nodeResolves(module, from);
    const key = `${from}\0${module}`;
    if (!memo.resolves.has(key)) memo.resolves.set(key, nodeResolves(module, from));
    return memo.resolves.get(key);
  };
  const seen = new Set();
  const reachesTheSdk = [];
  const computedLoaders = [];
  const unresolved = [];
  const outside = [];
  const visit = (current) => {
    if (seen.has(current)) return;
    seen.add(current);
    if (current === THE_OPENER) return;
    if (current === 'functions/index.js') { reachesTheSdk.push('functions/index.js (initialises the SDK when loaded)'); return; }
    if (current !== file && computed.has(current)) computedLoaders.push(current);
    if (!/\.(?:mjs|cjs|js)$/.test(current)) return;
    const { text, loads, namesAPathIntoTheSdk } = loadsIn(current);
    const inScripts = current.startsWith('scripts/');
    if (namesAPathIntoTheSdk) reachesTheSdk.push(`${current}: a path into node_modules/${namesAPathIntoTheSdk}`);
    for (const load of loads) {
      if (load.module.startsWith('node:')) continue;
      const opens = packageOpens(load.module, inScripts, text, load.index);
      if (opens) {
        reachesTheSdk.push(`${current}: ${opens}`);
        continue;
      }
      const local = /^(?:\.{1,2}\/|\/|#)/.test(load.module) || load.module === '.' || load.module === '..';
      if (/^(?:\.{1,2}\/|\/)/.test(load.module) || load.module === '.' || load.module === '..') {
        // Decided by the path as written, before anything is asked of the file system.
        const written = path.resolve(load.from, load.module);
        if (written !== root && !written.startsWith(`${root}${path.sep}`)) {
          outside.push(`${current}: ${load.module}`);
          continue;
        }
      }
      const target = resolveFrom(load.module, load.from);
      if (!target) {
        if (local) unresolved.push(`${current}: ${load.module}`);
        continue;
      }
      if (!path.isAbsolute(target)) continue; // a built-in
      const inside = target.startsWith(`${root}${path.sep}`) && !target.slice(root.length).split(path.sep).includes('node_modules');
      if (inside) visit(path.relative(root, target).split(path.sep).join('/'));
      else if (local && googleClientPackageInPath(target)) reachesTheSdk.push(`${current}: ${load.module} (a path into ${googleClientPackageInPath(target)})`);
    }
  };
  visit(file);
  return {
    reachesTheSdk: [...new Set(reachesTheSdk)], computedLoaders: [...new Set(computedLoaders)].sort(), unresolved: [...new Set(unresolved)].sort(), outside: [...new Set(outside)].sort(),
  };
};

/** A memo for walkFrom over one tree that does not change while it is used. */
export const newWalkMemo = () => ({ loads: new Map(), resolves: new Map() });

/** Every file under a folder of the repository, node_modules left out: { files, links } (links: symbolic links found). */
export const everyFileUnder = (root, directory) => {
  const files = [];
  const links = [];
  const walk = (relative) => {
    for (const entry of fs.readdirSync(path.join(root, relative), { withFileTypes: true })) {
      const inner = `${relative}/${entry.name}`;
      if (entry.isSymbolicLink()) links.push(inner);
      else if (entry.isDirectory()) { if (entry.name !== 'node_modules') walk(inner); }
      else files.push(inner);
    }
  };
  walk(directory);
  return { files: files.sort(), links: links.sort() };
};

/** Every .mjs, .cjs and .js file under a folder of the repository, node_modules left out. */
export const codeFilesUnder = (root, directory) => fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
  const relative = `${directory}/${entry.name}`;
  if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : codeFilesUnder(root, relative);
  return /\.(?:mjs|cjs|js)$/.test(entry.name) ? [relative] : [];
});
