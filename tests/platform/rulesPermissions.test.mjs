// EVERY PERMISSION IN THE DATABASE RULES IS IN THE SORTED TABLE.
//
// docs/plans/2026-12-10-rules-permissions-sorted.md sorts every `allow` in
// firestore.rules into owner-tied and role-wide piles, which decides how many
// browser queries must ask by district (priorities item 10). It is generated
// by scripts/list-rules-permissions.mjs (read-only; logic in
// scripts/lib/rulesPermissions.mjs).
//
// WHEN THIS FAILS on a change of yours, you added, removed or moved an
// `allow` in firestore.rules. Regenerate the table:
//   node scripts/list-rules-permissions.mjs
// and paste its output between the document's "generated:rules-permissions"
// markers. If the new permission lands in the role-wide pile, say so to the
// lead: it may be one more browser query that must ask by district.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DISTRICT_CHECK_HELPERS,
  KINDS,
  browserQuerySites,
  parseRules,
  permissionKey,
  sortPermissions,
} from '../../scripts/lib/rulesPermissions.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (path) => readFileSync(resolve(repoRoot, path), 'utf8');

const DOCUMENT = 'docs/plans/2026-12-10-rules-permissions-sorted.md';

/** The `path operations` keys of the document's "Every permission" table. */
const documentKeys = (documentText) => {
  const start = documentText.indexOf('<!-- generated:rules-permissions:start -->');
  const end = documentText.indexOf('<!-- generated:rules-permissions:end -->');
  assert.ok(start >= 0 && end > start, 'the document has its generated markers');
  const section = documentText.slice(documentText.indexOf('### Every permission', start), end);
  return section.split('\n')
    .map((line) => /^\|\s*\d+\s*\|\s*\d+\s*\|\s*`([^`]*)`\s*\|\s*([a-z, ]+?)\s*\|/.exec(line))
    .filter(Boolean)
    .map(([, path, operations]) => `${path} ${operations.split(',').map((op) => op.trim()).join(',')}`);
};

const multiset = (keys) => keys.reduce((counts, key) => counts.set(key, (counts.get(key) || 0) + 1), new Map());

const differences = (rulesKeys, docKeys) => {
  const want = multiset(rulesKeys);
  const have = multiset(docKeys);
  const missing = [...want].filter(([key, n]) => (have.get(key) || 0) < n).map(([key]) => key);
  const extra = [...have].filter(([key, n]) => (want.get(key) || 0) < n).map(([key]) => key);
  return { missing, extra };
};

test('every allow in firestore.rules is in the document table, and nothing else is', () => {
  const rulesKeys = sortPermissions(read('firestore.rules')).map(permissionKey);
  const docKeys = documentKeys(read(DOCUMENT));
  const { missing, extra } = differences(rulesKeys, docKeys);
  assert.deepEqual(missing, [], `In firestore.rules but not in ${DOCUMENT}: regenerate the table.`);
  assert.deepEqual(extra, [], `In ${DOCUMENT} but no longer in firestore.rules: regenerate the table.`);
  assert.ok(rulesKeys.length > 100, 'the parser found the rules file\'s permissions');
});

test('a gained or lost allow is reported', () => {
  const rules = read('firestore.rules');
  const docKeys = documentKeys(read(DOCUMENT));
  const gained = rules.replace('match /settings/{docId} {', 'match /settings/{docId} {\n      allow list: if teacher();');
  assert.notEqual(gained, rules);
  assert.deepEqual(differences(sortPermissions(gained).map(permissionKey), docKeys).missing, ['/settings/{docId} list']);
  const lost = docKeys.slice(1);
  assert.equal(differences(sortPermissions(rules).map(permissionKey), lost).missing.length, 1);
});

const RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function teacher() { return signedIn() && request.auth.token.get('role', '') == 'teacher'; }
    function rootAdmin() { return teacher() && request.auth.token.get('rootAdmin', false) == true; }
    function ownsStudent(studentId) {
      return signedIn() && request.auth.token.get('studentId', '') == studentId;
    }
    function teachesRow(studentId) {
      // a helper that calls another, with a { brace } and a ; in a comment
      let row = get(/databases/$(database)/documents/grades/$(studentId)).data;
      return teacher() && row.get('assignedTeacherEmail', null) == request.auth.token.email;
    }
    match /closed/{id} { allow read, write: if false; }
    match /grades/{studentId} {
      allow get: if ownsStudent(studentId) || teachesRow(studentId);
      allow update: if rootAdmin() || ownsStudent(studentId);
      match /notes/{noteId} {
        allow list: if resource == null ? teacher() : ownsStudent(resource.data.studentId);
      }
    }
    match /library/{itemId} {
      allow read: if teacher();
      allow create: if signedIn() && request.resource.data.title is string;
    }
    match /public/{id} {
      allow get: if resource.data.visible == true;
    }
  }
}`;

