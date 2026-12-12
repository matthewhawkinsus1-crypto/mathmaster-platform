// THE DATA MAP (docs/commercial/data-map.md, scripts/lib/districtDataMap.mjs,
// scripts/lib/districtDataMapNotes.mjs): a district's privacy review reads
// it, so it must not fall behind the code.
//
//   - every collection of the tenancy inventory is on the page, and nothing
//     that is gone from the inventory is still on it;
//   - the checked-in page is exactly what the generator writes today;
//   - no platform collection is said to hold a student's data: a platform
//     collection is in no district's export or deletion, so student data
//     there could never be handed back or deleted.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DATA_MAP_FILE, dataMapProblems, dataMapRows, renderDataMap } from '../../scripts/lib/districtDataMap.mjs';
import { COLLECTION_DATA_NOTES, DEFAULT_DISTRICT_RETENTION, RETENTION_NOTES, STUDENT_DATA_KINDS } from '../../scripts/lib/districtDataMapNotes.mjs';
import { planDistrictExport } from '../../scripts/lib/districtExport.mjs';
import { TENANCY_COLLECTIONS } from './tenancy/tenancyInventory.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const page = () => fs.readFileSync(path.join(repoRoot, DATA_MAP_FILE), 'utf8');
const { [Object.keys(TENANCY_COLLECTIONS)[0]]: _dropped, ...inventoryWithoutOne } = TENANCY_COLLECTIONS;
const { grades: _note, ...notesWithoutGrades } = COLLECTION_DATA_NOTES;

test('every collection of the tenancy inventory has an entry, and no entry is left for a collection that is gone', () => {
  assert.deepEqual(dataMapProblems(), []);
  assert.deepEqual(Object.keys(COLLECTION_DATA_NOTES).sort(), Object.keys(TENANCY_COLLECTIONS).sort());
  // A collection added to the inventory with no entry is named, and the page cannot be made without it.
  const added = { ...TENANCY_COLLECTIONS, brandNewCollection: 'district' };
  assert.match(dataMapProblems({ collections: added }).join('\n'), /"brandNewCollection" is in the tenancy inventory and has no entry/);
  assert.throws(() => renderDataMap({ collections: added }), /brandNewCollection/);
  assert.match(dataMapProblems({ notes: notesWithoutGrades }).join('\n'), /"grades" is in the tenancy inventory and has no entry/);
  // An entry for a collection the inventory no longer lists is named too.
  assert.match(dataMapProblems({ collections: inventoryWithoutOne }).join('\n'), new RegExp(`"${Object.keys(TENANCY_COLLECTIONS)[0]}" has an entry .* and is not in the tenancy inventory`));
  assert.match(dataMapProblems({ retention: { ...RETENTION_NOTES, goneCollection: 'x' } }).join('\n'), /"goneCollection" has a retention note/);
});

test('every entry says what a record is, what its id is, and which kinds of student data it holds', () => {
  Object.entries(COLLECTION_DATA_NOTES).forEach(([name, note]) => {
    assert.ok(note.holds.length >= 20 && note.keyedBy.length >= 2, name);
    assert.ok(note.studentData.every((kind) => STUDENT_DATA_KINDS.includes(kind)), name);
    assert.equal(typeof note.confirmed, 'boolean', name);
    assert.doesNotMatch(`${note.holds}${note.keyedBy}${note.other}`, /[–—]/, `${name}: no dashes in text a district reads`);
  });
  const broken = (change, expected) => assert.match(dataMapProblems({ notes: { ...COLLECTION_DATA_NOTES, grades: { ...COLLECTION_DATA_NOTES.grades, ...change } } }).join('\n'), expected);
  broken({ holds: '' }, /"grades": the entry must say what a document holds/);
  broken({ studentData: ['name', 'address'] }, /"grades": studentData must be a list of/);
  broken({ studentData: ['name', 'name'] }, /"grades": studentData repeats/);
  broken({ confirmed: 'yes' }, /"grades": the entry needs/);
  // The records everyone would expect to hold student data say so.
  assert.deepEqual(COLLECTION_DATA_NOTES.grades.studentData, ['name', 'ids', 'work', 'grades']);
  ['studentCredentials', 'studentDirectory', 'examSubmissions', 'familyMessages', 'disciplineIncidents', 'grades/responseDetail'].forEach((name) => assert.ok(COLLECTION_DATA_NOTES[name].studentData.length > 0, name));
});

