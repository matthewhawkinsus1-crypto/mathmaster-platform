// GRADE EXPORT TAKES ITS GRADEBOOK WORD FROM THE DISTRICT
// (src/platform/gradeTransfer/gradeExportDistrict.js; the Grade Export screen;
// docs/handoffs/lanes/connectors-rostering.md, "Next", item 3, the part that
// can be built today).
//
// Proven here:
//   - for the current district the word is "TEAMS": its zip and its manifest
//     are byte for byte what Grade Export made before;
//   - for a made-up district, the manifest says its own word and no "TEAMS"
//     is in the zip; its files are still the TEAMS import file (the district's
//     writer is not wired: "Needs the lead");
//   - a district with no name for its gradebook gets a plain word;
//   - the screen hands the package the district's words, for a new export and
//     for a copy, and every sentence of the Files view that named the
//     gradebook takes the district's word. What still says TEAMS is the sync
//     tabs' titles and the two sentences that wait for the lead;
//   - the words module reads the profile and not the connector catalog, which
//     would grow the teacher's first load.

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { gradeExportDistrict } from '../../src/platform/gradeTransfer/gradeExportDistrict.js';
import { packageManifest, teamsCsv, transferPackagePath } from '../../src/platform/gradeTransfer/gradeTransferModel.js';
import { buildGradebookZip } from '../../src/platform/gradeTransfer/gradeTransferPackage.js';
import { NAMES, packageUnits, zipEntries } from './helpers/gradePackageFixtures.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SCREEN = 'src/components/teacher/GradeTransferCenter.jsx';
const screen = () => executableSource(readFileSync(path.join(repo, SCREEN), 'utf8'));

const FILE_DISTRICT = buildDistrictProfile('made-up-district', { name: 'Made-up District', shortName: 'Made-up', state: 'TX', gradebook: { adapter: 'csv-export', name: 'Skylight' } });
const NO_GRADEBOOK = buildDistrictProfile('made-up-none', { name: 'Made-up None', shortName: 'None', state: 'TX' });

test('the current district: the word TEAMS, so its zip and manifest are exactly what they were', () => {
  const current = gradeExportDistrict();
  const units = packageUnits();
  assert.equal(current.words.gradebook, resolveDistrictProfile().gradebook.name);
  assert.equal(current.words.gradebook, 'TEAMS');
  assert.equal(packageManifest(units, current.words), packageManifest(units));
  assert.deepEqual(buildGradebookZip(units, current), buildGradebookZip(units), 'byte for byte the zip Grade Export made before');
  assert.match(packageManifest(units, current.words), /TEAMS “Overwrite existing grades\?”: NO/);
});

test('a made-up district: its word in the manifest, and no TEAMS anywhere in the zip; its files are still the TEAMS import file', () => {
  const district = gradeExportDistrict(FILE_DISTRICT);
  assert.equal(district.words.gradebook, 'Skylight');
  const units = packageUnits();
  const zip = zipEntries(buildGradebookZip(units, district));
  assert.deepEqual([...zip.keys()], ['MANIFEST.txt', ...units.map(transferPackagePath)]);
  [...zip.values()].forEach((body) => assert.doesNotMatch(body, /TEAMS/));
  const manifest = zip.get('MANIFEST.txt');
  assert.match(manifest, /Excused\/no numeric Skylight row: 0/);
  assert.match(manifest, /Skylight “Overwrite existing grades\?”: NO/);
  // The district's own writer is not wired (gradeExportDistrict.js, "Needs the lead"): the files are as they always were.
  units.forEach((unit) => assert.equal(zip.get(transferPackagePath(unit)), teamsCsv(unit.rows)));
  [...zip.values()].forEach((body) => NAMES.forEach((value) => assert.ok(!body.includes(value), `${value} is in no file`)));
});

test('a district with no name for its gradebook gets a plain word', () => {
  const unnamed = buildDistrictProfile('made-up-unnamed', { name: 'Made-up Unnamed', shortName: 'Unnamed', state: 'TX', gradebook: { adapter: 'csv-export' } });
  assert.equal(gradeExportDistrict(unnamed).words.gradebook, 'Gradebook');
});

test('a corrected district ID is told in the district\'s word', () => {
  const units = packageUnits().map((unit, index) => (index === 0 ? { ...unit, reidentified: [{ previousSisStudentId: '111111', sisStudentId: '222222' }] } : unit));
  assert.match(packageManifest(units, gradeExportDistrict(FILE_DISTRICT).words), /stays in Skylight until it is removed there\./);
  assert.match(packageManifest(units), /stays in TEAMS until it is removed there\./);
});

test('a district with no gradebook gets the package as it always was, with a plain word', () => {
  const none = gradeExportDistrict(NO_GRADEBOOK);
  assert.deepEqual(Object.keys(none), ['words']);
  assert.equal(none.words.gradebook, 'Gradebook');
  const units = packageUnits();
  const zip = zipEntries(buildGradebookZip(units, none));
  units.forEach((unit) => assert.equal(zip.get(transferPackagePath(unit)), teamsCsv(unit.rows)));
});

test('the screen hands the package the district\'s words, for a new export and for a copy of the last file', () => {
  const source = screen();
  assert.match(source, /const EXPORT_DISTRICT = gradeExportDistrict\(\);/);
  assert.match(source, /const EXPORT_WORDS = EXPORT_DISTRICT\.words;/);
  const zips = source.match(/buildGradebookZip\([^)]*\)/g);
  assert.deepEqual(zips, ['buildGradebookZip(plan.packageUnits, EXPORT_DISTRICT)', 'buildGradebookZip(copies, EXPORT_DISTRICT)']);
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

test('what still says TEAMS on the screen: the sync tabs\' titles, and the two sentences waiting for the lead', () => {
  const lines = screen().split('\n').filter((line) => line.includes('TEAMS')).map((line) => line.trim());
  assert.equal(lines.length, 4, lines.join('\n'));
  assert.ok(lines[0].startsWith('const TEAMS_VIEW_TITLE = '));
  assert.ok(lines[1].includes("{TEAMS_VIEW_TITLE[view] || 'TEAMS'}"));
  assert.ok(lines.slice(2).every((line) => line.includes('Final grades as Frontline TEAMS files')));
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

test('the words come from the district profile, not the connector catalog, which would grow the teacher\'s first load', () => {
  const source = executableSource(readFileSync(path.join(repo, 'src/platform/gradeTransfer/gradeExportDistrict.js'), 'utf8'));
  assert.deepEqual(source.match(/^import .*$/gm), ["import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';"]);
});