test('the sort: nobody, owner-tied, role-wide, mixed, and both sides of a ternary', () => {
  const rows = sortPermissions(RULES);
  const by = (path, op) => rows.find((row) => row.path === path && row.operations.includes(op));
  assert.equal(rows.length, 7);
  assert.deepEqual(by('/closed/{id}', 'get').operations, ['get', 'list', 'create', 'update', 'delete']);
  assert.equal(by('/closed/{id}', 'get').kind, KINDS.NOBODY);
  assert.equal(by('/grades/{studentId}', 'get').kind, KINDS.OWNER_TIED, 'a student by id, a teacher through the row a helper reads');
  assert.equal(by('/grades/{studentId}', 'update').kind, KINDS.MIXED);
  assert.deepEqual(by('/grades/{studentId}', 'update').parts, ['admin', 'owner']);
  assert.equal(by('/grades/{studentId}/notes/{noteId}', 'list').kind, KINDS.OWNER_TIED, 'the absent-record side of the ternary counts with owner-tied');
  assert.deepEqual(by('/grades/{studentId}/notes/{noteId}', 'list').parts, ['absent-record', 'owner']);
  assert.equal(by('/library/{itemId}', 'list').kind, KINDS.ROLE_WIDE);
  assert.equal(by('/library/{itemId}', 'create').kind, KINDS.ROLE_WIDE);
  assert.deepEqual(by('/public/{id}', 'get').parts, ['open']);
  assert.ok(by('/public/{id}', 'get').borderline.length > 0, 'a permission that needs no sign-in is flagged');
});

test('a district check narrows a permission and is never read as another way in', () => {
  // The shape of the rules-enforcement draft's checks: a switch, and a record
  // not written yet that passes. Expanded, either would read as a way in.
  const withChecks = RULES
    .replace("function signedIn() {", `function districtEnforced() {
      let flag = /databases/$(database)/documents/platformFlags/districtTenancy;
      return exists(flag) && get(flag).data.get('enforced', false) == true;
    }
    function recordInCallerDistrict() {
      return !districtEnforced() || resource == null || resource.data.district == request.auth.token.get('district', '');
    }
    function signedIn() {`)
    .replace('allow read: if teacher();', 'allow read: if teacher() && recordInCallerDistrict();')
    .replace('allow update: if rootAdmin() || ownsStudent(studentId);', 'allow update: if (rootAdmin() || ownsStudent(studentId)) && recordInCallerDistrict();');
  assert.notEqual(withChecks, RULES);
  const kinds = (text) => sortPermissions(text).map((row) => `${permissionKey(row)} ${row.kind} ${row.parts.join('+')}`);
  assert.deepEqual(kinds(withChecks), kinds(RULES), 'the checks change no permission\'s kind or parts');
  // Without the rule, the check's own branches would be counted.
  const unaware = sortPermissions(withChecks.replace(/recordInCallerDistrict/g, 'inDistrictCheckUnderAnotherName'))
    .find((row) => row.path === '/library/{itemId}' && row.operations.includes('get'));
  assert.notEqual(unaware.kind, KINDS.ROLE_WIDE, 'an unrecognised check is expanded and changes the sort');
  assert.ok(DISTRICT_CHECK_HELPERS.includes('recordInCallerDistrict'));
});

test('helpers are found inside the match block that defines them, and an allow on a match line is read', () => {
  const { allows, functions } = parseRules(RULES);
  assert.equal(functions.length, 5);
  assert.equal(allows[0].path, '/databases/{database}/documents/closed/{id}');
  assert.equal(allows[0].granted, false);
});

test('browser query sites: direct names and constants, not writes, not comments', () => {
  const files = {
    'src/a.js': [
      "const snap = await getDocs(collection(db, 'library'));",
      "// getDocs(collection(db, 'library')) in a comment",
      "await addDoc(collection(db, 'library'), item);",
      "const ref = doc(collection(db, 'library'));",
      'onSnapshot(query(collection(db, LIBRARY), where("x", "==", 1)));',
      "collection(db, 'grades', id, 'notes'),",
      "collection(db, 'libraryArchive'),",
    ].join('\n'),
    'src/b.js': "export const LIBRARY = 'library';",
  };
  const sites = browserQuerySites('/library/{itemId}', files);
  assert.deepEqual(sites.map((s) => `${s.file}:${s.line}`), ['src/a.js:1', 'src/a.js:5']);
  assert.deepEqual(browserQuerySites('/grades/{studentId}/notes/{noteId}', files).map((s) => s.line), [6]);
  const shared = browserQuerySites('/library/{itemId}', { 'src/c.js': 'getDocs(collection(db, SHARED_LIBRARY));' }, { 'functions/shared/x.mjs': "export const SHARED_LIBRARY = 'library';" });
  assert.equal(shared.length, 1, 'a constant defined in functions/shared is resolved');
});
