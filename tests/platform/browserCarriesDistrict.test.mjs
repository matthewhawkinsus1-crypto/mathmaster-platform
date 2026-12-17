// THE BROWSER CARRIES ITS DISTRICT (docs/plans/2026-12-10-browser-carries-district-design.md,
// sections 3 and 4; the break rehearsal's KG8, KG10 and KG12).
//
// Every place the browser creates, or saves whole, a district's top-level
// record asks the one switch, BROWSER_CARRIES_DISTRICT
// (src/platform/district/browserCarriesDistrict.js), which the build turns
// into the constant globalThis.__BROWSER_CARRIES_DISTRICT__ (vite.config.js):
//
//   a record held in a variable:  `ON ? db.withCallerDistrict(record) : record`
//   a record written out:         `{ ...the fields, ...(ON ? db.callerDistrictField() : null) }`
//
// Off, as shipped, both are exactly today's code once built (the switch folds,
// the minifier drops `...null`): every write byte for byte today's, and not
// one first-load byte (measured with npm run budget:exact). On, the record
// gains `district` from the caller's own token, and nothing at all when the
// token carries none. The helpers ride on `db`, which every write already
// holds, so no store imports anything new.
//
// SITES is the list, read by hand from the design's section 3 and re-searched
// in src/ (2026-12-13): 22 writes, 17 collections, 16 files; 23 writes since
// Duplicate writes its copy's lab definitions in the copy's batch (2026-12-14). The test fails
// when a site stops asking the switch, when a write anywhere else starts
// (records under a roster row and the shared settings documents must never
// carry a district: noDistrictKey and the exact-key lists of the rules), or
// when a new create or whole save to one of the 17 collections appears.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BROWSER_CARRIES_DISTRICT, carryCallerDistrict, withDistrict } from '../../src/platform/district/browserCarriesDistrict.js';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const raw = (file) => fs.readFileSync(path.join(repoRoot, file), 'utf8');
const read = (file) => executableSource(raw(file));

const ON = 'globalThis\\.__BROWSER_CARRIES_DISTRICT__';
/** A record held in a variable: `ON ? db.withCallerDistrict(x) : x`. */
const held = (call, record) => new RegExp(`${call}${ON} \\? db\\.withCallerDistrict\\(${record}\\) : ${record}[),]`);
/** A record written out: its last field spreads the caller's district. */
const written = (call, last) => new RegExp(`${call}[\\s\\S]{0,1200}?${last}\\s*\\.\\.\\.\\(${ON} \\? db\\.callerDistrictField\\(\\) : null\\),?\\s*\\}`);

