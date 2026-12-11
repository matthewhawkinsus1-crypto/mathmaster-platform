// WHAT THE STANDING CHECK OF TEXT-PINNED TESTS FLAGS (scripts/check-text-pinned-tests.mjs),
// from one tree's record (scripts/lib/textPinnedRun.mjs). Pure: no files, no processes.
//
// Two kinds of finding, each keyed without line numbers so a baseline survives edits:
//
//   swallow    a test cut a piece out of backend text that starts at a top-level
//              declaration (exports.x =, function x(, const x =) and holds more than
//              one: the cut ran on past the end of x into the declarations after it.
//              Key: "swallow <test file> <x>".
//
//   unmatched  a test searched backend text (indexOf, includes, a regular
//              expression) for something that names a function the district request
//              wrapper wraps; every search there found nothing; and the same search
//              finds it in the backend with the wrapper taken out. The wrapper is
//              what it fails on. (A search that finds nothing either way, such as
//              the first half of an `a || b`, is not one; nor is one the test
//              reads as an absence: `!x.includes(…)`, `=== -1`, `, false)`.)
//              Key: "unmatched <test file> <name> <what was searched for>".
//
// A test that failed, or left no record, cannot be judged: it is reported as
// "unmeasured" and is never taken into a baseline.

const CUTS = new Set(['slice', 'substring', 'substr']);
const SEARCHES = new Set(['indexOf', 'lastIndexOf', 'includes', 'regex']);

