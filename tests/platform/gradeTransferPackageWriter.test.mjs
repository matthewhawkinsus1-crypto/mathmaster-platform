// GRADE EXPORT'S PACKAGE TAKES THE DISTRICT'S FILE WRITER
// (src/platform/gradeTransfer/gradeTransferPackage.js buildGradebookZip;
// docs/handoffs/lanes/connectors-rostering.md, "Next", item 2).
//
// Proven here, on an invented class:
//   - with no writer given, every file in the zip is the TEAMS import file and
//     the manifest is the one Grade Export always wrote: the current
//     district's package does not change;
//   - given a made-up district's `csv-export` writer, the zip has the same
//     folders, the same file names and the same manifest, each file starts
//     with the district's header row and then carries exactly the TEAMS
//     file's rows, and no student's name or MathMaster account id is in any
//     file.
//
// What this does not change: the Grade Export screen does not yet hand the
// package a writer (Next, item 3), so nothing a teacher sees changes here.

import assert from 'node:assert/strict';
import test from 'node:test';

import { districtConnector } from '../../functions/shared/districtConnectorCatalog.mjs';
import { buildDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { packageManifest, teamsCsv, transferPackagePath } from '../../src/platform/gradeTransfer/gradeTransferModel.js';
import { buildGradebookZip } from '../../src/platform/gradeTransfer/gradeTransferPackage.js';
import { NAMES, packageUnits, zipEntries } from './helpers/gradePackageFixtures.mjs';

/** A made-up district on the file export, with the platform's default file layout. */
const FILE_DISTRICT = buildDistrictProfile('made-up-district', { name: 'Made-up District', shortName: 'Made-up', state: 'TX', gradebook: { adapter: 'csv-export' } });
const districtFileText = (profile) => (rows) => districtConnector('gradebook', profile).operations.gradeFile(rows, profile.gradebook).text;

test('the class makes a real package: four section files, one whole-assignment file, every one with both students', () => {
  const units = packageUnits();
  assert.equal(units.length, 5);
  units.forEach((unit) => assert.equal(unit.rows.length, 2, transferPackagePath(unit)));
});

test('with no writer given, each file is the TEAMS import file and the manifest is unchanged: the current district\'s zip is what it was', () => {
  const units = packageUnits();
  const zip = zipEntries(buildGradebookZip(units));
  assert.deepEqual([...zip.keys()], ['MANIFEST.txt', ...units.map(transferPackagePath)]);
  assert.equal(zip.get('MANIFEST.txt'), packageManifest(units));
  units.forEach((unit) => assert.equal(zip.get(transferPackagePath(unit)), teamsCsv(unit.rows), transferPackagePath(unit)));
  assert.deepEqual(buildGradebookZip(units), buildGradebookZip(units, { fileText: teamsCsv }), 'byte for byte the zip of the TEAMS writer');
});

test('given a made-up district\'s file-export writer: the same folders, file names and manifest, a header row, the same rows, and no name', () => {
  const units = packageUnits();
  const teams = zipEntries(buildGradebookZip(units));
  const files = zipEntries(buildGradebookZip(units, { fileText: districtFileText(FILE_DISTRICT) }));
  assert.deepEqual([...files.keys()], [...teams.keys()], 'the same folders and file names, in the same order');
  assert.equal(files.get('MANIFEST.txt'), teams.get('MANIFEST.txt'));
  units.forEach((unit) => {
    const name = transferPackagePath(unit);
    assert.ok(files.get(name).startsWith('Student ID,Grade\r\n'), `${name} starts with the header row`);
    assert.equal(files.get(name).slice('Student ID,Grade\r\n'.length), teams.get(name), `${name} carries the TEAMS file's rows`);
    assert.ok(files.get(name).includes('0444444,'), 'a district number keeps its leading zero');
  });
  [...files.values()].forEach((body) => NAMES.forEach((value) => assert.ok(!body.includes(value), `${value} is in no file`)));
});

test('a district\'s own layout reaches every file in the zip', () => {
  const units = packageUnits();
  const semicolons = buildDistrictProfile('made-up-semicolons', {
    name: 'Made-up Semicolons', shortName: 'Semicolons', state: 'TX',
    gradebook: { adapter: 'csv-export', capabilities: { delimiter: 'semicolon', columns: ['grade', 'studentId'], labels: { studentId: 'Local ID', grade: 'Score' } } },
  });
  const files = zipEntries(buildGradebookZip(units, { fileText: districtFileText(semicolons) }));
  units.forEach((unit) => {
    const lines = files.get(transferPackagePath(unit)).trim().split('\r\n');
    assert.equal(lines[0], 'Score;Local ID');
    assert.equal(lines.length, unit.rows.length + 1);
    lines.slice(1).forEach((line) => assert.match(line, /^\d{1,3};\d+$/));
  });
});
