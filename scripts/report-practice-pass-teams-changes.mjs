#!/usr/bin/env node
/*
 * WHICH TEAMS GRADES A USED PRACTICE PASS WOULD CHANGE. A READ-ONLY DRY RUN.
 * (Phase 3 of docs/plans/2026-12-04-student-teams-gradebook-next.md, owner
 * 2026-12-04: "passes already used become 100 in TEAMS, after you see the list".)
 *
 * Since that change a used Practice Pass puts 100 on that Practice in TEAMS
 * (functions/shared/teamsPracticePass.mjs) instead of excusing it. That
 * reaches every pass already used on a lesson of the current marking period,
 * at the first publish and sync after the release. This lists those cells
 * first: class, student, lesson, what TEAMS has now, and what it would have.
 *
 * It has no write mode: no --execute, no repair, and no Firestore write
 * anywhere in this file (tests/platform/practicePassTeamsChangesReport.test.mjs
 * checks the source, and runs the core). It sends nothing to TEAMS and
 * publishes nothing: it works out what the next publish would store, with
 * the publish's own code, and compares it with MathMaster's stored copy of
 * each TEAMS gradebook.
 *
 *   node scripts/report-practice-pass-teams-changes.mjs --project <id> [--class <classId>]...
 *
 * HOW IT DECIDES. For each class linked to TEAMS (or each --class):
 *   1. the records the scheduled publish reads, read the same way
 *      (functions/lib/teamsSyncScheduledTargets.js readTeamsSyncRecords);
 *   2. the targets, built by the builder Grade Export and the schedule use
 *      (src/platform/gradeTransfer/teamsSync.js buildTeamsSyncTargetsFromRecords);
 *   3. the server's own steps on them, in its order: the roster check
 *      (normalizeTeamsTargets), then the class's Practice Passes with the
 *      class's open integrity reviews (applyTeamsPracticePassGrades);
 *   4. each row a pass gave, against the class's stored TEAMS gradebook copy
 *      (teamsSyncClasses/{classId}/gradebook/*, as the extension last read it).
 *
 * WHAT IT CANNOT KNOW, and says in the file:
 *   - the copy is a reading, not live TEAMS: `teamsReadAt` says how old;
 *   - a cell MathMaster once confirmed and a teacher then cleared in TEAMS
 *     stays blank (the sync never re-enters it); the ledger is not read, so
 *     such a cell is listed here as "blank → 100";
 *   - a section whose copy is missing or too large gives "TEAMS not read".
 *
 * READS. classes, assignments, studentAssignmentOverrides, grades,
 * gradeTransferSnapshots, classPointRewardRedemptions, settings/gradingPeriods
 * (as the scheduled publish), studentSupportEvents (the review kinds, masked
 * fields), teamsSyncClasses and its gradebook copies.
 * WRITES. One local file, release-reports/practice-pass-teams-changes-<time>.json
 * (gitignored). Standard output is counts only: no student, class name or
 * lesson title appears on it. The file names the cells, by MathMaster student
 * id and district ID; it holds no student name.
 */

import './lib/operatorLoadGuard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as server from '../functions/shared/teamsSyncServer.mjs';
import { buildTeamsSyncTargetsFromRecords } from '../src/platform/gradeTransfer/teamsSync.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// firebase-admin and the publish's own readers live in functions/ (CommonJS).
const functionsRequire = createRequire(new URL('../functions/package.json', import.meta.url));

export const REPORT_VERSION = 1;
export const REPORT_DIR = 'release-reports';

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

/** What becomes of one cell a pass gave a grade to. */
export const CELL_OUTCOMES = Object.freeze({
  CHANGE: 'change', // TEAMS has a blank or a lower number: the sync writes the grade
  SAME: 'same', // TEAMS already has at least that grade
  CODE_KEPT: 'code-kept', // TEAMS has a code the teacher typed: never overwritten
  NEW_ASSIGNMENT: 'new-assignment', // no TEAMS assignment for the lesson yet: the sync makes it, with the grade
  NOT_SENT: 'not-sent', // the lesson is "Not sent", removed from TEAMS, or left out of what is synced
  NOT_READ: 'not-read', // no stored copy of the student's TEAMS section
  NOT_ON_ROSTER: 'not-on-roster', // the district ID is on no copied TEAMS section
});

/**
 * The cells for one class. Pure.
 *
 *   targets     the class's targets as the publish would store them
 *               (after applyTeamsPracticePassGrades)
 *   classState  teamsSyncClasses/{classId}
 *   copies      [{ sectionRef, copy }], each parsed (parseTeamsGradebookCopy) or null
 */
