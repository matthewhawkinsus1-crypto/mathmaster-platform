// THE TOOL THAT WRITES THE RULES' DISTRICT FLAG, RUN AGAINST THE DRAFT RULES
// (scripts/set-district-rules-flag.mjs; the break rehearsal's KG12 (1); the
// January switch order, step 6).
//
// The real tool, as the owner would run it, against the Firestore emulator with
// firestore.rules.district-draft. What every person may read is measured in
// three states, on every record whose `get` the two checked-in tables decide
// differently (districtIsolationMatrix.expected.json, today's;
// districtIsolationMatrix.enforced.expected.json, enforced):
//   - the flag absent: every such cell is today's;
//   - the tool's --execute: every such cell is the enforced table's;
//   - the tool's --turn-back: every such cell is today's again, and the
//     document is gone, as it was.
// And the tool's own guards, through the emulator: a dry run writes nothing;
// a readiness report that does not allow it, a stale fingerprint, a second
// turn-back, each writes nothing; a document that existed before is given back
// field for field; the receipt is its owner's alone. With two district
// records, one READY report is not enough: it needs one for each.
// tests/platform/districtRulesFlag.test.mjs holds the precondition each write
// carries, with a recorder in place of the database.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, setLogLevel } from 'firebase/firestore';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { ASKERS, DISTRICT_A, DISTRICT_B, OUTCOMES, buildIsolationMatrix, claimsFor, parseTable, stampedWorld } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress, runContext } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';
import { READINESS, READINESS_REPORT_KIND } from '../../scripts/lib/districtReadiness.mjs';
import { RULES_FLAG_RECEIPT_FILE, RULES_FLAG_RECEIPT_TEXT_FILE, RULES_FLAG_SET_NOTE } from '../../scripts/lib/districtRulesFlag.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PROJECT = 'demo-district-rules-flag-tool';
const FLAG = 'platformFlags/districtTenancy';
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'district-rules-flag-'));

let env;
let cells;
const people = new Map();

/** The tool, as the owner runs it: its own process, this emulator, nothing else of this test's. */
const tool = (args) => {
  const run = spawnSync(process.execPath, ['scripts/set-district-rules-flag.mjs', ...args], {
    cwd: ROOT, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: process.env.HOME, FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST },
  });
  return { ...run, all: `${run.stdout}${run.stderr}` };
};
const fingerprintOf = (run) => run.stdout.match(/PLAN FINGERPRINT: ([0-9a-f]{16})/)?.[1];
const writes = (fingerprint, out) => ['--execute', '--confirm-project', PROJECT, '--plan', fingerprint, '--operator', 'Test Operator', '--out', out, '--i-understand-this-writes'];
let outs = 0;
const newOut = () => path.join(work, `run-${(outs += 1)}`);

/** A readiness report as scripts/district-readiness.mjs --json writes it; lines 1, 3 and 6 as given. */
const reportFile = ({ checkedAt = new Date().toISOString(), line6 = READINESS.READY, project = PROJECT, district = DISTRICT_A } = {}) => {
  const file = path.join(work, `readiness-${(outs += 1)}.json`);
  fs.writeFileSync(file, JSON.stringify({
    kind: READINESS_REPORT_KIND, district, project, checkedAt, ready: line6 === READINESS.READY,
    lines: [
      { number: 1, topic: 'record', status: READINESS.READY, why: 'the record exists, is valid and is active' },
      { number: 3, topic: 'backfill classes', status: READINESS.READY, why: 'every record carries a district' },
      { number: 3, topic: 'backfill grades', status: READINESS.READY, why: 'every record carries a district' },
      { number: 6, topic: 'accounts: staff', status: line6, why: line6 === READINESS.READY ? 'every account carries the label' : 'some lack the label, not judged' },
      { number: 7, topic: 'rules flag', status: READINESS.NOTED, why: 'absent' },
    ],
  }));
  return file;
};
const enableArgs = (report) => ['--project', PROJECT, '--district', DISTRICT_A, '--readiness', report];

const flagNow = async () => {
  let data = null;
  await env.withSecurityRulesDisabled(async (context) => {
    const snapshot = await getDoc(doc(context.firestore(), FLAG));
    data = snapshot.exists() ? snapshot.data() : null;
  });
  return data;
};