/** [collection, file, the write as it must read, does it wait for the token (an async write)]. */
export const SITES = Object.freeze([
  ['assignments', 'src/app/teacher/workspaceAssignmentActions.js', held('publishBatch\\.set\\(assignmentRef, ', 'payload'), true],
  ['modelingLabDefinitions', 'src/app/teacher/workspaceAssignmentActions.js', written("publishBatch\\.set\\(doc\\(db, 'modelingLabDefinitions', labId\\), \\{", 'updatedAt: new Date\\(\\),'), true],
  ['assignments', 'src/app/teacher/workspaceAssignmentActions.js', written('batch\\.set\\(assignmentRef, \\{', 'createdAt: new Date\\(\\),'), true],
  // Duplicate's lab definitions, in the copy's batch (privateLabDefinitions.js, decision 74).
  ['modelingLabDefinitions', 'src/app/teacher/workspaceAssignmentActions.js', written("batch\\.set\\(doc\\(db, 'modelingLabDefinitions', labId\\), \\{", 'updatedAt: new Date\\(\\),'), true],
  ['walkthroughSessions', 'src/App.jsx', written("setDoc\\(doc\\(db, 'walkthroughSessions', liveTeachingSession\\.sessionId\\), \\{", '\\.\\.\\.liveTeachingSession, updatedAt,'), false],
  ['walkthroughSessions', 'src/App.jsx', written("const writeEnd = \\(\\) => setDoc\\(doc\\(db, 'walkthroughSessions', liveTeachingSession\\.sessionId\\), \\{", '\\.\\.\\.liveTeachingSession, active: false, updatedAt: Date\\.now\\(\\),'), true],
  ['presence', 'src/App.jsx', written('setDoc\\(presenceRef, \\{', 'updatedAt: Date\\.now\\(\\),'), false],
  ['walkthroughSessions', 'src/app/teacher/teacherPreviewNavigation.js', written("setDoc\\(doc\\(db, 'walkthroughSessions', sessionId\\), \\{", '\\.\\.\\.saved, active: false, updatedAt: Date\\.now\\(\\),'), true],
  ['studentResponseCheckpoints', 'src/app/student/studentOutbox.js', written("transaction\\.set\\(doc\\(db, 'studentResponseCheckpoints', action\\.payload\\.documentId\\), \\{", "status: 'active',"), true],
  ['studentWorkspaceDrafts', 'src/platform/persistence/workspaceDraftStore.js', written('transaction\\.set\\(reference, \\{', 'updatedAt: serverTimestamp\\(\\),'), true],
  ['studentWorkspaceDrafts', 'src/platform/recovery/recoveryAnswerDraftStore.js', written('transaction\\.set\\(reference, \\{', '\\.\\.\\.merged, updatedAt: serverTimestamp\\(\\),'), true],
  ['askTeacherQuestions', 'src/platform/supports/askTeacherStore.js', held('await setDoc\\(doc\\(db, TEACHER_QUESTION_COLLECTION, built\\.id\\), ', 'built\\.data'), true],
  ['helpAcknowledgements', 'src/platform/supports/askTeacherStore.js', held('await setDoc\\(helpAcknowledgementRef\\(db, studentId\\), ', 'data'), true],
  ['liveSpotlightFrames', 'src/app/student/useStudentSpotlight.js', written('publish: \\(frame\\) => setDoc\\(frameRef, \\{', 'updatedAt: serverTimestamp\\(\\),'), false],
  ['teacherPreferences', 'src/platform/classroom/teacherTopicStyle.js', written('return setDoc\\(teacherPreferencesRef\\(db, uid\\), \\{', 'classroomTopicStyle: style, updatedAt: serverTimestamp\\(\\),'), false],
  ['liveSpotlightRequests', 'src/components/teacher/LiveClassMonitor.jsx', written('await setDoc\\(requestRef, \\{', 'expiresAt: Timestamp\\.fromMillis\\(Date\\.now\\(\\) \\+ SPOTLIGHT_REQUEST_TTL_MS\\),'), true],
  ['parentContactLogs', 'src/platform/teacher/parentContactStore.js', held('const ref = await addDoc\\(collection\\(db, PARENT_CONTACT_COLLECTION\\), ', 'payload'), true],
  ['parentContactLogs', 'src/platform/teacher/parentContactStore.js', held('const ref = await addDoc\\(collection\\(db, PARENT_CONTACT_COLLECTION\\), ', 'payload'), true],
  ['studentSupportEvents', 'src/platform/teacher/studentSupportStore.js', held('const ref = await addDoc\\(collection\\(db, STUDENT_SUPPORT_COLLECTION\\), ', 'payload'), true],
  ['assignmentAuthoringDrafts', 'src/platform/preflight/incompleteAssignmentDraftStore.js', held('const ref = await addDoc\\(draftCollection\\(\\), ', 'record'), true],
  ['assignmentReviewScreenshots', 'src/platform/preflight/teacherReviewScreenshotStore.js', held('await setDoc\\(screenshotRef\\(id\\), ', 'document'), true],
  ['pathHistory', 'src/platform/path/pathStore.js', written('await setDoc\\(doc\\(db, HISTORY_COLLECTION, studentId\\), \\{', 'studentId, events,'), true],
  ['assignmentQuestionReviews', 'src/platform/preflight/assignmentQuestionReviewStore.js', held('await setDoc\\(ref, ', 'record'), true],
]);

/**
 * The waits for the token, per file: one before each async write (the two draft stores also wait in their held-draft
 * transaction), and one before the end of a walkthrough, which no later write repairs (the lead, 2026-12-13).
 */
