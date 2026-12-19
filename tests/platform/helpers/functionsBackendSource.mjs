/*
 * THE BACKEND'S CODE, WHEREVER functions/index.js KEEPS IT.
 *
 * functions/index.js was one file holding every function of the default
 * codebase. In November 2026 its statements moved, verbatim, into one module
 * per domain beside it (gradingFunctions.js, classroomFunctions.js, ...) and
 * functionsCommon.js for the helpers two domains use. index.js sets the
 * global options and loads them (see its header).
 *
 * A contract that describes what the backend does, not which file a function
 * sits in, reads all of them through this helper:
 *
 *   functionsBackendSource()         index.js, the common helpers, then each
 *                                    domain module in the order index.js
 *                                    loads them
 *   functionsModuleDefining('name')  { path, source } of the one module that
 *                                    declares `name` at its top level (a
 *                                    function, a const, or `exports.name`)
 *   functionsDeclaration('name')     the text of that one top-level
 *                                    statement, whole: `exports.name = ...`,
 *                                    `function name() {...}` or the `const`
 *
 * functionsDeclaration is how a contract reads one function. A slice from a
 * function's first line to the first line of whatever followed it in the old
 * file breaks when the two are no longer neighbours, and it was never what
 * the contract meant: the statement is. Its bounds come from the release
 * planner's parser, so the comments above it are not part of it.
 *
 * The list of modules is read from index.js itself, so a module index.js does
 * not load is not part of "the backend", and one it starts loading is. A
 * forbidden pattern (doesNotMatch) over functionsBackendSource() is refused in
 * every module, so it cannot return by moving.
 *
 * functions/entry.js, platformEntry.js and the Classroom section entries were
 * always separate files and are not included: read them by name.
 *
 * THE DISTRICT STAMP IS NOT PART OF WHAT THESE RETURN. Every create and set of
 * the backend hands its record through `stamp(place, record)`
 * (functions/lib/districtStamp.js), which returns the record itself while
 * stamping is off and adds one field when it is on. A contract about what a
 * function writes means the record, not the wrapper round it, and a hundred
 * of them name a write by its text. So the text returned here is the
 * backend's with the stamp taken out (withoutDistrictStamp): the write reads
 * `transaction.set(ref, record)` as it always did. That every write DOES go
 * through the stamp, and what the stamp does, is held on the files as they
 * are written by tests/platform/districtStamping.test.mjs.
 * functionsBackendSourceAsWritten() is the text with nothing taken out.
 *
 * NOR IS THE DISTRICT REQUEST WRAPPER. A function of the backend runs as its
 * caller's district through `withCallerDistrict("name", handler)` (and
 * withRecordDistrict / withEachDistrict; functions/lib/districtRequest.js).
 * The wrapper adds `withCallerDistrict("name", ` before the handler and one
 * `)` after it, so a function that closed `});` closes `}));`. A contract that
 * cut a function at its `\n});\n`, or matched `onCall(async (request)`, would
 * then run on into the next function, or stop seeing it, and still pass while
 * holding nothing. So the text returned here is the backend's with the
 * wrapper taken out too (withoutDistrictRequest): `onCall(handler)`, as it
 * was written before the wrapper, character for character. That every
 * function IS wrapped, under its own name, is held on the files as written by
 * tests/platform/districtRequestCoverage.test.mjs.
 */
import { readFileSync } from 'node:fs';

import { buildFunctionsImportGraph, fsSource } from '../../../scripts/lib/functionsImportGraph.mjs';

const read = (repoPath) => readFileSync(new URL(`../../../${repoPath}`, import.meta.url), 'utf8');

const STAMP_CALL = /\b(?:stamp|districtStamp)\(/g;
/** The index of the bracket that closes the one opened at `open` (strings and templates are stepped over). */
export const closingOf = (text, open) => {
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
  }
  return -1;
};

/**
 * Backend text with the district stamp taken out: `stamp(place, record)`
 * reads `record`, the line that fetches the stamp and the require of it are
 * gone, and a helper is no longer handed it. What is left is the text as it
 * was before the stamp, character for character. (A require that also names
 * refuseUnissuedDistrict keeps that name: the early refusal is behaviour, not a
 * stamp, and the switch ledger reads it here. withoutEarlyDistrictRefusal, below,
 * takes it out for the contracts that read the backend as text.)
 */
