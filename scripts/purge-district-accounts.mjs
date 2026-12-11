#!/usr/bin/env node
/*
 * DELETE the sign-in accounts and stored files of ONE district. There is no undo.
 *
 * WHETHER THIS IS EVER RUN IS THE OWNER'S DECISION (decision 4 in
 * docs/commercial/data-export-and-deletion.md), AND IT IS STILL OPEN. It is
 * built so that "yes" costs nothing more and "no" costs nothing. It is
 * separate from the record purge (scripts/purge-district-data.mjs).
 *
 *   node scripts/purge-district-accounts.mjs --district <id> --export <export-directory> [--assume-single-district]
 *       # DRY RUN: reads the export's files only. Says how many people and
 *       # assignments the export proves are the district's. Touches no project.
 *
 *   node scripts/purge-district-accounts.mjs --district <id> --export <export-directory> [--assume-single-district] \
 *        --execute --project <project-id> --bucket <storage-bucket> \
 *        --i-understand-this-deletes --delete-sign-in-accounts-and-files \
 *        --operator "<your full name>" --out <new-directory-for-the-certificate>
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
 */
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { machineUser, openAdminServices, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { ACCOUNT_CERTIFICATE_TEXT_FILE, DistrictAccountPurgeRefused, purgeDistrictAccounts } from './lib/districtAccountPurge.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--assume-single-district', '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--resume'],
  values: ['--district', '--project', '--bucket', '--export', '--out', '--operator'],
});
const execute = args.flags.has('--execute');
const problems = [...args.problems];
if (!args.values['--district']) problems.push('--district <id> is needed, typed out: this step is for ONE district.');
if (!args.values['--export']) problems.push('--export <export-directory> is needed: it is what proves which accounts and files are the district\'s.');
if (execute && !args.values['--project']) problems.push('--execute needs --project <project-id>, typed out.');
if (execute && !args.values['--bucket']) problems.push('--execute needs --bucket <storage-bucket>, typed out.');
if (execute && !args.flags.has('--i-understand-this-deletes')) problems.push('--execute needs --i-understand-this-deletes, typed out.');
if (execute && !args.flags.has('--delete-sign-in-accounts-and-files')) problems.push('--execute needs --delete-sign-in-accounts-and-files, typed out: this step is separate from the record purge.');
if (!execute && ['--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--resume'].some((flag) => args.flags.has(flag))) {
  problems.push('--i-understand-this-deletes, --delete-sign-in-accounts-and-files and --resume mean nothing without --execute.');
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read, written or deleted. See the top of scripts/purge-district-accounts.mjs for the two forms of this command.');
  process.exit(2);
}

try {
  const project = args.values['--project'] ?? '';
  const bucketName = args.values['--bucket'] ?? '';
  const opened = execute ? openAdminServices(project, bucketName) : { db: null, auth: null, bucket: null };
  if (opened.emulator) console.log('Using the Auth, Firestore and Storage EMULATORS, not a real project.');
  const result = await purgeDistrictAccounts({
    ...opened, bucketName, district: args.values['--district'], project, exportDir: args.values['--export'], outDir: args.values['--out'] ?? '', execute,
    confirmDeletes: args.flags.has('--i-understand-this-deletes'), confirmAccountsAndFiles: args.flags.has('--delete-sign-in-accounts-and-files'),
    resume: args.flags.has('--resume'), assumeSingleDistrict: args.flags.has('--assume-single-district'),
    operator: args.values['--operator'] ? `${args.values['--operator']} (${machineUser() || 'unknown machine user'})` : '',
    currentDistrictId: resolveDistrictProfile().id,
    tool: toolVersion('scripts/purge-district-accounts.mjs'),
  });
  if (!result.executed) {
    console.log(`DRY RUN. Sign-in accounts and stored files of district "${args.values['--district']}". No project was touched.\n`);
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
    console.log('\nDry run: nothing was read from a project, written or deleted.');
    process.exit(result.wouldRefuse.length ? 1 : 0);
  }
  const { certificate } = result;
  console.log(`Deleted ${certificate.deleted.studentAccounts} student and ${certificate.deleted.teacherAccounts} teacher sign-in accounts and ${certificate.deleted.files} stored files of district "${certificate.district}".`);
  if (certificate.notDeleted.unproven.length) console.log(`${certificate.notDeleted.unproven.length} looked like the district's and were NOT deleted, because they could not be proven: see the certificate.`);
  console.log(`Certificate: ${args.values['--out']}/${ACCOUNT_CERTIFICATE_TEXT_FILE} (and .json)`);
  if (!certificate.complete) {
    console.error('\nNOT COMPLETE: these are still there:');
    certificate.remaining.forEach((entry) => console.error(`  ${entry}`));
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
