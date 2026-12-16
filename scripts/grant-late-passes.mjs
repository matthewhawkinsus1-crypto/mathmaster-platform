#!/usr/bin/env node
/*
 * GIVE EVERY STUDENT THEIR LATE PASSES (docs/plans/2026-12-04-late-pass.md, Q2).
 *
 * *** NOT RUN. *** Written for the owner to run, and only once students can
 * use a Late Pass (plan phase 2 deployed): a pass nobody can use is a
 * promise the screen cannot keep. Its planning is unit-tested
 * (scripts/lib/latePassGrant.mjs, tests/tools/latePassGrant.test.mjs); the
 * script itself has never run against the emulator or a real project.
 *
 *   node scripts/grant-late-passes.mjs --project mathmaster-aleks --expires-on 2026-12-18            # DRY RUN (the default): reads, prints counts, writes nothing
 *   node scripts/grant-late-passes.mjs --project mathmaster-aleks --expires-on 2026-12-18 --execute  # writes (asks for the project id again)
 *
 * 2026-12-18 is the last day of marking period 3 (owner, 2026-12-04): the
 * passes end at 11:59 pm that day, school time. A day already past is
 * refused. Passes already granted with another end date are reported; add
 * --fix-expiry to correct the unused ones of this campaign.
 *
 * WHAT IT READS. Every grades/{studentId} document (three fields), the classes
 * they name (two fields), the passes their fixed ids would have (`getAll`),
 * and each class's TEAMS sync record's marking periods, to print the marking
 * period 3 end dates TEAMS shows beside the date given.
 *
 * WHAT IT WRITES, with --execute: new rewardGrants documents (4 per student by
 * default) and, for a student who moved class since an earlier run, the class
 * and teachers of their unused passes; with --fix-expiry as well, the end date
 * of unused passes of this campaign that carry another. Nothing else: no grade, no extension,
 * no Class Points. Each write is read and planned again inside its own
 * transaction, so a pass used or moved meanwhile is never overwritten, and
 * one failure is reported without stopping the run.
 *
 * Idempotent: the same campaign never grants a student twice.
 *
 * Undo: every pass names the campaign (`source.type: 'program'`, `source.id`).
 * A teacher takes back an unused one in the student's Rewards (a reason is
 * required). A used one is undone from the use, like a Practice Pass.
 *
 * PRIVACY. Standard output is counts only. The JSON report (release-reports/,
 * gitignored) lists class ids and counts per class, never a student id, a
 * name or an email address.
 */

import './lib/operatorLoadGuard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import {
  USAGE,
  emptyCounts,
  markingPeriodThreeEnds,
  parseArgs,
  planLatePassGrant,
  skipReason,
  stillPlanned,
} from './lib/latePassGrant.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const functionsRequire = createRequire(new URL('../functions/package.json', import.meta.url));

const PAGE_SIZE = 500;
const GET_ALL_BATCH = 100;
const text = (value) => String(value ?? '').trim();
const chunk = (values, size) => {
  const groups = [];
  for (let start = 0; start < values.length; start += size) groups.push(values.slice(start, start + size));
  return groups;
};

async function scanStudents(db, FieldPath) {
  const base = db.collection('grades').select('classId', 'status').orderBy(FieldPath.documentId()).limit(PAGE_SIZE);
  const students = [];
  let cursor = null;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await (cursor ? base.startAfter(cursor) : base).get();
    snapshot.docs.forEach((doc) => students.push({ studentId: doc.id, classId: text(doc.data()?.classId), status: text(doc.data()?.status) }));
    if (snapshot.docs.length < PAGE_SIZE) return students;
    cursor = snapshot.docs[snapshot.docs.length - 1];
  }
}

async function readAll(getAll, refs, fieldMask = undefined) {
  const out = [];
  for (const group of chunk(refs, GET_ALL_BATCH)) {
    // eslint-disable-next-line no-await-in-loop
    out.push(...await getAll(...group, ...(fieldMask ? [{ fieldMask }] : [])));
  }
  return out;
}

