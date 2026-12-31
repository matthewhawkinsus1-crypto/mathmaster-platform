// A top-level function declared twice in one file is a trap: the second wins,
// silently, and the first is dead code that reads as the live one. This held
// for requireClassTeacher in functionsCommon.js (two different bodies; every
// caller is written for the second). Remove the dead one, keep the behaviour
// and the wording of the live one, and catch the next redeclaration.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('no backend module declares the same top-level function twice', () => {
  const duplicates = [];
  for (const name of readdirSync(new URL('../../functions/', import.meta.url)).filter((file) => file.endsWith('.js'))) {
    const seen = new Map();
    for (const match of read(`functions/${name}`).matchAll(/^(?:async\s+)?function\s+([A-Za-z0-9_$]+)\s*\(/gm)) {
      seen.set(match[1], (seen.get(match[1]) || 0) + 1);
    }
    for (const [fn, count] of seen) if (count > 1) duplicates.push(`${name}: ${fn} x${count}`);
  }
  assert.deepEqual(duplicates, []);
});

test('requireClassTeacher is declared once, and keeps the behaviour and wording every caller was written for', async () => {
  const source = functionsDeclaration('requireClassTeacher');
  const run = async ({ email, teacherOfRecord, exists = true, root = 'root@school.test' }) => {
    const HttpsError = class extends Error { constructor(code, message) { super(message); this.code = code; } };
    const classSnapshot = { exists, data: () => ({ teacherOfRecord }) };
    const body = new Function('requireTeacher', 'getFirestore', 'CLASS_COLLECTION', 'HttpsError', 'callerEmail', 'authLib',
      `${source}\nreturn requireClassTeacher;`);
    const requireClassTeacher = body(
      async () => 'uid',
      () => ({ collection: () => ({ doc: () => ({ get: async () => classSnapshot }) }) }),
      'classes', HttpsError, () => email, { isRootAdminEmail: (value) => value === root },
    );
    try { return { ok: await requireClassTeacher({}, 'c1'), classSnapshot }; } catch (error) { return { error }; }
  };
  const teacher = await run({ email: 'teacher@school.test', teacherOfRecord: 'Teacher@School.test' });
  assert.equal(teacher.ok.classSnapshot, teacher.classSnapshot, 'returns { classSnapshot, email }: the grading callers destructure it');
  assert.equal(teacher.ok.email, 'teacher@school.test');
  assert.equal((await run({ email: 'root@school.test', teacherOfRecord: 'someone@else.test' })).ok.email, 'root@school.test', 'the root administrator passes');
  const wrong = await run({ email: 'other@school.test', teacherOfRecord: 'teacher@school.test' });
  assert.equal(wrong.error.code, 'permission-denied');
  assert.equal(wrong.error.message, 'Only the teacher of record for this class can review its persistence records.', 'the wording the three My Path callers show today');
  assert.equal((await run({ email: '', teacherOfRecord: 'teacher@school.test' })).error.code, 'permission-denied');
  const gone = await run({ email: 'teacher@school.test', teacherOfRecord: 'teacher@school.test', exists: false });
  assert.equal(gone.error.code, 'not-found');
  assert.equal(gone.error.message, 'That class no longer exists.');
  // The callers: the five in grading use what it returns (the last is getClassNotesProgress), the three in My Path only await it.
  const grading = read('functions/gradingFunctions.js');
  assert.match(grading, /const \{ email \} = await requireClassTeacher\(request, classId\);/);
  assert.equal((grading.match(/const \{ classSnapshot(?:, email)? \} = await requireClassTeacher\(request, classId\);/g) || []).length, 3);
  assert.equal((read('functions/mathPathFunctions.js').match(/await requireClassTeacher\(request, classId\);/g) || []).length, 3);
});
