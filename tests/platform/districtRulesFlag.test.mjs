// THE RULES' DISTRICT FLAG TOOL'S DECISIONS AND ITS ONE WRITE
// (scripts/lib/districtRulesFlag.mjs; scripts/set-district-rules-flag.mjs).
//
// With a recorder in place of the database: the readiness report it accepts
// and refuses (lines 1, 3 and 6 READY, this project and district, under 30
// minutes old), and the exact write each case makes, with the update time it
// read as the write's precondition: create when absent, update when present,
// delete when turning back to absent, every extra field deleted when turning
// back to a document that existed. The receipt is there before the write, and
// a write that answers an error is settled by reading again. With more than
// one district record, a READY report for each district with a record.
// tests/rules/districtRulesFlagTool.test.mjs runs the real tool against the
// emulator and the draft rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  ENABLE_NEEDS_LINES, RULES_FLAG_PATH, RULES_FLAG_RECEIPT_FILE, RULES_FLAG_RECEIPT_TEXT_FILE, RULES_FLAG_SET_NOTE, RulesFlagRefused, WrittenDespiteAnError,
  applyFlagPlan, districtStatuses, planEnable, planTurnBack, readFlag, readinessReasons, readinessReasonsForAll,
} from '../../scripts/lib/districtRulesFlag.mjs';
import { READINESS, READINESS_REPORT_KIND, RULES_FLAG_PATH as READINESS_FLAG_PATH } from '../../scripts/lib/districtReadiness.mjs';

const PROJECT = 'demo-flag';
const DISTRICT = 'district-a';
const RECORDS = [DISTRICT];
const ONE = { records: RECORDS, leftovers: [] };
const NOW = new Date('2027-01-12T15:00:00.000Z');

class FieldPath {
  constructor(...segments) { this.segments = segments; }
}
class Timestamp {
  constructor(seconds, nanoseconds) { this.seconds = seconds; this.nanoseconds = nanoseconds; }
}
const DELETE = Symbol('delete');
const values = { FieldPath, FieldValue: { delete: () => DELETE }, Timestamp };

/** A one-document database that records each write and its precondition. */
const recorder = ({ data = null, updateTime = null, fail = null, records = RECORDS, leftovers = [] } = {}) => {
  const state = { data, updateTime, writes: [], receiptAtWrite: [], records, leftovers };
  let tick = 0;
  const written = () => {
    tick += 1;
    state.updateTime = new Timestamp(2000 + tick, 5);
    return { writeTime: state.updateTime };
  };
  const db = {
    outDir: null,
    collection(where) {
      assert.equal(where, 'districts');
      // As listDocuments gives them: every id with documents under it, its record document or not.
      return {
        listDocuments: async () => [...state.leftovers.map((id) => ({ id, get: async () => ({ exists: false }) })), ...state.records.map((id) => ({ id, get: async () => ({ exists: true }) }))],
      };
    },
    doc(where) {
      assert.equal(where, RULES_FLAG_PATH);
      const before = (name, args) => {
        state.writes.push({ name, args });
        if (db.outDir) state.receiptAtWrite.push(JSON.parse(fs.readFileSync(path.join(db.outDir, RULES_FLAG_RECEIPT_FILE), 'utf8')).status);
        if (fail) {
          const error = new Error(fail.message);
          if (fail.lands) fail.lands(state);
          throw error;
        }
      };
      return {
        get: async () => ({ exists: state.data !== null, data: () => structuredClone(state.data), updateTime: state.updateTime }),
        create: async (next) => { before('create', [next]); state.data = structuredClone(next); return written(); },
        delete: async (precondition) => { before('delete', [precondition]); state.data = null; state.updateTime = null; return { writeTime: new Timestamp(3000, 0) }; },
        update: async (...args) => {
          before('update', args);
          const pairs = args.slice(0, -1);
          const next = { ...state.data };
          for (let index = 0; index < pairs.length; index += 2) {
            const [key] = pairs[index].segments;
            if (pairs[index + 1] === DELETE) delete next[key];
            else next[key] = pairs[index + 1];
          }
          state.data = next;
          return written();
        },
      };
    },
  };
  return { db, state };
};

