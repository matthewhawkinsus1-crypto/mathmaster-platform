// THE FILE-EXPORT GRADEBOOK CONNECTOR (`csv-export`): the second filling of
// the gradebook slot (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md,
// section 2; priorities item 20).
//
// A district with no gradebook system, or with one MathMaster has no
// connector for yet, gets grade files a person carries. The connector is
// honest about that: it writes into nothing and reads nothing back, so every
// feature that needs a write, a read-back, attendance or an email is refused
// for it.
//
//   - it is registered, and it is OFF for the current district;
//   - a made-up district whose profile names it validates;
//   - each operation answers as the slot's contract says;
//   - the file it writes is the TEAMS import file with a header row: with
//     the header off the two are equal byte for byte.
//
// Not here, because it is not built: the Grade Export screen does not ask the
// district's connector for its writer yet (the design document, section 2.4).

import assert from 'node:assert/strict';
import test from 'node:test';
import { CONNECTOR_SLOTS } from '../../functions/shared/districtConnectors.mjs';
import {
  BUILT_IN_CONNECTORS, CSV_EXPORT_GRADEBOOK_ADAPTER, createBuiltInConnectorRegistry, districtConnector, districtConnectors, districtFeatureAvailable,
} from '../../functions/shared/districtConnectorCatalog.mjs';
import {
  DISTRICT_FEATURES, DISTRICT_SLOT_IDS, NO_CONNECTOR, PLATFORM_DEFAULT_PROFILE, buildDistrictProfile, mergeDistrictProfile, resolveDistrictProfile,
} from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import * as gradeExportFile from '../../functions/shared/gradeExportFile.mjs';
import { teamsImportCsv } from '../../functions/shared/teamsImportFile.mjs';

const {
  DEFAULT_GRADE_FILE_LAYOUT, GRADE_FILE_COLUMNS, GradeFileError, gradeFile, gradeFileLayout, gradeFileLayoutProblems, gradeFileText,
} = gradeExportFile;

const districtWith = (overrides) => buildDistrictProfile('made-up-district', overrides);
const csvDistrict = (gradebook = {}, rest = {}) => districtWith({ ...rest, gradebook: { adapter: CSV_EXPORT_GRADEBOOK_ADAPTER, ...gradebook } });
const connector = () => districtConnectors.get('gradebook', CSV_EXPORT_GRADEBOOK_ADAPTER);
const ROWS = Object.freeze([{ sisStudentId: '1500123', grade: 92 }, { sisStudentId: '0042', grade: 0 }, { sisStudentId: '7', grade: 100 }]);

/* ------------------------------------------------------------ registration */

test('the file export is registered in the gradebook slot, and in no other', () => {
  assert.equal(CSV_EXPORT_GRADEBOOK_ADAPTER, 'csv-export');
  assert.ok(districtConnectors.ids('gradebook').includes('csv-export'));
  assert.ok(BUILT_IN_CONNECTORS.some((entry) => entry.slot === 'gradebook' && entry.id === 'csv-export'));
  for (const slot of DISTRICT_SLOT_IDS.filter((id) => id !== 'gradebook')) {
    assert.equal(districtConnectors.ids(slot).includes('csv-export'), false, `${slot} has no file export`);
    assert.throws(() => districtConnectors.get(slot, 'csv-export'), /No \w+ connector "csv-export" is registered/);
  }
  // A second registration would replace the first without a word: it is refused.
  assert.throws(() => createBuiltInConnectorRegistry().register({ ...BUILT_IN_CONNECTORS.find((entry) => entry.id === 'csv-export') }), /already registered/);
});

test('it says honestly what it is: files a person carries, with no write, no read-back, no attendance and no email', () => {
  const { capabilities, supports, label } = connector();
  assert.equal(capabilities.transport, 'file');
  assert.equal(capabilities.gradeFiles, true, 'the one thing it does');
  for (const name of ['gradePassback', 'gradeReadback', 'attendanceRead', 'familyEmail']) assert.equal(capabilities[name], false, name);
  assert.deepEqual(Object.keys(capabilities).sort(), Object.keys(CONNECTOR_SLOTS.gradebook.capabilities).sort(), 'it answers every question the slot asks, and no other');
  assert.deepEqual(supports, [], 'it carries none of the features that need one of those');
  assert.doesNotMatch(label, /TEAMS|Frontline/i, 'it is not one vendor\'s');
});

