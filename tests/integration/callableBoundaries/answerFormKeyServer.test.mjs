/*
 * THE SERVER REFUSES A NEW OR CHANGED KEY WRITTEN OUTSIDE ITS BOX'S FORM
 * (SERVER-KEY-FORM-CHECK; answerForm, the owner's Q51 and Q52).
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * commitTeacherQuestionRepair, commitFullAssignmentRepair,
 * createAssignmentContentVersion and seedPathQuestionBank, signed in for real
 * and called over the real protocol, on a real lesson stored as the app
 * stores it (answerFormKeyFixture.mjs). For each:
 * - a stored key that predates the rule, resent unchanged: accepted;
 * - a new key outside its box's form: refused in plain words, and nothing is
 *   written anywhere in the project;
 * - a changed key in its form: accepted;
 * - the box's setting itself new, its stored key unchanged: refused, saying
 *   the box now asks for the form;
 * - the check unable to load: refused with "Nothing was changed: …", and
 *   nothing is written (it never goes on unchecked).
 * With no answerForm in the call, each is as before:
 * answerFormKeyServerUnchanged.test.mjs. Synthetic identities only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { installTouchCounter, startCounting, stopCounting } from '../callableIsolation/touchCounter.mjs';
import {
  FORM_QUESTION, ROOT_ADMIN_EMAIL, formSeedItem, fullAudit, questionOf, reworded, storedLesson, withFormKey,
} from './answerFormKeyFixture.mjs';

const { NOTHING_CHANGED, adminAuth, changesBetween, db, projectSnapshot, refusalOf, repo, shutdown, signedIn } = await import('./callableHost.mjs');
const requireFromFunctions = createRequire(`${repo}/functions/package.json`);
// The same module the hosted functions loaded (one module cache).
const gate = requireFromFunctions(`${repo}/functions/lib/answerFormKeyGate.js`);
const { compilePathRecordForStorage } = requireFromFunctions(`${repo}/functions/lib/pathFirestoreShape.js`);

const EMAILS = ['answer-form-server.teacher@example.test', ROOT_ADMIN_EMAIL];
let teacher;
let administrator;
let made = 0;

const removeAccounts = () => Promise.all(EMAILS.map((email) => adminAuth.getUserByEmail(email).then((user) => adminAuth.deleteUser(user.uid), () => null)));

before(async () => {
  installTouchCounter(repo);
  await removeAccounts();
  teacher = await signedIn({ label: 'answer-form-server-teacher', email: EMAILS[0], claims: { role: 'teacher' } });
  administrator = await signedIn({ label: 'answer-form-server-administrator', email: EMAILS[1], claims: { role: 'teacher', admin: true, rootAdmin: true } });
});

after(async () => {
  gate.setAnswerFormKeyCheckImporterForTests(null);
  const paths = [...(await projectSnapshot()).keys()]
    .filter((path) => /^(assignments|assignmentRepairAudits|assignmentRepairHistory|assignmentVersionEvents|assignmentPlatformIssues|pathQuestionBank|adminAuditLog)\//.test(path));
  await Promise.all(paths.map((path) => db.doc(path).delete()));
  await removeAccounts();
  await shutdown();
});

// --- the stored lessons --------------------------------------------------------------

/** Question 7's first form box holds `key` as stored (a key that predates the rule), its setting kept or taken off. */
const storeLesson = async ({ key = null, setting = true } = {}) => {
  made += 1;
  const id = `answer-form-server-${made}`;
  const stored = storedLesson((questions) => {
    const field = questions.find((question) => question.questionId === FORM_QUESTION).answerFields[1];
    if (key !== null) field.answer = key;
    if (!setting) delete field.answerForm;
  });
  await db.collection('assignments').doc(id).set(stored);
  return { id, stored };
};
/** The question as stored, with its setting put back on the first form box. */
const withSetting = (question) => ({
  ...question,
  answerFields: question.answerFields.map((field, index) => (index === 1 ? { ...field, answerForm: 'complexStandardForm' } : field)),
});

