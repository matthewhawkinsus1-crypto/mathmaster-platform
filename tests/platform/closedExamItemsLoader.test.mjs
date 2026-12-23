// THE SCRIPT THAT LOADS SECURE TEST ITEMS INTO THE CLOSED DATABASE (option E; the owner's answer 1.2, 2026-12-23):
// a dry run by default that refuses the whole file if anything in it fails.
//
// RED UNTIL THE BUILD EXISTS: scripts/load-closed-exam-items.mjs and scripts/lib/closedExamItemsLoader.mjs are not
// written yet (the plan waits for the integrator's go-ahead by file). Only the first test, on the made-up items
// themselves, is green today. How the script will read: docs/handoffs/lanes/answer-keys-design/loading-script.md.
// The writing itself, on an emulator, belongs in tests/integration/closedExamBank/ and is not here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { certifySecureFamily } from '../../functions/shared/secureToolCertification.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { FIXTURE_IDS, FIXTURE_VERSIONS, madeUpFile, madeUpItems, readOnlyDatabase, secretsOf } from './fixtures/closedExamItems.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const secureItems = require('../../functions/lib/secureItems.js');
const loader = () => import('../../scripts/lib/closedExamItemsLoader.mjs');
const SCRIPT = fileURLToPath(new URL('../../scripts/load-closed-exam-items.mjs', import.meta.url));

const CLOSED = 'examQuestionBank';
const PATH = 'pathQuestionBank';
const PROJECT = 'demo-closed-exam-items';
const [CRATES] = FIXTURE_IDS;

const planOf = async (documents = madeUpItems(), stored = {}) => (await loader()).planClosedExamItems({
  db: readOnlyDatabase(stored), project: PROJECT, district: CURRENT_DISTRICT_ID, input: madeUpFile(documents),
});
/** Spoil the made-up items, and the plan must refuse with this code, load nothing, and name no question or answer. */
const refused = async (code, spoil, stored) => {
  const documents = madeUpItems();
  spoil(documents);
  const plan = await planOf(documents, stored);
  assert.ok(plan.refusals.some((refusal) => refusal.code === code), `${code}: got ${JSON.stringify(plan.refusals.map((refusal) => refusal.code))}`);
  assert.deepEqual(plan.creates, [], 'one failure and nothing in the file is loaded');
  assert.equal(plan.fingerprint, null, 'a refused file has no plan to execute');
  const said = (await loader()).printedPlan(plan);
  secretsOf([...documents, ...madeUpItems()]).filter((secret) => secret.length > 3).forEach((secret) => assert.ok(!said.includes(secret), code));
};
const everyVersion = (item, change) => { item.variants = item.variants.map(change); Object.assign(item, { prompt: item.variants[0].prompt, responseFields: item.variants[0].responseFields }); };

const privateDirectory = (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'closed-exam-items-'));
  fs.chmodSync(directory, 0o700);
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
};
const writePrivately = (file, value = madeUpFile()) => { fs.writeFileSync(file, JSON.stringify(value), { mode: 0o600 }); return file; };

test('the made-up items are sound: today the server would issue, clear and mark each one', async () => {
  const generation = await mathPath.pathGeneration();
  for (const item of madeUpItems()) {
    const issue = await mathPath.buildTemplateIssuePlan(item, { samples: 4 });
    assert.equal(issue.issuable, true, `${item.id}: ${issue.reason}`);
    const versions = generation.effectivePathVariants(item).map((variant, index) => generation.generatePathInstance(variant.template, `fixture-${index}`).question);
    assert.equal(versions.length, FIXTURE_VERSIONS);
    Object.entries(certifySecureFamily(item, { instances: versions }).modes).forEach(([mode, verdict]) => assert.equal(verdict.compatible, true, `${item.id} ${mode}: ${verdict.reasons}`));
    assert.equal(new Set(versions.map((version) => version.prompt)).size, FIXTURE_VERSIONS);
    for (const version of versions) {
      const [{ expected }] = version.responseFields;
      assert.ok(!new RegExp(`\\b${expected}\\b`).test(version.prompt), 'no made-up question holds its own answer');
      const { privateGrading } = await mathPath.buildIssuePlan(version);
      const grading = await secureItems.gradeItem(privateGrading, { responses: { answer: expected } });
      const wrong = await secureItems.gradeItem(privateGrading, { responses: { answer: String(Number(expected) + 1) } });
      assert.equal(wrong.isCorrect, false, item.id);
      assert.equal(grading.isCorrect, true, item.id);
    }
  }
});

