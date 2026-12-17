// TURNING THE RESTROOM PASS ON FOR A DISTRICT: the district record writer's one change to a live record
// (scripts/lib/districtRecordWriter.mjs planRestroomPassChange, applyRestroomPassChange), which
// scripts/set-district-restroom-pass.mjs runs (docs/plans/2026-12-16-restroom-pass-district-design.md, 6.4 and
// section 12, step 7's tests: the dry run changes nothing; a fingerprint from another plan is refused; bounds are
// enforced; a school switch is refused while the district is off).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { buildDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import {
  RESTROOM_PASS_RECEIPT_KIND, RestroomPassChangeRefused, applyRestroomPassChange, planRestroomPassChange,
} from '../../scripts/lib/districtRecordWriter.mjs';

const ID = 'rp-unit';
const PROJECT = 'demo-unit';
const found = (profile = {}) => {
  const { record, settings } = districtRecordFromProfile(buildDistrictProfile(ID, { name: 'Unit', shortName: 'Unit', state: 'TX', ...profile }));
  return { record, settings };
};
const ON = { features: { restroomPass: true }, settings: { restroomPass: { schoolsOn: 'all' } } };
const plan = (change, at = found()) => planRestroomPassChange({ project: PROJECT, district: ID, found: at, change });

test('the change is the four fields and nothing else, with a fingerprint of exactly it', () => {
  const on = plan({ on: true, schoolsOn: 'all', keepRecords: { mode: 'days', days: 365 } });
  assert.deepEqual(on.reasons, []);
  assert.deepEqual(on.before, { on: false, entitled: null, schoolsOn: null, keepRecords: null });
  assert.deepEqual(on.after, { on: true, entitled: null, schoolsOn: 'all', keepRecords: { mode: 'days', days: 365 } });
  const before = found();
  const changed = (left, right) => Object.keys({ ...left, ...right }).filter((key) => JSON.stringify(left[key]) !== JSON.stringify(right[key]));
  assert.deepEqual(changed(before.record, on.next.record), ['features']);
  assert.deepEqual(changed(before.record.features, on.next.record.features), ['restroomPass']);
  assert.deepEqual(changed(before.settings.values, on.next.settings.values), ['restroomPass']);
  assert.notEqual(planRestroomPassChange({ project: 'demo-other', district: ID, found: found(), change: { on: true } }).fingerprint, plan({ on: true }).fingerprint, 'the project is part of it');
  assert.notEqual(plan({ on: true, schoolsOn: 'all' }).fingerprint, plan({ on: true, schoolsOn: [] }).fingerprint, 'and the change');
});

