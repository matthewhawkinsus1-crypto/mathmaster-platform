import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setLogLevel } from 'firebase/firestore';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { OPERATIONS, OUTCOMES, buildIsolationMatrix, parseTable } from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';
import { ASKERS_A, EXPRESSION_LIMIT, HEAVY_REQUESTS, runHeavyRequests, termsAtTheLimit, withSpareWork } from './helpers/heaviestRequests.mjs';

// NO REQUEST COMES NEAR THE LIMIT, with the district switch on.
//
// The service refuses a request whose rules evaluate more than 1,000
// expressions, and the refusal looks like any other: on 2026-12-27 audit four
// found that a student's reduced-work record had passed it with the switch on,
// and no test said so. Every request district A's people may make, on every
// collection, and the fullest records of the collections nearest the limit,
// must still be accepted when each rule is given 150 expressions of extra work
// (helpers/heaviestRequests.mjs: how it is measured, and what each figure is).
//
// A failure here means a rule grew. Make it ask less (check a group of
// optional fields only when one is there; read a value once), or split it by
// who asks. Do not raise the figure. For the figures of every collection:
// tests/rules/helpers/measureRulesWork.mjs.
//
// Synthetic identities only. Own projectIds: rules suites run in parallel
// against one emulator.

const AT_MOST = 850;
const PROJECT = 'mathmaster-heaviest-requests';

let rulesText;
let limit;
let spare;

before(async () => {
  setLogLevel('silent');
  rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  limit = await termsAtTheLimit();
  spare = Math.ceil(((EXPRESSION_LIMIT - AT_MOST) / EXPRESSION_LIMIT) * limit);
});

test('the measure works: extra work is added to every rule that grants something, and enough of it refuses everything', async () => {
  assert.ok(limit > 100 && limit < EXPRESSION_LIMIT, `the emulator accepts ${limit} terms of extra work alone: what a term costs has changed`);
  const grants = (text) => (text.match(/\ballow\s+[a-z, ]+:\s*if\s(?!\s*false;)/g) ?? []).length;
  const text = withSpareWork(rulesText, spare);
  assert.equal((text.match(/&& spareWork\(\)/g) ?? []).length, grants(rulesText), 'an `allow` was passed over');
  assert.deepEqual((await runHeavyRequests({ rulesText: withSpareWork(rulesText, limit), projectId: `${PROJECT}-full` })).filter((entry) => entry.accepted), []);
});

test(`the fullest records evaluate at most ${AT_MOST} of the ${EXPRESSION_LIMIT} expressions`, async () => {
  assert.deepEqual((await runHeavyRequests({ rulesText, projectId: `${PROJECT}-as-released` })).filter((entry) => !entry.accepted), [], 'refused as the rules are');
  const refused = (await runHeavyRequests({ rulesText: withSpareWork(rulesText, spare), projectId: `${PROJECT}-heavy` })).filter((entry) => !entry.accepted);
  assert.deepEqual(refused.map((entry) => `${entry.path}: ${entry.what}`), []);
});

test(`every request district A's people may make, on every collection, evaluates at most ${AT_MOST}`, async () => {
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  const expected = parseTable(await readFile(new URL('./districtIsolationMatrix.enforced.expected.json', import.meta.url), 'utf8'));
  const measured = await runIsolationMatrix({
    matrix, world: WORLD, rulesText: withSpareWork(rulesText, spare), projectId: `${PROJECT}-matrix`, flag: true, listByDistrict: true, askers: ASKERS_A, stampProbe: false,
  });
  const near = [];
  let asked = 0;
  for (const [path, cells] of Object.entries(expected.collections)) {
    for (const op of OPERATIONS) {
      for (const [kind, columns] of Object.entries(cells[op])) {
        if (columns.districtA === undefined || columns.districtA === OUTCOMES.REFUSED) continue;
        asked += 1;
        if (measured.collections[path][op][kind].districtA !== columns.districtA) near.push(`${path}: ${op} by a ${kind}`);
      }
    }
  }
  assert.ok(asked > 400, `only ${asked} requests were measured`);
  assert.deepEqual(near, []);
});

test('the fullest records are kept for the collections whose records are checked field by field', () => {
  const held = new Set(HEAVY_REQUESTS.map(([path]) => path));
  // Every rule that asks one of the optional-field helpers.
  const code = rulesText.replace(/\/\/.*$/gm, '');
  const users = [...code.matchAll(/function (\w+Valid)\([^)]*\) \{([\s\S]*?)\n {4}\}/g)]
    .filter(([, , body]) => (body.match(/optional(String|IntIn|StringIn)\(/g) ?? []).length >= 3).map(([, name]) => name).sort();
  assert.deepEqual(users, ['evidenceDetailsValid', 'resourceDetailsValid', 'serviceLogEntryValid', 'supportEvidenceCommonValid', 'supportRevisionValid', 'workloadDetailsValid'],
    'a rule now checks several optional fields: give its fullest record a case in HEAVY_REQUESTS, then name it here');
  for (const path of ['grades/supportEvidence', 'grades/supportServiceLog', 'grades/supportProfileRevisions', 'assignments']) assert.ok(held.has(path), path);
});
