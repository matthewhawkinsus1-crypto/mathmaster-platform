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
// emulator and the two-district rules (firestore.rules).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  ENABLE_NEEDS_LINES, RULES_FLAG_PATH, RULES_FLAG_RECEIPT_FILE, RULES_FLAG_RECEIPT_TEXT_FILE, RULES_FLAG_SET_NOTE, RulesFlagRefused, SHARED_SETTINGS_DISTRICT_FIELD, WrittenDespiteAnError,
  accountsText, applyFlagPlan, districtStatuses, dryRunReadinessLine, planEnable, planTurnBack, readFlag, readinessReasons, readinessReasonsForAll,
} from '../../scripts/lib/districtRulesFlag.mjs';
import { READINESS, READINESS_REPORT_KIND, RULES_FLAG_PATH as READINESS_FLAG_PATH } from '../../scripts/lib/districtReadiness.mjs';

const PROJECT = 'demo-flag';
const DISTRICT = 'district-a';
const RECORDS = [DISTRICT];
/** What turning it on writes: the switch, and the one district the shared settings documents belong to. */
const ON = Object.freeze({ enforced: true, sharedSettingsDistrict: DISTRICT });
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
    { number: 1, topic: 'record', status: READINESS.READY, why: 'active', code: 'active' },
    { number: 3, topic: 'backfill classes', status: READINESS.READY, why: 'all' },
    { number: 6, topic: 'accounts: staff', status: READINESS.READY, why: 'all', code: 'all-labelled' },
    { number: 6, topic: 'accounts: students', status: READINESS.READY, why: 'all', code: 'all-labelled' },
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
  const rules = fs.readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
  assert.match(rules, /let flag = \/databases\/\$\(database\)\/documents\/platformFlags\/districtTenancy;\s*return exists\(flag\) && get\(flag\)\.data\.get\('enforced', false\) == true;/,
    'the rules enforce only on `enforced` exactly true, the field this writes');
});

// ADDING A FEATURE MUST NOT INVALIDATE A STORED RECORD (AGENTS.md, "District records"): a record that does not
// store a feature added after it was written is valid, and readiness carries that as information on line 1
// itself, so the flag is turned on for it as for any other; the dry run shows the note.
test('a record that does not store a feature: line 1 carries the note as its info, the flag is turned on, and the dry run shows the note', () => {
  const NOTE = 'features not stored, read as off: pilotReport. Rewrite the record to store it when convenient.';
  const noted = (base = report()) => ({ ...base, lines: base.lines.map((entry) => (entry.number === 1 ? { ...entry, info: NOTE } : entry)) });
  assert.deepEqual(readinessReasons({ report: noted(), project: PROJECT, district: DISTRICT, now: NOW }), []);
  const plan = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [noted()], districtRecords: ONE, now: NOW });
  assert.deepEqual(plan.reasons, []);
  assert.deepEqual(plan.after, { exists: true, data: ON });
  assert.equal(plan.fingerprint, planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW }).fingerprint, 'the note changes nothing the plan writes');
  // The dry run's line for each district shows its note.
  const [status] = districtStatuses({ reports: [noted()], districts: [DISTRICT] });
  assert.equal(status.note, NOTE);
  assert.equal(dryRunReadinessLine({ district: DISTRICT, made: 'T', named: true, note: status.note }),
    `The readiness report for district "district-a" (made T) has lines 1, 3 and 6 READY. Note on its record: ${NOTE}`);
  assert.equal(dryRunReadinessLine({ district: 'district-b', made: 'T', named: false, status: 'active', active: true, note: NOTE }),
    `The readiness report for district "district-b" (made T): its record is valid, lines 3 and 6 allow it. Its record is "active". Note on its record: ${NOTE}`);
  // Why the note is not a line of its own: a second line 1 is a report the tool cannot read, and refuses.
  const secondLine = { ...report(), lines: [...report().lines, { number: 1, topic: 'record features', status: READINESS.NOTED, why: NOTE }] };
  assert.match(readinessReasons({ report: secondLine, project: PROJECT, district: DISTRICT, now: NOW }).join(' '), /an older scripts\/district-readiness\.mjs made it/);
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
    // Not ready, with the facts and codes a readiness report gives for it: line 1 a suspended record; line 6 accounts without the label.
    const code = { 1: 'not-active', 3: undefined, 6: 'lack-label' }[number];
    const notReady = report().lines.map((entry) => (entry.number === number ? { ...entry, status: READINESS.NOT_READY, ...(code ? { code } : {}) } : entry));
    const facts = number === 1 ? { record: { found: true, valid: true, status: 'suspended', active: false } } : number === 6 ? { accounts: { staff: counts(1, 2), students: counts(1, 2) } } : {};
    assert.match(reasons(report(facts, notReady)).join(' '), new RegExp(`Readiness line ${number} .* is NOT READY`), `line ${number} not ready`);
  }
  const noted = report().lines.map((entry) => (entry.topic === 'accounts: students' ? { ...entry, status: READINESS.NOTED, code: 'not-judged' } : entry));
  assert.match(reasons(report({}, noted)).join(' '), /line 6 \(accounts: students\) is NOTED.*--expect issueDistrictClaim=true/, 'every line 6 must be READY, not one of them');
});