export const withoutDistrictStamp = (text) => {
  let source = String(text ?? '')
    .replace(/^const \{ districtStampFor \} = require\("\.\/(?:lib\/)?districtStamp"\);\n/gm, '')
    .replace(/^(const \{ )districtStampFor, (refuseUnissuedDistrict \} = require\("\.\/(?:lib\/)?districtStamp"\);\n)/gm, '$1$2')
    // (A shared module is not asynchronous to load: it imports the stamp and reads it directly.)
    .replace(/^import \{ districtStamper \} from '\.\/districtTenancy\.mjs';\n/gm, '')
    .replace(/^[ \t]*(?:\/\/[^\n]*\n[ \t]*)?const (?:stamp|districtStamp) = (?:await districtStampFor|districtStamper)\([^)\n]*\);\n/gm, '');
  for (;;) {
    STAMP_CALL.lastIndex = 0;
    const match = STAMP_CALL.exec(source);
    if (!match) break;
    const open = match.index + match[0].length - 1;
    const close = closingOf(source, open);
    if (close === -1) break;
    // The record is everything after the place: the first comma at the call's own depth.
    let comma = -1;
    for (let at = open + 1, depth = 0; at < close; at += 1) {
      const char = source[at];
      if (char === '/' && source[at + 1] === '/') at = source.indexOf('\n', at);
      else if (char === '/' && source[at + 1] === '*') at = source.indexOf('*/', at) + 1;
      else if (char === '"' || char === "'" || char === '`') {
        for (at += 1; at < close && source[at] !== char; at += 1) if (source[at] === '\\') at += 1;
      } else if ('([{'.includes(char)) depth += 1;
      else if (')]}'.includes(char)) depth -= 1;
      else if (char === ',' && depth === 0) { comma = at; break; }
    }
    if (comma === -1) break;
    // The record, without the stored record a writer hands the stamp as its last argument
    // (`stamp(ref, data, { stored })`: piece 4 of docs/plans/2026-12-11-callers-district-design.md).
    const record = source.slice(comma + 1, close).replace(/^\s/, '').replace(/,\s*\{ stored: [\w.]+ \}(\s*)$/, '$1');
    source = `${source.slice(0, match.index)}${record}${source.slice(close + 1)}`;
  }
  // A helper that is not asynchronous is handed the stamp, first or last among what it is given.
  return source
    .replace(/\{ (?:stamp|districtStamp), /g, '{ ')
    .replace(/\{ (?:stamp|districtStamp),\n/g, '{\n')
    .replace(/^[ \t]*(?:stamp|districtStamp),\n/gm, '')
    .replace(/, districtStamp(?=,?\n| \}|\))/g, '')
    .replace(/, (?:stamp|districtStamp) \}/g, ' }');
};

