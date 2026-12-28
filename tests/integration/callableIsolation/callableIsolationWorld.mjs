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
// Synthetic people only, on a reserved domain. No Firebase here.

import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { compileTeacherImport } from '../../../scripts/check-teacher-import.mjs';
import { ALGEBRA1_TRANSFORMATIONS_RECOVERY_V2 as RECOVERY_MIGRATION } from '../../../functions/shared/recoveryMigrations.mjs';

import { TEAMS_COPY_VERSION } from '../../../functions/shared/teamsGradebookCopy.mjs';
import { disciplineDateKey } from '../../../functions/shared/disciplineTracker.mjs';

export const DISTRICT_A = 'district-a';
export const DISTRICT_B = 'district-b';

/** District A's ids: what a district B caller sends. */
export const A = Object.freeze({
  student: 'iso-a-student',
  class: 'iso-a-class',
  assignment: 'iso-a-assignment',
  // A lesson with a question saved collapsed, and the Library record that still has it intact (repairCollapsedQuestions).
  collapsedLesson: 'iso-a-collapsed-lesson',
  collapsedSource: 'iso-a-collapsed-source',
  // The newer content release of the assignment's family: an unassigned Library copy.
  release: 'iso-a-release-v2',
  // A live lesson whose Warm-Up and DOL a prepared Recovery V2 migration covers, so the Recovery
  // upgrade has something to write (the plain assignment above has none and answers "already current").
  recoveryLesson: 'iso-a-recovery-lesson',
  // Two violations recorded today on A's class: one whose send to a district form went unanswered, one waiting.
  unknownIncident: 'iso-a-class_iso-a-tap-unknown',
  pendingIncident: 'iso-a-class_iso-a-tap-pending',
  // Two of yesterday's messages to A's family through SchoolStatus: one queued, one claimed by the extension.
  queuedFamilyMessage: `${'a3'.repeat(16)}_1`,
  claimedFamilyMessage: `${'a4'.repeat(16)}_1`,
  familyAttempt: 'iso-a-family-attempt-0001',
  // A classwork assignment of A's class, due two days ago: what a Late Pass reopens.
  lateAssignment: 'iso-a-late-assignment',
  // A Late Pass A's student used on it, its window closed yesterday (latePassStore.mjs's shape).
  latePassUse: 'iso-a-late-pass-use',
  // A's class in Google Classroom, and an assignment of A's posted there (its publication, and a section grade column).
  course: 'iso-a-course',
  classroomAssignment: 'iso-a-classroom-assignment',
  courseWork: 'iso-a-coursework',
  sectionLink: 'iso-a-section-link',
  room: 'iso-a-room',
  // A finished match of A's class, and its result (what finishLiveChallenge writes).
  finishedRoom: 'iso-a-room-finished',
  // A's student's finished Math Path session, and a modeling lab of A's assignment.
  pathSession: 'iso-a-path-session',
  lab: 'iso-a-lab',
  // The lesson the lab belongs to: its lab question names the lab, as a publish stores the two.
  labLesson: 'iso-a-lab-lesson',
  // A's second teacher (never signed in: no uid), a student to be deleted, a duplicate of A's student, and a join code.
  secondTeacherEmail: 'teacher.beta@district-a.test',
  doomedStudent: 'iso-a-doomed',
  duplicateStudent: 'iso-a-duplicate',
  joinCode: 'ISOA23',
  // A Test Cycle of A's class: the lesson, with an assessment policy and a blueprint on the platform's A.2A bank.
  testCycle: 'iso-a-test-cycle',
  // A's student worked on A's assignment on a device that was lost (a session summary, no saved attempt).
  sessionSummary: 'iso-a-session-summary',
  teacherEmail: 'teacher.alpha@district-a.test',
  teacherUid: 'iso-a-teacher-uid',
  // TEAMS notice jobs (functions/lib/teamsNoticeOutbox.js): one queued, one claimed by the extension,
  // in a second class of the same teacher (a class may have one message on its way at a time).
  noticeClass: 'iso-a-notice-class',
  queuedNoticeJob: 'a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1',
  claimedNoticeJob: 'a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2',
  noticeAttempt: 'iso-a-attempt-0001',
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
  'Aurelia', 'Alphaworth', 'District A Fractions', 'District A Algebra', A.teacherEmail, 'Alpha Room', 'District A notice',
]);