test('no platform collection is said to hold a student\'s data, and a platform collection is in no export', () => {
  const rows = dataMapRows();
  const platform = rows.filter((row) => row.scope === 'platform');
  assert.ok(platform.length >= 10);
  platform.forEach((row) => assert.deepEqual([row.studentData, row.inExport], [[], false], row.collection));
  const notes = { ...COLLECTION_DATA_NOTES, pathQuestionBank: { ...COLLECTION_DATA_NOTES.pathQuestionBank, studentData: ['ids'] } };
  assert.match(dataMapProblems({ notes }).join('\n'), /"pathQuestionBank" is a platform collection and its entry says it holds student data \(ids\)/);
  // The map's "in a district's export" is the export's own plan.
  const plan = planDistrictExport({ district: 'any-district' });
  const read = new Set(plan.read.flatMap((entry) => [entry.collection, ...entry.subcollections]));
  rows.forEach((row) => assert.equal(read.has(row.collection), row.inExport, row.collection));
});

test('the checked-in page is what the generator writes today, with a row for every collection', () => {
  assert.equal(page(), renderDataMap(), `${DATA_MAP_FILE} is out of date. Run: node scripts/generate-district-data-map.mjs`);
  const text = page();
  Object.keys(TENANCY_COLLECTIONS).forEach((name) => {
    const rows = text.split('\n').filter((line) => line.startsWith(`| \`${name}\``));
    assert.equal(rows.length, 1, `${name} has one row`);
    assert.ok(rows[0].includes(COLLECTION_DATA_NOTES[name].holds.replace(/\|/g, '\\|')), name);
  });
  const rows = dataMapRows();
  assert.match(text, new RegExp(`\\*\\*${rows.length} collections\\*\\* in all: \\*\\*${rows.filter((row) => row.inExport).length} belong to a district\\*\\* and \\*\\*${rows.filter((row) => !row.inExport).length} belong to the platform\\*\\*`));
  // A retention note the code gives is on the row; every other district row says there is no expiry.
  assert.ok(text.split('\n').find((line) => line.startsWith('| `presence`')).includes(RETENTION_NOTES.presence));
  assert.ok(text.split('\n').find((line) => line.startsWith('| `grades` ')).includes(DEFAULT_DISTRICT_RETENTION));
  assert.doesNotMatch(text, /[–—]/);
});

test('the generator\'s --check passes on the checked-in page and takes no other argument', () => {
  const run = (args) => spawnSync(process.execPath, ['scripts/generate-district-data-map.mjs', ...args], { cwd: repoRoot, encoding: 'utf8' });
  const check = run(['--check']);
  assert.equal(check.status, 0, check.stderr);
  assert.match(check.stdout, /up to date/);
  assert.equal(run(['--write-somewhere']).status, 2);
  assert.equal(run(['--page', 'x']).status, 2, '--page is for --check only: the script writes one file');
  // A copy of the page that has fallen behind is caught.
  const stale = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'data-map-test-')), 'data-map.md');
  fs.writeFileSync(stale, page().replace('| `grades` |', '| `grades` | (edited by hand)'));
  const behind = run(['--check', '--page', stale]);
  assert.equal(behind.status, 1);
  assert.match(behind.stderr, /out of date/);
  fs.rmSync(path.dirname(stale), { recursive: true, force: true });
  assert.equal(page(), renderDataMap(), 'the check wrote nothing');
});
