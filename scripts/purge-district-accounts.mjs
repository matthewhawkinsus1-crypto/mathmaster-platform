#!/usr/bin/env node
/*
 * DELETE the sign-in accounts and stored files of ONE district. There is no undo.
 *
 * WHETHER THIS IS EVER RUN IS THE OWNER'S DECISION (decision 4 in
 * docs/commercial/data-export-and-deletion.md), AND IT IS STILL OPEN. It is
 * built so that "yes" costs nothing more and "no" costs nothing. It is
 * separate from the record purge (scripts/purge-district-data.mjs).
 *
 *   node scripts/purge-district-accounts.mjs --district <id> --export <export-directory> [--assume-single-district] [--project <project-id>]
 *       # DRY RUN: reads the export's files. Says how many people and
 *       # assignments the export proves are the district's. Writes nothing.
 *       # With --project it also reads the district's record (one document, read
 *       # only; no sign-in account or file) and checks it as the real run does.
 *       # Without --project the record is not read, and the dry run says so.
 *
 *   node scripts/purge-district-accounts.mjs --district <id> --export <export-directory> [--assume-single-district] \
 *        --execute --project <project-id> --bucket <storage-bucket> \
 *        --i-understand-this-deletes --delete-sign-in-accounts-and-files \
 *        --operator "<your full name>" --out <new-directory-for-the-certificate>
 *       # WRITES THE LIST AND STOPS: exactly which accounts and files would be
 *       # deleted, to <out>/account-purge-plan.json (private: it names each
 *       # one), and its sha256. Nothing is deleted. Review the list, then:
 *   ... the same command ... --plan <sha256>
 *       # deletes, only if what would be deleted now is that list, unchanged.
 *       # Accounts with no district label (all of them, until accounts are
 *       # given one) also need --acknowledge-unlabelled-accounts <n>, the
 *       # number the planning run printed.
 *
 * --bucket must be the project's own (<project>.appspot.com or
 * <project>.firebasestorage.app), unless every service is the emulator. The
 * backend (emulator or live) is decided and printed before anything opens,
 * and an export read from the other backend is refused.
 *
 * IT REFUSES unless: the district's record says status "ended"; its retention
 * period has passed; the export is complete, reads back clean and is of this
 * district and project; and every flag above is typed. It deletes only the
 * accounts and files the export PROVES are the district's (the top of
 * scripts/lib/districtAccountPurge.mjs says exactly how), and lists what
 * looked like the district's but could not be proven.
 *
 * It writes a certificate to --out. If a run is cut off, run the same command
 * again with --resume: it finishes what it planned and nothing new.
 *
 * --during-closing (with --execute): work only while MathMaster is closed for data work, and stop
 * between steps when the closing is about to end (scripts/lib/duringClosing.mjs).
 */
import './lib/operatorLoadGuard.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { beforeStepFor } from './lib/duringClosing.mjs';
import { decideBackend, keepOutputPrivate, machineUser, openAdminServices, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { ACCOUNT_CERTIFICATE_TEXT_FILE, DistrictAccountPurgeRefused, purgeDistrictAccounts } from './lib/districtAccountPurge.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--during-closing', '--execute', '--assume-single-district', '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--resume'],
  values: ['--district', '--project', '--bucket', '--export', '--out', '--operator', '--plan', '--acknowledge-unlabelled-accounts'],
});
const execute = args.flags.has('--execute');
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!args.values['--district']) problems.push('--district <id> is needed, typed out: this step is for ONE district.');
if (!args.values['--export']) problems.push('--export <export-directory> is needed: it is what proves which accounts and files are the district\'s.');
if (execute && !args.values['--project']) problems.push('--execute needs --project <project-id>, typed out.');
if (execute && !args.values['--bucket']) problems.push('--execute needs --bucket <storage-bucket>, typed out.');
if (execute && !args.flags.has('--i-understand-this-deletes')) problems.push('--execute needs --i-understand-this-deletes, typed out.');
if (execute && !args.flags.has('--delete-sign-in-accounts-and-files')) problems.push('--execute needs --delete-sign-in-accounts-and-files, typed out: this step is separate from the record purge.');
if (!execute && ['--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--resume'].some((flag) => args.flags.has(flag))) {
  problems.push('--i-understand-this-deletes, --delete-sign-in-accounts-and-files and --resume mean nothing without --execute.');
}
if (!execute && args.values['--plan']) problems.push('--plan means nothing without --execute.');
const acknowledged = args.values['--acknowledge-unlabelled-accounts'];
if (acknowledged !== undefined && !/^[1-9]\d*$/.test(acknowledged)) problems.push('--acknowledge-unlabelled-accounts is the number the planning run printed.');
if (acknowledged !== undefined && !args.values['--plan']) problems.push('--acknowledge-unlabelled-accounts goes with --plan, after the list has been reviewed.');
if (args.values['--plan'] && !/^[0-9a-f]{64}$/.test(args.values['--plan'])) problems.push('--plan is the sha256 the planning run printed: 64 lowercase hex characters.');
if (args.values['--plan'] && args.flags.has('--resume')) problems.push('--plan and --resume do not go together: a run that was cut off finishes its own journal.');
// Finding 5: the bucket is the project's own, unless every service is the emulator.
if (execute && args.values['--project'] && args.values['--bucket']) {
  const project = args.values['--project'];
  const decision = decideBackend({ project, services: ['firestore', 'auth', 'storage'] });
  const emulated = decision.backend === 'emulator' && !decision.problems.length;
  if (!emulated && ![`${project}.appspot.com`, `${project}.firebasestorage.app`].includes(args.values['--bucket'])) {
    problems.push(`--bucket ${args.values['--bucket']} is not project ${project}'s own bucket (${project}.appspot.com or ${project}.firebasestorage.app). Another project's bucket is never touched from here.`);
  }
}
if (args.flags.has('--during-closing') && !execute) problems.push('--during-closing means nothing without --execute.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read, written or deleted. See the top of scripts/purge-district-accounts.mjs for the two forms of this command.');
  process.exit(2);
}

