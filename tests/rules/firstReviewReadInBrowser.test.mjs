// A TEACHER'S FIRST REVIEW, as the browser reads and saves it
// (src/platform/preflight/assignmentQuestionReviewStore.js): the by-id read of a
// review that does not exist may be refused, and the teacher's own list, which
// the rules allow, says whether there is one. Against the rules in force and
// the district draft (switch off, and enforced).
// The emulator only, made-up project ids, synthetic identities.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { register } from 'node:module';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const CASES = [['firestore.rules', false], ['firestore.rules.district-draft', false], ['firestore.rules.district-draft', true]];

// THE THREE CALLERS, through the store's own load and save, on the real rules:
// the review panel's opening (TeacherQuestionReviewPanel.jsx reads the review
// and the assignment together, so one refusal loses both), the Repair Center's
// opening (AssignmentQuestionEditor.jsx), and a save. Only src/firebase.js is
// swapped, for the emulator's signed-in client, so no live project is loaded.
register(`data:text/javascript,${encodeURIComponent(`
export async function resolve(specifier, context, next) {
  const store = /assignmentQuestionReviewStore\\.js\\?case=(\\d+)$/.exec(context.parentURL || '');
  return store && specifier.endsWith('/firebase.js')
    ? { shortCircuit: true, url: 'data:text/javascript,export const { db, auth } = globalThis.__reviewClients[' + store[1] + '];' }
    : next(specifier, context);
}`)}`);
globalThis.__reviewClients = [];

for (const [index, [file, enforced]] of CASES.entries()) {
  test(`${file}${enforced ? ', enforced' : ''}: the review panel opens, the Repair Center opens and the first note saves`, async (t) => {
    const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
    const env = await initializeTestEnvironment({
      projectId: `demo-first-review-callers-${index}`,
      firestore: { rules: await readFile(new URL(`../../${file}`, import.meta.url), 'utf8'), host, port: Number(port) },
    });
    t.after(() => env.cleanup());
    await env.clearFirestore();
    await env.withSecurityRulesDisabled(async (context) => {
      const seed = context.firestore();
      if (enforced) await setDoc(doc(seed, 'platformFlags/districtTenancy'), { enforced: true });
      for (const id of ['a', 'b']) await setDoc(doc(seed, 'assignments', id), { title: `Lesson ${id}`, district: 'tx-desoto' });
      await setDoc(doc(seed, 'assignmentQuestionReviews', 't-1__planted'), { ownerUid: 't-2', assignmentId: 'planted', teacherReviewContext: { flags: [{ note: 'theirs' }] }, district: 'tx-desoto' });
      await setDoc(doc(seed, 'assignmentQuestionReviews', 't-1__elsewhere'), { ownerUid: 't-1', assignmentId: 'elsewhere', teacherReviewContext: { flags: [{ note: 'mine' }] }, district: 'tx-other' });
    });
    const db = env.authenticatedContext('t-1', { role: 'teacher', email: 't1@example.test', district: 'tx-desoto' }).firestore();
    Object.assign(db, { callerDistrictReady: async () => {}, withCallerDistrict: (record) => ({ ...record, district: 'tx-desoto' }) });
    globalThis.__reviewClients[index] = { db, auth: { currentUser: { uid: 't-1', email: 't1@example.test' } } };
    const before = globalThis.__BROWSER_CARRIES_DISTRICT__;
    globalThis.__BROWSER_CARRIES_DISTRICT__ = true;
    t.after(() => { globalThis.__BROWSER_CARRIES_DISTRICT__ = before; });
    const { loadAssignmentTeacherReviewContext: load, saveAssignmentTeacherReviewContext: save } = await import(`../../src/platform/preflight/assignmentQuestionReviewStore.js?case=${index}`);

    await t.test('the review panel: the review and the assignment, together', async () => {
      const [context, assignment] = await Promise.all([load('a'), getDoc(doc(db, 'assignments', 'a'))]);
      assert.deepEqual(context.flags, []);
      assert.equal(assignment.data().title, 'Lesson a');
    });
    await t.test('the Repair Center: the review alone', async () => { assert.deepEqual((await load('b')).flags, []); });
    await t.test('a save with no review yet, then a later one that keeps when it began', async () => {
      await save('a', { flags: [{ note: 'first' }] });
      const ref = doc(db, 'assignmentQuestionReviews', 't-1__a');
      const { createdAt } = (await getDoc(ref)).data();
      await save('a', { flags: [{ note: 'second' }] });
      const stored = (await getDoc(ref)).data();
      assert.equal(stored.createdAt, createdAt);
      assert.deepEqual((await load('a')).flags, [{ note: 'second' }]);
    });
    await t.test('a record of someone else under the teacher\'s id is neither shown nor saved over', async () => {
      await assert.rejects(save('planted', { flags: [] }), { code: 'permission-denied' });
      await env.withSecurityRulesDisabled(async (context) => {
        assert.equal((await getDoc(doc(context.firestore(), 'assignmentQuestionReviews', 't-1__planted'))).data().ownerUid, 't-2');
      });
    });
    await t.test('the teacher\'s own notes, stamped with another district: shown, or an error, never none', async () => {
      if (enforced) await assert.rejects(load('elsewhere'), { code: 'permission-denied' });
      else assert.deepEqual((await load('elsewhere')).flags, [{ note: 'mine' }]);
    });
  });
}

test('every screen that reads a review does it through the store, and these are the two that open one', async () => {
  const files = (await readdir(new URL('../../src/', import.meta.url), { recursive: true })).filter((name) => /\.jsx?$/.test(name));
  const naming = { store: [], loads: [] };
  for (const name of files) {
    const text = await readFile(new URL(`../../src/${name}`, import.meta.url), 'utf8');
    if (/['"]assignmentQuestionReviews['"]|ASSIGNMENT_QUESTION_REVIEWS_COLLECTION/.test(text)) naming.store.push(name);
    if (/\bloadAssignmentTeacherReviewContext\(assignmentId\)/.test(text)) naming.loads.push(name);
  }
  assert.deepEqual(naming.store, ['platform/preflight/assignmentQuestionReviewStore.js']);
  assert.deepEqual(naming.loads.sort(), ['AssignmentQuestionEditor.jsx', 'components/teacher/TeacherQuestionReviewPanel.jsx'], 'a new screen that opens a review: add its case above');
});
