// SECURE TEST ITEMS THAT LIVE ONLY IN THE CLOSED DATABASE (option E; the owner's answer 1.2, 2026-12-23).
//
// RED UNTIL THE BUILD EXISTS: functions/lib/closedExamBank.js is not written yet (the plan waits for the
// integrator's go-ahead by file). Each test loads it for itself, so each is red for its own reason.
//
// What is held: with the switch off, as shipped, the closed bank is never read and a design comes from where it
// comes from today. On, a closed item is served first, only to its own district, and a failed read stops.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { FIXTURE_IDS, madeUpItems, readOnlyDatabase, secretsOf } from './fixtures/closedExamItems.mjs';

const require = createRequire(import.meta.url);
const common = require('../../functions/functionsCommon.js');
const closedBank = () => require('../../functions/lib/closedExamBank.js');

const CLOSED = 'examQuestionBank';
const PATH = 'pathQuestionBank';
const [CRATES] = FIXTURE_IDS;
const publishedDesigns = () => [
  ...require('../../functions/seeds/secureAssessments/algebra1_district_dol2.json').documents,
  ...require('../../functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json').documents,
];
const storedItems = (district = CURRENT_DISTRICT_ID) => Object.fromEntries(madeUpItems().map((item) => [item.id, { ...item, ...(district ? { district } : {}) }]));
const withSwitchOn = async (work) => {
  const putBack = closedBank().standInClosedExamBankSwitchesForTest({ read: true });
  try {
    return await work();
  } finally {
    putBack();
  }
};

test('as shipped the switch is off, and the closed bank is never read', async () => {
  assert.deepEqual(closedBank().CLOSED_EXAM_BANK_SWITCHES, { read: false });
  const db = readOnlyDatabase({ [CLOSED]: storedItems() });
  assert.deepEqual(await common.resolveBlueprintFamilies(db, FIXTURE_IDS), [], 'an item only the closed bank holds is missing, as it is today');
  assert.ok(!db.reads.includes(CLOSED), 'no read of the closed bank');
});

test('off, every published design still comes from its file, whatever the closed bank holds', async () => {
  assert.equal(closedBank().CLOSED_EXAM_BANK_SWITCHES.read, false);
  const designs = publishedDesigns();
  const planted = Object.fromEntries(designs.map((item) => [item.id, { ...item, label: 'planted', district: CURRENT_DISTRICT_ID }]));
  const resolved = await common.resolveBlueprintFamilies(readOnlyDatabase({ [CLOSED]: planted }), designs.map((item) => item.id));
  assert.equal(resolved.length, 45);
  assert.deepEqual(resolved, designs);
});

test('on, a design the closed bank holds is served, in the order the Test names them', async () => {
  await withSwitchOn(async () => {
    const wanted = [...FIXTURE_IDS].reverse();
    const resolved = await common.resolveBlueprintFamilies(readOnlyDatabase({ [CLOSED]: storedItems() }), wanted);
    assert.deepEqual(resolved.map((item) => item.id), wanted);
    assert.equal(resolved[0].variants.length, 48);
  });
});

test('on, the closed item wins over the same id in the Path bank, which teachers read', async () => {
  await withSwitchOn(async () => {
    const open = { ...madeUpItems()[0], label: 'the open copy' };
    const db = readOnlyDatabase({ [CLOSED]: storedItems(), [PATH]: { [CRATES]: open } });
    const [resolved] = await common.resolveBlueprintFamilies(db, [CRATES]);
    assert.equal(resolved.label, 'Made-up crates');
  });
});

test('on, a design the closed bank does not hold comes from where it comes from today', async () => {
  await withSwitchOn(async () => {
    const [design] = publishedDesigns();
    assert.deepEqual(await common.resolveBlueprintFamilies(readOnlyDatabase(), [design.id]), [design]);
  });
});

test('on, an item of another district, or of none, is not served', async () => {
  await withSwitchOn(async () => {
    for (const district of ['made-up-other-district', null]) {
      const resolved = await common.resolveBlueprintFamilies(readOnlyDatabase({ [CLOSED]: storedItems(district) }), FIXTURE_IDS);
      assert.deepEqual(resolved, [], String(district));
    }
  });
});

test('on, a closed item that may not be served never falls through to an open copy', async () => {
  await withSwitchOn(async () => {
    const db = readOnlyDatabase({ [CLOSED]: storedItems('made-up-other-district'), [PATH]: { [CRATES]: madeUpItems()[0] } });
    assert.deepEqual(await common.resolveBlueprintFamilies(db, [CRATES]), []);
  });
});

test('on, a failed read of the closed bank stops, and says no question or answer', async () => {
  await withSwitchOn(async () => {
    const db = readOnlyDatabase({ [CLOSED]: storedItems(), [PATH]: { [CRATES]: madeUpItems()[0] } }, { failing: [CLOSED] });
    await assert.rejects(common.resolveBlueprintFamilies(db, [CRATES]), (error) => {
      secretsOf(madeUpItems()).forEach((secret) => assert.ok(!String(error.message).includes(secret)));
      return true;
    });
  });
});

test('the check that a design can be issued and marked is one function, used by the server and the loading script', () => {
  assert.equal(typeof require('../../functions/lib/secureFamilyIssuability.js').testCycleFamilyIssuability, 'function');
  const server = executableSource(readFileSync(new URL('../../functions/functionsCommon.js', import.meta.url), 'utf8'));
  const script = executableSource(readFileSync(new URL('../../scripts/lib/closedExamItemsLoader.mjs', import.meta.url), 'utf8'));
  assert.doesNotMatch(server, /function testCycleFamilyIssuability\(/, 'the server keeps no copy of its own');
  assert.match(server, /const \{ testCycleFamilyIssuability \} = require\("\.\/lib\/secureFamilyIssuability"\);/);
  assert.match(script, /await testCycleFamilyIssuability\(/, 'the script runs it');
});
