// Secure Test questions stay out of practice and live games: the rule, the
// window it leaves for practice, and that every reader asks it. The real
// callables are driven in tests/integration/myPathJourney/testQuestionsApart.test.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { executableSource, region } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const { isTestOnlyQuestion, practiceBankWindow } = require('../../functions/lib/testOnlyQuestions.js');
const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));

test('only a question that says it is for a Test is one', () => {
  for (const activityRole of ['test', 'Test', ' TEST ']) assert.equal(isTestOnlyQuestion({ activityRole }), true, activityRole);
  for (const question of [{ activityRole: 'practice' }, { activityRole: '' }, { activityRole: null }, {}, null, undefined, { activityRole: 'testing' }]) {
    assert.equal(isTestOnlyQuestion(question), false, JSON.stringify(question));
  }
});

/** A bank query over `roles`, counting its reads. */
const bankOf = (roles) => {
  const docs = roles.map((activityRole, id) => ({ id, data: () => ({ activityRole }) }));
  const reads = [];
  const from = (start) => ({
    startAfter: (snapshot) => from(snapshot.id + 1),
    limit: (size) => ({ get: async () => { reads.push(size); return { docs: docs.slice(start, start + size) }; } }),
  });
  return { query: from(0), reads };
};
const windowOf = async (roles, size) => {
  const { query, reads } = bankOf(roles);
  return { ids: (await practiceBankWindow(query, size)).map((entry) => entry.id), reads };
};
const P = 'practice';
const T = 'test';

test('the window holds the first practice questions in order, reading on only past Test ones', async () => {
  assert.deepEqual(await windowOf([P, P, P, P], 3), { ids: [0, 1, 2], reads: [3] }, 'none: the one read a plain limit makes');
  assert.deepEqual(await windowOf([P, P], 3), { ids: [0, 1], reads: [3] }, 'fewer than asked');
  assert.deepEqual(await windowOf([], 3), { ids: [], reads: [3] });
  assert.deepEqual((await windowOf([T, T, T, T, P, T, P, P, P], 3)).ids, [4, 6, 7]);
  assert.deepEqual((await windowOf([T, T, T], 3)).ids, [], 'it ends when the bank does');
});

const path = read('functions/mathPathFunctions.js');
const live = read('functions/liveChallengeFunctions.js');

test('My Math Path asks at the one gate every bank read passes, and before its window is full', () => {
  const gate = region(path, 'function pathQuestionMatchesFramework(', '\n}\n', 'the gate');
  assert.match(gate, /^function pathQuestionMatchesFramework\([^\n]*\n\s*if \(isTestOnlyQuestion\(question\)\) return false;/);
  assert.equal(path.match(/practiceBankWindow\(db\.collection\("pathQuestionBank"\)/g).length, 3, 'starting, the release check, the next question');
});

test('Live Challenge asks when it draws and whenever it reads a question by its id', () => {
  assert.match(region(live, 'async function loadChallengeCandidates(', '\n}\n', 'the draw'), /\.filter\(\(question\) => !isTestOnlyQuestion\(question\)\)/);
  // One reader by id, so building, progress, grading and the dry run cannot drift apart.
  assert.equal(live.match(/collection\("pathQuestionBank"\)\.doc\(/g).length, 1);
  assert.match(region(live, 'async function readChallengeBankQuestion(', '\n}\n', 'the reader'), /return question && !isTestOnlyQuestion\(question\) \? question : null;/);
  assert.equal(live.match(/await readChallengeBankQuestion\(db, questionId\)/g).length, 4);
});

test('the teacher\'s Path simulator shows none either, by the same rule', () => {
  const simulator = read('src/platform/path/pathBankSimulationService.js');
  assert.match(simulator, /String\(entry\?\.activityRole \?\? ''\)\.trim\(\)\.toLowerCase\(\) === 'test'/);
  assert.match(region(simulator, 'const loadActivePathBank = async () => {', '};', 'the loader'), /\.filter\(\(entry\) => !isTestOnlyQuestion\(entry\)\)/);
});

test('every secure Test family in this repository says so, and no practice question does', () => {
  const documents = (file) => { const parsed = JSON.parse(readFileSync(new URL(`../../functions/seeds/${file}`, import.meta.url), 'utf8')); return Array.isArray(parsed) ? parsed : parsed.documents; };
  const secure = ['algebra1_district_dol2', 'algebra2_honors_polynomials_radicals_test'].flatMap((name) => documents(`secureAssessments/${name}.json`));
  assert.equal(secure.length, 45);
  assert.ok(secure.every(isTestOnlyQuestion));
  assert.equal(['algebra1', 'algebra2'].flatMap((name) => documents(`pathQuestionBank/${name}_pathQuestionBank_seed.json`)).some(isTestOnlyQuestion), false);
});

test('the administrator\'s screen looks first, and removes only the number it was given', () => {
  const service = executableSource(readFileSync(new URL('../../src/platform/path/pathCoverageService.js', import.meta.url), 'utf8'));
  assert.match(service, /'removeTestQuestionsFromPathBank'\);\s*return \(await call\(removeCount === null \? \{\} : \{ removeCount \}\)\)/);
  const screen = executableSource(readFileSync(new URL('../../src/components/teacher/PathCoverageAudit.jsx', import.meta.url), 'utf8'));
  assert.match(screen, /onClick=\{\(\) => testQuestionsInBank\(\)\}[^>]*>Look for Test questions</);
  assert.match(screen, /testQuestions\?\.removable > 0 && !testQuestions\.removed && \(\s*<button[\s\S]{0,120}onClick=\{\(\) => testQuestionsInBank\(testQuestions\.removable\)\}/);
  assert.equal(screen.match(/testQuestionsInBank\(/g).length, 2, 'nothing else on the screen removes');
});
