// TWO MADE-UP DISTRICTS FOR THE CALLABLE ISOLATION BASELINE
// (callableIsolation.test.mjs; docs/plans/2026-12-10-callable-isolation-today.md).
//
// District A owns the records the calls aim at: a student, their class and
// teacher of record, an assignment, a live game, and what hangs off them,
// every top-level record stamped `district: district-a`. District B has its
// own teacher, student and class, stamped `district-b`, so a district B
// caller is a genuine person of another district, not a stranger with no
// records at all.
//
// A's records carry MARKERS, words no other record has (a name, a title, an
// email). An answer that contains one has read a district A record into it.
//
// Synthetic people only, on a reserved domain. Pure: no Firebase here.

export const DISTRICT_A = 'district-a';
export const DISTRICT_B = 'district-b';

/** District A's ids: what a district B caller sends. */
export const A = Object.freeze({
  student: 'iso-a-student',
  class: 'iso-a-class',
  assignment: 'iso-a-assignment',
  room: 'iso-a-room',
  teacherEmail: 'teacher.alpha@district-a.test',
  teacherUid: 'iso-a-teacher-uid',
});

/** District B's own people. */
export const B = Object.freeze({
  student: 'iso-b-student',
  class: 'iso-b-class',
  teacherEmail: 'teacher.bravo@district-b.test',
  studentEmail: 'student.bravo@district-b.test',
});

/** Words found only in district A's records. */
export const A_MARKERS = Object.freeze([
  'Aurelia', 'Alphaworth', 'District A Fractions', 'District A Algebra', A.teacherEmail, 'Alpha Room',
]);

const stampA = (data) => ({ ...data, district: DISTRICT_A });
const stampB = (data) => ({ ...data, district: DISTRICT_B });

/** Every document of the two districts, as [path, data]. `at(ms)` makes a stored time. */
export const isolationWorld = ({ at = (ms) => new Date(ms), nowMs = Date.now() } = {}) => [
  // ---- district A ----
  [`teacherDirectory/${A.teacherEmail}`, stampA({ email: A.teacherEmail, uid: A.teacherUid, displayName: 'Ms Alphaworth', status: 'active', accessLevel: 'teacher' })],
  [`classes/${A.class}`, stampA({ name: 'District A Algebra', period: '1', teacherOfRecord: A.teacherEmail, status: 'active' })],
  [`grades/${A.student}`, stampA({
    firstName: 'Aurelia', lastName: 'Alphaworth', displayName: 'Aurelia Alphaworth', status: 'active',
    classId: A.class, classPeriod: '1', assignedTeacherEmail: A.teacherEmail, gradesByAssignment: {}, assignmentActivity: {}, profile: {},
  })],
  [`assignments/${A.assignment}`, stampA({
    title: 'District A Fractions', teacherEmail: A.teacherEmail, assignedClassIds: [A.class], schemaVersion: 3,
    questions: [{ prompt: 'Add 1/2 and 1/4', answer: '3/4' }], createdAt: at(nowMs - 86400000),
  })],
  [`liveChallengeRooms/${A.room}`, stampA({ title: 'Alpha Room', teacherEmail: A.teacherEmail, classId: A.class, status: 'lobby', createdAt: at(nowMs - 60000) })],
  [`liveChallengeExperience/${A.room}`, stampA({ roomId: A.room, teacherEmail: A.teacherEmail, speedInfluencePercent: 20, playerDisplayMode: 'codeName' })],
  [`liveChallengeInvites/${A.student}`, stampA({ studentId: A.student, roomId: A.room, playerKey: 'alpha-player' })],
  // ---- district B ----
  [`teacherDirectory/${B.teacherEmail}`, stampB({ email: B.teacherEmail, displayName: 'Mr Bravo', status: 'active', accessLevel: 'teacher' })],
  [`classes/${B.class}`, stampB({ name: 'Bravo class', period: '2', teacherOfRecord: B.teacherEmail, status: 'active' })],
  [`grades/${B.student}`, stampB({
    firstName: 'Bo', lastName: 'Bravo', displayName: 'Bo Bravo', status: 'active',
    classId: B.class, classPeriod: '2', assignedTeacherEmail: B.teacherEmail, gradesByAssignment: {}, assignmentActivity: {}, profile: {},
  })],
];

const A_IDS = Object.values(A);
/** Is this document district A's: one of its records, under one, or a new record naming one of its ids or markers. */
export const touchesDistrictA = (path, data, worldPaths) => {
  const aRoots = worldPaths.filter((p) => isolationWorld().find(([at]) => at === p)?.[1]?.district === DISTRICT_A);
  if (aRoots.some((root) => path === root || path.startsWith(`${root}/`))) return true;
  if (path.split('/').some((segment) => A_IDS.includes(segment))) return true;
  const text = JSON.stringify(data ?? null);
  return [...A_IDS, ...A_MARKERS].some((word) => text.includes(word));
};

/** Did an answer read a district A record into it? */
export const answerReadsDistrictA = (answer) => {
  const text = JSON.stringify(answer ?? null);
  return A_MARKERS.some((word) => text.includes(word));
};
