// THE SHARED SETTINGS DOCUMENTS, REACHED DIRECTLY, MEASURED
// (docs/plans/2026-12-10-district-settings-per-district-design.md, "The
// smallest first step"; decided by the lead, 2026-12-10).
//
// `settings/*` and `disciplineStatus/*` are single documents for the whole
// deployment. Each district gets its own copy under its record
// (`districts/{id}/settings/{name}`, `districts/{id}/status/{name}`), reached
// through one accessor. Until every reference goes through it, new code must
// not add references that name the shared documents directly. This module
// finds them; tests/platform/settingsReachGuard.test.mjs pins how many.
//
// A REFERENCE is any of the shapes the code uses to reach a document of the
// two collections, with comments left out (executableSource):
//
//   x.collection('settings')                 the server (Admin SDK)
//   doc(db, 'settings', name)                the browser
//   collection(db, 'settings')               the browser, a collection reference
//   either of the above with the collection's name held in a constant of the
//   same file: `const COLLECTION = 'settings'`, or the first element of a
//   constant array, `const SWITCH_PATH = ['disciplineStatus', 'teamsNotices']`
//   then `collection(SWITCH_PATH[0])`. The last is how
//   functions/lib/teamsNoticeOutbox.js reaches disciplineStatus/teamsNotices,
//   which a search for the literal name misses.

import { readFileSync, readdirSync } from 'node:fs';
import { executableSource } from './sourceContract.mjs';

const ROOT = new URL('../../../', import.meta.url);

/** The roots read: the program that runs for a district, in the browser and on the server. */
export const SETTINGS_REACH_SCANNED_ROOTS = Object.freeze(['src', 'functions']);

/** The two collections whose documents are one for the whole deployment today. */
export const SHARED_SETTINGS_COLLECTIONS = Object.freeze(['settings', 'disciplineStatus']);

const PROGRAM_FILE = /\.(?:js|mjs|cjs|jsx)$/;
const NAMES = SHARED_SETTINGS_COLLECTIONS.join('|');
const Q = '[\'"`]';
const ID = '[A-Za-z_$][\\w$]*';

const walk = (dir) => readdirSync(new URL(`${dir}/`, ROOT), { withFileTypes: true }).flatMap((entry) => {
  if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
  const path = `${dir}/${entry.name}`;
  if (entry.isDirectory()) return walk(path);
  return PROGRAM_FILE.test(entry.name) ? [path] : [];
});

/** The constants of a piece of code that hold one of the two names: `NAME` for a text, `NAME[0]` for an array that starts with one. */
const constantsNaming = (code) => {
  const names = [];
  for (const match of code.matchAll(new RegExp(`\\b(?:const|let|var)\\s+(${ID})\\s*=\\s*${Q}(?:${NAMES})${Q}`, 'g'))) names.push(match[1].replace(/\$/g, '\\$'));
  for (const match of code.matchAll(new RegExp(`\\b(?:const|let|var)\\s+(${ID})\\s*=\\s*(?:Object\\.freeze\\(\\s*)?\\[\\s*${Q}(?:${NAMES})${Q}`, 'g'))) names.push(`${match[1].replace(/\$/g, '\\$')}\\s*\\[\\s*0\\s*\\]`);
  return names;
};

/** How many references to a document of `settings` or `disciplineStatus` a piece of code makes. */
export const countSharedSettingsReach = (source) => {
  const code = executableSource(source);
  const named = [`${Q}(?:${NAMES})${Q}`, ...constantsNaming(code)].join('|');
  const server = new RegExp(`\\.collection\\(\\s*(?:${named})\\s*\\)`, 'g');
  const browser = new RegExp(`(?<![\\w$.])(?:doc|collection)\\(\\s*${ID}\\s*,\\s*(?:${named})\\s*[,)]`, 'g');
  return [...code.matchAll(server)].length + [...code.matchAll(browser)].length;
};

/** Every program file under the roots, sorted: the files the scan reads. */
export const settingsReachFiles = ({ roots = SETTINGS_REACH_SCANNED_ROOTS } = {}) => roots.flatMap((root) => walk(root)).sort();

/** { [path]: count } for every program file under the roots that reaches a shared settings document. */
export const sharedSettingsReach = ({ roots = SETTINGS_REACH_SCANNED_ROOTS } = {}) => {
  const counts = {};
  settingsReachFiles({ roots }).forEach((path) => {
    const count = countSharedSettingsReach(readFileSync(new URL(path, ROOT), 'utf8'));
    if (count) counts[path] = count;
  });
  return counts;
};
