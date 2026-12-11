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
 *   A DISTRICT THE PROGRAM'S OWN LIST DOES NOT HAVE (gap 4), from a profile file
 *   (its shape: scripts/lib/districtProfileFile.mjs):
 *   node scripts/write-district-record.mjs --profile <file> [--alias <name>]
 *       # dry run: every problem with the file, or the two documents and a PLAN FINGERPRINT
 *       # (the file's exact contents and the aliases)
 *   node scripts/write-district-record.mjs --profile <file> --execute --project <project-id> --plan <fingerprint> [--completeness <file>]
 *       # the write, only with the dry run's fingerprint typed back: a file changed since is refused
 *   A record written from a file is INERT until DISTRICT_TENANCY.knownDistrictsFromRecords is on: the server
 *   knows a district only from the program's own list until then. The tool says so every time.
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
import { openDatabase } from './lib/districtDataCli.mjs';
import { DISTRICT_FROM_FILE_NOTE, profileFilePlanFingerprint, readDistrictProfileFile } from './lib/districtProfileFile.mjs';
import { writeDistrictRecord } from './lib/districtRecordWriter.mjs';

const args = process.argv.slice(2);
const valuesOf = (flag) => args.flatMap((arg, index) => (arg === flag && args[index + 1] ? [args[index + 1]] : []));
const execute = args.includes('--execute');
const districtId = valuesOf('--district')[0] ?? null;
const project = valuesOf('--project')[0] ?? '';
const options = { aliases: valuesOf('--alias') };

const profileFile = valuesOf('--profile')[0] ?? null;
let profile;
let plan = null;
if (profileFile) {
  // Gap 4: a district the program's own list does not have, from a file. Read and checked before anything else.
  if (districtId) {
    console.error('Give --profile <file> or --district <id>, not both.');
    process.exit(2);
  }
  let text;
  try {
    text = fs.readFileSync(profileFile, 'utf8');
  } catch {
    console.error(`--profile ${profileFile} cannot be read.`);
    process.exit(2);
  }
  const read = readDistrictProfileFile(text);
  if (read.problems.length) {
    console.error(`REFUSED. The profile file ${profileFile} has ${read.problems.length} problem(s); nothing was read or written:\n  - ${read.problems.join('\n  - ')}`);
    process.exit(1);
  }
  profile = read.profile;
  plan = profileFilePlanFingerprint({ fileFingerprint: read.fingerprint, options });
  if (execute && valuesOf('--plan')[0] !== plan) {
    console.error(`REFUSED. --execute with --profile needs --plan <fingerprint>, the one its dry run printed for this file as it is now (${valuesOf('--plan')[0] ? 'the one given does not match: the file or the aliases changed since' : 'none was given'}). Nothing was written.\n${DISTRICT_FROM_FILE_NOTE}`);
    process.exit(1);
  }
} else {
  profile = resolveDistrictProfile({ districtId });
}
let db = null;
if (execute && profileFile) {
  if (!project) {
    console.error('--execute needs --project <project-id>, typed out.');
    process.exit(2);
  }
  ({ db } = openDatabase(project));
} else if (execute) {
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
if (profileFile) {
  if (!execute) {
    console.log(`\nPLAN FINGERPRINT: ${plan}`);
    console.log('Dry run: nothing was read or written. Add --execute --project <project-id> --plan <fingerprint> to write these two documents.');
  }
  console.log(`\n${DISTRICT_FROM_FILE_NOTE}`);
} else if (!execute) console.log('\nDry run: nothing was read or written. Add --execute --project <project-id> to write these two documents.');
