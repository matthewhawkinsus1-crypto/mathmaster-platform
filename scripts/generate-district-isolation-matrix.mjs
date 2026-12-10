#!/usr/bin/env node
/*
 * Measure what today's firestore.rules allow across the district isolation
 * matrix, in the Firestore emulator, and compare it with the checked-in table
 * tests/rules/districtIsolationMatrix.expected.json.
 *
 *   npx firebase emulators:exec --only firestore --project demo-isolation-matrix \
 *     "node scripts/generate-district-isolation-matrix.mjs"           # dry: print the differences
 *   npx firebase emulators:exec --only firestore --project demo-isolation-matrix \
 *     "node scripts/generate-district-isolation-matrix.mjs --write"   # update the table
 *
 * The emulator only: it refuses to run without FIRESTORE_EMULATOR_HOST, and
 * uses a made-up project id of its own. It writes nothing but the table, and
 * that only with --write. Exit 1 on a dry run that finds differences.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TENANCY_COLLECTIONS } from '../tests/platform/tenancy/tenancyInventory.mjs';
import {
  buildIsolationMatrix, parseTable, renderTable, summarizeTable, summaryLines, tableDifferences,
} from '../tests/rules/helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from '../tests/rules/helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from '../tests/rules/helpers/districtIsolationSeeds.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TABLE_FILE = 'tests/rules/districtIsolationMatrix.expected.json';
const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--write')) {
  console.error('The only argument is --write.');
  process.exit(2);
}
if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('Run this inside the Firestore emulator (firebase emulators:exec --only firestore --project demo-isolation-matrix "..."): FIRESTORE_EMULATOR_HOST is not set.');
  process.exit(2);
}

const rulesText = fs.readFileSync(path.join(repoRoot, 'firestore.rules'), 'utf8');
const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
if (matrix.problems.length) {
  console.error(`The matrix cannot be built:\n  ${matrix.problems.join('\n  ')}`);
  process.exit(1);
}
const measured = await runIsolationMatrix({ matrix, world: WORLD, rulesText, projectId: 'demo-district-isolation-matrix-generate' });
const file = path.join(repoRoot, TABLE_FILE);
const current = fs.existsSync(file) ? parseTable(fs.readFileSync(file, 'utf8')) : { collections: {} };
const differences = tableDifferences(current, measured);
console.log(summaryLines(summarizeTable(measured)).join('\n'));
if (args.includes('--write')) {
  fs.writeFileSync(file, renderTable(measured));
  console.log(`\nWrote ${TABLE_FILE} (${differences.length} cells changed).`);
} else if (differences.length) {
  console.log(`\n${differences.length} differences from ${TABLE_FILE}:\n  ${differences.join('\n  ')}\nRun with --write to update the table.`);
  process.exit(1);
} else {
  console.log(`\n${TABLE_FILE} matches the rules.`);
}