test('it is off for the current district, and a new district gets it until its profile names another gradebook', () => {
  assert.equal(districtConnector('gradebook').id, 'frontline-teams');
  // The owner's decision 8 (decision log, section 7; accepted 2026-12-10).
  assert.equal(PLATFORM_DEFAULT_PROFILE.gradebook.adapter, 'csv-export');
  for (const [id, overrides] of Object.entries(DISTRICT_PROFILE_DATA)) assert.notEqual(overrides.gradebook?.adapter, 'csv-export', `${id} names its own gradebook`);
  assert.equal(districtConnectors.forDistrict('gradebook', districtWith({})).id, 'csv-export');
  assert.equal(districtConnectors.forDistrict('gradebook', districtWith({ gradebook: { adapter: NO_CONNECTOR } })).id, NO_CONNECTOR, 'a district may still say it has none');
});

test('the current district\'s resolved profile is exactly what it was under the old default, field for field', () => {
  // The platform default as it was before the owner's decision 8: no gradebook.
  const oldDefault = { ...PLATFORM_DEFAULT_PROFILE, gradebook: { ...PLATFORM_DEFAULT_PROFILE.gradebook, adapter: NO_CONNECTOR } };
  const { id, ...now } = resolveDistrictProfile();
  assert.deepEqual(now, mergeDistrictProfile(DISTRICT_PROFILE_DATA[id], oldDefault));
  assert.deepEqual(now, mergeDistrictProfile(DISTRICT_PROFILE_DATA[id]));
});

test('a new district on the default gradebook has every gradebook feature off, and is refused each one it switches on', () => {
  const fresh = districtWith({});
  ['gradebookSync', 'studentGradebookView', 'attendanceMirror', 'failureNotices'].forEach((feature) => {
    assert.equal(fresh.features[feature], false, `${feature} is off`);
    assert.equal(districtFeatureAvailable(feature, fresh), false, `${feature} is not available`);
    assert.throws(() => districtConnectors.validateDistrict(districtWith({ features: { [feature]: true } })), /does not fit the registered connectors/, `${feature} switched on is refused`);
  });
});

/* ------------------------------------------------------- a district's profile */

test('a made-up district whose profile names it validates: with no layout of its own, and with one', () => {
  const plain = csvDistrict();
  assert.deepEqual(districtConnectors.districtProblems(plain), []);
  assert.doesNotThrow(() => districtConnectors.validateDistrict(plain));
  assert.equal(districtConnectors.forDistrict('gradebook', plain).id, 'csv-export');
  assert.equal(plain.gradebook.capabilities, null, 'no layout stored: the default');

  const own = csvDistrict({ name: 'Gradebook Plus', capabilities: { header: false, columns: ['grade', 'studentId'], delimiter: 'semicolon', labels: { grade: 'Score' } } });
  assert.deepEqual(districtConnectors.districtProblems(own), []);
  // With the discipline tracker on, which needs no connector, and nothing that needs a gradebook.
  assert.deepEqual(districtConnectors.districtProblems(csvDistrict({}, { features: { disciplineTracker: true } })), []);
});

test('its section is checked by the connector: a layout it does not know, an address or an attendance table is refused', () => {
  const problems = (gradebook) => districtConnectors.districtProblems(csvDistrict(gradebook)).join(' ');
  assert.match(problems({ capabilities: { provisional: 'none' } }), /gradebook\.capabilities: provisional is not a grade file option/, 'another connector\'s facts are not its own');
  assert.match(problems({ capabilities: { header: 'yes' } }), /gradebook\.capabilities: header must be true or false/);
  assert.match(problems({ capabilities: { delimiter: 'tab' } }), /delimiter must be one of: comma, semicolon/);
  assert.match(problems({ capabilities: { columns: ['studentId'] } }), /columns must list each of studentId and grade once/);
  assert.match(problems({ capabilities: { columns: ['studentId', 'grade', 'name'] } }), /columns must list each of studentId and grade once/);
  assert.match(problems({ capabilities: { labels: { studentName: 'Name' } } }), /labels\.studentName is not a column/);
  assert.match(problems({ capabilities: { labels: { grade: '=SUM(A1)' } } }), /would read it as a formula/);
  assert.match(problems({ capabilities: { labels: { grade: 'Two\nlines' } } }), /labels\.grade must be text of 1 to 40 characters on one line/);
  assert.match(problems({ origin: 'https://gradebook.example.org' }), /gradebook\.origin must be empty for the csv-export connector/);
  assert.match(problems({ attendanceCodes: { ABS: { kind: 'absentUnexcused', label: 'Absent' } } }), /gradebook\.attendanceCodes must be empty for the csv-export connector/);
  assert.throws(() => districtConnectors.validateDistrict(csvDistrict({ capabilities: { header: 'yes' } })), /does not fit the registered connectors/);
});

/* ----------------------------------------- features that need what it lacks */

