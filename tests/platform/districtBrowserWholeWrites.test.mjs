// WHICH DISTRICT RECORDS THE BROWSER WRITES WHOLE (backfill decision B8).
//
// A record the browser saves with a merge-less set (setDoc, transaction.set,
// batch.set without { merge: true }) is replaced by exactly the fields the
// browser sends. A `district` the backfill put on it is gone at the next
// save. So those collections are refused by the backfill unless the operator
// types --browser-carries-district, and their list is BROWSER_WRITES_WHOLE
// (scripts/lib/districtBackfill.mjs).
//
// This test finds every such write in src/ BY READING THE CODE (comments are
// not code), resolves where it writes, and holds the result equal to that
// list. A new whole write to a district's top-level collection fails it.
//
// HOW A CREATE-ONLY WRITE IS TOLD APART. A write whose target is a new id
// cannot replace a stamped record, so it does not belong on the list:
//   - the detector proves it when the reference is made with no id
//     (doc(collection(...)), the auto id);
//   - otherwise it is decided by reading, below (CREATE_ONLY_BY_READING), each
//     with the reason, and listed for the lead to confirm.
// A write the detector cannot resolve fails the test: it is never guessed.
//
// INDEPENDENTLY: HAND_READ lists every merge-less set in src/ as read by hand
// (file, collection, verdict). The detector's findings must equal it site by
// site, so neither the resolver nor the hand reading can drift alone.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SHARED_SETTINGS_DOCS } from '../../functions/shared/sharedSettingsDocs.mjs';
import { placeIsStamped } from '../../functions/shared/districtTenancy.mjs';
import { BROWSER_WRITES_WHOLE } from '../../scripts/lib/districtBackfill.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { TENANCY_COLLECTIONS } from './tenancy/tenancyInventory.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * The one accessor for the shared settings documents (settings move, step 1). Its own setDoc writes wherever
 * its caller names, so it is not read as a write itself: each writeSharedSetting(db, NAME, value, options) and
 * each sharedSettingRef(db, NAME) is read at its call site, through SHARED_SETTINGS_DOCS.
 */
const SHARED_SETTINGS_ACCESSOR = 'src/platform/district/districtSettings.js';

/**
 * Decided by reading: written whole, but only ever to a NEW record (a new id each time). Confirmed with the lead
 * and the privacy lane's own list (2026-12-10). askTeacherQuestions is NOT here: its id is fixed (student,
 * assignment, question), and although in normal use its whole set is a create, the lead decided it is on the
 * list, fail safe: a fixed id written whole can replace a stamped record.
 */
export const CREATE_ONLY_BY_READING = Object.freeze({
  assignmentReviewScreenshots: 'saveTeacherReviewScreenshot passes no screenshotId, so each record gets a new random id (src/platform/preflight/teacherReviewScreenshot.js).',
  modelingLabDefinitions: 'the id is the lab\'s id plus part of a NEW assignment\'s auto id, made in the same publish or Duplicate (src/app/teacher/workspaceAssignmentActions.js, privateLabDefinitions.js labIdForCopy); the rules accept a create only in the same commit as that new assignment.',
});