/** Each callable: send `question` (Question 7) as the replacement for the stored lesson `id`. */
const CALLABLES = {
  commitTeacherQuestionRepair: async ({ id }, question) => {
    const replacements = [{ questionId: FORM_QUESTION, question }];
    const preview = await teacher.call('previewTeacherQuestionRepair', { assignmentId: id, baseRevision: 1, replacements });
    return () => teacher.call('commitTeacherQuestionRepair', { assignmentId: id, baseRevision: 1, expectedPlanHash: preview.planHash, replacements });
  },
  commitFullAssignmentRepair: async ({ id, stored }, question) => () => administrator.call('commitFullAssignmentRepair', fullAudit(id, stored, [{ questionId: FORM_QUESTION, question }])),
  createAssignmentContentVersion: async ({ id, stored }, question) => () => administrator.call('createAssignmentContentVersion', fullAudit(id, stored, [{ questionId: FORM_QUESTION, question }])),
};
const accepted = {
  commitTeacherQuestionRepair: (answer) => assert.equal(answer.applied, true),
  commitFullAssignmentRepair: (answer) => assert.deepEqual(answer.changedQuestionIds, [FORM_QUESTION]),
  createAssignmentContentVersion: (answer) => assert.ok(answer.contentVersion >= 2),
};

/** Call, and say what came back and what the project shows changed. */
const sent = async (call) => {
  const before_ = await projectSnapshot();
  let answer = null;
  const refused = await refusalOf(call().then((value) => { answer = value; }));
  return { answer, refused, changes: changesBetween(before_, await projectSnapshot()) };
};

const FOUR = 'Question a2r1-p-7 · √(−{{p}}) =: the answer key "4+1-9i" is not written as a complex number in standard form, a + bi, which this box asks for. Write the key that way, or take the setting off this box, then send it again.';
const NOW = 'Question a2r1-p-7 · √(−{{p}}) =: this box now asks for a complex number in standard form, a + bi, and its answer key "5+1-9i" is not written that way. Write the key that way, or take the setting off this box, then send it again.';

for (const [name, prepare] of Object.entries(CALLABLES)) {
  test(`${name}: a stored key that predates the rule, resent unchanged, is accepted`, async () => {
    const lesson = await storeLesson({ key: '5+1-9i' });
    const result = await sent(await prepare(lesson, reworded(questionOf(lesson.stored, FORM_QUESTION))));
    assert.equal(result.refused, null, result.refused?.message);
    accepted[name](result.answer);
  });

  test(`${name}: a new key outside its box's form is refused in plain words, and nothing is written`, async () => {
    const lesson = await storeLesson();
    const result = await sent(await prepare(lesson, withFormKey(questionOf(lesson.stored, FORM_QUESTION), '4+1-9i')));
    assert.equal(result.refused?.code, 'functions/invalid-argument');
    assert.equal(result.refused.message, `Nothing was changed.\n${FOUR}`);
    assert.doesNotMatch(result.refused.message, /answerForm|complexStandardForm/);
    assert.deepEqual(result.changes, NOTHING_CHANGED);
  });

  test(`${name}: a changed key written in its form is accepted`, async () => {
    const lesson = await storeLesson();
    const result = await sent(await prepare(lesson, withFormKey(questionOf(lesson.stored, FORM_QUESTION), '0+{{n}}i')));
    assert.equal(result.refused, null, result.refused?.message);
    accepted[name](result.answer);
  });

  test(`${name}: the box's setting itself new, its stored key unchanged: refused, saying the box now asks for the form`, async () => {
    const lesson = await storeLesson({ key: '5+1-9i', setting: false });
    const result = await sent(await prepare(lesson, withSetting(questionOf(lesson.stored, FORM_QUESTION))));
    assert.equal(result.refused?.code, 'functions/invalid-argument');
    assert.equal(result.refused.message, `Nothing was changed.\n${NOW}`);
    assert.deepEqual(result.changes, NOTHING_CHANGED);
  });

  test(`${name}: the check unable to load refuses the call, and nothing is written`, async () => {
    const lesson = await storeLesson();
    const call = await prepare(lesson, withFormKey(questionOf(lesson.stored, FORM_QUESTION), '0+{{n}}i'));
    gate.setAnswerFormKeyCheckImporterForTests(() => Promise.reject(new Error('The check could not be fetched.')));
    try {
      const result = await sent(call);
      assert.equal(result.refused?.code, 'functions/unavailable');
      assert.equal(result.refused.message, 'Nothing was changed: MathMaster could not load the check for answer keys written in a set form. Try again.');
      assert.deepEqual(result.changes, NOTHING_CHANGED);
    } finally {
      gate.setAnswerFormKeyCheckImporterForTests(null);
    }
  });
}