const requireFunctions = createRequire(import.meta.url);
const { publicationDocumentId } = requireFunctions('../../../functions/lib/publication.js');
const { compilePathRecordForStorage } = requireFunctions('../../../functions/lib/pathFirestoreShape.js');

// The platform's Math Path bank for one Algebra I skill (A.2A, five families: the launch minimum), stored exactly
// as seedPathQuestionBank stores it. Platform content: one bank for every district, so not stamped.
const PATH_SKILL_BANK = requireFunctions('../../../functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json').documents
  .filter((item) => (item.alignmentKeys || []).includes('texas:A.2A'))
  .map((item) => {
    const compiled = compilePathRecordForStorage({ ...item, active: item.active !== false });
    if (!compiled.ok) throw new Error(`The A.2A bank item ${item.id} does not compile: ${compiled.errors[0]?.message}`);
    const { id, ...fields } = compiled.document;
    return [`pathQuestionBank/${id}`, fields];
  });

/** What makes a lesson a Test Cycle (shared/testCyclePolicy.mjs): a policy, and a blueprint of one A.2A question. */
export const TEST_CYCLE_CONTRACT = Object.freeze({
  assessmentPolicy: { mode: 'testCycle', review: { required: false } },
  testBlueprint: {
    blueprintId: 'iso-a-blueprint', title: 'District A Test',
    targets: [{ targetId: 'a2a', alignmentKey: 'texas:A.2A', questionCount: 1, familyIds: ['mm_A_2A_v2_bounded-range', 'mm_A_2A_v2_decreasing-range-error'] }],
  },
});

const stampA = (data) => ({ ...data, district: DISTRICT_A });

const RECOVERY_LESSON = compileTeacherImport(readFileSync(new URL(`../../../${RECOVERY_MIGRATION.lessonFile}`, import.meta.url), 'utf8')).model.assignmentV5;
const stampB = (data) => ({ ...data, district: DISTRICT_B });

/** Every document of the two districts, as [path, data]. `at(ms)` makes a stored time. */
/** The publication of A's Classroom assignment in A's course (lib/publication.js). */
export const A_PUBLICATION = publicationDocumentId(A.classroomAssignment, A.course);

/**
 * `teacherUid`: district A's teacher's sign-in uid (the harness's account), which
 * the records keyed by a teacher's uid carry (a section grade column).
 */