const REQUEST_REQUIRE = /^const \{ (?:(?:with(?:Caller|Record|Each)District(?:, )?)+ \} = require\((["'])\.\/lib\/districtRequest\1\)|withRequestBeforeSignIn \} = require\((["'])\.\/lib\/districtHttpRequest\2\));\n/gm;
// The http function's wrapper (functions/lib/districtHttpRequest.js) is taken out the same way.
const REQUEST_CALL = /\b(?:with(?:Caller|Record|Each)District|withRequestBeforeSignIn)\(/g;

/**
 * Where the district request wrapper sits in `text`: the ranges [start, end)
 * that taking it out removes, in order. The require of it is one range; each
 * call is two: `withCallerDistrict("name", ` (everything up to the handler,
 * its last argument) and the `)` that closes the call.
 */
export const districtRequestRanges = (text) => {
  const source = String(text ?? '');
  const ranges = [];
  for (const match of source.matchAll(REQUEST_REQUIRE)) ranges.push([match.index, match.index + match[0].length]);
  for (const match of source.matchAll(REQUEST_CALL)) {
    const open = match.index + match[0].length - 1;
    const close = closingOf(source, open);
    if (close === -1) continue;
    // The handler is the last argument: after the last comma at the call's own depth.
    let comma = -1;
    for (let at = open + 1, depth = 0; at < close; at += 1) {
      const char = source[at];
      if (char === '/' && source[at + 1] === '/') at = source.indexOf('\n', at);
      else if (char === '/' && source[at + 1] === '*') at = source.indexOf('*/', at) + 1;
      else if (char === '"' || char === "'" || char === '`') {
        for (at += 1; at < close && source[at] !== char; at += 1) if (source[at] === '\\') at += 1;
      } else if ('([{'.includes(char)) depth += 1;
      else if (')]}'.includes(char)) depth -= 1;
      else if (char === ',' && depth === 0) comma = at;
    }
    if (comma === -1) continue;
    let handler = comma + 1;
    while (source[handler] === ' ' || source[handler] === '\n') handler += 1;
    ranges.push([match.index, handler], [close, close + 1]);
  }
  return ranges.sort(([left], [right]) => left - right);
};

/** `text` with the ranges removed. */
const removing = (text, ranges) => {
  let out = '';
  let at = 0;
  for (const [start, end] of ranges) {
    out += text.slice(at, start);
    at = end;
  }
  return out + text.slice(at);
};

/**
 * Backend text with the district request wrapper taken out (see the header):
 * `onCall(withCallerDistrict("name", handler))` reads `onCall(handler)` and
 * the require of the wrapper is gone. Characters are only removed.
 */
export const withoutDistrictRequest = (text) => removing(String(text ?? ''), districtRequestRanges(text));

/** Both taken out: what every contract that reads the backend as text reads. */
export const withoutDistrictWiring = (text) => withoutDistrictStamp(withoutDistrictRequest(text));

/**
 * The early refusal of a district the platform never issued (refuseUnissuedDistrict, functions/lib/districtStamp.js)
 * taken out: its call, the comment above it, and the require of it. It runs first in three callables and
 * writes nothing, so a contract that reads those callables as text reads them as they were before. NOT part of
 * withoutDistrictWiring: the switch ledger reads the code through that, and this is a behaviour line it must box.
 */
export const withoutEarlyDistrictRefusal = (text) => String(text ?? '')
  .replace(/^const \{ refuseUnissuedDistrict \} = require\("\.\/(?:lib\/)?districtStamp"\);\n/gm, '')
  .replace(/^[ \t]*(?:\/\/[^\n]*\n[ \t]*)?await refuseUnissuedDistrict\([^)\n]*\);\n/gm, '');

/** Everything taken out that a contract reading the backend as text does not see: the stamp, the request wrapper and the early refusal. */
export const withoutDistrictContractWiring = (text) => withoutEarlyDistrictRefusal(withoutDistrictWiring(text));

export const FUNCTIONS_INDEX_PATH = 'functions/index.js';
export const FUNCTIONS_COMMON_PATH = 'functions/functionsCommon.js';

const LOADED_MODULE = /^\s*require\("\.\/([A-Za-z]+Functions)"\),?$/gm;

/** The domain modules index.js loads, in its order. */
export const functionsDomainPaths = () => {
  const paths = [...read(FUNCTIONS_INDEX_PATH).matchAll(LOADED_MODULE)].map(([, name]) => `functions/${name}.js`);
  if (paths.length < 2) throw new Error('functions/index.js no longer loads its domain modules with require("./<name>Functions"); update functionsBackendSource.mjs');
  return paths;
};

/** index.js, the common helpers and every domain module. */
export const functionsBackendPaths = () => [FUNCTIONS_INDEX_PATH, FUNCTIONS_COMMON_PATH, ...functionsDomainPaths()];

/** The text of all of them, joined. */
export const functionsBackendSourceAsWritten = () => functionsBackendPaths().map(read).join('\n');

/** The same, with the district stamp and the request wrapper taken out (see the header). */
export const functionsBackendSource = () => withoutDistrictContractWiring(functionsBackendSourceAsWritten());

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The one module that declares `name` at its top level. */
export const functionsModuleDefining = (name) => {
  const declares = new RegExp(`^(?:exports\\.${escapeRegExp(name)} = |(?:async )?function ${escapeRegExp(name)}\\(|(?:const|let) ${escapeRegExp(name)} = )`, 'm');
  const found = functionsBackendPaths().map((path) => ({ path, source: withoutDistrictContractWiring(read(path)) })).filter(({ source }) => declares.test(source));
  if (found.length !== 1) throw new Error(`${found.length} backend modules declare ${name} at their top level (${found.map(({ path }) => path).join(', ') || 'none'})`);
  return found[0];
};

let graph = null;
const analysisOf = (path) => {
  if (!graph) graph = buildFunctionsImportGraph({ source: fsSource() });
  const analysis = graph.entryAnalysis(path);
  if (analysis.error) throw new Error(`${path} could not be read: ${analysis.error}`);
  return analysis;
};

/**
 * The text of the one top-level statement of the backend that declares
 * `name`, as written (district stamp and request wrapper and all): for a test
 * of the wiring itself. Throws when no module, or more than one, declares it.
 */
export const functionsDeclarationAsWritten = (name) => {
  const found = [];
  for (const path of functionsBackendPaths()) {
    const analysis = analysisOf(path);
    const key = analysis.byKey.has(`exports.${name}`) ? `exports.${name}` : analysis.byName.get(name);
    // A name a module only requires is declared in the module it comes from.
    if (!key || analysis.bindings.get(name)?.key === key) continue;
    const { node } = analysis.byKey.get(key);
    found.push({ path, text: analysis.text.slice(node.start, node.end) });
  }
  if (found.length !== 1) throw new Error(`${found.length} backend modules declare ${name} at their top level (${found.map(({ path }) => path).join(', ') || 'none'})`);
  return found[0].text;
};

/**
 * The same statement as a contract reads it: `exports.name = ...` when a
 * module exports it, otherwise the function, class, const or let of that
 * name, with the district stamp and the request wrapper taken out.
 */
export const functionsDeclaration = (name) => withoutDistrictContractWiring(functionsDeclarationAsWritten(name));

/**
 * The text of the top-level statement that declares `name`, cut out of
 * `source`: the backend's text as the caller holds it, comments stripped
 * (executableSource) or not. Use it where a contract already has that text
 * and wants one function of it:
 *
 *   const index = executableSource(functionsBackendSource());
 *   const sync = topLevelDeclaration(index, 'syncGradeToClassroom');
 *
 * The statement starts at `exports.name = `, `function name(`, `const name`
 * or `let name` at the start of a line. It runs to the last line before the
 * next thing that starts at column 0, a closing bracket at column 0 being
 * part of it: every top-level statement of the backend is laid out that way
 * (functionsDomainModules.test.mjs checks each against the parser). Where a
 * module both declares `function name` and exports `name`, say which:
 * 'exports.name' or 'function name'.
 */
export const topLevelDeclaration = (source, name) => {
  const [, kind, bare] = name.match(/^(exports\.|function )?(.+)$/);
  const escaped = escapeRegExp(bare);
  const forms = {
    'exports.': `exports\\.${escaped} = `,
    'function ': `(?:async )?function ${escaped}\\(`,
    declared: `(?:const|let) ${escaped}\\b`,
  };
  const wanted = kind ? [forms[kind]] : Object.values(forms);
  const starts = [...source.matchAll(new RegExp(`^(?:${wanted.join('|')})`, 'gm'))];
  if (starts.length !== 1) {
    throw new Error(`${starts.length} top-level declarations of ${name} in the text given (expected one${starts.length > 1 ? `; say 'exports.${bare}' or 'function ${bare}'` : ''})`);
  }
  const start = starts[0].index;
  const lines = source.slice(start).split('\n');
  let last = 0;
  for (let at = 1; at < lines.length; at += 1) {
    const line = lines[at];
    if (line === '' || /^\s/.test(line)) continue;
    if (/^[\])}]/.test(line)) {
      last = at;
      continue;
    }
    break;
  }
  // Indented lines after the last closing bracket belong to it too (a
  // chained call that ends without one); blank lines after it do not.
  for (let at = last + 1; at < lines.length && (lines[at] === '' || /^\s/.test(lines[at])); at += 1) if (lines[at].trim()) last = at;
  return lines.slice(0, last + 1).join('\n');
};

/**
 * Every top-level statement from the one `first` names to the one `last`
 * names, inclusive, in order: [{ name, text }]. For a contract that really is
 * about a block of declarations (the dry-run callables, the question
 * planners): it names each one, so a function added inside the block is
 * noticed instead of silently joining it, and each text ends where its
 * statement ends. Names as topLevelDeclaration takes them: 'exports.name',
 * 'function name', or a const's name.
 */
export const topLevelDeclarationsBetween = (source, first, last) => {
  // The statements as topLevelDeclaration bounds them: each starts at column 0
  // and runs to its last closing line at column 0 (functionsDomainModules.test.mjs
  // holds every backend statement to that layout against the parser). Blank and
  // comment lines between statements belong to none.
  const declarationName = (line) => {
    const match = line.match(/^(?:exports\.([\w$]+)\s*=|(?:async\s+)?function\s+([\w$]+)|(?:const|let|var|class)\s+([\w$]+))/);
    if (!match) return null;
    if (match[1]) return `exports.${match[1]}`;
    if (match[2]) return `function ${match[2]}`;
    return match[3];
  };
  const lines = source.split('\n');
  const startOf = lines.findIndex((line) => declarationName(line) === first);
  if (startOf === -1) throw new Error(`no top-level ${first} in the text given`);
  const found = [];
  let at = startOf;
  while (at < lines.length) {
    const name = declarationName(lines[at]);
    if (!name) throw new Error(`a top-level statement that is not a declaration between ${first} and ${last}: ${lines[at].slice(0, 80)}`);
    const text = topLevelDeclaration(lines.slice(at).join('\n'), name);
    found.push({ name, text });
    if (name === last) return found;
    at += text.split('\n').length;
    // Blank lines and comments up to the next statement.
    let inComment = false;
    while (at < lines.length) {
      const line = lines[at];
      if (inComment) { if (line.includes('*/')) inComment = false; at += 1; continue; }
      if (line === '' || /^\s/.test(line) || line.startsWith('//')) { at += 1; continue; }
      if (line.startsWith('/*')) { if (!line.includes('*/')) inComment = true; at += 1; continue; }
      break;
    }
  }
  throw new Error(`no top-level ${last} after ${first} in the text given`);
};

export default functionsBackendSource;