test('every feature that needs a gradebook write, a read-back, attendance or an email is refused for a district on the file export', () => {
  const gradebookFeatures = Object.entries(DISTRICT_FEATURES).filter(([, { requires }]) => requires === 'gradebook').map(([feature]) => feature);
  assert.deepEqual(gradebookFeatures.sort(), ['attendanceMirror', 'failureNotices', 'gradebookSync', 'studentGradebookView']);
  for (const feature of gradebookFeatures) {
    const profile = csvDistrict({}, { features: { [feature]: true } });
    assert.equal(districtConnectors.featureAvailable(feature, profile), false, `${feature}: switched on, and still not there`);
    assert.match(districtConnectors.districtProblems(profile).join(' '), new RegExp(`features\\.${feature} is on, but the gradebook connector "csv-export" does not support it`));
    assert.throws(() => districtConnectors.validateDistrict(profile), /does not fit the registered connectors/, `${feature}: the profile is refused`);
    // The same switch is carried for the current district, whose gradebook can do it.
    assert.equal(districtConnectors.featureAvailable(feature, resolveDistrictProfile()), true, `${feature} stays for the current district`);
  }
  // What needs no gradebook is untouched.
  assert.equal(districtConnectors.featureAvailable('disciplineTracker', csvDistrict({}, { features: { disciplineTracker: true } })), true);
});

/* ------------------------------------------------------------- operations */

test('each operation the slot\'s contract lists is there and answers as the contract says', async () => {
  const { operations } = connector();
  assert.deepEqual(Object.keys(operations).sort(), Object.keys(CONNECTOR_SLOTS.gradebook.operations).sort());

  // Attendance: a file export reads none, so its code table is empty whatever a district's section holds.
  assert.deepEqual(operations.attendanceCodes(), {});
  assert.deepEqual(operations.attendanceCodes(resolveDistrictProfile().gradebook), {}, 'another connector\'s table is not its own');
  assert.ok(Object.isFrozen(operations.attendanceCodes()));

  // Its own code: the file writer, the same module and not a copy.
  const loaded = await operations.load();
  assert.equal(loaded.file.gradeFile, gradeFile);
  assert.equal(loaded.file.gradeFileLayout, gradeFileLayout);
});

test('its grade file is written in the layout of the district it is asked about, and a section that is not its own is refused', () => {
  const { operations } = connector();
  assert.deepEqual(operations.gradeFile(ROWS, csvDistrict().gradebook), gradeFile(ROWS, DEFAULT_GRADE_FILE_LAYOUT));
  assert.equal(operations.gradeFile(ROWS, csvDistrict().gradebook).text, 'Student ID,Grade\r\n1500123,92\r\n0042,0\r\n7,100\r\n');
  const own = csvDistrict({ capabilities: { header: false, columns: ['grade', 'studentId'], delimiter: 'semicolon' } }).gradebook;
  assert.deepEqual(operations.gradeFile(ROWS.slice(0, 2), own), { text: '92;1500123\r\n0;0042\r\n', extension: 'csv', mediaType: 'text/csv' }, 'another district, its own layout');
  assert.throws(() => operations.gradeFile([{ sisStudentId: 'S1', grade: 90 }], csvDistrict().gradebook), GradeFileError, 'a bad row is refused through the connector too');
  // The current district's gradebook is another connector: its facts are never read as a file layout.
  assert.throws(() => operations.gradeFile(ROWS), (error) => error instanceof GradeFileError && /not the file export/.test(error.message));
  assert.throws(() => operations.gradeFile(ROWS, resolveDistrictProfile().gradebook), GradeFileError);
  assert.throws(() => operations.gradeFile(ROWS, { ...PLATFORM_DEFAULT_PROFILE.gradebook, adapter: NO_CONNECTOR }), GradeFileError, 'nor "none"');
  // The platform's default gradebook is this connector: a new district's files are in the default layout.
  assert.equal(operations.gradeFile(ROWS, PLATFORM_DEFAULT_PROFILE.gradebook).text, 'Student ID,Grade\r\n1500123,92\r\n0042,0\r\n7,100\r\n');
});

/* ---------------------------------------------------------------- the file */

test('the file: a header row, then one line per student with the district number and the grade, and nothing else', () => {
  const file = gradeFile(ROWS);
  assert.deepEqual(file, { text: 'Student ID,Grade\r\n1500123,92\r\n0042,0\r\n7,100\r\n', extension: 'csv', mediaType: 'text/csv' });
  assert.ok(Object.isFrozen(file));
  assert.equal(gradeFileText(ROWS), file.text);
  assert.equal(gradeFileText([]), 'Student ID,Grade\r\n', 'no grades: the header alone');
  // A row may carry more than the file uses; none of it is written.
  const text = gradeFileText([{ sisStudentId: '1500123', grade: 92, studentId: 'account-key-9', name: 'Ada Lovelace', gradeVersion: 'v7' }]);
  assert.equal(text, 'Student ID,Grade\r\n1500123,92\r\n');
  assert.doesNotMatch(text, /Ada|Lovelace|account-key|v7/);
  assert.deepEqual(GRADE_FILE_COLUMNS, ['studentId', 'grade'], 'a name is not a column a district can ask for');
});

