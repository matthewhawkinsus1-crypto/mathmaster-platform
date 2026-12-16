#!/usr/bin/env node
/*
 * Write docs/commercial/data-map.md from the tenancy inventory and the notes
 * in scripts/lib/districtDataMapNotes.mjs.
 *
 *   node scripts/generate-district-data-map.mjs           # write the page
 *   node scripts/generate-district-data-map.mjs --check   # exit 1 if the page is out of date
 *   node scripts/generate-district-data-map.mjs --check --page <file>   # check another copy of the page
 *
 * Reads and writes files in this repository only.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATA_MAP_FILE, renderDataMap } from './lib/districtDataMap.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const pageAt = args.indexOf('--page');
const other = pageAt >= 0 ? args.splice(pageAt, 2)[1] : null;
if (args.some((arg) => arg !== '--check') || (pageAt >= 0 && (!other || !args.includes('--check')))) {
  console.error('The arguments are --check, and with it --page <file>.');
  process.exit(2);
}
const file = other ? path.resolve(other) : path.join(repoRoot, DATA_MAP_FILE);
let page;
try {
  page = renderDataMap();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
if (args.includes('--check')) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (current !== page) {
    console.error(`${DATA_MAP_FILE} is out of date. Run: node scripts/generate-district-data-map.mjs`);
    process.exit(1);
  }
  console.log(`${DATA_MAP_FILE} is up to date.`);
} else {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page);
  console.log(`Wrote ${DATA_MAP_FILE}.`);
}