test('a sound file: both designs are planned, each to be created with its district', async () => {
  const plan = await planOf();
  assert.deepEqual(plan.refusals, []);
  assert.deepEqual(plan.creates.map((create) => create.id), [...FIXTURE_IDS]);
  assert.ok(plan.creates.every((create) => create.data.district === CURRENT_DISTRICT_ID));
  assert.match(plan.fingerprint, /^[0-9a-f]{64}$/);
});

test('the fingerprint is the same for the same file, and another for one changed answer, project or district', async () => {
  const { planClosedExamItems } = await loader();
  const base = { db: readOnlyDatabase(), project: PROJECT, district: CURRENT_DISTRICT_ID, input: madeUpFile() };
  const first = (await planClosedExamItems(base)).fingerprint;
  assert.equal((await planClosedExamItems({ ...base, input: madeUpFile() })).fingerprint, first);
  const changed = madeUpItems();
  changed[0].variants[5].prompt = changed[0].variants[5].prompt.replace('216', '716');
  changed[0].variants[5].responseFields[0].expected = String(8 * 716);
  const others = [
    await planClosedExamItems({ ...base, input: madeUpFile(changed) }),
    await planClosedExamItems({ ...base, project: `${PROJECT}-2` }),
  ];
  others.forEach((plan) => { assert.deepEqual(plan.refusals, []); assert.notEqual(plan.fingerprint, first); });
});

test('what is printed: DRY RUN, the counts and each design by id, and never a question or an answer', async () => {
  const { printedPlan } = await loader();
  const plan = await planOf();
  const said = printedPlan(plan).replace(plan.fingerprint, ''); // its digits could match an answer by chance
  assert.match(said, /DRY RUN/);
  assert.ok(said.includes(PROJECT));
  FIXTURE_IDS.forEach((id) => assert.ok(said.includes(id), id));
  assert.match(said, new RegExp(`\\b${2 * FIXTURE_VERSIONS}\\b`));
  secretsOf(madeUpItems()).filter((secret) => secret.length > 3).forEach((secret) => assert.ok(!said.includes(secret), 'a question or an answer was printed'));
});

test('a design already loaded with the same content is left alone; with other content the file is refused', async () => {
  const same = { [CLOSED]: { [CRATES]: { ...madeUpItems()[0], district: CURRENT_DISTRICT_ID } } };
  const plan = await planOf(madeUpItems(), same);
  assert.deepEqual(plan.refusals, []);
  assert.deepEqual(plan.creates.map((create) => create.id), [FIXTURE_IDS[1]]);
  assert.deepEqual(plan.alreadyLoaded, [CRATES]);
  await refused('id-holds-other-content', () => {}, { [CLOSED]: { [CRATES]: { ...madeUpItems()[0], label: 'other', district: CURRENT_DISTRICT_ID } } });
});

test('refused: an id repeated in the file, in the Path bank, or in this repository', async () => {
  await refused('id-repeated', (items) => { items[1].id = items[0].id; items[1].familyId = items[0].id; });
  await refused('id-in-open-bank', () => {}, { [PATH]: { [CRATES]: madeUpItems()[0] } });
  const [published] = require('../../functions/seeds/secureAssessments/algebra1_district_dol2.json').documents;
  await refused('id-in-repository', (items) => { items[0].id = published.id; items[0].familyId = published.id; });
});

test('refused: one version that is already published here, under any id', async () => {
  const [published] = require('../../functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json').documents;
  await refused('version-already-published', (items) => { items[0].variants[7] = structuredClone(published.variants[7]); });
});

