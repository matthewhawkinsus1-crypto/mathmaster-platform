#!/usr/bin/env node
/*
 * THE RESTROOM PASS FOR ONE DISTRICT: on or off, its schools, how long its records are kept
 * (docs/plans/2026-12-16-restroom-pass-district-design.md, 6.4; until the district administrator's settings
 * screen exists, MathMaster staff change these, on the district's written request).
 *
 *   node scripts/set-district-restroom-pass.mjs --project <project-id> --district <id> --on --schools all
 *       # DRY RUN: reads the district's record, prints the change and its plan fingerprint. Writes nothing.
 *   node scripts/set-district-restroom-pass.mjs --project <project-id> --district <id> --on --schools all \
 *        --execute --confirm-project <project-id> --plan <fingerprint> --operator "<your full name>" --out <new-directory> \
 *        --i-understand-this-writes
 *       # WRITES the change, nothing else, and a receipt to --out.
 *
 * What it can change, and nothing else:
 *   --on | --off                  the district's switch, features.restroomPass
 *   --entitled true|false         entitlements.restroomPass (needed once the pass is offered as paid)
 *   --schools all|none|<id,id>    settings.restroomPass.schoolsOn: which schools have it ("none": no school yet)
 *   --keep school-year[:MM-DD]    settings.restroomPass.keepRecords: the school year, deleted on MM-DD after it (07-01)
 *   --keep days:<N>               or N days after each pass, as a district's contract says
 *   --on --restore <receipt.json> put back, exactly, the pass settings an earlier --off removed (its receipt's
 *                                 removedSettings); only for that receipt's district and project
 *
 * Turning off always works: it removes the district's pass settings (a record may not keep them with the switch
 * off), and its receipt keeps the whole object exactly, the district-wide rules included, for --restore.
 *
 * It refuses a district of the program's own list (functions/shared/districtProfileData.mjs, the current district
 * included): the server reads that district's switch, schools and retention from that file, never from its record,
 * so they change only by a reviewed release (audit two's finding A). It is for a district kept as a record.
 *
 * The pass works only once stamping and the claim check are on as well (DISTRICT_TENANCY), and a browser asks
 * for it only once RESTROOM_PASS_MAY_ASK is on (a release): the dry run says what is still missing.
 *
 * It opens the database through scripts/lib/districtDataCli.mjs and writes through the district record writer
 * (scripts/lib/districtRecordWriter.mjs: planRestroomPassChange, applyRestroomPassChange), which refuses a change
 * the record's own checks refuse.
 */
import './lib/operatorLoadGuard.mjs';

import fs from 'node:fs';

import { restroomPassAvailable } from '../functions/shared/restroomPass.mjs';
import { districtTenancy } from '../functions/shared/districtTenancy.mjs';
import { firestoreValues, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import {
  RecordWrittenButReceiptFailed, RestroomPassChangeRefused, applyRestroomPassChange, planRestroomPassChange, readDistrictRecord,
  restroomPassDistrictProblem,
} from './lib/districtRecordWriter.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--on', '--off', '--execute', '--i-understand-this-writes'],
  values: ['--project', '--confirm-project', '--district', '--schools', '--keep', '--entitled', '--restore', '--plan', '--operator', '--out'],
});
const execute = args.flags.has('--execute');
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const problems = [...args.problems];
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (!district) problems.push('--district <id> is needed, typed out.');
else if (restroomPassDistrictProblem(district)) problems.push(restroomPassDistrictProblem(district));
if (args.flags.has('--on') && args.flags.has('--off')) problems.push('Give --on or --off, not both.');

