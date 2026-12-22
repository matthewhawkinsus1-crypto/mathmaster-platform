// The count of stored questions a tool would answer with its own example
// (scripts/report-tool-data-gaps.mjs), run as the command an operator types
// against a seeded Firestore emulator. Never a real project: the command
// itself takes only a demo- project while an emulator is set.
//
//   npm run test:challenge-finish    (globs tests/integration/*.test.mjs)
//
// Proven here: it finds the lessons through the Admin SDK in pages, splits
// them by district, prints counts and nothing else, reads no student, and
// leaves every document as it was. What each count judges is proven in
// tests/platform/toolDataCount.test.mjs.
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
const PROJECT = 'demo-tool-data-gaps';
const admin = createRequire(import.meta.url)(path.join(repo, 'functions/node_modules/firebase-admin'));
const app = admin.initializeApp({ projectId: PROJECT }, 'tool-data-gaps-report-test');
const db = app.firestore();

const polynomial = (fields) => ({ type: 'polynomialWorkshop', mode: 'factorQuadratic', prompt: 'SECRET-PROMPT', questionId: 'SECRET-QUESTION', ...fields });
const lesson = (questions, extra = {}) => ({ title: 'SECRET-TITLE', sections: [{ id: 'cw', role: 'classwork', questions }], ...extra });
const SEED = {
  'assignments/a-broken-assigned': lesson([polynomial({ coeffs: [1, -3, -4] }), polynomial({ coefficients: [1, -3, -4] })], { district: 'north', assignedClassIds: ['SECRET-CLASS'] }),
  'assignments/b-broken-unassigned': lesson([{ type: 'systemsWorkspace', mode: 'linear', system: { m1: 1, b1: 2, m2: 3 }, prompt: 'SECRET-PROMPT' }], { district: 'north' }),
  'assignments/c-sound': lesson([polynomial({ coefficients: [1, 5, 6] })], { district: 'south' }),
  'assignments/c2-neighbours': lesson([
    { type: 'numberLine', choices: [3, 4, 5], answer: 5, prompt: 'SECRET-PROMPT' },
    { type: 'graphAnalysis', functionSpec: { type: 'quadratic', a: 2, k: -8 }, prompt: 'SECRET-PROMPT' },
    { type: 'inverseCompositionLab', mode: 'inverse', f: { type: 'linear', a: 3, h: 0, k: 0 }, prompt: 'SECRET-PROMPT' },
  ], { district: 'south', assignedClassIds: ['SECRET-CLASS'] }),
  'assignments/d-no-district': lesson([polynomial({}), polynomial({ teacherExcluded: true })]),
  'assignmentAuthoringDrafts/e-draft': { district: 'south', title: 'SECRET-TITLE', authoringReview: { ownerUid: 'SECRET-OWNER' }, authoringDraft: { canonicalJson: JSON.stringify(lesson([polynomial({})])) } },
  'assignmentAuthoringDrafts/f-damaged': { district: 'south', authoringDraft: { canonicalJson: '{' } },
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
const run = (args) => promisify(execFile)(process.execPath, ['scripts/report-tool-data-gaps.mjs', ...args], { cwd: repo, env: process.env });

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
  const block = (district) => stdout.split(/^District: /m).find((text) => text.startsWith(`${district}\n`)) || '';
  // The numbers printed under one heading, for the lessons and then the drafts.
  const under = (district, heading) => block(district).split(new RegExp(`^ +${heading}`, 'm')).slice(1)
    .map((text) => [...text.split(/^ +(?:WRONG|LOOK AT|CANNOT TELL):|^ {4}(?=questions with|drafts whose)/m)[0].matchAll(/ (\d+)$/gm)].map((match) => Number(match[1])));
  const example = "WRONG: the tool does not get the question's numbers";
  const numberLine = "WRONG: a number line drawn over the author's numbers";
  const agreed = 'LOOK AT: one number left out, and the tool uses its agreed value';

  assert.match(stdout, /^READ ONLY\./);
  assert.match(stdout, /The Weekly Path bank is not read\./);
  assert.match(block('north'), /^ +lessons read +2$/m);
  // Lessons, questions, assigned lessons, questions in them; then drafts, questions.
  assert.deepEqual(under('north', example), [[2, 2, 1, 1], [0, 0]]);
  assert.deepEqual(under('north', numberLine), [[0, 0, 0, 0], [0, 0]]);
  assert.deepEqual(under('north', agreed), [[0, 0, 0, 0], [0, 0]]);
  assert.deepEqual(under('south', example), [[0, 0, 0, 0], [1, 1]]);
  assert.deepEqual(under('south', numberLine), [[1, 1, 1, 1], [0, 0]]);
  assert.deepEqual(under('south', agreed), [[1, 1, 1, 1], [0, 0]]);
  assert.deepEqual(under('south', 'CANNOT TELL: a line with slope 1 or intercept 0, maybe filled in'), [[1, 1, 1, 1], [0, 0]]);
  assert.match(block('south'), /drafts whose saved lesson could not be read, so not judged +1$/m);
  assert.match(block('(no district on the record)'), /questions read +1$/m, 'an excluded question is never delivered');
  assert.match(stdout, /polynomialWorkshop: coefficients missing +3$/m);
  assert.match(stdout, /systemsWorkspace: system\.b2 missing +1$/m);
  assert.match(stdout, /graphAnalysis: functionSpec\.h left out +1$/m);
  assert.match(stdout, /inverseCompositionLab: f\.k stored as 0 +1$/m);
  assert.doesNotMatch(stdout, /SECRET|a-broken|c2-neigh|e-draft/);

  assert.deepEqual(await everything(), before, 'every document is exactly as it was');
});

test('it runs only on a project typed twice', async () => {
  for (const args of [[], ['--project', PROJECT], ['--project', PROJECT, '--confirm-project', 'demo-other'], ['--project', PROJECT, '--confirm-project', PROJECT, '--execute']]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(run(args), (error) => error.code === 2 && /Nothing was read or written/.test(error.stderr) && error.stdout === '');
  }
});