test('refused: an item that is not approved, has too few different versions, or is too big to store', async () => {
  await refused('not-approved', (items) => { items[0].validated = false; });
  await refused('not-approved', (items) => { items[1].active = false; });
  await refused('too-few-versions', (items) => { items[0].variants = items[0].variants.slice(0, 39); });
  await refused('too-few-versions', (items) => { items[0].variants = items[0].variants.map((version, index) => structuredClone(items[0].variants[index % 12])); });
  await refused('too-big', (items) => { items[0].label = 'x'.repeat(1024 * 1024); });
});

test('refused: an item the server could not issue or mark, or whose own answer is not accepted', async () => {
  await refused('server-cannot-mark', (items) => everyVersion(items[0], (version) => ({ ...version, responseFields: [] })));
  await refused('own-answer-refused', (items) => { items[0].variants[3].responseFields[0].expected = ''; });
});

test('refused: an answer the student would be shown, in the question or in a hint', async () => {
  await refused('answer-shown', (items) => { items[0].variants[4].prompt += ` (It is ${items[0].variants[4].responseFields[0].expected}.)`; });
  await refused('answer-in-hint', (items) => { items[0].variants[4].supportHints = [`Did you get ${items[0].variants[4].responseFields[0].expected}?`]; });
});

test('refused: a placeholder left in a question', async () => {
  await refused('placeholder-left', (items) => { items[0].variants[2].prompt = 'A made-up shop fills {{crates}} crates.'; });
});

test('the input file: refused inside any git working tree, and when others can read it', async (t) => {
  const { inputFileProblem } = await loader();
  const directory = privateDirectory(t);
  const good = writePrivately(path.join(directory, 'items.json'));
  assert.equal(inputFileProblem(good), '');

  const inside = writePrivately(path.join(path.dirname(fileURLToPath(import.meta.url)), `closed-exam-items-${process.pid}.tmp.json`));
  t.after(() => fs.rmSync(inside, { force: true }));
  assert.match(inputFileProblem(inside), /git working tree/, 'this repository');

  const other = path.join(directory, 'another-repository');
  fs.mkdirSync(path.join(other, 'deep/er'), { recursive: true });
  execFileSync('git', ['init', '-q', other]);
  assert.match(inputFileProblem(writePrivately(path.join(other, 'deep/er/items.json'))), /git working tree/, 'any other repository, at any depth');

  const linkedTree = path.join(directory, 'linked-tree');
  fs.mkdirSync(linkedTree);
  fs.writeFileSync(path.join(linkedTree, '.git'), 'gitdir: /made-up/place\n');
  assert.match(inputFileProblem(writePrivately(path.join(linkedTree, 'items.json'))), /git working tree/, 'a linked worktree, whose .git is a file');

  const link = path.join(directory, 'link.json');
  fs.symlinkSync(path.join(other, 'deep/er/items.json'), link);
  assert.match(inputFileProblem(link), /git working tree/, 'a link into one');

  fs.chmodSync(good, 0o644);
  assert.match(inputFileProblem(good), /others/);
});

const run = (args) => spawnSync(process.execPath, [SCRIPT, ...args], {
  encoding: 'utf8',
  env: Object.fromEntries(Object.entries(process.env).filter(([name]) => !/EMULATOR|GOOGLE|FIREBASE|NODE_OPTIONS/.test(name))),
});

test('the command: with no flags it refuses and says what it needs, reading and writing nothing', () => {
  const result = run([]);
  assert.notEqual(result.status, 0);
  for (const flag of ['--input', '--project', '--confirm-project', '--district']) assert.ok(result.stderr.includes(flag), flag);
  assert.match(result.stderr, /Nothing was read or written/);
});

test('the command: --execute against a live project is refused, whatever else is given', (t) => {
  const input = writePrivately(path.join(privateDirectory(t), 'items.json'));
  const result = run(['--input', input, '--project', 'made-up-live-project', '--confirm-project', 'made-up-live-project', '--district', CURRENT_DISTRICT_ID,
    '--execute', '--plan', '0'.repeat(64), '--operator', 'A made-up operator', '--confirm', 'anything']);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /live project/);
  assert.match(result.stderr, /emulator/);
});
