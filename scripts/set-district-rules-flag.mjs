#!/usr/bin/env node
/*
 * TURN ON THE RULES' DISTRICT CHECK, OR TURN IT BACK (scripts/lib/districtRulesFlag.mjs;
 * the break rehearsal's KG12 (1); the January switch order, step 6).
 *
 * The two-district rules keep districts apart only while platformFlags/districtTenancy
 * says `enforced: true`. This writes that one document, and nothing else.
 *
 *   node scripts/set-district-rules-flag.mjs --project <project-id> --district <id> --readiness <report.json>
 *       # DRY RUN: reads the document, prints it as it is, what would be written, whether the
 *       # readiness report allows it, and the plan fingerprint. Writes nothing.
 *       # The report: node scripts/district-readiness.mjs --district <id> --project <project-id> \
 *       #   --expect issueDistrictClaim=true --json > <report.json>
 *       # (lines 1, 3 and 6 READY, under 30 minutes old, for this project and district).
 *
 *   ... the same with --execute --confirm-project <project-id> --plan <fingerprint> \
 *        --operator "<your full name>" --out <new-directory> --i-understand-this-writes
 *       # WRITES `enforced: true`, with the update time it read as the write's precondition,
 *       # and leaves a receipt (0600) of the document before and after in the new directory.
 *
 *   node scripts/set-district-rules-flag.mjs --turn-back --receipt <rules-flag-receipt.json> --project <project-id>
 *       # DRY RUN of the turn-back: the document back to what the receipt says it was
 *       # (deleted, if it did not exist). Needs no readiness report.
 *   ... the same with --execute --confirm-project <project-id> --plan <fingerprint> \
 *        --operator "<your full name>" --out <new-directory> --i-understand-this-writes
 *
 * Run only by the owner, or the one person the owner names, on the owner's yes.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';

import { firestoreValues, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import {
  OutcomeUnknown, RULES_FLAG_PATH, RulesFlagRefused, WrittenButReceiptFailed, WrittenDespiteAnError, applyFlagPlan, describeState, planEnable,
  planTurnBack, readFlag,
} from './lib/districtRulesFlag.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--turn-back', '--i-understand-this-writes'],
  values: ['--project', '--confirm-project', '--district', '--readiness', '--receipt', '--plan', '--operator', '--out'],
});
const execute = args.flags.has('--execute');
const turnBack = args.flags.has('--turn-back');
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const problems = [...args.problems];
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (turnBack) {
  if (!args.values['--receipt']) problems.push('--turn-back needs --receipt <the rules-flag-receipt.json the run that turned it on wrote>.');
  const meaningless = ['--district', '--readiness'].filter((flag) => Object.hasOwn(args.values, flag));
  if (meaningless.length) problems.push(`--turn-back takes no ${meaningless.join(' or ')}: turning back is always allowed, and restores what the receipt says.`);
} else {
  if (!district) problems.push('--district <id> is needed, typed out: the district the readiness report is for.');
  if (!args.values['--readiness']) problems.push('--readiness <report.json> is needed: the JSON report of scripts/district-readiness.mjs (--json).');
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
const readJson = (flag) => {
  try {
    return JSON.parse(fs.readFileSync(args.values[flag], 'utf8'));
  } catch (error) {
    problems.push(`${flag} ${args.values[flag]} could not be read as JSON: ${error.message}`);
    return null;
  }
};
const report = !turnBack && args.values['--readiness'] ? readJson('--readiness') : null;
const receipt = turnBack && args.values['--receipt'] ? readJson('--receipt') : null;
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/set-district-rules-flag.mjs for the forms of this command.');
  process.exit(2);
}

try {
  const { db } = openDatabase(project);
  if (!execute) {
    const found = await readFlag(db);
    const plan = turnBack ? planTurnBack({ project, found, receipt }) : planEnable({ project, district, found, report });
    console.log(`DRY RUN. Nothing was written. ${RULES_FLAG_PATH} in project "${project}":`);
    console.log(`  now    ${describeState(found)}`);
    if (plan.reasons.length) throw new RulesFlagRefused(plan.reasons);
    console.log(`  after  ${describeState(plan.after)}`);
    if (!turnBack) console.log(`The readiness report (district "${district}", made ${report.checkedAt}) has lines 1, 3 and 6 READY.`);
    console.log('No other document changes.');
    console.log(`PLAN FINGERPRINT: ${plan.fingerprint}`);
    console.log(`To write it, run the same command with --execute --confirm-project ${project} --plan ${plan.fingerprint} --operator "<your full name>" --out <new-directory> --i-understand-this-writes.`);
    process.exit(0);
  }
  const written = await applyFlagPlan({
    db, values: firestoreValues(), action: turnBack ? 'turn-back' : 'enable', project, district, report, receipt,
    operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`, outDir: args.values['--out'],
    confirmWrites: args.flags.has('--i-understand-this-writes'), fingerprint: args.values['--plan'], tool: toolVersion('scripts/set-district-rules-flag.mjs'),
  });
  console.log(`${turnBack ? 'TURNED BACK' : 'TURNED ON'}: ${RULES_FLAG_PATH} ${describeState(written.before)} -> ${describeState(written.after)}.`);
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
