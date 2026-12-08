// Which Firestore collections the Cloud Functions name, read from their
// source: every `.collection('name')`, `.collectionGroup('name')` and
// `.collection(CONSTANT)` / `.collection(module.CONSTANT)` where CONSTANT is a
// string constant declared somewhere in functions/ (`const X = 'name'`).
//
// Used by tenancyInventory.test.mjs (every one must be in the inventory) and
// districtScope.test.mjs (direct access to a district's collection is a
// ratchet). Comments are not read.

import { readFileSync, readdirSync } from 'node:fs';
import { withoutComments } from './districtNameScan.mjs';

const ROOT = new URL('../../../', import.meta.url);
const SKIPPED = new Set(['node_modules', 'vendor', 'seeds']);

const walk = (relative, found = []) => {
  readdirSync(new URL(`${relative}/`, ROOT), { withFileTypes: true }).forEach((entry) => {
    const path = `${relative}/${entry.name}`;
    if (entry.isDirectory()) {
      if (!SKIPPED.has(entry.name)) walk(path, found);
    } else if (/\.(?:js|mjs|cjs)$/.test(entry.name)) found.push(path);
  });
  return found;
};

let cache = null;
/** [{ path, code }] for every source file of both functions codebases. */
export const serverSources = () => {
  if (!cache) cache = ['functions', 'functions-path-admin'].flatMap((root) => walk(root)).map((path) => ({ path, code: withoutComments(readFileSync(new URL(path, ROOT), 'utf8')) }));
  return cache;
};

const STRING_CONSTANT = /\b(?:const|let|var)\s+([A-Z][A-Z0-9_]*)\s*=\s*(['"`])([A-Za-z_]\w*)\2\s*;/g;
const COLLECTION_CALL = /\.collection(?:Group)?\(\s*(?:(['"`])([A-Za-z_]\w*)\1|(?:[A-Za-z_$][\w$]*\.)*([A-Z][A-Z0-9_]*))\s*[),]/g;

const OBJECT_KEY = /\b([A-Z][A-Z0-9_]*)\s*:\s*(?:(['"`])([A-Za-z_]\w*)\2|([A-Z][A-Z0-9_]*))\s*,/g;

const declaredIn = (code, known = new Map()) => {
  const constants = new Map();
  for (const [, name, , value] of code.matchAll(STRING_CONSTANT)) if (!constants.has(name)) constants.set(name, value);
  for (const [, name, , value, alias] of code.matchAll(OBJECT_KEY)) {
    const resolved = value || constants.get(alias) || known.get(alias);
    if (resolved && !constants.has(name)) constants.set(name, resolved);
  }
  return constants;
};

/**
 * NAME -> value for every upper-case string constant in the given sources:
 * `const NAME = 'value'`, and a key of an object of them (`NAME: 'value',` or
 * `NAME: OTHER_CONSTANT,`). Where two files declare one name, the first
 * read wins here; a file's own declaration always wins inside that file
 * (constantsFor).
 */
export const stringConstants = (sources = serverSources()) => {
  const constants = new Map();
  sources.forEach(({ code }) => declaredIn(code).forEach((value, name) => { if (!constants.has(name)) constants.set(name, value); }));
  sources.forEach(({ code }) => declaredIn(code, constants).forEach((value, name) => { if (!constants.has(name)) constants.set(name, value); }));
  return constants;
};

/** The constants as one file sees them: its own declarations over every other file's. */
export const constantsFor = (code, constants) => new Map([...constants, ...declaredIn(code, constants)]);

/**
 * Every collection call in one piece of code: [{ name, literal }]. `name` is
 * null for a constant this cannot resolve (the caller decides what that
 * means); `spelling` is what the code says.
 */
export const collectionCalls = (code, constants = stringConstants()) => [...String(code).matchAll(COLLECTION_CALL)].map(([, , literal, constant]) => ({
  name: literal || constants.get(constant) || null,
  literal: Boolean(literal),
  spelling: literal || constant,
}));

/** Map(collection name -> [paths that name it]) across the server's code. */
export const serverCollectionNames = (sources = serverSources()) => {
  const constants = stringConstants(sources);
  const names = new Map();
  const unresolved = new Map();
  sources.forEach(({ path, code }) => {
    collectionCalls(code, constantsFor(code, constants)).forEach(({ name, spelling }) => {
      const target = name ? names : unresolved;
      const key = name || spelling;
      if (!target.has(key)) target.set(key, []);
      if (!target.get(key).includes(path)) target.get(key).push(path);
    });
  });
  return { names, unresolved };
};

/**
 * Where the server reaches a district's collection directly, not through
 * functions/shared/districtScope.mjs: Map(path -> [collection names, one per
 * call]). `isDistrict(name)` says which collections are a district's.
 */
export const directDistrictAccess = (isDistrict, sources = serverSources()) => {
  const constants = stringConstants(sources);
  const found = new Map();
  sources.forEach(({ path, code }) => {
    const names = collectionCalls(code, constantsFor(code, constants)).map(({ name }) => name).filter((name) => name && isDistrict(name));
    if (names.length) found.set(path, names);
  });
  return found;
};
