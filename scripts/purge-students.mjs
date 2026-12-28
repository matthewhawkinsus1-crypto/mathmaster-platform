#!/usr/bin/env node
/*
 * DELETE the records of a set of students, by the owner's deletion rule. There is no undo.
 *
 * The rule is the rostering lane's batch deletion (functions/lib/studentDeletionBatch.js,
 * permanentlyDeleteStudents): what a student's records are, and what is deleted, scrubbed or
 * kept, is decided there. This tool only plans which students, checks, journals and records.
 * The top of scripts/lib/studentPurge.mjs says how.
 *
 *   node scripts/purge-students.mjs --project <project-id> --confirm-project <project-id> \
 *        --district <id> [--class <class-id> | --students-file <file>] [--assume-current-district] \
 *        [--delete-kept-records] --out <new-directory>
 *       # THE PLAN. Deletes nothing. Writes the students, by name, to
 *       # <out>/student-purge-plan.json (private: it names each one) with its sha256,
 *       # then runs the rule's own dry run over them and prints its counts.
 *
 *   ... the same command ... --execute --plan <sha256> --i-understand-this-deletes \
 *        --operator "<your full name>" --operator-email <your email> \
 *        --managed-export "<the export's operation name or gs:// path>" \
 *        [--kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"]
 *       # DELETES exactly the reviewed plan's students, only if the roster is still the plan.
 *
 *   ... the same command as the run that was cut off ... --resume
 *       # finishes what that run left, from its journal; a finished student is never sent again.
 *
 *   ... the same command as the plan ... --verify --plan <sha256> [--dry-run-sha256 <sha256>]
 *       # READS ONLY. Whether the purge is complete, from the database: every planned student
 *       # finished or off the roster; the plan's scope empty and the rule's dry run touching
 *       # nothing; no document naming a planned student by id, address, district number or game player
 *       # key (the deletion's own search); no collection the
 *       # plan deletes nothing from smaller than at the plan. No sign-in account the rule does not reach left
 *       # (scripts/lib/studentPurgeLeftovers.mjs). PASS or FAIL per line; exit 1 on a FAIL.
 *       # [--acknowledge-leftover-accounts <n>]  passes over exactly n accounts left, and says so. Deletes none.
 *       # [--reviewed-name-matches <n>]  a document with only a planned student's NAME may be somebody else's: it is
 *       # listed in student-purge-names-to-review.json in --out, and the line says REVIEW, exit 1, until each has
 *       # been looked at and their exact number is typed here. The receipt records that.
 *
 * The audit entries are always kept, without the student. The other kept records (contact logs,
 * family messages, discipline incidents and account merges) are KEPT unless --delete-kept-records, which the plan
 * records and the run must repeat, with the batch confirmation typed exactly.
 *
 * The backend (emulator or live) is decided and printed before anything opens. Against a live
 * project, --execute first asks the deployed functions which commit they run: this checkout
 * must be exactly that commit, with nothing changed, untracked or hidden
 * (scripts/lib/deploymentVouches.mjs). A restored scratch copy has no functions of its own:
 * --checkout-vouched-by <project-id> names the project whose deployment is asked instead (the
 * live one). It is refused for the project named in --project, and against the emulators; it is
 * given at the plan, recorded in it under its sha256, repeated at the run, written in the receipt
 * and printed in capitals. It changes nothing about what is deleted, or where. The managed export is recorded as typed, with the day it
 * is kept until (2027-06-30, the owner's decision of 2026-12-12): this tool cannot check Google's
 * export.
 *
 * --during-closing (with --execute): work only while MathMaster is closed for data work, and stop
 * between steps when the closing is about to end (scripts/lib/duringClosing.mjs).
 */
import './lib/operatorLoadGuard.mjs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