test('a district\'s layout changes the header, the order, the delimiter and the words, and only those', () => {
  assert.equal(gradeFileText(ROWS, gradeFileLayout({ header: false })), '1500123,92\r\n0042,0\r\n7,100\r\n');
  assert.equal(gradeFileText(ROWS.slice(0, 1), gradeFileLayout({ columns: ['grade', 'studentId'] })), 'Grade,Student ID\r\n92,1500123\r\n');
  assert.equal(gradeFileText(ROWS.slice(0, 1), gradeFileLayout({ delimiter: 'semicolon' })), 'Student ID;Grade\r\n1500123;92\r\n');
  assert.equal(gradeFileText(ROWS.slice(0, 1), gradeFileLayout({ labels: { studentId: 'student_number', grade: 'score' } })), 'student_number,score\r\n1500123,92\r\n');
  // A header word that holds the delimiter is quoted, so it stays one cell.
  assert.equal(gradeFileText([], gradeFileLayout({ labels: { grade: 'Grade, out of 100' } })), 'Student ID,"Grade, out of 100"\r\n');
  assert.equal(gradeFileText([], gradeFileLayout({ delimiter: 'semicolon', labels: { grade: 'Grade, out of 100' } })), 'Student ID;Grade, out of 100\r\n');
  assert.deepEqual(gradeFileLayout(null), DEFAULT_GRADE_FILE_LAYOUT);
  assert.deepEqual(gradeFileLayoutProblems(null), []);
  assert.deepEqual(gradeFileLayoutProblems('csv'), ['must be an object, or null for the default layout.']);
  assert.throws(() => gradeFileLayout({ header: 1, quote: '\'' }), (error) => error instanceof GradeFileError && error.problems.length === 2);
});

const BAD_ROWS = Object.freeze([
  ['a letter in the number', { sisStudentId: 'S1500123', grade: 90 }],
  ['a comma in the number', { sisStudentId: 'bad,id', grade: 90 }],
  ['no number', { sisStudentId: '', grade: 90 }],
  ['a number too long', { sisStudentId: '1'.repeat(21), grade: 90 }],
  ['a grade over 100', { sisStudentId: '123', grade: 101 }],
  ['a grade under 0', { sisStudentId: '123', grade: -1 }],
  ['a grade with a fraction', { sisStudentId: '123', grade: 89.5 }],
  ['a grade as text', { sisStudentId: '123', grade: '90' }],
  ['no grade', { sisStudentId: '123', grade: null }],
]);

test('a row that is not a district number and a whole grade from 0 to 100 is refused, and no file is written short', () => {
  for (const [what, row] of BAD_ROWS) {
    assert.throws(() => gradeFileText([row]), GradeFileError, what);
    assert.throws(() => gradeFileText([...ROWS, row]), GradeFileError, `${what}, after good rows`);
    assert.throws(() => gradeFile([row, ...ROWS]), GradeFileError, `${what}, before good rows`);
  }
  assert.throws(() => gradeFileText([null]), GradeFileError);
});

test('with the header off it is the TEAMS import file byte for byte, and the two refuse the same rows', () => {
  const headerOff = gradeFileLayout({ header: false });
  // Made-up grade lists of every size from none to forty, numbers with leading zeros among them.
  let seed = 20261210;
  const next = (below) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % below; };
  for (let size = 0; size <= 40; size += 1) {
    const rows = Array.from({ length: size }, () => ({ sisStudentId: `${'0'.repeat(next(3))}${1 + next(999999)}`, grade: next(101) }));
    assert.equal(gradeFileText(rows, headerOff), teamsImportCsv(rows), `${size} rows`);
  }
  assert.equal(gradeFileText(ROWS, headerOff), teamsImportCsv(ROWS));
  assert.equal(gradeFileText([{ sisStudentId: 42, grade: 7 }], headerOff), teamsImportCsv([{ sisStudentId: 42, grade: 7 }]), 'a number given as a number');
  for (const [what, row] of BAD_ROWS) {
    assert.throws(() => teamsImportCsv([row]), `the TEAMS file refuses ${what}`);
    assert.throws(() => gradeFileText([row], headerOff), `and so does this one`);
  }
  // The one place this writer is stricter: a number with a space at its end is refused here, where the TEAMS
  // writer would put the space in the file. Grade Export never hands either of them one.
  assert.throws(() => gradeFileText([{ sisStudentId: '123 ', grade: 90 }], headerOff), GradeFileError);
});