const WAITS = Object.freeze({
  'src/App.jsx': 1,
  'src/app/teacher/workspaceAssignmentActions.js': 2, 'src/app/teacher/teacherPreviewNavigation.js': 1, 'src/app/student/studentOutbox.js': 1,
  'src/platform/persistence/workspaceDraftStore.js': 2, 'src/platform/recovery/recoveryAnswerDraftStore.js': 2, 'src/platform/supports/askTeacherStore.js': 2,
  'src/components/teacher/LiveClassMonitor.jsx': 1, 'src/platform/teacher/parentContactStore.js': 2, 'src/platform/teacher/studentSupportStore.js': 1,
  'src/platform/preflight/incompleteAssignmentDraftStore.js': 1, 'src/platform/preflight/teacherReviewScreenshotStore.js': 1, 'src/platform/path/pathStore.js': 1,
  'src/platform/preflight/assignmentQuestionReviewStore.js': 1,
});

const COLLECTIONS = Object.freeze([...new Set(SITES.map(([collection]) => collection))].sort());

const sourceFilesUnder = (dir, found = []) => {
  for (const entry of fs.readdirSync(path.join(repoRoot, dir), { withFileTypes: true })) {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) sourceFilesUnder(relative, found);
    else if (/\.(js|jsx|mjs)$/.test(entry.name)) found.push(relative);
  }
  return found;
};

/**
 * A browser: a Firestore `db` wired as src/firebase.js wires it (carryCallerDistrict), and a stand-in for its Auth
 * whose signed-in user and token the test sets (`signIn(district)`, `refresh(district)`, `signOut()`, `failRead()`);
 * each returns a function that answers the token read, so the test decides when it is read.
 */
const aBrowser = () => {
  const auth = { currentUser: null };
  let listener = null;
  const db = carryCallerDistrict({}, auth, (watched, next) => { assert.equal(watched, auth); listener = next; });
  const tokenChange = (user, claims, fails = false) => {
    auth.currentUser = user;
    let answer = () => {};
    if (user) user.getIdTokenResult = () => new Promise((resolve, reject) => { answer = () => (fails ? reject(new Error('offline')) : resolve({ claims })); });
    listener(user);
    return () => answer();
  };
  let users = 0;
  return {
    db,
    signIn: (district) => { users += 1; return tokenChange({ uid: `u${users}` }, { district }); },
    refresh: (district) => tokenChange(auth.currentUser, { district }),
    failRead: () => { users += 1; return tokenChange({ uid: `u${users}` }, {}, true); },
    signOut: () => tokenChange(null),
  };
};
const settle = () => new Promise((resolve) => { setImmediate(resolve); });
/** What each site writes, for a record, as the two forms compute it. */
const heldWrite = (db, on, record) => (on ? db.withCallerDistrict(record) : record);
const writtenWrite = (db, on, fields) => ({ ...fields, ...(on ? db.callerDistrictField() : null) });

