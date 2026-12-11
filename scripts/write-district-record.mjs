#!/usr/bin/env node
/*
 * A district's record, from its checked-in profile (tenancy design, step 0).
 *
 *   node scripts/write-district-record.mjs                      # the current district: print what would be written
 *   node scripts/write-district-record.mjs --district <id> --alias <name>
 *   node scripts/write-district-record.mjs --execute --project <project-id>
 *   node scripts/write-district-record.mjs --district <id> --execute --project <project-id> --completeness <file>
 *       # while ANOTHER district already has a record: only with a completeness
 *       # report for the current district, from this project, under 30 minutes old
 *       # (scripts/backfill-district.mjs --count-all), saying nothing is left
 *       # without a district (gap 8 of the two-district rehearsal)
 *
 * WITHOUT --execute NOTHING IS READ OR WRITTEN: the two documents are printed.
 * --execute writes them once, and refuses if a record is already there and
 * differs (scripts/lib/districtRecordWriter.mjs). It needs --project typed
 * out, so the project is never a default.
 *
 * Writing the record changes nothing a district sees: nothing reads it yet.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { writeDistrictRecord } from './lib/districtRecordWriter.mjs';

const args = process.argv.slice(2);
const valuesOf = (flag) => args.flatMap((arg, index) => (arg === flag && args[index + 1] ? [args[index + 1]] : []));
const execute = args.includes('--execute');
const districtId = valuesOf('--district')[0] ?? null;
const project = valuesOf('--project')[0] ?? '';
const options = { aliases: valuesOf('--alias') };

const profile = resolveDistrictProfile({ districtId });
let db = null;
if (execute) {
  if (!project) {
    console.error('--execute needs --project <project-id>, typed out.');
    process.exit(2);
  }
  const functionsRequire = createRequire(path.resolve('functions/index.js'));
  const { initializeApp, applicationDefault } = functionsRequire('firebase-admin/app');
  const { getFirestore } = functionsRequire('firebase-admin/firestore');
  db = getFirestore(initializeApp({ credential: applicationDefault(), projectId: project }));
}
const completenessFile = valuesOf('--completeness')[0] ?? null;
let completeness = null;
if (completenessFile) {
  try {
    completeness = JSON.parse(fs.readFileSync(completenessFile, 'utf8'));
  } catch {
    console.error(`--completeness ${completenessFile} cannot be read as a report.`);
    process.exit(2);
  }
}
let result;
try {
  result = await writeDistrictRecord({ db, profile, options, execute, project, completeness });
} catch (error) {
  console.error(`REFUSED. ${error.message}`);
  process.exit(1);
}
console.log(JSON.stringify(result, null, 2));
if (!execute) console.log('\nDry run: nothing was read or written. Add --execute --project <project-id> to write these two documents.');
