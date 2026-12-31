// GRADE EXPORT WRITES THE DISTRICT'S FILES, IN THE DISTRICT'S WORDS
// (src/platform/gradeTransfer/gradeExportDistrict.js; the Grade Export screen;
// docs/handoffs/lanes/connectors-rostering.md, "Next", items 2 and 3, and
// "Needs the lead", item 12, decided by the lead 2026-12-10).
//
// Proven here:
//   - the current district downloads byte for byte what it downloaded before:
//     the TEAMS import file in every file, the manifest it always had, the
//     word "TEAMS";
//   - a made-up district on the file export downloads its own format (its
//     header row, its layout), its word in the manifest, and no "TEAMS" and
//     no name anywhere in the zip;
//   - a district with no name for its gradebook gets a plain word; one whose
//     gradebook makes no files gets the package as it always was;
//   - the screen fetches the district's writer before it records or
//     downloads anything, for a new export and for a copy of the last file,
//     and every sentence of the Files view that named the gradebook takes the
//     district's word. What still says TEAMS: the sync tabs' titles and the two
//     sentences that are TEAMS's own (the lead, 2026-12-10);
//   - the words module reads only the profile, and the connector catalog is
//     fetched with a dynamic import: nothing is added to a first load.

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { gradeExportWords, gradeExportWriter } from '../../src/platform/gradeTransfer/gradeExportDistrict.js';
import { packageManifest, teamsCsv, transferPackagePath } from '../../src/platform/gradeTransfer/gradeTransferModel.js';
import { buildGradebookZip } from '../../src/platform/gradeTransfer/gradeTransferPackage.js';
import { NAMES, packageUnits, zipEntries } from './helpers/gradePackageFixtures.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SCREEN = 'src/components/teacher/GradeTransferCenter.jsx';
const screen = () => executableSource(readFileSync(path.join(repo, SCREEN), 'utf8'));
/** What the screen hands the package: the district's writer and words. */
const exportOptions = async (profile) => ({ fileText: await gradeExportWriter(profile), words: gradeExportWords(profile) });

const FILE_DISTRICT = buildDistrictProfile('made-up-district', { name: 'Made-up District', shortName: 'Made-up', state: 'TX', gradebook: { adapter: 'csv-export', name: 'Skylight' } });
const NO_GRADEBOOK = buildDistrictProfile('made-up-none', { name: 'Made-up None', shortName: 'None', state: 'TX', gradebook: { adapter: 'none' } });

test('the current district downloads byte for byte what it downloaded before: the TEAMS import file, the same manifest, the word TEAMS', async () => {
  const units = packageUnits();
  const options = await exportOptions();
  assert.equal(options.words.gradebook, resolveDistrictProfile().gradebook.name);
  assert.equal(options.words.gradebook, 'TEAMS');
  units.forEach((unit) => assert.equal(options.fileText(unit.rows), teamsCsv(unit.rows)));
  assert.equal(packageManifest(units, options.words), packageManifest(units));
  // buildGradebookZip(units) with nothing given is the package exactly as Grade Export made it before.
  assert.deepEqual(buildGradebookZip(units, options), buildGradebookZip(units), 'the zip, byte for byte');
  assert.match(packageManifest(units, options.words), /TEAMS “Overwrite existing grades\?”: NO/);
});

test('a made-up district on the file export downloads its own format, its word, and no TEAMS and no name anywhere in the zip', async () => {
  const units = packageUnits();
  const options = await exportOptions(FILE_DISTRICT);
  assert.equal(options.words.gradebook, 'Skylight');
  const zip = zipEntries(buildGradebookZip(units, options));
  assert.deepEqual([...zip.keys()], ['MANIFEST.txt', ...units.map(transferPackagePath)]);
  [...zip.values()].forEach((body) => assert.doesNotMatch(body, /TEAMS/));
  assert.match(zip.get('MANIFEST.txt'), /Skylight “Overwrite existing grades\?”: NO/);
  units.forEach((unit) => {
    const body = zip.get(transferPackagePath(unit));
    assert.ok(body.startsWith('Student ID,Grade\r\n'), `${transferPackagePath(unit)} has the district's header row`);
    assert.equal(body.slice('Student ID,Grade\r\n'.length), teamsCsv(unit.rows), 'and the same rows');
  });
  [...zip.values()].forEach((body) => NAMES.forEach((value) => assert.ok(!body.includes(value), `${value} is in no file`)));
});

test('a district with no name for its gradebook gets a plain word', () => {
  const unnamed = buildDistrictProfile('made-up-unnamed', { name: 'Made-up Unnamed', shortName: 'Unnamed', state: 'TX', gradebook: { adapter: 'csv-export' } });
  assert.equal(gradeExportWords(unnamed).gradebook, 'Gradebook');
});

test('a corrected district ID is told in the district\'s word', () => {
  const units = packageUnits().map((unit, index) => (index === 0 ? { ...unit, reidentified: [{ previousSisStudentId: '111111', sisStudentId: '222222' }] } : unit));
  assert.match(packageManifest(units, gradeExportWords(FILE_DISTRICT)), /stays in Skylight until it is removed there\./);
  assert.match(packageManifest(units), /stays in TEAMS until it is removed there\./);
});