export const runLatePassGrant = async ({
  db, FieldPath, execute = false, campaign, count, expiresAt, fixExpiry = false, confirm = null, log = () => {}, now = Date.now(),
  serverTimestamp = () => admin().firestore.FieldValue.serverTimestamp(),
}) => {
  const report = {
    startedAt: new Date(now).toISOString(),
    mode: execute ? 'execute' : 'dry-run',
    options: { campaign, count, expiresAt, fixExpiry },
    counts: emptyCounts(),
    skipped: {},
    byClass: {},
    markingPeriodThreeEnds: {},
  };
  const getAll = (...args) => db.getAll(...args);
  const students = await scanStudents(db, FieldPath);
  const classIds = [...new Set(students.map((student) => student.classId).filter(Boolean))];
  const classesById = new Map();
  (await readAll(getAll, classIds.map((id) => db.collection('classes').doc(id)), ['status', 'teacherOfRecord']))
    .forEach((snapshot) => classesById.set(snapshot.id, snapshot.exists ? snapshot.data() || {} : null));
  const syncRecords = (await readAll(getAll, classIds.map((id) => db.collection('teamsSyncClasses').doc(id)), ['teamsColumns']))
    .filter((snapshot) => snapshot.exists).map((snapshot) => snapshot.data() || {});
  report.markingPeriodThreeEnds = markingPeriodThreeEnds(syncRecords);

  // Which passes already exist, by their fixed ids.
  const first = planLatePassGrant({ students, classesById, existingById: new Map(), campaign, count, expiresAt, nowMs: now, fixExpiry });
  const existingById = new Map();
  (await readAll(getAll, first.writes.map((write) => db.collection('rewardGrants').doc(write.grantId))))
    .forEach((snapshot) => { if (snapshot.exists) existingById.set(snapshot.id, snapshot.data() || {}); });
  const plan = planLatePassGrant({ students, classesById, existingById, campaign, count, expiresAt, nowMs: now, fixExpiry });
  Object.assign(report.counts, plan.counts);
  report.skipped = plan.skipped;
  report.byClass = plan.byClass;
  report.otherExpiries = plan.otherExpiries;
  log(`${plan.counts.studentsRead} students read: ${plan.counts.studentsGranted} get passes, ${plan.counts.studentsSkipped} skipped.`);
  log(`${plan.counts.passesToCreate} passes to write, ${plan.counts.passesToMove} to move with a student who changed class, ${plan.counts.passesAlreadyGranted} already granted.`);
  if (plan.counts.passesExpiryDiffers) {
    const dates = Object.entries(plan.otherExpiries).map(([at, n]) => `${at} (${n})`).join(', ');
    log(`${plan.counts.passesExpiryDiffers} passes already granted end on another date than ${expiresAt}: ${dates}.`);
    log(fixExpiry
      ? `${plan.counts.passesToFixExpiry} of them (unused, this campaign) will be corrected to ${expiresAt}.`
      : 'They are left as they are. Run again with --fix-expiry to correct the unused ones of this campaign.');
  }
  if (!execute || !plan.writes.length) return report;
  if (confirm && !(await confirm(plan.counts))) { report.aborted = true; return report; }

  for (const write of plan.writes) {
    const ref = db.collection('rewardGrants').doc(write.grantId);
    const classRef = db.collection('classes').doc(write.classId);
    const studentRef = db.collection('grades').doc(write.studentId);
    try {
      // eslint-disable-next-line no-await-in-loop
      const outcome = await db.runTransaction(async (transaction) => {
        const [snapshot, classSnap, studentSnap] = await Promise.all([transaction.get(ref), transaction.get(classRef), transaction.get(studentRef)]);
        const current = snapshot.exists ? snapshot.data() || {} : null;
        const classRecord = classSnap.exists ? classSnap.data() || {} : null;
        // The student as they are now: a class change or a disabled account
        // since the report (say, while the project id was being typed) stops
        // the write; the next run plans them again.
        const student = studentSnap.exists ? studentSnap.data() || {} : null;
        if (!student || text(student.classId) !== text(write.classId)) return 'changed';
        if (skipReason({ student, classRecord }) !== null) return 'changed';
        const replanned = stillPlanned({ planned: write, current, studentId: write.studentId, classId: write.classId, classRecord, nowMs: now, campaign, expiresAt, fixExpiry });
        if (!replanned) return 'changed';
        const stamp = serverTimestamp();
        if (write.op === 'create') transaction.create(ref, { ...write.grant, createdAt: stamp, updatedAt: stamp });
        else transaction.update(ref, { ...replanned.update, updatedAt: stamp });
        return 'written';
      });
      if (outcome === 'written') report.counts.written += 1;
      else report.counts.changedSinceReport += 1;
    } catch (error) {
      report.counts.failed += 1;
      report.failures = [...(report.failures || []), { op: write.op, classId: write.classId, message: String(error?.message || error).slice(0, 300) }];
    }
  }
  return report;
};

