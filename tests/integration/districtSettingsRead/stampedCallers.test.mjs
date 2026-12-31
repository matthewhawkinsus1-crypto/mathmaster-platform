// THE SETTINGS ACCESSOR WRITES ONLY WHAT THE STAMP GAVE ITS CALLER (functions/shared/sharedSettingsDocs.mjs is
// listed NOT_WIRED in tests/platform/districtStamping.test.mjs for this reason; the settings move, step 3).
//
// The three server writers of a shared settings document, run by their real code against the Firestore emulator
// with the dual write on, inside a district's request:
//   lib/disciplineFormBatch.js   the discipline form's last check   (disciplineForm, merge)
//   lib/familyMessageOutbox.js   the family-texting settings         (familyMessaging, merge)
//   lib/teamsNoticeOutbox.js     the TEAMS-notice switch             (teamsNotices, replace)
//
// The district stamp itself is stood in (this file's process only) by one that TAGS each record it is given, so
// both written documents, the district's copy and the shared one, are seen to carry what the stamp returned:
// a caller that handed the accessor its record without the stamp leaves the tag off, and fails here.
//
// Why stood in, and not the stamp turned on: neither place is one the stamp writes a district into. The shared
// documents are singletons (COLLECTIONS_NOT_STAMPED: disciplineStatus), and a district's copy lives under its
// own id (districts/{id}/status/{name}). With stamping on, the stamp returns these records as they are; the
// last test here shows it.
//
// EMULATOR ONLY: the seed refuses anything but the emulator and a demo- project.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FIELD, placeIsStamped, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { isEmulatorOnlyProject, seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-settings-read';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:district-settings-read:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));

// The stamp, stood in before any writer is loaded: every record it is given comes back tagged with the place.
const stampPath = functionsRequire.resolve('./lib/districtStamp.js');
const realStamp = functionsRequire('./lib/districtStamp.js');
const TAG = 'throughTheStamp';
let tagging = true;
const standIn = new Module(stampPath);
standIn.filename = stampPath;
standIn.loaded = true;
standIn.exports = {
  ...realStamp,
  districtStampFor: async (...args) => {
    const stamp = await realStamp.districtStampFor(...args);
    return (place, record) => {
      const stamped = stamp(place, record);
      return tagging ? { ...stamped, [TAG]: String(place?.path ?? place) } : stamped;
    };
  },
};
functionsRequire.cache[stampPath] = standIn;

const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'district-settings-stamped-callers-test'));
const { withRecordDistrict } = functionsRequire('./lib/districtRequest.js');
const { submitDisciplineForms } = functionsRequire('./lib/disciplineFormBatch.js');
const { saveMessagingSettings } = functionsRequire('./lib/familyMessageOutbox.js');
const { setTeamsNoticeSwitch } = functionsRequire('./lib/teamsNoticeOutbox.js');

const DISTRICT = 'district-s';
// The discipline batch posts to the REQUEST's district's form (jobs design, decision 4), so the made-up district
// has a profile here: the current district's, form included, since the form page stood in below is that form's.
standInDistrictProfilesForTest({ [DISTRICT]: { ...DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID], name: 'Stamped Callers District', shortName: 'Stamped S' } });
const asDistrict = (run) => withRecordDistrict('stampedCallersTest', run)({ data: { exists: true, data: () => ({ [DISTRICT_FIELD]: DISTRICT }) } });
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await run();
  } finally {
    restore();
  }
};
const DUAL = { readDistrictSettings: true, dualWriteDistrictSettings: true, requestDistrictFromAccount: true };
const valueAt = async (documentPath) => (await db.doc(documentPath).get()).data();

// A Google Forms stand-in (as tests/platform/disciplineFormBatch.test.mjs): the form page, and every post accepted.
const FORM_PAGE = readFileSync(path.join(repoRoot, 'tests/platform/fixtures/campusViolationTrackerForm.html'), 'utf8');
const fetchImpl = async (url, options = {}) => (options.method === 'POST'
  ? { status: 200, ok: true, url, text: async () => '' }
  : { status: 200, ok: true, url, text: async () => FORM_PAGE });
