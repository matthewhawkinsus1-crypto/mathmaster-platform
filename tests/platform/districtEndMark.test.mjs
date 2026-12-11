// MARKING A DISTRICT ENDED: each decision of scripts/lib/districtEndMark.mjs,
// without a database (the real script against Firestore:
// tests/integration/districtEndMark, npm run test:district-end-mark:emulator).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { buildDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import {
  DistrictEndMarkRefused, END_MARK_RECEIPT_KIND, applyPlan, planEnd, planFingerprint, planUndo,
} from '../../scripts/lib/districtEndMark.mjs';

const ID = 'end-mark-unit';
const found = (overrides = {}) => {
  const { record, settings } = districtRecordFromProfile(buildDistrictProfile(ID, { name: 'Unit', shortName: 'Unit', state: 'TX' }));
  return { record: { ...record, ...overrides }, settings };
};
const TODAY = '2026-12-11';
const end = (args = {}) => planEnd({ project: 'demo-unit', district: ID, found: found(), endedAt: '2026-10-30', today: TODAY, ...args });

test('a mark changes status and endedAt only, and its fingerprint is of exactly that change', () => {
  const plan = end();
  assert.deepEqual([plan.reasons, plan.before, plan.after], [[], { status: 'active', endedAt: null }, { status: 'ended', endedAt: '2026-10-30' }]);
  assert.equal(plan.fingerprint, planFingerprint({ action: 'end', project: 'demo-unit', district: ID, before: plan.before, after: plan.after }));
  assert.notEqual(end({ project: 'demo-other' }).fingerprint, plan.fingerprint, 'the project is part of it');
  assert.notEqual(end({ found: found({ status: 'suspended' }) }).fingerprint, plan.fingerprint, 'and the state it starts from');
});

test('refused: no project, no district, not a day, a day after today, no record, a record of another id, already ended', () => {
  const reason = (args) => end(args).reasons.join(' ');
  assert.match(reason({ project: '' }), /project id is needed/);
  assert.match(reason({ district: '' }), /district is needed/);
  assert.match(reason({ endedAt: '2026-02-30' }), /YYYY-MM-DD/);
  assert.match(reason({ endedAt: '2026-12-12' }), /after today/);
  assert.match(reason({ found: { record: null, settings: null } }), /There is no record/);
  assert.match(reason({ found: found({ id: 'someone-else' }) }), /names a different district/);
  assert.match(reason({ found: found({ status: 'ended', endedAt: '2026-01-01' }) }), /already marked ended/);
  assert.equal(end({ found: { record: null, settings: null } }).fingerprint, null, 'no fingerprint for a refused plan');
});

test('the undo restores the receipt\'s before, only while the record is still what the mark made it', () => {
  const mark = end();
  const receipt = { kind: END_MARK_RECEIPT_KIND, action: 'end', project: 'demo-unit', district: ID, before: mark.before, after: mark.after };
  const marked = found({ status: 'ended', endedAt: '2026-10-30' });
  const undo = planUndo({ project: 'demo-unit', district: ID, found: marked, receipt });
  assert.deepEqual([undo.reasons, undo.after], [[], { status: 'active', endedAt: null }]);
  assert.match(planUndo({ project: 'demo-unit', district: ID, found: found({ status: 'ended', endedAt: '2026-10-31' }), receipt }).reasons.join(' '), /no longer what the mark made it/);
  assert.match(planUndo({ project: 'demo-unit', district: 'someone', found: marked, receipt }).reasons.join(' '), /The receipt is for the district/);
  assert.match(planUndo({ project: 'demo-unit', district: ID, found: marked, receipt: { ...receipt, kind: 'other' } }).reasons.join(' '), /not one this tool wrote/);
});

test('applyPlan refuses before opening anything when a confirmation is missing, and writes into a new directory only', async () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'end-mark-unit-'));
  fs.writeFileSync(path.join(outDir, 'already-here'), 'x');
  let transactions = 0;
  const db = { runTransaction: async () => { transactions += 1; } };
  const base = { db, action: 'end', project: 'demo-unit', district: ID, endedAt: '2026-10-30', operator: 'Op', outDir: path.join(outDir, 'new'), confirmWrites: true, fingerprint: 'f' };
  for (const missing of [{ confirmWrites: false }, { operator: '' }, { fingerprint: '' }, { outDir: '' }, { outDir }, { db: null }, { action: 'other' }]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(applyPlan({ ...base, ...missing }), DistrictEndMarkRefused, JSON.stringify(Object.keys(missing)));
  }
  assert.equal(transactions, 0, 'no transaction was opened');
  fs.rmSync(outDir, { recursive: true, force: true });
});