export const practicePassTeamsCells = ({ classId = '', classState = {}, targets = [], copies = [] } = {}) => {
  const state = classState && typeof classState === 'object' ? classState : {};
  const chosen = server.chosenTeamsTargets(state.selection);
  const removed = state.removals && typeof state.removals === 'object' ? state.removals : {};
  const read = (copies || []).filter((entry) => entry?.copy);
  const cells = [];
  for (const target of targets || []) {
    const key = text(target?.key);
    const route = server.teamsRouteOf(state.routes, key);
    const notSent = route === server.TEAMS_ROUTE_POSTS.NONE || Boolean(removed[key]) || (chosen !== null && !chosen.has(key));
    for (const row of target?.rows || []) {
      if (row?.pass !== true) continue;
      const sis = text(row.sisStudentId);
      const base = {
        classId: text(classId), studentId: text(row.studentId), sisStudentId: sis, lessonKey: key, lesson: text(target.name), dueDate: text(target.dueDate),
        to: row.grade,
        // The student's own grade, on a lesson sent as one grade.
        ownGrade: Number.isInteger(row.passFrom) ? row.passFrom : null,
        // No new 100 is given while a lesson is open; a pass row on an open
        // lesson is one already given and kept. A #Count 0 make-up never counts.
        countsNow: target.closed === true && route !== server.TEAMS_ROUTE_POSTS.ZERO,
        lessonClosed: target.closed === true,
      };
      if (notSent) { cells.push({ ...base, outcome: CELL_OUTCOMES.NOT_SENT, from: null, teamsReadAt: null }); continue; }
      if (!read.length) { cells.push({ ...base, outcome: CELL_OUTCOMES.NOT_READ, from: null, teamsReadAt: null }); continue; }
      const homes = read.filter(({ copy }) => (copy.students || []).some((student) => text(student?.sis) === sis));
      if (homes.length !== 1) { cells.push({ ...base, outcome: CELL_OUTCOMES.NOT_ON_ROSTER, from: null, teamsReadAt: null, sections: homes.length }); continue; }
      const { sectionRef, copy } = homes[0];
      const where = { sectionRef: text(sectionRef), teamsReadAt: text(copy.readAt) || null };
      // The lesson's TEAMS assignment: as the copy recorded it, else as the
      // class's sync state has it since (functions/shared/myTeamsGrades.mjs).
      const suffix = `@${text(sectionRef)}`;
      const mapped = text(state.columnMap?.[`${key}${suffix}`]) || text(state.matches?.[`${key}${suffix}`]?.columnId);
      const column = (copy.columns || []).find((entry) => text(entry?.lessonKey) === key) || (mapped ? (copy.columns || []).find((entry) => text(entry?.id) === mapped) : null) || null;
      if (!column) { cells.push({ ...base, ...where, outcome: CELL_OUTCOMES.NEW_ASSIGNMENT, from: null }); continue; }
      const value = copy.students.find((student) => text(student?.sis) === sis)?.grades?.[column.id];
      const from = value === undefined || value === null || value === '' ? null : value;
      const outcome = typeof from === 'string' ? CELL_OUTCOMES.CODE_KEPT : isNumber(from) && from >= row.grade ? CELL_OUTCOMES.SAME : CELL_OUTCOMES.CHANGE;
      cells.push({ ...base, ...where, teamsAssignment: text(column.name), teamsCount: Number(column.count), outcome, from });
    }
  }
  return cells.sort((left, right) => left.lessonKey.localeCompare(right.lessonKey) || left.studentId.localeCompare(right.studentId));
};

/** A pass whose 100 waits on the teacher's open integrity review: `{ studentId, lessonKey }`. */
const waitingPasses = (targets) => (targets || []).flatMap((target) => [
  ...(target.excused || []).filter((entry) => /waits for your integrity review/.test(text(entry.reason))),
  ...(target.rows || []).filter((row) => Number.isFinite(row.passWaiting)),
].map((entry) => ({ studentId: text(entry.studentId), sisStudentId: text(entry.sisStudentId), lessonKey: text(target.key), lesson: text(target.name) })));

const docsOf = (snapshot) => snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));

/**
 * Reads and returns the report. `db` is a Firestore (Admin SDK). `readers`
 * are the publish's own (functions/lib): { readTeamsSyncRecords,
 * readClassIntegrityReviewEvents }.
 */
