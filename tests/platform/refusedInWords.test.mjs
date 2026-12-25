import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { refusedInWords } from '../../src/app/teacher/refusedInWords.js';
import { TEACHER_ERROR_GENERIC, teacherErrorSentence } from '../../src/platform/teacher/teacherErrorWords.js';

const raised = (name, code, message) => Object.assign(new Error(message), { name, code });

test('a refused control says what the other teacher screens say', () => {
  const refused = raised('FirebaseError', 'permission-denied', 'Missing or insufficient permissions.');
  assert.equal(refusedInWords(refused), TEACHER_ERROR_GENERIC);
  const dropped = raised('FirebaseError', 'unavailable', 'The connection was lost.');
  assert.equal(refusedInWords(dropped), teacherErrorSentence(dropped));
  assert.match(refusedInWords(dropped), /Check the Wi-Fi/);
  assert.equal(refusedInWords(new TypeError('x.map is not a function')), TEACHER_ERROR_GENERIC);
});

test('a sentence MathMaster wrote is kept', () => {
  assert.equal(refusedInWords(new Error('This class has no meeting on that day.')), 'This class has no meeting on that day.');
});

test('a server failure with no words of its own is not called a Wi-Fi problem', () => {
  for (const bare of [raised('FirebaseError', 'functions/internal', 'internal'), raised('FirebaseError', 'internal', 'INTERNAL'), raised('FirebaseError', 'internal', '')]) {
    assert.equal(refusedInWords(bare), TEACHER_ERROR_GENERIC);
    assert.equal(refusedInWords(bare), teacherErrorSentence(bare));
  }
  // With words of its own, those words.
  const worded = raised('FirebaseError', 'functions/internal', 'The lesson was not saved.');
  assert.equal(refusedInWords(worded), teacherErrorSentence(worded));
  // Nothing at all to go by.
  assert.equal(refusedInWords(undefined), teacherErrorSentence(undefined));
});

test('no class, attendance, delete, library or Path control shows the error\'s own text', () => {
  for (const name of ['assignmentDelete', 'assignmentLibrary', 'attendanceExtension', 'classSettings', 'dolClass', 'pathPacing', 'warmupSection']) {
    const text = readFileSync(new URL(`../../src/app/teacher/controls/${name}Controls.js`, import.meta.url), 'utf8');
    // Anywhere in the file: a pop-up's list is put together lines before it shows. What is kept in a record is not shown.
    const shown = text.replace('error: String(reconciliationError?.message || reconciliationError).slice(0, 300),', '');
    assert.doesNotMatch(shown, /(?:error|reason|err)\b\??\.message/i, name);
    assert.match(text, /refusedInWords\(error\)/, name);
  }
});
