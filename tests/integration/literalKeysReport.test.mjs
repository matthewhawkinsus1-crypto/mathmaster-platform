// The count of stored "solve for a letter" questions with no key
// (scripts/report-literal-questions-without-a-key.mjs), run as the command an
// operator types against a seeded Firestore emulator. Never a real project:
// the command itself takes only a demo- project while an emulator is set.
//
//   npm run test:challenge-finish    (globs tests/integration/*.test.mjs)
//
// Proven here: it pages through the Admin SDK, splits by district, prints
// counts and nothing else, and leaves every document as it was. What is
// counted is proven in tests/platform/literalKeysReport.test.mjs.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run this inside the Firestore emulator (npm run test:challenge-finish), never against a real project.');

// Its own demo- project, so another suite's lessons are never in its counts.
const PROJECT = 'demo-literal-keys';
const admin = createRequire(import.meta.url)(path.join(repo, 'functions/node_modules/firebase-admin'));
const app = admin.initializeApp({ projectId: PROJECT }, 'literal-keys-report-test');
const db = app.firestore();

const literal = (fields) => ({ type: 'literal', prompt: 'SECRET-PROMPT', questionId: 'SECRET-QUESTION', solveFor: 'w', ...fields });
const NO_KEY = literal({ equationLatex: 'A = l*w', answer: 'SECRET-ANSWER' });
const SOUND = literal({ formula: 'A = l*w', acceptedAnswers: ['SECRET-ANSWER'] });
const lesson = (questions, extra = {}) => ({ title: 'SECRET-TITLE', sections: [{ id: 'cw', role: 'classwork', questions }], ...extra });
const SEED = {
  'assignments/a-assigned': lesson([NO_KEY, NO_KEY, SOUND], { district: 'north', assignedClassIds: ['SECRET-CLASS'] }),
  'assignments/b-unassigned': lesson([NO_KEY], { district: 'north' }),
  'assignments/c-sound': lesson([SOUND, literal({ equationLatex: 'A = l*w', workspace: true })], { district: 'south' }),
  'assignments/d-no-district': lesson([literal({ generator: { kind: 'literalLinear' } })]),
  'grades/SECRET-STUDENT': { displayName: 'SECRET-NAME' },
};
const everything = async () => {
  const rows = {};
  for (const collection of await db.listCollections()) {
    // eslint-disable-next-line no-await-in-loop
    (await collection.get()).docs.forEach((doc) => { rows[doc.ref.path] = { data: doc.data(), updated: doc.updateTime.toMillis() }; });
  }
  return rows;
};
const run = (args) => promisify(execFile)(process.execPath, ['scripts/report-literal-questions-without-a-key.mjs', ...args], { cwd: repo, env: process.env });

after(async () => {
  await Promise.all(Object.keys(SEED).map((docPath) => db.doc(docPath).delete()));
  await app.delete();
});

test('the command counts by district, prints no name, id or question, and changes nothing', async () => {
  await Promise.all(Object.entries(SEED).map(([docPath, data]) => db.doc(docPath).set(data)));
  const before = await everything();
  assert.equal(Object.keys(before).length, Object.keys(SEED).length);

  // Two at a time, so a second and a third page are read.
  const { stdout } = await run(['--project', PROJECT, '--confirm-project', PROJECT, '--page-size', '2']);
  const numbers = (district) => [...(stdout.split(/^District: /m).find((text) => text.startsWith(`${district}\n`)) || '').matchAll(/ (\d+)$/gm)].map((match) => Number(match[1]));
  assert.match(stdout, /^READ ONLY\./);
  // Lessons, literal, no key, answer beside it, lessons with one, assigned
  // lessons, questions in those, formula not shown, balance, drawn.
  assert.deepEqual(numbers('north'), [2, 4, 3, 3, 2, 1, 2, 3, 0, 0]);
  assert.deepEqual(numbers('south'), [1, 2, 0, 0, 0, 0, 0, 0, 1, 0]);
  assert.deepEqual(numbers('(no district on the record)'), [1, 1, 0, 0, 0, 0, 0, 0, 0, 1]);
  assert.doesNotMatch(stdout, /SECRET|a-assigned|A = l/);

  assert.deepEqual(await everything(), before, 'every document is exactly as it was');
});

test('it runs only on a project typed twice', async () => {
  for (const args of [[], ['--project', PROJECT], ['--project', PROJECT, '--confirm-project', 'demo-other'], ['--project', PROJECT, '--confirm-project', PROJECT, '--execute']]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(run(args), (error) => error.code === 2 && /Nothing was read or written/.test(error.stderr) && error.stdout === '');
  }
});
