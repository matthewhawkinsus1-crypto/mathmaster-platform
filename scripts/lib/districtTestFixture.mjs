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

/** The uid of the administrator who saved the made-up classes and staff records. */
export const FIXTURE_ADMINISTRATOR_UID = 'uid-fixture-administrator';
/** The id Preflight gives the made-up assignment's one question (q_section-1_1_<n>). */
export const FIXTURE_QUESTION_ID = 'q_section-1_1_1';

/**
 * The made-up assignment as the teacher's publish writes it (src/app/teacher/workspaceAssignmentActions.js): every
 * field the publish writes, with its defaults, for one typed-answer question in one classwork section, assigned to
 * one class. The publish names no teacher on it. Its values are the publish's own for that lesson at every depth
 * (the section's policy, the question's alignment and weight, the output profiles), the dates fixed: the fixture's
 * test compares it with the publish value for value, the dates aside.
 */
const publishedAssignmentFields = ({ classId, when, title = 'Slope from two points' }) => ({
  schemaVersion: 5, title, courseId: 'algebra1',
  dueAt: '2026-09-16T23:59:00.000Z', lateDueAt: '2026-09-22T23:59:00.000Z', dueDate: '2026-09-16T23:59:00.000Z',
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {}, overridesByClassPeriod: {} }, practice: { defaultState: 'open', overridesByClassId: {}, overridesByClassPeriod: {} } },
  guidedNotesBySection: { classwork: 'automatic', practice: 'off' },
  releaseAt: null, prerequisiteAssignmentId: null,
  completionRule: { minEngagementMinutes: 10, minimumQuestionCompletionPercent: 80 },
  warmup: { enabled: false, minutesBeforeStart: 7, closeMinutesAfterStart: 10, instructionDate: '2026-09-15', instructionDatesByClassPeriod: {}, closedByClassId: {}, closedByClassPeriod: {} },
  dol: { enabled: false, minutesBeforeEnd: 10, closeMinutesBeforeEnd: 5, instructionDate: '2026-09-15', instructionDatesByClassPeriod: {}, questionIndex: 0, earlyUnlocksByClassId: {}, earlyUnlocks: {} },
  folder: null,
  publicationSettings: { strategy: 'hybrid', includeWarmupInClassroom: false, homeworkDueAt: null },
  classroomPackage: {
    enabled: true, topic: { name: title, createIfMissing: true },
    assignmentPost: { title, instructions: `Complete “${title}” in MathMaster. Open the MathMaster link, complete every assigned section, and submit your work there.`, maxPoints: 100, attachMathMasterLink: true, publishMode: 'whenAssigned' },
    resourcesPost: { enabled: false, postingMode: 'separateMaterial', title: `${title} — Notes & Resources`, description: `Use these notes and reference materials during ${title} and for review.` },
    gradePassback: { enabled: true, when: 'finalized', mode: 'assignedGrade' }, additionalLinks: [],
  },
  lessonResources: { notesPdf: { enabled: false, title: `${title} — Student Notes`, fileName: `${title.replace(/ /g, '_')}_Student_Notes.pdf`, targetPages: 2, subtitle: '', learningGoal: '', includeAnswerKey: false, sections: [], footer: 'MathMaster • Student Notes' } },
  instructionalPurpose: 'lesson', gradingPurpose: null,
  variantPolicy: { mode: 'personalized', sectionModes: {}, avoidRecentTemplates: true, avoidDuplicateParameters: true },
  differentiationPolicy: { mode: 'bounded', allowStandardChange: false, preserveAssessmentFidelity: true, honors: { mode: 'inheritDestinationClass', ccmrPracticeTargetShare: 0.15, shortSectionExemptionMaxQuestions: 3 } },
  supportPolicy: { mode: 'inheritStudentProfile', modificationsAllowed: false },
  toolPolicy: { calculator: 'inherit', keyboard: 'auto' },
  deliveryPolicy: { sectionGating: 'rolePolicy' },
  gradingPolicy: { attemptPolicy: 'rolePolicy', scoring: 'platformDefault' },
  evidencePolicy: { gradeEligible: true, masteryEligible: true, recommendationEligible: true, analyticsEligible: true },
  outputProfiles: {
    digital: { enabled: true }, studentWorksheetPdf: { enabled: false, includeAnswers: false, includeWorkspace: true },
    teacherWorksheetPdf: { enabled: false, includeAnswers: true, includeSolutions: true, includeWorkspace: true },
    answerKeyPdf: { enabled: false, includeAnswers: true, includeSolutions: false, includeWorkspace: false },
    lessonNotesPdf: { enabled: false, targetPages: 2 },
  },
  classroomIntegration: {},
  provenance: { contentRelease: null, templateVersion: null, generatorVersion: null, graderVersion: null },
  preflight: { required: true },
  createdAt: when,
  assignedClassPeriods: ['1'], assignedClassIds: [classId],
  sections: [{
    id: 'section-1', sectionId: 'section-1', title: 'Classwork', role: 'classwork',
    questions: [{
      questionId: FIXTURE_QUESTION_ID, sectionId: 'section-1', sectionTitle: 'Classwork', type: 'literal', solveFor: 'x', answer: '2/3', prompt: 'Find the slope.',
      activityRole: 'classwork', studentActions: ['enterAnswer'], teacherExcluded: false,
      alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary', evidenceLevel: 'assessed' }],
      questionWeight: 1, questionWeightBasis: { source: 'auto', rule: 'workload-v1', units: 1 },
    }],
    policy: {
      role: 'classwork', attemptsAllowed: 3, allowReplacement: true, feedbackMode: 'immediate', hintsAllowed: true, remediationAllowed: true,
      adaptiveDuringAttempt: true, calculatorDefault: 'questionSpecific',
      grading: { mode: 'accuracy', pointsPossible: 100, syncDefault: 'bundleWithLesson', compositeWeight: 0.4 },
      mastery: { evidenceWeight: 0.9, evidenceType: 'instructional' },
    },
  }],
  courseProfile: { course: 'algebra1', courseLevel: 'standard' },
  rigorVariant: 'standard', rigorVariantGroupId: null, assignmentKey: null, honorsContractVersion: null, honorsContractScope: null,
});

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
  // classes/{id} and teacherDirectory/{email}: the fields of saveClass and setTeacherAccess, value for value, as
  // tests/integration/breakRehearsal/realShapes.mjs classRecord and teacherRecord build them (pinned equal there by
  // tests/platform/districtTestFixture.test.mjs; this module may not import from tests/).
  top(`classes/${classId}`, {
    name: 'Algebra 1, period 1', course: 'algebra1', courseLevel: 'standard', period: '1', status: 'active', teacherOfRecord: teacher,
    createdAt: when, createdBy: FIXTURE_ADMINISTRATOR_UID, updatedAt: when, updatedBy: FIXTURE_ADMINISTRATOR_UID,
    typeProbeGeopoint: values.geopoint(32.59, -96.85), typeProbeNull: null, typeProbeFraction: 0.5,
  });
  under(`classes/${classId}/classPointAnnouncements/n-1`, { label: 'Ada L.', points: 5, at: when });
  // assignments/{id} and assignmentKeys/{id}: the teacher's publish and the key shadow's record, value for value at
  // every depth but the publish's dates and the key record's content hash (realShapes.mjs publishedAssignment and
  // assignmentKeysFor; pinned equal by the fixture's test).
  top(`assignments/${assignmentId}`, { ...publishedAssignmentFields({ classId, when }), typeProbeReference: values.reference(`classes/${classId}`) });
  top(`assignmentKeys/${assignmentId}`, {
    schemaVersion: 1, splitVersion: 2, sourceContentHash: `made-up-hash-${district}`, status: 'split',
    keysByQuestionId: { [FIXTURE_QUESTION_ID]: { fields: [{ path: ['answer'], at: 2, value: '2/3' }] } }, updatedAt: when,
    typeProbeBytes: values.bytes(`key-${district}`),
  });
  // Keyed as their writers key them: the staff record by the email, trimmed and lower-cased; preferences by the uid.
  top(`teacherDirectory/${teacher}`, { email: teacher, active: true, accessLevel: 'teacher', updatedAt: when, updatedBy: FIXTURE_ADMINISTRATOR_UID });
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
