// THE RULES-CHANGE WORK LIST READS THE RULES RIGHT (no emulator).
//
// docs/plans/2026-12-10-rules-change-worklist.md is measured by running the
// isolation matrix against copies of firestore.rules, held in memory, with a
// district check added inside one helper or on chosen allow statements
// (tests/rules/helpers/districtRulesWorklist.mjs; scripts/rules-change-worklist.mjs).
// Those copies are only as good as the reading of the rules behind them: the
// right line for each allow statement, the right operations, the check put
// around the whole condition and not half of it. This holds that reading,
// on a made-up rules file and on the real one.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  RECORD_AWARE_HELPERS, STAND_IN, allowStatements, blankComments, helpersReached, ruleFunctions, withAllowConjunct, withHelperConjunct,
} from '../rules/helpers/districtRulesWorklist.mjs';

const RULES_TEXT = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');

const TINY = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    /* a comment
       over two lines */
    function teacher() { return request.auth.token.get('role', '') == 'teacher'; }
    function ownsThis() {
      let mine = request.auth.uid;
      return teacher() && resource.data.ownerUid == mine;
    }
    match /notes/{id} {
      allow read: if ownsThis() || teacher();
      allow create, update: if teacher(); // trailing comment
      allow delete: if false;
      match /pages/{pageId} {
        allow read, write: if ownsThis();
      }
    }
  }
}`;

test('every allow statement is found with its own line, path and operations', () => {
  const found = allowStatements(TINY).map(({ line, path, ops, grants }) => ({ line, path, ops, grants }));
  assert.deepEqual(found, [
    { line: 12, path: 'notes', ops: ['get', 'list'], grants: true },
    { line: 13, path: 'notes', ops: ['create', 'update'], grants: true },
    { line: 14, path: 'notes', ops: ['delete'], grants: false },
    { line: 16, path: 'notes/pages', ops: ['get', 'list', 'create', 'update', 'delete'], grants: true },
  ]);
  assert.equal(blankComments(TINY).split('\n').length, TINY.split('\n').length, 'blanking comments keeps every line');
});

test('the helpers a condition reaches include the ones its helpers call', () => {
  const functions = ruleFunctions(TINY);
  assert.deepEqual(Object.keys(functions), ['teacher', 'ownsThis']);
  assert.deepEqual(helpersReached('ownsThis()', functions), { direct: ['ownsThis'], all: ['ownsThis', 'teacher'] });
});

test('a helper\'s whole result is and-ed with the check, and nothing else changes', () => {
  const changed = withHelperConjunct(TINY, 'ownsThis');
  assert.match(changed, new RegExp(String.raw`return \(teacher\(\) && resource\.data\.ownerUid == mine\) && \(${STAND_IN.replace(/[().'|]/g, '\\$&')}\);`));
  assert.match(changed, /let mine = request\.auth\.uid;/);
  assert.equal(changed.replace(` && (${STAND_IN})`, '').replace('return (teacher() && resource.data.ownerUid == mine)', 'return teacher() && resource.data.ownerUid == mine'), TINY);
  assert.throws(() => withHelperConjunct(TINY, 'nobody'), /no helper nobody/);
});

test('an allow statement\'s whole condition is and-ed with the check, at the lines asked for and no other', () => {
  const changed = withAllowConjunct(TINY, [12, 16]);
  assert.match(changed, /allow read: if \(ownsThis\(\) \|\| teacher\(\)\) && \(request\.auth/);
  assert.match(changed, /allow read, write: if \(ownsThis\(\)\) && \(request\.auth/);
  assert.match(changed, /allow create, update: if teacher\(\); \/\/ trailing comment/);
  assert.throws(() => withAllowConjunct(TINY, [14]), /no granting allow statement at line\(s\) 14/);
});

test('on the real rules: the lines are the rules\' own, and every record-aware helper exists', () => {
  const statements = allowStatements(RULES_TEXT);
  const lines = RULES_TEXT.split('\n');
  for (const { line } of statements) assert.match(lines[line - 1], /\ballow\s/, `line ${line} holds an allow`);
  assert.ok(statements.length > 200 && statements.filter(({ grants }) => grants).length > 100);
  const assignmentsGet = statements.find(({ path, ops }) => path === 'assignments' && ops.includes('get'));
  // Since the rules promotion the statement's whole condition is district-checked, so it opens `if (signedIn() && (`.
  assert.match(lines[assignmentsGet.line - 1], /allow get: if \(?signedIn\(\)/);
  const functions = ruleFunctions(RULES_TEXT);
  for (const name of Object.keys(RECORD_AWARE_HELPERS)) assert.ok(functions[name], `firestore.rules still has ${name}`);
  // Each can take the check without the rules text breaking apart.
  for (const name of Object.keys(RECORD_AWARE_HELPERS)) {
    const changed = withHelperConjunct(RULES_TEXT, name);
    assert.equal(changed.length, RULES_TEXT.length + ` && (${STAND_IN})`.length + 2, `${name} gained exactly the check`);
  }
});