test('a district whose gradebook makes no files gets the package as it always was, with a plain word', async () => {
  const options = await exportOptions(NO_GRADEBOOK);
  assert.equal(options.fileText, undefined);
  assert.equal(options.words.gradebook, 'Gradebook');
  const units = packageUnits();
  const zip = zipEntries(buildGradebookZip(units, options));
  units.forEach((unit) => assert.equal(zip.get(transferPackagePath(unit)), teamsCsv(unit.rows)));
});

test('the screen fetches the district\'s writer before it records or downloads anything, and hands it and the words to the package', () => {
  const source = screen();
  assert.match(source, /^const EXPORT_WORDS = gradeExportWords\(\);$/m);
  const runExport = source.slice(source.indexOf('const runExport = async () => {'), source.indexOf('const downloadAgain = async'));
  const writer = runExport.indexOf('const fileText = await gradeExportWriter();');
  assert.ok(writer > 0, 'a new export fetches the writer');
  assert.ok(writer < runExport.indexOf('persistTransferSnapshot('), 'before any export is recorded');
  assert.match(runExport, /download\(buildGradebookZip\(plan\.packageUnits, \{ fileText, words: EXPORT_WORDS \}\)/);
  const again = source.slice(source.indexOf('const downloadAgain = async'), source.indexOf('const markUploaded'));
  assert.ok(again.indexOf('fileText = await gradeExportWriter();') > 0 && again.indexOf('fileText = await gradeExportWriter();') < again.indexOf('download('), 'a copy fetches it before it downloads');
  assert.match(again, /download\(buildGradebookZip\(copies, \{ fileText, words: EXPORT_WORDS \}\)/);
  assert.match(again, /catch \(error\) \{\s*setMessage\(\{ tone: 'danger', text: `The copy could not be made: \$\{error\.message\}` \}\);\s*return;/);
  assert.equal((source.match(/buildGradebookZip\(/g) || []).length, 2, 'no other way to a zip');
});

test('every sentence of the Files view that named the gradebook takes the district\'s word', () => {
  const source = screen();
  [
    /Mark it uploaded after it is in \$\{EXPORT_WORDS\.gradebook\} — you can export it again/,
    /stay exactly where they are\. \{EXPORT_WORDS\.gradebook\} files use this digits-only district number/,
    /\{EXPORT_WORDS\.gradebook\} files use each student&apos;s district ID, never their MathMaster ID\./,
    /<dt>In \{EXPORT_WORDS\.gradebook\}<\/dt>/,
    /A grade \{EXPORT_WORDS\.gradebook\} already accepted under the old ID stays there until you remove it in \{EXPORT_WORDS\.gradebook\}\./,
    /\{EXPORT_WORDS\.gradebook\} files contain only the verified numeric district student ID and grade\./,
  ].forEach((sentence) => assert.match(source, sentence));
});

test('what still says TEAMS on the screen: the sync tabs\' titles, and the two sentences that are TEAMS\'s own', () => {
  const lines = screen().split('\n').filter((line) => line.includes('TEAMS')).map((line) => line.trim());
  assert.equal(lines.length, 4, lines.join('\n'));
  assert.ok(lines[0].startsWith('const TEAMS_VIEW_TITLE = '));
  assert.ok(lines[1].includes("{TEAMS_VIEW_TITLE[view] || 'TEAMS'}"));
  assert.ok(lines.slice(2).every((line) => line.includes(`{HAS_SYNC ? "Final grades as files for the district's gradebook (TEAMS format)" : 'Final grades as CSV files'}: one folder per lesson`)));
});

test('the words come from the profile alone, and the connector catalog is fetched only when a file is made', () => {
  const source = executableSource(readFileSync(path.join(repo, 'src/platform/gradeTransfer/gradeExportDistrict.js'), 'utf8'));
  assert.deepEqual(source.match(/^import .*$/gm), ["import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';"]);
  assert.match(source, /await import\('\.\.\/\.\.\/\.\.\/functions\/shared\/districtConnectorCatalog\.mjs'\)/);
});

test('the district\'s writer and words are loaded only by the Grade Export screen, which is loaded lazily', () => {
  const importers = [];
  const walk = (dir) => readdirSync(path.join(repo, dir), { withFileTypes: true }).forEach((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(js|jsx|mjs)$/.test(entry.name) && /gradeExportDistrict(\.js)?['"]/.test(readFileSync(path.join(repo, file), 'utf8'))) importers.push(file);
  });
  walk('src');
  assert.deepEqual(importers, [SCREEN]);
  assert.match(readFileSync(path.join(repo, 'src/app/lazyScreens.js'), 'utf8'), /GradeTransferCenter = lazy\(\(\) => import\('\.\.\/components\/teacher\/GradeTransferCenter\.jsx'\)\)/);
});
