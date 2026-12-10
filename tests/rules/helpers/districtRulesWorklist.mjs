// THE WORK LIST FOR THE RULES CHANGE, MEASURED (docs/plans/2026-12-10-rules-change-worklist.md).
//
// Reads firestore.rules as text (never writes it): every `allow` statement
// with its line, its collection path and its operations; every helper
// function and which helpers a condition reaches. And builds, in memory only,
// the variants of the rules the work list is measured with:
//
//   withHelperConjunct   one helper's result gains a district conjunct;
//   withAllowConjunct    chosen allow statements gain one.
//
// The conjunct used for measuring is a STAND-IN: "the caller's district is
// district-a". In the isolation matrix every record under test is district
// A's, so the stand-in decides exactly as "the caller's district is the
// record's district" would there. It is not the conjunct to ship: each step
// of the work list names the real one (which record carries the district
// that helper or rule sees).
//
// Pure. scripts/rules-change-worklist.mjs runs the variants in the emulator.

/** The stand-in conjunct, valid inside the isolation matrix only. */
export const STAND_IN = "request.auth.token.get('district', '') == 'district-a'";

/** Comments blanked out, every character's line kept. */
export const blankComments = (text) => String(text ?? '')
  .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
  .replace(/\/\/[^\n]*/g, (comment) => ' '.repeat(comment.length));

const lineAt = (text, index) => text.slice(0, index).split('\n').length;

const OPS = { read: ['get', 'list'], write: ['create', 'update', 'delete'], get: ['get'], list: ['list'], create: ['create'], update: ['update'], delete: ['delete'] };

/** Every helper function: name -> { params, body, start, end } (offsets of the body inside the braces). */
export const ruleFunctions = (rulesText) => {
  const text = blankComments(rulesText);
  const found = {};
  for (const match of text.matchAll(/function\s+(\w+)\s*\(([^)]*)\)\s*\{/g)) {
    let depth = 1;
    let at = match.index + match[0].length;
    const start = at;
    while (depth > 0 && at < text.length) {
      if (text[at] === '{') depth += 1;
      else if (text[at] === '}') depth -= 1;
      at += 1;
    }
    found[match[1]] = { params: match[2].split(',').map((name) => name.trim()).filter(Boolean), body: text.slice(start, at - 1), start, end: at - 1 };
  }
  return found;
};

