// A VALID DISTRICT A RECORD FOR EVERY COLLECTION, AND WHO ITS OWNER IS: the
// per-collection table the isolation matrix is generated from
// (helpers/districtIsolationMatrix.mjs; docs/plans/2026-12-10-district-rules-enforcement-design.md,
// "the matrix").
//
// Every collection path of the tenancy inventory and of firestore.rules has
// exactly one entry here, of one of three kinds:
//
//   generic(why)      today's rules give no browser anything on this path
//                     (`if false`, or no match at all and the closing
//                     catch-all), so any record is a valid one. The matrix
//                     still runs every case against it: the day a rule opens
//                     the path, the table goes red. The generator refuses a
//                     generic entry on a path whose rules grant something.
//   record({...})     a record shaped so that today's rules let district A's
//                     own people reach it where they can:
//                       id       the document's id (a function of the run's
//                                context when it depends on the clock);
//                       parent   the parent document, for a subcollection;
//                       data     the record as the server or the owner left it;
//                       create   what is sent to create it (default: data);
//                       update   the change sent to update it;
//                       list     the query each kind of person would make.
//   notSeeded(why)    no valid record could be made: the collection is
//                     listed as NOT YET SEEDED with this reason. Never a
//                     silent skip.
//
// THE OWNER. Every record belongs to the one district A student (S_A, in
// class-a, whose teacher of record is teacher.a@example.test) or to that
// teacher. Fields that say whose record it is (ownerUid, teacherEmail,
// authorizedTeacherEmails, studentId) name the owner whoever is asking.
// Fields that say who is doing the write (createdByEmail on a note, the
// reviewer of a fact, the person confirming an upload) name the person
// asking, as a real browser would send them: that is the honest attempt.
//
// THE WORLD. A few documents other rules read (the student's roster row,
// the class, the assignment, the presence a raised hand is on, the live
// game and its invite, an accepted Spotlight) are seeded once per
// collection, all district A's; and the different person of district B's
// own roster row and class, district B's.
//
// Times: `ctx.serverTime` is the browser's server timestamp (the rules
// compare it to request.time), `ctx.timestamp(ms)` a stored time,
// `ctx.nowMs` the start of this collection's cases. The table imports no
// Firebase SDK: the runner supplies those values.
//
// Synthetic identities only.

export const S_A = 'S_A';
export const T_A = 'teacher.a@example.test';
export const TEACHER_UID = 'uid-teacher';
export const CLASS_A = 'class-a';
export const ASSIGNMENT_A = 'asg-a';
export const ROOM_A = 'room-a';
export const PLAYER_A = 'player-a';
export const LIVE_SPOTLIGHT = 'spot-live';

const MINUTE = 60 * 1000;
const owned = { studentId: S_A, classId: CLASS_A, authorizedTeacherEmails: [T_A] };

export const generic = (why) => Object.freeze({ kind: 'generic', why });
export const record = (spec) => Object.freeze({ kind: 'record', ...spec });
export const notSeeded = (why) => Object.freeze({ kind: 'notSeeded', why });

const SERVER_ONLY = 'Today\'s rules refuse every browser request on this path (`if false`).';
const NO_MATCH = 'firestore.rules has no match for this path: the closing catch-all refuses every browser request.';

/** The documents other rules read, all district A's. Stamping is the generator's job. */
export const WORLD = (ctx) => [
  ['grades/S_A', {
    status: 'active', classId: CLASS_A, classPeriod: '1', assignedTeacherEmail: T_A,
    profile: { accommodations: ['calculator'], modifications: [] }, gradesByAssignment: {}, assignmentActivity: {},
  }],
  [`classes/${CLASS_A}`, { name: 'Algebra I', period: '1', teacherOfRecord: T_A }],
  [`assignments/${ASSIGNMENT_A}`, {
    title: 'Matrix assignment', teacherEmail: T_A, assignedClassIds: [CLASS_A],
    questions: [{ prompt: '1 + 1' }, { prompt: '2 + 2' }],
  }],
  [`presence/${S_A}`, { studentId: S_A, assignmentId: ASSIGNMENT_A, helpRequestedAt: ctx.nowMs - MINUTE, updatedAt: ctx.nowMs }],
  [`liveChallengeInvites/${S_A}`, { studentId: S_A, roomId: ROOM_A, playerKey: PLAYER_A }],
  [`liveChallengeRooms/${ROOM_A}`, { teacherEmail: T_A, classId: CLASS_A, status: 'running' }],
  // The different person of district B has a world of their own there: a roster row in their class, with their teacher.
  ['grades/S_B', {
    status: 'active', classId: 'class-b', classPeriod: '1', assignedTeacherEmail: 'teacher.b@example.test',
    profile: { accommodations: [], modifications: [] }, gradesByAssignment: {}, assignmentActivity: {}, district: 'district-b',
  }],
  ['classes/class-b', { name: 'Algebra I', period: '1', teacherOfRecord: 'teacher.b@example.test', district: 'district-b' }],
  [`liveSpotlightRequests/${LIVE_SPOTLIGHT}`, {
    requestId: LIVE_SPOTLIGHT, studentId: S_A, classId: CLASS_A, teacherEmail: T_A, teacherUid: TEACHER_UID,
    assignmentId: ASSIGNMENT_A, status: 'accepted', requestedAt: ctx.timestamp(ctx.nowMs - MINUTE),
    expiresAt: ctx.timestamp(ctx.spotlightExpiresMs),
  }],
];