/** Every merge-less set in src/, read by hand: [file, collection, verdict]. */
const HAND_READ = Object.freeze([
  ['src/App.jsx', 'walkthroughSessions', 'whole'],
  ['src/App.jsx', 'presence', 'whole'],
  ['src/App.jsx', 'walkthroughSessions', 'whole'],
  ['src/app/student/scratchpadControls.js', 'grades/*/scratchpads', 'subcollection'],
  ['src/app/student/studentOutbox.js', 'studentResponseCheckpoints', 'whole'],
  ['src/app/student/useStudentSpotlight.js', 'liveSpotlightFrames', 'whole'],
  ['src/app/teacher/controls/assignmentLibraryControls.js', 'settings', 'not a district\'s'],
  ['src/app/teacher/controls/assignmentLibraryControls.js', 'settings', 'not a district\'s'],
  ['src/app/teacher/controls/classSettingsControls.js', 'settings', 'not a district\'s'],
  ['src/app/teacher/controls/classSettingsControls.js', 'settings', 'not a district\'s'],
  ['src/app/teacher/teacherPreviewNavigation.js', 'walkthroughSessions', 'whole'],
  ['src/app/teacher/workspaceAssignmentActions.js', 'assignments', 'new id'],
  ['src/app/teacher/workspaceAssignmentActions.js', 'modelingLabDefinitions', 'whole'],
  // Duplicate, one batch since decision 74: the copy (a new auto id) and its labs' definitions.
  ['src/app/teacher/workspaceAssignmentActions.js', 'assignments', 'new id'],
  ['src/app/teacher/workspaceAssignmentActions.js', 'modelingLabDefinitions', 'whole'],
  ['src/components/teacher/LiveClassMonitor.jsx', 'liveSpotlightRequests', 'new id'],
  ['src/platform/caseReview/caseReviewStore.js', 'grades/*/sisGradebookSnapshots', 'subcollection'],
  ['src/platform/classroom/teacherTopicStyle.js', 'teacherPreferences', 'whole'],
  ['src/platform/grades/responseDetailStore.js', 'grades/*/responseDetail', 'subcollection'],
  ['src/platform/path/pathStore.js', 'settings', 'not a district\'s'],
  ['src/platform/path/pathStore.js', 'settings', 'not a district\'s'],
  ['src/platform/path/pathStore.js', 'settings', 'not a district\'s'],
  ['src/platform/persistence/workspaceDraftStore.js', 'studentWorkspaceDrafts', 'whole'],
  ['src/platform/preflight/assignmentQuestionReviewStore.js', 'assignmentQuestionReviews', 'whole'],
  ['src/platform/preflight/teacherReviewScreenshotStore.js', 'assignmentReviewScreenshots', 'whole'],
  ['src/platform/recovery/recoveryAnswerDraftStore.js', 'studentWorkspaceDrafts', 'whole'],
  ['src/platform/signals/attemptSignalWriter.js', 'grades/*/attemptSignals', 'subcollection'],
  ['src/platform/supportEvidence/supportEvidenceStore.js', 'grades/*/supportProfileRevisions', 'subcollection'],
  ['src/platform/supportEvidence/supportEvidenceStore.js', 'grades/*/supportProfileRevisions', 'subcollection'],
  ['src/platform/supportEvidence/supportEvidenceStore.js', 'grades/*/supportEvidence', 'subcollection'],
  ['src/platform/supportEvidence/supportEvidenceStore.js', 'grades/*/supportEvidence', 'subcollection'],
  ['src/platform/supportEvidence/supportEvidenceStore.js', 'grades/*/supportServiceLog', 'subcollection'],
  ['src/platform/supports/askTeacherStore.js', 'askTeacherQuestions', 'whole'],
  ['src/platform/supports/askTeacherStore.js', 'helpAcknowledgements', 'whole'],
]);

// ---------------------------------------------------------------------------
// Reading the code.

const files = (() => {
  const found = [];
  const walk = (directory) => {
    for (const entry of fs.readdirSync(path.join(repoRoot, directory), { withFileTypes: true })) {
      const relative = `${directory}/${entry.name}`;
      if (entry.isDirectory()) walk(relative);
      else if (/\.(js|jsx|mjs)$/.test(entry.name) && !/\.test\./.test(entry.name)) found.push(relative);
    }
  };
  walk('src');
  return found.sort();
})();
const sourceCache = new Map();
/** Files the test itself supplies, read exactly as files from disk are. */
const fixtures = new Map();
const rawOf = (file) => {
  if (fixtures.has(file)) return fixtures.get(file);
  const full = path.join(repoRoot, file);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
};
const sourceOf = (file) => {
  if (!sourceCache.has(file)) {
    const raw = rawOf(file);
    sourceCache.set(file, raw === null ? null : executableSource(raw));
  }
  return sourceCache.get(file);
};