/** Every get the two tables decide differently: { path, kind, column, today, enforced }. */
const differingGets = (matrix, today, enforced) => matrix.collections.flatMap((entry) => {
  const t = today.collections[entry.path]?.get;
  const e = enforced.collections[entry.path]?.get;
  if (!t || !e) return [];
  return Object.entries(t).flatMap(([kind, columns]) => Object.entries(columns)
    .filter(([column, outcome]) => e[kind]?.[column] !== undefined && e[kind][column] !== outcome)
    .map(([column, outcome]) => ({ entry, kind, column, today: outcome, enforced: e[kind][column] })));
});

/** What each of those gets is now. */
const measure = async (ctx) => Promise.all(cells.map(async ({ entry, kind, column }) => {
  const db = people.get(`${kind}|${column}`);
  try {
    await getDoc(doc(db, entry.docPath(ctx)));
    return OUTCOMES.ALLOWED;
  } catch (error) {
    if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
    throw error;
  }
}));
let ctx;
const expectAll = async (which, why) => {
  const measured = await measure(ctx);
  const wrong = cells.filter((cell, index) => measured[index] !== cell[which]).map((cell) => `${cell.entry.path} get by a ${cell.kind} of ${cell.column}`);
  assert.deepEqual(wrong, [], `${why}: ${wrong.length} of ${cells.length} cells are not the ${which === 'today' ? 'today' : 'enforced'} table's`);
};

before(async () => {
  setLogLevel('silent');
  const { host, port } = emulatorAddress();
  const rulesText = await readFile(path.join(ROOT, 'firestore.rules.district-draft'), 'utf8');
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  const today = parseTable(await readFile(new URL('./districtIsolationMatrix.expected.json', import.meta.url), 'utf8'));
  const enforced = parseTable(await readFile(new URL('./districtIsolationMatrix.enforced.expected.json', import.meta.url), 'utf8'));
  cells = differingGets(matrix, today, enforced);
  env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules: rulesText, host, port } });
  await env.clearFirestore();
  for (const { column, district, person } of ASKERS) {
    const claims = claimsFor(person, district);
    people.set(`${person.kind}|${column}`, claims ? env.authenticatedContext(person.uid, claims).firestore() : env.unauthenticatedContext().firestore());
  }
  ctx = runContext();
  await env.withSecurityRulesDisabled(async (context) => {
    const seeding = context.firestore();
    for (const [where, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(seeding, where), data);
    for (const entry of new Set(cells.map((cell) => cell.entry))) await setDoc(doc(seeding, entry.docPath(ctx)), entry.seed(ctx));
  });
});

after(async () => {
  await env?.cleanup();
  fs.rmSync(work, { recursive: true, force: true });
});

test('the cells measured: every person, many records, and both ways', () => {
  assert.ok(cells.length >= 50, `${cells.length} differing gets: the tables must differ widely enough to tell the states apart`);
  assert.ok(cells.some((cell) => cell.today === OUTCOMES.ALLOWED && cell.enforced === OUTCOMES.REFUSED), 'enforcing refuses some get today allows');
  assert.ok(new Set(cells.map((cell) => cell.kind)).size >= 3, 'students, teachers and administrators among them');
});

test('the flag absent: every cell is today\'s', async () => {
  assert.equal(await flagNow(), null);
  await expectAll('today', 'with no flag');
});

test('a dry run, and every refusal, write nothing', async () => {
  const dry = tool(enableArgs(reportFile()));
  assert.equal(dry.status, 0, dry.all);
  assert.match(dry.stdout, /DRY RUN\. Nothing was written\./);
  assert.match(dry.stdout, /now {4}does not exist/);
  assert.match(dry.stdout, /after {2}\{"enforced":true\}/);
  assert.match(dry.stderr, /^Backend: the EMULATORS/m);
  const fingerprint = fingerprintOf(dry);
  assert.ok(fingerprint, dry.all);

  const refusals = [
    [enableArgs(reportFile({ line6: READINESS.NOTED })), /Readiness line 6 \(accounts: staff\) is NOTED.*--expect issueDistrictClaim=true/],
    [enableArgs(reportFile({ checkedAt: new Date(Date.now() - 31 * 60 * 1000).toISOString() })), /more than 30 minutes ago/],
    [enableArgs(reportFile({ project: 'demo-another' })), /for the project "demo-another"/],
    [['--project', PROJECT, '--district', 'district-b', '--readiness', reportFile()], /No readiness report was given for the district "district-b"/],
  ];
  for (const [args, why] of refusals) {
    const run = tool([...args, ...writes(fingerprint, newOut())]);
    assert.equal(run.status, 1, run.all);
    assert.match(run.stderr, /REFUSED\. Nothing was written\./);
    assert.match(run.stderr, why);
  }
  const wrongPlan = tool([...enableArgs(reportFile()), ...writes('0000000000000000', newOut())]);
  assert.equal(wrongPlan.status, 1, wrongPlan.all);
  assert.match(wrongPlan.stderr, /The plan fingerprint is [0-9a-f]{16}, not 0000000000000000/);
  const unconfirmed = tool([...enableArgs(reportFile()), '--execute', '--plan', fingerprint, '--operator', 'O', '--out', newOut()]);
  assert.equal(unconfirmed.status, 2, unconfirmed.all);
  assert.match(unconfirmed.stderr, /--confirm-project <project-id>, the same project typed a second time/);
  assert.match(unconfirmed.stderr, /--i-understand-this-writes, typed out/);
  assert.equal(await flagNow(), null, 'nothing was written');
  await expectAll('today', 'after a dry run and six refusals');
});

