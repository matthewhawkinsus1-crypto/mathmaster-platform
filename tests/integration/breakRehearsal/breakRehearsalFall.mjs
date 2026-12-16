// A MADE-UP FALL OF ONE DISTRICT, as production would hold it on 19 December:
// no record carries a district; teachers, classes, assignments with answer
// keys, question banks and settings; students with work, My Path, contact
// logs, family messages and conduct records; Classroom links.
//
// Two sources:
//   - the student deletion suite's own seed (tests/integration/studentDeletion/
//     studentDeletionSeed.json): one student in every collection the deletion
//     rule knows, with their class, teacher, assignment and rooms;
//   - six more students in two classes of a second teacher, each given the
//     records of that seed's student that are theirs alone (their roster row
//     and its work, sign-in records, My Path, contact logs, family messages,
//     conduct), renamed so that nothing names the seed's student.
//
// Every name, address and number is made up; addresses are on reserved
// domains (.test). Nothing here can reach a real project.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { membershipFieldsFor } from '../../../functions/shared/classModel.mjs';
import { freezeWeeklyPathGoalProposal } from '../../../functions/shared/weeklyPathSlotAuthority.mjs';
import {
  assignmentKeysFor, classRecord, classroomMapping, closeShapes, outreachSettings, publishedAssignment, rewardCatalog, rosterRow, teacherRecord, typedQuestion,
} from './realShapes.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SEED = JSON.parse(fs.readFileSync(path.join(here, '../studentDeletion/studentDeletionSeed.json'), 'utf8'));

/** The seed's student, and what names them. */
export const SEED_STUDENT = Object.freeze({
  id: 'zz-probe-7731', first: 'Quillon', last: 'Vantress', email: 'quillon.vantress@student.example.test', googleUid: 'g-zzprobe7731', number: '990077311',
});
export const SEED_TEACHER = 'zzp.teacher@district.example.test';
export const SEED_CLASS = 'zzp-class-1';
export const SEED_ASSIGNMENT = 'zzp-assign-1';

/** The second teacher's two classes and their assignments. */
export const TEACHER = 'r.okafor@fall-district.test';
/** The teacher's sign-in account (its uid keys their saved preferences). */
export const TEACHER_UID = 'fall-teacher-uid-1';
export const CLASSES = Object.freeze(['fall-alg1-p2', 'fall-geo-p4']);
export const ASSIGNMENTS = Object.freeze({ 'fall-alg1-p2': 'fall-assign-slope', 'fall-geo-p4': 'fall-assign-angles' });
const FIRSTS = ['Avelin', 'Bracken', 'Corisande', 'Dashiell', 'Elowen', 'Fintan'];
const LASTS = ['Marrowby', 'Quenstrom', 'Tavishaw', 'Orlenko', 'Pellingham', 'Rusk-Abara'];

/** The six students: id, names, Google address (three) or PIN (three), class. */
export const STUDENTS = Object.freeze(FIRSTS.map((first, k) => Object.freeze({
  id: `7300${k + 1}`,
  first,
  last: LASTS[k],
  email: k % 2 === 0 ? `${first.toLowerCase()}.${LASTS[k].toLowerCase()}@student.fall-district.test` : null,
  googleUid: `g-fall7300${k + 1}`,
  number: `88730${k + 1}`,
  classId: CLASSES[k < 3 ? 0 : 1],
})));

/** Every student of the fall. */
export const ALL_STUDENTS = Object.freeze([
  { id: SEED_STUDENT.id, first: SEED_STUDENT.first, last: SEED_STUDENT.last, email: SEED_STUDENT.email, googleUid: SEED_STUDENT.googleUid, number: SEED_STUDENT.number, classId: SEED_CLASS },
  ...STUDENTS,
]);

/**
 * Everything that names a student: id (as typed and as the sign-in key), names, Google address and uid, district
 * number, Live Challenge player key. A record that holds any of these after the purge is a student record left.
 */