test('refused: no change, the same state, a school list or retention while off, the district\'s own settings lost, out of bounds', () => {
  const reason = (change, at) => plan(change, at).reasons.join(' ');
  assert.match(reason({}), /Say what to change/);
  assert.match(reason({ on: false }), /already as asked/);
  assert.match(reason({ schoolsOn: 'all' }), /set only while the pass is on/, 'a school switch while the district is off');
  assert.match(reason({ on: false, keepRecords: { mode: 'days', days: 30 } }, found(ON)), /set only while the pass is on/);
  assert.match(reason({ on: false }, found({ features: { restroomPass: true }, settings: { restroomPass: { schoolsOn: 'all', weeklyLimitDefault: 3 } } })), /weeklyLimitDefault, which this tool did not set/);
  assert.match(reason({ on: true, keepRecords: { mode: 'days', days: 0 } }), /would not be valid/, 'bounds');
  assert.match(reason({ on: true, keepRecords: { mode: 'schoolYear', deleteOn: '02-30' } }), /would not be valid/);
  assert.match(planRestroomPassChange({ project: PROJECT, district: 'someone-else', found: found(), change: { on: true } }).reasons.join(' '), /names a different district/);
  assert.match(planRestroomPassChange({ project: PROJECT, district: ID, found: { record: null, settings: null }, change: { on: true } }).reasons.join(' '), /no record/);
  assert.equal(plan({}).fingerprint, null, 'no fingerprint for a refused plan');
  // A district of the program's own list: its switch is in districtProfileData.mjs, never its record (finding A).
  const listed = planRestroomPassChange({ project: PROJECT, district: ID, found: found(), change: { on: true }, programIds: [ID] });
  assert.match(listed.reasons.join(' '), /program's own list .* only by a reviewed release/);
  assert.equal(listed.fingerprint, null);
  assert.match(planRestroomPassChange({ project: PROJECT, district: 'tx-desoto', found: found(), change: { on: true } }).reasons.join(' '), /program's own list/, 'the current district, as shipped');
  // Off again: the settings this tool set go with it, and the record is valid.
  const off = plan({ on: false }, found(ON));
  assert.deepEqual(off.reasons, []);
  assert.equal(Object.hasOwn(off.next.settings.values, 'restroomPass'), false);
});

/* ------------------------------------------------------------------ the write */

const memoryDb = (initial) => {
  const docs = new Map(Object.entries(initial).map(([key, value]) => [key, structuredClone(value)]));
  const DELETE = Symbol('delete');
  const updates = [];
  const setPath = (target, dotted, value) => {
    const keys = dotted.split('.');
    let node = target;
    keys.slice(0, -1).forEach((key) => { if (!node[key] || typeof node[key] !== 'object') node[key] = {}; node = node[key]; });
    if (value === DELETE) delete node[keys.at(-1)];
    else node[keys.at(-1)] = structuredClone(value);
  };
  const snap = (key) => ({ exists: docs.has(key), data: () => structuredClone(docs.get(key)) });
  const db = {
    docs, updates, DELETE,
    doc: (key) => ({ path: key }),
    getAll: async (...refs) => refs.map((ref) => snap(ref.path)),
    async runTransaction(run) {
      const pending = [];
      await run({
        getAll: async (...refs) => refs.map((ref) => snap(ref.path)),
        update: (ref, fields) => pending.push([ref.path, fields]),
      });
      pending.forEach(([key, fields]) => {
        if (!Object.keys(fields).length) throw new Error('An update needs at least one field.');
        updates.push([key, Object.keys(fields)]);
        const next = docs.get(key);
        Object.entries(fields).forEach(([dotted, value]) => setPath(next, dotted, value));
      });
    },
  };
  return db;
};
const stored = (at) => ({ [`districts/${ID}`]: at.record, [`districts/${ID}/settings/policy`]: at.settings });
const newDir = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rp-unit-')), 'receipt');

test('the write: the four fields by their paths, a receipt, and the record exactly as planned', async () => {
  const db = memoryDb(stored(found()));
  const change = { on: true, schoolsOn: 'all' };
  const { fingerprint, next } = plan(change);
  const outDir = newDir();
  const written = await applyRestroomPassChange({ db, deleteField: db.DELETE, project: PROJECT, district: ID, change, operator: 'Op', outDir, fingerprint, confirmWrites: true });
  assert.equal(written.status, 'written');
  assert.deepEqual(db.updates, [[`districts/${ID}`, ['features.restroomPass']], [`districts/${ID}/settings/policy`, ['values.restroomPass.schoolsOn']]]);
  assert.deepEqual(db.docs.get(`districts/${ID}`), next.record);
  assert.deepEqual(db.docs.get(`districts/${ID}/settings/policy`), next.settings);
  const receipt = JSON.parse(fs.readFileSync(written.receiptFile, 'utf8'));
  assert.equal(receipt.kind, RESTROOM_PASS_RECEIPT_KIND);
  assert.equal(receipt.fingerprint, fingerprint);
  // And off again: the settings' restroomPass is removed, not set to null.
  const offPlan = planRestroomPassChange({ project: PROJECT, district: ID, found: { record: db.docs.get(`districts/${ID}`), settings: db.docs.get(`districts/${ID}/settings/policy`) }, change: { on: false } });
  await applyRestroomPassChange({ db, deleteField: db.DELETE, project: PROJECT, district: ID, change: { on: false }, operator: 'Op', outDir: newDir(), fingerprint: offPlan.fingerprint, confirmWrites: true });
  assert.deepEqual(db.docs.get(`districts/${ID}`), found().record);
  assert.deepEqual(db.docs.get(`districts/${ID}/settings/policy`), found().settings);
  // On with nothing else typed: the settings document is not touched.
  const onlyOn = plan({ on: true });
  db.updates.length = 0;
  await applyRestroomPassChange({ db, deleteField: db.DELETE, project: PROJECT, district: ID, change: { on: true }, operator: 'Op', outDir: newDir(), fingerprint: onlyOn.fingerprint, confirmWrites: true });
  assert.deepEqual(db.updates, [[`districts/${ID}`, ['features.restroomPass']]]);
});

test('the write is refused, with nothing written, without every confirmation or with another plan\'s fingerprint', async () => {
  const db = memoryDb(stored(found()));
  const change = { on: true, schoolsOn: 'all' };
  const { fingerprint } = plan(change);
  const base = { db, deleteField: db.DELETE, project: PROJECT, district: ID, change, operator: 'Op', fingerprint, confirmWrites: true };
  for (const missing of [{ confirmWrites: false }, { operator: '' }, { fingerprint: '' }, { db: null }, { deleteField: null }]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(applyRestroomPassChange({ ...base, outDir: newDir(), ...missing }), RestroomPassChangeRefused, JSON.stringify(Object.keys(missing)));
  }
  const full = newDir();
  fs.mkdirSync(full, { recursive: true });
  fs.writeFileSync(path.join(full, 'already-here'), 'x');
  await assert.rejects(applyRestroomPassChange({ ...base, outDir: full }), /not empty/);
  await assert.rejects(applyRestroomPassChange({ ...base, outDir: newDir(), fingerprint: plan({ on: true, schoolsOn: [] }).fingerprint }), /fingerprint/);
  await assert.rejects(applyRestroomPassChange({ ...base, outDir: newDir(), change: { schoolsOn: 'all' }, fingerprint }), /set only while the pass is on/);
  assert.deepEqual(db.updates, [], 'nothing was written');
  // The record changed since the dry run: refused inside the transaction too.
  const moved = memoryDb(stored(found()));
  const original = moved.runTransaction.bind(moved);
  moved.runTransaction = async (run) => {
    moved.docs.get(`districts/${ID}`).features.restroomPass = true;
    return original(run);
  };
  await assert.rejects(applyRestroomPassChange({ ...base, db: moved, deleteField: moved.DELETE, outDir: newDir() }), /fingerprint/);
  assert.deepEqual(moved.updates, []);
});

test('the script reads its command line strictly and opens nothing on a mistake', async () => {
  const { execFileSync } = await import('node:child_process');
  const run = (...argv) => {
    try {
      execFileSync(process.execPath, ['scripts/set-district-restroom-pass.mjs', ...argv], { encoding: 'utf8', stdio: 'pipe' });
      return { code: 0, out: '' };
    } catch (error) {
      return { code: error.status, out: `${error.stdout}${error.stderr}` };
    }
  };
  for (const [argv, said] of [
    [[], /--project <project-id> is needed/],
    [['--project', 'demo-x', '--district', ID, '--on', '--off'], /--on or --off, not both/],
    [['--project', 'demo-x', '--district', ID, '--on', '--keep', 'forever'], /--keep is school-year/],
    [['--project', 'demo-x', '--district', ID, '--on', '--schools', 'a b'], /--schools is "all"/],
    [['--project', 'demo-x', '--district', ID, '--on', '--entitled', 'yes'], /--entitled is true or false/],
    [['--project', 'demo-x', '--district', ID, '--on', '--plan', 'abc'], /mean nothing without --execute/],
    [['--project', 'demo-x', '--district', ID, '--on', '--execute'], /--confirm-project/],
    [['--project', 'demo-x', '--district', ID, '--on', '--surprise'], /surprise/],
    // The current district is in the program's own list: refused before anything is opened (finding A).
    [['--project', 'demo-x', '--district', 'tx-desoto', '--on'], /program's own list/],
  ]) {
    const result = run(...argv);
    assert.equal(result.code, 2, argv.join(' '));
    assert.match(result.out, said, argv.join(' '));
    assert.match(result.out, /Nothing was read or written/);
  }
});