export const isolationWorld = ({ at = (ms) => new Date(ms), nowMs = Date.now(), teacherUid = A.teacherUid } = {}) => [
  // ---- district A ----
  [`teacherDirectory/${A.teacherEmail}`, stampA({ email: A.teacherEmail, uid: A.teacherUid, displayName: 'Ms Alphaworth', status: 'active', accessLevel: 'teacher' })],
  [`classes/${A.class}`, stampA({ name: 'District A Algebra', period: '1', course: 'algebra1', teacherOfRecord: A.teacherEmail, status: 'active' })],
  [`classes/${A.noticeClass}`, stampA({ name: 'District A Algebra, period 2', period: '2', teacherOfRecord: A.teacherEmail, status: 'active' })],
  [`grades/${A.student}`, stampA({
    firstName: 'Aurelia', lastName: 'Alphaworth', displayName: 'Aurelia Alphaworth', status: 'active', sisStudentId: '1234567',
    classId: A.class, classPeriod: '1', assignedTeacherEmail: A.teacherEmail, assignmentActivity: {}, profile: {},
    gradesByAssignment: { [A.classroomAssignment]: { percent: 80 } },
    // A Warm-Up Recovery on A's assignment, held for the teacher (an item could not be graded).
    sectionRecoveryByAssignment: { [A.assignment]: { warmup: { section: 'warmup', status: 'held', hold: { reason: 'ungradable', itemIds: [] }, plan: { opportunity: 1, items: [] }, results: {}, history: [] } } },
  })],
  // A version-5 lesson, as the platform stores one (the shape of tests/integration/districtBackfill).
  [`assignments/${A.assignment}`, stampA({
    schemaVersion: 5, title: 'District A Fractions', assignment: { title: 'District A Fractions', courseId: 'algebra1' },
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail, assignedClassIds: [A.class], status: 'published', activityRole: 'lesson',
    contentLineage: { familyId: 'iso-a-family', version: 1, releaseStatus: 'superseded' },
    sections: [
      { id: 'warmup', role: 'warmup', title: 'Warm-up', questions: [{ questionId: 'w1', type: 'literal', prompt: 'Add 1/2 and 1/4', answer: '3/4', acceptedAnswers: ['3/4'] }] },
      { id: 'practice', role: 'practice', title: 'Practice', questions: [
        { questionId: 'p1', type: 'multiAnswer', prompt: 'Find the slope through (0, 1) and (3, 3).', answerFields: [{ id: 'm', label: 'Slope', answer: '2/3', answerFormat: 'fraction' }] },
      ] },
    ],
    createdAt: at(nowMs - 86400000), publishedAt: at(nowMs - 86400000),
  })],
  [`assignments/${A.release}`, stampA({
    schemaVersion: 5, title: 'District A Fractions', assignment: { title: 'District A Fractions', courseId: 'algebra1' },
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail, assignedClassIds: [], status: 'draft', activityRole: 'lesson',
    contentLineage: { familyId: 'iso-a-family', version: 2, releaseStatus: 'current' },
    sections: [
      { id: 'warmup', role: 'warmup', title: 'Warm-up', questions: [{ questionId: 'w1', type: 'literal', prompt: 'Add 1/2 and 1/4. Write the sum as a fraction.', answer: '3/4', acceptedAnswers: ['3/4'] }] },
      { id: 'practice', role: 'practice', title: 'Practice', questions: [
        { questionId: 'p1', type: 'multiAnswer', prompt: 'Find the slope through (0, 1) and (3, 3).', answerFields: [{ id: 'm', label: 'Slope', answer: '2/3', answerFormat: 'fraction' }] },
      ] },
    ],
    createdAt: at(nowMs - 3600000),
  })],
  [`assignments/${A.recoveryLesson}`, stampA({
    ...structuredClone(RECOVERY_LESSON),
    id: A.recoveryLesson,
    title: RECOVERY_LESSON.assignment.title,
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail,
    courseProfile: { course: 'algebra1', courseLevel: 'standard' }, rigorVariant: 'standard',
    assignedClassIds: [A.class], assignmentRevision: 1,
    createdAt: at(nowMs - 86400000), publishedAt: at(nowMs - 86400000),
  })],
  [`liveChallengeRooms/${A.room}`, stampA({ title: 'Alpha Room', teacherEmail: A.teacherEmail, classId: A.class, status: 'lobby', createdAt: at(nowMs - 60000) })],
  [`liveChallengeExperience/${A.room}`, stampA({ roomId: A.room, teacherEmail: A.teacherEmail, speedInfluencePercent: 20, playerDisplayMode: 'codeName' })],
  // The seeded room's seat for A's student, not joined yet (what createLiveChallenge writes for each student on the roster).
  [`liveChallengePrivate/${A.room}/players/${A.student}`, { playerKey: 'alpha-player', slot: 0, alias: 'Code 1', joined: false, score: 0 }],
  [`liveChallengeRooms/${A.finishedRoom}`, stampA({ title: 'Alpha Room, finished', teacherEmail: A.teacherEmail, classId: A.class, status: 'finished', challengeMode: 'graphFeatureRush', createdAt: at(nowMs - 3600000) })],
  [`liveChallengeMatchResults/${A.finishedRoom}`, stampA({
    roomId: A.finishedRoom, teacherEmail: A.teacherEmail, classId: A.class, status: 'finished', challengeMode: 'graphFeatureRush', title: 'Alpha Room, finished',
    standings: [{ studentId: A.student, playerKey: 'alpha-finished', alias: 'Code 1', rank: 1, score: 1200, joined: true }], finishedAt: at(nowMs - 1800000),
  })],
  [`liveChallengeInvites/${A.student}`, stampA({ studentId: A.student, roomId: A.room, playerKey: 'alpha-player' })],
  [`teamsNoticeJobs/${A.queuedNoticeJob}`, stampA(noticeJob({ state: 'queued', attempt: null, batchId: 'iso-a-batch-1', nowMs }))],
  [`teamsNoticeJobs/${A.claimedNoticeJob}`, stampA(noticeJob({
    state: 'claimed', batchId: 'iso-a-batch-2', nowMs,
    attempt: { attemptId: A.noticeAttempt, runnerId: 'iso-a-runner', claimedAtMs: nowMs - 1000, leaseUntilMs: nowMs + 10 * 60000 },
  }))],
  // The class's TEAMS section and the copy of its gradebook the extension read
  // (the shape and the document id gradingFunctions.js writes): the student is below 70.
  [`teamsSyncClasses/${A.class}`, stampA({ classId: A.class, teacherEmail: A.teacherEmail, sections: [{ sectionRef: 'iso-a-section' }] })],
  [`teamsSyncClasses/${A.class}/gradebook/${teamsSyncDocId(A.class, 'iso-a-section')}`, {
    copy: JSON.stringify({
      version: TEAMS_COPY_VERSION, sectionRef: 'iso-a-section', readAt: new Date(nowMs - 3600000).toISOString(), markingPeriod: 'MP2',
      averagesRead: true, columns: [], students: [{ sis: '1234567', average: 52, grades: {} }],
    }),
  }],
  [`disciplineIncidents/${A.unknownIncident}`, stampA(incident({ nowMs, type: 'idViolation', form: { state: 'unknown', attempts: 1 } }))],
  [`disciplineIncidents/${A.pendingIncident}`, stampA(incident({ nowMs, type: 'tardy', form: { state: 'pending', attempts: 0 } }))],
  [`familyMessages/${A.queuedFamilyMessage}`, stampA(familyMessage({ nowMs, sequence: 1, state: 'queued', attempt: null }))],
  [`familyMessages/${A.claimedFamilyMessage}`, stampA(familyMessage({
    nowMs, sequence: 1, state: 'claimed', key: 'claimed',
    attempt: { attemptId: A.familyAttempt, runnerId: 'iso-a-runner', claimedAtMs: nowMs - 1000, leaseUntilMs: nowMs + 10 * 60000 },
  }))],
  [`assignments/${A.lateAssignment}`, stampA({
    schemaVersion: 5, title: 'District A Fractions, classwork', assignment: { title: 'District A Fractions, classwork', courseId: 'algebra1' },
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail, assignedClassIds: [A.class], status: 'published', activityRole: 'lesson',
    dueAt: new Date(nowMs - 2 * 86400000).toISOString(),
    sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [{ questionId: 'c1', type: 'literal', prompt: 'Add 1/2 and 1/4', answer: '3/4', acceptedAnswers: ['3/4'] }] }],
    createdAt: at(nowMs - 5 * 86400000), publishedAt: at(nowMs - 5 * 86400000),
  })],
  // A's student's Class Points: enough for a Practice Pass (100).
  [`classPointAccounts/${A.student.length}:${A.student}:${A.class}`, stampA({ studentId: A.student, classId: A.class, balance: 150, lifetimeEarned: 150, lifetimeSpent: 0 })],
  [`latePassUses/${A.latePassUse}`, stampA({
    studentId: A.student, classId: A.class, assignmentId: A.lateAssignment, status: 'redeemed', grantId: null, previousUses: [],
    usedAt: at(nowMs - 3 * 86400000), windowEndsAt: at(nowMs - 86400000), creditBefore: {},
  })],
  // A question saved collapsed, on a lesson of its own (A's main lesson is left as it was), and its intact source.
  [`assignments/${A.collapsedLesson}`, stampA({
    schemaVersion: 5, title: 'District A Lines', assignment: { title: 'District A Lines', courseId: 'algebra1' },
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail, assignedClassIds: [A.class], status: 'published', activityRole: 'lesson',
    sections: [{ id: 'practice', role: 'practice', title: 'Practice', questions: [
      { questionId: 'g1', type: 'functionGraph', prompt: 'Graph y = 2x + 1.', studentActions: ['plot'], studentChoosesX: true, functionSpec: { type: 'linear', m: 1, b: 0 } },
    ] }],
    createdAt: at(nowMs - 86400000), publishedAt: at(nowMs - 86400000),
  })],
  [`assignments/${A.collapsedSource}`, stampA({
    schemaVersion: 5, title: 'District A Lines', assignment: { title: 'District A Lines', courseId: 'algebra1' },
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail, assignedClassIds: [], status: 'published', activityRole: 'lesson',
    sections: [{ id: 'practice', role: 'practice', title: 'Practice', questions: [
      { questionId: 'g1', type: 'functionGraph', prompt: 'Graph y = 2x + 1.', studentActions: ['plot'], workflow: [{ id: 'table', kind: 'table' }, { id: 'plot', kind: 'plot' }], functionSpec: { type: 'linear', m: 2, b: 1 } },
    ] }],
    createdAt: at(nowMs - 86400000),
  })],
  // A's student opened Review My Work on the assignment: a Late Pass is locked until the teacher allows it.
  [`grades/${A.student}/reviewMyWorkOpens/${A.assignment}`, { assignmentId: A.assignment, firstOpenedAtMs: nowMs - 3600000 }],
  [`assignments/${A.classroomAssignment}`, stampA({
    schemaVersion: 5, title: 'District A Fractions, posted to Classroom', assignment: { title: 'District A Fractions, posted to Classroom', courseId: 'algebra1' },
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail, assignedClassIds: [A.class], status: 'published', activityRole: 'lesson',
    dueAt: new Date(nowMs + 7 * 86400000).toISOString(),
    sections: [{ id: 'practice', role: 'practice', title: 'Practice', questions: [{ questionId: 'q1', type: 'literal', prompt: 'Add 1/2 and 1/4', answer: '3/4', acceptedAnswers: ['3/4'] }] }],
    createdAt: at(nowMs - 5 * 86400000), publishedAt: at(nowMs - 5 * 86400000),
  })],
  // Posted before the publications were keyed to a teacher's uid: it belongs to whoever manages the assignment.
  [`classroomLinks/${A_PUBLICATION}`, stampA({
    publicationId: A_PUBLICATION, assignmentId: A.classroomAssignment, courseId: A.course, courseName: 'District A Algebra (Classroom)', classId: A.class,
    status: 'published', courseworkId: A.courseWork, lastForceRequestId: 'iso-force-0001',
  })],
  [`classroomLinks/${A.sectionLink}`, stampA({
    publicationId: A.sectionLink, assignmentId: A.classroomAssignment, courseId: A.course, courseName: 'District A Algebra (Classroom)', classId: A.class,
    publicationKind: 'section', status: 'published', courseworkId: `${A.courseWork}-section`, teacherUid,
  })],
  [`pathSessions/${A.pathSession}`, stampA({
    studentId: A.student, sessionId: A.pathSession, status: 'completed', target: { alignmentKey: 'texas:A.2A' },
    summary: { completedQuestions: 2, correctQuestions: 1, independentSuccesses: 1 }, startedAt: at(nowMs - 7200000), completedAt: at(nowMs - 3600000),
  })],
  // A lab no question of its lesson names is graded for nobody (submitModelingLab), so the lab has a lesson
  // of its own that names it. A's main lesson is left as it was: the content upgrade is driven on it.
  [`assignments/${A.labLesson}`, stampA({
    schemaVersion: 5, title: 'District A Fractions lab', assignment: { title: 'District A Fractions lab', courseId: 'algebra1' },
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail, assignedClassIds: [A.class], status: 'published', activityRole: 'lesson',
    sections: [{ id: 'practice', role: 'practice', title: 'Practice', questions: [
      { questionId: 'lab1', type: 'modelingLab', prompt: 'Find the slope the line needs.', labDefinition: { labId: A.lab, title: 'District A Fractions lab' } },
    ] }],
    createdAt: at(nowMs - 86400000), publishedAt: at(nowMs - 86400000),
  })],
  [`modelingLabDefinitions/${A.lab}`, stampA({
    assignmentId: A.labLesson, title: 'District A Fractions lab', parameters: [{ id: 'm', label: 'm', min: 0, max: 10, step: 1 }],
    evaluation: { targetParameters: { m: 2 } }, teksAlignments: ['A.2A'], rubric: {},
  })],
  [`weeklyPathClassroomConfig/${A.class}`, stampA({ classId: A.class, enabled: true, maxPoints: 50 })],
  [`teacherDirectory/${A.secondTeacherEmail}`, stampA({ email: A.secondTeacherEmail, displayName: 'Mr Alphabeta', status: 'active', active: true, accessLevel: 'teacher' })],
  [`grades/${A.doomedStudent}`, stampA({
    firstName: 'Alma', lastName: 'Alphaworth', displayName: 'Alma Alphaworth', status: 'active',
    classId: A.noticeClass, classPeriod: '2', assignedTeacherEmail: A.teacherEmail, gradesByAssignment: {}, assignmentActivity: {}, profile: {},
  })],
  [`grades/${A.duplicateStudent}`, stampA({
    firstName: 'Aurelia', lastName: 'Alphaworth', displayName: 'Aurelia Alphaworth', status: 'active',
    classId: A.noticeClass, classPeriod: '2', assignedTeacherEmail: A.teacherEmail, gradesByAssignment: {}, assignmentActivity: {}, profile: {},
  })],
  [`classJoinCodes/${A.joinCode}`, stampA({ code: A.joinCode, classId: A.class, className: 'District A Algebra', classPeriod: '1', active: true, createdBy: A.teacherEmail })],
  [`assignments/${A.testCycle}`, stampA({
    schemaVersion: 5, title: 'District A Fractions Test', assignment: { title: 'District A Fractions Test', courseId: 'algebra1' },
    teacherEmail: A.teacherEmail, ownerEmail: A.teacherEmail, assignedClassIds: [A.class], status: 'published', activityRole: 'lesson',
    sections: [
      { id: 'warmup', role: 'warmup', title: 'Warm-up', questions: [{ questionId: 'w1', type: 'literal', prompt: 'Add 1/2 and 1/4', answer: '3/4', acceptedAnswers: ['3/4'] }] },
      { id: 'practice', role: 'practice', title: 'Practice', questions: [
        { questionId: 'p1', type: 'multiAnswer', prompt: 'Find the slope through (0, 1) and (3, 3).', answerFields: [{ id: 'm', label: 'Slope', answer: '2/3', answerFormat: 'fraction' }] },
      ] },
    ],
    ...TEST_CYCLE_CONTRACT,
    createdAt: at(nowMs - 86400000), publishedAt: at(nowMs - 86400000),
  })],
  [`studentSessionSummaries/${A.sessionSummary}`, stampA({ studentId: A.student, assignmentId: A.assignment, classId: A.class, answered: 2, updatedAt: at(nowMs - 3600000) })],
  // ---- the platform's own (one for the whole deployment, so not stamped) ----
  ...PATH_SKILL_BANK,
  // Emails to families through TEAMS turned on, as the platform's administrator turns them on.
  ['disciplineStatus/teamsNotices', { mode: 'on' }],
  // Messages to families through SchoolStatus in test mode, for district A's student only.
  ['disciplineStatus/familyMessaging', { mode: 'test', testDistrictIds: ['1234567'] }],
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
  // A document whose id carries one of A's ids, in any case (studentCredentials/ISO-A-STUDENT, authThrottle/student_ISO-A-STUDENT).
  if (path.split('/').some((segment) => A_IDS.some((id) => segment.toLowerCase().includes(String(id).toLowerCase())))) return true;
  const text = JSON.stringify(data ?? null);
  return [...A_IDS, ...A_MARKERS].some((word) => text.includes(word));
};