const at = (hhmm) => Date.parse(`2026-11-30T${hhmm}:00-06:00`);

const WRITES = {
  disciplineForm: ['disciplineStatus/form', `districts/${DISTRICT}/status/disciplineForm`],
  familyMessaging: ['disciplineStatus/familyMessaging', `districts/${DISTRICT}/status/familyMessaging`],
  teamsNotices: ['disciplineStatus/teamsNotices', `districts/${DISTRICT}/status/teamsNotices`],
};

const writeAll = async () => {
  // Merge writes keep what was there: start each from nothing (the suite's other file wrote these documents too).
  await Promise.all(Object.values(WRITES).flat().map((where) => db.doc(where).delete()));
  await seedEmulator(db, {
    'disciplineIncidents/s-t1': {
      classId: 'alg1-p1', classPeriod: 'Period 1', studentId: 'u-ada', type: 'tardy', detail: '',
      occurredAtMs: at('08:05'), dateKey: '2026-11-30', teacherOfRecord: 'teacher@example.test', form: { state: 'pending', attempts: 0 },
    },
    'grades/u-ada': { classId: 'alg1-p1', firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101' },
    'classes/alg1-p1': { period: 'Period 1', teacherOfRecord: 'teacher@example.test' },
  }, { project: PROJECT });
  await asDistrict(async () => {
    const summary = await submitDisciplineForms({ db, fetchImpl, now: at('08:20'), force: true, delayMs: 0, logger: { warn() {}, info() {}, error() {} } });
    assert.equal(summary.submitted.length, 1, 'the discipline batch ran as far as its write of the form check');
    await saveMessagingSettings({ db, input: { mode: 'off' }, byEmail: 'root@example.test', nowMs: 1000 });
    await setTeamsNoticeSwitch({ db, mode: 'on', byEmail: 'root@example.test', nowMs: 1000 });
  });
};

test('each writer hands the accessor the record the stamp returned: both documents carry it', async () => {
  await withSwitches(DUAL, writeAll);
  for (const [name, [shared, own]] of Object.entries(WRITES)) {
    // eslint-disable-next-line no-await-in-loop
    const [sharedValue, ownValue] = [await valueAt(shared), await valueAt(own)];
    assert.equal(sharedValue?.[TAG], 'disciplineStatus', `${name}: the shared document carries what the stamp returned`);
    assert.equal(ownValue?.[TAG], 'disciplineStatus', `${name}: the district's copy carries what the stamp returned`);
    assert.deepEqual(ownValue, sharedValue, `${name}: the same record in both places`);
  }
});

test('with stamping on, neither place is one the stamp writes a district into: the records are written as they are', async () => {
  assert.equal(placeIsStamped('disciplineStatus'), false, 'a singleton of the whole deployment (COLLECTIONS_NOT_STAMPED)');
  for (const [, [shared, own]] of Object.entries(WRITES)) {
    assert.equal(placeIsStamped(shared), false, shared);
    assert.equal(placeIsStamped(own), false, `${own}: under the district's own id`);
  }
  tagging = false;
  try {
    await withSwitches({ ...DUAL, stampNewWrites: true }, writeAll);
  } finally {
    tagging = true;
  }
  for (const [name, [shared, own]] of Object.entries(WRITES)) {
    // eslint-disable-next-line no-await-in-loop
    const [sharedValue, ownValue] = [await valueAt(shared), await valueAt(own)];
    assert.ok(ownValue && sharedValue, `${name}: both written`);
    assert.equal(Object.hasOwn(ownValue, DISTRICT_FIELD) || Object.hasOwn(sharedValue, DISTRICT_FIELD), false, `${name}: no district field in either`);
    assert.deepEqual(ownValue, sharedValue, `${name}: the same record in both places`);
  }
});
