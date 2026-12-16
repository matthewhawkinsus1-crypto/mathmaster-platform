// A MADE-UP DISTRICT, for testing export and purge end to end
// (tests/integration/districtExportPurge, in the Firestore emulator; and
// tests/platform/districtTestFixture.test.mjs, on a fake database).
//
//   testDistrictFixture({ district, students, stamped, values })  ->  { 'collection/id': data, ... }
//   platformFixture()                                             ->  the platform's own records
//   seedEmulator(db, documents, { project })                      writes them. EMULATOR ONLY.
//
// The fixture is small and wide: a few students, but records in many of a
// district's collections, with subcollections, a record under a parent that
// no longer exists, and every kind of value the database has (dates, links
// to other records, binary data, a location). Every id starts with the
// district's id, so two made-up districts never collide.
//
// NOTHING HERE IS REAL: every name and number is invented, and the same
// arguments always give the same records.
//
// `seedEmulator` is the only thing in the export and purge tools that
// creates records, and it refuses to run anywhere but the local emulator.

import { buildDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DEFAULT_PURGE_AFTER_END_DAYS, districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION } from './districtRecordWriter.mjs';

const FIRST_NAMES = ['Ada', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal'];

class PlainGeoPoint {
  constructor(latitude, longitude) {
    this.latitude = latitude;
    this.longitude = longitude;
  }
}

/** Stand-ins for the database's value kinds, for where no real database is at hand. */
export const PLAIN_VALUES = Object.freeze({
  timestamp: (iso) => new Date(iso),
  reference: (documentPath) => ({ path: documentPath, id: documentPath.split('/').at(-1), firestore: null }),
  bytes: (text) => Buffer.from(text),
  geopoint: (latitude, longitude) => new PlainGeoPoint(latitude, longitude),
});

/** A subcollection name no code uses: the fixture's example of one the tenancy inventory does not list. */
export const UNLISTED_SUBCOLLECTION = 'fixtureUnlistedNotes';

/** The record of a made-up district: the real record shape, for a district that is not in the checked-in file. */
export const testDistrictRecord = (district, { status = 'active', endedAt = null, purgeAfterEndDays = DEFAULT_PURGE_AFTER_END_DAYS } = {}) => {
  const profile = buildDistrictProfile(district, { name: `Test District ${district}`, shortName: district, state: 'TX' });
  return districtRecordFromProfile(profile, { status, purgeAfterEndDays, endedAt });
};

/**
 * One made-up district's records, as { path: data }.
 *
 *   stamped   true: each top-level record carries `district` (as records will after the backfill);
 *             false: none does (as records are today).
 *   values    how to make a date, a link, binary data and a location (the Admin SDK's kinds in the emulator).
 */
export const testDistrictFixture = ({ district, students = 3, stamped = true, values = PLAIN_VALUES, record = {} } = {}) => {
  if (typeof district !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district)) throw new Error('A made-up district needs an id of lowercase letters, digits and hyphens.');
  if (!Number.isInteger(students) || students < 1 || students > FIRST_NAMES.length) throw new Error(`A made-up district has 1 to ${FIRST_NAMES.length} students.`);
  const documents = {};
  const own = (data) => (stamped ? { ...data, [DISTRICT_FIELD]: district } : data);
  const top = (documentPath, data) => { documents[documentPath] = own(data); };
  const under = (documentPath, data) => { documents[documentPath] = data; };
  const teacher = `teacher@${district}.example.org`;
  const classId = `${district}-class-1`;
  const assignmentId = `${district}-assignment-1`;
  const when = values.timestamp('2026-09-15T14:30:00.000Z');

  const { record: districtRecord, settings } = testDistrictRecord(district, record);
  under(`${DISTRICT_RECORDS_COLLECTION}/${district}`, districtRecord);
  under(`${DISTRICT_RECORDS_COLLECTION}/${district}/${DISTRICT_SETTINGS_SUBCOLLECTION}/${DISTRICT_SETTINGS_DOC}`, settings);

  // Each record in its real writer's shape (the real-shape sweep): what the app or the server writes, and where. The
  // `typeProbe…` fields are not the app's: they carry the value types an export must round-trip (a geopoint, a
  // reference, null, a fraction), named so that no test mistakes them for a real field.
  top(`classes/${classId}`, {
    name: 'Algebra 1, period 1', teacherOfRecord: teacher, period: '1', createdAt: when,
    typeProbeGeopoint: values.geopoint(32.59, -96.85), typeProbeNull: null, typeProbeFraction: 0.5,
  });
  under(`classes/${classId}/classPointAnnouncements/n-1`, { label: 'Ada L.', points: 5, at: when });
  top(`assignments/${assignmentId}`, { title: 'Slope from two points', assignedClassIds: [classId], ownerUid: `uid-${district}-teacher-1`, typeProbeReference: values.reference(`classes/${classId}`), questions: [{ id: 'q1', prompt: 'Find the slope.' }], publishedAt: when });
  top(`assignmentKeys/${assignmentId}`, { answers: { q1: '2/3' }, digest: values.bytes(`key-${district}`) });
  // Keyed as their writers key them: the staff record by the email, trimmed and lower-cased; preferences by the uid.
  top(`teacherDirectory/${teacher}`, { email: teacher, active: true, accessLevel: 'teacher', uid: `uid-${district}-teacher-1` });
  top(`teacherPreferences/uid-${district}-teacher-1`, { classroomTopicStyle: 'module', updatedAt: when });
  top(`liveChallengeRooms/${district}-room-1`, { classId, status: 'finished', startedAt: when });
  top(`liveChallengePrivate/${district}-room-1`, { questionIds: ['q1'] });
  top(`teamsSyncClasses/${classId}`, { section: '01' });
  under(`teamsSyncClasses/${classId}/gradebook/current`, { rows: 3 });

  for (let index = 1; index <= students; index += 1) {
    const studentId = `${district}-stu-${index}`;
    const name = `${FIRST_NAMES[index - 1]} Example`;
    top(`grades/${studentId}`, { name, classId, average: 70 + index, gradesByAssignment: { [assignmentId]: { score: 80 + index, at: when } }, tags: ['made-up', index] });
    under(`grades/${studentId}/attemptSignals/sig-1`, { kind: 'pause', ms: 1200 * index });
    under(`grades/${studentId}/responseDetail/${assignmentId}`, { answers: { q1: `${index}/3` }, submittedAt: when });
    under(`grades/${studentId}/scratchpads/${assignmentId}`, { strokes: [{ x: 0, y: 0 }, { x: index, y: index }], image: values.bytes(`ink-${studentId}`) });
    under(`grades/${studentId}/ccmrProgress/tsia2`, { attempted: 4, correct: index });
    // A subcollection no code writes and the inventory will never list, under the
    // district's own record: an export takes it and says so (UNLISTED_SUBCOLLECTION).
    under(`grades/${studentId}/${UNLISTED_SUBCOLLECTION}/u-1`, { note: 'made-up' });
    // A Google sign-in link, keyed by the student's email (functions/classroomFunctions.js), and a PIN credential
    // keyed by the upper-cased id (functions/accountsFunctions.js, authLib.hashPasscode's fields; not a real hash).
    const studentEmail = `${FIRST_NAMES[index - 1].toLowerCase()}.${index}@students.${district}.example.org`;
    top(`studentDirectory/${studentEmail}`, { email: studentEmail, studentId, uid: `uid-${studentId}`, linkedAt: when });
    top(`studentCredentials/${studentId.toUpperCase()}`, { studentIdKey: studentId.toUpperCase(), algorithm: 'scrypt', salt: `salt-${index}`, hash: `not-a-real-hash-${index}`, version: 1, resetRequired: false, createdAt: when, updatedAt: when });
    top(`studentMasteryProfiles/${studentId}`, { skills: { slope: { level: index } }, updatedAt: when });
    top(`examSessions/${studentId}-exam-1`, { studentId, assignmentId, status: 'finalized' });
    under(`examSessions/${studentId}-exam-1/items/q1`, { response: `${index}`, correct: index % 2 === 0 });
    top(`familyMessages/${studentId}-msg-1`, { studentId, body: `${name} is doing well.`, queuedAt: when });
    top(`disciplineIncidents/${studentId}-incident-1`, { studentId, note: 'Made-up note.', at: when });
    under(`liveChallengeRooms/${district}-room-1/players/${studentId}`, { alias: `Player ${index}`, score: 100 * index });
    under(`liveChallengePrivate/${district}-room-1/players/${studentId}`, { score: 100 * index });
  }
  // What is left of a merged account: records under a parent that is gone.
  under(`studentAccountMerges/${district}-merge-gone/parts/p-1`, { copied: { average: 55 }, ...(stamped ? { [DISTRICT_FIELD]: district } : {}) });
  return documents;
};

