#!/usr/bin/env node
/*
 * MARK ONE DISTRICT ENDED, OR UNDO A MISTAKEN MARK (scripts/lib/districtEndMark.mjs;
 * the two-district rehearsal, gap 17; draft runbook H, step 1).
 *
 *   node scripts/mark-district-ended.mjs --project <project-id> --district <id> --ended-at <YYYY-MM-DD>
 *       # DRY RUN: reads the district's record, prints the change and its plan
 *       # fingerprint. Writes nothing.
 *
 *   node scripts/mark-district-ended.mjs --project <project-id> --district <id> --ended-at <YYYY-MM-DD> \
 *        --execute --plan <fingerprint> --operator "<your full name>" --out <new-directory> --i-understand-this-writes
 *       # WRITES status "ended" and endedAt on the record, nothing else, and a receipt to --out.
 *
 *   node scripts/mark-district-ended.mjs --undo --receipt <receipt.json> --project <project-id> --district <id>
 *       # DRY RUN of the undo: the two fields back to what the receipt says they were.
 *   ... the same with --execute --plan <fingerprint> --operator "<name>" --out <new-directory> --i-understand-this-writes
 *
 * The purge counts the retention period from endedAt, so the day matters: it
 * must be today's date in UTC. An earlier day is accepted for the made-up demo
 * district only; a later day for none. There is no flag that sets this aside.
 * The undo is for a mistaken mark, before any purge.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';

import { keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import {
  DistrictEndMarkRefused, OutcomeUnknown, WrittenButReceiptFailed, WrittenDespiteAnError, applyPlan, planEnd, planUndo, readDistrict,
} from './lib/districtEndMark.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--undo', '--i-understand-this-writes'],
  values: ['--project', '--confirm-project', '--district', '--ended-at', '--receipt', '--plan', '--operator', '--out'],
});
const execute = args.flags.has('--execute');
const undo = args.flags.has('--undo');
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (!district) problems.push('--district <id> is needed, typed out.');
if (undo && !args.values['--receipt']) problems.push('--undo needs --receipt <the receipt.json the mark wrote>.');
if (undo && args.values['--ended-at']) problems.push('--undo takes no --ended-at: it restores what the receipt says.');
if (!undo && !args.values['--ended-at']) problems.push("--ended-at <YYYY-MM-DD> is needed: today's date in UTC (the demo district alone may be given an earlier day).");
if (!undo && args.values['--receipt']) problems.push('--receipt means nothing without --undo.');
if (execute) {
  if (project && args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!args.values['--plan']) problems.push('--execute needs --plan <the fingerprint the dry run printed>.');
  if (!args.values['--operator']) problems.push('--execute needs --operator "<your full name>".');
  if (!args.values['--out']) problems.push('--execute needs --out <new-directory> for the receipt.');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--execute needs --i-understand-this-writes, typed out.');
} else if (['--plan', '--operator', '--out'].some((name) => args.values[name]) || args.flags.has('--i-understand-this-writes')) {
  problems.push('--plan, --operator, --out and --i-understand-this-writes mean nothing without --execute.');
}
let receipt = null;
if (undo && args.values['--receipt']) {
  try {
    receipt = JSON.parse(fs.readFileSync(args.values['--receipt'], 'utf8'));
  } catch (error) {
    problems.push(`The receipt could not be read: ${error.message}`);
  }
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/mark-district-ended.mjs for the forms of this command.');
  process.exit(2);
}

try {
  const { db } = openDatabase(project);
  if (!execute) {
    const found = await readDistrict(db, district);
    const plan = undo ? planUndo({ project, district, found, receipt }) : planEnd({ project, district, found, endedAt: args.values['--ended-at'] });
    if (plan.reasons.length) throw new DistrictEndMarkRefused(plan.reasons);
    console.log(`DRY RUN. Nothing was written. The district "${district}" of project "${project}":`);
    console.log(`  status   ${plan.before.status} -> ${plan.after.status}`);
    console.log(`  endedAt  ${plan.before.endedAt ?? '(none)'} -> ${plan.after.endedAt ?? '(none)'}`);
    console.log('Nothing else on the record, its settings or any other record changes.');
    console.log(`PLAN FINGERPRINT: ${plan.fingerprint}`);
    console.log('To write it, run the same command with --execute --plan <that fingerprint> --operator "<your full name>" --out <new-directory> --i-understand-this-writes.');
    process.exit(0);
  }
  const written = await applyPlan({
    db, action: undo ? 'undo' : 'end', project, district, endedAt: args.values['--ended-at'] ?? '', receipt,
    operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`, outDir: args.values['--out'],
    confirmWrites: args.flags.has('--i-understand-this-writes'), fingerprint: args.values['--plan'], tool: toolVersion('scripts/mark-district-ended.mjs'),
  });
  console.log(`${undo ? 'UNDONE' : 'MARKED ENDED'}: "${district}". status ${written.before.status} -> ${written.after.status}; endedAt ${written.before.endedAt ?? '(none)'} -> ${written.after.endedAt ?? '(none)'}.`);
  console.log(`Receipt: ${args.values['--out']}`);
  process.exit(0);
} catch (error) {
  if (error instanceof DistrictEndMarkRefused) {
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