export const runPracticePassTeamsReport = async ({ db, classIds = [], now = Date.now(), readers } = {}) => {
  const startedAt = new Date(now).toISOString();
  const named = [...new Set((classIds || []).map(text).filter(Boolean))];
  const classDocs = named.length
    ? (await db.getAll(...named.map((classId) => db.collection('teamsSyncClasses').doc(classId)))).map((snapshot) => ({ classId: snapshot.id, state: snapshot.exists ? snapshot.data() || {} : null }))
    : docsOf(await db.collection('teamsSyncClasses').get()).map(({ id, ...state }) => ({ classId: id, state }));
  const classes = [];
  const skipped = [];
  for (const { classId, state } of classDocs) {
    if (!state || !Array.isArray(state.sections) || !state.sections.length) { skipped.push({ classId, reason: 'not linked to a TEAMS section' }); continue; }
    // eslint-disable-next-line no-await-in-loop
    const records = await readers.readTeamsSyncRecords(db, classId);
    if (!records.classRecord || records.classRecord.status === 'archived' || !records.studentDocs.length) { skipped.push({ classId, reason: 'class missing, archived or with no students' }); continue; }
    const built = buildTeamsSyncTargetsFromRecords({ ...records, now });
    const roster = server.teamsRosterIndex(records.studentDocs, { sharedWith: records.rosterStudentDocs });
    const { targets: normalized } = server.normalizeTeamsTargets({ targets: built, classId, roster, sectionCount: state.sections.length });
    // eslint-disable-next-line no-await-in-loop
    const reviews = server.openIntegrityReviews(await readers.readClassIntegrityReviewEvents(db, classId, server.INTEGRITY_REVIEW_EVENT_KINDS));
    // The class's active uses, as the publish reads them (never the builder's marks alone).
    const activeUses = server.teamsPracticePassActiveUses({ classId, redemptions: records.redemptionDocs || [] });
    const passes = server.applyTeamsPracticePassGrades({ classId, classState: state, targets: normalized, activeUses, reviews });
    // eslint-disable-next-line no-await-in-loop
    const copySnapshot = await db.collection('teamsSyncClasses').doc(classId).collection('gradebook').get();
    const copies = docsOf(copySnapshot).map((entry) => ({ sectionRef: text(entry.sectionRef), copy: entry.tooLarge === true ? null : server.parseTeamsGradebookCopy(entry.copy) }));
    const cells = practicePassTeamsCells({ classId, classState: state, targets: passes.targets, copies });
    classes.push({
      classId,
      practicePassGrade: server.teamsPracticePassGrade(state),
      activePasses: activeUses.size,
      copiesRead: copies.filter((entry) => entry.copy).length,
      linkedSections: state.sections.length,
      cells,
      waitingOnReview: waitingPasses(passes.targets),
    });
  }
  classes.sort((left, right) => left.classId.localeCompare(right.classId));
  const all = classes.flatMap((entry) => entry.cells);
  const count = (outcome) => all.filter((cell) => cell.outcome === outcome).length;
  return {
    tool: 'report-practice-pass-teams-changes',
    version: REPORT_VERSION,
    readOnly: true,
    startedAt,
    classFilter: named.length ? named : null,
    notes: [
      'A cell is one student on one lesson where a used Practice Pass gives a TEAMS grade. "change": TEAMS has a blank or a lower number and the next sync writes `to` (100 on a Practice; on a lesson sent as one grade, the grade with Practice counted as 100). Nothing is ever lowered.',
      '"from" is what MathMaster\'s stored copy of TEAMS showed at teamsReadAt, not live TEAMS: null is a blank cell.',
      'countsNow false: a #Count 0 make-up, or a lesson open again after a pass\'s 100 was given (that 100 is kept). No new 100 is given while a lesson is open, so an open lesson\'s passes are not listed.',
      'A class whose practicePassGrade is "excused" has no cells: nothing changes for it. Passes on lessons outside the current marking period are not sent to TEAMS and are not listed.',
      'Not known here: a cell MathMaster once confirmed and a teacher then cleared in TEAMS stays blank at a sync, but is listed as a change (the ledger is not read).',
      'waitingOnReview: passes whose grade waits until the teacher closes an integrity review of that student\'s work on that assignment.',
    ],
    totals: {
      classes: classes.length,
      classesSkipped: skipped.length,
      activePasses: classes.reduce((sum, entry) => sum + entry.activePasses, 0),
      cells: all.length,
      wouldChange: count(CELL_OUTCOMES.CHANGE) + count(CELL_OUTCOMES.NEW_ASSIGNMENT),
      wouldChangeAndCountNow: all.filter((cell) => [CELL_OUTCOMES.CHANGE, CELL_OUTCOMES.NEW_ASSIGNMENT].includes(cell.outcome) && cell.countsNow).length,
      byOutcome: Object.fromEntries(Object.values(CELL_OUTCOMES).map((outcome) => [outcome, count(outcome)])),
      waitingOnReview: classes.reduce((sum, entry) => sum + entry.waitingOnReview.length, 0),
    },
    skipped,
    classes,
  };
};

