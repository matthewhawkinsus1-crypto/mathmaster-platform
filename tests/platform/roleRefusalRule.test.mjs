// The rule the request-wrapper proofs hold every callable to
// (tests/platform/helpers/wrappedFunctionsProof.mjs; the lead, 2026-12-11): a
// caller refused for their role touches nothing. The rule itself, and its
// exceptions list, checked here; each proof applies it to every case it runs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

import { ROLE_REFUSAL_EXCEPTIONS, refusedForRole, roleRefusalBreach, staleRoleRefusalExceptions } from './helpers/wrappedFunctionsProof.mjs';

const NOTHING = { reads: 0, writes: 0, auth: 0, network: 0 };
const refused = (code) => ({ failed: { code } });

test('who must be refused for their role: anyone but the root administrator for an administrator-only callable; no sign-in for any', () => {
  assert.equal(refusedForRole('saveClass', 'teacher'), true);
  assert.equal(refusedForRole('saveClass', 'student of the class'), true);
  assert.equal(refusedForRole('saveClass', 'root administrator'), false);
  assert.equal(refusedForRole('saveClass', 'root administrator, unknown district'), false);
  assert.equal(refusedForRole('listGoogleCourses', 'teacher'), false, 'a teacher callable: by relationship, not role');
  assert.equal(refusedForRole('listGoogleCourses', 'no sign-in'), true);
});

test('a refusal that touches nothing keeps the rule; anything else breaks it, by kind', () => {
  assert.equal(roleRefusalBreach({ name: 'saveClass', caller: 'teacher', outcome: refused('permission-denied'), touched: NOTHING }), null);
  assert.equal(roleRefusalBreach({ name: 'saveClass', caller: 'no sign-in', outcome: refused('unauthenticated'), touched: NOTHING }), null);
  assert.equal(roleRefusalBreach({ name: 'listGoogleCourses', caller: 'teacher', outcome: { answered: {} }, touched: { ...NOTHING, reads: 3 } }), null, 'not a role refusal at all');
  for (const touch of ['reads', 'writes', 'auth', 'network']) {
    assert.equal(roleRefusalBreach({ name: 'saveClass', caller: 'teacher', outcome: refused('permission-denied'), touched: { ...NOTHING, [touch]: 1 } })?.kind, 'touches first', touch);
  }
  assert.equal(roleRefusalBreach({ name: 'saveClass', caller: 'teacher', outcome: { answered: {} }, touched: NOTHING })?.kind, 'answers');
  assert.equal(roleRefusalBreach({ name: 'saveClass', caller: 'teacher', outcome: refused('invalid-argument'), touched: NOTHING })?.kind, 'input first');
  assert.equal(roleRefusalBreach({ name: 'saveClass', caller: 'teacher', outcome: refused('permission-denied'), touched: { ...NOTHING, reads: null } })?.kind, 'touches first', 'a database that does not count is not "nothing touched"');
});

test('an exception that no longer occurs is stale; one that still does is not', () => {
  const seen = new Map([['platformBuildInfo', new Set(['answers'])], ['getAssignmentByLaunchId', new Set(['answers'])], ['saveClass', new Set()]]);
  assert.deepEqual(staleRoleRefusalExceptions(seen), ['getAssignmentByLaunchId: input first']);
});

test('every exception names a deployed callable, says why, and allows only the three kinds', () => {
  const source = readdirSync('functions').filter((file) => file.endsWith('.js')).map((file) => readFileSync(`functions/${file}`, 'utf8')).join('\n');
  for (const [name, { allows, reason }] of Object.entries(ROLE_REFUSAL_EXCEPTIONS)) {
    assert.match(source, new RegExp(`^exports\\.${name} = onCall\\(`, 'm'), `${name} is a deployed callable`);
    assert.ok(reason.length > 20, `${name} says why`);
    assert.ok(allows.length && allows.every((kind) => ['answers', 'touches first', 'input first'].includes(kind)), name);
  }
});