/** The text from `open` (an opening bracket) to its match, skipping strings and template literals. */
const balanced = (text, open) => {
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const stack = [];
  for (let index = open; index < text.length; index += 1) {
    const character = text[index];
    if (character === '\'' || character === '"' || character === '`') {
      const quote = character;
      for (index += 1; index < text.length && text[index] !== quote; index += 1) if (text[index] === '\\') index += 1;
      continue;
    }
    if (pairs[character]) stack.push(pairs[character]);
    else if (character === stack.at(-1)) {
      stack.pop();
      if (!stack.length) return text.slice(open + 1, index);
    }
  }
  return null;
};
/** The top-level arguments of a call's argument text. */
const splitArguments = (text) => {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '\'' || character === '"' || character === '`') {
      const quote = character;
      for (index += 1; index < text.length && text[index] !== quote; index += 1) if (text[index] === '\\') index += 1;
    } else if ('([{'.includes(character)) depth += 1;
    else if (')]}'.includes(character)) depth -= 1;
    else if (character === ',' && depth === 0) {
      parts.push(text.slice(start, index).trim());
      start = index + 1;
    }
  }
  if (text.slice(start).trim()) parts.push(text.slice(start).trim());
  return parts;
};

/** Where a module named in an import of `file` is, or null for a package. */
const importedFile = (file, specifier) => {
  if (!specifier.startsWith('.')) return null;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier));
  return [base, `${base}.js`, `${base}.mjs`, `${base}.jsx`, `${base}/index.js`].find((candidate) => fs.existsSync(path.join(repoRoot, candidate)) && fs.statSync(path.join(repoRoot, candidate)).isFile()) ?? null;
};
/** The file a name is imported from in `file`, or null. */
const importOf = (file, name) => {
  const source = sourceOf(file);
  for (const match of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    const names = match[1].split(',').map((part) => part.trim().split(/\s+as\s+/)).find(([imported, local]) => (local ?? imported) === name);
    if (names) return { file: importedFile(file, match[2]), name: names[0] };
  }
  return null;
};
/** The text of `const NAME = <expr>` (the nearest one before `before`), or of an exported one in an imported module. */
const definitionOf = (file, name, before = Infinity, depth = 0) => {
  if (depth > 4) return null;
  const source = sourceOf(file);
  if (!source) return null;
  const pattern = new RegExp(`(?:^|[^.\\w])(?:export\\s+)?(?:const|let|var)\\s+${name}\\s*=\\s*`, 'g');
  let found = null;
  for (const match of source.matchAll(pattern)) if (match.index < before) found = match;
  if (found) {
    const start = found.index + found[0].length;
    let end = start;
    let depthCount = 0;
    for (; end < source.length; end += 1) {
      const character = source[end];
      if (character === '\'' || character === '"' || character === '`') {
        const quote = character;
        for (end += 1; end < source.length && source[end] !== quote; end += 1) if (source[end] === '\\') end += 1;
      } else if ('([{'.includes(character)) depthCount += 1;
      else if (')]}'.includes(character)) { if (depthCount === 0) break; depthCount -= 1; } else if (character === ';' && depthCount === 0) break;
    }
    return { file, text: source.slice(start, end).trim() };
  }
  const imported = importOf(file, name);
  return imported?.file ? definitionOf(imported.file, imported.name, Infinity, depth + 1) : null;
};
/** A path segment: a string literal, a constant that is one, or an id (`*`). */
const segmentOf = (file, text, before) => {
  const literal = /^['"]([^'"]+)['"]$/.exec(text);
  if (literal) return literal[1];
  if (/^[A-Z][A-Z0-9_]*$/.test(text)) {
    const definition = definitionOf(file, text, before);
    const value = definition && /^['"]([^'"]+)['"]$/.exec(definition.text);
    if (value) return value[1];
    throw new Error(`the constant ${text} could not be read`);
  }
  return '*';
};
const isDatabase = (text) => /^(db|database|firestore|store\.db|this\.db)$/.test(text);