let enableOut;
test('--execute: the flag is written, every cell is the enforced table\'s, and the receipt is the owner\'s alone', async () => {
  const report = reportFile();
  const fingerprint = fingerprintOf(tool(enableArgs(report)));
  enableOut = newOut();
  const run = tool([...enableArgs(report), ...writes(fingerprint, enableOut)]);
  assert.equal(run.status, 0, run.all);
  assert.match(run.stdout, /TURNED ON: platformFlags\/districtTenancy does not exist .* -> \{"enforced":true\}/);
  assert.ok(run.stdout.includes(RULES_FLAG_SET_NOTE), 'it says the flag is set, not that the deployed rules read it');
  assert.deepEqual(await flagNow(), { enforced: true });
  await expectAll('enforced', 'with the flag the tool wrote');

  const receiptFile = path.join(enableOut, RULES_FLAG_RECEIPT_FILE);
  const receipt = JSON.parse(fs.readFileSync(receiptFile, 'utf8'));
  assert.equal(receipt.status, 'written');
  assert.equal(receipt.action, 'enable');
  assert.deepEqual(receipt.before, { exists: false, data: null, updateTime: null });
  assert.deepEqual(receipt.after.data, { enforced: true });
  assert.match(receipt.after.updateTime, /^\d+\.\d{9}$/);
  assert.equal(receipt.operator.startsWith('Test Operator ('), true);
  assert.equal(fs.statSync(receiptFile).mode & 0o777, 0o600);
  assert.equal(fs.statSync(path.join(enableOut, RULES_FLAG_RECEIPT_TEXT_FILE)).mode & 0o777, 0o600);
  assert.equal(fs.statSync(enableOut).mode & 0o077, 0, 'the receipt\'s directory is its owner\'s alone');

  const again = tool(enableArgs(reportFile()));
  assert.equal(again.status, 1, again.all);
  assert.match(again.stderr, /already true\. Nothing to change\./);
});

