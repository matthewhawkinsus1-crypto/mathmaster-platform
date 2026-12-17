// Sort every `allow` in firestore.rules by who it lets in. READ-ONLY: pure
// functions over text; nothing is written and nothing is contacted.
//
// Why: the rules-enforcement design (docs/plans/2026-12-10-district-rules-
// enforcement-design.md, "A way to make the browser's part much smaller")
// needs the permissions in two piles. A permission tied to an owner (the
// student's own id, a teacher named on the record, the caller's uid or email
// as the record's id) narrows a query to one person or class, so the district
// follows. A permission open to a whole role does not, so the browser's query
// must ask by district. Only the second pile changes browser code.
//
// How a condition is sorted:
//   1. Comments are removed and string contents masked, so braces and
//      semicolons inside them do not confuse the structure.
//   2. Every helper function the condition calls is expanded, with its
//      arguments substituted, down to request.auth (nested helpers too).
//   3. The expanded condition is turned into alternatives ("this && that",
//      or "this other && that"): every way the condition can be true.
//   4. An alternative is OWNER-TIED when one of its comparisons puts the
//      caller's identity (uid, email or student id, directly or through a
//      record looked up by it) against the record, its path or its parent.
//      It is ROLE-WIDE when it mentions request.auth but never ties it to
//      the record; ADMIN when that role is the platform administrator; OPEN
//      when it does not mention request.auth at all; NOBODY when it contains
//      a literal `false`.
//   5. A permission's kind is NOBODY, OWNER-TIED or ROLE-WIDE when all its
//      alternatives agree (ADMIN counts as role-wide), and MIXED otherwise.
//
// The sorting is a reading aid, not a proof: borderline cases are listed for
// a person to decide (`borderline`), and the test that guards this file only
// insists that every `allow` in the rules appears in the document's table.

import { tenancyScopeOf } from '../../tests/platform/tenancy/tenancyInventory.mjs';

export const OPERATIONS = Object.freeze(['get', 'list', 'create', 'update', 'delete']);
const EXPANDS = Object.freeze({ read: ['get', 'list'], write: ['create', 'update', 'delete'] });

export const KINDS = Object.freeze({
  NOBODY: 'NOBODY',
  OWNER_TIED: 'OWNER-TIED',
  ROLE_WIDE: 'ROLE-WIDE',
  MIXED: 'MIXED',
});

export const ALTERNATIVE_KINDS = Object.freeze({
  NOBODY: 'nobody',
  OWNER: 'owner',
  ROLE: 'role',
  ADMIN: 'admin',
  OPEN: 'open',
  ABSENT: 'absent-record',
});

const MAX_EXPANSION_DEPTH = 16;

/** The text with comments blanked and string contents masked; same length and line breaks. */
export const maskRules = (text) => {
  const clean = [...text];
  const masked = [...text];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    const next = text[i + 1];
    if (c === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') { clean[i] = ' '; masked[i] = ' '; i += 1; }
    } else if (c === '/' && next === '*') {
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) {
        if (text[i] !== '\n') { clean[i] = ' '; masked[i] = ' '; }
        i += 1;
      }
      for (let k = 0; k < 2 && i < text.length; k += 1, i += 1) { clean[i] = ' '; masked[i] = ' '; }
    } else if (c === "'" || c === '"') {
      i += 1;
      while (i < text.length && text[i] !== c) {
        if (text[i] === '\\') { masked[i] = 'x'; i += 1; }
        if (i < text.length && text[i] !== '\n') masked[i] = 'x';
        i += 1;
      }
      i += 1;
    } else {
      i += 1;
    }
  }
  return { clean: clean.join(''), masked: masked.join('') };
};

const lineAt = (text, index) => text.slice(0, index).split('\n').length;

