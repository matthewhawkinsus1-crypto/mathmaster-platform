#!/usr/bin/env node
/*
 * How the two-district rules (firestore.rules, which hold the district check
 * since the draft was promoted into them) account for every `allow`: checked,
 * reviewed, or nobody (docs/plans/2026-12-10-rules-enforcement-draft.md).
 *
 *   node scripts/district-rules-draft-manifest.mjs           # print the differences from the checked-in manifest
 *   node scripts/district-rules-draft-manifest.mjs --write   # update tests/platform/districtRulesDraft.manifest.json
 *
 * Reads the checkout only. Refuses to write a manifest with an UNCHECKED line:
 * give that statement its district check first.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TENANCY_COLLECTIONS, TENANCY_SCOPES } from '../tests/platform/tenancy/tenancyInventory.mjs';
import { draftManifest } from '../tests/platform/helpers/districtCheckCoverage.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = 'tests/platform/districtRulesDraft.manifest.json';
const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--write')) {
  console.error('The only argument is --write.');
  process.exit(2);
}
const districtPaths = Object.keys(TENANCY_COLLECTIONS).filter((p) => [TENANCY_SCOPES.DISTRICT, TENANCY_SCOPES.UNDECIDED].includes(TENANCY_COLLECTIONS[p]));
const now = draftManifest(fs.readFileSync(path.join(repoRoot, 'firestore.rules'), 'utf8'), districtPaths);
const file = path.join(repoRoot, FILE);
const held = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).statements : [];
const gained = now.filter((line) => !held.includes(line));
const lost = held.filter((line) => !now.includes(line));
gained.forEach((line) => console.log(`+ ${line}`));
lost.forEach((line) => console.log(`- ${line}`));
if (args.includes('--write')) {
  const unchecked = now.filter((line) => line.endsWith(': UNCHECKED'));
  if (unchecked.length) {
    console.error(`Not written: give these their district check first:\n  ${unchecked.join('\n  ')}`);
    process.exit(1);
  }
  fs.writeFileSync(file, `${JSON.stringify({ about: 'How the rules-enforcement draft accounts for every allow in firestore.rules. Generated: node scripts/district-rules-draft-manifest.mjs --write. Do not edit by hand.', statements: now }, null, 2)}\n`);
  console.log(`Wrote ${FILE} (${gained.length} gained, ${lost.length} lost).`);
} else if (gained.length || lost.length) {
  process.exit(1);
}