test('--turn-back: the document is gone again, as it was, and every cell is today\'s', async () => {
  const receipt = path.join(enableOut, RULES_FLAG_RECEIPT_FILE);
  const args = ['--turn-back', '--receipt', receipt, '--project', PROJECT];
  const withReport = tool([...args, '--readiness', reportFile()]);
  assert.equal(withReport.status, 2, 'a turn-back takes no readiness report: it is always allowed');
  const dry = tool(args);
  assert.equal(dry.status, 0, dry.all);
  assert.match(dry.stdout, /after {2}does not exist/);
  const run = tool([...args, ...writes(fingerprintOf(dry), newOut())]);
  assert.equal(run.status, 0, run.all);
  assert.match(run.stdout, /TURNED BACK/);
  assert.equal(await flagNow(), null, 'the document is gone, as before the flag was turned on');
  await expectAll('today', 'after the turn-back');

  const twice = tool(args);
  assert.equal(twice.status, 1, twice.all);
  assert.match(twice.stderr, /is no longer what this receipt's run wrote/);
});

test('a document that existed is given back field for field; a change after the enable is never turned back over', async () => {
  const before = { enforced: false, note: 'kept', nested: { a: [1, 'two', null] } };
  await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), FLAG), before); });
  await expectAll('today', 'with the flag written false');
  const report = reportFile();
  const out = newOut();
  const on = tool([...enableArgs(report), ...writes(fingerprintOf(tool(enableArgs(report))), out)]);
  assert.equal(on.status, 0, on.all);
  assert.deepEqual(await flagNow(), { ...before, enforced: true });
  await expectAll('enforced', 'with the existing document turned on');

  const args = ['--turn-back', '--receipt', path.join(out, RULES_FLAG_RECEIPT_FILE), '--project', PROJECT];
  const fingerprint = fingerprintOf(tool(args));
  // Someone changes it after the enable, then writes the same fields back: equal fields, a later update time.
  // (A write that changes nothing keeps the update time: then nothing has changed, and nothing is refused.)
  const changed = { ...before, enforced: true, note: 'changed by someone else' };
  await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), FLAG), changed); });
  const different = tool(args);
  assert.equal(different.status, 1, different.all);
  assert.match(different.stderr, /is no longer what this receipt's run wrote/);
  await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), FLAG), { ...before, enforced: true }); });
  const over = tool(args);
  assert.equal(over.status, 1, over.all);
  assert.match(over.stderr, /was written again after this receipt's run/);
  const stale = tool([...args, ...writes(fingerprint, newOut())]);
  assert.equal(stale.status, 1, stale.all);
  assert.deepEqual(await flagNow(), { ...before, enforced: true }, 'nothing was turned back over it');

  // Back to the receipt's state by hand (a person's choice), then the turn-back works from its own dry run.
  await env.withSecurityRulesDisabled(async (context) => { await deleteDoc(doc(context.firestore(), FLAG)); });
  const out2 = newOut();
  const report2 = reportFile();
  await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), FLAG), before); });
  assert.equal(tool([...enableArgs(report2), ...writes(fingerprintOf(tool(enableArgs(report2))), out2)]).status, 0);
  const args2 = ['--turn-back', '--receipt', path.join(out2, RULES_FLAG_RECEIPT_FILE), '--project', PROJECT];
  const back = tool([...args2, ...writes(fingerprintOf(tool(args2)), newOut())]);
  assert.equal(back.status, 0, back.all);
  assert.deepEqual(await flagNow(), before, 'every field as it was, and enforced false again');
  await expectAll('today', 'after turning back to the written-false document');
});

test('two district records: one READY report is refused; a READY report for each turns it on, and it turns back', async () => {
  const records = [DISTRICT_A, DISTRICT_B];
  await env.withSecurityRulesDisabled(async (context) => {
    for (const id of records) await setDoc(doc(context.firestore(), `districts/${id}`), { id, status: 'active' });
  });
  const existing = await flagNow();
  assert.equal(existing.enforced, false, 'the document the test before left, written false');

  const one = tool(enableArgs(reportFile()));
  assert.equal(one.status, 1, one.all);
  assert.match(one.stderr, /More than one district has a record \(district-a, district-b\).*None was given for "district-b"/);
  const bNoted = tool([...enableArgs(reportFile()), '--readiness', reportFile({ district: DISTRICT_B, line6: READINESS.NOTED })]);
  assert.equal(bNoted.status, 1, bNoted.all);
  assert.match(bNoted.stderr, /District "district-b": Readiness line 6 \(accounts: staff\) is NOTED/);
  const oneFingerprint = fingerprintOf(tool(enableArgs(reportFile())));
  assert.equal(oneFingerprint, undefined, 'no plan to type back');
  assert.deepEqual(await flagNow(), existing, 'nothing was written');

  const both = [...enableArgs(reportFile()), '--readiness', reportFile({ district: DISTRICT_B })];
  const dry = tool(both);
  assert.equal(dry.status, 0, dry.all);
  assert.match(dry.stdout, /report for district "district-a" .* READY\.\nThe readiness report for district "district-b" .* READY\./);
  assert.match(dry.stdout, /Districts with a record: district-a, district-b\./);
  const out = newOut();
  const on = tool([...both, ...writes(fingerprintOf(dry), out)]);
  assert.equal(on.status, 0, on.all);
  assert.deepEqual(await flagNow(), { ...existing, enforced: true });
  const receipt = JSON.parse(fs.readFileSync(path.join(out, RULES_FLAG_RECEIPT_FILE), 'utf8'));
  assert.deepEqual(receipt.districts, records);
  assert.deepEqual(receipt.readiness.map((entry) => entry.district), records);
  assert.equal(receipt.note, RULES_FLAG_SET_NOTE);

  const args = ['--turn-back', '--receipt', path.join(out, RULES_FLAG_RECEIPT_FILE), '--project', PROJECT];
  const back = tool([...args, ...writes(fingerprintOf(tool(args)), newOut())]);
  assert.equal(back.status, 0, back.all);
  assert.deepEqual(await flagNow(), existing, 'back to the document as it was');
});
