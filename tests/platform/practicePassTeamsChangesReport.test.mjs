// The dry run the owner reads before a used Practice Pass becomes 100 in
// TEAMS (scripts/report-practice-pass-teams-changes.mjs; phase 3 of
// docs/plans/2026-12-04-student-teams-gradebook-next.md).
//
//   - it lists each cell a pass gives a grade to, with what TEAMS has now
//     and what the next sync would leave, by the publish's own code;
//   - it never lists a lowering, a teacher's code as a change, or a class
//     that excuses;
//   - it has no write mode: run against a database that refuses every write,
//     and its source holds no Firestore write call.
//
// Synthetic students throughout.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CELL_OUTCOMES, REPORT_DIR, formatReportLines, parseReportArgs, practicePassTeamsCells, reportFilePath, runPracticePassTeamsReport,
} from '../../scripts/report-practice-pass-teams-changes.mjs';
import { TEAMS_COPY_VERSION, serializeTeamsGradebookCopy } from '../../functions/shared/teamsGradebookCopy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CLASS = 'c1';
const REF = '15001/05';
const TEACHER = 'teacher@school.org';
const ADA = '1500123'; const BEN = '1500456'; const CAL = '1500789'; const DEE = '1500999';
const NOW = Date.parse('2026-12-04T15:00:00Z');
const KEY = `${CLASS}__a1__practice`;

const lesson = {
  id: 'a1', schemaVersion: 5, title: 'Lesson 1', assignedClassIds: [CLASS], dueAt: '2026-11-20T23:59:00Z', lateDueAt: '2026-11-21T23:59:00Z',
  sections: [
    { id: 'warmup', role: 'warmup', questions: [{ questionId: 'w1', activityRole: 'warmup' }] },
    { id: 'practice', role: 'practice', questions: [{ questionId: 'p1', activityRole: 'practice' }] },
  ],
};
const record = (status) => ({ status, totalAttempts: 1, variantIndex: 0, lastSubmissionId: 'submission-1', partialCredit: status === 'correct' ? 100 : 0 });
const studentDoc = (id, tracker) => ({ id, classId: CLASS, assignedTeacherEmail: TEACHER, displayName: `Student ${id}`, gradesByAssignment: { a1: tracker } });
const records = (redeemed) => ({
  classId: CLASS,
  classRecord: { name: 'Algebra I', period: 'P1', teacherOfRecord: TEACHER, status: 'active' },
  assignmentDocs: [lesson],
  controlDocs: [],
  studentDocs: [ADA, BEN, CAL, DEE].map((id) => studentDoc(id, { 0: record('correct'), 1: record('expired') })),
  rosterStudentDocs: [ADA, BEN, CAL, DEE].map((id) => ({ id, classId: CLASS })),
  snapshotDocs: [],
  redemptionDocs: redeemed.map((studentId) => ({ rewardCode: 'practicePass', status: 'redeemed', studentId, classId: CLASS, assignmentId: 'a1' })),
  gradingPeriodSettings: {},
});
const copyOf = (grades) => ({
  version: TEAMS_COPY_VERSION, sectionRef: REF, readAt: '2026-12-04T12:00:00.000Z', markingPeriod: 'MP2', averagesRead: true,
  columns: [{ id: 'P', name: 'Lesson 1 - Practice', category: 'Daily', markingPeriod: 'MP2', assignedDate: '2026-11-20', dueDate: '2026-11-20', count: 1, max: 100, source: 'created', lessonKey: KEY }],
  students: [ADA, BEN, CAL, DEE].map((sis) => ({ sis, average: 80, grades: grades[sis] === undefined ? {} : { P: grades[sis] } })),
});

// A Firestore that answers the three reads the report makes itself and
// refuses every write.
const WRITES = ['set', 'update', 'delete', 'create', 'add', 'batch', 'runTransaction', 'bulkWriter', 'recursiveDelete'];
const refusing = (target, attempts, label) => new Proxy(target, {
  get(object, property) {
    if (WRITES.includes(property)) return () => { attempts.push(`${label}.${String(property)}`); throw new Error(`write refused: ${label}.${String(property)}`); };
    return object[property];
  },
});
const database = ({ classState, copy }) => {
  const attempts = [];
  const snapshot = (id, data) => ({ id, exists: data !== undefined, data: () => data });
  const classRef = (id) => refusing({
    id,
    collection: (name) => refusing({
      get: async () => ({ docs: name === 'gradebook' && id === CLASS && copy ? [snapshot('copy-1', { classId: CLASS, sectionRef: REF, copy: serializeTeamsGradebookCopy(copy), tooLarge: false })] : [] }),
    }, attempts, `teamsSyncClasses/${id}/${name}`),
  }, attempts, `teamsSyncClasses/${id}`);
  const db = refusing({
    collection: (name) => refusing({
      doc: (id) => classRef(id),
      get: async () => ({ docs: name === 'teamsSyncClasses' ? [snapshot(CLASS, classState), snapshot('unlinked', { sections: [] })] : [] }),
    }, attempts, name),
    getAll: async (...refs) => refs.map((ref) => snapshot(ref.id, ref.id === CLASS ? classState : undefined)),
  }, attempts, 'db');
  return { db, attempts };
};
const run = async ({ redeemed = [ADA, BEN, CAL, DEE], classState = { sections: [{ sectionRef: REF }] }, copy = copyOf({ [ADA]: 0, [BEN]: 100, [CAL]: 'EX' }), reviews = [], classIds = [] } = {}) => {
  const { db, attempts } = database({ classState, copy });
  const report = await runPracticePassTeamsReport({
    db, classIds, now: NOW,
    readers: {
      readTeamsSyncRecords: async (_db, classId) => (classId === CLASS ? records(redeemed) : { classRecord: null, studentDocs: [] }),
      readClassIntegrityReviewEvents: async () => reviews,
    },
  });
  return { report, attempts };
};

