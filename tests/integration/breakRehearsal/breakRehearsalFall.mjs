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

/** A version-5 assignment with its questions in sections, as the authoring tools write one today. */
const assignment = (id, title, classId, questions, publishedAt) => ({
  schemaVersion: 5, title, assignment: { title, courseId: classId.includes('geo') ? 'geometry' : 'algebra1' },
  teacherEmail: TEACHER, assignedClassIds: [classId], status: 'published', activityRole: 'lesson', publishedAt,
  sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions }],
});

/** { path: data } of the whole fall. */
export const fallWorld = () => {
  const at = '2026-11-20T15:00:00.000Z';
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

  // The teachers, their classes (with their Classroom course), the assignments and their answer keys.
  docs[`teacherDirectory/${TEACHER}`] = { email: TEACHER, active: true, accessLevel: 'teacher', displayName: 'R. Okafor' };
  docs[`teacherDirectory/${SEED_TEACHER}`] = { email: SEED_TEACHER, active: true, accessLevel: 'teacher', displayName: 'Z. Teacher' };
  docs[`classes/${SEED_CLASS}`] = { name: 'Algebra I, period 1', course: 'algebra1', courseLevel: 'standard', period: '1', status: 'active', teacherOfRecord: SEED_TEACHER };
  CLASSES.forEach((classId, index) => {
    docs[`classes/${classId}`] = {
      name: index === 0 ? 'Algebra I, period 2' : 'Geometry, period 4', course: index === 0 ? 'algebra1' : 'geometry', courseLevel: 'standard',
      period: index === 0 ? '2' : '4', status: 'active', teacherOfRecord: TEACHER, classroomCourseId: `fall-course-${index + 1}`,
    };
    docs[`classroomCourseMappings/${classId}`] = { classId, courseId: `fall-course-${index + 1}`, teacherEmail: TEACHER, linkedAt: at };
  });
  docs[`assignments/${ASSIGNMENTS[CLASSES[0]]}`] = assignment(ASSIGNMENTS[CLASSES[0]], 'Slope from two points', CLASSES[0], [
    { questionId: 'q1', type: 'literal', prompt: 'The slope through (1, 2) and (3, 6)?', acceptedAnswers: ['2'] },
    { questionId: 'q2', type: 'literal', prompt: 'The slope through (0, 5) and (5, 0)?', acceptedAnswers: ['-1'] },
  ], at);
  docs[`assignments/${ASSIGNMENTS[CLASSES[1]]}`] = assignment(ASSIGNMENTS[CLASSES[1]], 'Angles of a triangle', CLASSES[1], [
    { questionId: 'q1', type: 'literal', prompt: 'Two angles are 50° and 60°. The third?', acceptedAnswers: ['70'] },
  ], at);
  docs[`assignmentKeys/${ASSIGNMENTS[CLASSES[0]]}`] = { answers: { q1: '2', q2: '-1' }, digest: Buffer.from('key-fall-slope') };
  docs[`assignmentKeys/${ASSIGNMENTS[CLASSES[1]]}`] = { answers: { q1: '70' }, digest: Buffer.from('key-fall-angles') };
  docs['examQuestionBank/fall-bank-linear-1'] = { ownerEmail: TEACHER, prompt: 'Solve 2x + 3 = 11.', answer: '4', teks: 'A.5A' };
  docs['settings/serverGrading'] = { enabled: true };
  docs[`classRewardCatalogs/${CLASSES[0]}`] = { classId: CLASSES[0], rewards: [{ id: 'homework-pass', name: 'Homework pass', cost: 50 }] };
  // A teacher's own preference, saved whole by the browser (src/platform/classroom/teacherTopicStyle.js), keyed by uid.
  docs[`teacherPreferences/${TEACHER_UID}`] = { classroomTopicStyle: 'module', updatedAt: at };
  docs[`familyOutreachSettings/${TEACHER}`] = { signature: 'R. Okafor, Mathematics', tutoringTimes: 'Tuesdays 4-5' };
  return docs;
};

/** The teacher content the plan's check says is unchanged after the purge: path prefixes. */
export const TEACHER_CONTENT = Object.freeze([
  'classes/', 'assignments/', 'assignmentKeys/', 'examQuestionBank/', 'settings/', 'teacherDirectory/', 'classRewardCatalogs/',
  'familyOutreachSettings/', 'classroomCourseMappings/', 'disciplineSettings/', 'teacherPreferences/',
]);
