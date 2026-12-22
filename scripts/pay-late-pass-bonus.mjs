#!/usr/bin/env node
/*
 * PAY THE UNUSED-LATE-PASS BONUS (docs/plans/2026-12-04-late-pass.md, phase 6;
 * decided, question 4): each Late Pass from the owner's grant still unused
 * when it expires becomes 25 Class Points, once.
 *
 * NOT ANNOUNCED TO STUDENTS (owner, 2026-12-05). The owner may not pay it this
 * marking period; it pays nothing unless run by hand.
 *
 * *** NOT RUN. *** Written for the owner to run AFTER the passes end: Fri Dec
 * 18, 2026, 11:59 pm America/Chicago. Before then it pays nothing (a pass that
 * can still be used is "not ended yet"). Its rules and transactions are
 * unit-tested (functions/shared/latePassBonus.mjs,
 * tests/platform/latePassBonus.test.mjs); the script itself has never run
 * against the emulator or a real project.
 *
 *   node scripts/pay-late-pass-bonus.mjs --project mathmaster-aleks              # DRY RUN (the default): reads, prints counts, writes nothing
 *   node scripts/pay-late-pass-bonus.mjs --project mathmaster-aleks --execute    # pays (asks for the project id again)
 *
 * --district <id> names the district the run is for: only its students are paid, and each credit carries it. Left
 * out, the run is the current district's, as before; once claimRequired is on (release R5) it is needed, and a
 * run without it is refused before anything is read (scripts/lib/latePassBonus.mjs parseBonusArgs).
 *
 * WHAT IT READS. Every Late Pass grant (one equality query on rewardGrants),
 * the grades/{id} record of each student with a pass to pay, and their
 * classes. A run on 500 students reads about 2,000 passes and 500 records.
 *
 * WHAT IT WRITES, with --execute: for each pass to pay, one Class Points
 * credit (classPointTransactions/lpb_…, "Unused Late Pass", +25) and the
 * student's balance (classPointAccounts), in one transaction that reads the
 * credit's id, the pass and the roster again. Nothing else: no pass, no grade.
 *
 * NEVER TWICE: the credit's id is fixed by (campaign, student, pass), so a
 * second run pays nothing more. Run it again safely after a failure.
 *
 * NO UNDO BUTTON. Like every credit the server pays by rule, a teacher cannot
 * reverse it (classPoints.mjs isReversibleAward). Check the dry run's counts
 * before --execute.
 *
 * PRIVACY. Standard output is counts per class and how many students get
 * 1, 2, 3 or 4 passes' worth. The JSON report (release-reports/, gitignored)
 * adds each student's account id with their count: no name, no email.
 */

import './lib/operatorLoadGuard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { BONUS_USAGE, parseBonusArgs, startBonusRun, studentsByPassCount } from './lib/latePassBonus.mjs';
import { runLatePassBonus } from '../functions/shared/latePassBonus.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const functionsRequire = createRequire(new URL('../functions/package.json', import.meta.url));

const askLine = (question) => new Promise((resolve) => {
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  let settled = false;
  const finish = (answer) => { if (!settled) { settled = true; prompt.close(); resolve(answer); } };
  prompt.on('close', () => finish(''));
  prompt.question(question).then(finish, () => finish(''));
});

const main = async () => {
  let options;
  try {
    options = parseBonusArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`pay-late-pass-bonus: ${error.message}`);
    process.exitCode = 2;
    return;
  }
  if (options.help) { console.log(BONUS_USAGE); return; }
  const admin = functionsRequire('firebase-admin');
  const emulator = process.env.FIRESTORE_EMULATOR_HOST || null;
  const app = admin.initializeApp({ projectId: options.project }, 'pay-late-pass-bonus');
  console.log(`Unused Late Pass bonus: ${options.execute ? 'EXECUTE' : 'DRY RUN (nothing is written)'}`);
  console.log(`  project: ${options.project}${emulator ? `  (Firestore emulator ${emulator})` : ''}`);
  if (options.district) console.log(`  district: ${options.district} (its students only)`);
  console.log(`  campaign ${options.campaign}: 25 Class Points for each unused pass that has ended`);
  const confirm = options.execute && !options.yes
    ? async (totals) => {
      console.log(`\n  ${totals.passesToPay} credits of 25 (${totals.points} Class Points) will be paid to ${totals.students} students in ${totals.classes} classes.`);
      const answer = await askLine(`Type the project id to write to ${options.project}: `);
      return answer.trim() === options.project;
    }
    : null;
  const startedAt = new Date();
  let report;
  try {
    const run = () => runLatePassBonus(app.firestore(), { campaign: options.campaign, district: options.district, execute: options.execute, confirm, nowMs: startedAt.getTime() });
    // A run for a district is started inside that district's pass; a run that names none, as before.
    report = await startBonusRun({ district: options.district, loadWithEachDistrict: () => functionsRequire('./lib/districtRequest.js').withEachDistrict }, run);
  } finally {
    await app.delete().catch(() => {});
  }
  const reportPath = options.reportPath
    ? path.resolve(options.reportPath)
    : path.join(repoRoot, 'release-reports', `late-pass-bonus-${report.mode}-${startedAt.toISOString().replace(/[:.]/g, '-')}.json`);
  mkdirSync(path.dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, `${JSON.stringify({ ...report, project: options.project, emulator, startedAt: startedAt.toISOString() }, null, 2)}\n`);

  console.log('');
  Object.entries(report.totals).forEach(([key, value]) => console.log(`  ${key.padEnd(14)} ${value}`));
  const classes = Object.entries(report.byClass);
  if (classes.length) {
    console.log('  by class (students, passes, points):');
    classes.forEach(([classId, counts]) => console.log(`    ${classId.padEnd(28)} ${String(counts.students).padStart(4)} ${String(counts.passes).padStart(5)} ${String(counts.points).padStart(6)}`));
  }
  const spread = studentsByPassCount(report.byStudent);
  if (Object.keys(spread).length) {
    console.log(`  students by unused passes: ${Object.entries(spread).map(([passes, n]) => `${passes} unused: ${n}`).join(', ')}`);
  }
  if (Object.keys(report.skipped).length) {
    console.log('  not paid, by reason:');
    Object.entries(report.skipped).forEach(([reason, n]) => console.log(`    ${reason.padEnd(44)} ${n}`));
  }
  if (Object.keys(report.outcomes).length) {
    console.log('  written:');
    Object.entries(report.outcomes).forEach(([outcome, n]) => console.log(`    ${outcome.padEnd(44)} ${n}`));
  }
  if (report.aborted) console.log('Not confirmed; nothing was written.');
  if (!report.totals.passesToPay && report.skipped['not-ended-yet']) console.log('The passes have not ended yet: nothing to pay. Run this after they end.');
  console.log(`Report: ${reportPath}`);
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