const counts = (carryLabel = 3, lackLabel = 0) => ({ carryLabel, lackLabel, anotherDistrict: 0, noRecord: 0 });
const report = (overrides = {}, lines = null) => ({
  kind: READINESS_REPORT_KIND, project: PROJECT, district: DISTRICT, checkedAt: new Date(NOW.getTime() - 5 * 60 * 1000).toISOString(),
  record: { found: true, valid: true, status: 'active', active: true },
  accounts: { staff: counts(), students: counts() },
  lines: lines ?? [
    { number: 1, topic: 'record', status: READINESS.READY, why: 'active' },
    { number: 3, topic: 'backfill classes', status: READINESS.READY, why: 'all' },
    { number: 6, topic: 'accounts: staff', status: READINESS.READY, why: 'all' },
    { number: 6, topic: 'accounts: students', status: READINESS.READY, why: 'all' },
    { number: 12, topic: 'grades in no class', status: READINESS.NOT_READY, why: 'the connection probe (KG20)' },
  ],
  ...overrides,
});
const outDir = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rules-flag-unit-')), 'out');
const absent = { exists: false, data: null, updateTime: null };

test('the lines step 6 names, and the document the rules read', () => {
  assert.deepEqual([...ENABLE_NEEDS_LINES], [1, 3, 6]);
  assert.equal(RULES_FLAG_PATH, 'platformFlags/districtTenancy');
  // The receipt's two files, by name, once: the emulator test and the January page name them by these.
  assert.equal(RULES_FLAG_RECEIPT_FILE, 'rules-flag-receipt.json');
  assert.equal(RULES_FLAG_RECEIPT_TEXT_FILE, 'rules-flag-receipt.md');
  assert.equal(READINESS_FLAG_PATH, RULES_FLAG_PATH, 'the readiness report reads the same document');
  const rules = fs.readFileSync(new URL('../../firestore.rules.district-draft', import.meta.url), 'utf8');
  assert.match(rules, /let flag = \/databases\/\$\(database\)\/documents\/platformFlags\/districtTenancy;\s*return exists\(flag\) && get\(flag\)\.data\.get\('enforced', false\) == true;/,
    'the draft rules enforce only on `enforced` exactly true, the field this writes');
});

test('the readiness report: accepted only for this project and district, under 30 minutes old, with lines 1, 3 and 6 READY', () => {
  const reasons = (r) => readinessReasons({ report: r, project: PROJECT, district: DISTRICT, now: NOW });
  assert.deepEqual(reasons(report()), [], 'a NOT READY line step 6 does not name (12) does not stop it');
  assert.match(reasons(null)[0], /not a readiness report/);
  assert.match(reasons({ ...report(), kind: 'something else' })[0], /not a readiness report/);
  assert.match(reasons(report({ project: 'demo-other' })).join(' '), /for the project "demo-other"/);
  assert.match(reasons(report({ district: 'district-b' })).join(' '), /for the district "district-b"/);
  assert.match(reasons(report({ checkedAt: new Date(NOW.getTime() - 31 * 60 * 1000).toISOString() })).join(' '), /more than 30 minutes ago/);
  assert.deepEqual(reasons(report({ checkedAt: new Date(NOW.getTime() - 29 * 60 * 1000).toISOString() })), []);
  assert.match(reasons(report({ checkedAt: new Date(NOW.getTime() + 5 * 60 * 1000).toISOString() })).join(' '), /in the future/);
  assert.match(reasons(report({ checkedAt: 'never' })).join(' '), /says no time/);
  for (const number of ENABLE_NEEDS_LINES) {
    const without = report().lines.filter((entry) => entry.number !== number);
    assert.match(reasons(report({}, without)).join(' '), new RegExp(`has no line ${number}\\.`), `line ${number} missing`);
    const notReady = report().lines.map((entry) => (entry.number === number ? { ...entry, status: READINESS.NOT_READY } : entry));
    assert.match(reasons(report({}, notReady)).join(' '), new RegExp(`Readiness line ${number} .* is NOT READY`), `line ${number} not ready`);
  }
  const noted = report().lines.map((entry) => (entry.topic === 'accounts: students' ? { ...entry, status: READINESS.NOTED } : entry));
  assert.match(reasons(report({}, noted)).join(' '), /line 6 \(accounts: students\) is NOTED.*--expect issueDistrictClaim=true/, 'every line 6 must be READY, not one of them');
});