test('each cell a pass gives a grade to is listed with what TEAMS has and what a sync would leave; nothing is written', async () => {
  const { report, attempts } = await run();
  assert.deepEqual(attempts, [], 'no write was even tried');
  assert.equal(report.readOnly, true);
  const [klass] = report.classes;
  assert.equal(klass.classId, CLASS);
  assert.equal(klass.practicePassGrade, 'hundred');
  assert.equal(klass.activePasses, 4);
  const byStudent = Object.fromEntries(klass.cells.map((cell) => [cell.studentId, cell]));
  // Ada: MathMaster's 0 is in TEAMS → 100.
  assert.deepEqual([byStudent[ADA].outcome, byStudent[ADA].from, byStudent[ADA].to], [CELL_OUTCOMES.CHANGE, 0, 100]);
  // Ben: TEAMS already has 100.
  assert.deepEqual([byStudent[BEN].outcome, byStudent[BEN].from], [CELL_OUTCOMES.SAME, 100]);
  // Cal: the teacher's code stays.
  assert.deepEqual([byStudent[CAL].outcome, byStudent[CAL].from], [CELL_OUTCOMES.CODE_KEPT, 'EX']);
  // Dee: a blank → 100.
  assert.deepEqual([byStudent[DEE].outcome, byStudent[DEE].from, byStudent[DEE].to], [CELL_OUTCOMES.CHANGE, null, 100]);
  for (const cell of klass.cells) {
    assert.equal(cell.lessonKey, KEY);
    assert.equal(cell.sisStudentId, cell.studentId);
    assert.equal(cell.teamsReadAt, '2026-12-04T12:00:00.000Z');
    assert.equal(cell.countsNow, true);
    assert.ok(!('name' in cell) && !('displayName' in cell), 'no student name');
    // Never a lowering.
    if ([CELL_OUTCOMES.CHANGE, CELL_OUTCOMES.NEW_ASSIGNMENT].includes(cell.outcome)) assert.ok(cell.from === null || cell.from < cell.to);
  }
  assert.deepEqual(report.totals, {
    classes: 1, classesSkipped: 1, activePasses: 4, cells: 4, wouldChange: 2, wouldChangeAndCountNow: 2,
    byOutcome: { change: 2, same: 1, 'code-kept': 1, 'new-assignment': 0, 'not-sent': 0, 'not-read': 0, 'not-on-roster': 0 },
    waitingOnReview: 0,
  });
  assert.deepEqual(report.skipped, [{ classId: 'unlinked', reason: 'not linked to a TEAMS section' }]);
  // Standard output: counts only.
  const printed = formatReportLines(report).join('\n');
  for (const secret of [ADA, BEN, CAL, DEE, 'Lesson 1', 'Algebra I', CLASS, 'Student']) assert.ok(!printed.includes(secret), secret);
  assert.match(printed, /would change at the next sync\s+2/);
});

test('a student with no pass, a class that excuses, and a pass under review give no change', async () => {
  // Only Ada has a pass.
  assert.deepEqual((await run({ redeemed: [ADA] })).report.classes[0].cells.map((cell) => cell.studentId), [ADA]);
  // The class excuses: nothing is listed, and nothing would change.
  const excused = (await run({ classState: { sections: [{ sectionRef: REF }], practicePassGrade: 'excused' } })).report;
  assert.equal(excused.classes[0].practicePassGrade, 'excused');
  assert.deepEqual(excused.classes[0].cells, []);
  assert.equal(excused.totals.wouldChange, 0);
  // Under review: listed as waiting, never as a change.
  const mark = { id: 'e1', kind: 'integrityReview', stage: 'teacherConfirmed', studentId: ADA, assignmentId: 'a1', createdAt: '2026-12-01T00:00:00Z' };
  const reviewed = (await run({ reviews: [mark] })).report;
  assert.ok(!reviewed.classes[0].cells.some((cell) => cell.studentId === ADA));
  assert.deepEqual(reviewed.classes[0].waitingOnReview.map((entry) => [entry.studentId, entry.lessonKey]), [[ADA, KEY]]);
  assert.equal(reviewed.totals.waitingOnReview, 1);
});

