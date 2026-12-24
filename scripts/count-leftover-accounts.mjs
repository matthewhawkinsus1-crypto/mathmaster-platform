#!/usr/bin/env node
/*
 * COUNT the sign-in accounts a student purge leaves behind. READS ONLY: it deletes, disables and changes nothing.
 *
 * For a purge planned by scripts/purge-students.mjs, by either the tool that counts these itself or an older one:
 * the plan file says which students, and this says which accounts of theirs the deletion rule does not reach
 * (scripts/lib/studentPurgeLeftovers.mjs says which those are, and which it can never count).
 *
 *   node scripts/count-leftover-accounts.mjs --project <project-id> --confirm-project <project-id> \
 *        --district <id> --plan-out <the purge's --out directory> --plan <the plan's sha256> [--out <new-directory>]
 *
 * --out writes the accounts' ids to a private file there (0600). Without it, counts only, and nothing is written.
 *
 * RUN IT BEFORE THE PURGE TOO, on the same plan: while the roster rows are there, an account can be tied to its
 * student by the row's Google address or a combined record. A purge made without the count removes the rows, and such
 * an account then shows only as "no owner on record".
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';

import { decideBackend, keepOutputPrivate, openAccountsAndDatabase, outputPlaceProblem, readArguments } from './lib/districtDataCli.mjs';
import { reviewedPlan } from './lib/studentPurge.mjs';
import { LEFTOVER_ACCOUNTS_FILE, findLeftoverAccounts } from './lib/studentPurgeLeftovers.mjs';

const args = readArguments(process.argv.slice(2), { flags: [], values: ['--project', '--confirm-project', '--district', '--plan-out', '--plan', '--out'] });
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const out = args.values['--out'];
const problems = [...args.problems];
keepOutputPrivate();
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
if (!district) problems.push('--district <id> is needed, typed out.');
if (!args.values['--plan-out']) problems.push('--plan-out <directory> is needed: the --out the purge was planned into.');
if (!/^[0-9a-f]{64}$/.test(args.values['--plan'] ?? '')) problems.push('--plan <sha256> is needed, the plan\'s, typed back.');
if (out && outputPlaceProblem(out)) problems.push(outputPlaceProblem(out));
if (out && fs.existsSync(out) && fs.readdirSync(out).length) problems.push('--out is not empty: give a new directory.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/count-leftover-accounts.mjs.');
  process.exit(2);
}

const decision = decideBackend({ project, services: ['firestore', 'auth'] });
if (decision.problems.length) {
  decision.problems.forEach((problem) => console.error(problem));
  process.exit(2);
}

try {
  const plan = reviewedPlan(args.values['--plan-out'], args.values['--plan']);
  if (plan.project !== project || plan.district !== district) throw new Error(`the plan is for project ${plan.project}, district ${plan.district}`);
  console.log(decision.notice);
  const { db, auth } = openAccountsAndDatabase(project);
  const plannedIds = plan.students.map((row) => row.studentId);
  const found = await findLeftoverAccounts({ db, auth, district, plannedIds });
  let rows = 0;
  for (const id of plannedIds) {
    // eslint-disable-next-line no-await-in-loop
    if ((await db.collection('grades').doc(id).get()).exists) rows += 1;
  }
  console.log('COUNT (read only: no account or record was changed).');
  console.log(`${plannedIds.length} planned student(s); ${rows} still have a roster record.`);
  const kinds = (kind) => found.tied.filter((entry) => entry.kind === kind).length;
  console.log(`Accounts the deletion does not reach: ${found.tied.length} tied to a planned student (${kinds('combinedRecord')} of a combined record, ${kinds('label')} labelled with their id, ${kinds('rosterAddress')} with their Google address${kinds('ownSignIn') ? `, ${kinds('ownSignIn')} their own ID-and-PIN account` : ''}); ${found.unowned.length} with no owner on record.`);
  if (rows) console.log('Some rows are still there, so their own accounts, which the purge deletes, are not in these counts.');
  if (rows < plannedIds.length) console.log('Where a row is gone, an account only its Google address tied to the student counts as "no owner".');
  if (plan.scope.classId !== null || plan.scope.studentIdsFromFile) console.log('This plan is not the whole district: "no owner" includes accounts that are nothing to do with it.');
  if (out) {
    fs.mkdirSync(out, { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(out, LEFTOVER_ACCOUNTS_FILE), `${JSON.stringify({ planSha256: args.values['--plan'], ...found }, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    console.log(`Their ids are in ${path.join(out, LEFTOVER_ACCOUNTS_FILE)} (private).`);
  }
} catch (error) {
  console.error(`Stopped: ${String(error?.message ?? error).split('\n')[0].slice(0, 300)}`);
  process.exit(1);
}