test('the plans: on keeps every field and sets enforced; already on, or a value a receipt cannot hold, is refused', () => {
  const on = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  assert.deepEqual(on.reasons, []);
  assert.deepEqual(on.after, { exists: true, data: { enforced: true } });
  assert.match(on.fingerprint, /^[0-9a-f]{16}$/);
  const existing = { exists: true, data: { enforced: false, note: 'x' }, updateTime: '100.000000001' };
  const onExisting = planEnable({ project: PROJECT, district: DISTRICT, found: existing, reports: [report()], districtRecords: ONE, now: NOW });
  assert.deepEqual(onExisting.after.data, { enforced: true, note: 'x' });
  const later = planEnable({ project: PROJECT, district: DISTRICT, found: { ...existing, updateTime: '100.000000002' }, reports: [report()], districtRecords: ONE, now: NOW });
  assert.notEqual(later.fingerprint, onExisting.fingerprint, 'the update time is in the fingerprint: a nanosecond later is another plan');
  assert.match(planEnable({ project: PROJECT, district: DISTRICT, found: { ...existing, data: { enforced: true } }, reports: [report()], districtRecords: ONE, now: NOW }).reasons.join(' '), /already true/);
  assert.match(planEnable({ project: PROJECT, district: DISTRICT, found: { ...existing, data: { enforced: false, at: new Date() } }, reports: [report()], districtRecords: ONE, now: NOW }).reasons.join(' '), /cannot give back exactly/);
  assert.equal(planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report({ project: 'x' })], districtRecords: ONE, now: NOW }).fingerprint, null);
});

test('turning on, from absent: create, with no other write; the receipt is "pending" before it and records the write\'s time after', async () => {
  const { db, state } = recorder();
  const plan = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  db.outDir = outDir();
  const written = await applyFlagPlan({
    db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: db.outDir, confirmWrites: true, fingerprint: plan.fingerprint, now: () => NOW,
  });
  assert.deepEqual(state.writes, [{ name: 'create', args: [{ enforced: true }] }]);
  assert.deepEqual(state.receiptAtWrite, ['pending'], 'the receipt exists before the write');
  assert.equal(written.status, 'written');
  assert.equal(written.after.updateTime, '2001.000000005');
  assert.equal(fs.statSync(path.join(db.outDir, RULES_FLAG_RECEIPT_FILE)).mode & 0o777, 0o600);
  // The tool cannot see which rules are deployed: the receipt says the flag is set, never that districts are now kept apart.
  assert.equal(RULES_FLAG_SET_NOTE, 'The flag is set; the rules keep districts apart only if the deployed rules read it.');
  assert.equal(written.note, RULES_FLAG_SET_NOTE);
  const text = fs.readFileSync(path.join(db.outDir, RULES_FLAG_RECEIPT_TEXT_FILE), 'utf8');
  assert.ok(text.includes(RULES_FLAG_SET_NOTE), text);
  assert.doesNotMatch(text, /now keep districts apart/);
  assert.match(text, /- Readiness report: district district-a, made /);
  assert.deepEqual(written.districts, [DISTRICT]);
});

test('turning on, from a document: an update of every field, with the update time read as its precondition', async () => {
  const { db, state } = recorder({ data: { enforced: false, note: 'x' }, updateTime: new Timestamp(100, 7) });
  const found = { exists: true, data: { enforced: false, note: 'x' }, updateTime: '100.000000007' };
  const plan = planEnable({ project: PROJECT, district: DISTRICT, found, reports: [report()], districtRecords: ONE, now: NOW });
  db.outDir = outDir();
  await applyFlagPlan({ db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: db.outDir, confirmWrites: true, fingerprint: plan.fingerprint, now: () => NOW });
  assert.equal(state.writes.length, 1);
  const { name, args } = state.writes[0];
  assert.equal(name, 'update');
  const precondition = args.at(-1);
  assert.deepEqual(precondition, { lastUpdateTime: new Timestamp(100, 7) }, 'the update time it read, to the nanosecond');
  assert.deepEqual(args.slice(0, -1).map((value) => (value instanceof FieldPath ? value.segments : value)), [['enforced'], true, ['note'], 'x']);
  assert.deepEqual(state.data, { enforced: true, note: 'x' });
});

