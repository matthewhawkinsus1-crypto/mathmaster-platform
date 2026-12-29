#!/usr/bin/env node
/*
 * WHAT IS IN PLACE FOR A DISTRICT, AND WHAT IS NOT. READS ONLY.
 *
 *   node scripts/district-readiness.mjs --district <id> --project <project-id>
 *   node scripts/district-readiness.mjs --profile <file> --project <project-id>      # a district named by its profile file (gap 4)
 *   ... --completeness <file>     # judge a completeness report handed in (its age included) instead of counting now
 *   ... --indexes <file>          # judge the project's own index list handed in (line 25): the JSON that
 *                                 # `gcloud firestore indexes composite list --format=json` prints
 *   ... --json                    # the report as JSON
 *   ... --expect <name>=<true|false>   # repeatable: judge a switch of this checkout, or `enforced` (the
 *                                      # rules' flag), against what the runbook step expects; without it
 *                                      # lines 5 and 7 are only noted. An unknown name is refused (exit 2).
 *
 * One line per thing a district needs (scripts/lib/districtReadiness.mjs says
 * which module answers each): READY, NOT READY with why, or NOTED (the
 * switches of this checkout and the rules' flag, which the runbook judges).
 * Exit code 0 only when no line is NOT READY; 1 when one is; 2 when the
 * command itself is wrong.
 *
 * IT WRITES NOTHING, EVER: there is no --execute. It reads the database and
 * the sign-in accounts of the project typed out. No person's name, id or email
 * is printed: accounts are counted.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';

import { openAccountsAndDatabase } from './lib/districtDataCli.mjs';
import { readDistrictProfileFile } from './lib/districtProfileFile.mjs';
import { gatherReadiness, readExpectations, readinessReport, readinessText } from './lib/districtReadiness.mjs';

const args = process.argv.slice(2);
const valuesOf = (flag) => args.flatMap((arg, index) => (arg === flag && args[index + 1] ? [args[index + 1]] : []));
const refuse = (message) => {
  console.error(message);
  process.exit(2);
};
if (args.includes('--execute')) refuse('This tool only reads: there is no --execute.');
const project = valuesOf('--project')[0] ?? '';
const profileFile = valuesOf('--profile')[0] ?? null;
let district = valuesOf('--district')[0] ?? null;
if (!project) refuse('--project <project-id> is needed, typed out: the tool reads that project.');
if (profileFile && district) refuse('Give --district <id> or --profile <file>, not both.');
if (!profileFile && !district) refuse('Give --district <id> or --profile <file>.');
const { expect, problems: expectProblems } = readExpectations(valuesOf('--expect'));
if (expectProblems.length) refuse(expectProblems.join('\n'));

let profileProblems = null;
if (profileFile) {
  let text;
  try {
    text = fs.readFileSync(profileFile, 'utf8');
  } catch {
    refuse(`--profile ${profileFile} cannot be read.`);
  }
  const read = readDistrictProfileFile(text);
  profileProblems = read.problems;
  try {
    district = JSON.parse(text).id;
  } catch {
    district = null;
  }
  if (typeof district !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district)) refuse(`The profile file names no district id it can be read for: ${read.problems.join(' ')}`);
}
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district)) refuse(`"${district}" is not a district id (lowercase letters, digits and hyphens).`);

let completeness = null;
const completenessFile = valuesOf('--completeness')[0] ?? null;
if (completenessFile) {
  try {
    completeness = JSON.parse(fs.readFileSync(completenessFile, 'utf8'));
  } catch {
    refuse(`--completeness ${completenessFile} cannot be read as a report.`);
  }
}

let indexes;
const indexesFile = valuesOf('--indexes')[0] ?? null;
if (indexesFile) {
  try {
    indexes = JSON.parse(fs.readFileSync(indexesFile, 'utf8'));
  } catch {
    refuse(`--indexes ${indexesFile} cannot be read as JSON.`);
  }
}

const { db, auth, readFirestoreField } = openAccountsAndDatabase(project);
const report = readinessReport(await gatherReadiness({ db, auth, district, project, completeness, profileProblems, expect, readField: readFirestoreField, indexes }));
process.stdout.write(args.includes('--json') ? `${JSON.stringify(report, null, 2)}\n` : readinessText(report));
process.exit(report.ready ? 0 : 1);