test('the switch is off as shipped, the build defines its constant from it, and in node it reads off', () => {
  assert.equal(BROWSER_CARRIES_DISTRICT, false);
  assert.match(raw('vite.config.js'), /import \{ BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT \} from '\.\/src\/platform\/district\/browserCarriesDistrict\.js'/);
  assert.match(raw('vite.config.js'), /define: \{\s*'globalThis\.__BROWSER_CARRIES_DISTRICT__': JSON\.stringify\(BROWSER_CARRIES_DISTRICT\),\s*'globalThis\.__QUERIES_ASK_BY_DISTRICT__'/);
  assert.equal(globalThis.__BROWSER_CARRIES_DISTRICT__, undefined, 'nothing defines it in node: every site reads it as off');
});

test('off, each site writes exactly today\'s record, whatever the token says; on, the same record plus the token\'s district', async () => {
  const record = { studentId: 's1', updatedAt: 1 };
  const browser = aBrowser();
  browser.signIn('district-a')();
  await settle();
  assert.equal(heldWrite(browser.db, false, record), record, 'off: the very same object');
  assert.deepEqual(writtenWrite(browser.db, false, record), record, 'off: the very same fields');
  assert.deepEqual(Object.keys(writtenWrite(browser.db, false, record)), Object.keys(record), 'off: no key added, in the same order');
  assert.deepEqual(heldWrite(browser.db, true, record), { ...record, district: 'district-a' });
  assert.deepEqual(writtenWrite(browser.db, true, record), { ...record, district: 'district-a' });
  browser.signIn(undefined)();
  await settle();
  assert.equal(heldWrite(browser.db, true, record), record, 'on, no district on the token: the same object');
  assert.deepEqual(writtenWrite(browser.db, true, record), record, 'on, no district on the token: no field');
  for (const notOne of ['', 7, {}, ['district-a']]) {
    browser.signIn(notOne)();
    // eslint-disable-next-line no-await-in-loop
    await settle();
    assert.equal(heldWrite(browser.db, true, record), record, `on, with ${JSON.stringify(notOne)} on the token: never a guess`);
    assert.equal(browser.db.callerDistrictField(), null);
  }
});

test('withDistrict adds exactly `district` and changes nothing else; anything but a non-empty text adds nothing', () => {
  const record = Object.freeze({ studentId: 's1', updatedAt: 1, nested: { a: 1 } });
  assert.deepEqual(withDistrict(record, 'district-a'), { ...record, district: 'district-a' });
  for (const none of [null, undefined, '', 0, false, {}, ['district-a']]) assert.equal(withDistrict(record, none), record);
});

test('an async write waits until the token is read; another user carries nothing until theirs is; a refresh keeps carrying', async () => {
  const browser = aBrowser();
  let ready = false;
  const waiting = browser.db.callerDistrictReady().then(() => { ready = true; });
  await settle();
  assert.equal(ready, false, 'not before the first token');
  const read = browser.signIn('district-a');
  await settle();
  assert.equal(ready, false, 'not before the token is read');
  assert.equal(browser.db.callerDistrictField(), null);
  read();
  await waiting;
  assert.deepEqual(browser.db.callerDistrictField(), { district: 'district-a' }, 'and then it carries the district');
  await browser.db.callerDistrictReady();
  const refreshed = browser.refresh('district-a');
  assert.deepEqual(browser.db.callerDistrictField(), { district: 'district-a' }, 'the same user\'s token refreshed: still carried while it is read');
  let waited = false;
  await browser.db.callerDistrictReady().then(() => { waited = true; });
  assert.equal(waited, true, 'and nothing waits for it');
  refreshed();
  await settle();
  assert.deepEqual(browser.db.callerDistrictField(), { district: 'district-a' });
  const another = browser.signIn('district-b');
  assert.equal(browser.db.callerDistrictField(), null, 'another user carries nothing until their token is read');
  const again = browser.db.callerDistrictReady();
  another();
  await again;
  assert.deepEqual(browser.db.callerDistrictField(), { district: 'district-b' });
  browser.signOut();
  await browser.db.callerDistrictReady();
  assert.equal(browser.db.callerDistrictField(), null, 'signed out: nothing, and nothing waits');
  browser.failRead()();
  await browser.db.callerDistrictReady();
  assert.equal(browser.db.callerDistrictField(), null, 'a token that cannot be read: nothing, and nothing left waiting');
});

test('a token read for a user who has since signed out or changed is ignored; each browser keeps its own token', async () => {
  const browser = aBrowser();
  const late = browser.signIn('district-a');
  browser.signIn('district-b')();
  await settle();
  late();
  await settle();
  assert.deepEqual(browser.db.callerDistrictField(), { district: 'district-b' }, 'the first user\'s late answer is dropped');
  const other = aBrowser();
  other.signIn('district-a')();
  await settle();
  assert.deepEqual([browser.db.callerDistrictField(), other.db.callerDistrictField()], [{ district: 'district-b' }, { district: 'district-a' }]);
});

test('the switch\'s module imports nothing and runs nothing when it loads; only firebase.js and the build config import it', () => {
  const source = read('src/platform/district/browserCarriesDistrict.js');
  assert.doesNotMatch(source, /^\s*import\b/m, 'it imports nothing');
  const topLevel = source.split('\n').filter((line) => /^\S/.test(line) && !/^[/}*]/.test(line));
  assert.deepEqual(topLevel.map((line) => line.replace(/ =.*$/, '')), [
    'export const BROWSER_CARRIES_DISTRICT', 'export const QUERIES_ASK_BY_DISTRICT', 'export const withDistrict', 'export const carryCallerDistrict',
  ], 'two constants and two arrow functions: no call runs when it loads');
  const importers = sourceFilesUnder('src').filter((file) => file !== 'src/platform/district/browserCarriesDistrict.js' && /(?:\bfrom|\bimport\s*\()\s*['"][^'"]*browserCarriesDistrict(?:\.js)?['"]/.test(read(file)));
  // (Sites name the module in comments: an import, static or dynamic, is what counts.)
  assert.deepEqual(importers, ['src/firebase.js'], 'no store imports it: the helpers ride on db');
  assert.match(read('src/firebase.js'), /\nif \(globalThis\.__BROWSER_CARRIES_DISTRICT__ \|\| globalThis\.__QUERIES_ASK_BY_DISTRICT__\) carryCallerDistrict\(db, auth, onIdTokenChanged, where\);\n/,
    'the helpers are hung on db, and the token followed, only while a district switch is on');
  assert.equal((read('src/firebase.js').match(/carryCallerDistrict|onIdTokenChanged/g) || []).length, 4, 'imported once each, used once');
  assert.doesNotMatch(read('src/auth/AuthProvider.jsx'), /browserCarriesDistrict|__BROWSER_CARRIES_DISTRICT__/, 'never from AuthProvider.jsx');
  // Outside src/: the build's config, and the readiness script, which reads the constant for the scheduled jobs'
  // rule (the module's own comment names both).
  const importsIt = (file) => /(?:\bfrom|\bimport\s*\()\s*['"][^'"]*browserCarriesDistrict(?:\.js)?['"]/.test(read(file));
  const outside = ['functions', 'scripts'].flatMap((dir) => sourceFilesUnder(dir)).filter((file) => !file.includes('/node_modules/') && importsIt(file));
  assert.deepEqual(outside, ['scripts/lib/districtReadiness.mjs'], 'outside src/ and the build config, only the readiness script imports it');
  assert.ok(importsIt('vite.config.js'), 'the build config');
  assert.match(raw('src/platform/district/browserCarriesDistrict.js'), /scripts\/lib\/districtReadiness\.mjs/, 'the module\'s comment names the readiness script');
});

test('every create or whole save of the 17 collections asks the switch, in one of its two forms', () => {
  assert.equal(SITES.length, 23);
  assert.equal(COLLECTIONS.length, 17);
  assert.equal(new Set(SITES.map(([, file]) => file)).size, 16);
  for (const [collection, file, pattern] of SITES) assert.match(read(file), pattern, `${file} (${collection})`);
});

test('every async write waits for the token first, and nothing else waits', () => {
  const waits = /if \(globalThis\.__BROWSER_CARRIES_DISTRICT__\) await db\.callerDistrictReady\(\);/g;
  const then = /globalThis\.__BROWSER_CARRIES_DISTRICT__ \? db\.callerDistrictReady\(\)\.then\((?:\(\) => runTransaction\(db, update\)\) : runTransaction\(db, update\)|writeEnd\) : writeEnd\(\))/g;
  const found = {};
  for (const file of sourceFilesUnder('src')) {
    const source = read(file);
    const count = (source.match(waits) || []).length + (source.match(then) || []).length;
    if (count) found[file] = count;
  }
  assert.deepEqual(found, WAITS);
  const waitingFiles = Object.keys(WAITS).sort();
  assert.deepEqual([...new Set(SITES.filter(([, , , waitsForToken]) => waitsForToken).map(([, file]) => file))].sort(), waitingFiles, 'a file waits exactly when one of its writes does');
  // App.jsx holds both kinds: the end of a walkthrough waits; its sync, presence and nothing else there does.
  assert.match(read('src/App.jsx'), /const writeEnd = \(\) => setDoc\(doc\(db, 'walkthroughSessions', liveTeachingSession\.sessionId\), \{[\s\S]{0,400}?\(globalThis\.__BROWSER_CARRIES_DISTRICT__ \? db\.callerDistrictReady\(\)\.then\(writeEnd\) : writeEnd\(\)\)\s*\.catch\(/);
});

test('nothing else in src/ asks the switch: no roster sub-record and no shared settings document carries a district', () => {
  const expected = {};
  for (const [, file] of SITES) expected[file] = (expected[file] || 0) + 1;
  const found = {};
  for (const file of sourceFilesUnder('src')) {
    const count = (read(file).match(/globalThis\.__BROWSER_CARRIES_DISTRICT__ \? db\.(?:withCallerDistrict|callerDistrictField)\(/g) || []).length;
    if (count) found[file] = count;
  }
  assert.deepEqual(found, expected);
});

/** The text of a call, from its name to its closing parenthesis (strings and template literals skipped). */
const callText = (source, start) => {
  let depth = 0;
  for (let index = source.indexOf('(', start); index < source.length; index += 1) {
    const char = source[index];
    if (char === '\'' || char === '"' || char === '`') {
      for (index += 1; index < source.length && source[index] !== char; index += source[index] === '\\' ? 2 : 1);
    } else if (char === '(') depth += 1;
    else if (char === ')') {
      depth -= 1;
      if (depth === 0) return source.slice(start, index + 1);
    }
  }
  return source.slice(start);
};

test('a new create or whole save naming one of the 17 collections is not missed', () => {
  // [pattern, only in this file (when a name is too common to read alone)].
  const NAMES = {
    assignments: [/'assignments'/, [/\bassignmentRef\b/, 'src/app/teacher/workspaceAssignmentActions.js']], modelingLabDefinitions: [/'modelingLabDefinitions'/],
    walkthroughSessions: [/'walkthroughSessions'/], studentResponseCheckpoints: [/'studentResponseCheckpoints'/], presence: [/\bpresenceRef\b/],
    studentWorkspaceDrafts: [[/\breference\b/, 'src/platform/persistence/workspaceDraftStore.js'], [/\breference\b/, 'src/platform/recovery/recoveryAnswerDraftStore.js']],
    askTeacherQuestions: [/TEACHER_QUESTION_COLLECTION/], helpAcknowledgements: [/helpAcknowledgementRef\(/], liveSpotlightFrames: [/\bframeRef\b/],
    teacherPreferences: [/teacherPreferencesRef\(/], liveSpotlightRequests: [/\brequestRef\b/], parentContactLogs: [/PARENT_CONTACT_COLLECTION/],
    studentSupportEvents: [/STUDENT_SUPPORT_COLLECTION/], assignmentAuthoringDrafts: [/draftCollection\(\)/], assignmentReviewScreenshots: [/screenshotRef\(/],
    pathHistory: [/HISTORY_COLLECTION/], assignmentQuestionReviews: [[/setDoc\(ref, /, 'src/platform/preflight/assignmentQuestionReviewStore.js']],
  };
  const WRITE = /\b(?:addDoc|setDoc|(?:transaction|publishBatch|batch|tx)\.set)\(/g;
  const unwired = [];
  let seen = 0;
  for (const file of sourceFilesUnder('src')) {
    const source = read(file);
    for (const match of source.matchAll(WRITE)) {
      const call = callText(source, match.index);
      const head = call.split('\n')[0];
      const named = (entry) => (Array.isArray(entry) ? entry[1] === file && entry[0].test(head) : entry.test(head));
      if (!Object.values(NAMES).some((patterns) => patterns.some(named))) continue;
      seen += 1;
      if (!/globalThis\.__BROWSER_CARRIES_DISTRICT__ \? db\.(?:withCallerDistrict|callerDistrictField)\(/.test(call)) unwired.push(`${file}: ${head.slice(0, 120)}`);
    }
  }
  assert.deepEqual(unwired, [], 'a create or whole save of a district\'s top-level record that does not ask the switch');
  assert.equal(seen, 23, 'the detector finds the 23 writes');
});