test('turning back: delete with the enable\'s update time when it was absent; every field back, and the extra ones deleted, when it was not', async () => {
  const one = recorder();
  const enablePlan = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  one.db.outDir = outDir();
  const receipt = await applyFlagPlan({
    db: one.db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: one.db.outDir, confirmWrites: true, fingerprint: enablePlan.fingerprint, now: () => NOW,
  });
  const found = { exists: true, data: { enforced: true }, updateTime: receipt.after.updateTime };
  const back = planTurnBack({ project: PROJECT, found, receipt });
  assert.deepEqual(back.reasons, []);
  one.db.outDir = outDir();
  await applyFlagPlan({ db: one.db, values, action: 'turn-back', project: PROJECT, receipt, operator: 'O', outDir: one.db.outDir, confirmWrites: true, fingerprint: back.fingerprint, now: () => NOW });
  assert.deepEqual(one.state.writes.at(-1), { name: 'delete', args: [{ lastUpdateTime: new Timestamp(2001, 5) }] });
  assert.equal(one.state.data, null);

  const madeUp = {
    kind: receipt.kind, action: 'enable', status: 'written', project: PROJECT, district: DISTRICT, fingerprint: 'f',
    before: { exists: true, data: { enforced: false, note: 'x' }, updateTime: '1.000000000' },
    after: { exists: true, data: { enforced: true, note: 'x' }, updateTime: '50.000000009' },
  };
  const two = recorder({ data: { enforced: true, note: 'x' }, updateTime: new Timestamp(50, 9) });
  const plan = planTurnBack({ project: PROJECT, found: { exists: true, data: { enforced: true, note: 'x' }, updateTime: '50.000000009' }, receipt: madeUp });
  two.db.outDir = outDir();
  await applyFlagPlan({ db: two.db, values, action: 'turn-back', project: PROJECT, receipt: madeUp, operator: 'O', outDir: two.db.outDir, confirmWrites: true, fingerprint: plan.fingerprint, now: () => NOW });
  assert.deepEqual(two.state.data, { enforced: false, note: 'x' });
  assert.deepEqual(two.state.writes[0].args.at(-1), { lastUpdateTime: new Timestamp(50, 9) });

  // The same fields, written again since (a later update time): refused, never turned back over.
  const rewritten = planTurnBack({ project: PROJECT, found: { exists: true, data: { enforced: true, note: 'x' }, updateTime: '51.000000000' }, receipt: madeUp });
  assert.match(rewritten.reasons.join(' '), /was written again after this receipt's run/);
  // A field the enable did not have, added since: the data differs, so it is refused, never deleted by a turn-back.
  const grown = planTurnBack({ project: PROJECT, found: { exists: true, data: { enforced: true, note: 'x', more: 1 }, updateTime: '50.000000009' }, receipt: madeUp });
  assert.match(grown.reasons.join(' '), /no longer what this receipt's run wrote/);
  // A receipt that is not an enable's, or another project's.
  assert.match(planTurnBack({ project: PROJECT, found: absent, receipt: { ...madeUp, action: 'turn-back' } }).reasons.join(' '), /not one this tool wrote when it turned the flag on/);
  assert.match(planTurnBack({ project: 'demo-other', found: { exists: true, data: { enforced: true, note: 'x' }, updateTime: '50.000000009' }, receipt: madeUp }).reasons.join(' '), /for the project "demo-flag"/);
  // A receipt that says the flag was NOT written turns nothing back, even with the document as its plan would have made it.
  const notWritten = { ...madeUp, status: 'not-written', after: { exists: true, data: { enforced: true, note: 'x' } } };
  const fromNotWritten = planTurnBack({ project: PROJECT, found: { exists: true, data: { enforced: true, note: 'x' }, updateTime: '50.000000009' }, receipt: notWritten });
  assert.match(fromNotWritten.reasons.join(' '), /the flag was NOT written/);
  assert.equal(fromNotWritten.fingerprint, null);
});

test('a write that answers an error is settled by reading again: as before, nothing was written; changed as planned, it was', async () => {
  const plan = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  const run = async (fail) => {
    const { db, state } = recorder({ fail });
    db.outDir = outDir();
    let error = null;
    try {
      await applyFlagPlan({ db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: db.outDir, confirmWrites: true, fingerprint: plan.fingerprint, now: () => NOW });
    } catch (caught) {
      error = caught;
    }
    return { error, state, receipt: JSON.parse(fs.readFileSync(path.join(db.outDir, RULES_FLAG_RECEIPT_FILE), 'utf8')) };
  };
  const refused = await run({ message: 'FAILED_PRECONDITION' });
  assert.ok(refused.error instanceof RulesFlagRefused, String(refused.error));
  assert.match(refused.error.reasons[0], /Nothing was written/);
  assert.equal(refused.receipt.status, 'not-written');
  const landed = await run({ message: 'DEADLINE_EXCEEDED', lands: (state) => { state.data = { enforced: true }; state.updateTime = new Timestamp(9, 9); } });
  assert.ok(landed.error instanceof WrittenDespiteAnError, String(landed.error));
  assert.equal(landed.receipt.status, 'written');
  assert.equal(landed.receipt.after.updateTime, '9.000000009', 'the turn-back can work from it');
});

test('nothing is read or written without every confirmation', async () => {
  const { db, state } = recorder();
  const base = { db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: outDir(), confirmWrites: true, fingerprint: 'f', now: () => NOW };
  for (const [change, why] of [[{ confirmWrites: false }, /--i-understand-this-writes/], [{ operator: '' }, /--operator/], [{ fingerprint: '' }, /--plan/], [{ outDir: '' }, /--out/], [{ action: 'other' }, /"enable" or "turn-back"/]]) {
    await assert.rejects(applyFlagPlan({ ...base, ...change }), (error) => error instanceof RulesFlagRefused && why.test(error.message));
  }
  await assert.rejects(applyFlagPlan(base), /The plan fingerprint is [0-9a-f]{16}, not f/);
  assert.deepEqual(state.writes, []);
});

/** A report for another district, as district-readiness writes it for a record in `status`. */
const otherReport = ({ district = 'district-b', status = 'active', accounts = 'none', line3 = READINESS.READY, valid = true, checkedAt } = {}) => {
  const active = valid && status === 'active';
  const kinds = { staff: accounts === 'none' ? counts(0, 0) : accounts === 'unjudged' ? counts(0, 2) : counts(), students: accounts === 'none' ? counts(0, 0) : accounts === 'unjudged' ? counts(0, 2) : counts() };
  const line6 = accounts === 'none' ? [READINESS.NOTED, 'no accounts yet: 0 carry the district\'s label'] : accounts === 'unjudged' ? [READINESS.NOTED, 'some lack the label, not judged without --expect issueDistrictClaim=true: 2 do not']
    : accounts === 'missing' ? [READINESS.NOT_READY, '2 belong to it by their record and do not'] : [READINESS.READY, '3 carry the district\'s label'];
  return report({
    district, record: { found: true, valid, status, active }, accounts: kinds, ...(checkedAt ? { checkedAt } : {}),
  }, [
    { number: 1, topic: 'record', status: active ? READINESS.READY : READINESS.NOT_READY, why: !valid ? 'the record is not valid: status must be one of …' : active ? 'the record exists, is valid and is active' : `the record says "${status}": The district is ${status}.` },
    { number: 3, topic: 'backfill classes', status: line3, why: line3 === READINESS.READY ? 'all' : '4 records without a district' },
    { number: 6, topic: 'accounts: staff', status: line6[0], why: line6[1] },
    { number: 6, topic: 'accounts: students', status: line6[0], why: line6[1] },
  ]);
};

test('another district with a record: its record valid whatever its status, line 3 READY, line 6 READY or empty; the status shown, not refused', async () => {
  const B = 'district-b';
  const both = { records: [DISTRICT, B], leftovers: [] };
  const reasons = (reports, districtRecords = both) => readinessReasonsForAll({ reports, project: PROJECT, district: DISTRICT, districtRecords, now: NOW });
  assert.deepEqual(reasons([report()], ONE), [], 'one district, one report');
  assert.match(reasons([report()]).join(' '), /More than one district has a record \(district-a, district-b\).*None was given for "district-b"/);
  assert.match(reasons([report()], { records: [B], leftovers: [] }).join(' '), /None was given for "district-b"/, 'a record for another district only: still both');
  assert.match(reasons([report()], null).join(' '), /could not be listed/);

  // Allowed, each case the audit probed: B active with no accounts yet; setup; suspended (accounts labelled); ended as the purge leaves it.
  for (const b of [otherReport(), otherReport({ status: 'setup' }), otherReport({ status: 'suspended', accounts: 'labelled' }), otherReport({ status: 'ended' }), otherReport({ accounts: 'labelled' })]) {
    assert.deepEqual(reasons([report(), b]), [], `${b.record.status}, line 6 ${b.lines.at(-1).status}`);
    assert.deepEqual(reasons([b, report()]), [], 'in any order');
  }
  assert.deepEqual(districtStatuses({ reports: [report(), otherReport({ status: 'ended' })], districts: [DISTRICT, B] }),
    [{ district: DISTRICT, status: 'active', active: true }, { district: B, status: 'ended', active: false }]);

  // Refused for another district: a record not valid; line 3; line 6 with accounts unlabelled, judged or not; a report without the facts.
  assert.match(reasons([report(), otherReport({ valid: false })]).join(' '), /District "district-b": Its record is not valid \(readiness line 1: the record is not valid: status must be one of …\)/);
  assert.match(reasons([report(), otherReport({ line3: READINESS.NOT_READY })]).join(' '), /District "district-b": Readiness line 3 .* is NOT READY/);
  const unjudged = reasons([report(), otherReport({ accounts: 'unjudged' })]).join(' ');
  assert.match(unjudged, /District "district-b": Readiness line 6 \(accounts: staff\) is NOTED.*\(line 6 is judged only when the report is run with --expect issueDistrictClaim=true\)/);
  const missing = reasons([report(), otherReport({ accounts: 'missing' })]).join(' ');
  assert.match(missing, /District "district-b": Readiness line 6 \(accounts: staff\) is NOT READY/);
  assert.doesNotMatch(missing, /--expect issueDistrictClaim=true\)/, 'judged: no hint');
  const { record: _record, accounts: _accounts, ...older } = otherReport();
  assert.match(reasons([report(), older]).join(' '), /District "district-b": .*holds no `record` and `accounts` facts .*run it again/);
  assert.match(reasons([report(), otherReport({ checkedAt: new Date(NOW.getTime() - 31 * 60 * 1000).toISOString() })]).join(' '), /District "district-b": .*more than 30 minutes ago/);
  assert.match(reasons([report(), otherReport(), otherReport()]).join(' '), /2 readiness reports are for the district "district-b"/);
  assert.match(reasons([report(), otherReport(), otherReport({ district: 'district-c' })]).join(' '), /"district-c", which is not "district-a" and has no record/);

  // The district named keeps today's: line 1 READY (active), line 6 READY. No accounts yet is refused, without the hint.
  const namedEmpty = reasons([otherReport({ district: DISTRICT }), otherReport()]).join(' ');
  assert.match(namedEmpty, /District "district-a": Readiness line 6 \(accounts: staff\) is NOTED: no accounts yet/);
  assert.doesNotMatch(namedEmpty, /--expect issueDistrictClaim=true\)/, 'no accounts yet is not "run without --expect"');
  assert.match(reasons([otherReport({ district: DISTRICT, accounts: 'unjudged' }), otherReport()]).join(' '), /District "district-a": Readiness line 6 .* is NOTED.*\(line 6 is judged only when the report is run with --expect issueDistrictClaim=true\)/);
  assert.match(reasons([otherReport({ district: DISTRICT, status: 'suspended', accounts: 'labelled' }), otherReport()]).join(' '), /District "district-a": Readiness line 1 \(record\) is NOT READY: the record says "suspended"/);

  // Documents under districts/<id> with no record document: refused, by name.
  assert.deepEqual(reasons([report()], { records: [DISTRICT], leftovers: ['district-c'] }), ['There are documents under districts/district-c with no record; remove them or write the record.']);

  const two = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report(), otherReport({ status: 'ended' })], districtRecords: both, now: NOW });
  assert.deepEqual(two.reasons, []);
  assert.deepEqual(two.districts, [DISTRICT, B]);
  const one = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  assert.notEqual(two.fingerprint, one.fingerprint, 'the districts are in the fingerprint');
  assert.equal(planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: both, now: NOW }).fingerprint, null);
});

