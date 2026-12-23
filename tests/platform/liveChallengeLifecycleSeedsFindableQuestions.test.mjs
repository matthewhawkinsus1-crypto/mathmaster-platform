// THE LIFECYCLE TEST SEEDS BANK QUESTIONS THE SERVER CAN FIND.
//
// tests/integration/liveChallengeLifecycle.test.mjs, run alone, failed six of
// ten: "The secure Algebra I bank needs at least 3 usable questions". It had
// seeded three ACT questions, which carry no courseId, and the server looks a
// mixed Algebra I game's questions up by courseId. CI was green only because
// every file in tests/integration shares one emulator, and other files seed
// Algebra I questions (tests/integration/support/challengeBankCandidates.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  pickChallengeCandidates, seedBankItems, serverFindsForCourse, storesUnchanged,
} from '../integration/support/challengeBankCandidates.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test("the server's course lookup returns only a question that carries the course and is not retired", () => {
  assert.equal(serverFindsForCourse({ id: 'a', courseId: 'algebra1' }, 'algebra1'), true);
  assert.equal(serverFindsForCourse({ id: 'a', courseId: 'algebra1', active: true }, 'algebra1'), true);
  assert.equal(serverFindsForCourse({ id: 'a' }, 'algebra1'), false, 'no course on the question: where(courseId ==) never returns it');
  assert.equal(serverFindsForCourse({ id: 'a', courseId: null }, 'algebra1'), false);
  assert.equal(serverFindsForCourse({ id: 'a', courseId: 'algebra2' }, 'algebra1'), false);
  assert.equal(serverFindsForCourse({ id: 'a', courseId: 'algebra1', active: false }, 'algebra1'), false);
  assert.equal(serverFindsForCourse(null, 'algebra1'), false);
});

test('a question is stored unchanged only with no array directly inside an array', () => {
  assert.equal(storesUnchanged({ id: 'a', options: ['1', '2'], spec: { rows: [{ cells: [1, 2] }] } }), true);
  assert.equal(storesUnchanged({ id: 'a', rows: [[1, 2], [3, 4]] }), false);
  assert.equal(storesUnchanged({ id: 'a', spec: { table: { rows: [['x', 'y']] } } }), false);
  assert.equal(storesUnchanged({ id: 'a', list: [{ inner: [[1]] }] }), false);
  assert.equal(storesUnchanged({ id: 'a', gone: undefined }), false, 'Firestore refuses undefined too');
  assert.equal(storesUnchanged({ id: 'a', nothing: null, zero: 0, empty: [] }), true);
});

test('the trap is still there: the first seed questions, in file order, carry no course', () => {
  const items = seedBankItems(repo);
  assert.ok(items.length > 1000, `${items.length} seed questions`);
  assert.equal(items[0].courseId, undefined, 'the ACT bank is read first and its questions name no course');
  assert.match(String(items[0].id), /^mm_act_/, 'files are read in name order, the ACT bank first');
  assert.ok(items.some((item) => item.courseId === 'algebra1'));
});

const fakes = {
  mathPath: {
    instantiateQuestion: async (item) => (item.broken ? null : { question: item }),
    buildIssuePlan: async (question) => ({ issuable: question.issuable !== false }),
  },
  challenge: { liveChallengeEligible: (question) => question.eligible !== false },
};

test('the picker takes the first questions that pass every gate, in order, and stops at the count', async () => {
  const items = [
    { id: 'no-course' },
    { id: 'other-course', courseId: 'algebra2' },
    { id: 'retired', courseId: 'algebra1', active: false },
    { id: 'nested', courseId: 'algebra1', rows: [[1]] },
    { id: 'broken', courseId: 'algebra1', broken: true },
    { id: 'not-eligible', courseId: 'algebra1', eligible: false },
    { id: 'not-issuable', courseId: 'algebra1', issuable: false },
    { id: 'first', courseId: 'algebra1' },
    { id: 'second', courseId: 'algebra1' },
    { id: 'third', courseId: 'algebra1' },
    { id: 'fourth', courseId: 'algebra1' },
  ];
  assert.deepEqual((await pickChallengeCandidates({ items, ...fakes, courseId: 'algebra1', count: 3 })).map((item) => item.id), ['first', 'second', 'third']);
  assert.deepEqual((await pickChallengeCandidates({ items, ...fakes, courseId: 'algebra2', count: 3 })).map((item) => item.id), ['other-course']);
  assert.deepEqual(await pickChallengeCandidates({ items: items.slice(0, 7), ...fakes }), [], 'too few is reported as too few, not padded');
});

test('from the real seeds it picks three Algebra I questions the server finds and Firestore stores', async () => {
  const require = createRequire(import.meta.url);
  const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
  const challenge = await import(path.join(repo, 'functions/shared/liveChallenge.mjs'));
  const picked = await pickChallengeCandidates({ items: seedBankItems(repo), mathPath, challenge, courseId: 'algebra1', count: 3 });
  assert.equal(picked.length, 3);
  for (const item of picked) {
    assert.equal(item.courseId, 'algebra1', item.id);
    assert.notEqual(item.active, false, item.id);
    assert.equal(storesUnchanged(item), true, item.id);
    assert.equal(challenge.liveChallengeEligible(item), true, `${item.id}: eligible as stored, which is what the server judges`);
  }
  assert.equal(new Set(picked.map((item) => item.id)).size, 3);
});

test('the lifecycle test seeds through the picker and checks its seeds as the server asks', () => {
  const source = readFileSync(path.join(repo, 'tests/integration/liveChallengeLifecycle.test.mjs'), 'utf8');
  assert.match(source, /^import \{ pickChallengeCandidates, seedBankItems \} from '\.\/support\/challengeBankCandidates\.mjs';$/m);
  assert.match(source, /const candidates = await pickChallengeCandidates\(\{ items: seedBankItems\(repo\), mathPath, challenge, courseId: 'algebra1', count: 3 \}\);\nassert\.equal\(candidates\.length, 3, 'three challenge candidates are required'\);/);
  assert.match(source, /db\.collection\('pathQuestionBank'\)\.where\('courseId', '==', 'algebra1'\)\.get\(\)/);
  assert.match(source, /assert\.deepEqual\(candidates\.map\(\(item\) => item\.id\)\.filter\(\(id\) => !offered\.has\(id\)\), \[\], /);
  // A question with no course is no longer read as Algebra I.
  assert.doesNotMatch(source, /item\.courseId \|\| 'algebra1'/);
  // The game it creates is the mixed Algebra I one the lookup serves.
  assert.match(source, /courseId: 'algebra1', standardCode: 'mixed', roundCount: 3/);
});
