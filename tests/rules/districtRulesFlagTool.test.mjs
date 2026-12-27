// THE TOOL THAT WRITES THE RULES' DISTRICT FLAG, RUN AGAINST THE TWO-DISTRICT RULES
// (scripts/set-district-rules-flag.mjs; the break rehearsal's KG12 (1); the
// January switch order, step 6).
//
// The real tool, as the owner would run it, against the Firestore emulator with
// firestore.rules. What every person may read is measured in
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
/** What the tool writes: the switch, and the one district the shared settings documents belong to. */
const ON = Object.freeze({ enforced: true, sharedSettingsDistrict: DISTRICT_A });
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
const reportFile = ({ checkedAt = new Date().toISOString(), line6 = READINESS.READY, project = PROJECT, district = DISTRICT_A, status = 'active', noAccounts = false, staffUnlabelled = false } = {}) => {
  const file = path.join(work, `readiness-${(outs += 1)}.json`);
  const active = status === 'active';
  // Staff only: none yet; one teacher without the label, judged; or as `line6` says (READY: all labelled; NOTED: some not, not judged).
  const [staff, line6Status, line6Code, line6Why] = noAccounts ? [{ carryLabel: 0, lackLabel: 0, anotherDistrict: 0, noRecord: 0 }, READINESS.NOTED, 'no-accounts', 'no accounts yet: 0 carry the district\'s label']
    : staffUnlabelled ? [{ carryLabel: 2, lackLabel: 1, anotherDistrict: 0, noRecord: 0 }, READINESS.NOT_READY, 'lack-label', '2 carry the district\'s label; 1 belongs to it by its record and does not']
      : line6 === READINESS.READY ? [{ carryLabel: 4, lackLabel: 0, anotherDistrict: 0, noRecord: 0 }, READINESS.READY, 'all-labelled', 'every account carries the label']
        : [{ carryLabel: 1, lackLabel: 3, anotherDistrict: 0, noRecord: 0 }, READINESS.NOTED, 'not-judged', 'some lack the label, not judged'];
  fs.writeFileSync(file, JSON.stringify({
    kind: READINESS_REPORT_KIND, district, project, checkedAt, ready: line6Status === READINESS.READY && active,
    record: { found: true, valid: true, status, active },
    accounts: { staff },
    lines: [
      { number: 1, topic: 'record', status: active ? READINESS.READY : READINESS.NOT_READY, code: active ? 'active' : 'not-active', why: active ? 'the record exists, is valid and is active' : `the record says "${status}"` },
      { number: 3, topic: 'backfill classes', status: READINESS.READY, why: 'every record carries a district' },
      { number: 3, topic: 'backfill grades', status: READINESS.READY, why: 'every record carries a district' },
      { number: 6, topic: 'accounts: staff', status: line6Status, code: line6Code, why: line6Why },
      { number: 7, topic: 'rules flag', status: READINESS.NOTED, why: 'absent' },
    ],
  }));
  return file;
};
const SETTINGS_ARE_A = ['--shared-settings-district', DISTRICT_A];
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
  const rulesText = await readFile(path.join(ROOT, 'firestore.rules'), 'utf8');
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
  assert.match(dry.stdout, /after {2}\{"enforced":true,"sharedSettingsDistrict":"district-a"\}/);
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
  assert.match(run.stdout, /TURNED ON: platformFlags\/districtTenancy does not exist .* -> \{"enforced":true,"sharedSettingsDistrict":"district-a"\}/);
  assert.ok(run.stdout.includes(RULES_FLAG_SET_NOTE), 'it says the flag is set, not that the deployed rules read it');
  assert.deepEqual(await flagNow(), ON);
  await expectAll('enforced', 'with the flag the tool wrote');

  const receiptFile = path.join(enableOut, RULES_FLAG_RECEIPT_FILE);
  const receipt = JSON.parse(fs.readFileSync(receiptFile, 'utf8'));
  assert.equal(receipt.status, 'written');
  assert.equal(receipt.action, 'enable');
  assert.deepEqual(receipt.before, { exists: false, data: null, updateTime: null });
  assert.deepEqual(receipt.after.data, ON);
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
  assert.deepEqual(await flagNow(), { ...before, ...ON });
  await expectAll('enforced', 'with the existing document turned on');

  const args = ['--turn-back', '--receipt', path.join(out, RULES_FLAG_RECEIPT_FILE), '--project', PROJECT];
  const fingerprint = fingerprintOf(tool(args));
  // Someone changes it after the enable, then writes the same fields back: equal fields, a later update time.
  // (A write that changes nothing keeps the update time: then nothing has changed, and nothing is refused.)
  const changed = { ...before, ...ON, note: 'changed by someone else' };
  await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), FLAG), changed); });
  const different = tool(args);
  assert.equal(different.status, 1, different.all);
  assert.match(different.stderr, /is no longer what this receipt's run wrote/);
  await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), FLAG), { ...before, ...ON }); });
  const over = tool(args);
  assert.equal(over.status, 1, over.all);
  assert.match(over.stderr, /was written again after this receipt's run/);
  const stale = tool([...args, ...writes(fingerprint, newOut())]);
  assert.equal(stale.status, 1, stale.all);
  assert.deepEqual(await flagNow(), { ...before, ...ON }, 'nothing was turned back over it');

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

test('two district records: the other district needs a valid record, line 3, and line 6 or no accounts; its status is shown, not refused', async () => {
  const records = [DISTRICT_A, DISTRICT_B];
  const setRecord = (id, status) => env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), `districts/${id}`), { id, status }); });
  await setRecord(DISTRICT_A, 'active');
  await setRecord(DISTRICT_B, 'active');
  const existing = await flagNow();
  assert.equal(existing.enforced, false, 'the document the test before left, written false');

  const one = tool(enableArgs(reportFile()));
  assert.equal(one.status, 1, one.all);
  assert.match(one.stderr, /More than one district has a record \(district-a, district-b\).*None was given for "district-b"/);
  const bUnjudged = tool([...enableArgs(reportFile()), ...SETTINGS_ARE_A, '--readiness', reportFile({ district: DISTRICT_B, line6: READINESS.NOTED })]);
  assert.equal(bUnjudged.status, 1, bUnjudged.all);
  assert.match(bUnjudged.stderr, /District "district-b": Readiness line 6 \(accounts: staff\) is NOTED.*--expect issueDistrictClaim=true/);
  assert.deepEqual(await flagNow(), existing, 'nothing was written');

  // Whose the shared settings documents are is never guessed: with two districts it is typed out, and it is one of them.
  const twoReports = () => [...enableArgs(reportFile()), '--readiness', reportFile({ district: DISTRICT_B, noAccounts: true })];
  const unnamed = tool(twoReports());
  assert.equal(unnamed.status, 1, unnamed.all);
  assert.match(unnamed.stderr, /say which one the shared settings documents .* belong to \(--shared-settings-district <id>\)/);
  const nobody = tool([...twoReports(), '--shared-settings-district', 'district-z']);
  assert.equal(nobody.status, 1, nobody.all);
  assert.match(nobody.stderr, /cannot belong to "district-z": it is not a district with a record \(district-a, district-b\)/);
  assert.deepEqual(await flagNow(), existing, 'still nothing was written');

  // The cases the audit probed, each allowed: B active with no accounts yet, in setup, suspended (its accounts labelled), and
  // suspended with a teacher who lacks the label (nothing can label it while it is not active: shown with its counts).
  for (const [status, b] of [['active', { noAccounts: true }], ['setup', { noAccounts: true }], ['suspended', {}], ['suspended', { staffUnlabelled: true }]]) {
    await setRecord(DISTRICT_B, status);
    const dry = tool([...enableArgs(reportFile()), ...SETTINGS_ARE_A, '--readiness', reportFile({ district: DISTRICT_B, status, ...b })]);
    assert.equal(dry.status, 0, `${status}: ${dry.all}`);
    assert.ok(fingerprintOf(dry), status);
    assert.match(dry.stdout, new RegExp(`report for district "district-b" .*Its record is "${status}"${status === 'active' ? '\\.' : ': NOT ACTIVE \\(shown, not refused\\)'}`));
    if (b.staffUnlabelled) assert.match(dry.stdout, /Its accounts, which nothing can label while it is not active: staff: 2 with its label, 1 without, 0 with another district's, 0 with no record\./);
    assert.match(dry.stdout, /Districts with a record: district-a, district-b\./);
  }
  // Active, with a teacher who lacks the label: refused.
  await setRecord(DISTRICT_B, 'active');
  const activeUnlabelled = tool([...enableArgs(reportFile()), ...SETTINGS_ARE_A, '--readiness', reportFile({ district: DISTRICT_B, staffUnlabelled: true })]);
  assert.equal(activeUnlabelled.status, 1, activeUnlabelled.all);
  assert.match(activeUnlabelled.stderr, /District "district-b": Readiness line 6 \(accounts: staff\) is NOT READY: 2 carry the district's label; 1 belongs to it by its record and does not\./);
  // A report edited by hand so its facts no longer match its lines: refused.
  const edited = reportFile({ district: DISTRICT_B, staffUnlabelled: true, status: 'suspended' });
  const hand = JSON.parse(fs.readFileSync(edited, 'utf8'));
  hand.accounts.staff = { carryLabel: 0, lackLabel: 0, anotherDistrict: 0, noRecord: 0 };
  fs.writeFileSync(edited, JSON.stringify(hand));
  const disagreeing = tool([...enableArgs(reportFile()), ...SETTINGS_ARE_A, '--readiness', edited]);
  assert.equal(disagreeing.status, 1, disagreeing.all);
  assert.match(disagreeing.stderr, /District "district-b": The readiness report's facts and its own lines disagree/);

  // Documents under districts/<id> with no record document: refused, by name.
  await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), 'districts/district-c/settings/policy'), { timeZone: 'America/Chicago' }); });
  const leftover = tool([...enableArgs(reportFile()), ...SETTINGS_ARE_A, '--readiness', reportFile({ district: DISTRICT_B, noAccounts: true })]);
  assert.equal(leftover.status, 1, leftover.all);
  assert.match(leftover.stderr, /There are documents under districts\/district-c with no record; remove them or write the record\./);
  await env.withSecurityRulesDisabled(async (context) => { await deleteDoc(doc(context.firestore(), 'districts/district-c/settings/policy')); });

  // B ended, as the purge leaves it (its record and its settings, no accounts): on, back, and on again.
  await setRecord(DISTRICT_B, 'ended');
  await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), `districts/${DISTRICT_B}/settings/policy`), { timeZone: 'America/Chicago' }); });
  const turnOn = () => {
    const both = [...enableArgs(reportFile()), ...SETTINGS_ARE_A, '--readiness', reportFile({ district: DISTRICT_B, status: 'ended', noAccounts: true })];
    const dry = tool(both);
    assert.equal(dry.status, 0, dry.all);
    const out = newOut();
    const on = tool([...both, ...writes(fingerprintOf(dry), out)]);
    assert.equal(on.status, 0, on.all);
    return out;
  };
  const out = turnOn();
  assert.deepEqual(await flagNow(), { ...existing, ...ON });
  const receipt = JSON.parse(fs.readFileSync(path.join(out, RULES_FLAG_RECEIPT_FILE), 'utf8'));
  assert.deepEqual(receipt.districts, records);
  assert.deepEqual(receipt.readiness.map((entry) => [entry.district, entry.recordStatus, entry.active]), [[DISTRICT_A, 'active', true], [DISTRICT_B, 'ended', false]]);
  assert.equal(receipt.note, RULES_FLAG_SET_NOTE);
  assert.match(fs.readFileSync(path.join(out, RULES_FLAG_RECEIPT_TEXT_FILE), 'utf8'), /district district-b, made .*; its record is "ended" \(NOT ACTIVE: shown, not refused; accounts staff: 0 with its label/);

  const back = (from) => {
    const args = ['--turn-back', '--receipt', path.join(from, RULES_FLAG_RECEIPT_FILE), '--project', PROJECT];
    const run = tool([...args, ...writes(fingerprintOf(tool(args)), newOut())]);
    assert.equal(run.status, 0, run.all);
  };
  back(out);
  assert.deepEqual(await flagNow(), existing, 'back to the document as it was');
  const again = turnOn();
  assert.deepEqual(await flagNow(), { ...existing, ...ON }, 'turned on again, with B ended');
  back(again);
  assert.deepEqual(await flagNow(), existing);
});