test('the records are read again at the write; turned back, it turns on again with another district ended', async () => {
  const B = 'district-b';
  const one = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  // A second district's record appears between the dry run and --execute: read again, refused, nothing written.
  const appeared = recorder({ records: [DISTRICT, B] });
  appeared.db.outDir = outDir();
  await assert.rejects(applyFlagPlan({
    db: appeared.db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: appeared.db.outDir, confirmWrites: true, fingerprint: one.fingerprint, now: () => NOW,
  }), (error) => error instanceof RulesFlagRefused && /None was given for "district-b"/.test(error.message));
  // Leftover documents appear: refused by name.
  const leftover = recorder({ leftovers: ['district-c'] });
  leftover.db.outDir = outDir();
  await assert.rejects(applyFlagPlan({
    db: leftover.db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: leftover.db.outDir, confirmWrites: true, fingerprint: one.fingerprint, now: () => NOW,
  }), (error) => error instanceof RulesFlagRefused && /documents under districts\/district-c with no record; remove them or write the record/.test(error.message));
  assert.deepEqual([...appeared.state.writes, ...leftover.state.writes], []);

  // B ended as the purge leaves it: on, back, and on again.
  const { db, state } = recorder({ records: [DISTRICT, B] });
  const ended = () => otherReport({ status: 'ended', checkedAt: new Date(NOW.getTime() - 60 * 1000).toISOString() });
  const enable = async () => {
    const found = await readFlag(db);
    const plan = planEnable({ project: PROJECT, district: DISTRICT, found, reports: [report(), ended()], districtRecords: { records: [DISTRICT, B], leftovers: [] }, now: NOW });
    assert.deepEqual(plan.reasons, []);
    db.outDir = outDir();
    return applyFlagPlan({ db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report(), ended()], operator: 'O', outDir: db.outDir, confirmWrites: true, fingerprint: plan.fingerprint, now: () => NOW });
  };
  const first = await enable();
  assert.deepEqual(first.readiness, [
    { district: DISTRICT, checkedAt: report().checkedAt, recordStatus: 'active', active: true },
    { district: B, checkedAt: ended().checkedAt, recordStatus: 'ended', active: false },
  ]);
  assert.match(fs.readFileSync(path.join(db.outDir, RULES_FLAG_RECEIPT_TEXT_FILE), 'utf8'),
    /district district-a, made .*; its record is "active"\n- Readiness report: district district-b, made .*; its record is "ended" \(NOT ACTIVE: shown, not refused\)/);
  const back = planTurnBack({ project: PROJECT, found: await readFlag(db), receipt: first });
  assert.deepEqual(back.reasons, []);
  db.outDir = outDir();
  await applyFlagPlan({ db, values, action: 'turn-back', project: PROJECT, receipt: first, operator: 'O', outDir: db.outDir, confirmWrites: true, fingerprint: back.fingerprint, now: () => NOW });
  assert.equal(state.data, null);
  await enable();
  assert.deepEqual(state.data, { enforced: true }, 'turned on again, B still ended');
  assert.deepEqual(state.writes.map((write) => write.name), ['create', 'delete', 'create']);
});