/** Did an answer read a district A record into it? */
export const answerReadsDistrictA = (answer) => {
  const text = JSON.stringify(answer ?? null);
  return A_MARKERS.some((word) => text.includes(word));
};

/** A district A TEAMS notice job, in the shape queueTeamsNotices writes. */
function noticeJob({ state, attempt, batchId, nowMs }) {
  return {
    teacherOfRecord: A.teacherEmail, classId: A.noticeClass, classLabel: 'District A Algebra, period 2', classPeriod: '2', sectionRef: 'iso-a-section', batchId,
    students: [{ studentId: A.student, name: 'Aurelia Alphaworth', sis: '1234567', average: 52, readAt: nowMs - 60000 }],
    attachGrade: true, subject: 'District A notice', body: 'Your student is failing District A Algebra.', mode: 'on',
    state, reason: null, attempt, unknownFromLease: false, queuedAtMs: nowMs - 60000, queuedByEmail: A.teacherEmail,
    history: [{ state: 'queued', atMs: nowMs - 60000, by: A.teacherEmail }],
  };
}

/**
 * A time earlier on `nowMs`'s own day in discipline's time zone (disciplineDateKey, the district's): an hour
 * before, or, in the first hour after midnight there, as much earlier as that day allows. Never the day before:
 * the cases ask for "today" (disciplineDateKey of the same nowMs), and an incident an hour before 00:10 in
 * Chicago would be yesterday's, so nothing of today would be found or written.
 */