test('the plans: on keeps every field and sets enforced; already on, or a value a receipt cannot hold, is refused', () => {
  const on = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  assert.deepEqual(on.reasons, []);
  assert.deepEqual(on.after, { exists: true, data: ON });
  assert.match(on.fingerprint, /^[0-9a-f]{16}$/);
  const existing = { exists: true, data: { enforced: false, note: 'x' }, updateTime: '100.000000001' };
  const onExisting = planEnable({ project: PROJECT, district: DISTRICT, found: existing, reports: [report()], districtRecords: ONE, now: NOW });
  assert.deepEqual(onExisting.after.data, { ...ON, note: 'x' });
  const later = planEnable({ project: PROJECT, district: DISTRICT, found: { ...existing, updateTime: '100.000000002' }, reports: [report()], districtRecords: ONE, now: NOW });
  assert.notEqual(later.fingerprint, onExisting.fingerprint, 'the update time is in the fingerprint: a nanosecond later is another plan');
  assert.match(planEnable({ project: PROJECT, district: DISTRICT, found: { ...existing, data: { enforced: true } }, reports: [report()], districtRecords: ONE, now: NOW }).reasons.join(' '), /already true/);
  assert.match(planEnable({ project: PROJECT, district: DISTRICT, found: { ...existing, data: { enforced: false, at: new Date() } }, reports: [report()], districtRecords: ONE, now: NOW }).reasons.join(' '), /cannot give back exactly/);
  assert.equal(planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report({ project: 'x' })], districtRecords: ONE, now: NOW }).fingerprint, null);
});

test('whose the shared settings documents are: the only district there is; with more, the one typed out, a district with a record', () => {
  const B = 'district-b';
  const plan = (districtRecords, reports, sharedSettingsDistrict) => planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports, districtRecords, sharedSettingsDistrict, now: NOW });
  const both = { records: [DISTRICT, B], leftovers: [] };
  assert.equal(SHARED_SETTINGS_DISTRICT_FIELD, 'sharedSettingsDistrict');
  const rules = fs.readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
  assert.ok(rules.includes(`isCallerDistrict(get(flag).data.get('${SHARED_SETTINGS_DISTRICT_FIELD}', ''))`), 'the rules read the field this writes');
  assert.deepEqual(plan(ONE, [report()]).after.data, ON, 'one district: its own');
  assert.match(plan(ONE, [report()], B).reasons.join(' '), /cannot belong to "district-b": it is not a district with a record \(district-a\)/);
  const two = [report(), otherReport()];
  const unnamed = plan(both, two);
  assert.match(unnamed.reasons.join(' '), /say which one the shared settings documents .* belong to/);
  assert.equal(unnamed.fingerprint, null, 'nothing can be written without it');
  assert.deepEqual(plan(both, two, DISTRICT).after.data, ON);
  assert.deepEqual(plan(both, two, B).after.data, { enforced: true, sharedSettingsDistrict: B });
  assert.notEqual(plan(both, two, B).fingerprint, plan(both, two, DISTRICT).fingerprint, 'the district named is in the fingerprint');
});

test('turning on, from absent: create, with no other write; the receipt is "pending" before it and records the write\'s time after', async () => {
  const { db, state } = recorder();
  const plan = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  db.outDir = outDir();
  const written = await applyFlagPlan({
    db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: db.outDir, confirmWrites: true, fingerprint: plan.fingerprint, now: () => NOW,
  });
  assert.deepEqual(state.writes, [{ name: 'create', args: [ON] }]);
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
  assert.deepEqual(args.slice(0, -1).map((value) => (value instanceof FieldPath ? value.segments : value)), [['enforced'], true, ['note'], 'x', ['sharedSettingsDistrict'], DISTRICT]);
  assert.deepEqual(state.data, { ...ON, note: 'x' });
});

