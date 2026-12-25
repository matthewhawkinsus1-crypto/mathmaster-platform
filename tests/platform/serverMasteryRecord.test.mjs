// THE MATHMASTER RECORD ON THE TEACHER'S TEKS DASHBOARD (F4 of docs/plans/2026-12-11-my-path-journey.md; the owner,
// 2026-12-11): the server's per-TEKS mastery as its own labelled source beside the assignment evidence, never folded
// into it, in the matrix, the student card and the three exports; read in one query the rules already allow, inside
// the dashboard's lazy screen (nothing on the first load: npm run build && node scripts/check-first-load-budget.mjs).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  SERVER_RECORD_CELL_NAME, SERVER_RECORD_EXPORT_HEADERS, SERVER_RECORD_LABEL, SERVER_RECORD_NOTE, SERVER_RECORD_SOURCES, serverRecordCellText, serverRecordCodes,
  serverRecordExportCells, serverRecordFor, serverRecordsByStudentId,
} from '../../src/platform/mastery/serverMasteryRecord.js';
import { executableSource } from './helpers/sourceContract.mjs';

const documents = [
  { id: 'S1', profiles: { 'A.5A': { mastery: { estimate: 78.4, status: 'Developing' }, accumulator: { eligibleEvents: 6 } }, '8.8C': { mastery: { estimate: 100, status: 'Secure' }, accumulator: { eligibleEvents: 2 } } } },
  { id: 'S2', profiles: { 'A.2C': { mastery: { status: 'Developing' } } } },
  { id: 'S3', profiles: {} },
];

test('the record per student and standard, from the server\'s profiles; a profile with no estimate is no record', () => {
  const records = serverRecordsByStudentId(documents);
  assert.deepEqual(Object.keys(records), ['S1']);
  assert.deepEqual(serverRecordFor(records, 'S1', 'A.5A'), { estimate: 78.4, status: 'Developing', items: 6 });
  assert.equal(serverRecordFor(records, 'S2', 'A.2C'), null);
  assert.deepEqual(serverRecordCodes(records, ['S1', 'S2'], (code) => code.startsWith('A.')), ['A.5A']);
  assert.equal(serverRecordCellText(serverRecordFor(records, 'S1', 'A.5A')), '78% · Developing');
  assert.deepEqual(serverRecordExportCells(serverRecordFor(records, 'S1', 'A.5A')), [78, 'Developing', 6]);
  assert.deepEqual(serverRecordExportCells(null), ['', '', '']);
  // Labelled exactly as what it is (the lead, 2026-12-11), in every heading and export header.
  assert.equal(SERVER_RECORD_LABEL, 'MathMaster record (My Path, released tests, graded assignment evidence)');
  assert.equal(SERVER_RECORD_SOURCES, 'My Path, released tests, graded assignment evidence');
  assert.match(SERVER_RECORD_NOTE, /It can differ from the assignment column because it counts more kinds of work/);
  assert.deepEqual([...SERVER_RECORD_EXPORT_HEADERS], [
    'MathMaster record (My Path, released tests, graded assignment evidence) estimate',
    'MathMaster record (My Path, released tests, graded assignment evidence) status',
    'MathMaster record (My Path, released tests, graded assignment evidence) items',
  ]);
});

test('the dashboard loads the record itself, with the rules\' own query, and shows it apart from the assignment evidence', () => {
  const reads = executableSource(readFileSync(new URL('../../src/platform/mastery/teacherServerMasteryReads.js', import.meta.url), 'utf8'));
  assert.match(reads, /query\(collection\(db, 'studentMasteryProfiles'\), where\('authorizedTeacherEmails', 'array-contains', teacherEmail\)\)/);
  const dashboard = executableSource(readFileSync(new URL('../../src/TexasStandardsDashboard.jsx', import.meta.url), 'utf8'));
  assert.match(dashboard, /loadServerMastery = fetchTeacherServerMastery/);
  // Its own line in each cell, under the assignment number; the record-only student named; its own card section.
  assert.match(dashboard, /data-mathmaster-record title=/);
  // The line names the work it counts (row 609): "Record 100% · Secure" under "Insufficient Evidence" read as a second verdict.
  assert.match(dashboard, /\{SERVER_RECORD_CELL_NAME\}: \{serverRecordCellText\(serverRecordFor\(serverRecords, student\.id, code\)\)\}/);
  assert.equal(SERVER_RECORD_CELL_NAME, 'With My Path and tests');
  assert.match(dashboard, /No assignment evidence · \{SERVER_RECORD_NAME\} on \{recordCount\}/);
  assert.match(dashboard, /data-mathmaster-record-card/);
  // The three exports carry it, each as its own columns or section.
  // Appended after every existing column, never replacing one, so a saved spreadsheet's formulas still point right.
  assert.match(dashboard, /'Recommended Band', 'Modified Evidence Items', \.\.\.SERVER_RECORD_EXPORT_HEADERS\]/);
  assert.match(dashboard, /'Recommended Band', \.\.\.codes, \.\.\.recordCodes\.map/);
  assert.match(dashboard, /recordCodes\.map\(\(code\) => `\$\{code\} \(\$\{SERVER_RECORD_LABEL\}\)`\)/);
  assert.match(dashboard, /mathMasterRecord: \{\s*label: SERVER_RECORD_LABEL,\s*sources: SERVER_RECORD_SOURCES,/);
  // The assignment evidence is computed from the assignments alone: the record never enters buildClassMasteryProfiles.
  // (Decision 69: the screen's own copy of them, with a v5 lesson's questions read from its sections.)
  assert.match(dashboard, /const profiles = useMemo\(\(\) => buildClassMasteryProfiles\(\{ students, assignments: masteryAssignments \}\), \[students, masteryAssignments\]\);/);
  assert.match(dashboard, /const masteryAssignments = useMemo\(\(\) => teksDashboardAssignments\(assignments\), \[assignments\]\);/);
  // The dashboard is a lazy screen, so the read is not on the first load.
  assert.match(readFileSync(new URL('../../src/app/lazyScreens.js', import.meta.url), 'utf8'), /export const TexasStandardsDashboard = lazy\(\(\) => import\('\.\.\/TexasStandardsDashboard\.jsx'\)\);/);
});