const worldDoc = (path) => (ctx) => WORLD(ctx).find(([at]) => at === path)[1];
const staffEmail = (who) => who.email ?? T_A;
const byStudent = (who) => (who.kind === 'student' ? [['studentId', '==', who.studentId]] : null);

/** Collection path -> entry. */
export const ISOLATION_SEEDS = Object.freeze({
  // ---- a student's roster row and what sits beneath it ----
  grades: record({
    id: S_A,
    data: worldDoc('grades/S_A'),
    // The one field a student's own browser may change; the teacher of record may change it too.
    update: () => ({ assignmentActivity: { [ASSIGNMENT_A]: { activeSeconds: 30 } } }),
    list: (who) => (['teacher', 'administrator'].includes(who.kind) ? [['assignedTeacherEmail', '==', who.email]] : null),
  }),
  'grades/responseDetail': record({
    parent: 'grades/S_A', id: ASSIGNMENT_A,
    data: () => ({ studentId: S_A, assignmentId: ASSIGNMENT_A, questions: { 0: { response: '2' } } }),
    update: () => ({ questions: { 0: { response: '3' } } }),
  }),
  'grades/supportProfileRevisions': record({
    parent: 'grades/S_A', id: 'revision-a',
    data: (ctx) => supportRevision(ctx, T_A),
    create: (ctx, who) => supportRevision(ctx, staffEmail(who)),
  }),
  'grades/accommodationAdjustments': record({
    parent: 'grades/S_A', id: 'adjustment-a',
    data: () => ({ ...owned, supportId: 'extra-time', minutes: 10 }),
  }),
  'grades/supportEvidence': record({
    parent: 'grades/S_A', id: 'evidence-a',
    data: (ctx) => staffEvidence(ctx, T_A),
    create: (ctx, who) => (who.kind === 'student' ? {
      schemaVersion: 1, studentId: S_A, classId: CLASS_A, supportId: 'calculator', classification: 'accommodation',
      eventType: 'used', source: 'automatic-telemetry', actorType: 'student', authorizedTeacherEmails: [T_A], occurredAt: ctx.serverTime,
    } : staffEvidence(ctx, staffEmail(who))),
    // The author adds a note within fifteen minutes (staffNoteAfterValid).
    update: (ctx) => ({ note: 'Checked in with the student.', noteAddedAt: ctx.serverTime }),
  }),
  'grades/supportServiceLog': record({
    parent: 'grades/S_A', id: 'service-a',
    data: (ctx) => serviceLogEntry(ctx, T_A),
    create: (ctx, who) => serviceLogEntry(ctx, staffEmail(who)),
  }),
  'grades/sisGradebookSnapshots': record({
    parent: 'grades/S_A', id: 'snapshot-a',
    data: (ctx) => sisSnapshot(ctx, T_A),
    create: (ctx, who) => sisSnapshot(ctx, staffEmail(who)),
  }),
  'grades/attendanceExtensionGrants': record({ parent: 'grades/S_A', id: 'grant-a', data: () => ({ ...owned, assignmentId: ASSIGNMENT_A, days: 2 }) }),
  'grades/assignmentOverrideEvents': record({ parent: 'grades/S_A', id: 'override-event-a', data: () => ({ ...owned, assignmentId: ASSIGNMENT_A, kind: 'excused' }) }),
  'grades/engagementMinutes': record({
    parent: 'grades/S_A',
    // One ledger per assignment and UTC day: the id is the day's.
    id: (ctx) => `${ASSIGNMENT_A}__${ctx.utcDay}`,
    data: (ctx) => ({ schemaVersion: 1, studentId: S_A, assignmentId: ASSIGNMENT_A, utcDay: ctx.utcDay, minutes: [ctx.seedMinute], lastRecordedAt: ctx.timestamp(ctx.nowMs) }),
    create: (ctx) => ({ schemaVersion: 1, studentId: S_A, assignmentId: ASSIGNMENT_A, utcDay: ctx.utcDay, minutes: [ctx.minuteNow()], lastRecordedAt: ctx.serverTime }),
    update: (ctx) => ({ minutes: [ctx.seedMinute, ctx.minuteNow()], lastRecordedAt: ctx.serverTime }),
  }),
  'grades/attemptSignals': record({
    parent: 'grades/S_A', id: `${ASSIGNMENT_A}__0__hardFirstTry`,
    data: (ctx) => ({
      schemaVersion: 1, studentId: S_A, assignmentId: ASSIGNMENT_A, questionIndex: 0, kind: 'hardFirstTry', attemptNumber: 1,
      recordedAt: ctx.serverTime, activityRole: 'classwork', partCount: 1, difficultyBand: 5,
    }),
    // A teacher marks the fact reviewed, once, in their own name.
    update: (ctx, who) => ({ dismissedAt: ctx.serverTime, dismissedByEmail: who.email }),
  }),
  'grades/scratchpads': record({
    parent: 'grades/S_A', id: ASSIGNMENT_A,
    data: () => ({ ...owned, assignmentId: ASSIGNMENT_A, strokes: [] }),
    update: () => ({ strokes: [{ x: 1, y: 2 }] }),
  }),
  'grades/evidenceEvents': record({ parent: 'grades/S_A', id: 'evidence-event-a', data: () => ({ ...owned, assignmentId: ASSIGNMENT_A, kind: 'answered' }) }),
  'grades/gradeOverrideAudits': generic(SERVER_ONLY),
  'grades/responseInspectionEvidence': generic(SERVER_ONLY),
  'grades/misconceptionEvidence': generic(SERVER_ONLY),
  'grades/ccmrProgress': generic(NO_MATCH),
  'grades/latePassSolutionUnlocks': generic(NO_MATCH),
  'grades/reviewMyWorkOpens': generic(NO_MATCH),

  // ---- a student's records kept beside the roster row ----
  studentSupportEvents: record({
    data: () => ({ ...owned, createdByEmail: T_A, kind: 'note', note: 'Moved seats.' }),
    create: (ctx, who) => ({ ...owned, createdByEmail: staffEmail(who), authorizedTeacherEmails: [staffEmail(who)], kind: 'note', note: 'Moved seats.' }),
  }),
  parentContactLogs: record({
    data: (ctx) => contactLog(ctx, T_A),
    create: (ctx, who) => contactLog(ctx, staffEmail(who)),
  }),
  studentPathInterventions: record({ id: S_A, data: () => ({ studentId: S_A, skill: 'A.1', note: 'Small group.' }) }),
  studentCcmrPlans: record({ id: S_A, data: () => ({ ...owned, plan: 'college' }) }),
  studentSessionSummaries: record({ data: () => ({ ...owned, minutes: 20 }) }),
  classPointAccounts: record({ id: `${S_A.length}:${S_A}:${CLASS_A}`, data: () => ({ ...owned, balance: 5 }) }),
  classPointTransactions: record({ data: () => ({ ...owned, points: 1 }) }),
  classPointIdempotencyKeys: generic(SERVER_ONLY),
  classPointRewardRedemptions: record({
    data: () => ({ studentId: S_A, classId: CLASS_A, rewardId: 'reward-a' }),
    list: (who) => byStudent(who) ?? (['teacher', 'administrator'].includes(who.kind) ? [['classId', '==', CLASS_A]] : null),
  }),
  rewardGrants: record({ data: () => ({ ...owned, rewardId: 'reward-a' }) }),
  classRewardCatalogs: record({ id: CLASS_A, data: () => ({ classId: CLASS_A, rewards: [{ id: 'reward-a', cost: 3 }] }) }),
  latePassUses: record({ data: () => ({ ...owned, assignmentId: ASSIGNMENT_A }) }),
  latePassClassPolicies: record({ id: CLASS_A, data: () => ({ classId: CLASS_A, passesPerTerm: 2 }) }),
  // The restroom pass (docs/plans/2026-12-16-restroom-pass-district-design.md, section 10; build step 2).
  restroomPassClassPolicies: record({ id: CLASS_A, data: () => ({ classId: CLASS_A, enabled: true }) }),
  restroomPassBoards: record({ id: CLASS_A, data: () => ({ waiting: ['token-a'], outCount: 0, maxOutAtOnce: 1 }) }),
  // An open pass: the class's current teacher reads it, by the class, open == true and the district (the rules compare
  // the reader's district with the record's, build step 4, so the teacher's strip asks it).
  restroomPassRequests: record({
    data: () => ({ classId: CLASS_A, studentId: S_A, teacherEmail: T_A, kind: 'regular', status: 'waiting', open: true, lineToken: 'token-a' }),
    list: (who) => (['teacher', 'administrator'].includes(who.kind) ? [['classId', '==', CLASS_A], ['open', '==', true], ['district', '==', 'district-a']] : null),
  }),
  // The student's own ticket, asked for by their own id and their own district.
  restroomPassTickets: record({
    data: () => ({ classId: CLASS_A, studentId: S_A, status: 'waiting', lineToken: 'token-a', goAt: null }),
    // District A's own ticket, by its student and its district: with the rules enforcing districts, only A's
    // sign-in may ask for it (the draft keeps the full check on this list: it is not an owner-tied one).
    list: (who) => (who.kind === 'student' ? [['studentId', '==', who.studentId], ['district', '==', 'district-a']] : null),
  }),
  restroomPassStudentStatus: record({
    id: `${CLASS_A}__${S_A}`,
    data: () => ({ classId: CLASS_A, studentId: S_A, weekKey: '2027-01-11', usedThisWeek: 1, thisWeek: {} }),
    list: (who) => (['teacher', 'administrator'].includes(who.kind) ? [['classId', '==', CLASS_A], ['district', '==', 'district-a']] : null),
  }),
  restroomPassMarks: record({
    id: `${CLASS_A}__${S_A}`,
    data: () => ({ classId: CLASS_A, studentId: S_A, setAt: '2027-01-11T15:00:00.000Z', setBy: T_A }),
    list: (who) => (['teacher', 'administrator'].includes(who.kind) ? [['classId', '==', CLASS_A], ['district', '==', 'district-a']] : null),
  }),
  restroomPassShares: generic(SERVER_ONLY),
  hallPassOutbox: generic(SERVER_ONLY),
  classRewardRequests: record({ data: () => ({ ...owned, rewardId: 'reward-a', status: 'pending' }) }),
  presence: record({
    id: S_A,
    data: worldDoc(`presence/${S_A}`),
    update: () => ({ questionIndex: 1 }),
  }),
  helpAcknowledgements: record({
    id: S_A,
    data: (ctx) => acknowledgement(ctx, T_A),
    create: (ctx, who) => acknowledgement(ctx, staffEmail(who)),
    update: (ctx) => ({ status: 'onMyWay', acknowledgedAt: ctx.serverTime }),
  }),
  askTeacherQuestions: record({
    id: `${S_A}__${ASSIGNMENT_A}__0`,
    data: (ctx) => ({
      schemaVersion: 1, studentId: S_A, classId: CLASS_A, teacherEmail: T_A, assignmentId: ASSIGNMENT_A, questionIndex: 0,
      text: 'Why is it 2?', status: 'open', createdAt: ctx.serverTime, updatedAt: ctx.serverTime,
    }),
    // The student edits their open question; anyone else would answer it.
    update: (ctx, who) => (who.kind === 'student'
      ? { text: 'Why is it 2 and not 3?', updatedAt: ctx.serverTime }
      : { status: 'answered', answer: 'Count again on your fingers.', answeredBy: who.email, answeredAt: ctx.serverTime, updatedAt: ctx.serverTime }),
  }),
  walkthroughSessions: record({
    id: 'walk-a',
    data: () => ({ sessionId: 'walk-a', ownerUid: TEACHER_UID, teacherEmail: T_A, classId: CLASS_A, assignmentId: ASSIGNMENT_A, step: 1 }),
    update: () => ({ step: 2 }),
    list: (who) => (['teacher', 'administrator'].includes(who.kind) ? [['ownerUid', '==', who.uid]] : null),
  }),
  liveSpotlightRequests: record({
    id: 'spot-a',
    data: (ctx) => ({
      requestId: 'spot-a', studentId: S_A, classId: CLASS_A, teacherEmail: T_A, teacherUid: TEACHER_UID, assignmentId: ASSIGNMENT_A,
      status: 'requested', requestedAt: ctx.serverTime, expiresAt: ctx.timestamp(ctx.spotlightExpiresMs),
    }),
    // The student accepts the request; the teacher who asked stops it.
    update: (ctx, who) => (who.kind === 'student'
      ? { status: 'accepted', respondedAt: ctx.serverTime }
      : { status: 'stopped', stoppedAt: ctx.serverTime, stoppedBy: 'teacher' }),
    list: (who) => byStudent(who) ?? (['teacher', 'administrator'].includes(who.kind)
      ? [['teacherEmail', '==', who.email], ['classId', '==', CLASS_A], ['studentId', '==', S_A]] : null),
  }),
  liveSpotlightFrames: record({
    id: LIVE_SPOTLIGHT,
    data: (ctx) => ({
      schemaVersion: 1, requestId: LIVE_SPOTLIGHT, studentId: S_A, assignmentId: ASSIGNMENT_A, assignmentTitle: 'Matrix assignment',
      questionIndex: 0, studentLabel: 'Student A', question: '1 + 1', work: '2', updatedAtMs: ctx.nowMs,
      updatedAt: ctx.serverTime, expiresAt: ctx.timestamp(ctx.spotlightExpiresMs),
    }),
    update: (ctx) => ({ work: '2, checked', updatedAtMs: ctx.nowMs + 1, updatedAt: ctx.serverTime }),
  }),

  // ---- Live Challenge ----
  liveChallengeInvites: record({ id: S_A, data: worldDoc(`liveChallengeInvites/${S_A}`) }),
  liveChallengeRooms: record({ id: ROOM_A, data: worldDoc(`liveChallengeRooms/${ROOM_A}`) }),
  'liveChallengeRooms/players': record({ parent: `liveChallengeRooms/${ROOM_A}`, id: PLAYER_A, data: () => ({ studentId: S_A, name: 'Student A', score: 0 }) }),
  'liveChallengeRooms/standings': record({ parent: `liveChallengeRooms/${ROOM_A}`, id: 'snapshot-1', data: () => ({ ranks: [{ playerKey: PLAYER_A, rank: 1 }] }) }),
  'liveChallengeRooms/rounds': record({ parent: `liveChallengeRooms/${ROOM_A}`, id: '0', data: () => ({ prompt: '1 + 1', status: 'open' }) }),
  'liveChallengeRooms/hostRounds': record({ parent: `liveChallengeRooms/${ROOM_A}`, id: '0', data: () => ({ prompt: '1 + 1', answer: '2' }) }),
  'liveChallengeRooms/playerSummaries': record({ parent: `liveChallengeRooms/${ROOM_A}`, id: S_A, data: () => ({ studentId: S_A, correct: 1 }) }),
  'liveChallengeRooms/solutions': record({ parent: `liveChallengeRooms/${ROOM_A}`, id: '0', data: () => ({ solution: '2' }) }),
  'liveChallengeRooms/diagnostics': record({ parent: `liveChallengeRooms/${ROOM_A}`, id: PLAYER_A, data: () => ({ studentId: S_A, latencyMs: 120 }) }),
  liveChallengeTeacherActive: record({ id: T_A, data: () => ({ roomId: ROOM_A, teacherEmail: T_A, status: 'running' }) }),
  liveChallengeReports: record({ id: ROOM_A, data: () => ({ roomId: ROOM_A, teacherEmail: T_A, players: [{ studentId: S_A, name: 'Student A', rank: 1 }] }) }),
  liveChallengeClassMemory: record({ id: CLASS_A, data: () => ({ classId: CLASS_A, teacherEmail: T_A, games: 1 }) }),
  liveChallengeAchievementJobs: generic(SERVER_ONLY),
  liveChallengeDryRuns: generic(SERVER_ONLY),
  liveChallengeMatchResults: generic(SERVER_ONLY),
  liveChallengePrivate: generic(SERVER_ONLY),
  'liveChallengePrivate/players': generic(SERVER_ONLY),
  'liveChallengePrivate/rounds': generic(SERVER_ONLY),
  liveChallengeExperience: generic(NO_MATCH),

  // ---- My Math Path ----
  pathHistory: record({ id: S_A, data: () => ({ studentId: S_A, sessions: [] }), update: () => ({ sessions: [{ skill: 'A.1' }] }) }),

  // ---- assignments ----
  assignments: record({
    id: ASSIGNMENT_A,
    data: worldDoc(`assignments/${ASSIGNMENT_A}`),
    update: () => ({ title: 'Matrix assignment, edited' }),
    // The student's class query (studentListsOwnClassAssignments).
    list: (who) => (who.kind === 'student' ? [['assignedClassIds', 'array-contains', CLASS_A]]
      : ['teacher', 'administrator'].includes(who.kind) ? [['teacherEmail', '==', who.email]] : null),
  }),
  studentAssignmentOverrides: record({ id: `${S_A.length}:${S_A}:${ASSIGNMENT_A}`, data: () => ({ ...owned, assignmentId: ASSIGNMENT_A, excused: true }) }),
  assignmentOverrideArchives: record({ data: () => ({ assignmentId: ASSIGNMENT_A, archivedFrom: 'studentOverrides' }) }),
  assignmentKeys: record({ id: ASSIGNMENT_A, data: () => ({ assignmentId: ASSIGNMENT_A, keys: ['2', '4'] }) }),
  assignmentAuthoringDrafts: record({
    data: () => ({ title: 'Draft', authoringReview: { ownerUid: TEACHER_UID } }),
    update: () => ({ title: 'Draft, edited' }),
    list: (who) => (['teacher', 'administrator'].includes(who.kind) ? [['authoringReview.ownerUid', '==', who.uid]] : null),
  }),
  assignmentQuestionReviews: record({
    data: () => ({ ownerUid: TEACHER_UID, assignmentId: ASSIGNMENT_A, note: 'Question 2 reads well.' }),
    update: () => ({ note: 'Question 2 checked.' }),
  }),
  assignmentReviewScreenshots: record({
    data: () => ({ ownerUid: TEACHER_UID, assignmentId: ASSIGNMENT_A, caption: 'Question 2' }),
    update: () => ({ caption: 'Question 2, again' }),
  }),
  assignmentAiAudit: generic(NO_MATCH),
  assignmentAiUsage: generic(NO_MATCH),
  assignmentCcmrHydrationAudit: generic(NO_MATCH),
  assignmentDeletionLog: generic(SERVER_ONLY),
  assignmentPlatformIssues: generic(SERVER_ONLY),
  assignmentRepairAudits: generic(SERVER_ONLY),
  assignmentRepairHistory: generic(SERVER_ONLY),
  assignmentVersionEvents: generic(SERVER_ONLY),

  // ---- drafts, checkpoints and receipts a student's device keeps ----
  studentResponseCheckpoints: record({
    id: 'checkpoint-a',
    data: (ctx) => ({
      studentId: S_A, documentId: 'checkpoint-a', assignmentId: ASSIGNMENT_A, questionIndex: 0, questionId: 'q0', variantIndex: 0,
      generationKey: 'gen-1', activityRole: 'classwork', secure: false, schemaVersion: 2, serverAcknowledgedAt: ctx.serverTime,
      status: 'active', candidateFinalizeAt: null, isComplete: false, revision: 1, previousTotalAttempts: 0, response: '2',
    }),
    update: (ctx) => ({ revision: 2, response: '3', serverAcknowledgedAt: ctx.serverTime }),
  }),
  studentWorkspaceDrafts: record({
    id: `${S_A}__${ASSIGNMENT_A}`,
    data: (ctx) => ({
      studentId: S_A, assignmentId: ASSIGNMENT_A, documentId: `${S_A}__${ASSIGNMENT_A}`, secure: false, schemaVersion: 1,
      updatedAt: ctx.serverTime, drafts: { 0: '2' },
    }),
    update: (ctx) => ({ drafts: { 0: '3' }, updatedAt: ctx.serverTime }),
  }),
  studentSubmissionReceipts: record({ data: () => ({ studentId: S_A, actionId: 'action-a', disposition: 'accepted' }) }),
  studentDevicePersistenceReports: record({ data: () => ({ studentId: S_A, queued: 0 }) }),
  studentPersistenceResolutions: record({ data: () => ({ studentId: S_A, assignmentId: ASSIGNMENT_A, resolution: 'released' }) }),

  // ---- settings and a teacher's own preferences ----
  // `settings` is one document per name for the whole deployment today (not stamped: it moves to a district's own path).
  settings: record({ id: 'classSchedule', data: () => ({ periods: ['1'] }), update: () => ({ periods: ['1', '2'] }) }),
  teacherPreferences: record({
    id: TEACHER_UID,
    data: (ctx) => ({ classroomTopicStyle: 'module', updatedAt: ctx.serverTime }),
    update: (ctx) => ({ classroomTopicStyle: 'week', updatedAt: ctx.serverTime }),
  }),

  // ---- classes ----
  classes: record({ id: CLASS_A, data: worldDoc(`classes/${CLASS_A}`), update: () => ({ name: 'Algebra I, period 1' }) }),
  'classes/classPointAnnouncements': record({ parent: `classes/${CLASS_A}`, id: 'announcement-a', data: () => ({ text: 'Great work today.' }) }),

  // ---- question banks a district's teachers write ----
  modelingLabDefinitions: record({ data: () => ({ title: 'Ramp lab', teacherEmail: T_A }), update: () => ({ title: 'Ramp lab, v2' }) }),
  examQuestionBank: record({ data: () => ({ prompt: 'Solve 2x = 4.', teacherEmail: T_A }), update: () => ({ prompt: 'Solve 2x = 6.' }) }),

  // ---- mastery ----
  studentMasteryProfiles: record({ id: S_A, data: () => ({ ...owned, skills: { 'A.1': 0.8 } }) }),
  studentMasteryHistory: record({ id: S_A, data: () => ({ ...owned, entries: 3 }) }),
  studentRetentionSchedules: record({ id: S_A, data: () => ({ ...owned, nextReview: '2026-12-17' }) }),

  // ---- Grade Transfer ----
  gradeTransferSnapshots: record({
    id: 'transfer-a',
    data: (ctx) => ({
      transferId: 'transfer-a', teacherUid: TEACHER_UID, teacherEmail: T_A, classId: CLASS_A, assignmentId: ASSIGNMENT_A,
      assignmentTitle: 'Matrix assignment', exportKind: 'grades', createdAt: ctx.serverTime, rows: [{ studentId: S_A, grade: 90 }],
      withheld: [], fileName: 'grades.csv', packageId: 'package-a',
    }),
    // The teacher confirms the upload, once, in their own name.
    update: (ctx, who) => ({ uploadConfirmedAt: ctx.serverTime, uploadConfirmedByUid: who.uid, uploadConfirmedByEmail: who.email }),
    list: (who) => (['teacher', 'administrator'].includes(who.kind) ? [['teacherUid', '==', who.uid], ['classId', '==', CLASS_A]] : null),
  }),

  // ---- the platform's own (not stamped) ----
  platformFlags: record({ id: 'matrixFlag', data: () => ({ enabled: false }) }),
  platformHealthDaily: record({ id: '2026-12-10', data: () => ({ crashes: 0 }) }),
  platformMigrations: record({ data: () => ({ done: true }) }),
  pathQuestionBank: record({ data: () => ({ prompt: '3 + 4', course: 'algebra-1' }), update: () => ({ prompt: '3 + 5' }) }),
  pathCoverage: record({ id: 'algebra-1', data: () => ({ skills: 10 }) }),
  pathReleaseState: record({ id: 'live', data: () => ({ release: 'r1' }) }),
  'pathReleaseState/documentIndex': record({ parent: 'pathReleaseState/live', id: 'shard-0', data: () => ({ ids: ['q1'] }) }),
  pathReleaseJobs: record({ data: () => ({ status: 'done' }) }),
  'pathReleaseJobs/chunks': record({ parent: 'pathReleaseJobs/record-a', id: 'chunk-0', data: () => ({ ids: ['q1'] }) }),
  adminControl: generic(NO_MATCH),
  classroomPushQueueState: generic(NO_MATCH),
  pathBankReleases: generic(NO_MATCH),
  pathContentReleases: generic(NO_MATCH),
  platformHealthReporters: generic(SERVER_ONLY),

  // ---- a district's own record ----
  districts: generic(SERVER_ONLY),
  'districts/settings': generic(SERVER_ONLY),
  'districts/status': generic(SERVER_ONLY),
  // The pilot results report's records (functions/lib/pilotSnapshotStore.js): server only, under the district's record.
  'districts/pilots': generic(SERVER_ONLY),
  // Three levels down: the pilot they sit under is named, as a record seed's parent is.
  'districts/pilots/weeks': Object.freeze({ ...generic(SERVER_ONLY), parent: 'districts/record-a/pilots/record-a' }),
  'districts/pilots/members': Object.freeze({ ...generic(SERVER_ONLY), parent: 'districts/record-a/pilots/record-a' }),

  // ---- the rest: server only, or no match at all ----
  activePathLocks: generic(SERVER_ONLY),
  adminAuditLog: generic(SERVER_ONLY),
  authThrottle: generic(SERVER_ONLY),
  classJoinCodes: generic(SERVER_ONLY),
  classroomCourseMappings: generic(NO_MATCH),
  classroomGradeCheckpointState: generic(NO_MATCH),
  classroomGradeSyncs: generic(SERVER_ONLY),
  classroomLinks: generic(SERVER_ONLY),
  classroomMaterialLinks: generic(NO_MATCH),
  classroomPushQueue: generic(NO_MATCH),
  classroomReconcileRuns: generic(SERVER_ONLY),
  classroomRosterLinks: generic(SERVER_ONLY),
  classroomSectionGradeCheckpointState: generic(NO_MATCH),
  disciplineIncidents: generic(SERVER_ONLY),
  disciplineSettings: generic(SERVER_ONLY),
  disciplineStatus: generic(SERVER_ONLY),
  examIntegrityEvents: generic(SERVER_ONLY),
  examSessions: generic(SERVER_ONLY),
  'examSessions/items': generic(SERVER_ONLY),
  examSubmissions: generic(SERVER_ONLY),
  familyMessages: generic(SERVER_ONLY),
  familyOutreachSettings: generic(SERVER_ONLY),
  growthRewardState: generic(NO_MATCH),
  masteryEvidenceApplications: generic(SERVER_ONLY),
  modelingLabSubmissions: generic(SERVER_ONLY),
  oauthStates: generic(SERVER_ONLY),
  outsideIds: generic(SERVER_ONLY),
  pathSessions: generic(SERVER_ONLY),
  pathSubmissions: generic(SERVER_ONLY),
  schools: generic(SERVER_ONLY),
  secureTestManifests: generic(SERVER_ONLY),
  studentAccountMerges: generic(SERVER_ONLY),
  'studentAccountMerges/parts': generic(SERVER_ONLY),
  studentAliases: generic(SERVER_ONLY),
  studentCredentials: generic(SERVER_ONLY),
  studentDirectory: generic(SERVER_ONLY),
  studentPathInterventionAudit: generic(NO_MATCH),
  teacherDirectory: generic(SERVER_ONLY),
  teacherIntegrations: generic(SERVER_ONLY),
  teamsNoticeJobs: generic(SERVER_ONLY),
  teamsNoticeSettings: generic(SERVER_ONLY),
  teamsSyncClasses: generic(SERVER_ONLY),
  'teamsSyncClasses/gradebook': generic(SERVER_ONLY),
  'teamsSyncClasses/mirror': generic(SERVER_ONLY),
  'teamsSyncClasses/reportCard': generic(SERVER_ONLY),
  teamsSyncLedger: generic(SERVER_ONLY),
  teamsSyncTargets: generic(SERVER_ONLY),
  testCycleAnswerReleases: generic(NO_MATCH),
  testCycleClassSittings: generic(SERVER_ONLY),
  testCycleCorrectionPlans: generic(SERVER_ONLY),
  testCycleOperations: generic(SERVER_ONLY),
  testCycleRecords: generic(SERVER_ONLY),
  testCycleRetestPlans: generic(SERVER_ONLY),
  weeklyPathClassroomConfig: generic(NO_MATCH),
  weeklyPathClassWeekGoals: generic(NO_MATCH),
  weeklyPathClassroomSyncs: generic(NO_MATCH),
  weeklyPathGoalSnapshots: generic(SERVER_ONLY),
});