/** The helpers a condition calls, directly, and everything they call in turn. */
export const helpersReached = (condition, functions) => {
  const direct = [...new Set([...String(condition).matchAll(/\b(\w+)\s*\(/g)].map(([, name]) => name).filter((name) => Object.hasOwn(functions, name)))];
  const all = new Set(direct);
  const queue = [...direct];
  while (queue.length) {
    const next = queue.shift();
    for (const name of helpersReached.direct(functions[next].body, functions)) {
      if (!all.has(name)) { all.add(name); queue.push(name); }
    }
  }
  return { direct, all: [...all] };
};
helpersReached.direct = (text, functions) => [...new Set([...String(text).matchAll(/\b(\w+)\s*\(/g)].map(([, name]) => name).filter((name) => Object.hasOwn(functions, name)))];

/**
 * Every allow statement: { line, path, ops, condition, start, end } where
 * path is the collection path the matrix uses (`grades/scratchpads`), ops
 * the operations it covers, and start/end the offsets of its condition.
 */
export const allowStatements = (rulesText) => {
  const text = blankComments(rulesText);
  const header = String.raw`\bmatch\s+((?:\/(?:[A-Za-z_]\w*|\{[^}]+\}))+)\s*\{`;
  const allow = String.raw`\ballow\s+([a-z,\s]+?)\s*(?::\s*if\s+([^;]+?))?\s*;`;
  const statements = [];
  const open = [];
  let depth = 0;
  for (const match of text.matchAll(new RegExp(`${header}|${allow}|function\\s+\\w+\\s*\\([^)]*\\)\\s*\\{|[{}]`, 'g'))) {
    const [token, path, opsText, condition] = match;
    if (token.startsWith('allow')) {
      const here = open[open.length - 1];
      if (!here?.path) continue;
      const ops = [...new Set(opsText.split(',').map((op) => op.trim()).flatMap((op) => OPS[op] ?? []))];
      const conditionText = condition ?? 'true';
      const start = condition ? match.index + match[0].indexOf(condition) : match.index;
      statements.push({ line: lineAt(text, match.index), path: here.path, ops, condition: conditionText.replace(/\s+/g, ' ').trim(), start, end: start + conditionText.length, grants: conditionText.replace(/\s+/g, ' ').trim() !== 'false' });
      continue;
    }
    if (token === '}') {
      if (open.length && open[open.length - 1].depth === depth) open.pop();
      depth -= 1;
      continue;
    }
    depth += 1;
    if (!path) continue; // a function body or a bare brace
    if (/^\/databases\/\{[^}]+\}\/documents$/.test(path)) {
      open.push({ depth, chain: [], path: null });
      continue;
    }
    const chain = open.length ? [...open[open.length - 1].chain] : [];
    path.split('/').filter((part) => part && !part.startsWith('{')).forEach((segment) => chain.push(segment));
    open.push({ depth, chain, path: chain.length ? chain.join('/') : null });
  }
  return statements;
};

/** The rules with one helper's returned value and-ed with a conjunct. */
export const withHelperConjunct = (rulesText, name, conjunct = STAND_IN) => {
  const fn = ruleFunctions(rulesText)[name];
  if (!fn) throw new Error(`firestore.rules has no helper ${name}`);
  const body = rulesText.slice(fn.start, fn.end);
  const blank = blankComments(body);
  const returnAt = blank.lastIndexOf('return ');
  const endAt = blank.lastIndexOf(';');
  if (returnAt < 0 || endAt < returnAt) throw new Error(`the helper ${name} has no single return to extend`);
  const expression = body.slice(returnAt + 'return '.length, endAt);
  const changed = `${body.slice(0, returnAt)}return (${expression}) && (${conjunct})${body.slice(endAt)}`;
  return rulesText.slice(0, fn.start) + changed + rulesText.slice(fn.end);
};

/** The rules with the conditions of the allow statements at these lines and-ed with a conjunct. */
export const withAllowConjunct = (rulesText, lines, conjunct = STAND_IN) => {
  const chosen = allowStatements(rulesText).filter(({ line, grants }) => grants && lines.includes(line)).sort((a, b) => b.start - a.start);
  const missing = lines.filter((line) => !chosen.some((statement) => statement.line === line));
  if (missing.length) throw new Error(`no granting allow statement at line(s) ${missing.join(', ')}`);
  let text = rulesText;
  for (const { start, end } of chosen) text = `${text.slice(0, start)}(${text.slice(start, end)}) && (${conjunct})${text.slice(end)}`;
  return text;
};

/**
 * The helpers that see the record they guard (so a district conjunct can be
 * written inside them), and where each finds the record's district. Helpers
 * that see only the caller (signedIn, teacher, rootAdmin, ownsStudent and
 * the like) are not here: their district check belongs on the rule.
 */
export const RECORD_AWARE_HELPERS = Object.freeze({
  teachesPresenceStudent: 'the roster row it already reads, grades/{studentId}: `rosterRow(studentId).get(\'district\', \'\') == callerDistrict()` (the same document, no extra read)',
  authorizedTeacher: 'the record it reads (`resource.data`): stamped on a top-level record; on a record under grades/{studentId}, which is not stamped, the roster row instead (design point 3)',
  teachesStudent: 'the record it reads, the roster row itself (`resource.data.district`)',
  classRewardClassTeacher: 'the class it already reads, classes/{classId}',
  spotlightClassTeacher: 'the class it already reads, classes/{classId}',
  classRewardClassStudent: 'the class record (classes/{classId}); the roster row it reads is the caller\'s own, which says the caller\'s district, not the record\'s',
  teacherQuestionTeacher: 'the question it reads (`resource.data.district`)',
  studentListsOwnClassAssignments: 'the assignment it reads (`resource.data.district`)',
  studentMayOpenAssignment: 'the assignment it reads (`resource.data.district`)',
  staffForStudent: 'the roster row its teachesPresenceStudent branch reads; its rootAdmin branch sees no record',
  missingClassPointAccountIsOwn: 'none: it decides only for an account that does not exist yet',
});

/** The design's own helpers, by name, for the steps the list proposes. */
export const DESIGN_HELPERS = Object.freeze({
  callerDistrict: "the caller's district: `request.auth.token.get('district', '')`; empty refuses",
  recordInCallerDistrict: "`resource.data.get('district', '') == callerDistrict()` for a read, update or delete; `request.resource.data.district == callerDistrict()` for a create",
  districtUnchanged: "`request.resource.data.get('district', '') == resource.data.get('district', '')` on an update",
});