/**
 * Where a document reference expression points: { segments, newId } where
 * segments are the document's path (ids as `*`) and newId says it was made
 * with no id. Throws when it cannot be told.
 */
const resolveReference = (file, text, before, depth = 0) => {
  if (depth > 6) throw new Error(`too deep: ${text}`);
  const expression = text.replace(/^await\s+/, '').trim();
  const shared = /^sharedSettingRef\s*\(/.exec(expression);
  if (shared) return sharedSettingReference(file, splitArguments(balanced(expression, expression.indexOf('('))), before);
  const call = /^(?:[\w$]+\.)?(doc|collection)\s*\(/.exec(expression);
  if (call) {
    const args = splitArguments(balanced(expression, expression.indexOf('(')));
    let base = [];
    let rest = args;
    if (isDatabase(args[0])) rest = args.slice(1);
    else {
      const parent = resolveCollection(file, args[0], before, depth + 1);
      base = parent.segments;
      rest = args.slice(1);
    }
    const segments = [...base, ...rest.map((arg) => segmentOf(file, arg, before))];
    if (call[1] === 'collection') return { segments, collection: true };
    if (segments.length % 2 === 1) return { segments: [...segments, '*'], newId: true };
    return { segments, newId: false };
  }
  const helper = /^([\w$]+)\s*\(/.exec(expression);
  if (helper) {
    const definition = definitionOf(file, helper[1], before) ?? functionDefinitionOf(file, helper[1]);
    if (!definition) throw new Error(`the helper ${helper[1]} could not be found`);
    const body = definition.text.replace(/^\([^)]*\)\s*=>\s*/, '').replace(/^[\w$]+\s*=>\s*/, '');
    return resolveReference(definition.file, body, Infinity, depth + 1);
  }
  if (/^[\w$]+$/.test(expression)) {
    const definition = definitionOf(file, expression, before);
    if (definition) return resolveReference(definition.file, definition.text, Infinity, depth + 1);
    const parameter = parameterValue(file, expression, before);
    if (parameter) return resolveReference(file, parameter.text, parameter.before, depth + 1);
    throw new Error(`${expression} could not be traced`);
  }
  const ternary = splitTernary(expression);
  if (ternary) {
    // Both branches must point to the same collection; a new id only if both are.
    const [one, two] = [resolveReference(file, ternary[1], before, depth + 1), resolveReference(file, ternary[2], before, depth + 1)];
    if (one.segments.filter((_, index) => index % 2 === 0).join('/') !== two.segments.filter((_, index) => index % 2 === 0).join('/')) throw new Error(`the two branches of ${expression} write to different collections`);
    return { segments: one.segments, newId: one.newId && two.newId };
  }
  throw new Error(`cannot read ${expression}`);
};
/** `test ? one : two` split at its own top-level ? and :, or null. Index 0 is the whole match, as a regex's would be. */
const splitTernary = (text) => {
  let depth = 0;
  let question = -1;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '\'' || character === '"' || character === '`') {
      const quote = character;
      for (index += 1; index < text.length && text[index] !== quote; index += 1) if (text[index] === '\\') index += 1;
    } else if ('([{'.includes(character)) depth += 1;
    else if (')]}'.includes(character)) depth -= 1;
    else if (depth === 0 && character === '?' && text[index + 1] !== '.' && text[index + 1] !== '?' && question === -1) question = index;
    else if (depth === 0 && character === ':' && question !== -1) return [text, text.slice(question + 1, index).trim(), text.slice(index + 1).trim()];
  }
  return null;
};
/** sharedSettingRef(db, NAME): the document SHARED_SETTINGS_DOCS names; a name it does not know cannot be read. */
const sharedSettingReference = (file, args, before) => {
  if (args.length !== 2 || !isDatabase(args[0])) throw new Error(`cannot read sharedSettingRef(${args.join(', ')})`);
  const name = segmentOf(file, args[1], before);
  if (!Object.hasOwn(SHARED_SETTINGS_DOCS, name)) throw new Error(`${args[1]} is not a shared settings document`);
  return { segments: [...SHARED_SETTINGS_DOCS[name]], newId: false };
};
const resolveCollection = (file, text, before, depth) => {
  const resolved = resolveReference(file, text, before, depth);
  if (!resolved.collection) throw new Error(`${text} is not a collection`);
  return resolved;
};
/** `function NAME(...) { return EXPR; }` in the file or an import. */
const functionDefinitionOf = (file, name, depth = 0) => {
  const source = sourceOf(file);
  const match = new RegExp(`function\\s+${name}\\s*\\([^)]*\\)\\s*\\{\\s*return\\s+`).exec(source ?? '');
  if (match) {
    const start = match.index + match[0].length;
    return { file, text: source.slice(start, source.indexOf(';', start)).trim() };
  }
  const imported = importOf(file, name);
  return imported?.file && depth < 4 ? functionDefinitionOf(imported.file, imported.name, depth + 1) : null;
};
/** A parameter of the arrow function the write is in: the argument every call of that function passes for it (they must agree). */
const parameterValue = (file, name, before) => {
  const source = sourceOf(file);
  const arrows = [...source.slice(0, before).matchAll(/const\s+([\w$]+)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*=>/g)];
  const owner = arrows.at(-1);
  if (!owner) return null;
  const index = owner[2].split(',').map((part) => part.trim()).indexOf(name);
  if (index === -1) return null;
  const calls = [...source.matchAll(new RegExp(`(?<![\\w$.])${owner[1]}\\s*\\(`, 'g'))].filter((match) => match.index !== owner.index + owner[0].indexOf(owner[1]));
  const values = calls.map((match) => ({ text: splitArguments(balanced(source, match.index + match[0].length - 1))[index], before: match.index }));
  if (!values.length) return null;
  return values[0];
};