test('a lesson not sent, a TEAMS section not read, and a lesson with no TEAMS assignment yet are said as they are', async () => {
  const notSent = (await run({ classState: { sections: [{ sectionRef: REF }], routes: { [KEY]: { post: 'none' } } } })).report;
  assert.ok(notSent.classes[0].cells.every((cell) => cell.outcome === CELL_OUTCOMES.NOT_SENT && cell.from === null));
  assert.equal(notSent.totals.wouldChange, 0);
  const zero = (await run({ classState: { sections: [{ sectionRef: REF }], routes: { [KEY]: { post: 'zero' } } } })).report;
  assert.ok(zero.classes[0].cells.every((cell) => cell.countsNow === false), 'a #Count 0 make-up shows the grade and never counts');
  assert.equal(zero.totals.wouldChangeAndCountNow, 0);
  const unread = (await run({ copy: null })).report;
  assert.ok(unread.classes[0].cells.every((cell) => cell.outcome === CELL_OUTCOMES.NOT_READ));
  const noColumn = (await run({ copy: { ...copyOf({}), columns: [] } })).report;
  assert.ok(noColumn.classes[0].cells.every((cell) => cell.outcome === CELL_OUTCOMES.NEW_ASSIGNMENT && cell.to === 100));
  // Only the named class is read when one is named.
  const named = (await run({ classIds: [CLASS, 'elsewhere'] })).report;
  assert.deepEqual(named.classFilter, [CLASS, 'elsewhere']);
  assert.deepEqual(named.classes.map((entry) => entry.classId), [CLASS]);
  assert.deepEqual(named.skipped, [{ classId: 'elsewhere', reason: 'not linked to a TEAMS section' }]);
});

test('the pure core only reads rows a pass gave, and a lesson sent as one grade shows the student\'s own grade', () => {
  const targets = [{
    key: `${CLASS}__a9`, name: 'Lesson 9', dueDate: '2026-11-25', closed: false,
    rows: [{ studentId: ADA, sisStudentId: ADA, grade: 75, pass: true, passFrom: 50 }, { studentId: BEN, sisStudentId: BEN, grade: 40 }],
  }];
  const copy = { ...copyOf({}), columns: [{ id: 'L9', name: 'Lesson 9', count: 0, lessonKey: `${CLASS}__a9` }], students: [{ sis: ADA, grades: { L9: 50 } }, { sis: BEN, grades: { L9: 40 } }] };
  const cells = practicePassTeamsCells({ classId: CLASS, classState: { sections: [{ sectionRef: REF }] }, targets, copies: [{ sectionRef: REF, copy }] });
  assert.equal(cells.length, 1);
  assert.deepEqual([cells[0].studentId, cells[0].from, cells[0].to, cells[0].ownGrade, cells[0].outcome, cells[0].countsNow, cells[0].lessonClosed], [ADA, 50, 75, 50, CELL_OUTCOMES.CHANGE, false, false]);
});

test('the script has no write mode, no Firestore write call, and writes only under release-reports/ (gitignored)', () => {
  const source = executableSource(readFileSync(path.join(repo, 'scripts/report-practice-pass-teams-changes.mjs'), 'utf8'))
    // Not Firestore: app.delete() closes the Admin SDK's channels.
    .replace(/\bapp\.delete\(\)/g, 'app-close()');
  assert.doesNotMatch(source, /\.(set|update|delete|create|add|batch|runTransaction|bulkWriter|recursiveDelete)\(/);
  assert.doesNotMatch(source, /--execute|--write|--apply|--out\b/);
  assert.doesNotMatch(source, /publishTeamsSyncTargets|writeTeamsSyncTargets|teamsSyncStep|httpsCallable/, 'it publishes nothing and calls no callable');
  assert.equal((source.match(/writeFileSync\(/g) || []).length, 1, 'one local file write');
  assert.match(source, /writeFileSync\(reportPath, /);
  assert.match(source, /const reportPath = reportFilePath\(report\.startedAt\);/);
  const file = reportFilePath('2026-12-04T15:00:00.000Z');
  assert.equal(path.relative(path.join(repo, REPORT_DIR), file), 'practice-pass-teams-changes-2026-12-04T15-00-00-000Z.json');
  assert.match(readFileSync(path.join(repo, '.gitignore'), 'utf8'), /^release-reports\/?$/m);
  assert.throws(() => parseReportArgs(['--project', 'p', '--execute']), /no write mode/);
  assert.throws(() => parseReportArgs(['--project', 'p', '--out', 'x']), /no write mode/);
  assert.throws(() => parseReportArgs(['--class', 'c']), /--project is required/);
  assert.throws(() => parseReportArgs(['--project']), /needs a value/);
  assert.deepEqual(parseReportArgs(['--project', 'p', '--class', 'c', '--class', 'c']), { help: false, project: 'p', classIds: ['c'] });
  // It decides with the publish's own code, not a copy of it.
  assert.match(source, /const activeUses = server\.teamsPracticePassActiveUses\(\{ classId, redemptions: records\.redemptionDocs \|\| \[\] \}\);\s*const passes = server\.applyTeamsPracticePassGrades\(\{ classId, classState: state, targets: normalized, activeUses, reviews \}\)/);
  assert.match(source, /buildTeamsSyncTargetsFromRecords\(\{ \.\.\.records, now \}\)/);
});
