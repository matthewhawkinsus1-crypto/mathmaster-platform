/*
 * How much of the 1,000 expressions one request may evaluate the heaviest
 * request of every collection uses, with the district switch on
 * (tests/rules/helpers/heaviestRequests.mjs says how it is measured).
 *
 *   npx firebase emulators:exec --only firestore --project demo-rules-work \
 *     "node tests/rules/helpers/measureRulesWork.mjs [firestore.rules]"
 *
 * The emulator only; it writes nothing but to a made-up project there. The
 * figures are to the nearest STEP below. The test that fails near the limit is
 * tests/rules/heaviestRequests.test.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TENANCY_COLLECTIONS } from '../../platform/tenancy/tenancyInventory.mjs';
import { OPERATIONS, OUTCOMES, buildIsolationMatrix } from './districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './districtIsolationSeeds.mjs';
import { ASKERS_A, EXPRESSION_LIMIT, runHeavyRequests, termsAtTheLimit, withSpareWork } from './heaviestRequests.mjs';

const STEP = 50;
if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('Run this inside the Firestore emulator: FIRESTORE_EMULATOR_HOST is not set.');
  process.exit(2);
}
const file = process.argv[2] ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../firestore.rules');
const rulesText = fs.readFileSync(file, 'utf8');
const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
const limit = await termsAtTheLimit();
const heaviest = new Map();
const keep = (collection, used, what) => { if (used >= (heaviest.get(collection)?.used ?? 0)) heaviest.set(collection, { used, what }); };

let open = null;
for (let spare = 0; spare < EXPRESSION_LIMIT; spare += STEP) {
  const text = withSpareWork(rulesText, Math.floor((spare / EXPRESSION_LIMIT) * limit));
  const table = await runIsolationMatrix({ matrix, world: WORLD, rulesText: text, projectId: `demo-rules-work-${spare}`, flag: true, listByDistrict: true, askers: ASKERS_A, stampProbe: false });
  const heavy = await runHeavyRequests({ rulesText: text, projectId: `demo-rules-work-heavy-${spare}` });
  const accepted = new Set([
    ...Object.entries(table.collections).flatMap(([at, ops]) => OPERATIONS.flatMap((op) => Object.entries(ops[op])
      .filter(([, cells]) => cells.districtA !== undefined && cells.districtA !== OUTCOMES.REFUSED).map(([kind]) => `${at}|${op} by a ${kind}`))),
    ...heavy.filter((entry) => entry.accepted).map((entry) => `${entry.path}|${entry.what}`),
  ]);
  if (!open) {
    open = accepted;
    heavy.filter((entry) => !entry.accepted).forEach((entry) => console.log(`REFUSED with no extra work: ${entry.path}: ${entry.what} (${entry.error})`));
  }
  for (const request of open) {
    if (accepted.has(request)) continue;
    const [at, what] = request.split('|');
    // Accepted with one step less of extra work, refused with this much.
    keep(at, EXPRESSION_LIMIT - spare + STEP, what);
    open.delete(request);
  }
}
for (const request of open) keep(request.split('|')[0], STEP, request.split('|')[1]);
console.log(`One request may evaluate ${EXPRESSION_LIMIT} expressions (${limit} terms of extra work, measured). At most, by its heaviest request:`);
[...heaviest].sort(([, a], [, b]) => b.used - a.used).forEach(([collection, { used, what }]) => console.log(`  ${String(used).padStart(4)}  ${collection}  (${what})`));
process.exit(0);
