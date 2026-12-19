#!/usr/bin/env node
/*
 * A district's record, from its checked-in profile (tenancy design, step 0).
 *
 *   node scripts/write-district-record.mjs                      # the current district: print what would be written
 *   node scripts/write-district-record.mjs --district <id> --alias <name>
 *   node scripts/write-district-record.mjs --project <project-id>
 *       # dry run: the two documents and a PLAN FINGERPRINT (over exactly those two documents and the project)
 *   node scripts/write-district-record.mjs --execute --project <project-id> --confirm-project <project-id> --plan <fingerprint> \
 *        --operator "<your full name>" --out <new-directory>
 *       # writes, and leaves a receipt (pending before the write, then its outcome) in the new directory
 *   node scripts/write-district-record.mjs --district <id> --execute --project <project-id> --confirm-project <project-id> --plan <fingerprint> --completeness <file>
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
 *   node scripts/write-district-record.mjs --profile <file> --execute --project <project-id> --confirm-project <project-id> --plan <fingerprint> [--completeness <file>]
 *       # the write, only with the dry run's fingerprint typed back: a file changed since is refused
 *   A record written from a file is INERT until DISTRICT_TENANCY.knownDistrictsFromRecords is on: the server
 *   knows a district only from the program's own list until then. The tool says so every time.
 *
 * WITHOUT --execute NOTHING IS READ OR WRITTEN: the two documents are printed,
 * with their plan fingerprint. --execute writes them once, and refuses if a
 * record is already there and differs (scripts/lib/districtRecordWriter.mjs).
 * It needs --project typed out and typed again as --confirm-project, so the
 * project is never a default, and --plan, the dry run's fingerprint, so what
 * is written is what was read (operator tools safety audit, finding 8). An
 * argument it does not know stops it: a mistyped --execute never quietly
 * becomes a dry run. The backend (emulator or live) is decided and printed
 * before anything opens (scripts/lib/districtDataCli.mjs).
 *
 * Writing the record changes nothing a district sees: nothing reads it yet.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import { DistrictProfileError, resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { DISTRICT_FROM_FILE_NOTE, profileFilePlanFingerprint, readDistrictProfileFile } from './lib/districtProfileFile.mjs';
import {
  RecordWrittenButReceiptFailed, districtRecordWrites, recordPlanFingerprint, writeDistrictRecord, writeDistrictRecordWithReceipt,
} from './lib/districtRecordWriter.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute'],
  values: ['--district', '--profile', '--project', '--confirm-project', '--plan', '--completeness', '--operator', '--out'],
  repeated: ['--alias'],
});
const execute = args.flags.has('--execute');
const districtId = args.values['--district'] ?? null;
const project = args.values['--project'] ?? '';
const profileFile = args.values['--profile'] ?? null;
const completenessFile = args.values['--completeness'] ?? null;
const options = { aliases: args.lists['--alias'] };
const outDir = args.values['--out'] ?? '';

const problems = [...args.problems];
keepOutputPrivate();
if (outputPlaceProblem(outDir)) problems.push(outputPlaceProblem(outDir));
if (profileFile && districtId) problems.push('Give --profile <file> or --district <id>, not both.');
if (execute) {
  if (!project) problems.push('--execute needs --project <project-id>, typed out.');
  else if (args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!args.values['--plan']) problems.push('--execute needs --plan <fingerprint>, the one the dry run printed.');
  if (!args.values['--operator']) problems.push('--execute needs --operator "<your full name>": the receipt says by whom.');
  if (!outDir) problems.push('--execute needs --out <new-directory> for the receipt.');
  else if (fs.existsSync(outDir) && fs.readdirSync(outDir).length) problems.push(`--out ${outDir} is not empty: give a new directory, so no receipt is overwritten.`);
} else {
  // --project is allowed in a dry run (it reads nothing): the plan fingerprint is for that project.
  const meaningless = ['--confirm-project', '--plan', '--completeness', '--operator', '--out'].filter((flag) => Object.hasOwn(args.values, flag));
  if (meaningless.length) problems.push(`${meaningless.join(', ')} mean${meaningless.length === 1 ? 's' : ''} nothing without --execute: a dry run reads nothing.`);
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/write-district-record.mjs for the forms of this command.');
  process.exit(2);
}

let profile;
let plan;
if (profileFile) {
  // Gap 4: a district the program's own list does not have, from a file. Read and checked before anything else.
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
  // A demo district's mark comes from the file, whose fingerprint already covers it.
  if (read.demo) options.demo = true;
  plan = profileFilePlanFingerprint({ fileFingerprint: read.fingerprint, options, project });
} else {
  try {
    profile = resolveDistrictProfile({ districtId });
  } catch (error) {
    if (!(error instanceof DistrictProfileError)) throw error;
    // The lead's N4: a plain refusal, not a stack.
    console.error(`${error.message} The program's own list does not have it: a district that is not on the list is written from a profile file (--profile <file>).`);
    console.error('\nNothing was read or written.');
    process.exit(2);
  }
  plan = recordPlanFingerprint(districtRecordWrites(profile, options), project);
}
if (execute && args.values['--plan'] !== plan) {
  console.error(`REFUSED. --plan does not match what would be written now: ${profileFile ? 'the file or the aliases changed since the dry run' : 'the district, its profile or the aliases changed since the dry run'}. Run the dry run again and read it. Nothing was read or written.${profileFile ? `\n${DISTRICT_FROM_FILE_NOTE}` : ''}`);
  process.exit(1);
}
let completeness = null;
if (completenessFile) {
  try {
    completeness = JSON.parse(fs.readFileSync(completenessFile, 'utf8'));
  } catch {
    console.error(`--completeness ${completenessFile} cannot be read as a report.`);
    process.exit(2);
  }
}
const db = execute ? openDatabase(project).db : null;
let result;
try {
  result = execute
    ? await writeDistrictRecordWithReceipt({
      outDir, db, profile, options, project, completeness,
      fields: {
        project, plan, fromFile: Boolean(profileFile),
        operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`, tool: toolVersion('scripts/write-district-record.mjs'),
      },
    })
    : await writeDistrictRecord({ db, profile, options, execute, project, completeness });
} catch (error) {
  if (error instanceof RecordWrittenButReceiptFailed) {
    console.error(`WRITTEN. ${error.message}`);
    process.exit(1);
  }
  console.error(`REFUSED. ${error.message}`);
  process.exit(1);
}
const { receiptFile, ...shown } = result;
console.log(JSON.stringify(shown, null, 2));
if (!execute && project) {
  console.log(`\nPLAN FINGERPRINT for project ${project}: ${plan}`);
  console.log(`Dry run: nothing was read or written. To write these two documents, add --execute --confirm-project ${project} --plan ${plan}.`);
} else if (!execute) {
  console.log('\nDry run: nothing was read or written. The plan fingerprint is for one project: run this again with --project <project-id> to get it.');
}
if (execute) console.log(`\nReceipt: ${receiptFile}`);
if (profileFile) console.log(`\n${DISTRICT_FROM_FILE_NOTE}`);