export const STUDENT_TRACES = Object.freeze(ALL_STUDENTS.flatMap((student) => [
  student.id, student.id.toUpperCase(), student.first, student.last, student.googleUid, student.number,
  `pk-${student.id.replace(/-/g, '')}`, ...(student.email ? [student.email] : []),
]));
export const tracesIn = (value) => {
  const text = JSON.stringify(value).toLowerCase();
  return STUDENT_TRACES.filter((trace) => text.includes(trace.toLowerCase()));
};

/** The collections of the seed whose records are one student's alone: cloned for each of the six. */
const OWN_RECORDS = Object.freeze([
  'grades', 'studentDirectory', 'studentCredentials', 'studentAliases', 'parentContactLogs', 'familyMessages', 'disciplineIncidents',
  'pathSessions', 'pathSubmissions', 'pathHistory', 'presence', 'studentMasteryProfiles', 'studentMasteryHistory', 'weeklyPathGoalSnapshots',
  'studentWorkspaceDrafts', 'studentResponseCheckpoints', 'studentSubmissionReceipts', 'growthRewardState', 'helpAcknowledgements',
  'studentRetentionSchedules', 'studentCcmrPlans',
]);

const renameFor = (student, k) => (text) => text
  .replace(/zz-probe-7731/g, student.id).replace(/ZZ-PROBE-7731/g, student.id.toUpperCase())
  .replace(/(pk|g)-zzprobe7731/g, (match, prefix) => (prefix === 'g' ? student.googleUid : `pk-${student.id}`))
  .replace(/quillon\.vantress@student\.example\.test/g, student.email || `no-email-${student.id}@student.fall-district.test`)
  .replace(/Quillon/g, student.first).replace(/quillon/g, student.first.toLowerCase())
  .replace(/Vantress/g, student.last).replace(/vantress/g, student.last.toLowerCase())
  .replace(/990077311/g, student.number)
  .replace(/zzp\.teacher@district\.example\.test/g, TEACHER)
  .replace(/zzp-class-1/g, student.classId).replace(/zzp-assign-1/g, ASSIGNMENTS[student.classId])
  .replace(/zzp-room-1/g, `fall-room-${student.classId}`)
  .replace(/h[0-9a-f]{20}/g, (hash) => `${hash}f${k}`).replace(/x[0-9a-f]{12}/g, (id) => `${id}f${k}`)
  .replace(/JOBHASH32|JOBSENT32|BATCH_UUID|SECTION_REF|SHA40|TEACHER_UID|ACTION_ID|DEVICE_ID|OPERATION_ID|HASH40/g, (id) => `${id}_f${k}`);

/** Who made the fall's records: the root administrator's sign-in account (its uid stands in every createdBy). */
export const ADMIN_UID = 'fall-admin-uid';
const ADMIN_EMAIL = 'district-admin@fall-district.test';

/** The fall's classes as saveClass made them, with their ids. */
const fallClasses = (at) => ({
  [SEED_CLASS]: { classId: SEED_CLASS, ...classRecord({ name: 'Algebra I, period 1', course: 'algebra1', courseLevel: 'standard', period: '1', teacherOfRecord: SEED_TEACHER }, { at, by: ADMIN_UID }) },
  [CLASSES[0]]: { classId: CLASSES[0], ...classRecord({ name: 'Algebra I, period 2', course: 'algebra1', courseLevel: 'standard', period: '2', teacherOfRecord: TEACHER }, { at, by: ADMIN_UID }) },
  // The course list has no Geometry: the second class is Algebra II.
  [CLASSES[1]]: { classId: CLASSES[1], ...classRecord({ name: 'Algebra II, period 4', course: 'algebra2', courseLevel: 'standard', period: '4', teacherOfRecord: TEACHER }, { at, by: ADMIN_UID }) },
});

/**
 * { path: data } of the whole fall. Async: the assignments are published by the teacher's own publish code
 * (realShapes.mjs publishedAssignment), which runs in a module server of its own.
 */
