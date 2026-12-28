#!/usr/bin/env node
/*
 * GIVE EXISTING SIGN-IN ACCOUNTS THEIR DISTRICT (priorities item 9, second
 * half; docs/plans/2026-12-10-district-claims-design.md, step b;
 * scripts/lib/districtClaimsBackfill.mjs).
 *
 *   node scripts/backfill-district-claims.mjs --project <project-id> [--district <id>]
 *       # DRY RUN: reads the account list and each account's record, prints
 *       # counts only. Writes nothing.
 *
 *   node scripts/backfill-district-claims.mjs --execute --project <project-id> --district <id> \
 *        --operator "<your full name>" --out <new-directory> --i-understand-this-writes \
 *        [--page-size <n>] [--pause-ms <ms>] [--resume]
 *       # WRITES to sign-in accounts. Refuses unless giving sign-ins a
 *       # district is switched on (the owner's go-ahead) and the district's
 *       # record is the only one and says "active". Every claim an account
 *       # has is kept; only `district` is added, from the account's own record.
 *
 * --during-closing (with --execute): work only while MathMaster is closed for data work, and stop
 * between steps when the closing is about to end (scripts/lib/duringClosing.mjs).
 */
import './lib/operatorLoadGuard.mjs';
import { DISTRICT_TENANCY, standInDistrictTenancyForTest } from '../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { beforeStepFor } from './lib/duringClosing.mjs';
import { keepOutputPrivate, machineUser, openAccountsAndDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { CLAIMS_COUNTERS, CLAIMS_REPORT_TEXT_FILE, DistrictClaimsRefused, backfillClaims, claimSwitchForRun, countClaims } from './lib/districtClaimsBackfill.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--during-closing', '--execute', '--i-understand-this-writes', '--resume'],
  values: ['--project', '--confirm-project', '--district', '--operator', '--out', '--page-size', '--pause-ms'],
});
const execute = args.flags.has('--execute');
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
const wholeNumber = (name) => {
  const text = args.values[name];
  if (text === undefined) return null;
  if (!/^\d+$/.test(text)) problems.push(`${name} must be a whole number.`);
  return Number(text);
};
const pageSize = wholeNumber('--page-size');
const pauseMs = wholeNumber('--pause-ms');
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (execute) {
  if (project && args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!args.values['--district']) problems.push('--execute needs --district <id>, typed out.');
  if (!args.values['--operator']) problems.push('--execute needs --operator "<your full name>".');
  if (!args.values['--out']) problems.push('--execute needs --out <new-directory> for the journal and the report.');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--execute needs --i-understand-this-writes, typed out.');
} else if (args.flags.has('--i-understand-this-writes') || args.flags.has('--resume') || pauseMs !== null || args.values['--out'] || args.values['--operator']) {
  problems.push('--i-understand-this-writes, --resume, --operator, --out and --pause-ms mean nothing without --execute.');
}
const claimSwitch = claimSwitchForRun({ shipped: DISTRICT_TENANCY.issueDistrictClaim, env: process.env, project });
if (claimSwitch.problem) problems.push(claimSwitch.problem);
if (args.flags.has('--during-closing') && !execute) problems.push('--during-closing means nothing without --execute.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/backfill-district-claims.mjs for the two forms of this command.');
  process.exit(2);
}
if (execute && !claimSwitch.on) {
  // Before any account list or database is opened: with the switch off this script cannot write anywhere.
  console.error('REFUSED. Nothing was read or written.');
  console.error('  - Giving sign-ins a district is switched off (DISTRICT_TENANCY.issueDistrictClaim). It is the owner\'s go-ahead to turn it on; until then nothing is written.');
  process.exit(1);
}
// Against the emulators only: the switch stands in as on, so signInClaims gives the district.
if (claimSwitch.standIn) standInDistrictTenancyForTest({ issueDistrictClaim: true });

try {
  const { auth, db } = openAccountsAndDatabase(project);
  const beforeStep = beforeStepFor({ db, duringClosing: args.flags.has('--during-closing') });
  if (beforeStep) await beforeStep();
  const district = args.values['--district'] ?? resolveDistrictProfile().id;
  if (!execute) {
    const counts = await countClaims({ auth, db, district, ...(pageSize !== null ? { pageSize } : {}) });
    console.log(`DRY RUN. Sign-in accounts of project "${project}", for the district "${district}". Nothing was written.\n`);
    Object.entries(counts).forEach(([name, value]) => console.log(`  ${String(value).padStart(8)}  ${name}`));
    process.exit(counts.anotherDistrict ? 1 : 0);
  }
  const report = await backfillClaims({
    auth, db, district, project, beforeStep, outDir: args.values['--out'], claimSwitchOn: claimSwitch.on,
    operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`,
    confirmWrites: args.flags.has('--i-understand-this-writes'), resume: args.flags.has('--resume'),
    ...(pageSize !== null ? { pageSize } : {}), ...(pauseMs !== null ? { pauseMs } : {}),
    tool: toolVersion('scripts/backfill-district-claims.mjs'),
  });
  console.log(`${report.outcome.toUpperCase()}. ${CLAIMS_COUNTERS.map((name) => `${name} ${report.counters[name]}`).join(', ')}.`);
  if (report.stoppedAt) console.error(`Stopped at the account ${report.stoppedAt}: ${report.stoppedBecause}`);
  console.log(`Report: ${args.values['--out']}/${CLAIMS_REPORT_TEXT_FILE} (and .json)`);
  process.exit(report.outcome === 'complete' ? 0 : 1);
} catch (error) {
  if (error instanceof DistrictClaimsRefused) {
    console.error('REFUSED. Nothing was written.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  console.error(`Stopped: ${error.message}`);
  console.error('If writing had begun, run the same command again with --resume to continue from the journal.');
  process.exit(1);
}