/** Every merge-less set in src/, with where it writes. */
const findWholeWrites = () => {
  const found = [];
  const RECEIVER = /^(transaction|tx|txn|batch|[\w$]*Batch|writer|[\w$]*Writer)$/;
  for (const file of files) {
    if (file === SHARED_SETTINGS_ACCESSOR) continue;
    const source = sourceOf(file);
    for (const match of source.matchAll(/(?<![\w$])(?:([\w$]+)\.)?(setDoc|set|writeSharedSetting)\s*\(/g)) {
      const [, receiver, method] = match;
      if (method === 'set' && !(receiver && RECEIVER.test(receiver))) continue;
      if (method === 'setDoc' && receiver && receiver !== 'store') continue;
      if (method === 'writeSharedSetting' && receiver) continue;
      const all = splitArguments(balanced(source, match.index + match[0].length - 1) ?? '');
      // writeSharedSetting(db, NAME, value, options) is setDoc(sharedSettingRef(db, NAME), value, options).
      const args = method === 'writeSharedSetting' ? [`sharedSettingRef(${all.slice(0, 2).join(', ')})`, ...all.slice(2)] : all;
      if (args.length < 2) continue;
      const options = args[2] ?? '';
      if (/merge\s*:\s*true|mergeFields/.test(options)) continue;
      let resolved;
      try {
        resolved = resolveReference(file, args[0], match.index);
      } catch (error) {
        found.push({ file, unresolved: `${args[0]}: ${error.message}` });
        continue;
      }
      const collections = resolved.segments.filter((_, index) => index % 2 === 0);
      const top = collections[0];
      const collection = collections.length > 1 ? collections.join('/*/') : top;
      const verdict = collections.length > 1 ? 'subcollection'
        : !placeIsStamped(top) ? 'not a district\'s'
          : resolved.newId ? 'new id' : 'whole';
      found.push({ file, collection, verdict, scope: TENANCY_COLLECTIONS[top] ?? null });
    }
  }
  return found;
};

// ---------------------------------------------------------------------------

test('every merge-less set in src/ is resolved: none is guessed', () => {
  const unresolved = findWholeWrites().filter((entry) => entry.unresolved);
  assert.deepEqual(unresolved, [], 'a whole write the detector cannot trace: make it traceable or decide it by hand here');
});

test('the detector and the hand reading agree, write by write', () => {
  const found = findWholeWrites().map((entry) => [entry.file, entry.collection, entry.verdict]);
  const sorted = (list) => [...list].map((entry) => entry.join(' | ')).sort();
  assert.deepEqual(sorted(found), sorted(HAND_READ));
});

test('BROWSER_WRITES_WHOLE is exactly the district collections the browser writes whole, less those decided create-only', () => {
  const whole = new Set(findWholeWrites().filter((entry) => entry.verdict === 'whole').map((entry) => entry.collection));
  whole.forEach((name) => assert.equal(TENANCY_COLLECTIONS[name], 'district', `${name} is a district's collection`));
  // The create-only decisions are each still a whole write the detector finds: a stale one fails.
  Object.keys(CREATE_ONLY_BY_READING).forEach((name) => assert.ok(whole.has(name), `${name} is no longer written whole: remove it from CREATE_ONLY_BY_READING`));
  const expected = [...whole].filter((name) => !Object.hasOwn(CREATE_ONLY_BY_READING, name)).sort();
  assert.deepEqual([...BROWSER_WRITES_WHOLE], expected);
});

test('the detector sees a whole write, a merge, a subcollection, a new id and a helper the way they are', () => {
  // A small module of its own, read the way src/ is.
  const file = 'src/__detector_fixture__.js';
  fixtures.set(file, `
    const THINGS = 'walkthroughSessions';
    const thingRef = (db, id) => doc(db, THINGS, id);
    // setDoc(doc(db, 'presence', id), {}) in a comment is not code
    export const a = () => setDoc(doc(db, 'presence', id), { x: 1 });
    export const b = () => setDoc(doc(db, 'presence', id), { x: 1 }, { merge: true });
    export const c = () => setDoc(doc(db, 'grades', id, 'scratchpads', id2), { x: 1 });
    export const d = () => setDoc(doc(collection(db, 'liveSpotlightRequests')), { x: 1 });
    export const e = (transaction) => transaction.set(thingRef(db, id), { x: 1 });
    export const f = () => setDoc(doc(db, 'settings', 'classSchedule'), {});
    export const g = () => writeSharedSetting(db, 'classPacing', { x: 1 });
    export const h = () => writeSharedSetting(db, 'classPacing', { x: 1 }, { merge: true });
    export const i = () => setDoc(sharedSettingRef(db, 'disciplineForm'), { x: 1 });
    export const j = () => writeSharedSetting(db, 'notASharedSetting', { x: 1 });
  `);
  files.push(file);
  try {
    const unresolved = findWholeWrites().filter((entry) => entry.file === file && entry.unresolved).map((entry) => entry.unresolved);
    assert.deepEqual(unresolved, ["sharedSettingRef(db, 'notASharedSetting'): 'notASharedSetting' is not a shared settings document"]);
    const mine = findWholeWrites().filter((entry) => entry.file === file && !entry.unresolved).map((entry) => [entry.collection, entry.verdict]);
    assert.deepEqual(mine, [['presence', 'whole'], ['grades/*/scratchpads', 'subcollection'], ['liveSpotlightRequests', 'new id'], ['walkthroughSessions', 'whole'], ['settings', 'not a district\'s'], ['settings', 'not a district\'s'], ['disciplineStatus', 'not a district\'s']]);
  } finally {
    files.splice(files.indexOf(file), 1);
    fixtures.delete(file);
    sourceCache.delete(file);
  }
});
