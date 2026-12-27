#!/usr/bin/env node
/*
 * TURN ON THE RULES' DISTRICT CHECK, OR TURN IT BACK (scripts/lib/districtRulesFlag.mjs;
 * the break rehearsal's KG12 (1); the January switch order, step 6).
 *
 * The two-district rules keep districts apart only while platformFlags/districtTenancy
 * says `enforced: true`. This writes that one document, and nothing else. The same document
 * names the one district the shared settings documents belong to (`sharedSettingsDistrict`):
 * the rules refuse the bell schedule, the marking periods and the rest to every other.
 *
 *   node scripts/set-district-rules-flag.mjs --project <project-id> --district <id> --readiness <report.json>
 *       # DRY RUN: reads the document, prints it as it is, what would be written, whether the
 *       # readiness report allows it, and the plan fingerprint. Writes nothing.
 *       # The report: node scripts/district-readiness.mjs --district <id> --project <project-id> \
 *       #   --expect issueDistrictClaim=true --json > <report.json>
 *       # (lines 1, 3 and 6 READY, under 30 minutes old, for this project and district).
 *       # The flag is one for the whole project: when more than one district has a record,
 *       # give --readiness once for EACH district with a record, or it refuses. Another
 *       # district needs its record valid (any status: shown, not refused), line 3 READY,
 *       # and, only while its record is active, line 6 READY or NOTED only for having no
 *       # accounts (a district not active has its accounts' counts shown, not refused).
 *       # With more than one district record, --shared-settings-district <id> is needed too, typed
 *       # out: whose the shared settings documents are. With one record it is that district.
 *       # One tool at a time: a record written between this tool's read and its write is not seen.
 *
 *   ... the same with --execute --confirm-project <project-id> --plan <fingerprint> \
 *        --operator "<your full name>" --out <new-directory> --i-understand-this-writes
 *       # WRITES `enforced: true` and the shared settings' district, with the update time it read as the write's precondition,
 *       # and leaves a receipt (0600) of the document before and after in the new directory.
 *
 *   node scripts/set-district-rules-flag.mjs --turn-back --receipt <rules-flag-receipt.json> --project <project-id>
 *       # DRY RUN of the turn-back: the document back to what the receipt says it was
 *       # (deleted, if it did not exist). Needs no readiness report.
 *   ... the same with --execute --confirm-project <project-id> --plan <fingerprint> \
 *        --operator "<your full name>" --out <new-directory> --i-understand-this-writes
 *
 * It cannot see which rules are deployed: the flag keeps districts apart only under rules
 * that read it (firestore.rules from the rules promotion on). Release those first, and confirm them; then
 * the flag (docs/plans/2026-12-14-january-switch-order.md, step 6).
 *
 * Run only by the owner, or the one person the owner names, on the owner's yes.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';

import { firestoreValues, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import {
  OutcomeUnknown, RULES_FLAG_PATH, RulesFlagRefused, WrittenButReceiptFailed, WrittenDespiteAnError, applyFlagPlan, describeState,
  districtStatuses, dryRunReadinessLine, planEnable, planTurnBack, readDistrictRecords, readFlag,
} from './lib/districtRulesFlag.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--turn-back', '--i-understand-this-writes'],
  values: ['--project', '--confirm-project', '--district', '--shared-settings-district', '--receipt', '--plan', '--operator', '--out'],
  repeated: ['--readiness'],
});
const readinessFiles = args.lists['--readiness'];
const execute = args.flags.has('--execute');
const turnBack = args.flags.has('--turn-back');
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const sharedSettingsDistrict = args.values['--shared-settings-district'] ?? '';
const problems = [...args.problems];
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (turnBack) {
  if (!args.values['--receipt']) problems.push('--turn-back needs --receipt <the rules-flag-receipt.json the run that turned it on wrote>.');
  const meaningless = [...(Object.hasOwn(args.values, '--district') ? ['--district'] : []), ...(Object.hasOwn(args.values, '--shared-settings-district') ? ['--shared-settings-district'] : []), ...(readinessFiles.length ? ['--readiness'] : [])];
  if (meaningless.length) problems.push(`--turn-back takes no ${meaningless.join(' or ')}: turning back is always allowed, and restores what the receipt says.`);
} else {
  if (!district) problems.push('--district <id> is needed, typed out: the district the readiness report is for.');
  if (!readinessFiles.length) problems.push('--readiness <report.json> is needed: the JSON report of scripts/district-readiness.mjs (--json), once for each district with a record.');
  if (args.values['--receipt']) problems.push('--receipt means nothing without --turn-back.');
}
if (execute) {
  if (project && args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!args.values['--plan']) problems.push('--execute needs --plan <the fingerprint the dry run printed>.');
  if (!args.values['--operator']) problems.push('--execute needs --operator "<your full name>".');
  if (!args.values['--out']) problems.push('--execute needs --out <new-directory> for the receipt.');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--execute needs --i-understand-this-writes, typed out.');
} else if (['--confirm-project', '--plan', '--operator', '--out'].some((name) => Object.hasOwn(args.values, name)) || args.flags.has('--i-understand-this-writes')) {
  problems.push('--confirm-project, --plan, --operator, --out and --i-understand-this-writes mean nothing without --execute.');
}
const readJson = (flag, file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    problems.push(`${flag} ${file} could not be read as JSON: ${error.message}`);
    return null;
  }
};
const reports = turnBack ? [] : readinessFiles.map((file) => readJson('--readiness', file));
const receipt = turnBack && args.values['--receipt'] ? readJson('--receipt', args.values['--receipt']) : null;
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/set-district-rules-flag.mjs for the forms of this command.');
  process.exit(2);
}

try {
  const { db } = openDatabase(project);
  if (!execute) {
    const found = await readFlag(db);
    const plan = turnBack ? planTurnBack({ project, found, receipt }) : planEnable({ project, district, found, reports, districtRecords: await readDistrictRecords(db), sharedSettingsDistrict });
    console.log(`DRY RUN. Nothing was written. ${RULES_FLAG_PATH} in project "${project}":`);
    console.log(`  now    ${describeState(found)}`);
    if (plan.reasons.length) throw new RulesFlagRefused(plan.reasons);
    console.log(`  after  ${describeState(plan.after)}`);
    if (!turnBack) {
      for (const { district: id, status, active, accounts, note } of districtStatuses({ reports, districts: plan.districts })) {
        const made = reports.find((report) => report.district === id).checkedAt;
        console.log(dryRunReadinessLine({ district: id, made, named: id === district, status, active, accounts, note }));
      }
      console.log(`Districts with a record: ${plan.districts.join(', ')}. It cannot see which rules are deployed: the flag keeps districts apart only under rules that read it.`);
    }
    console.log('No other document changes.');
    console.log(`PLAN FINGERPRINT: ${plan.fingerprint}`);
    console.log(`To write it, run the same command with --execute --confirm-project ${project} --plan ${plan.fingerprint} --operator "<your full name>" --out <new-directory> --i-understand-this-writes.`);
    process.exit(0);
  }
  const written = await applyFlagPlan({
    db, values: firestoreValues(), action: turnBack ? 'turn-back' : 'enable', project, district, sharedSettingsDistrict, reports, receipt,
    operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`, outDir: args.values['--out'],
    confirmWrites: args.flags.has('--i-understand-this-writes'), fingerprint: args.values['--plan'], tool: toolVersion('scripts/set-district-rules-flag.mjs'),
  });
  console.log(`${turnBack ? 'TURNED BACK' : 'TURNED ON'}: ${RULES_FLAG_PATH} ${describeState(written.before)} -> ${describeState(written.after)}.`);
  console.log(written.note);
  console.log(`Receipt: ${args.values['--out']}`);
  process.exit(0);
} catch (error) {
  if (error instanceof RulesFlagRefused) {
    console.error('REFUSED. Nothing was written.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  if (error instanceof OutcomeUnknown) {
    console.error(`OUTCOME UNKNOWN. ${error.message}`);
    process.exit(1);
  }
  if (error instanceof WrittenButReceiptFailed || error instanceof WrittenDespiteAnError) {
    console.error(`WRITTEN. ${error.message}`);
    process.exit(1);
  }
  console.error(`Stopped: ${error.message}`);
  process.exit(1);
}