/** The lines printed to standard output: counts only, never a student, a class name or a lesson title. */
export const formatReportLines = (report) => {
  const { totals } = report;
  const lines = [];
  const add = (label, value) => lines.push(`  ${label.padEnd(60)} ${value}`);
  add('classes linked to TEAMS that were read', totals.classes);
  add('classes skipped (not linked, archived or empty)', totals.classesSkipped);
  add('Practice Passes in use in those classes', totals.activePasses);
  add('TEAMS cells a pass gives a grade to', totals.cells);
  add('  would change at the next sync', totals.wouldChange);
  add('    of those, counting in the average now', totals.wouldChangeAndCountNow);
  add('  TEAMS already has that grade or higher', totals.byOutcome[CELL_OUTCOMES.SAME]);
  add('  TEAMS has a teacher\'s code (kept)', totals.byOutcome[CELL_OUTCOMES.CODE_KEPT]);
  add('  lesson not sent to TEAMS', totals.byOutcome[CELL_OUTCOMES.NOT_SENT]);
  add('  TEAMS section not read yet, or student not on it', totals.byOutcome[CELL_OUTCOMES.NOT_READ] + totals.byOutcome[CELL_OUTCOMES.NOT_ON_ROSTER]);
  add('passes waiting on an integrity review (no change yet)', totals.waitingOnReview);
  return lines;
};

// --- CLI ----------------------------------------------------------------------

const USAGE = `Usage: node scripts/report-practice-pass-teams-changes.mjs --project <id> [--class <classId>]...

Read-only. Lists every TEAMS grade that a used Practice Pass would change at
the next publish and sync (a blank or a lower grade becoming 100), from
MathMaster's records and its stored copy of each TEAMS gradebook. Sends
nothing to TEAMS and writes nothing to Firestore. Writes one JSON file to
${REPORT_DIR}/ (gitignored); standard output is counts only.

  --project <id>     Firebase project (Application Default Credentials; a viewer role is enough)
  --class <classId>  only this class (repeatable; default every class linked to TEAMS)`;

export const parseReportArgs = (argv) => {
  const options = { classes: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') return { help: true };
    if (!['--project', '--class'].includes(arg)) throw new Error(`unknown argument ${arg} (this report has no write mode and no output option)`);
    const value = argv[index + 1];
    if (value === undefined || value.startsWith('--')) throw new Error(`${arg} needs a value`);
    if (arg === '--class') options.classes.push(value);
    else options.project = value;
    index += 1;
  }
  if (!options.project) throw new Error('--project is required');
  return { help: false, project: options.project, classIds: [...new Set(options.classes)] };
};

export const reportFilePath = (startedAt) => path.join(repoRoot, REPORT_DIR, `practice-pass-teams-changes-${startedAt.replace(/[:.]/g, '-')}.json`);

const main = async () => {
  let options;
  try {
    options = parseReportArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`report-practice-pass-teams-changes: ${error.message}\n\n${USAGE}`);
    process.exitCode = 2;
    return;
  }
  if (options.help) {
    console.log(USAGE);
    return;
  }
  let admin;
  try {
    admin = functionsRequire('firebase-admin');
  } catch (error) {
    if (error?.code === 'MODULE_NOT_FOUND') {
      console.error('report-practice-pass-teams-changes: firebase-admin is not installed in functions/. Run `npm --prefix functions ci` first.');
      process.exitCode = 2;
      return;
    }
    throw error;
  }
  const { readTeamsSyncRecords } = functionsRequire('./lib/teamsSyncScheduledTargets.js');
  const { readClassIntegrityReviewEvents } = functionsRequire('./lib/teamsSyncReviewHolds.js');
  const emulator = process.env.FIRESTORE_EMULATOR_HOST || null;
  // Application Default Credentials; under FIRESTORE_EMULATOR_HOST the Admin
  // SDK talks to the emulator instead.
  const app = admin.initializeApp({ projectId: options.project }, 'report-practice-pass-teams-changes');
  console.log('Practice Pass → TEAMS dry run — READ ONLY (nothing is written to Firestore, nothing is sent to TEAMS)');
  console.log(`  project: ${options.project}${emulator ? `  (Firestore emulator ${emulator})` : ''}`);
  let report;
  try {
    report = await runPracticePassTeamsReport({
      db: app.firestore(), classIds: options.classIds, readers: { readTeamsSyncRecords, readClassIntegrityReviewEvents },
    });
  } finally {
    // Firestore keeps gRPC channels open; without this the process lingers.
    await app.delete().catch(() => {});
  }
  report.project = options.project;
  report.emulator = emulator;
  const reportPath = reportFilePath(report.startedAt);
  mkdirSync(path.dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log('');
  console.log(formatReportLines(report).join('\n'));
  console.log(`\nEvery cell, by class, student id and lesson (from → to): ${path.relative(process.cwd(), reportPath) || reportPath}`);
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`report-practice-pass-teams-changes: ${error?.stack || error}`);
    process.exitCode = 1;
  });
}