/** The names the district request wrapper is given in `text`: withCallerDistrict("name", …) and its two siblings. */
export const wrappedNamesIn = (text) => new Set(
  [...String(text ?? '').matchAll(/\bwith(?:Caller|Record|Each)District\(\s*["']([\w$]+)["']/g)].map((match) => match[1]),
);

/** The index of the bracket that closes the one at `open`, skipping strings and comments; -1 if none. */
const closingOf = (text, open) => {
  let depth = 0;
  for (let at = open; at < text.length; at += 1) {
    const char = text[at];
    if (char === '/' && text[at + 1] === '/') at = text.indexOf('\n', at);
    else if (char === '/' && text[at + 1] === '*') at = text.indexOf('*/', at) + 1;
    else if (char === '"' || char === "'" || char === '`') {
      for (at += 1; at < text.length && text[at] !== char; at += 1) if (text[at] === '\\') at += 1;
    } else if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) {
      depth -= 1;
      if (depth === 0) return at;
    }
    if (at < 0) return -1;
  }
  return -1;
};

/**
 * `text` with the district request wrapper taken out: each
 * withCallerDistrict(<name>, …, <handler>) (and its two siblings) becomes
 * <handler>, its last argument, found skipping strings and comments; the
 * require of the wrapper is dropped. Its own copy, so the check does not
 * depend on the test helper it is checking.
 */
export const withoutWrapper = (text) => {
  let source = String(text ?? '').replace(/^const \{[^}]*\bwith(?:Caller|Record|Each)District\b[^}]*\} = require\((["'])\.\/(?:lib\/)?districtRequest\1\);\n/gm, '');
  const call = /\bwith(?:Caller|Record|Each)District\(/g;
  let from = 0;
  for (;;) {
    call.lastIndex = from;
    const match = call.exec(source);
    if (!match) break;
    const open = match.index + match[0].length - 1;
    const close = closingOf(source, open);
    if (close === -1) { from = open + 1; continue; }
    let last = open + 1;
    for (let at = open + 1, depth = 0; at < close; at += 1) {
      const char = source[at];
      if (char === '/' && source[at + 1] === '/') at = source.indexOf('\n', at);
      else if (char === '/' && source[at + 1] === '*') at = source.indexOf('*/', at) + 1;
      else if (char === '"' || char === "'" || char === '`') {
        for (at += 1; at < close && source[at] !== char; at += 1) if (source[at] === '\\') at += 1;
      } else if ('([{'.includes(char)) depth += 1;
      else if (')]}'.includes(char)) depth -= 1;
      else if (char === ',' && depth === 0) last = at + 1;
    }
    if (last === open + 1) { from = open + 1; continue; }
    const handler = source.slice(last, close).replace(/^\s+/, '');
    source = `${source.slice(0, match.index)}${handler}${source.slice(close + 1)}`;
    from = match.index;
  }
  return source;
};

/** Whether a recorded search ({ needle } or { source, flags }) finds anything in `text`. */
export const searchFinds = (searched, text) => {
  if (!searched) return false;
  if (typeof searched.needle === 'string') return String(text).includes(searched.needle);
  try {
    return new RegExp(searched.source, String(searched.flags || '').replace(/[gy]/g, '')).test(String(text));
  } catch {
    return false;
  }
};

/**
 * Whether the search at `line`:`column` (1-based, as a stack frame gives it,
 * pointing at the method: `includes`, `indexOf`, `test`, `exec`…) is read as
 * an ABSENCE in the test's own text: negated (`!source.includes(x)`), or its
 * result compared with "not found" (`=== -1`, `< 0`, `=== false`, `!== true`,
 * or `assert.equal(<it>, -1)` / `assert.equal(<it>, false)`). Such a search is
 * meant to find nothing: it is not an unmatched find.
 */
export const isAbsenceForm = (text, line, column) => {
  const source = String(text ?? '');
  const lines = source.split('\n');
  if (!Number.isInteger(line) || line < 1 || line > lines.length) return false;
  const at = lines.slice(0, line - 1).reduce((sum, row) => sum + row.length + 1, 0) + (column - 1);
  // The call's own brackets: the method name, then "(".
  let open = at;
  while (open < source.length && /[\w$]/.test(source[open])) open += 1;
  if (source[open] !== '(') return false;
  const close = closingOf(source, open);
  if (close === -1) return false;
  // The receiver, back from the "." before the method: names, dots, closed brackets, a regex literal.
  let start = at - 1;
  if (source[start] !== '.') return false;
  start -= 1;
  while (start >= 0) {
    const char = source[start];
    if (/[\w$.]/.test(char)) { start -= 1; continue; }
    if (char === ')' || char === ']') {
      let depth = 0;
      for (; start >= 0; start -= 1) {
        if (source[start] === ')' || source[start] === ']') depth += 1;
        else if (source[start] === '(' || source[start] === '[') { depth -= 1; if (depth === 0) break; }
      }
      start -= 1;
      continue;
    }
    if (char === '/' && start > 0) {
      let back = start - 1;
      while (back >= 0 && !(source[back] === '/' && source[back - 1] !== '\\')) back -= 1;
      if (back < 0) break;
      start = back - 1;
      continue;
    }
    break;
  }
  let before = start;
  while (before >= 0 && /\s/.test(source[before])) before -= 1;
  if (source[before] === '!' && source[before + 1] !== '=') return true;
  const after = source.slice(close + 1, close + 200);
  return /^\s*(?:={2,3}\s*(?:-1|false)\b|<\s*0\b|!={1,2}\s*true\b|,\s*(?:-1|false)\s*[,)])/.test(after);
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The wrapped names that `what` (a needle, or a pattern's source) names as a whole word. */
export const wrappedNamesNamed = (what, names) => [...names].filter((name) => new RegExp(`(?:^|[^\\w$])${escapeRegExp(name)}(?:[^\\w$]|$)`).test(String(what ?? ''))).sort();

/**
 * Findings in one tree's results ({ file, exit, fail, places }[]), given that
 * tree's wrapped names and its backend text with the wrapper taken out
 * (withoutWrapper): { key, kind, test, name?, detail }[], sorted by key.
 */
export const findingsOf = (results, { wrappedNames, unwrappedText, testSource = () => null }) => {
  const findings = new Map();
  const add = (finding) => { if (!findings.has(finding.key)) findings.set(finding.key, finding); };
  for (const result of results) {
    if (result.exit !== 0 || result.fail > 0 || !Array.isArray(result.places)) {
      add({ key: `unmeasured ${result.file}`, kind: 'unmeasured', test: result.file, detail: `exit ${result.exit}, ${result.pass} pass, ${result.fail} fail${Array.isArray(result.places) ? '' : ', no record'}` });
      continue;
    }
    // Searches are judged per search, over every place it was made: one that found it anywhere is not unmatched.
    const searches = new Map();
    for (const place of result.places) {
      if (CUTS.has(place.op) && place.pieceDeclarationsMax > 1) {
        // The instrument names the declaration the piece starts with at its first column (an indented const is not one).
        const name = place.pieceDeclaration;
        if (name) {
          add({ key: `swallow ${result.file} ${name}`, kind: 'swallow', test: result.file, name, site: place.site,
            detail: `a piece cut from ${name} holds ${place.pieceDeclarationsMax} top-level declarations; it runs on to "${place.pieceLast}"` });
        }
      }
      if (SEARCHES.has(place.op) && place.times > 0) {
        const id = `${place.op} ${place.what}`;
        const seen = searches.get(id) || { op: place.op, what: place.what, searched: place.searched, site: place.site, sites: [], times: 0, foundTimes: 0 };
        seen.sites.push(place.site);
        seen.times += place.times;
        seen.foundTimes += place.foundTimes;
        searches.set(id, seen);
      }
    }
    for (const search of searches.values()) {
      if (search.foundTimes > 0) continue;
      // Nothing found either way: not the wrapper's doing.
      if (!searchFinds(search.searched, unwrappedText)) continue;
      // Meant to find nothing: the test reads the search as an absence.
      const text = testSource(result.file);
      if (text && search.sites.some((site) => {
        const [, line, column] = String(site).match(/:(\d+):(\d+)$/) || [];
        return isAbsenceForm(text, Number(line), Number(column));
      })) continue;
      for (const name of wrappedNamesNamed(search.what, wrappedNames)) {
        add({ key: `unmatched ${result.file} ${name} ${search.what}`, kind: 'unmatched', test: result.file, name, site: search.site,
          detail: `${search.op} ${search.what} names the wrapped function ${name}: found nothing in ${search.times} search(es), and finds it with the wrapper taken out` });
      }
    }
  }
  return [...findings.values()].sort((a, b) => a.key.localeCompare(b.key));
};

/**
 * The findings against a baseline (a list of keys) that may only go down:
 * { added, removed, unmeasured, ok }. `added` are findings the baseline does
 * not hold; `removed` are baseline keys no longer found (the baseline may be
 * lowered); unmeasured tests are never in a baseline and always fail the check.
 */
export const againstBaseline = (findings, baselineKeys) => {
  const baseline = new Set(baselineKeys);
  const judged = findings.filter((finding) => finding.kind !== 'unmeasured');
  const current = new Set(judged.map((finding) => finding.key));
  const added = judged.filter((finding) => !baseline.has(finding.key));
  const removed = [...baseline].filter((key) => !current.has(key)).sort();
  const unmeasured = findings.filter((finding) => finding.kind === 'unmeasured');
  return { added, removed, unmeasured, ok: added.length === 0 && unmeasured.length === 0 };
};