test('commitTeacherQuestionRepair: the details beside the sentence name the box and the setting, for a client to use', async () => {
  const lesson = await storeLesson();
  const replacements = [{ questionId: FORM_QUESTION, question: withFormKey(questionOf(lesson.stored, FORM_QUESTION), '4+1-9i') }];
  const preview = await teacher.call('previewTeacherQuestionRepair', { assignmentId: lesson.id, baseRevision: 1, replacements });
  let details = null;
  try {
    await teacher.call('commitTeacherQuestionRepair', { assignmentId: lesson.id, baseRevision: 1, expectedPlanHash: preview.planHash, replacements });
  } catch (error) {
    ({ details } = error);
  }
  assert.deepEqual(details, {
    reason: 'answer-form-key',
    problems: [{ questionId: FORM_QUESTION, collection: 'answerFields', fieldId: 'rootPlus', key: '4+1-9i', answerForm: 'complexStandardForm', settingIsNew: false }],
  });
});

// --- the Path bank -----------------------------------------------------------------------

const MIXED = ['3/4', '0.75', '1/2', '5/8'];
const storeBankQuestion = async (item) => {
  const { id, ...fields } = compilePathRecordForStorage({ ...item, active: true }).document;
  await db.collection('pathQuestionBank').doc(id).set(fields);
};
/** Seed, counting what the functions read and wrote. */
const seeded = async (items) => {
  const before_ = await projectSnapshot();
  let answer = null;
  startCounting({});
  const refused = await refusalOf(administrator.call('seedPathQuestionBank', { items, dryRun: false }).then((value) => { answer = value; }));
  const touches = await stopCounting();
  return { answer, refused, touches, changes: changesBetween(before_, await projectSnapshot()) };
};

test('seedPathQuestionBank: a new template out of form on some of the issue plan\'s seats is refused, naming the question and a drawn value; nothing is written', async () => {
  const result = await seeded([formSeedItem('answer-form-seed-mixed', MIXED)]);
  assert.equal(result.refused, null);
  assert.equal(result.answer.imported, false);
  assert.deepEqual(result.answer.rejected.map((entry) => [entry.id, entry.reason]), [['answer-form-seed-mixed', 'answer_form_key']]);
  assert.match(result.answer.rejected[0].detail, /^Question answer-form-seed-mixed · Answer: the answer key "\{\{v\}\}" gives "0\.75", which is not written as a fraction, as this box asks\. Write the key so every version comes out in that form, or take the setting off this box\.$/);
  assert.deepEqual(result.changes, NOTHING_CHANGED);
  assert.equal(result.touches.writes, 0);
  // The one read the check adds, for the one question that carries the setting.
  assert.equal(result.touches.reads, 1);
});

test('seedPathQuestionBank: the stored question resent unchanged is accepted though its key predates the rule; changed, it is refused', async () => {
  const stored = formSeedItem('answer-form-seed-stored', ['0.75']);
  await storeBankQuestion(stored);
  const unchanged = await seeded([stored]);
  assert.equal(unchanged.refused, null);
  assert.equal(unchanged.answer.imported, true, JSON.stringify(unchanged.answer.rejected));
  const changed = await seeded([{ ...stored, responseFields: [{ ...stored.responseFields[0], expected: '({{v}})' }] }]);
  assert.equal(changed.answer.imported, false);
  assert.equal(changed.answer.rejected[0].reason, 'answer_form_key');
  assert.deepEqual(changed.changes, NOTHING_CHANGED);
});

test('seedPathQuestionBank: a template in form on every seat is accepted and written', async () => {
  const result = await seeded([formSeedItem('answer-form-seed-good', ['3/4', '1/2'])]);
  assert.equal(result.answer.imported, true, JSON.stringify(result.answer.rejected));
  assert.ok(result.changes.added.includes('pathQuestionBank/answer-form-seed-good'));
});

test('seedPathQuestionBank: the check unable to load refuses the import, and nothing is written', async () => {
  gate.setAnswerFormKeyCheckImporterForTests(() => Promise.reject(new Error('The check could not be fetched.')));
  try {
    const result = await seeded([formSeedItem('answer-form-seed-offline', ['3/4'])]);
    assert.equal(result.refused?.code, 'functions/unavailable');
    assert.equal(result.refused.message, 'Nothing was changed: MathMaster could not load the check for answer keys written in a set form. Try again.');
    assert.deepEqual(result.changes, NOTHING_CHANGED);
    assert.equal(result.touches.writes, 0);
  } finally {
    gate.setAnswerFormKeyCheckImporterForTests(null);
  }
});