const matchingClose = (masked, openIndex, open = '{', close = '}') => {
  let depth = 0;
  for (let i = openIndex; i < masked.length; i += 1) {
    if (masked[i] === open) depth += 1;
    else if (masked[i] === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  throw new Error(`Unbalanced ${open} at offset ${openIndex}.`);
};

const normaliseSpace = (text) => text.replace(/\s+/g, ' ').trim();

/** Split on a separator at bracket depth zero (masked text guards strings). */
const splitTopLevel = (clean, masked, separator) => {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < masked.length; i += 1) {
    const c = masked[i];
    if (c === '(' || c === '[' || c === '{') depth += 1;
    else if (c === ')' || c === ']' || c === '}') depth -= 1;
    else if (depth === 0 && masked.startsWith(separator, i)) {
      parts.push([clean.slice(start, i), masked.slice(start, i)]);
      i += separator.length - 1;
      start = i + 1;
    }
  }
  parts.push([clean.slice(start), masked.slice(start)]);
  return parts;
};

const pathVariables = (path) => [...path.matchAll(/\{(\w+)(?:=\*\*)?\}/g)].map((m) => m[1]);

/**
 * Every `allow` and every helper function in a rules file.
 * Returns { allows: [{ line, path, operations, condition, granted }], functions: [{ name, params, body, scope }] }.
 */
export const parseRules = (text) => {
  const { clean, masked } = maskRules(text);
  const allows = [];
  const functions = [];
  const stack = [];
  let i = 0;
  while (i < masked.length) {
    const rest = masked.slice(i);
    let m;
    if ((m = /^match\s+(\S+)\s*\{/.exec(rest)) && (i === 0 || /\W/.test(masked[i - 1]))) {
      stack.push({ path: clean.slice(i, i + m[0].length).replace(/^match\s+/, '').replace(/\s*\{$/, '').trim(), close: matchingClose(masked, i + m[0].length - 1) });
      i += m[0].length;
      continue;
    }
    if ((m = /^function\s+(\w+)\s*\(([^)]*)\)\s*\{/.exec(rest)) && (i === 0 || /\W/.test(masked[i - 1]))) {
      const open = i + m[0].length - 1;
      const close = matchingClose(masked, open);
      functions.push({
        name: m[1],
        params: m[2].split(',').map((p) => p.trim()).filter(Boolean),
        body: clean.slice(open + 1, close),
        bodyMasked: masked.slice(open + 1, close),
        scope: stack.map((frame) => frame.path).join(''),
        line: lineAt(text, i),
      });
      i = close + 1;
      continue;
    }
    if ((m = /^allow\s+([a-z,\s]+?)\s*(:|;)/.exec(rest)) && (i === 0 || /\W/.test(masked[i - 1]))) {
      const words = m[1].split(',').map((w) => w.trim()).filter(Boolean);
      const operations = [...new Set(words.flatMap((w) => EXPANDS[w] || [w]))];
      let condition = 'true';
      let end = i + m[0].length;
      if (m[2] === ':') {
        const after = i + m[0].length;
        let depth = 0;
        let j = after;
        for (; j < masked.length; j += 1) {
          const c = masked[j];
          if (c === '(' || c === '[' || c === '{') depth += 1;
          else if (c === ')' || c === ']' || c === '}') depth -= 1;
          else if (c === ';' && depth === 0) break;
        }
        condition = normaliseSpace(clean.slice(after, j)).replace(/^if\s+/, '');
        end = j + 1;
      }
      allows.push({
        line: lineAt(text, i),
        path: stack.map((frame) => frame.path).join(''),
        operations,
        condition,
        granted: condition !== 'false',
      });
      i = end;
      continue;
    }
    if (masked[i] === '}' && stack.length && stack[stack.length - 1].close === i) {
      stack.pop();
    }
    i += 1;
  }
  return { allows, functions };
};

/** The helper visible from a path: the one defined deepest among the enclosing scopes. */
const resolveFunction = (functions, name, path) => functions
  .filter((fn) => fn.name === name && path.startsWith(fn.scope))
  .sort((a, b) => b.scope.length - a.scope.length)[0] || null;

/** A helper's body as one expression: `let` bindings substituted into its `return`. */
const functionExpression = (fn) => {
  let expression = null;
  const lets = [];
  for (const [statementClean] of splitTopLevel(fn.body, fn.bodyMasked, ';')) {
    const statement = normaliseSpace(statementClean);
    if (!statement) continue;
    let m;
    if ((m = /^let\s+(\w+)\s*=\s*([\s\S]+)$/.exec(statement))) lets.push([m[1], m[2]]);
    else if ((m = /^return\s+([\s\S]+)$/.exec(statement))) expression = m[1];
  }
  if (expression === null) throw new Error(`Function ${fn.name} has no return.`);
  for (let k = lets.length - 1; k >= 0; k -= 1) {
    const [name, value] = lets[k];
    expression = substituteWord(expression, name, `(${value})`);
  }
  return expression;
};

const substituteWord = (expression, word, replacement) => {
  const { masked } = maskRules(expression);
  const pattern = new RegExp(`(?<![.\\w$])${word}(?![\\w])`, 'g');
  let out = '';
  let last = 0;
  for (const m of masked.matchAll(pattern)) {
    out += expression.slice(last, m.index) + replacement;
    last = m.index + m[0].length;
  }
  return out + expression.slice(last);
};

/** Expand every helper call in an expression, recursively. */
export const expandCondition = (condition, functions, path, depth = 0) => {
  if (depth > MAX_EXPANSION_DEPTH) throw new Error(`Helper expansion deeper than ${MAX_EXPANSION_DEPTH} at ${path}.`);
  const { masked } = maskRules(condition);
  const callPattern = /(?<![.\w$])(\w+)\s*\(/g;
  let out = '';
  let last = 0;
  let changed = false;
  for (const m of masked.matchAll(callPattern)) {
    if (m.index < last) continue;
    const fn = resolveFunction(functions, m[1], path);
    if (!fn) continue;
    const open = m.index + m[0].length - 1;
    const close = matchingClose(masked, open, '(', ')');
    const args = splitTopLevel(condition.slice(open + 1, close), masked.slice(open + 1, close), ',')
      .map(([argClean]) => argClean.trim())
      .filter((arg, index, all) => arg !== '' || all.length > 1);
    let body = functionExpression(fn);
    fn.params.forEach((param, index) => {
      body = substituteWord(body, param, `(${args[index] ?? 'undefined'})`);
    });
    out += condition.slice(last, m.index) + `(${body})`;
    last = close + 1;
    changed = true;
  }
  out += condition.slice(last);
  return changed ? expandCondition(out, functions, path, depth + 1) : out;
};

const stripOuterParens = (text) => {
  let t = text.trim();
  while (t.startsWith('(') && t.endsWith(')')) {
    const { masked } = maskRules(t);
    if (matchingClose(masked, 0, '(', ')') !== t.length - 1) break;
    t = t.slice(1, -1).trim();
  }
  return t;
};

// What decides who gets in is which identity checks an alternative contains,
// not its data checks, so each alternative is reduced to four flags. Joining
// two alternatives with && ORs their flags; || collects both. There are only
// sixteen flag sets, so nothing grows however many data checks a rule has.
const FLAG = Object.freeze({ FALSE: 1, OWNER: 2, ADMIN: 4, AUTH: 8, ABSENT: 16 });

const atomFlags = (atom, variables) => {
  const a = stripOuterParens(atom);
  let flags = 0;
  if (a === 'false') flags |= FLAG.FALSE;
  if (atomTiesOwner(a, variables)) flags |= FLAG.OWNER;
  if (ADMIN_CLAIM.test(a)) flags |= FLAG.ADMIN;
  if (ROLE_CLAIMS.test(a)) flags |= FLAG.AUTH;
  if (absentSelf(a, variables)) flags |= FLAG.ABSENT;
  return flags;
};

// `resource == null`, or `!exists(...)` of this very record: the branch lets
// someone read or create only a record that does not exist yet.
const absentSelf = (atom, variables) => {
  if (/^resource\s*==\s*null$/.test(atom)) return true;
  const m = /^!\s*exists\((.*)\)$/.exec(atom);
  if (!m) return false;
  const last = variables[variables.length - 1];
  return Boolean(last) && new RegExp(`\\$\\(\\s*${last}\\s*\\)\\s*$`).test(m[1].trim());
};

/** Split `c ? a : b` at depth zero; null when the expression is not a ternary. */
const splitTernary = (t, masked) => {
  let depth = 0;
  let question = -1;
  let nested = 0;
  for (let i = 0; i < masked.length; i += 1) {
    const c = masked[i];
    if (c === '(' || c === '[' || c === '{') depth += 1;
    else if (c === ')' || c === ']' || c === '}') depth -= 1;
    else if (depth === 0 && c === '?') {
      if (question < 0) question = i; else nested += 1;
    } else if (depth === 0 && c === ':' && question >= 0) {
      if (nested > 0) nested -= 1;
      else return [t.slice(0, question), t.slice(question + 1, i), t.slice(i + 1)];
    }
  }
  return null;
};

/** The distinct flag sets of every way an expression can be true. */
export const alternativeFlags = (expression, variables = []) => {
  const t = stripOuterParens(expression);
  const { masked } = maskRules(t);
  const ors = splitTopLevel(t, masked, '||');
  if (ors.length > 1) {
    const out = new Set();
    for (const [part] of ors) for (const f of alternativeFlags(part, variables)) out.add(f);
    return out;
  }
  const ternary = splitTernary(t, masked);
  if (ternary) {
    // (c && a) || (!c && b): the test's own checks count on both sides.
    const [test, yes, no] = ternary;
    const testFlags = alternativeFlags(test, variables);
    const negatedTest = alternativeFlags(`!(${test})`, variables);
    const out = new Set();
    for (const c of testFlags) for (const a of alternativeFlags(yes, variables)) out.add(c | a);
    for (const c of negatedTest) for (const b of alternativeFlags(no, variables)) out.add(c | b);
    return out;
  }
  const ands = splitTopLevel(t, masked, '&&');
  if (ands.length > 1) {
    let out = new Set([0]);
    for (const [part] of ands) {
      const options = alternativeFlags(part, variables);
      const next = new Set();
      for (const prefix of out) for (const option of options) next.add(prefix | option);
      out = next;
    }
    return out;
  }
  // A negation, a ternary or a comparison is one atom.
  return new Set([atomFlags(t, variables)]);
};

const kindOfFlags = (flags) => {
  if (flags & FLAG.FALSE) return ALTERNATIVE_KINDS.NOBODY;
  if (flags & FLAG.OWNER) return ALTERNATIVE_KINDS.OWNER;
  if (flags & FLAG.ADMIN) return ALTERNATIVE_KINDS.ADMIN;
  if (flags & FLAG.ABSENT) return ALTERNATIVE_KINDS.ABSENT;
  if (flags & FLAG.AUTH) return ALTERNATIVE_KINDS.ROLE;
  return ALTERNATIVE_KINDS.OPEN;
};

const IDENTITY = /request\.auth\.(?:uid\b|token\.(?:email|studentId)\b|token\.get\(\s*['"](?:email|studentId)['"])/;
const ROLE_CLAIMS = /request\.auth/;
// An administrator's label: today's (rootAdmin, admin), a district's (districtAdmin) or the platform's (platformAdmin;
// the district-admin plan's slice R). A branch that asks for one is the administrator's, not a whole role's.
const ADMIN_CLAIM = /token\.get\(\s*['"](?:rootAdmin|admin|districtAdmin|platformAdmin)['"]/;
const COMPARISON = /==|\bin\b|\.hasAny\(|\.hasAll\(/;

/** Does an atom tie the caller's identity to the record, its path or a record looked up? */
export const atomTiesOwner = (atom, variables) => {
  if (!IDENTITY.test(atom) || !COMPARISON.test(atom)) return false;
  const { masked } = maskRules(atom);
  const sides = splitTopLevel(atom, masked, '==');
  const recordSide = (side) => /\bresource\.|request\.resource\.|\bget\(|\bexists\(|getAfter\(/.test(side)
    || variables.some((v) => new RegExp(`(?<![.\\w$'"])${v}(?![\\w])`).test(side));
  if (sides.length === 2) {
    const [[left], [right]] = sides;
    const leftId = IDENTITY.test(left);
    const rightId = IDENTITY.test(right);
    return (leftId && recordSide(right)) || (rightId && recordSide(left));
  }
  // `x in ...`, `.hasAny([request.auth.token.email])`: identity and record in one atom.
  return recordSide(atom.replace(IDENTITY, ''));
};

/**
 * The district checks (docs/plans/2026-12-10-district-rules-enforcement-design.md):
 * a conjunct that narrows who gets in to one district, never a way in. They
 * are left unexpanded, as atoms that say nothing about who: expanded, their
 * own branches ("the switch is off", "a record not written yet passes") would
 * be read as further ways in and change a permission's kind.
 */
export const DISTRICT_CHECK_HELPERS = Object.freeze([
  'callerDistrict', 'districtEnforced', 'isCallerDistrict', 'districtUnchanged', 'districtKeyIsCallers',
  'recordInCallerDistrict', 'rosterInCallerDistrict', 'classInCallerDistrict', 'roomInCallerDistrict',
]);

/** Sort one parsed `allow`. */
export const classifyAllow = (allow, functions) => {
  const variables = pathVariables(allow.path);
  if (!allow.granted) return { kind: KINDS.NOBODY, parts: [ALTERNATIVE_KINDS.NOBODY], borderline: [] };
  const sortable = functions.filter(({ name }) => !DISTRICT_CHECK_HELPERS.includes(name));
  const expanded = expandCondition(allow.condition, sortable, allow.path);
  const parts = [...alternativeFlags(expanded, variables)].map(kindOfFlags);
  const live = parts.filter((p) => p !== ALTERNATIVE_KINDS.NOBODY);
  const kinds = new Set(live);
  let kind;
  if (live.length === 0) kind = KINDS.NOBODY;
  else {
    const tied = (p) => p === ALTERNATIVE_KINDS.OWNER || p === ALTERNATIVE_KINDS.ABSENT;
    if ([...kinds].every(tied)) kind = KINDS.OWNER_TIED;
    else if ([...kinds].every((p) => !tied(p))) kind = KINDS.ROLE_WIDE;
    else kind = KINDS.MIXED;
  }
  const borderline = [];
  if (kinds.has(ALTERNATIVE_KINDS.OPEN)) borderline.push('a branch needs no sign-in at all');
  if (kinds.has(ALTERNATIVE_KINDS.ABSENT)) borderline.push('a branch lets a role reach only a record that does not exist yet (counted with owner-tied)');
  if (kind === KINDS.ROLE_WIDE && [...kinds].every((p) => p === ALTERNATIVE_KINDS.ADMIN)) borderline.push('role-wide only through the platform administrator');
  return { kind, parts: [...new Set(parts)].sort(), borderline };
};

/** The collection a query names: the last fixed segment of the path. */
export const collectionOf = (path) => {
  const segments = path.split('/').filter(Boolean).filter((s) => !s.startsWith('{') && !s.startsWith('databases'));
  return segments[segments.length - 1] || '';
};

/** The inventory's key for a rule path: its fixed segments, `/`-joined (grades/supportEvidence). */
export const inventoryKey = (path) => path.split('/').filter(Boolean).filter((s) => !s.startsWith('{')).join('/');

/** Rows for the table: one per `allow`, in file order. */
export const sortPermissions = (rulesText) => {
  const { allows, functions } = parseRules(rulesText);
  return allows.map((allow) => {
    const path = allow.path.replace(/^\/databases\/\{database\}\/documents/, '');
    return { ...allow, path, scope: tenancyScopeOf(inventoryKey(path)) || 'not in inventory', ...classifyAllow(allow, functions) };
  });
};

/** The permissions that let a whole role (not the administrator alone) read or list. */
export const roleWideReads = (rows) => rows.filter((row) => row.parts.includes(ALTERNATIVE_KINDS.ROLE)
  && row.operations.some((op) => op === 'get' || op === 'list'));

/** Administrator-only reads and lists: the lead decides how the administrator enters a district (Q4). */
export const adminOnlyReads = (rows) => rows.filter((row) => row.kind === KINDS.ROLE_WIDE
  && row.parts.every((p) => p === ALTERNATIVE_KINDS.ADMIN)
  && row.operations.some((op) => op === 'get' || op === 'list'));

/** The key the guarding test compares: path and operations, one per `allow`. */
export const permissionKey = (row) => `${row.path} ${row.operations.join(',')}`;

/**
 * Browser query sites for a rule path: `collection(...)` or `collectionGroup(...)`
 * calls whose segments name the path's collection (first argument after the
 * database for a top-level collection, last argument for a subcollection),
 * directly ('name') or through a `const X = 'name'` in src/. Comment lines and
 * calls that only create a record (`addDoc(collection(...))`,
 * `doc(collection(...))`) are not queries and are left out. `files` is
 * { path: text } for src/; `constantSources` adds files whose constants
 * src/ may import (functions/shared).
 */
export const browserQuerySites = (rulePath, files, constantSources = files) => {
  const segments = rulePath.split('/').filter(Boolean).filter((seg) => !seg.startsWith('{'));
  const collection = segments[segments.length - 1];
  const topLevel = segments.length === 1;
  const constantNames = new Set();
  const constantPattern = new RegExp(`(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*['"\`]${collection}['"\`]`, 'g');
  for (const text of Object.values(constantSources)) for (const m of text.matchAll(constantPattern)) constantNames.add(m[1]);
  const name = `(?:['"\`]${collection}['"\`]${[...constantNames].map((n) => `|${n.replace(/\$/g, '\\$')}\\b`).join('')})`;
  const call = topLevel
    ? new RegExp(`\\b(collection|collectionGroup)\\s*\\(\\s*[\\w.]+\\s*,\\s*${name}\\s*\\)`)
    : new RegExp(`\\b(collection|collectionGroup)\\s*\\([^()]*,\\s*${name}\\s*\\)`);
  const sites = [];
  for (const [file, text] of Object.entries(files)) {
    text.split('\n').forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;
      if (/\b(?:addDoc|doc)\s*\(\s*(?:collection|collectionGroup)\s*\(/.test(line)) return;
      const m = call.exec(line);
      if (m) sites.push({ file, line: index + 1, call: m[1] });
    });
  }
  return sites;
};

const cell = (text) => String(text).replace(/\|/g, '\\|');

export const renderTable = (rows) => {
  const lines = [
    '| # | Line | Path | Operations | Kind | Branches | Whose (inventory) |',
    '| ---: | ---: | --- | --- | --- | --- | --- |',
  ];
  rows.forEach((row, index) => {
    lines.push(`| ${index + 1} | ${row.line} | \`${cell(row.path)}\` | ${row.operations.join(', ')} | ${row.kind} | ${row.parts.join(', ')} | ${row.scope} |`);
  });
  return lines.join('\n');
};

export const totals = (rows) => {
  const byKind = Object.fromEntries(Object.values(KINDS).map((k) => [k, 0]));
  for (const row of rows) byKind[row.kind] += 1;
  return byKind;
};

/** Every comparison that ties the caller to the record, for a person to check the sort by hand. */
export const ownerTies = (allow, functions) => {
  if (!allow.granted) return [];
  const variables = pathVariables(allow.path);
  const expanded = expandCondition(allow.condition, functions, allow.path);
  const atoms = [];
  const walk = (expression) => {
    const t = stripOuterParens(expression);
    const { masked } = maskRules(t);
    const ors = splitTopLevel(t, masked, '||');
    if (ors.length > 1) { ors.forEach(([part]) => walk(part)); return; }
    const ternary = splitTernary(t, masked);
    if (ternary) { ternary.forEach(walk); return; }
    const ands = splitTopLevel(t, masked, '&&');
    if (ands.length > 1) { ands.forEach(([part]) => walk(part)); return; }
    if (atomTiesOwner(t, variables)) atoms.push(normaliseSpace(t));
  };
  walk(expanded);
  return [...new Set(atoms)];
};