/** What the operator typed, as the writer takes it; a value it cannot read is a problem, never a guess. */
const change = {};
if (args.flags.has('--on')) change.on = true;
if (args.flags.has('--off')) change.on = false;
const schools = args.values['--schools'];
if (schools !== undefined) {
  if (schools === 'all') change.schoolsOn = 'all';
  else if (schools === 'none') change.schoolsOn = [];
  else {
    const ids = schools.split(',').map((id) => id.trim()).filter(Boolean);
    if (!ids.length || ids.some((id) => !/^[A-Za-z0-9_-]{1,80}$/.test(id))) problems.push('--schools is "all", "none", or school ids separated by commas.');
    else change.schoolsOn = [...new Set(ids)].sort();
  }
}
const keep = args.values['--keep'];
if (keep !== undefined) {
  const year = /^school-year(?::(\d{2}-\d{2}))?$/.exec(keep);
  const days = /^days:(\d{1,4})$/.exec(keep);
  if (year) change.keepRecords = { mode: 'schoolYear', deleteOn: year[1] ?? '07-01' };
  else if (days) change.keepRecords = { mode: 'days', days: Number(days[1]) };
  else problems.push('--keep is school-year, school-year:MM-DD, or days:N.');
}
const entitled = args.values['--entitled'];
if (entitled !== undefined) {
  if (entitled === 'true' || entitled === 'false') change.entitled = entitled === 'true';
  else problems.push('--entitled is true or false.');
}
const restoreFrom = args.values['--restore'];
if (restoreFrom !== undefined) {
  if (!args.flags.has('--on')) problems.push('--restore needs --on: it puts the pass\'s settings back while turning it on.');
  try {
    change.restore = JSON.parse(fs.readFileSync(restoreFrom, 'utf8'));
  } catch (error) {
    problems.push(`--restore could not read the receipt "${restoreFrom}": ${error.message}`);
  }
}
if (execute) {
  if (project && args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!args.values['--plan']) problems.push('--execute needs --plan <the fingerprint the dry run printed>.');
  if (!args.values['--operator']) problems.push('--execute needs --operator "<your full name>".');
  if (!args.values['--out']) problems.push('--execute needs --out <new-directory> for the receipt.');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--execute needs --i-understand-this-writes, typed out.');
} else if (['--confirm-project', '--plan', '--operator', '--out'].some((name) => args.values[name]) || args.flags.has('--i-understand-this-writes')) {
  problems.push('--confirm-project, --plan, --operator, --out and --i-understand-this-writes mean nothing without --execute.');
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/set-district-restroom-pass.mjs for the forms of this command.');
  process.exit(2);
}

const shown = (value) => (value === null ? '(none)' : JSON.stringify(value));
try {
  const { db } = openDatabase(project);
  if (!execute) {
    const plan = planRestroomPassChange({ project, district, found: await readDistrictRecord(db, district), change });
    if (plan.reasons.length) throw new RestroomPassChangeRefused(plan.reasons);
    console.log(`DRY RUN. Nothing was written. The restroom pass for the district "${district}" of project "${project}":`);
    console.log(`  switch       ${plan.before.on ? 'on' : 'off'} -> ${plan.after.on ? 'on' : 'off'}`);
    console.log(`  entitlement  ${shown(plan.before.entitled)} -> ${shown(plan.after.entitled)}`);
    console.log(`  schools      ${shown(plan.before.schoolsOn)} -> ${shown(plan.after.schoolsOn)}`);
    console.log(`  keep records ${shown(plan.before.keepRecords)} -> ${shown(plan.after.keepRecords)}`);
    if (plan.removed !== null) console.log(`  pass settings removed, kept exactly in the receipt for --restore: ${JSON.stringify(plan.removed)}`);
    if (plan.restored !== null) console.log(`  pass settings restored exactly from the receipt: ${JSON.stringify(plan.restored)}`);
    console.log('Nothing else on the record, its settings or any other record changes.');
    const still = restroomPassAvailable({ features: { restroomPass: plan.after.on }, tenancy: districtTenancy() }).missing.filter((name) => name !== 'features.restroomPass');
    if (plan.after.on && still.length) console.log(`The pass still starts nothing until these are on as well (each is a reviewed release): ${still.join(', ')}.`);
    console.log(`PLAN FINGERPRINT: ${plan.fingerprint}`);
    console.log(`To write it, run the same command with --execute --confirm-project ${project} --plan ${plan.fingerprint} --operator "<your full name>" --out <new-directory> --i-understand-this-writes.`);
    process.exit(0);
  }
  const written = await applyRestroomPassChange({
    db, deleteField: firestoreValues().FieldValue.delete(), project, district, change,
    operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`, outDir: args.values['--out'],
    fingerprint: args.values['--plan'], confirmWrites: args.flags.has('--i-understand-this-writes'), tool: toolVersion('scripts/set-district-restroom-pass.mjs'),
  });
  console.log(`WRITTEN: the restroom pass for "${district}" is ${written.after.on ? 'on' : 'off'}; schools ${shown(written.after.schoolsOn)}; keep records ${shown(written.after.keepRecords)}.`);
  console.log(`Receipt: ${written.receiptFile}`);
  process.exit(0);
} catch (error) {
  if (error instanceof RestroomPassChangeRefused) {
    console.error('REFUSED. Nothing was written.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  if (error instanceof RecordWrittenButReceiptFailed) {
    console.error(error.message);
    process.exit(1);
  }
  console.error(`Stopped: ${error.message}`);
  process.exit(1);
}