/** The platform's own records: never a district's, and never touched by an export or a purge. */
export const platformFixture = ({ values = PLAIN_VALUES } = {}) => ({
  'pathQuestionBank/q-shared-1': { prompt: 'Shared question', answer: '4', seededAt: values.timestamp('2026-08-01T00:00:00.000Z') },
  'pathReleaseState/live': { release: 'r-7' },
  'pathReleaseState/live/documentIndex/i-1': { ids: ['q-shared-1'] },
  'platformFlags/flags': { maintenance: false },
  'platformHealthDaily/2026-12-09': { crashes: 0 },
  'settings/serverGrading': { enabled: true },
});

/** Whether a project id may be seeded: a `demo-` project, which the emulator serves and no real project can be named. */
export const isEmulatorOnlyProject = (project) => typeof project === 'string' && /^demo-[a-z0-9-]+$/.test(project);

/**
 * Write made-up records. EMULATOR ONLY: it refuses unless the process is
 * pointed at the local emulator (FIRESTORE_EMULATOR_HOST) AND the project is
 * a `demo-` project. It can never write to a real database.
 */
export const seedEmulator = async (db, documents, { project, environment = process.env } = {}) => {
  if (!environment.FIRESTORE_EMULATOR_HOST) throw new Error('seedEmulator writes made-up records and runs only against the local emulator (FIRESTORE_EMULATOR_HOST is not set).');
  if (!isEmulatorOnlyProject(project)) throw new Error(`seedEmulator runs only on a "demo-" project, which no real database can be. "${project}" is not one.`);
  const paths = Object.keys(documents).sort();
  for (let start = 0; start < paths.length; start += 200) {
    const batch = db.batch();
    // Made-up records for the emulator: they carry their district already, or deliberately do not (see `stamped`).
    paths.slice(start, start + 200).forEach((documentPath) => batch.set(db.doc(documentPath), documents[documentPath]));
    await batch.commit();
  }
  return paths.length;
};