let adminModule = null;
const admin = () => {
  if (!adminModule) adminModule = functionsRequire('firebase-admin');
  return adminModule;
};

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
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`grant-late-passes: ${error.message}`);
    process.exitCode = 2;
    return;
  }
  if (options.help) { console.log(USAGE); return; }
  const emulator = process.env.FIRESTORE_EMULATOR_HOST || null;
  const app = admin().initializeApp({ projectId: options.project }, 'grant-late-passes');
  console.log(`Late Pass grant: ${options.execute ? 'EXECUTE' : 'DRY RUN (nothing is written)'}`);
  console.log(`  project: ${options.project}${emulator ? `  (Firestore emulator ${emulator})` : ''}`);
  console.log(`  campaign ${options.campaign}: ${options.count} per student, usable through ${options.expiresOn} (expires ${options.expiresAt})`);
  const confirm = options.execute && !options.yes
    ? async (counts) => {
      console.log(`\n  ${counts.passesToCreate} Late Passes will be written, ${counts.passesToMove} moved${options.fixExpiry ? ` and ${counts.passesToFixExpiry} given the end date ${options.expiresOn}` : ''}.`);
      const answer = await askLine(`Type the project id to write to ${options.project}: `);
      return answer.trim() === options.project;
    }
    : null;
  let report;
  try {
    report = await runLatePassGrant({
      db: app.firestore(), FieldPath: admin().firestore.FieldPath, ...options, confirm, log: (line) => console.log(`  ${line}`),
    });
  } finally {
    await app.delete().catch(() => {});
  }
  const stamp = report.startedAt.replace(/[:.]/g, '-');
  const reportPath = options.reportPath
    ? path.resolve(options.reportPath)
    : path.join(repoRoot, 'release-reports', `late-pass-grant-${report.mode}-${stamp}.json`);
  mkdirSync(path.dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, `${JSON.stringify({ ...report, project: options.project, emulator }, null, 2)}\n`);
  console.log('');
  Object.entries(report.counts).forEach(([key, value]) => console.log(`  ${key.padEnd(22)} ${value}`));
  if (Object.keys(report.skipped).length) {
    console.log('  skipped, by reason:');
    Object.entries(report.skipped).forEach(([reason, n]) => console.log(`    ${reason.padEnd(34)} ${n}`));
  }
  const ends = Object.entries(report.markingPeriodThreeEnds);
  console.log(ends.length
    ? `  marking period 3 ends, as TEAMS shows it: ${ends.map(([day, n]) => `${day} (${n} section${n === 1 ? '' : 's'})`).join(', ')}`
    : '  TEAMS shows no marking period 3 yet (no Preview or Sync has read one). Check the date with the school calendar.');
  if (ends.length && !report.markingPeriodThreeEnds[options.expiresOn]) {
    console.log(`  NOTE: --expires-on ${options.expiresOn} is not a marking period 3 end TEAMS shows.`);
  }
  if (report.aborted) console.log('Not confirmed; nothing was written.');
  console.log(`Report: ${reportPath}`);
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
