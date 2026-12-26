#!/usr/bin/env node
/*
 * A DISTRICT'S TWO MESSAGING SWITCHES, FOR ONE NAMED DISTRICT: family messaging (off, test, live) and the TEAMS
 * failure-notices switch (on, off). A4 script 2 of option A (scripts/lib/districtMessagingSwitches.mjs says how and
 * why; the design is "A4 script 2, on paper" in docs/plans/2026-12-17-district-admin-option-a-work-list.md on the
 * roles lane, as the audit took it).
 *
 *   node scripts/set-district-messaging-switches.mjs --project <project-id> --confirm-project <project-id> \
 *        --district <id> [--family-messaging off|test|live [--test-students <district ids>]] [--teams-notices on|off] \
 *        --operator-email <your email>
 *       # THE DRY RUN, the default. Reads only, writes nothing (not the audit line). Prints the district, its status
 *       # and features, the two settings switches AS THIS CHECKOUT'S CODE HAS THEM, the value the district reads
 *       # now, its copy and the shared document, exactly what would be written and where, and a PLAN FINGERPRINT.
 *
 *   ... the same command ... --execute --plan <fingerprint> --operator "<your full name>" --out <new folder> \
 *        --i-understand-this-writes [--i-understand-this-reaches-real-families]
 *       # WRITES. The last flag is needed for anything that reaches real families: family messaging test or live,
 *       # TEAMS notices on. A receipt in --out holds what was there before.
 *
 *   node scripts/set-district-messaging-switches.mjs --turn-back --receipt <file> --project <id> --confirm-project <id> \
 *        --operator-email <your email> [--execute --operator "<your full name>" --i-understand-this-writes]
 *       # THE WAY BACK: what the run wrote, as the receipt says it was. The documents are worked out from the district,
 *       # never read from the receipt; a receipt that is not this tool's, or names other documents, is refused. Never a
 *       # delete: where there was nothing, an explicit `off`. Refused if anything it would restore has changed since the
 *       # run. A way back that switches real families on needs --i-understand-this-reaches-real-families and passes the
 *       # run's own refusals (ended, feature off, setup). Without --execute, says what it would write.
 *
 * It refuses, before anything is written: a district with no record, an invalid one, or an ended one; a feature
 * the callable would refuse; another district than the current one unless readDistrictSettings and
 * dualWriteDistrictSettings are both on in this checkout; a test student whose roster record is another district's;
 * anything that reaches real families for a district being set up; and, at --execute against a live project, a
 * checkout that is not exactly the commit the deployed functions run, clean (guard 16).
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { decideBackend, firestoreValues, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { readCheckout } from './lib/deploymentVouches.mjs';
import { districtTenancy } from '../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { MessagingSwitchesRefused, deploymentProblems, readRequest, runMessagingSwitches, turnBack } from './lib/districtMessagingSwitches.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--turn-back', '--i-understand-this-writes', '--i-understand-this-reaches-real-families'],
  values: ['--project', '--confirm-project', '--district', '--family-messaging', '--test-students', '--teams-notices', '--operator-email', '--plan', '--operator', '--out', '--receipt'],
});
const value = (flag) => args.values[flag] ?? null;
const execute = args.flags.has('--execute');
const turningBack = args.flags.has('--turn-back');
const project = value('--project') ?? '';
const problems = [...args.problems];
keepOutputPrivate();
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && value('--confirm-project') !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
if (!value('--operator-email')) problems.push('--operator-email is needed: the value written names who set it, as the callable names its caller.');
if (execute) {
  if (!value('--operator')) problems.push('--execute needs --operator "<your full name>".');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--execute needs --i-understand-this-writes, typed out.');
}
let request = null;
if (turningBack) {
  if (!value('--receipt')) problems.push('--turn-back needs --receipt <file>, the run\'s receipt.');
  const stray = ['--district', '--family-messaging', '--test-students', '--teams-notices', '--plan', '--out'].filter((flag) => value(flag) !== null);
  if (stray.length) problems.push(`--turn-back takes everything from the receipt: ${stray.join(', ')} mean nothing with it.`);
} else {
  const read = readRequest({ district: value('--district'), family: value('--family-messaging'), testStudents: value('--test-students'), teams: value('--teams-notices') });
  problems.push(...read.problems);
  request = read.request;
  if (execute) {
    if (!value('--plan')) problems.push('--execute needs --plan <fingerprint>, the one the dry run printed.');
    if (!value('--out')) problems.push('--execute needs --out <new folder> for the receipt.');
    else if (outputPlaceProblem(value('--out'))) problems.push(outputPlaceProblem(value('--out')));
    else if (fs.existsSync(value('--out')) && fs.readdirSync(value('--out')).length) problems.push(`--out ${value('--out')} is not empty: give a new folder, so no receipt is overwritten.`);
    const reaches = (request?.familyMessaging && request.familyMessaging.mode !== 'off') || request?.teamsNotices?.mode === 'on';
    if (reaches && !args.flags.has('--i-understand-this-reaches-real-families')) problems.push('This reaches real families (family messaging test or live, or TEAMS notices on): --execute needs --i-understand-this-reaches-real-families, typed out.');
  } else {
    const meaningless = ['--plan', '--operator', '--out'].filter((flag) => value(flag) !== null);
    if (meaningless.length) problems.push(`${meaningless.join(', ')} mean nothing without --execute: a dry run writes nothing.`);
  }
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/set-district-messaging-switches.mjs for the forms of this command.');
  process.exit(2);
}

const decision = decideBackend({ project, services: ['firestore'] });
if (decision.problems.length) {
  decision.problems.forEach((problem) => console.error(problem));
  process.exit(2);
}
const deployment = await deploymentProblems({ execute, backend: decision.backend, project, checkout: execute && decision.backend === 'live' ? readCheckout(fileURLToPath(new URL('..', import.meta.url))) : null });
if (deployment.length) {
  console.error(new MessagingSwitchesRefused(deployment).message);
  process.exit(1);
}
console.log(decision.notice);
const { db } = openDatabase(project);
const { FieldValue } = firestoreValues();
const operatorEmail = value('--operator-email').trim().toLowerCase();
const switches = districtTenancy();
try {
  if (turningBack) {
    const receipt = JSON.parse(fs.readFileSync(value('--receipt'), 'utf8'));
    const result = await turnBack({
      db, project, receipt, operatorEmail, serverTime: FieldValue.serverTimestamp(), execute, switches, currentDistrict: resolveDistrictProfile().id,
      reachingFamiliesConfirmed: args.flags.has('--i-understand-this-reaches-real-families'),
    });
    console.log(JSON.stringify(result.plan, null, 2));
    console.log(result.written ? '\nTURNED BACK.' : '\nDry run: nothing was written. Add --execute --operator "<your full name>" --i-understand-this-writes to turn back.');
  } else {
    // The two libraries, the callables' own, loaded only now that the backend is decided.
    const load = createRequire(import.meta.url);
    // runInDistrict: the current district's writes go through the libraries inside a run of the district named, as
    // one district's pass of a scheduled job does (R5-PRE4; scripts/lib/districtMessagingSwitches.mjs applyPlan).
    const { withEachDistrict } = load('../functions/lib/districtRequest.js');
    const libraries = {
      familyOutbox: load('../functions/lib/familyMessageOutbox.js'),
      noticeOutbox: load('../functions/lib/teamsNoticeOutbox.js'),
      runInDistrict: (district, work) => withEachDistrict('set-district-messaging-switches', async () => [district], () => work())(),
    };
    const result = await runMessagingSwitches({
      db, project, request, switches, currentDistrict: resolveDistrictProfile().id, libraries, operatorEmail,
      execute, planGiven: value('--plan'), outDir: value('--out'), serverTime: FieldValue.serverTimestamp(),
      operator: `${value('--operator')} (${machineUser() || 'unknown machine user'})`, tool: toolVersion('scripts/set-district-messaging-switches.mjs'),
    });
    console.log(JSON.stringify(result.report, null, 2));
    if (result.written) console.log(`\nWRITTEN. Receipt in ${value('--out')}.`);
    else console.log(`\nPLAN FINGERPRINT for project ${project}: ${result.plan.fingerprint}\nDry run: nothing was written, not even the audit line.`);
  }
} catch (error) {
  console.error(error instanceof MessagingSwitchesRefused ? error.message : `STOPPED: ${error.message}`);
  process.exit(1);
}
