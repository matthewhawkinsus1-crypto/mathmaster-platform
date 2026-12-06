// The TEAMS report card (the long game, plan 2026-12-05): what the extension
// builds from the Report Card page (extensions/teams-sync/lib/reportCard.js),
// the adapter's read-only round trip (gradebook → "Report Card" → read →
// "Return to Search Results"), and the server's check of what it is sent
// (functions/shared/teamsReportCardCopy.mjs). The page steps themselves run
// in a real browser against a stand-in page: tests/browser/teamsReportCardPage.mjs.
// Synthetic IDs only.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import { buildTeamsReportCard } from '../../extensions/teams-sync/lib/reportCard.js';
import { createTeamsAdapter } from '../../extensions/teams-sync/lib/teamsAdapter.js';
import {
  buildTeamsReportCardCopy, normalizeTeamsReportCard, parseTeamsReportCardCopy, reportCardCell, reportCardRowFor, serializeTeamsReportCardCopy,
} from '../../functions/shared/teamsReportCardCopy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const HEAD = ['MP1', 'MP2', 'MP3', 'EX1', 'S1', 'MP4', 'MP5', 'MP6', 'EX2', 'SM2', 'F'];
const cells = (...values) => [...values, ...Array(HEAD.length - values.length).fill('')];

test('the extension sends Local IDs and grades only, rows that line up only', () => {
  const { reportCard, notes } = buildTeamsReportCard({
    headers: HEAD,
    rows: [{ label: 'All' }, { label: 'Scheduled Students With Ownership' }, { id: '1500101', cells: cells('90', '84') }, { id: '1500102', cells: ['61'] }, { id: 'abc', cells: cells('1') }],
  });
  assert.deepEqual(reportCard.rows, [{ id: '1500101', group: 'Scheduled Students With Ownership', cells: cells('90', '84') }]);
  assert.match(notes[0], /2 report-card row\(s\)/);
  assert.throws(() => buildTeamsReportCard({ headers: ['Name'], rows: [] }), /none of MP1 to F/);
});

test('the adapter reads the report card read only: gradebook, the link, read, back out', async () => {
  const calls = [];
  const pages = { where: { page: 'gradebook', sectionRef: '15001/03' } };
  const run = async (action) => {
    calls.push(action);
    if (action === 'where') return pages.where;
    if (action === 'readReportCard') return { reportCard: { headers: HEAD, rows: [{ label: 'Scheduled Students With Ownership' }, { id: '1500101', cells: cells('90') }] } };
    return { done: true };
  };
  const adapter = createTeamsAdapter({ run, wait: async () => {} });
  const card = await adapter.readReportCard('15001/03');
  assert.deepEqual(calls, ['where', 'openSection', 'where', 'openReportCard', 'readReportCard', 'leaveReportCard']);
  assert.equal(card.rows[0].id, '1500101');
});

test('the page code presses only the "Report Card" link and "Return to Search Results" on this page', () => {
  const page = executableSource(readFileSync('extensions/teams-sync/lib/teamsPage.js', 'utf8'));
  const region = page.slice(page.indexOf("if (action === 'openReportCard')"), page.indexOf("if (action === 'openAssignments')"));
  assert.ok(region.length > 200, 'the report card steps are found');
  assert.doesNotMatch(page, /finalize|initiateGradeChange|#values\b/, 'never Finalize, Show Values or Initiate Grade Change');
  const clicks = region.match(/\.click\(\)/g) || [];
  assert.equal(clicks.length, 2, 'two presses: the link, and Return to Search Results');
  assert.match(region, /norm\(a\.innerText\) === 'Report Card'/, 'the link by its exact text');
  const read = region.slice(region.indexOf("'readReportCard'"), region.indexOf("'leaveReportCard'"));
  assert.doesNotMatch(read, /click|\.value\s*=|dispatchEvent|submit/, 'reading only reads');
});

test('the server takes the Report Card shape and nothing else', () => {
  const card = normalizeTeamsReportCard({
    headers: [...HEAD.slice(0, 10), 'FIN'],
    rows: [
      { id: '1500101', group: 'Scheduled Students With Ownership', cells: cells('90', '84.5', '', '', '', '', '', '', '', '', '') },
      { id: '1500102', group: 'Scheduled Students Without Ownership', cells: cells('I', '200', '-3', 'x'.repeat(20)) },
      { id: '1500103', group: 'Dropped Students With Ownership', cells: cells('70') },
      { id: '1500101', group: 'Scheduled Students With Ownership', cells: cells('10') },
    ],
  }, '15001/03');
  assert.deepEqual(card.students, [{ sis: '1500101', grades: { MP1: 90, MP2: 84.5 } }, { sis: '1500102', grades: { MP1: 'I' } }]);
  assert.deepEqual(card.columns, HEAD, 'FIN is the year column F');
  assert.match(card.notes[0], /1 dropped/);
  assert.equal(reportCardCell('105'), 105);
  assert.equal(reportCardCell('111'), undefined);
  assert.equal(reportCardCell('<b>'), undefined);
  assert.throws(() => normalizeTeamsReportCard({ headers: ['Name', 'Grade'], rows: [] }, 'x'), /none of MP1 to F/);
  assert.throws(() => normalizeTeamsReportCard(null, 'x'), /missing/);
  assert.throws(() => normalizeTeamsReportCard({ headers: HEAD, rows: Array(300).fill({ id: '1' }) }, 'x'), /too many rows/);
});

test('one student\'s row: their own only, and none when two sections disagree', () => {
  const copyOf = (sectionRef, students, at) => parseTeamsReportCardCopy(serializeTeamsReportCardCopy(buildTeamsReportCardCopy({ sectionRef, reportCard: { columns: HEAD, students }, at })));
  const a = copyOf('15001/03', [{ sis: '1500101', grades: { MP1: 90 } }, { sis: '1500102', grades: { MP1: 61 } }], '2026-12-05T10:00:00Z');
  const b = copyOf('15001/04', [{ sis: '1500101', grades: { MP1: 90, MP2: 84 } }], '2026-12-05T11:00:00Z');
  assert.deepEqual(reportCardRowFor([{ copy: a }], '1500102'), { row: { MP1: 61 }, asOf: '2026-12-05T10:00:00Z' });
  assert.deepEqual(reportCardRowFor([{ copy: a }, { copy: b }], '1500101').row, { MP1: 90, MP2: 84 });
  const c = copyOf('15001/04', [{ sis: '1500102', grades: { MP1: 62 } }], '2026-12-05T11:00:00Z');
  assert.equal(reportCardRowFor([{ copy: a }, { copy: c }], '1500102'), null, 'two different MP1s: no row');
  assert.equal(reportCardRowFor([{ copy: a }], '1500199'), null);
  assert.equal(reportCardRowFor([{ copy: a }], ''), null);
  assert.equal(parseTeamsReportCardCopy('{"version":0}'), null);
});