test('turning back: delete with the enable\'s update time when it was absent; every field back, and the extra ones deleted, when it was not', async () => {
  const one = recorder();
  const enablePlan = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report()], districtRecords: ONE, now: NOW });
  one.db.outDir = outDir();
  const receipt = await applyFlagPlan({
    db: one.db, values, action: 'enable', project: PROJECT, district: DISTRICT, reports: [report()], operator: 'O', outDir: one.db.outDir, confirmWrites: true, fingerprint: enablePlan.fingerprint, now: () => NOW,
  });
  const found = { exists: true, data: ON, updateTime: receipt.after.updateTime };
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
  const landed = await run({ message: 'DEADLINE_EXCEEDED', lands: (state) => { state.data = { ...ON }; state.updateTime = new Timestamp(9, 9); } });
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
  // Each kind's counts and line 6, as district-readiness gives them: none yet; some unlabelled, not judged; some unlabelled, judged; all labelled.
  const SHAPES = {
    none: [counts(0, 0), READINESS.NOTED, 'no-accounts', 'no accounts yet: 0 carry the district\'s label'],
    unjudged: [counts(0, 2), READINESS.NOTED, 'not-judged', 'some lack the label, not judged without --expect issueDistrictClaim=true: 2 do not'],
    missing: [counts(1, 2), READINESS.NOT_READY, 'lack-label', '2 belong to it by their record and do not'],
    labelled: [counts(), READINESS.READY, 'all-labelled', '3 carry the district\'s label'],
  };
  // 'teacher-unlabelled': one teacher without the label (judged), every student labelled.
  const [staffShape, studentShape] = accounts === 'teacher-unlabelled' ? [[counts(2, 1), READINESS.NOT_READY, 'lack-label', '1 belongs to it by its record and does not'], SHAPES.labelled] : [SHAPES[accounts], SHAPES[accounts]];
  return report({
    district, record: { found: true, valid, status, active }, accounts: { staff: staffShape[0], students: studentShape[0] }, ...(checkedAt ? { checkedAt } : {}),
  }, [
    {
      number: 1, topic: 'record', status: active ? READINESS.READY : READINESS.NOT_READY, code: !valid ? 'not-valid' : active ? 'active' : 'not-active',
      why: !valid ? 'the record is not valid: status must be one of …' : active ? 'the record exists, is valid and is active' : `the record says "${status}": The district is ${status}.`,
    },
    { number: 3, topic: 'backfill classes', status: line3, why: line3 === READINESS.READY ? 'all' : '4 records without a district' },
    { number: 6, topic: 'accounts: staff', status: staffShape[1], code: staffShape[2], why: staffShape[3] },
    { number: 6, topic: 'accounts: students', status: studentShape[1], code: studentShape[2], why: studentShape[3] },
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
  assert.deepEqual(districtStatuses({ reports: [report(), otherReport({ status: 'ended' })], districts: [DISTRICT, B] }), [
    { district: DISTRICT, status: 'active', active: true, accounts: { staff: counts(), students: counts() }, note: null },
    { district: B, status: 'ended', active: false, accounts: { staff: counts(0, 0), students: counts(0, 0) }, note: null },
  ]);

  // A district not active whose accounts lack the label: nothing can label them (the claims tool refuses it; the server does not
  // sign them in), so they never block. Shown with their counts. The same while active: refused.
  for (const status of ['suspended', 'setup', 'ended']) {
    for (const accounts of ['teacher-unlabelled', 'unjudged', 'missing']) assert.deepEqual(reasons([report(), otherReport({ status, accounts })]), [], `${status}, ${accounts}`);
  }
  const activeUnlabelled = reasons([report(), otherReport({ accounts: 'teacher-unlabelled' })]);
  assert.deepEqual(activeUnlabelled, ['District "district-b": Readiness line 6 (accounts: staff) is NOT READY: 1 belongs to it by its record and does not.'], 'judged: no hint');
  assert.equal(accountsText(otherReport({ status: 'suspended', accounts: 'teacher-unlabelled' }).accounts),
    'staff: 2 with its label, 1 without, 0 with another district\'s, 0 with no record; students: 3 with its label, 0 without, 0 with another district\'s, 0 with no record');
  // The dry run's line: line 6 is said to allow only an active district; for one not active it is not judged.
  const suspendedB = otherReport({ status: 'suspended', accounts: 'teacher-unlabelled' });
  assert.equal(dryRunReadinessLine({ district: 'district-b', made: 'T', named: false, status: 'suspended', active: false, accounts: suspendedB.accounts }),
    'The readiness report for district "district-b" (made T): its record is valid, line 3 allows it; line 6 not judged (not active). Its record is "suspended": NOT ACTIVE (shown, not refused). Its accounts, which nothing can label while it is not active: staff: 2 with its label, 1 without, 0 with another district\'s, 0 with no record; students: 3 with its label, 0 without, 0 with another district\'s, 0 with no record.');
  assert.equal(dryRunReadinessLine({ district: 'district-b', made: 'T', named: false, status: 'active', active: true }),
    'The readiness report for district "district-b" (made T): its record is valid, lines 3 and 6 allow it. Its record is "active".');
  assert.equal(dryRunReadinessLine({ district: 'district-a', made: 'T', named: true }), 'The readiness report for district "district-a" (made T) has lines 1, 3 and 6 READY.');

  // An account with neither a label nor a record: the report as line 6 now judges it is refused by its line; one made
  // before line 6 judged those (READY beside the count) is refused as disagreeing; a disabled one refuses nothing.
  const withNoRecord = (kind, noRecord, noRecordDisabled, change) => {
    const made = report({ accounts: { staff: counts(), students: counts(), [kind]: { ...counts(), noRecord, ...(noRecordDisabled === undefined ? {} : { noRecordDisabled }) } } });
    made.lines = made.lines.map((entry) => (entry.topic === `accounts: ${kind}` ? { ...entry, ...change } : entry));
    return readinessReasons({ report: made, project: PROJECT, district: DISTRICT, now: NOW }).join(' ');
  };
  for (const kind of ['staff', 'students']) {
    assert.match(withNoRecord(kind, 1, 0, { status: READINESS.NOT_READY, code: 'no-record', why: '1 have no record to read' }), new RegExp(`^Readiness line 6 \\(accounts: ${kind}\\) is NOT READY: 1 have no record to read\\.$`));
    assert.match(withNoRecord(kind, 1, undefined, {}), new RegExp(`facts and its own lines disagree \\(line 6 \\(accounts: ${kind}\\) is READY, and 1 have neither a label nor a record\\)`));
    assert.equal(withNoRecord(kind, 2, 2, {}), '');
    assert.match(withNoRecord(kind, 1, 2, {}), /has no counts/, 'more disabled than there are');
  }
  // A report whose facts and lines disagree, as a hand edit or a bug would leave it: refused, for the district named or another.
  const flipped = otherReport({ status: 'ended' });
  flipped.record.valid = false;
  assert.match(reasons([report(), flipped]).join(' '), /District "district-b": The readiness report's facts and its own lines disagree \(record\.valid is false, line 1 says "not-active"\)/);
  const zeroed = otherReport({ accounts: 'teacher-unlabelled' });
  zeroed.accounts.staff = counts(0, 0);
  assert.match(reasons([report(), zeroed]).join(' '), /disagree \(line 6 \(accounts: staff\) says "lack-label", its counts are 0 with the label and 0 without\)/);
  const emptied = otherReport({ status: 'suspended' });
  emptied.accounts.students = counts(4, 0);
  assert.match(reasons([report(), emptied]).join(' '), /disagree \(line 6 \(accounts: students\) says "no-accounts", its counts are 4 with the label/);
  const named = report();
  named.record.active = false;
  assert.match(reasons([named, otherReport()]).join(' '), /District "district-a": .*disagree \(record\.active is false, line 1 is READY "active"\)/);
  const notFound = otherReport({ status: 'ended' });
  notFound.record.found = false;
  assert.match(reasons([report(), notFound]).join(' '), /record\.found is false, line 1 says "not-active"/);
  const noCode = otherReport();
  delete noCode.lines[0].code;
  assert.match(reasons([report(), noCode]).join(' '), /no `code` on line 1 and line 6 .*run it again/);

  // Refused for another district: a record not valid; line 3; line 6 with accounts unlabelled, judged or not; a report without the facts.
  assert.match(reasons([report(), otherReport({ valid: false })]).join(' '), /District "district-b": Its record is not valid \(readiness line 1: the record is not valid: status must be one of …\)/);
  assert.match(reasons([report(), otherReport({ line3: READINESS.NOT_READY })]).join(' '), /District "district-b": Readiness line 3 .* is NOT READY/);
  const unjudged = reasons([report(), otherReport({ accounts: 'unjudged' })]).join(' ');
  assert.match(unjudged, /District "district-b": Readiness line 6 \(accounts: staff\) is NOTED.*\(line 6 is judged only when the report is run with --expect issueDistrictClaim=true\)/);
  const missing = reasons([report(), otherReport({ accounts: 'missing' })]).join(' ');
  assert.match(missing, /District "district-b": Readiness line 6 \(accounts: staff\) is NOT READY/);
  assert.doesNotMatch(missing, /--expect issueDistrictClaim=true\)/, 'judged: no hint');
  const { record: _record, accounts: _accounts, ...older } = otherReport();
  assert.match(reasons([report(), older]).join(' '), /District "district-b": .*holds no `record` and `accounts` facts, .*\(an older scripts\/district-readiness\.mjs made it\): run it again/);
  assert.match(reasons([report(), otherReport({ checkedAt: new Date(NOW.getTime() - 31 * 60 * 1000).toISOString() })]).join(' '), /District "district-b": .*more than 30 minutes ago/);
  assert.match(reasons([report(), otherReport(), otherReport()]).join(' '), /2 readiness reports are for the district "district-b"/);
  assert.match(reasons([report(), otherReport(), otherReport({ district: 'district-c' })]).join(' '), /"district-c", which is not "district-a" and has no record/);

  // The district named keeps today's: line 1 READY (active), line 6 READY. No accounts yet is refused, without the hint.
  const namedEmpty = reasons([otherReport({ district: DISTRICT }), otherReport()]).join(' ');
  assert.match(namedEmpty, /District "district-a": Readiness line 6 \(accounts: staff\) is NOTED: no accounts yet/);
  assert.doesNotMatch(namedEmpty, /--expect issueDistrictClaim=true\)/, 'no accounts yet is not "run without --expect"');
  assert.match(reasons([otherReport({ district: DISTRICT, accounts: 'unjudged' }), otherReport()]).join(' '), /District "district-a": Readiness line 6 .* is NOTED.*\(line 6 is judged only when the report is run with --expect issueDistrictClaim=true\)/);
  assert.match(reasons([otherReport({ district: DISTRICT, status: 'suspended', accounts: 'labelled' }), otherReport()]).join(' '), /District "district-a": Readiness line 1 \(record\) is NOT READY: the record says "suspended"/);

  // Documents under districts/<id> with no record document: refused, by name, once (a report for it, or it being named, adds nothing).
  const leftoverOnly = ['There are documents under districts/district-c with no record; remove them or write the record.'];
  assert.deepEqual(reasons([report()], { records: [DISTRICT], leftovers: ['district-c'] }), leftoverOnly);
  assert.deepEqual(reasons([report(), otherReport({ district: 'district-c' })], { records: [DISTRICT], leftovers: ['district-c'] }), leftoverOnly);
  assert.deepEqual(readinessReasonsForAll({ reports: [otherReport({ district: 'district-c' })], project: PROJECT, district: 'district-c', districtRecords: { records: [], leftovers: ['district-c'] }, now: NOW }), leftoverOnly);

  const two = planEnable({ project: PROJECT, district: DISTRICT, found: absent, reports: [report(), otherReport({ status: 'ended' })], districtRecords: both, sharedSettingsDistrict: DISTRICT, now: NOW });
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
    const plan = planEnable({ project: PROJECT, district: DISTRICT, found, reports: [report(), ended()], districtRecords: { records: [DISTRICT, B], leftovers: [] }, sharedSettingsDistrict: DISTRICT, now: NOW });
    assert.deepEqual(plan.reasons, []);
    db.outDir = outDir();
    return applyFlagPlan({ db, values, action: 'enable', project: PROJECT, district: DISTRICT, sharedSettingsDistrict: DISTRICT, reports: [report(), ended()], operator: 'O', outDir: db.outDir, confirmWrites: true, fingerprint: plan.fingerprint, now: () => NOW });
  };
  const first = await enable();
  assert.deepEqual(first.readiness, [
    { district: DISTRICT, checkedAt: report().checkedAt, recordStatus: 'active', active: true, accounts: { staff: counts(), students: counts() } },
    { district: B, checkedAt: ended().checkedAt, recordStatus: 'ended', active: false, accounts: ended().accounts },
  ]);
  assert.match(fs.readFileSync(path.join(db.outDir, RULES_FLAG_RECEIPT_TEXT_FILE), 'utf8'),
    /district district-a, made .*; its record is "active"\n- Readiness report: district district-b, made .*; its record is "ended" \(NOT ACTIVE: shown, not refused; accounts staff: 0 with its label, 0 without/);
  const back = planTurnBack({ project: PROJECT, found: await readFlag(db), receipt: first });
  assert.deepEqual(back.reasons, []);
  db.outDir = outDir();
  await applyFlagPlan({ db, values, action: 'turn-back', project: PROJECT, receipt: first, operator: 'O', outDir: db.outDir, confirmWrites: true, fingerprint: back.fingerprint, now: () => NOW });
  assert.equal(state.data, null);
  await enable();
  assert.deepEqual(state.data, ON, 'turned on again, B still ended');
  assert.deepEqual(state.writes.map((write) => write.name), ['create', 'delete', 'create']);
});