import { beforeStepFor } from './lib/duringClosing.mjs';
import { decideBackend, keepOutputPrivate, machineUser, openAccountsAndDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { readCheckout } from './lib/deploymentVouches.mjs';
import { knownLiveProjects, liveRunVouch, vouchPlan } from './lib/purgeVouch.mjs';
import {
  MANAGED_EXPORT_KEPT_UNTIL, StudentPurgeRefused, achievementJobsLine, checkedAgainstLine, planSignInAccountsLine, runSignInAccountsLine, runStudentPurge, verifyStudentPurge,
} from './lib/studentPurge.mjs';
import { capitalPairsLine, combinedElsewhereLine, idsThatAreNumbersLine, numbersAlsoElsewhereLine, untiedRowsLine } from './lib/studentPurgeSearch.mjs';
import { LEFTOVER_ACCOUNTS_FILE, leftoverAccountsLine } from './lib/studentPurgeLeftovers.mjs';

/** Who the audit entries name as having deleted: this tool, with the operator's email. */
export const ACTOR_UID = 'operator-tool:purge-students';

const args = readArguments(process.argv.slice(2), {
  flags: ['--during-closing', '--execute', '--verify', '--resume', '--assume-current-district', '--delete-kept-records', '--i-understand-this-deletes'],
  values: ['--project', '--confirm-project', '--checkout-vouched-by', '--district', '--class', '--students-file', '--out', '--plan', '--operator', '--operator-email', '--managed-export', '--kept-records-confirmation', '--dry-run-sha256', '--acknowledge-leftover-accounts', '--reviewed-name-matches'],
});
const execute = args.flags.has('--execute');
const verify = args.flags.has('--verify');
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students; private, and never inside the repository.
keepOutputPrivate();
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
const vouchedBy = args.values['--checkout-vouched-by'] ?? null;
if (!args.values['--district']) problems.push('--district <id> is needed, typed out.');
if (!args.values['--out']) problems.push('--out <new-directory> is needed: the plan, the journal and the receipt are written there.');
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (args.values['--class'] && args.values['--students-file']) problems.push('--class and --students-file do not go together: give one scope, or neither for the whole district.');
if (execute && !args.flags.has('--i-understand-this-deletes')) problems.push('--execute needs --i-understand-this-deletes, typed out.');
if (execute && !args.values['--operator-email']) problems.push('--execute needs --operator-email <your email>: each student\'s audit entry names who deleted.');
if (args.values['--operator-email'] && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(args.values['--operator-email'])) problems.push('--operator-email is not an email address.');
if (args.values['--plan'] && !/^[0-9a-f]{64}$/.test(args.values['--plan'])) problems.push('--plan is the sha256 the planning run printed: 64 lowercase hex characters.');
if (execute && verify) problems.push('--execute deletes and --verify only reads: give one of them.');
if (verify && !args.values['--plan']) problems.push('--verify needs --plan <sha256>, the plan\'s, typed back.');
if (verify && args.flags.has('--delete-kept-records')) problems.push('--delete-kept-records means nothing with --verify: the plan says whether its kept records were deleted, and the check follows it.');
if (args.values['--dry-run-sha256'] && !/^[0-9a-f]{64}$/.test(args.values['--dry-run-sha256'])) problems.push('--dry-run-sha256 is the dry-run file\'s sha256 the planning run printed: 64 lowercase hex characters.');
const acknowledged = args.values['--acknowledge-leftover-accounts'];
if (acknowledged !== undefined && !verify) problems.push('--acknowledge-leftover-accounts means nothing without --verify.');
if (acknowledged !== undefined && !/^[1-9][0-9]*$/.test(acknowledged)) problems.push('--acknowledge-leftover-accounts is the number of accounts --verify said remain.');
const reviewedNames = args.values['--reviewed-name-matches'];
if (reviewedNames !== undefined && !verify) problems.push('--reviewed-name-matches means nothing without --verify.');
if (reviewedNames !== undefined && !/^[1-9][0-9]*$/.test(reviewedNames)) problems.push('--reviewed-name-matches is the number of documents --verify asked to review, once each has been looked at.');
const onlyWithExecute = ['--operator', '--operator-email', '--managed-export', '--kept-records-confirmation', ...(verify ? [] : ['--plan', '--dry-run-sha256'])].filter((flag) => Object.hasOwn(args.values, flag));
const flagsOnlyWithExecute = ['--resume', '--i-understand-this-deletes'].filter((flag) => args.flags.has(flag));
if (!execute && (onlyWithExecute.length || flagsOnlyWithExecute.length)) problems.push(`${[...onlyWithExecute, ...flagsOnlyWithExecute].join(', ')} mean nothing without --execute.`);
if (args.values['--kept-records-confirmation'] && !args.flags.has('--delete-kept-records')) problems.push('--kept-records-confirmation means nothing without --delete-kept-records.');
let studentIds = null;
if (args.values['--students-file']) {
  try {
    studentIds = fs.readFileSync(args.values['--students-file'], 'utf8').split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
    if (!studentIds.length) problems.push('--students-file names no student.');
    if (new Set(studentIds).size !== studentIds.length) problems.push('--students-file names a student twice.');
  } catch {
    problems.push('--students-file cannot be read.');
  }
}
if (args.flags.has('--during-closing') && !execute) problems.push('--during-closing means nothing without --execute.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read, written or deleted. See the top of scripts/purge-students.mjs for the forms of this command.');
  process.exit(2);
}

