// THE MATHMASTER RECORD ON THE TEACHER'S TEKS DASHBOARD (F4 of docs/plans/2026-12-11-my-path-journey.md; the owner,
// 2026-12-11): the server's per-TEKS mastery as its own labelled source beside the assignment evidence, never folded
// into it, in the matrix, the student card and the three exports; read in one query the rules already allow, inside
// the dashboard's lazy screen (nothing on the first load: npm run build && node scripts/check-first-load-budget.mjs).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  SERVER_RECORD_EXPORT_HEADERS, SERVER_RECORD_LABEL, SERVER_RECORD_SOURCES, serverRecordCellText, serverRecordCodes,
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
  assert.equal(SERVER_RECORD_LABEL, 'MathMaster record');
  assert.equal(SERVER_RECORD_SOURCES, 'My Path practice, released Test answers and graded assignment work');
  assert.deepEqual([...SERVER_RECORD_EXPORT_HEADERS], ['MathMaster record estimate', 'MathMaster record status', 'MathMaster record items']);
});

test('the dashboard loads the record itself, with the rules\' own query, and shows it apart from the assignment evidence', () => {
  const reads = executableSource(readFileSync(new URL('../../src/platform/mastery/teacherServerMasteryReads.js', import.meta.url), 'utf8'));
  assert.match(reads, /query\(collection\(db, 'studentMasteryProfiles'\), where\('authorizedTeacherEmails', 'array-contains', teacherEmail\)\)/);
  const dashboard = executableSource(readFileSync(new URL('../../src/TexasStandardsDashboard.jsx', import.meta.url), 'utf8'));
  assert.match(dashboard, /loadServerMastery = fetchTeacherServerMastery/);
  // Its own line in each cell, under the assignment number; the record-only student named; its own card section.
  assert.match(dashboard, /data-mathmaster-record title=/);
  assert.match(dashboard, /No assignment evidence · \{SERVER_RECORD_LABEL\} on \{recordCount\}/);
  assert.match(dashboard, /data-mathmaster-record-card/);
  // The three exports carry it, each as its own columns or section.
  assert.match(dashboard, /'Modified Evidence Items', \.\.\.SERVER_RECORD_EXPORT_HEADERS\]/);
  assert.match(dashboard, /recordCodes\.map\(\(code\) => `\$\{code\} \(\$\{SERVER_RECORD_LABEL\}\)`\)/);
  assert.match(dashboard, /mathMasterRecord: \{\s*label: SERVER_RECORD_LABEL,\s*sources: SERVER_RECORD_SOURCES,/);
  // The assignment evidence is computed exactly as before: the record never enters buildClassMasteryProfiles.
  assert.match(dashboard, /const profiles = useMemo\(\(\) => buildClassMasteryProfiles\(\{ students, assignments \}\), \[students, assignments\]\);/);
  // The dashboard is a lazy screen, so the read is not on the first load.
  assert.match(readFileSync(new URL('../../src/app/lazyScreens.js', import.meta.url), 'utf8'), /export const TexasStandardsDashboard = lazy\(\(\) => import\('\.\.\/TexasStandardsDashboard\.jsx'\)\);/);
});
