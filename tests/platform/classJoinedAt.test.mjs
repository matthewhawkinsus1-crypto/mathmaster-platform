// WHEN A STUDENT JOINED THEIR CLASS (F2; the owner, 2026-12-12; the lead's list
// of writers). functions/shared/classModel.mjs classJoinFields, and the server
// paths that set or change a roster row's classId.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CLASS_JOINED_AT_FIELD, classJoinFields } from '../../functions/shared/classModel.mjs';

const NOW = Date.UTC(2026, 11, 2, 15);
const accounts = readFileSync(new URL('../../functions/accountsFunctions.js', import.meta.url), 'utf8');
const between = (text, from, to) => {
  const start = text.indexOf(from);
  assert.ok(start >= 0, `found ${from}`);
  const end = text.indexOf(to, start + from.length);
  return text.slice(start, end < 0 ? undefined : end);
};

test('placed in a class they were not in: stamped now; the same class or none: nothing', () => {
  assert.deepEqual(classJoinFields({ previousClassId: null, nextClassId: 'class-a', at: NOW }), { [CLASS_JOINED_AT_FIELD]: NOW });
  assert.deepEqual(classJoinFields({ previousClassId: 'class-a', nextClassId: 'class-b', at: NOW }), { classJoinedAt: NOW });
  assert.deepEqual(classJoinFields({ previousClassId: 'class-a', nextClassId: 'class-a', at: NOW }), {});
  assert.deepEqual(classJoinFields({ previousClassId: ' class-a ', nextClassId: 'class-a', at: NOW }), {}, 'the same class, however spaced');
  assert.deepEqual(classJoinFields({ previousClassId: 'class-a', nextClassId: null, at: NOW }), {}, 'taken out of a class: kept as it was');
  assert.deepEqual(classJoinFields({ previousClassId: null, nextClassId: '', at: NOW }), {});
  assert.throws(() => classJoinFields({ previousClassId: null, nextClassId: 'class-a' }), /at is required/);
});

test('the writers: a new account placed in a class and a move stamp it; the class restamp and the migration do not', () => {
  const create = between(accounts, 'exports.createStudentAccount =', '\nexports.');
  assert.match(create, /classJoinFields\(\{ previousClassId: null, nextClassId: membership\.classId, at: FieldValue\.serverTimestamp\(\) \}\)/);
  const move = between(accounts, 'exports.setStudentClass =', '\nexports.');
  assert.match(move, /classJoinFields\(\{ previousClassId: previous\.classId, nextClassId: classRecord\?\.classId, at: FieldValue\.serverTimestamp\(\) \}\)/);
  // saveClass rewrites period and teacher for the students already in the class: never their join.
  assert.doesNotMatch(between(accounts, 'exports.saveClass =', '\nexports.'), /classJoin/);
  // The period-to-class migration places the students already in a period: not a join.
  assert.doesNotMatch(between(accounts, 'exports.migrateClassesFromPeriods =', '\nexports.').replace(/\/\/[^\n]*/g, ''), /classJoin/);
  // Combining accounts: the kept account keeps its class, the retired one leaves it.
  assert.doesNotMatch(between(accounts, 'exports.combineStudentAccounts =', '\nexports.'), /classJoin/);
});