// The backend is decided before anything opens or is asked: a mixed one is refused here, with nothing opened.
const decision = decideBackend({ project, services: ['firestore', 'auth'] });
if (decision.problems.length) {
  decision.problems.forEach((problem) => console.error(problem));
  process.exit(2);
}
// Which deployment vouches for this checkout, and what the plan records: decided from the flags and the backend alone
// (scripts/lib/purgeVouch.mjs). Another project only for a target that is not it, and never on the emulators.
// The live projects: every one .firebaserc names, and the pinned list. None of them can be vouched for by another.
let firebasercText;
try {
  firebasercText = fs.readFileSync(fileURLToPath(new URL('../.firebaserc', import.meta.url)), 'utf8');
} catch {
  firebasercText = undefined;
}
const vouch = vouchPlan({ project, checkoutVouchedBy: vouchedBy, backend: decision.backend, liveProjects: knownLiveProjects(firebasercText) });
if (vouch.problems.length) {
  vouch.problems.forEach((problem) => console.error(problem));
  console.error('Refused: nothing was opened.');
  process.exit(2);
}

try {
  if (execute && decision.backend === 'live') {
    // The rule that runs is this checkout's: it must be exactly what the live functions were deployed from. With
    // --checkout-vouched-by, the target must first have no functions of its own (scripts/lib/purgeVouch.mjs).
    const vouched = await liveRunVouch({ vouch, project, checkout: readCheckout(fileURLToPath(new URL('..', import.meta.url))) });
    if (!vouched.vouches) throw new StudentPurgeRefused([vouched.problem]);
  }
  console.log(decision.notice);
  const { db, auth } = openAccountsAndDatabase(project);
  const beforeStep = beforeStepFor({ db, duringClosing: args.flags.has('--during-closing') });
  if (beforeStep) await beforeStep();
  // The rule's batch, and the request wrapper's helper for one district: the deployed code's own, from this
  // checkout, loaded only once the backend is decided (each loads the Admin SDK's Firestore values on load).
  const load = createRequire(import.meta.url);
  const { permanentlyDeleteStudents } = load('../functions/lib/studentDeletionBatch.js');
  const { rowsTiedToNobody } = load('../functions/lib/studentLiveChallengeErasure.js');
  const { withEachDistrict } = load('../functions/lib/districtRequest.js');
  const runInDistrict = (district, work) => withEachDistrict('purge-students', async () => [district], () => work())();
  if (verify) {
    // READS ONLY: whether the plan's purge is complete, from the database (the deletion's own search, its own dry run).
    const { findStudentTraces } = load('../functions/lib/studentTraces.js');
    const checked = await verifyStudentPurge({
      db, auth, permanentlyDeleteStudents, findStudentTraces, runInDistrict, project,
      actor: { uid: ACTOR_UID, email: 'not given (verify only reads)' },
      district: args.values['--district'], assumeCurrent: args.flags.has('--assume-current-district'),
      classId: args.values['--class'] ?? null, studentIds, outDir: args.values['--out'], plan: args.values['--plan'],
      dryRunSha256Typed: args.values['--dry-run-sha256'] ?? null,
      acknowledgedLeftovers: acknowledged === undefined ? null : Number(acknowledged),
      reviewedNameMatches: reviewedNames === undefined ? null : Number(reviewedNames), rowsTiedToNobody,
    });
    console.log('VERIFY (read only: nothing in the database was written or deleted).');
    console.log(checkedAgainstLine(checked.dryRunSha256, Boolean(args.values['--dry-run-sha256'])));
    checked.lines.forEach((entry) => {
      console.log(`${entry.status} ${entry.number}. ${entry.check}: ${entry.why}`);
      (entry.info ?? []).forEach((line) => console.log(`     information: ${line}`));
    });
    console.log(checked.pass ? `\nPASS: the plan\'s purge is complete${checked.acknowledged ? `, EXCEPT ${checked.acknowledged} sign-in account(s) left and acknowledged` : ''}.`
      : checked.lines.every((entry) => entry.status !== 'FAIL') ? '\nREVIEW: not passed yet. Look at the documents line 6 lists, then check again with their exact number.'
        : '\nFAIL: the plan\'s purge is not complete. See the lines above.');
    process.exit(checked.pass ? 0 : 1);
  }
  const result = await runStudentPurge({
    db, auth, permanentlyDeleteStudents, rowsTiedToNobody, runInDistrict, project,
    beforeStep, actor: { uid: ACTOR_UID, email: args.values['--operator-email'] ?? 'not given (planning only)' },
    district: args.values['--district'], assumeCurrent: args.flags.has('--assume-current-district'),
    classId: args.values['--class'] ?? null, studentIds, outDir: args.values['--out'], execute,
    plan: args.values['--plan'] ?? null,
    operator: args.values['--operator'] ? `${args.values['--operator']} (${machineUser() || 'unknown machine user'})` : '',
    managedExport: args.values['--managed-export'] ?? '', deleteKeptRecords: args.flags.has('--delete-kept-records'),
    keptRecordsTyped: args.values['--kept-records-confirmation'] ?? '', resume: args.flags.has('--resume'),
    dryRunSha256Typed: args.values['--dry-run-sha256'] ?? null,
    tool: toolVersion('scripts/purge-students.mjs'), checkoutVouchedBy: vouch.recordedInPlan,
  });
  const vouchedLine = vouchedBy ? `\nCHECKOUT VOUCHED FOR BY ANOTHER PROJECT: ${vouchedBy}. The target, ${project}, must have no functions of its own: the run checks that they do not answer. The plan and the receipt record this.\n` : '';
  if (result.outcome === 'planned') {
    if (vouchedLine) console.log(vouchedLine);
    console.log(`PLAN WRITTEN. Nothing was deleted.\n\n${result.counts.students} student(s) in ${result.counts.classes} class(es) of district "${args.values['--district']}".`);
    if (result.leftOut.otherDistrict || result.leftOut.noDistrict) console.log(`Left out: ${result.leftOut.otherDistrict} roster row(s) of another district, ${result.leftOut.noDistrict} with no district (--assume-current-district takes those as this one's).`);
    if (result.leftOut.classOfAnotherDistrict) console.log(`Left out: ${result.leftOut.classOfAnotherDistrict} roster row(s) with no district whose class is another district's (their district's students, not this one's; the plan records them).`);
    console.log(`The district's record: ${result.districtRecord === 'none' ? 'none yet' : result.districtRecord}.`);
    console.log(`Kept records: ${args.flags.has('--delete-kept-records') ? 'DELETED TOO (--delete-kept-records)' : 'kept'}.`);
    console.log('\nThe rule\'s dry run (nothing was written):');
    console.log(JSON.stringify(result.dryRun, null, 2));
    console.log('Those are each student\'s own counts added up: a record two of them share is in both. For all of them together, each document once (what the run is checked against):');
    console.log(JSON.stringify(result.byCollection, null, 2));
    console.log(achievementJobsLine(result.achievementJobs));
    console.log(combinedElsewhereLine(result.combinedAccounts));
    console.log(numbersAlsoElsewhereLine(result.sharedNumbers));
    console.log(result.formerNumbers);
    console.log(idsThatAreNumbersLine(result.idsAsNumbers));
    console.log(capitalPairsLine(result.pairsInCapitals));
    console.log(untiedRowsLine(result.untiedRows));
    console.log(planSignInAccountsLine(result.signInAccounts));
    console.log(leftoverAccountsLine(result.leftovers));
    console.log(`Their uids are in ${args.values['--out']}/${LEFTOVER_ACCOUNTS_FILE} (private).`);
    console.log(`\nThe list, naming each student, is in ${args.values['--out']}/student-purge-plan.json (private to you: keep it that way). Review it.`);
    console.log(`To delete exactly that list, run the same command with --execute and: --plan ${result.planSha256} --dry-run-sha256 ${result.dryRunSha256}`);
    console.log(`Keep both in the ticket: the plan's sha256 ${result.planSha256}, and its dry-run file's sha256 ${result.dryRunSha256}.`);
    process.exit(0);
  }
  if (vouchedLine) console.log(vouchedLine);
  console.log(`${{ done: 'DONE', 'done-with-mismatch': 'DONE, NOT AS PLANNED' }[result.outcome] ?? 'NOT COMPLETE'}: ${result.finishedStudents} of ${result.planned} student(s) finished; ${result.failedStudents} failed.`);
  if (Object.keys(result.failures).length) console.log(`Failures, by code: ${JSON.stringify(result.failures)}`);
  // What the batch says it actually deleted and rewrote, added up over the runs: honest, not made equal (KG21).
  console.log(`Actually deleted and rewritten, by collection (${result.resumed ? `${result.resumed + 1} runs` : 'one run'}): ${JSON.stringify(result.actual)}`);
  // The sign-in accounts deleted, added up over every student finished across the runs, beside the plan's (DEACT item 3).
  console.log(runSignInAccountsLine(result.signInAccounts, { finishedAll: result.finishedAll }));
  // The shared records deleted, and whether anyone outside the plan had a place in them: counts only.
  Object.entries(result.sharedRecords).forEach(([collection, { deleted, withSomebodyOutsideThePlan, notKnown }]) => console.log(`Shared records deleted, ${collection}: ${deleted}, of which ${withSomebodyOutsideThePlan} held a place of somebody outside the plan${notKnown ? ` (${notKnown} could not be read)` : ''}.`));
  result.notes.forEach((note) => console.log(`NOTE: ${note}.`));
  let notAsPlanned = false;
  if (result.actualEqualsPlanned) {
    // In one go, nothing failed: each collection's count must be the plan's dry run's.
    Object.entries(result.actualEqualsPlanned).forEach(([what, equal]) => console.log(`${equal ? 'PASS' : 'FAIL'} actual equals planned, ${what}: ${equal ? 'yes' : 'no'}`));
    notAsPlanned = Object.values(result.actualEqualsPlanned).some((equal) => !equal);
  }
  console.log(`Receipt: ${args.values['--out']}/student-purge-receipt.json`);
  console.log(`The dry-run file this run recorded: sha256 ${result.dryRunSha256}${args.values['--dry-run-sha256'] ? ' (the one typed)' : ' (no --dry-run-sha256 was typed: compare it with the ticket)'}.`);
  if (result.finishedAll) {
    // Where each student's record is, as the runbook says it (the break rehearsal's KG2).
    console.log(`The journal is removed. Each student's record of this purge is its audit log entry "student_permanently_deleted" (target "deleted-student:<receipt>"): ${result.deletedByTheRule} entries.`);
  }
  console.log(`Keep the managed export (${args.values['--managed-export']}) until ${MANAGED_EXPORT_KEPT_UNTIL}: the owner's decision of 2026-12-12.`);
  if (!result.finishedAll) {
    console.error('Run the same command again WITH --resume to finish it: it sends only the students not finished.');
    process.exit(1);
  }
  console.log(`Then check it, reading only: the same command as the plan, with --verify --plan ${args.values['--plan']} (and without --delete-kept-records).`);
  if (result.awardsOfOthers) {
    console.error('FAIL: a rewards job that held an award of a student outside the plan was deleted. Stop here, and keep the receipt.');
    process.exit(1);
  }
  if (notAsPlanned) {
    console.error('FAIL: what the run deleted is not what the plan\'s dry run said, in the collections above. Run --verify, and keep the receipt.');
    process.exit(1);
  }
} catch (error) {
  if (error instanceof StudentPurgeRefused) {
    console.error('REFUSED. Nothing was deleted.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  console.error(`Stopped: ${String(error?.message ?? error).slice(0, 300)}`);
  console.error('If deleting had begun, run the same command again with --resume to finish it.');
  process.exit(1);
}