export const fallWorld = async () => {
  const at = new Date('2026-11-20T15:00:00.000Z');
  const docs = {};
  // Not the district's own records (districts/...): production has none until step F writes the record, and
  // a district's copy of a shared setting only once the settings are copied. The purge runs before both.
  for (const [place, { data }] of Object.entries(SEED)) if (!place.startsWith('districts/')) docs[place] = data;
  STUDENTS.forEach((student, k) => {
    const rename = renameFor(student, k);
    for (const [place, { data }] of Object.entries(SEED)) {
      if (!OWN_RECORDS.includes(place.split('/')[0])) continue;
      // A Google student has a directory entry; a PIN student a credential. The seed's student has both.
      if (place.startsWith('studentDirectory/') && !student.email) continue;
      docs[rename(place)] = JSON.parse(rename(JSON.stringify(data)));
    }
  });

  // A student's evidence events, as the server's grading writes them (functions/shared/attemptEvidenceEvent.mjs
  // buildAttemptEvidenceEvent, stored whole by ingestion): the deletion seed's copy also carries an authorization
  // context (classId, originClassId, originTeacherEmail, authorizedTeacherEmails) that no writer puts on one.
  const NOT_ON_EVIDENCE = ['authorizedTeacherEmails', 'classId', 'originClassId', 'originTeacherEmail'];
  for (const place of Object.keys(docs).filter((key) => /^grades\/[^/]+\/evidenceEvents\//.test(key))) {
    docs[place] = Object.fromEntries(Object.entries(docs[place]).filter(([key]) => !NOT_ON_EVIDENCE.includes(key)));
  }

  // A student's weekly Path goal, as resolveWeeklyPathGoalSnapshot freezes it (functions/shared/weeklyPathSlotAuthority.mjs
  // freezeWeeklyPathGoalProposal; the callable adds createdAt, updatedAt and assignmentState). The deletion seed's copy
  // is one the freeze refuses: its due date is outside its week, it holds fewer sessions than asked with no reason the
  // server accepts, and its one slot names no valid standard.
  for (const place of Object.keys(docs).filter((key) => key.startsWith('weeklyPathGoalSnapshots/'))) {
    const { studentId, weekKey } = docs[place];
    const student = ALL_STUDENTS.find((entry) => entry.id === studentId);
    const start = Date.parse(`${weekKey}T00:00:00Z`);
    const proposal = {
      weekKey, dueAt: start + 5 * 86_400_000 - 1, courseId: 'algebra1', requestedSessions: 3,
      sessions: ['A.5A', 'A.2A', 'A.3B'].map((code) => ({ skillId: code, teksCode: code, purpose: 'practice', dok: 2, difficultyBand: 3 })),
    };
    const frozen = freezeWeeklyPathGoalProposal(proposal, { studentId, classId: student.classId, courseId: 'algebra1', now: start + 3_600_000, requestedSessions: 3 });
    docs[place] = { ...frozen, createdAt: start + 3_600_000, updatedAt: start + 3_600_000, assignmentState: 'assigned' };
  }

  // The classes, as saveClass made them; each student's roster row as createStudentAccount made it in its class,
  // carrying the deletion seed's record of the student's work. Class, period and teacher are the class's (a row
  // the seed copied keeps the seed's period otherwise); a PIN student has no linked Google address.
  const classes = fallClasses(at);
  for (const [classId, klass] of Object.entries(classes)) docs[`classes/${classId}`] = Object.fromEntries(Object.entries(klass).filter(([key]) => key !== 'classId'));
  for (const student of ALL_STUDENTS) {
    const { linkedEmail, ...seedRow } = docs[`grades/${student.id}`];
    docs[`grades/${student.id}`] = {
      ...rosterRow({ studentId: student.id, firstName: student.first, lastName: student.last, klass: classes[student.classId] }, { at, by: ADMIN_UID, byEmail: ADMIN_EMAIL }),
      ...seedRow,
      ...membershipFieldsFor(classes[student.classId]),
      ...(student.email ? { linkedEmail } : {}),
    };
  }

  // The teachers, as an administrator added them (setTeacherAccess).
  docs[`teacherDirectory/${TEACHER}`] = teacherRecord(TEACHER, { at, by: ADMIN_UID });
  docs[`teacherDirectory/${SEED_TEACHER}`] = teacherRecord(SEED_TEACHER, { at, by: ADMIN_UID });
  // The second teacher's two classes, each mapped to a Classroom course (saveClassroomCourseMapping).
  CLASSES.forEach((classId, index) => {
    const mapping = classroomMapping({ teacherUid: TEACHER_UID, teacherEmail: TEACHER, courseId: `fall-course-${index + 1}`, courseName: classes[classId].name, klass: classes[classId] }, at);
    docs[`classroomCourseMappings/${mapping.mappingId}`] = mapping;
  });
  // The assignments, published by the teacher, and the answer keys the shadow trigger wrote for them. The seed's
  // assignment carries the seed's per-student controls on top of a real publish for its class.
  const publish = (title, classId, questions, teacherEmail = TEACHER) => publishedAssignment({
    title, courseId: classes[classId].course, classes: [classes[classId]], questions, teacherEmail, teacherUid: teacherEmail === TEACHER ? TEACHER_UID : 'zzp-teacher-uid',
  });
  const published = {
    [ASSIGNMENTS[CLASSES[0]]]: await publish('Slope from two points', CLASSES[0], [
      typedQuestion('The slope through (1, 2) and (3, 6)?', '2'), typedQuestion('The slope through (0, 5) and (5, 0)?', '-1'),
    ]),
    [ASSIGNMENTS[CLASSES[1]]]: await publish('Solving with exponents', CLASSES[1], [typedQuestion('2 to the power 3?', '8', '2A.5A')]),
    [SEED_ASSIGNMENT]: { ...(await publish('Probe Lesson', SEED_CLASS, [typedQuestion('What is 3 + 4?', '7')], SEED_TEACHER)), ...docs[`assignments/${SEED_ASSIGNMENT}`] },
  };
  for (const [id, assignment] of Object.entries(published)) {
    docs[`assignments/${id}`] = assignment;
    // eslint-disable-next-line no-await-in-loop
    docs[`assignmentKeys/${id}`] = await assignmentKeysFor(assignment, at);
  }
  await closeShapes();
  // A legacy record: examQuestionBank has no writer today (scripts/lib/districtDataMapNotes.mjs); production may
  // still hold records from before. Its shape is the one the data map names.
  docs['examQuestionBank/fall-bank-linear-1'] = { ownerEmail: TEACHER, prompt: 'Solve 2x + 3 = 11.', answer: '4', teks: 'A.5A' };
  // The operator's grading switches, as an operator sets them (settings/serverGrading is read for these two).
  docs['settings/serverGrading'] = { splitGradeRecords: false, requireStepWork: false };
  // A class's rewards, as the catalog save writes them. (The fall used to offer a "Homework pass": the save refuses
  // any reward that names homework, so no class can hold one.)
  docs[`classRewardCatalogs/${CLASSES[0]}`] = rewardCatalog({ classId: CLASSES[0], items: [{ itemId: 'choose-seat', label: 'Choose your seat', cost: 50, active: true }], teacherEmail: TEACHER }, at);
  // A teacher's own preference, saved whole by the browser (src/platform/classroom/teacherTopicStyle.js), keyed by uid.
  docs[`teacherPreferences/${TEACHER_UID}`] = { classroomTopicStyle: 'module', updatedAt: at };
  docs[`familyOutreachSettings/${TEACHER}`] = outreachSettings({ signName: 'R. Okafor, Mathematics', tutoring: 'Tuesdays 4-5' }, at);
  return docs;
};

/** The teacher content the plan's check says is unchanged after the purge: path prefixes. */
export const TEACHER_CONTENT = Object.freeze([
  'classes/', 'assignments/', 'assignmentKeys/', 'examQuestionBank/', 'settings/', 'teacherDirectory/', 'classRewardCatalogs/',
  'familyOutreachSettings/', 'classroomCourseMappings/', 'disciplineSettings/', 'teacherPreferences/',
]);