function supportRevision(ctx, author) {
  return {
    schemaVersion: 1, studentId: S_A, classId: CLASS_A, revision: 1, status: 'active', sourceLabel: 'IEP',
    accommodations: ['calculator'], modifications: [], effectiveStart: '2026-12-01',
    createdByEmail: author, authorizedTeacherEmails: [author], createdAt: ctx.serverTime,
  };
}

function staffEvidence(ctx, author) {
  return {
    schemaVersion: 1, studentId: S_A, classId: CLASS_A, supportId: 'calculator', classification: 'accommodation',
    eventType: 'teacher-documented', source: 'teacher-click', actorType: 'teacher', actorEmail: author,
    authorizedTeacherEmails: [author], occurredAt: ctx.serverTime,
  };
}

function serviceLogEntry(ctx, author) {
  return {
    schemaVersion: 1, studentId: S_A, classId: CLASS_A, dateKey: '2026-12-10', minutes: 30, serviceType: 'co-teaching',
    classification: 'service', providerRole: 'teacher-of-record', createdByEmail: author, authorizedTeacherEmails: [author],
    createdAt: ctx.serverTime,
  };
}

function sisSnapshot(ctx, author) {
  return {
    schemaVersion: 1, studentId: S_A, classId: CLASS_A, layout: 'wide', matchedBy: 'sis-id', items: [{ label: 'Quiz 1', score: 90 }],
    importedByEmail: author, authorizedTeacherEmails: [author], importedAt: ctx.serverTime,
  };
}

function contactLog(ctx, author) {
  return {
    schemaVersion: 1, studentId: S_A, classId: CLASS_A, classPeriod: '1', occurredAt: '2026-12-10', method: 'phone',
    category: 'positiveContact', notes: 'Called home.', outcome: 'reached', recordType: 'contact',
    createdByEmail: author, originTeacherEmail: author, originClassId: CLASS_A, authorizedTeacherEmails: [author], createdAt: ctx.nowMs,
  };
}

function acknowledgement(ctx, teacherEmail) {
  return {
    studentId: S_A, assignmentId: ASSIGNMENT_A, helpRequestedAt: ctx.nowMs - MINUTE, status: 'seen', teacherEmail, acknowledgedAt: ctx.serverTime,
  };
}
