#!/usr/bin/env node
/*
 * LIST THE TEACHER SIGN-INS WHOSE ADDRESS WAS NEVER VERIFIED. READ ONLY.
 * (scripts/lib/unverifiedTeacherSignIns.mjs;
 * docs/plans/2026-12-17-live-build-against-main-rules.md, step B.)
 *
 * The rules read a teacher's address only when it is verified (pull request
 * #779). Run this before the release that first deploys those rules: a
 * teacher it finds would see empty rosters afterwards.
 *
 *   node scripts/report-unverified-teacher-sign-ins.mjs --project <project-id> --confirm-project <project-id>
 *       # Reads the sign-in accounts, and the staff record of each account
 *       # whose address is not verified. Prints COUNTS ONLY:
 *       #   - teacher sign-ins whose address is not verified;
 *       #   - sign-ins already carrying the claim "districtAdmin" or
 *       #     "platformAdmin" (expected 0 until those roles are issued).
 *
 *   ... the same with --out <new-directory>
 *       # Also writes one private file (0600) in a NEW directory outside the
 *       # repository: for each found account its address, its sign-in
 *       # providers and where its teacher role comes from. Nothing else: no
 *       # password hash, no token, no account id, and no account that was not
 *       # found. Delete the file when the accounts are settled.
 *
 *   [--page-size <n>]   accounts read at a time (default 500, at most 1000)
 *
 * It writes nothing to the sign-in accounts and nothing to the database, in
 * any form of the command: there is no --execute. What to do with an account
 * it finds is on the page named above.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';

import { keepOutputPrivate, openAccountsAndDatabase, outputPlaceProblem, readArguments } from './lib/districtDataCli.mjs';
import { DEFAULT_PAGE_SIZE, REPORT_FILE, countLines, gatherUnverifiedTeacherSignIns, listText } from './lib/unverifiedTeacherSignIns.mjs';

const HELP = 'See the top of scripts/report-unverified-teacher-sign-ins.mjs for the two forms of this command. It only reads.';
if (process.argv.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const args = readArguments(process.argv.slice(2), { values: ['--project', '--confirm-project', '--out', '--page-size'] });
const project = args.values['--project'] ?? '';
const outDir = args.values['--out'];
const problems = [...args.problems];
// What --out writes names staff: private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(outDir)) problems.push(outputPlaceProblem(outDir));
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time. This reads every sign-in account of it.');
if (outDir && fs.existsSync(outDir)) problems.push(`--out ${outDir} already exists. Give a new directory: nothing is written over.`);
let pageSize = DEFAULT_PAGE_SIZE;
if (args.values['--page-size'] !== undefined) {
  if (!/^\d+$/.test(args.values['--page-size']) || Number(args.values['--page-size']) < 1 || Number(args.values['--page-size']) > 1000) problems.push('--page-size must be a whole number from 1 to 1000.');
  else pageSize = Number(args.values['--page-size']);
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error(`\nNothing was read or written. ${HELP}`);
  process.exit(2);
}

try {
  const { auth, db } = openAccountsAndDatabase(project);
  const report = await gatherUnverifiedTeacherSignIns({ auth, db, pageSize });
  console.log(`READ ONLY. Sign-in accounts of project "${project}". Nothing was written to the accounts or the database.\n`);
  countLines(report).forEach((line) => console.log(line));
  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(outDir, REPORT_FILE), listText(report, { project, checkedAt: new Date().toISOString() }), { flag: 'wx', mode: 0o600 });
    console.log(`\nThe list, private to you: ${path.join(outDir, REPORT_FILE)}. It names staff: delete it when the accounts are settled.`);
  } else if (report.unverifiedTeachers.length) {
    console.log('\nTo see which accounts: the same command with --out <new-directory>.');
  }
  process.exit(0);
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  console.error('Nothing was written to the accounts or the database. The counts above, if any, are not complete.');
  process.exit(1);
}
