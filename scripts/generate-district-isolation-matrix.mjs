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
 *   ... "node scripts/generate-district-isolation-matrix.mjs --flag true [--write]"
 *     the same with the rules' district switch on, against
 *     tests/rules/districtIsolationMatrix.enforced.expected.json; --flag false
 *     compares with today's table (it must be identical) and writes nothing.
 *
 * The emulator only: it refuses to run without FIRESTORE_EMULATOR_HOST, and
 * uses a made-up project id of its own. It writes nothing but the table, and
 * that only with --write. Exit 1 on a dry run that finds differences.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TENANCY_COLLECTIONS } from '../tests/platform/tenancy/tenancyInventory.mjs';
import {
  ENFORCED_ABOUT, buildIsolationMatrix, parseTable, renderTable, summarizeTable, summaryLines, tableDifferences,
} from '../tests/rules/helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from '../tests/rules/helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from '../tests/rules/helpers/districtIsolationSeeds.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
// --flag absent (the default) | false | true: the rules' district switch, platformFlags/districtTenancy.enforced.
const flagAt = args.indexOf('--flag');
const flagArg = flagAt >= 0 ? args.splice(flagAt, 2)[1] : 'absent';
if (args.some((arg) => arg !== '--write') || !['absent', 'false', 'true'].includes(flagArg)) {
  console.error('The arguments are --write and --flag absent|false|true.');
  process.exit(2);
}
const flag = { absent: undefined, false: false, true: true }[flagArg];
// With the switch absent or off the table must be today's own; on, the enforced table.
const TABLE_FILE = flag === true ? 'tests/rules/districtIsolationMatrix.enforced.expected.json' : 'tests/rules/districtIsolationMatrix.expected.json';
if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('Run this inside the Firestore emulator (firebase emulators:exec --only firestore --project demo-isolation-matrix "..."): FIRESTORE_EMULATOR_HOST is not set.');
  process.exit(2);
}

// With the switch named (--flag false or true), the rules-enforcement draft is measured (its own file, which nothing
// deploys); without it, the real firestore.rules.
const RULES_FILE = flag === undefined ? 'firestore.rules' : 'firestore.rules.district-draft';
const rulesText = fs.readFileSync(path.join(repoRoot, RULES_FILE), 'utf8');
const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
if (matrix.problems.length) {
  console.error(`The matrix cannot be built:\n  ${matrix.problems.join('\n  ')}`);
  process.exit(1);
}
const measured = await runIsolationMatrix({ matrix, world: WORLD, rulesText, projectId: `demo-district-isolation-matrix-generate-${flagArg}`, flag, listByDistrict: flag === true });
if (flag === true) measured.about = ENFORCED_ABOUT;
const file = path.join(repoRoot, TABLE_FILE);
const current = fs.existsSync(file) ? parseTable(fs.readFileSync(file, 'utf8')) : { collections: {} };
const differences = tableDifferences(current, measured);
console.log(summaryLines(summarizeTable(measured)).join('\n'));
if (args.includes('--write') && flag === false) {
  console.error('With the switch off the table must be today\'s own: nothing to write. Run without --write to compare.');
  process.exit(2);
}
if (args.includes('--write')) {
  fs.writeFileSync(file, renderTable(measured));
  console.log(`\nWrote ${TABLE_FILE} (${differences.length} cells changed).`);
} else if (differences.length) {
  console.log(`\n${differences.length} differences from ${TABLE_FILE}:\n  ${differences.join('\n  ')}\nRun with --write to update the table.`);
  process.exit(1);
} else {
  console.log(`\n${TABLE_FILE} matches the rules.`);
}
