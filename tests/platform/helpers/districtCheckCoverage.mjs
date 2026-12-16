// Does every way into a district's record pass a district check?
// (docs/plans/2026-12-10-district-rules-enforcement-design.md, design point 7.)
//
// Built on the privacy lane's reading of the rules (scripts/lib/rulesPermissions.mjs:
// parseRules, expandCondition), not a second parser of the rules file. Every
// helper a condition calls is expanded, EXCEPT the district checks, which are
// left as calls; then the expanded condition is walked:
//
//   a || b        guarded when both are (either way in must be checked);
//   c ? a : b     guarded when both branches are;
//   a && b        guarded when either is (both must hold);
//   a call to a district check, or `false`, is guarded; anything else is not.
//
// So a permission is guarded only when no alternative reaches the record
// without the check. Pure.
//
// One check guards every method but a list: ownerTiedInCallerDistrict(), the
// owner branch's (the lead, 2026-12-13; docs/plans/2026-12-13-owner-tied-lists.md).
// A statement that grants a list is walked twice, with and without it as a
// guard: where only it guards, the statement is "checked, list by owner".

import { expandCondition, maskRules, parseRules } from '../../../scripts/lib/rulesPermissions.mjs';

/** The helpers that carry the district check: a call to any of them guards its alternative. */
export const DISTRICT_CHECKS = Object.freeze(['recordInCallerDistrict', 'rosterInCallerDistrict', 'classInCallerDistrict', 'roomInCallerDistrict', 'districtUnchanged', 'ownerTiedInCallerDistrict']);
/** The checks that pass a list without asking the district: the owner tie stands in for it. */
export const OWNER_TIED_CHECKS = Object.freeze(['ownerTiedInCallerDistrict']);
/** The helpers the checks are built from: never expanded, never a guard on their own. */
const CHECK_PARTS = Object.freeze(['callerDistrict', 'districtEnforced', 'isCallerDistrict', ...DISTRICT_CHECKS]);

