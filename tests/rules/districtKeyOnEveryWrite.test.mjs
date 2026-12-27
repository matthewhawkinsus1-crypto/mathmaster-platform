import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, deleteField, doc, setDoc, setLogLevel, updateDoc } from 'firebase/firestore';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { ASKERS, DISTRICT_A, DISTRICT_B, OUTCOMES, buildIsolationMatrix, claimsFor, stampedWorld, whoIs } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress, runContext } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// NO WRITE PUTS ANOTHER DISTRICT'S NAME ON A RECORD, with the draft's district
// switch ON (firestore.rules; the audit lane's finding, the
// lead, 2026-12-12).
//
// The isolation matrix tests district B acting on district A's records. This
// tests the other way in: district A's own person writing a record that NAMES
// another district, or names none. For every path the matrix knows (its own
// list, so a new rule is tested the day it is written) and every district A
// person, each write the rules allow is tried again:
//
//   - with `district` set to district B's: refused, everywhere;
//   - with no `district`, on a district's own records (the stamped top-level
//     ones): refused. A create must carry it; an update, or a set() that
//     replaces the record, may not drop it.
//
// A record under a roster row, a class or a live game carries no district of
// its own (its parent's is checked), so there only the first applies. The
// shared settings are no district's: they take no `district` key at all. The
// platform's question bank is no district's either, and no client writes it
// (sharedBankRules.test.mjs).
//
// The writes tried: create (set on a missing record), update (a merge of the
// matrix's change), and set() over the existing record. Only writes the rules
// allow as written are tried again, so the test follows the rules as they
// change. Synthetic identities only; its own projectId.

const PROJECT = 'mathmaster-district-key-on-every-write';
const withoutDistrict = (data) => Object.fromEntries(Object.entries(data).filter(([key]) => key !== 'district'));

let measured;

const outcomeOf = async (request, where_) => {
  try {
    await request();
    return OUTCOMES.ALLOWED;
  } catch (error) {
    if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
    throw new Error(`${where_}: neither allowed nor refused (${error?.code ?? 'no code'}: ${error?.message ?? error})`);
  }
};

before(async () => {
  setLogLevel('silent');
  const rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(matrix.problems, []);
  const { host, port } = emulatorAddress();
  const env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules: rulesText, host, port } });
  const tried = [];
  const opened = [];
  try {
    await env.clearFirestore();
    const people = ASKERS.filter(({ column }) => column === 'districtA').map(({ district, person }) => {
      const claims = claimsFor(person, district);
      return { person, who: whoIs(person, district), db: claims ? env.authenticatedContext(person.uid, claims).firestore() : null };
    }).filter(({ db }) => db);
    await env.withSecurityRulesDisabled(async (context) => {
      const admin = context.firestore();
      for (const entry of matrix.collections) {
        const ctx = runContext();
        const target = entry.docPath(ctx);
        const reseed = () => setDoc(doc(admin, target), entry.seed(ctx));
        const remove = () => deleteDoc(doc(admin, target));
        for (const [path, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(admin, path), data);
        await setDoc(doc(admin, 'platformFlags/districtTenancy'), { enforced: true, sharedSettingsDistrict: DISTRICT_A });
        for (const { person, who, db } of people) {
          const ref = doc(db, target);
          const label = (what) => `${entry.path} ${what} by a ${person.kind} of district A`;
          // [what, prepare, the write as the rules allow it, the variants that must be refused]
          const created = entry.create(ctx, who);
          const changed = entry.update(ctx, who);
          const writes = [
            ['create', remove, () => setDoc(ref, created), [
              ['naming district B', () => setDoc(ref, { ...created, district: DISTRICT_B })],
              ...(entry.stamped ? [['naming no district', () => setDoc(ref, withoutDistrict(created))]] : []),
            ]],
            ['update', reseed, () => updateDoc(ref, changed), [
              ['naming district B', () => updateDoc(ref, { ...changed, district: DISTRICT_B })],
              ...(entry.stamped ? [['dropping its district', () => updateDoc(ref, { ...changed, district: deleteField() })]] : []),
            ]],
            ['set over the record', reseed, () => setDoc(ref, created), [
              ['naming district B', () => setDoc(ref, { ...created, district: DISTRICT_B })],
              ...(entry.stamped ? [['dropping its district', () => setDoc(ref, withoutDistrict(created))]] : []),
            ]],
          ];
          for (const [what, prepare, write, variants] of writes) {
            await prepare();
            const allowed = await outcomeOf(write, label(what));
            if (allowed !== OUTCOMES.ALLOWED) continue;
            for (const [how, variant] of variants) {
              await prepare();
              tried.push(`${entry.path} ${what} ${how} (${person.kind})`);
              if (await outcomeOf(variant, label(`${what} ${how}`)) !== OUTCOMES.REFUSED) opened.push(`${entry.path}: a ${person.kind}'s ${what} ${how} is allowed`);
            }
          }
          await reseed();
        }
      }
    });
  } finally {
    await env.cleanup();
  }
  measured = { tried, opened };
});

test('with the switch on, no write the rules allow can name another district, or drop a district record\'s own', () => {
  assert.deepEqual(measured.opened, []);
});

test('it reaches the places the finding named, and every place the matrix lets district A write', async () => {
  const places = new Set(measured.tried.map((line) => line.split(' ')[0]));
  for (const place of ['grades/responseDetail', 'grades/scratchpads', 'helpAcknowledgements', 'settings']) {
    assert.ok(places.has(place), `${place} is tried`);
  }
  // Every place the enforced table lets a district A person create into or update is tried.
  const enforced = JSON.parse(await readFile(new URL('./districtIsolationMatrix.enforced.expected.json', import.meta.url), 'utf8')).collections;
  const writable = Object.entries(enforced)
    .filter(([, ops]) => ['create', 'update'].some((op) => Object.values(ops[op]).some((columns) => columns.districtA === 'allowed')))
    .map(([path]) => path);
  assert.deepEqual(writable.filter((path) => !places.has(path)), []);
  // The platform's question bank, which the finding also named, is written by no client at all
  // (sharedBankRules.test.mjs): nothing to try, and the table refuses every write there.
  assert.ok(!places.has('pathQuestionBank'));
  assert.deepEqual(['create', 'update', 'delete'].flatMap((op) => Object.entries(enforced.pathQuestionBank[op])
    .flatMap(([kind, columns]) => Object.entries(columns).filter(([, outcome]) => outcome !== 'refused').map(([column]) => `${op} ${kind} ${column}`))), []);
  assert.ok(measured.tried.some((line) => line.startsWith('helpAcknowledgements create naming no district')));
  assert.ok(measured.tried.some((line) => line.startsWith('helpAcknowledgements set over the record dropping its district')));
});