try {
  const project = args.values['--project'] ?? '';
  const bucketName = args.values['--bucket'] ?? '';
  // A dry run with --project opens the database only, to read the district's record; no account or file service.
  const opened = execute ? openAdminServices(project, bucketName) : project ? { ...openDatabase(project), auth: null, bucket: null } : { db: null, auth: null, bucket: null };
  const beforeStep = beforeStepFor({ db: opened.db, duringClosing: args.flags.has('--during-closing') });
  if (beforeStep) await beforeStep();
  const result = await purgeDistrictAccounts({
    ...opened, beforeStep, bucketName, district: args.values['--district'], project, exportDir: args.values['--export'], outDir: args.values['--out'] ?? '', execute,
    confirmDeletes: args.flags.has('--i-understand-this-deletes'), confirmAccountsAndFiles: args.flags.has('--delete-sign-in-accounts-and-files'),
    resume: args.flags.has('--resume'), assumeSingleDistrict: args.flags.has('--assume-single-district'),
    operator: args.values['--operator'] ? `${args.values['--operator']} (${machineUser() || 'unknown machine user'})` : '',
    currentDistrictId: resolveDistrictProfile().id,
    tool: toolVersion('scripts/purge-district-accounts.mjs'),
    plan: args.values['--plan'] ?? null,
    acknowledgedUnlabelled: acknowledged === undefined ? null : Number(acknowledged),
    backend: execute ? (opened.emulator ? 'emulator' : 'live') : null,
    readRecord: !execute && Boolean(project),
  });
  if (result.outcome === 'planned') {
    const { counts } = result;
    console.log(`PLAN WRITTEN. Nothing was deleted.\n\nWould delete ${counts.studentAccounts} student and ${counts.teacherAccounts} teacher sign-in accounts and ${counts.files} stored files of district "${args.values['--district']}".`);
    console.log(`The list, naming each one, is in ${result.planFile} (private to you: keep it that way). Review it.`);
    if (counts.unlabelledAccounts) console.log(`${counts.unlabelledAccounts} of those accounts carry no district label: only the export says they are this district's.`);
    console.log(`To delete exactly that list, run the same command again with: --plan ${result.planSha256}${counts.unlabelledAccounts ? ` --acknowledge-unlabelled-accounts ${counts.unlabelledAccounts}` : ''}`);
    process.exit(0);
  }
  if (!result.executed) {
    console.log(result.recordChecked
      ? `DRY RUN. Sign-in accounts and stored files of district "${args.values['--district']}". The district's record was read; nothing was written.\n`
      : `DRY RUN. Sign-in accounts and stored files of district "${args.values['--district']}". No project was touched.\n`);
    if (!result.recordChecked) {
      console.log('THE DISTRICT\'S RECORD WAS NOT READ (no --project): this dry run cannot say whether the district is ended and its retention period has passed, and the real run refuses if not. Add --project <project-id> to check it (read only).\n');
    }
    if (result.candidates) {
      console.log('The export proves these are the district\'s, so their accounts and files could be matched:');
      console.log(`  ${String(result.candidates.students).padStart(8)}  students (roster records)`);
      console.log(`  ${String(result.candidates.teachers).padStart(8)}  teachers (teacher directory records)`);
      console.log(`  ${String(result.candidates.assignments).padStart(8)}  assignments (whose stored files could be matched)`);
    }
    if (result.wouldRefuse.length) {
      console.log('\nAS THINGS STAND IT WOULD REFUSE:');
      result.wouldRefuse.forEach((reason) => console.log(`  - ${reason}`));
    }
    console.log('\nChecked only when it is run for real:');
    result.checkedOnlyWhenExecuting.forEach((line) => console.log(`  - ${line}`));
    console.log(result.recordChecked ? '\nDry run: only the district\'s record was read from the project; nothing was written or deleted.' : '\nDry run: nothing was read from a project, written or deleted.');
    process.exit(result.wouldRefuse.length ? 1 : 0);
  }
  const { certificate } = result;
  console.log(`Deleted ${certificate.deleted.studentAccounts} student and ${certificate.deleted.teacherAccounts} teacher sign-in accounts and ${certificate.deleted.files} stored files of district "${certificate.district}".`);
  if (certificate.notDeleted.unproven.length) console.log(`${certificate.notDeleted.unproven.length} looked like the district's and were NOT deleted, because they could not be proven: see the certificate.`);
  console.log(`Certificate: ${args.values['--out']}/${ACCOUNT_CERTIFICATE_TEXT_FILE} (and .json)`);
  if (!certificate.complete) {
    console.error('\nNOT COMPLETE: these are still there:');
    // Finding 11: a count here; which accounts and files, only in the certificate (0600).
    console.error(`  ${certificate.remaining.length} account(s) or file(s): listed in ${args.values['--out']}/${ACCOUNT_CERTIFICATE_TEXT_FILE}.`);
    process.exit(1);
  }
} catch (error) {
  if (error instanceof DistrictAccountPurgeRefused) {
    console.error('REFUSED. Nothing was deleted.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  console.error(`Stopped: ${error.message}`);
  console.error('If deleting had begun, run the same command again with --resume to finish it.');
  process.exit(1);
}