const split = (text, separator) => {
  const { masked } = maskRules(text);
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < masked.length; i += 1) {
    const c = masked[i];
    if (c === '(' || c === '[' || c === '{') depth += 1;
    else if (c === ')' || c === ']' || c === '}') depth -= 1;
    else if (depth === 0 && masked.startsWith(separator, i)) {
      parts.push(text.slice(start, i));
      i += separator.length - 1;
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
};

const stripParens = (text) => {
  let t = text.trim();
  for (;;) {
    if (!(t.startsWith('(') && t.endsWith(')'))) return t;
    const { masked } = maskRules(t);
    let depth = 0;
    let closesAtEnd = true;
    for (let i = 0; i < masked.length; i += 1) {
      if (masked[i] === '(') depth += 1;
      else if (masked[i] === ')') { depth -= 1; if (depth === 0 && i < masked.length - 1) { closesAtEnd = false; break; } }
    }
    if (!closesAtEnd) return t;
    t = t.slice(1, -1).trim();
  }
};

const ternary = (text) => {
  const { masked } = maskRules(text);
  let depth = 0;
  let question = -1;
  let nested = 0;
  for (let i = 0; i < masked.length; i += 1) {
    const c = masked[i];
    if (c === '(' || c === '[' || c === '{') depth += 1;
    else if (c === ')' || c === ']' || c === '}') depth -= 1;
    else if (depth === 0 && c === '?') { if (question < 0) question = i; else nested += 1; }
    else if (depth === 0 && c === ':' && question >= 0) {
      if (nested > 0) nested -= 1;
      else return [text.slice(0, question), text.slice(question + 1, i), text.slice(i + 1)];
    }
  }
  return null;
};

const callOf = (names) => new RegExp(`^(?:${names.join('|')})\\s*\\(`);
const CHECK_CALL = callOf(DISTRICT_CHECKS);
const LIST_CHECK_CALL = callOf(DISTRICT_CHECKS.filter((name) => !OWNER_TIED_CHECKS.includes(name)));

/**
 * Is every way an expression can be true guarded by a district check?
 * `{ list: true }`: for a list, where the owner tie is no check.
 */
export const guarded = (expression, { list = false } = {}) => {
  const walk = (text) => {
    const t = stripParens(text);
    const ors = split(t, '||');
    if (ors.length > 1) return ors.every(walk);
    const branches = ternary(t);
    if (branches) return walk(branches[1]) && walk(branches[2]);
    const ands = split(t, '&&');
    if (ands.length > 1) return ands.some(walk);
    return t === 'false' || (list ? LIST_CHECK_CALL : CHECK_CALL).test(t);
  };
  return walk(expression);
};

/**
 * Every granting allow statement whose path is in `paths` (inventory keys,
 * `grades/scratchpads`), with whether it is guarded: every way in, a list
 * included, passes a check. `listByOwner`: every way in passes a check, but a
 * list only by its owner tie.
 * Returns [{ line, path, key, operations, guarded, listByOwner }].
 */
export const districtCheckCoverage = (rulesText, paths) => {
  const { allows, functions } = parseRules(rulesText);
  const expandable = functions.filter(({ name }) => !CHECK_PARTS.includes(name));
  const keyOf = (path) => path.replace(/^\/databases\/\{database\}\/documents/, '').split('/').filter(Boolean).filter((s) => !s.startsWith('{')).join('/');
  return allows
    .filter(({ granted, path }) => granted && paths.includes(keyOf(path)))
    .map((allow) => {
      const condition = expandCondition(allow.condition, expandable, allow.path);
      const everyWayIn = guarded(condition);
      const lists = allow.operations.includes('list');
      const listChecked = !lists || guarded(condition, { list: true });
      return {
        line: allow.line,
        path: allow.path.replace(/^\/databases\/\{database\}\/documents/, ''),
        key: keyOf(allow.path),
        operations: allow.operations,
        guarded: everyWayIn && listChecked,
        listByOwner: everyWayIn && !listChecked,
      };
    });
};

/** The documents an expression reads (get, exists, getAfter), as normalised path expressions. */
export const documentsRead = (expression) => {
  const { masked } = maskRules(expression);
  const found = new Map();
  // The rules' own document reads, not a map's .get(key, default).
  for (const match of masked.matchAll(/(?<![.\w$])(?:get|exists|getAfter)\s*\(/g)) {
    const open = match.index + match[0].length - 1;
    let depth = 0;
    let close = open;
    for (let i = open; i < masked.length; i += 1) {
      if (masked[i] === '(') depth += 1;
      else if (masked[i] === ')') { depth -= 1; if (depth === 0) { close = i; break; } }
    }
    let path = expression.slice(open + 1, close).replace(/\s+/g, '');
    for (let previous = ''; previous !== path;) {
      previous = path;
      path = path.replace(/\(\(([^()]*)\)\)/g, '($1)').replace(/^\((.*)\)$/, '$1');
    }
    // Parentheses that helper expansion adds do not make another document.
    const key = path.replace(/[()]/g, '');
    if (!found.has(key)) found.set(key, path);
  }
  return [...found.values()];
};

/**
 * For every granting allow statement: the documents its condition can read,
 * all helpers expanded (an upper bound: two expressions may name one
 * document). Returns [{ line, key, operations, reads: [path] }].
 */
export const statementReads = (rulesText) => {
  const { allows, functions } = parseRules(rulesText);
  const keyOf = (path) => path.replace(/^\/databases\/\{database\}\/documents/, '').split('/').filter(Boolean).filter((s) => !s.startsWith('{')).join('/');
  return allows.filter(({ granted }) => granted).map((allow) => ({
    line: allow.line,
    key: keyOf(allow.path),
    operations: allow.operations,
    reads: documentsRead(expandCondition(allow.condition, functions, allow.path)),
  }));
};

/**
 * How the rules-enforcement draft accounts for every `allow` in a rules file,
 * as sorted lines `<path> <operations>: <how>`, where how is
 *   checked     a district's collection, every way in passing the check;
 *   checkedListByOwner  the same, but a list passes by its owner tie alone;
 *   UNCHECKED   a district's collection with a way in that skips it;
 *   reviewed    not a district's collection (the reviewed list);
 *   nobody      `if false`.
 * tests/platform/districtRulesDraftManifest.test.mjs holds it equal to the
 * checked-in manifest, so an `allow` a merge brings in is named.
 */
export const draftManifest = (rulesText, districtPaths) => {
  const { allows } = parseRules(rulesText);
  const checked = new Map(districtCheckCoverage(rulesText, districtPaths)
    .map((row) => [`${row.line}`, (row.guarded && 'checked') || (row.listByOwner && 'checkedListByOwner') || 'UNCHECKED']));
  const keyOf = (path) => path.replace(/^\/databases\/\{database\}\/documents/, '');
  const inventoryKeyOf = (path) => keyOf(path).split('/').filter(Boolean).filter((s) => !s.startsWith('{')).join('/');
  return allows.filter(({ path }) => keyOf(path) !== '/{document=**}').map((allow) => {
    let how = 'reviewed';
    if (!allow.granted) how = 'nobody';
    else if (districtPaths.includes(inventoryKeyOf(allow.path))) how = checked.get(`${allow.line}`);
    return `${keyOf(allow.path)} ${allow.operations.join(',')}: ${how}`;
  }).sort();
};