export const earlierToday = (nowMs, agoMs = 3600000) => {
  for (let back = agoMs; back >= 1000; back = Math.floor(back / 2)) {
    if (disciplineDateKey(nowMs - back) === disciplineDateKey(nowMs)) return nowMs - back;
  }
  return nowMs;
};

/** A violation on A's class today, in the shape recordDisciplineIncident writes. */
function incident({ nowMs, type, form }) {
  const occurredAtMs = earlierToday(nowMs);
  return {
    classId: A.class, classPeriod: '1', classLabel: 'District A Algebra', studentId: A.student, type, detail: '',
    occurredAtMs, occurredAt: new Date(occurredAtMs), dateKey: disciplineDateKey(occurredAtMs),
    teacherOfRecord: A.teacherEmail, recordedByEmail: A.teacherEmail, recordedByUid: A.teacherUid, source: 'teacher', form,
  };
}

/** Yesterday's message to A's student's family, in the shape queueFamilyMessages writes. */
function familyMessage({ nowMs, sequence, state, attempt, key = 'queued' }) {
  const dateKey = disciplineDateKey(nowMs - 86400000);
  return {
    schemaVersion: 1, messageKey: `${A.class}|${dateKey}|${A.student}|${key}`, sequence, teacherOfRecord: A.teacherEmail,
    classId: A.class, classLabel: 'District A Algebra', classPeriod: '1', studentId: A.student, studentName: 'Aurelia Alphaworth', sisStudentId: '1234567',
    dateKey, incidentIds: [A.unknownIncident], subject: 'District A notice', body: 'Aurelia arrived late to District A Algebra.', contactCategory: 'attendance',
    mode: 'test', state, reason: null, attempt, unknownFromLease: false, queuedAtMs: nowMs - 86400000, queuedByEmail: A.teacherEmail,
    history: [{ state: 'queued', atMs: nowMs - 86400000, by: A.teacherEmail }],
  };
}

/** gradingFunctions.js teamsSyncDocId: a class's TEAMS documents, one per section. */
function teamsSyncDocId(classId, key) {
  return `${classId}~${crypto.createHash('sha256').update(`${classId}|${key}`).digest('hex').slice(0, 40)}`;
}
