import test from 'node:test';
import assert from 'node:assert/strict';
import { createPageRefusals, repeatedDraft } from '../support/realRulesPageRefusals.mjs';

const DRAFT = 'studentWorkspaceDrafts/910002__a-today';
const name = (path) => `projects/demo-x/databases/(default)/documents/${path}`;
const commit = (...paths) => JSON.stringify({ writes: paths.map((path) => ({ update: { name: name(path), fields: {} }, currentDocument: { exists: false } })) });
const said = (code, body, rpc = 'Commit') => `[2026-12-16T17:01:25.277Z]  @firebase/firestore: Firestore (12.17.0): RestConnection RPC '${rpc}' 0x78f8e815 failed with error:  {"code":"${code}","name":"FirebaseError"} url:  http://127.0.0.1:8181/v1/${name('')}:commit?key=emulator-only request: ${body}`;
const refusalsAfter = (text, ...answers) => {
  const page = createPageRefusals();
  answers.filter(({ before }) => before).forEach(({ body, status }) => page.answered(body, status));
  page.logged(text);
  answers.filter(({ before }) => !before).forEach(({ body, status }) => page.answered(body, status));
  return page.refusals.length;
};
const repeat = { body: commit(DRAFT), status: 409, before: true };
const saved = { body: commit(DRAFT), status: 200 };

test('a lesson draft that was already there, and was then saved, is not a refusal', () => {
  assert.equal(repeatedDraft(said('already-exists', commit(DRAFT))), DRAFT);
  assert.equal(refusalsAfter(said('already-exists', commit(DRAFT)), repeat, saved), 0);
});

test('a repeat that was never saved afterwards is still a refusal', () => {
  assert.equal(refusalsAfter(said('already-exists', commit(DRAFT)), repeat), 1);
  assert.equal(refusalsAfter(said('already-exists', commit(DRAFT)), repeat, { ...saved, body: commit('studentWorkspaceDrafts/910020__a-p5') }), 1, 'another student\'s save does not answer for it');
  assert.equal(refusalsAfter(said('already-exists', commit(DRAFT)), repeat, saved, { ...repeat, before: false }), 1, 'refused again at the end');
});

test('a journey waits for the second save of a repeated draft, and judges after it', async () => {
  const page = createPageRefusals();
  page.answered(commit(DRAFT), 409);
  page.logged(said('already-exists', commit(DRAFT)));
  assert.equal(page.refusals.length, 1, 'judged at once it would count');
  setTimeout(() => page.answered(commit(DRAFT), 200), 60);
  await page.settled(5000, 10);
  assert.equal(page.refusals.length, 0);
});

test('a draft that is never saved stays a refusal, when the wait has reached its limit', async () => {
  for (const later of [null, 409, 403]) {
    const page = createPageRefusals();
    page.answered(commit(DRAFT), 409);
    page.logged(said('already-exists', commit(DRAFT)));
    if (later) setTimeout(() => page.answered(commit(DRAFT), later), 20);
    const began = Date.now();
    await page.settled(120, 10);
    assert.ok(Date.now() - began >= 110, 'it waited to the limit');
    assert.equal(page.refusals.length, 1, `answered ${later ?? 'nothing'} afterwards`);
  }
});

test('the wait is for a repeated draft only: nothing else holds a journey up', async () => {
  for (const [what, page] of [['a clean page', createPageRefusals()], ['a rule\'s refusal', createPageRefusals()], ['another record repeated', createPageRefusals()]]) {
    if (what === 'a rule\'s refusal') { page.answered(commit(DRAFT), 403); page.logged(said('permission-denied', commit(DRAFT))); }
    if (what === 'another record repeated') { page.answered(commit('grades/910002'), 409); page.logged(said('already-exists', commit('grades/910002'))); }
    const began = Date.now();
    await page.settled(3000, 10);
    assert.ok(Date.now() - began < 1500, what);
    assert.equal(page.refusals.length, what === 'a clean page' ? 0 : 1, what);
  }
});

test('everything else is a refusal, saved afterwards or not', () => {
  const other = 'grades/910002';
  const answers = [repeat, saved, { body: commit(other), status: 200 }];
  for (const [what, text] of Object.entries({
    'the rules refuse the draft': said('permission-denied', commit(DRAFT)),
    'another record was already there': said('already-exists', commit(other)),
    'the commit writes another record too': said('already-exists', commit(DRAFT, other)),
    'a record under a draft': said('already-exists', commit(`${DRAFT}/more/one`)),
    'another request': said('already-exists', commit(DRAFT), 'BatchGetDocuments'),
    'a request cut short': said('already-exists', commit(DRAFT)).slice(0, -5),
    'a write that is not a save': said('already-exists', JSON.stringify({ writes: [{ delete: name(DRAFT) }] })),
    'the app\'s own words': 'MathMaster could not back up this workspace draft yet: FirebaseError: already-exists',
    'a rule that could not be evaluated': 'evaluation error at L12',
  })) assert.equal(refusalsAfter(text, ...answers), 1, what);
  assert.equal(refusalsAfter('all is well'), 0);
});
