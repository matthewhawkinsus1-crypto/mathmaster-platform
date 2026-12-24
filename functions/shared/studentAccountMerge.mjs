/*
 * COMBINING TWO MATHMASTER ACCOUNTS THAT BELONG TO ONE STUDENT.
 *
 * Some students have two accounts. The one they sign into every day (KEEP)
 * holds most of their work, but its stored district ID is a typo, so none of
 * it reaches TEAMS. The other one (RETIRE) was barely used, but its account ID
 * is the student's real district number. The duplicate rule
 * (studentDistrictId.mjs) then refuses that number to KEEP, because RETIRE
 * answers to it, and TEAMS and Grade Export drop both students.
 *
 * combineStudentAccounts (functions/accountsFunctions.js, root administrator
 * only) fixes that. This module is its pure part: what moves, what stays,
 * which account's work wins, and the snapshot that makes it reversible. The
 * callable reads Firestore, computes each grade with the server's own grade
 * code, and writes what this module returns.
 *
 * THE RULES (owner, 2026-12-02):
 *
 *   One assignment is one unit. Its "bundle" is that assignment's entry in
 *   every per-assignment work map on grades/{id} (ASSIGNMENT_WORK_MAPS, and
 *   profile.workloadCorrections) and its documents in the per-assignment
 *   subcollections (ASSIGNMENT_WORK_SUBCOLLECTIONS). Maps from two accounts
 *   are never mixed for one assignment.
 *
 *   - Only RETIRE has the assignment: its whole bundle is copied to KEEP.
 *   - Both have it: KEEP's bundle stays, unless RETIRE's final grade is
 *     strictly higher, in which case RETIRE's whole bundle replaces KEEP's.
 *     "Higher" is checked twice, so no reading of the rule can lower a
 *     grade: RETIRE's grade as RETIRE's account shows it, and the grade
 *     RETIRE's work would have once it is in KEEP's account (KEEP's Practice
 *     Passes and accommodations apply there). Both must beat KEEP's. A grade
 *     beats no grade; no grade never beats anything.
 *   - A secure Test Cycle is never copied: its sessions, items and released
 *     scores live in their own collections. It is listed for a person.
 *
 *   Work is COPIED, not moved: RETIRE's records are never rewritten (only
 *   their teacher access list leaves its old class, as when setStudentClass
 *   takes a student out of a class), so nothing of RETIRE's is lost and
 *   undoing the merge needs only KEEP's side, which the snapshot holds
 *   (everything on KEEP the merge overwrote or deleted, with a marker for
 *   what did not exist before).
 *
 *   Identity never moves: sign-in aliases, the PIN credential, the Google
 *   link, Classroom roster links and auth claims stay with RETIRE. So do the
 *   records of RETIRE's own Google Classroom submissions (ASSIGNMENT_DELIVERY_MAPS):
 *   they say what was sent to RETIRE's Classroom entry, and KEEP's say what
 *   was sent to KEEP's. After the merge the Classroom triggers compare KEEP's
 *   new grade with what KEEP's entry last received, as for any grade change.
 *
 *   One thing about the student does move: a NAME, and only into an empty
 *   place. When KEEP has no usable name on file and RETIRE has one, KEEP is
 *   given it (planCarriedName), so teacher screens do not show "Name
 *   unavailable" for the account the student uses. A name KEEP already has is
 *   never replaced.
 *
 * Pure: no Firestore, no React, no Node built-ins. The callable injects the
 * document size measure (functions/lib/firestoreDocumentSize.js).
 */

import { findDistrictStudentIdConflict, isMergedStudentRecord, sameDistrictStudentId } from './studentDistrictId.mjs';
import {
  acceptStudentName, acceptStudentNamePart, confidentStudentNameSplit, naturalStudentName, resolveStudentIdentity,
} from './studentIdentity.mjs';

export const ACCOUNT_MERGE_COLLECTION = 'studentAccountMerges';
export const ACCOUNT_MERGE_PARTS_COLLECTION = 'parts';
export const ACCOUNT_MERGE_SNAPSHOT_FORMAT = 1;
// One snapshot part's text, in UTF-8 bytes: far below Firestore's 1 MiB, with
// room for the part's other fields.
export const SNAPSHOT_PART_MAX_BYTES = 800_000;
// One merge is one transaction. Firestore caps a commit at 500 writes and
// 10 MiB; a merge past either is refused, never split (see the callable).
export const MERGE_MAX_WRITES = 450;
export const MERGE_MAX_WRITE_BYTES = 8 * 1024 * 1024;
// KEEP's grades document after the merge: refused at 90% of Firestore's
// 1 MiB, warned about at 75% (the size at which records start being split,
// functions/lib/gradeDetailStore.js GRADE_DOCUMENT_SPLIT_BYTES).
export const GRADES_DOCUMENT_CAP_BYTES = 1_048_576;
export const KEEP_DOCUMENT_REFUSE_FRACTION = 0.9;
export const KEEP_DOCUMENT_WARN_FRACTION = 0.75;

/*
 * THE MAPS ON grades/{id} THAT ARE ONE ASSIGNMENT'S WORK, keyed by assignment
 * id. Each is part of the assignment's bundle.
 */
export const ASSIGNMENT_WORK_MAPS = Object.freeze([
  // The question records every grade is computed from (summary; the detail is
  // in responseDetail/{assignmentId} when stored split).
  'gradesByAssignment',
  // Server projections derived from those records.
  'classworkGradesByAssignment',
  'dolGradesByAssignment',
  // Section Recovery and a Live Challenge Warm-Up result rescore a section.
  'sectionRecoveryByAssignment',
  'warmupChallengeByAssignment',
  // The teacher's per-question and whole-assignment grade decisions.
  'teacherGradeOverridesByAssignment',
  // Accommodations used, and time on task.
  'supportUsageByAssignment',
  'assignmentActivity',
]);

/* A per-assignment map nested in another field: profile.workloadCorrections. */
export const NESTED_ASSIGNMENT_WORK_MAPS = Object.freeze([
  Object.freeze(['profile', 'workloadCorrections']),
]);

/*
 * PER-ASSIGNMENT MAPS THAT STAY WITH THEIR ACCOUNT.
 *
 * What each account's own Google Classroom entry was sent, and the requests
 * to send it again. They describe a delivery to that account's Classroom
 * submission, not the student's work.
 */
export const ASSIGNMENT_DELIVERY_MAPS = Object.freeze([
  'classroomSyncStatusByAssignment',
  'classroomSectionSyncStatusByAssignment',
  'classroomReleaseSignals',
]);

/*
 * Secure Test Cycle scores. Never copied: the sessions, items and released
 * results they project live in their own collections (testCycleRecords,
 * examSessions, ...), keyed by the account that sat the test.
 */
export const TEST_CYCLE_MAP = 'testCycleGrades';

/*
 * THE SUBCOLLECTIONS OF grades/{id} THAT HOLD ONE ASSIGNMENT'S WORK.
 *
 * `assignmentField` is where a document names its assignment (null: the
 * document id is the assignment id). The callable finds KEEP's documents for an
 * assignment by that field. `studentIdFields` name the account; a copy names
 * KEEP. Every subcollection of grades/{id} is named here or in
 * ACCOUNT_SUBCOLLECTIONS_THAT_STAY (tests/platform/studentAccountMerge.test.mjs
 * holds that against firestore.rules).
 */
const pathValue = (data, dotted) => dotted.split('.').reduce((value, key) => (value && typeof value === 'object' ? value[key] : undefined), data);
const workSubcollection = (name, assignmentField) => Object.freeze({
  name,
  assignmentField,
  assignmentIdOf: (entry) => {
    const value = assignmentField ? pathValue(entry?.data, assignmentField) : entry?.id;
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  },
  studentIdFields: Object.freeze(['studentId']),
});
export const ASSIGNMENT_WORK_SUBCOLLECTIONS = Object.freeze([
  // A question record's detail (gradeEntryStorage.mjs), joined to its summary
  // in gradesByAssignment by detailRef: the two are always copied together.
  workSubcollection('responseDetail', null),
  // Immutable attempt evidence (attemptEvidenceEvent.mjs).
  workSubcollection('evidenceEvents', 'source.assignmentId'),
  // The same, for Quiz and Test answers waiting for their release (lib/heldResults.js).
  workSubcollection('heldEvidenceEvents', 'source.assignmentId'),
  // Exact submitted responses and grader snapshots (Response Inspector).
  workSubcollection('responseInspectionEvidence', 'assignmentId'),
  // The audit of each teacher grade correction.
  workSubcollection('gradeOverrideAudits', 'assignmentId'),
  // What a question repair emptied, kept so it can be put back (repairCollapsedQuestions).
  workSubcollection('questionRepairCopies', 'assignmentId'),
  // Section Recovery misconception evidence.
  workSubcollection('misconceptionEvidence', 'source.assignmentId'),
  // The events behind profile.workloadCorrections (retroactive accommodation).
  workSubcollection('accommodationAdjustments', 'assignmentId'),
  // Active minutes, one ledger per assignment per day.
  workSubcollection('engagementMinutes', 'assignmentId'),
]);

/*
 * THE SUBCOLLECTIONS OF grades/{id} THAT STAY WITH THE RETIRED ACCOUNT, and
 * why. None of them is one assignment's grade.
 *
 * One more stays and is deliberately not named in server code: the notes a
 * teacher reads about how an attempt went (docs/platform/SHOWING_THE_PROCESS.md,
 * section 7). No server code may read them, so a merge does not either; the
 * coverage test names it (tests/platform/studentAccountMerge.test.mjs).
 */
export const ACCOUNT_SUBCOLLECTIONS_THAT_STAY = Object.freeze({
  scratchpads: 'Scratch-work images (a page can be 700 KB). Not part of any grade, and copying them could make the merge too large for one step. They stay readable on the retired account.',
  supportProfileRevisions: 'The support plan history of that account. The plan is about the student, not one assignment.',
  supportEvidence: 'Support documentation and platform signals of that account; not part of any grade.',
  supportServiceLog: 'Service minutes logged for that account; not part of any grade.',
  sisGradebookSnapshots: 'Gradebook copies a teacher saved with that account\'s case review.',
  attendanceExtensionGrants: 'Deadline extensions granted to that account. Controls are not copied: one could reopen an assignment for the other account.',
  assignmentOverrideEvents: 'The history of that account\'s assignment controls (extensions, reopenings). Controls are not copied.',
  ccmrProgress: 'College and career readiness progress of that account; not by assignment.',
});

/*
 * studentAnswerHistory (every attempt's answer, captures C1 and C2) is not
 * here: it is COPIED to the kept account after the commit, record by record
 * (functions/lib/studentAnswerHistoryStore.js copyAnswerHistoryToKeptAccount),
 * and the retired account's records stay as they are, like every other copy.
 *
 * EVERY OTHER COLLECTION KEYED BY A STUDENT'S ACCOUNT ID, and what combining
 * accounts does with it. Shown in the dry run under "Stays with the retired
 * account", and listed in the PR.
 */
export const COLLECTIONS_THAT_STAY = Object.freeze([
  Object.freeze({ collection: 'studentAliases, studentCredentials, studentDirectory, authThrottle', why: 'How the retired ID signs in: its sign-in alias, PIN, Google link and attempt counter. Its sign-in users and their claims stay too.' }),
  Object.freeze({ collection: 'classroomRosterLinks', why: 'Which Google Classroom student the retired ID is.' }),
  Object.freeze({ collection: 'classroomGradeSyncs, classroomPushQueue, classroomGradeCheckpointState', why: 'What was sent, or waits to be sent, to the retired ID\'s own Google Classroom entries. The kept account\'s Classroom entries are updated by the usual grade triggers.' }),
  Object.freeze({ collection: 'studentAssignmentOverrides, and the per-student controls on assignments/{id} (studentOverrides, DOL attempt grants, excused and reopened lists)', why: 'Assignment controls of the retired ID: due dates, extra attempts, excusals, reopenings. Copying one could reopen an assignment for the kept account.' }),
  Object.freeze({ collection: 'assignments/{id}.generationSeats', why: 'The retired ID\'s question-family seat. If the student answers a copied assignment again in the kept account, an answer on a question first delivered to the retired ID is held for teacher review rather than graded.' }),
  Object.freeze({ collection: 'classPointRewardRedemptions', why: 'Rewards the retired ID redeemed, Practice Passes included. A Practice Pass counts only in the account that redeemed it; the dry run shows the grade the copied work has in the kept account.' }),
  Object.freeze({ collection: 'classPointAccounts, classPointTransactions, classPointIdempotencyKeys, rewardGrants, growthRewardState, and its reward requests', why: 'Class Points and rewards of the retired ID: a ledger, not a grade.' }),
  Object.freeze({ collection: 'studentMasteryProfiles, studentMasteryHistory, studentRetentionSchedules, masteryEvidenceApplications', why: 'Mastery of the retired ID, built from all of its evidence. The attempt evidence copied to the kept account reaches the kept account\'s mastery through the usual evidence trigger.' }),
  Object.freeze({ collection: 'pathHistory, pathSessions, pathSubmissions, activePathLocks, weeklyPathGoalSnapshots', why: 'My Math Path work of the retired ID: practice by skill, never part of an assignment grade.' }),
  Object.freeze({ collection: 'studentPathInterventions, studentPathInterventionAudit, studentCcmrPlans', why: 'Teacher plans for the retired ID.' }),
  Object.freeze({ collection: 'testCycleRecords, testCycleCorrectionPlans, testCycleRetestPlans, examSessions, examSubmissions, examIntegrityEvents', why: 'Secure Test Cycle sittings and records of the retired ID. A Test Cycle is not copied; move its result by hand if it is needed.' }),
  Object.freeze({ collection: 'modelingLabSubmissions', why: 'Modeling lab markers of the retired ID, looked up by a hash of its account ID.' }),
  Object.freeze({ collection: 'studentResponseCheckpoints, studentWorkspaceDrafts, studentSubmissionReceipts, studentDevicePersistenceReports, studentPersistenceResolutions', why: 'Unfinished answers and the delivery trail of the retired ID\'s devices. The dry run counts unfinished answers still waiting.' }),
  Object.freeze({ collection: 'studentSupportEvents, studentSessionSummaries, parentContactLogs, askTeacherQuestions, helpAcknowledgements, presence', why: 'Support history, session summaries, family contacts, questions to the teacher and live presence of the retired ID.' }),
  Object.freeze({ collection: 'disciplineIncidents, familyMessages', why: 'Behavior records and family messages about the retired ID.' }),
  Object.freeze({ collection: 'liveChallengeInvites, liveChallengeMatchResults, liveChallengeReports, liveChallengeRooms/liveChallengePrivate players, liveSpotlightRequests, liveSpotlightFrames', why: 'Live Challenge and Spotlight history of the retired ID. A Warm-Up result that counts as a grade is in warmupChallengeByAssignment and is copied with its assignment.' }),
  Object.freeze({ collection: 'gradeTransferSnapshots, teamsSyncTargets, teamsSyncLedger, adminAuditLog', why: 'What was exported or sent to TEAMS before, and the audit log: history, never rewritten.' }),
]);

/*
 * STUDENT GOALS (the goal-setting build, slice S1b; the integrator's rulings Q1 (b) and Q2). They stay with the
 * retired account and are never re-keyed to the kept one. In the merge's own transaction
 * (functions/lib/studentGoalStore.js goalsAtMerge), a goal still running is ended as switched and the words the
 * student typed on a goal are deleted; the merge's snapshot does not hold them, so undoing a merge (UNDO_STEPS) leaves
 * the words deleted and the goals ended. The rest goes when the retired ID is deleted (STUDENT_QUERY_COLLECTIONS,
 * functions/lib/admin.js). The dry run names this entry only when goals are on for the caller's district, so with the
 * switch off its answer is today's, byte for byte.
 */
export const GOAL_COLLECTIONS_THAT_STAY = Object.freeze({
  collection: 'studentGoals, studentGoalCheckIns, studentGoalWords',
  why: 'Goals and weekly look-backs of the retired ID. They are not moved to the kept account: a goal still running is ended as switched, and the words the student typed on a goal are deleted, at the merge. Undoing the merge does not bring them back.',
});

/** The list the dry run shows: today's list, and the goals' entry only when goals are on for the caller's district. */
export const collectionsThatStayFor = ({ goalsOn = false } = {}) => (
  goalsOn === true ? Object.freeze([...COLLECTIONS_THAT_STAY, GOAL_COLLECTIONS_THAT_STAY]) : COLLECTIONS_THAT_STAY
);

const text = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
  && Object.getPrototypeOf(value) === Object.prototype;
const isGrade = (value) => typeof value === 'number' && Number.isFinite(value);
const sortedUnique = (values) => [...new Set(values.filter(Boolean))].sort();

/* An account ID as the callables accept one: 1–180 characters, no slash. */
export const validAccountId = (value) => {
  const clean = text(value);
  return Boolean(clean) && clean.length <= 180 && !clean.includes('/') && clean !== '.' && clean !== '..';
};

const nestedMap = (data, path) => path.reduce((value, key) => (isPlainObject(value) ? value[key] : undefined), data);

/** The assignment ids one account has work on, from its root maps and its subcollection documents. */
export const assignmentsWithWork = (rootData = {}, docsBySubcollection = {}) => {
  const ids = [];
  ASSIGNMENT_WORK_MAPS.forEach((name) => {
    const map = rootData?.[name];
    if (isPlainObject(map)) Object.keys(map).forEach((id) => { if (map[id] !== undefined && map[id] !== null) ids.push(id); });
  });
  NESTED_ASSIGNMENT_WORK_MAPS.forEach((path) => {
    const map = nestedMap(rootData, path);
    if (isPlainObject(map)) Object.keys(map).forEach((id) => { if (map[id] !== undefined && map[id] !== null) ids.push(id); });
  });
  ASSIGNMENT_WORK_SUBCOLLECTIONS.forEach((sub) => {
    (docsBySubcollection?.[sub.name] || []).forEach((entry) => ids.push(sub.assignmentIdOf(entry)));
  });
  return sortedUnique(ids.map(text));
};

/** An assignment that is a secure Test Cycle (its scores live in testCycleGrades). */
export const isTestCycleWork = ({ assignment = null, keep = {}, retire = {}, assignmentId = '' } = {}) => (
  String(assignment?.assessmentPolicy?.mode || '') === 'testCycle'
  || Boolean(keep?.[TEST_CYCLE_MAP]?.[assignmentId])
  || Boolean(retire?.[TEST_CYCLE_MAP]?.[assignmentId])
);

/** One account's bundle for one assignment: every root map entry and every subcollection document. */
export const assignmentBundle = (rootData = {}, docsBySubcollection = {}, assignmentId = '') => {
  const id = text(assignmentId);
  const maps = {};
  ASSIGNMENT_WORK_MAPS.forEach((name) => {
    const value = rootData?.[name]?.[id];
    if (value !== undefined) maps[name] = value;
  });
  const nested = {};
  NESTED_ASSIGNMENT_WORK_MAPS.forEach((path) => {
    const value = nestedMap(rootData, path)?.[id];
    if (value !== undefined) nested[path.join('.')] = value;
  });
  const docs = [];
  ASSIGNMENT_WORK_SUBCOLLECTIONS.forEach((sub) => {
    (docsBySubcollection?.[sub.name] || [])
      .filter((entry) => sub.assignmentIdOf(entry) === id)
      .forEach((entry) => docs.push({ collection: sub.name, id: String(entry.id), data: entry.data }));
  });
  docs.sort((a, b) => `${a.collection}/${a.id}`.localeCompare(`${b.collection}/${b.id}`));
  return { maps, nested, docs };
};

/** grades/{id} data with one assignment's bundle replaced by another's: what KEEP holds after RETIRE's bundle wins. */
export const withAssignmentBundle = (rootData = {}, bundle = { maps: {}, nested: {} }, assignmentId = '') => {
  const id = text(assignmentId);
  const next = { ...rootData };
  ASSIGNMENT_WORK_MAPS.forEach((name) => {
    const had = isPlainObject(rootData?.[name]) ? rootData[name] : null;
    const incoming = Object.hasOwn(bundle.maps || {}, name);
    if (!had && !incoming) return;
    const map = { ...(had || {}) };
    if (incoming) map[id] = bundle.maps[name];
    else delete map[id];
    next[name] = map;
  });
  NESTED_ASSIGNMENT_WORK_MAPS.forEach((path) => {
    const key = path.join('.');
    const incoming = Object.hasOwn(bundle.nested || {}, key);
    const had = nestedMap(rootData, path);
    if (!isPlainObject(had) && !incoming) return;
    const [outer, inner] = path;
    const outerValue = isPlainObject(next[outer]) ? { ...next[outer] } : {};
    const map = isPlainObject(had) ? { ...had } : {};
    if (incoming) map[id] = bundle.nested[key];
    else delete map[id];
    outerValue[inner] = map;
    next[outer] = outerValue;
  });
  return next;
};

/** Which account's bundle the merge keeps for an assignment both have, and why, in plain words. */
export const decideSharedAssignment = ({ keepGrade = null, retireGrade = null, movedGrade = null, keepLabel = 'the kept account', retireLabel = 'the retired account' } = {}) => {
  const shown = (grade) => (isGrade(grade) ? String(Math.round(grade * 100) / 100) : 'no grade');
  if (!isGrade(retireGrade) || !isGrade(movedGrade)) {
    return {
      winner: 'keep',
      reason: `${keepLabel} keeps its work: ${retireLabel} has no grade on this assignment to compare.`,
    };
  }
  if (isGrade(keepGrade) && (retireGrade <= keepGrade || movedGrade <= keepGrade)) {
    const why = retireGrade <= keepGrade
      ? `${retireLabel}'s grade (${shown(retireGrade)}) is not higher than ${keepLabel}'s (${shown(keepGrade)})`
      : `${retireLabel}'s work would grade ${shown(movedGrade)} in ${keepLabel}'s account (its own Practice Passes and accommodations apply there), which is not higher than ${keepLabel}'s ${shown(keepGrade)}`;
    return { winner: 'keep', reason: `${keepLabel} keeps its work: ${why}. Nothing of ${retireLabel}'s is copied for this assignment.` };
  }
  return {
    winner: 'retire',
    reason: `${retireLabel}'s grade (${shown(retireGrade)}) is higher than ${keepLabel}'s (${shown(keepGrade)}), so all of ${retireLabel}'s work on this assignment replaces ${keepLabel}'s.`,
  };
};

/*
 * A copy of a subcollection document, naming KEEP wherever it named RETIRE.
 * A record that carries a teacher access list (authorizationContext.mjs) gets
 * KEEP's: `reauthorize(data)` returns the fields that change for KEEP's class.
 */
const rekeyed = (sub, data, { retireId, keepId, reauthorize = null }) => {
  if (!isPlainObject(data)) return data;
  const next = { ...data };
  (sub?.studentIdFields || []).forEach((name) => {
    if (text(next[name]) === retireId) next[name] = keepId;
  });
  if (typeof reauthorize === 'function' && Array.isArray(next.authorizedTeacherEmails)) {
    Object.assign(next, reauthorize(next) || {});
  }
  return next;
};

/*
 * THE NAME KEEP IS GIVEN, WHEN IT HAS NONE.
 *
 * Seen live on 2026-12-03: both kept accounts had no name stored anywhere, the
 * retired ones carried the student's name only as a Google name, and after
 * combining every teacher screen showed "Name unavailable".
 *
 * Teacher screens read a name through resolveStudentIdentity
 * (studentIdentity.mjs), so that resolver decides both questions here: KEEP
 * "has a name" when it resolves one from any field it reads (first and last,
 * display, Google, legacy or profile name), and then nothing is carried;
 * RETIRE's name is whatever it resolves for RETIRE.
 *
 * What is written is what setStudentName writes: displayName, with firstName
 * and lastName when RETIRE stores both, or when its one full name reads only
 * one way (confidentStudentNameSplit, the rule the identity backfill uses).
 * "Mary Ann Smith" is not split by guessing: KEEP gets displayName alone,
 * which the resolver shows, and a teacher can set first and last in Sign-in
 * Access. The name must also be usable on KEEP's record (it is never KEEP's
 * account ID or the district ID it is being given).
 *
 * Returns null when nothing is carried, else
 *   { fromStudentId, source, displayName, firstName, lastName, fields }
 * where `fields` holds exactly the name fields to set on grades/{keepId}.
 */
export const planCarriedName = ({ keepId = '', keepData = {}, retireId = '', retireData = {}, districtId = '' } = {}) => {
  const keepRecord = { ...(isPlainObject(keepData) ? keepData : {}), studentId: text(keepId) };
  if (resolveStudentIdentity(keepRecord).hasName) return null;
  const retireIdentity = resolveStudentIdentity({ ...(isPlainObject(retireData) ? retireData : {}), studentId: text(retireId) });
  if (!retireIdentity.hasName) return null;

  // KEEP as it will be: its own identifiers, and the district ID it is given.
  const keepAfter = { ...keepRecord, sisStudentId: text(districtId) || keepRecord.sisStudentId };
  const usableOnKeep = (value, accept) => Boolean(accept(value, keepRecord)) && Boolean(accept(value, keepAfter));
  const fullName = naturalStudentName(retireIdentity);
  if (!usableOnKeep(fullName, acceptStudentName)) return null;

  const structured = retireIdentity.nameSource === 'structured';
  const stored = structured && retireIdentity.firstName && retireIdentity.lastName
    ? { firstName: retireIdentity.firstName, lastName: retireIdentity.lastName }
    : null;
  const split = structured ? null : confidentStudentNameSplit(fullName);
  const candidate = stored || (split ? { firstName: split.firstName, lastName: split.lastName } : null);
  const parts = candidate
    && usableOnKeep(candidate.firstName, acceptStudentNamePart) && usableOnKeep(candidate.lastName, acceptStudentNamePart)
    ? candidate
    : null;
  const displayName = parts ? `${parts.firstName} ${parts.lastName}` : fullName;
  // RETIRE stores a lone first OR last name and nothing else: it stays that
  // part (the resolver shows it), never promoted to a whole display name.
  const lonePart = structured && !stored
    ? Object.fromEntries(['firstName', 'lastName'].filter((name) => retireIdentity[name]).map((name) => [name, retireIdentity[name]]))
    : null;
  return {
    fromStudentId: text(retireId),
    source: retireIdentity.nameSource,
    displayName,
    firstName: parts?.firstName ?? lonePart?.firstName ?? null,
    lastName: parts?.lastName ?? lonePart?.lastName ?? null,
    fields: lonePart || (parts ? { firstName: parts.firstName, lastName: parts.lastName, displayName } : { displayName }),
  };
};

const subcollectionNamed = (name) => ASSIGNMENT_WORK_SUBCOLLECTIONS.find((sub) => sub.name === name) || null;

/**
 * THE PLAN.
 *
 * `keep` / `retire`           { id, data, docs } — data is grades/{id} as stored;
 *                             docs is { [subcollection]: [{ id, data }] }: every
 *                             document RETIRE has in ASSIGNMENT_WORK_SUBCOLLECTIONS,
 *                             and KEEP's for the assignments RETIRE has work on.
 * `districtId`                the number KEEP is given (validated by the caller).
 * `grades`                    { [assignmentId]: { keep, retire, moved } }: each
 *                             account's final grade, and RETIRE's work's grade
 *                             in KEEP's account, from the server's grade code.
 * `assignments`               { [assignmentId]: assignment document or null }.
 * `holders`                   { districtIdHolders, accountIdHolders }: records
 *                             ({ id, mergedInto }) answering to districtId.
 * `measure(path, data)`       the bytes Firestore counts for a document.
 * `reauthorize(data)`         the teacher access fields a copied record gets
 *                             in KEEP's class (authorizationContext.mjs).
 *
 * Returns { ok, blocking, warnings, assignments, ..., writes, snapshot, decisionKey }.
 * `blocking` lists, in plain words, every reason the merge cannot run; the
 * callable refuses a real run while it is not empty.
 */
export const planStudentAccountMerge = ({
  keep, retire, districtId = '', grades = {}, assignments = {}, holders = {}, measure = null, reauthorize = null,
} = {}) => {
  const keepId = text(keep?.id);
  const retireId = text(retire?.id);
  const keepData = isPlainObject(keep?.data) ? keep.data : {};
  const retireData = isPlainObject(retire?.data) ? retire.data : {};
  const keepLabel = keepId;
  const retireLabel = retireId;
  const blocking = [];
  const warnings = [];

  if (!keepId || !retireId) blocking.push('Both account IDs are required.');
  if (keepId && keepId === retireId) blocking.push('The two account IDs are the same account.');
  if (isMergedStudentRecord(keepData)) blocking.push(`${keepLabel} was itself combined into ${text(keepData.mergedInto)}. Combine into that account instead.`);
  if (isMergedStudentRecord(retireData) && text(retireData.mergedInto) !== keepId) {
    blocking.push(`${retireLabel} was already combined into ${text(retireData.mergedInto)}.`);
  }
  if (text(keepData.status) === 'disabled') blocking.push(`${keepLabel} is deactivated. The account the student uses must be active.`);

  // KEEP is given districtId as if RETIRE were already retired: RETIRE may hold
  // the number (that is the usual case), nobody else may.
  const asRetired = (holder) => (text(holder?.id ?? holder) === retireId ? { id: retireId, mergedInto: keepId } : holder);
  const conflict = findDistrictStudentIdConflict({
    studentId: keepId,
    districtId,
    districtIdHolders: (holders.districtIdHolders || []).map(asRetired),
    accountIdHolders: (holders.accountIdHolders || []).map(asRetired),
  });
  if (conflict) {
    blocking.push(`District ID ${text(districtId)} is held by another MathMaster student (${conflict.otherStudentId}), not by ${retireLabel}. Review that student first; nothing was changed.`);
  }
  const retireNumbers = [retireId, text(retireData.sisStudentId)].filter(Boolean);
  if (text(districtId) && !retireNumbers.some((number) => sameDistrictStudentId(number, districtId))) {
    warnings.push(`District ID ${text(districtId)} is neither ${retireLabel}'s account ID nor its stored district ID. Check it against the district record.`);
  }

  const keepIds = new Set(assignmentsWithWork(keepData, keep?.docs));
  const retireIds = assignmentsWithWork(retireData, retire?.docs);
  const rows = [];
  const keepRootWrites = [];
  const keepDocWrites = [];
  const keepRootBefore = [];
  const keepDocsBefore = [];
  let keepAfter = keepData;

  for (const assignmentId of retireIds) {
    const assignment = assignments?.[assignmentId] || null;
    const title = text(assignment?.title) || null;
    const grade = grades?.[assignmentId] || {};
    const base = {
      assignmentId,
      title,
      assignmentExists: Boolean(assignment),
      keepGrade: isGrade(grade.keep) ? grade.keep : null,
      retireGrade: isGrade(grade.retire) ? grade.retire : null,
      movedGrade: isGrade(grade.moved) ? grade.moved : null,
    };
    const shared = keepIds.has(assignmentId);
    if (isTestCycleWork({ assignment, keep: keepData, retire: retireData, assignmentId })) {
      rows.push({
        ...base,
        holders: shared ? 'both' : 'retire-only',
        winner: 'keep',
        copied: false,
        reason: `This is a secure Test Cycle. Its records are not copied and stay with ${retireLabel}; move a Test Cycle result by hand if it is needed.`,
        copiedDocuments: [],
        replacedDocuments: [],
      });
      warnings.push(`Test Cycle ${title || assignmentId} stays with ${retireLabel}.`);
      continue;
    }
    const decision = shared
      ? decideSharedAssignment({ keepGrade: base.keepGrade, retireGrade: base.retireGrade, movedGrade: base.movedGrade, keepLabel, retireLabel })
      : { winner: 'retire', reason: `Only ${retireLabel} has work on this assignment, so all of it is copied to ${keepLabel}.` };
    const retireBundle = assignmentBundle(retireData, retire?.docs, assignmentId);
    const keepBundle = assignmentBundle(keepData, keep?.docs, assignmentId);
    const copy = decision.winner === 'retire';
    const row = {
      ...base,
      holders: shared ? 'both' : 'retire-only',
      winner: decision.winner,
      copied: copy,
      reason: decision.reason,
      copiedDocuments: copy ? retireBundle.docs.map((entry) => `${entry.collection}/${entry.id}`) : [],
      replacedDocuments: copy ? keepBundle.docs.map((entry) => `${entry.collection}/${entry.id}`) : [],
      copiedMaps: copy ? [...Object.keys(retireBundle.maps), ...Object.keys(retireBundle.nested)].sort() : [],
    };
    if (!assignment) warnings.push(`Assignment ${assignmentId} no longer exists; its records are ${copy ? 'copied as they are' : 'left as they are'}.`);
    if (copy && isGrade(base.retireGrade) && isGrade(base.movedGrade) && base.movedGrade !== base.retireGrade) {
      row.note = `In ${keepLabel}'s account this work grades ${base.movedGrade} (${retireLabel}'s account shows ${base.retireGrade}): Practice Passes and accommodations are each account's own.`;
    }
    rows.push(row);
    if (!copy) continue;

    // Root maps: every work map takes RETIRE's entry, or loses KEEP's when RETIRE has none.
    ASSIGNMENT_WORK_MAPS.forEach((name) => {
      const keepHas = keepData?.[name]?.[assignmentId] !== undefined;
      const retireHas = Object.hasOwn(retireBundle.maps, name);
      if (!keepHas && !retireHas) return;
      keepRootBefore.push(keepHas ? { path: [name, assignmentId], value: keepData[name][assignmentId] } : { path: [name, assignmentId], absent: true });
      keepRootWrites.push(retireHas ? { path: [name, assignmentId], value: retireBundle.maps[name] } : { path: [name, assignmentId], delete: true });
    });
    NESTED_ASSIGNMENT_WORK_MAPS.forEach((path) => {
      const key = path.join('.');
      const keepValue = nestedMap(keepData, path)?.[assignmentId];
      const retireHas = Object.hasOwn(retireBundle.nested, key);
      if (keepValue === undefined && !retireHas) return;
      keepRootBefore.push(keepValue !== undefined ? { path: [...path, assignmentId], value: keepValue } : { path: [...path, assignmentId], absent: true });
      keepRootWrites.push(retireHas ? { path: [...path, assignmentId], value: retireBundle.nested[key] } : { path: [...path, assignmentId], delete: true });
    });
    // Subcollection documents: KEEP's for this assignment go, RETIRE's are copied.
    const incoming = new Map(retireBundle.docs.map((entry) => [`${entry.collection}/${entry.id}`, entry]));
    keepBundle.docs.forEach((entry) => {
      keepDocsBefore.push({ collection: entry.collection, id: entry.id, data: entry.data });
      if (!incoming.has(`${entry.collection}/${entry.id}`)) keepDocWrites.push({ collection: entry.collection, id: entry.id, delete: true });
    });
    const keepDocPaths = new Set(keepBundle.docs.map((entry) => `${entry.collection}/${entry.id}`));
    retireBundle.docs.forEach((entry) => {
      const path = `${entry.collection}/${entry.id}`;
      if (!keepDocPaths.has(path)) keepDocsBefore.push({ collection: entry.collection, id: entry.id, absent: true });
      keepDocWrites.push({ collection: entry.collection, id: entry.id, data: rekeyed(subcollectionNamed(entry.collection), entry.data, { retireId, keepId, reauthorize }) });
    });
    keepAfter = withAssignmentBundle(keepAfter, retireBundle, assignmentId);
  }

  // A document id KEEP already uses for ANOTHER assignment would be overwritten
  // by a copy: refused rather than guessed at.
  const otherKeepDocs = new Map();
  ASSIGNMENT_WORK_SUBCOLLECTIONS.forEach((sub) => (keep?.docs?.[sub.name] || []).forEach((entry) => {
    otherKeepDocs.set(`${sub.name}/${entry.id}`, sub.assignmentIdOf(entry));
  }));
  keepDocWrites.filter((write) => !write.delete).forEach((write) => {
    const path = `${write.collection}/${write.id}`;
    const owner = otherKeepDocs.get(path);
    const row = rows.find((candidate) => candidate.copiedDocuments?.includes(path));
    if (otherKeepDocs.has(path) && owner !== row?.assignmentId) {
      blocking.push(`${keepLabel} already has ${path} for another assignment (${owner || 'none'}); copying ${retireLabel}'s would overwrite it.`);
    }
  });

  if (typeof measure === 'function' && keepId) {
    const bytes = measure(`grades/${keepId}`, keepAfter);
    const fraction = bytes / GRADES_DOCUMENT_CAP_BYTES;
    if (fraction >= KEEP_DOCUMENT_REFUSE_FRACTION) {
      blocking.push(`${keepLabel}'s grades record would be ${Math.round(fraction * 100)}% of Firestore's 1 MiB limit after the merge. Nothing was changed.`);
    } else if (fraction >= KEEP_DOCUMENT_WARN_FRACTION) {
      warnings.push(`${keepLabel}'s grades record will be ${Math.round(fraction * 100)}% of Firestore's 1 MiB limit after the merge.`);
    }
  }

  const carriedName = keepId && retireId && keepId !== retireId
    ? planCarriedName({ keepId, keepData, retireId, retireData, districtId })
    : null;

  const copiedRows = rows.filter((row) => row.copied);
  const decisionKey = JSON.stringify({
    format: ACCOUNT_MERGE_SNAPSHOT_FORMAT,
    keepId,
    retireId,
    districtId: text(districtId),
    assignments: rows.map((row) => [row.assignmentId, row.winner, row.keepGrade, row.retireGrade, row.movedGrade,
      row.copiedDocuments, row.replacedDocuments]),
    rootWrites: keepRootWrites.map((write) => [write.path.join('.'), write.delete ? 'delete' : 'set']),
    // Only when a name is carried, so a plan that carries none keeps its key.
    ...(carriedName ? { carriedName: [carriedName.fromStudentId, carriedName.fields] } : {}),
  });

  return {
    ok: blocking.length === 0,
    blocking,
    warnings,
    keepId,
    retireId,
    districtId: text(districtId),
    assignments: rows,
    copiedAssignmentCount: copiedRows.length,
    keepOnlyAssignmentCount: [...keepIds].filter((id) => !retireIds.includes(id)).length,
    // The name KEEP is given because it has none (planCarriedName), or null.
    carriedName,
    writes: { keepRoot: keepRootWrites, keepDocs: keepDocWrites },
    before: { keepRoot: keepRootBefore, keepDocs: keepDocsBefore },
    keepAfter,
    decisionKey,
  };
};

/*
 * THE SNAPSHOT'S TEXT: JSON THAT KEEPS FIRESTORE'S TYPES.
 *
 * The snapshot is stored as text, split into parts (chunkText), so no part is
 * near 1 MiB and none adds thousands of index entries the way a stored copy
 * of a grades map would. A Timestamp, bytes, a GeoPoint or a document
 * reference is written as { "__mmType": ..., ... } and read back as itself
 * (decodeSnapshotValue, given the Firestore classes), so undoing a merge by
 * hand restores values of the same type. A real object that happens to carry
 * the "__mmType" key is wrapped, so it can never be mistaken for one.
 */
const TYPE_KEY = '__mmType';

const isTimestampLike = (value) => typeof value?.toDate === 'function'
  && typeof value?.seconds === 'number' && typeof value?.nanoseconds === 'number';
const isGeoPointLike = (value) => typeof value?.latitude === 'number' && typeof value?.longitude === 'number'
  && typeof value?.isEqual === 'function';
const isReferenceLike = (value) => typeof value?.path === 'string' && typeof value?.collection === 'function';
const bytesToBase64 = (bytes) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let index = 0; index < bytes.length; index += 3) {
    const [a, b = 0, c = 0] = [bytes[index], bytes[index + 1], bytes[index + 2]];
    const triple = (a << 16) | (b << 8) | c;
    out += alphabet[(triple >> 18) & 63] + alphabet[(triple >> 12) & 63];
    out += index + 1 < bytes.length ? alphabet[(triple >> 6) & 63] : '=';
    out += index + 2 < bytes.length ? alphabet[triple & 63] : '=';
  }
  return out;
};
const base64ToBytes = (value) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = String(value || '').replace(/=+$/, '');
  const out = [];
  for (let index = 0; index < clean.length; index += 4) {
    const chunk = [0, 1, 2, 3].map((offset) => alphabet.indexOf(clean[index + offset] ?? 'A'));
    const triple = (chunk[0] << 18) | (chunk[1] << 12) | ((chunk[2] < 0 ? 0 : chunk[2]) << 6) | (chunk[3] < 0 ? 0 : chunk[3]);
    out.push((triple >> 16) & 255);
    if (index + 2 < clean.length) out.push((triple >> 8) & 255);
    if (index + 3 < clean.length) out.push(triple & 255);
  }
  return Uint8Array.from(out);
};

export const encodeSnapshotValue = (value) => {
  if (value === undefined) return undefined;
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : { [TYPE_KEY]: 'number', value: String(value) };
  if (typeof value === 'bigint') return { [TYPE_KEY]: 'number', value: value.toString() };
  if (value instanceof Date) return { [TYPE_KEY]: 'timestamp', seconds: Math.floor(value.getTime() / 1000), nanoseconds: (value.getTime() % 1000) * 1e6 };
  if (isTimestampLike(value)) return { [TYPE_KEY]: 'timestamp', seconds: value.seconds, nanoseconds: value.nanoseconds };
  if (value instanceof Uint8Array) return { [TYPE_KEY]: 'bytes', base64: bytesToBase64(value) };
  if (isGeoPointLike(value)) return { [TYPE_KEY]: 'geopoint', latitude: value.latitude, longitude: value.longitude };
  if (isReferenceLike(value)) return { [TYPE_KEY]: 'reference', path: value.path };
  if (Array.isArray(value)) return value.map((item) => (item === undefined ? null : encodeSnapshotValue(item)));
  if (typeof value === 'object') {
    const out = {};
    Object.entries(value).forEach(([key, item]) => {
      const encoded = encodeSnapshotValue(item);
      if (encoded !== undefined) out[key] = encoded;
    });
    return Object.hasOwn(value, TYPE_KEY) ? { [TYPE_KEY]: 'object', value: out } : out;
  }
  return null;
};

/** The inverse of encodeSnapshotValue. `types` supplies { Timestamp, GeoPoint, reference(path), bytes(Uint8Array) }. */
export const decodeSnapshotValue = (value, types = {}) => {
  if (Array.isArray(value)) return value.map((item) => decodeSnapshotValue(item, types));
  if (!value || typeof value !== 'object') return value;
  const kind = value[TYPE_KEY];
  if (kind === 'object') {
    return Object.fromEntries(Object.entries(value.value || {}).map(([key, item]) => [key, decodeSnapshotValue(item, types)]));
  }
  if (kind === 'number') return Number(value.value);
  if (kind === 'timestamp') return types.Timestamp ? new types.Timestamp(value.seconds, value.nanoseconds) : new Date(value.seconds * 1000 + Math.floor(value.nanoseconds / 1e6));
  if (kind === 'bytes') return types.bytes ? types.bytes(base64ToBytes(value.base64)) : base64ToBytes(value.base64);
  if (kind === 'geopoint') return types.GeoPoint ? new types.GeoPoint(value.latitude, value.longitude) : { latitude: value.latitude, longitude: value.longitude };
  if (kind === 'reference') return types.reference ? types.reference(value.path) : { path: value.path };
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decodeSnapshotValue(item, types)]));
};

const utf8Bytes = (value) => {
  let bytes = 0;
  for (const char of String(value)) {
    const code = char.codePointAt(0);
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
};

/** Text cut into pieces of at most maxBytes UTF-8 bytes each, never inside a character. Joined, they are the text. */
export const chunkText = (value, maxBytes = SNAPSHOT_PART_MAX_BYTES) => {
  const limit = Math.max(4, Math.floor(Number(maxBytes) || SNAPSHOT_PART_MAX_BYTES));
  const chunks = [];
  let current = '';
  let size = 0;
  for (const char of String(value ?? '')) {
    const width = utf8Bytes(char);
    if (size + width > limit) {
      chunks.push(current);
      current = '';
      size = 0;
    }
    current += char;
    size += width;
  }
  if (current || !chunks.length) chunks.push(current);
  return chunks;
};

/**
 * Named fields of a document as they were: { name: { value } } for a field
 * that was there, { name: { absent: true } } for one that was not, so undoing
 * sets the first back and deletes the second.
 */
export const fieldsBefore = (data = {}, names = []) => Object.fromEntries(names.map((name) => [
  name,
  isPlainObject(data) && Object.hasOwn(data, name) ? { value: data[name] } : { absent: true },
]));

export const KEEP_FIELDS_CHANGED = Object.freeze(['sisStudentId', 'sisStudentIdVerifiedAt', 'sisStudentIdVerifiedBy']);
/*
 * What a carried name writes on KEEP, the fields setStudentName writes: the
 * name fields in `carriedName.fields`, the stamp of who set it, and the removal
 * of identityBackfill (a rollback of an automated backfill must not undo it).
 */
export const KEEP_NAME_STAMP_FIELDS = Object.freeze(['nameUpdatedAt', 'nameUpdatedBy', 'identityBackfill']);
export const keepFieldsChanged = (plan) => (plan?.carriedName
  ? [...KEEP_FIELDS_CHANGED, ...Object.keys(plan.carriedName.fields), ...KEEP_NAME_STAMP_FIELDS]
  : [...KEEP_FIELDS_CHANGED]);
/*
 * On RETIRE: what the merge changes, and two fields which the merge leaves but
 * the way back changes. classJoinedAt: setStudentClass stamps the time it puts
 * a student into a class (classModel.classJoinFields), and the retired account
 * did not newly join the class it goes back to. signInOff: turning sign-in
 * back on keeps when it was off (classModel.signInBackOnFields), and it was off
 * for the merge, not for the student (UNDO_STEPS' last step).
 */
export const RETIRE_FIELDS_CHANGED = Object.freeze(['status', 'deactivatedAt', 'classId', 'classPeriod', 'assignedTeacherEmail', 'classJoinedAt', 'signInOff']);

/**
 * Everything the merge overwrote or deleted on KEEP, and what it changed on
 * RETIRE, as one object (UNDO_STEPS says how to put it back).
 */
export const mergeSnapshotPayload = ({ plan, keepBefore = {}, retireBefore = {} } = {}) => ({
  format: ACCOUNT_MERGE_SNAPSHOT_FORMAT,
  keepId: plan?.keepId || null,
  retireId: plan?.retireId || null,
  districtId: plan?.districtId || null,
  keepRootBefore: plan?.before?.keepRoot || [],
  keepDocsBefore: plan?.before?.keepDocs || [],
  keepFieldsBefore: keepBefore,
  retireFieldsBefore: retireBefore,
});

/** The snapshot as stored: its text in parts of at most SNAPSHOT_PART_MAX_BYTES. */
export const snapshotParts = (payload, maxBytes = SNAPSHOT_PART_MAX_BYTES) => chunkText(JSON.stringify(encodeSnapshotValue(payload)), maxBytes);

/** The snapshot read back from its parts (in index order). */
export const snapshotFromParts = (parts = [], types = {}) => decodeSnapshotValue(JSON.parse(parts.join('')), types);

/*
 * How to undo, stored with every merge record for whoever reads it in the console.
 * Not undone by these steps: the merge's handling of student goals (S1b). The retired account's running goals stay
 * ended as switched, and the words the student typed on a goal stay deleted; the snapshot holds neither.
 */
export const UNDO_STEPS = Object.freeze([
  'Read the parts (studentAccountMerges/{mergeId}/parts, in index order), join their text and decode it (studentAccountMerge.mjs snapshotFromParts).',
  'On the kept account grades/{keepId}: set every keepRootBefore field path back to its value, or delete it where it is marked absent.',
  'Set every keepDocsBefore document grades/{keepId}/{collection}/{id} back to its data, or delete it where it is marked absent.',
  'Set the kept account\'s keepFieldsBefore back (its district ID and its verification stamp, and its name fields when the merge carried a name over); delete a field marked absent.',
  'On the retired account grades/{retireId}: delete mergedInto, mergedAt, mergedBy and mergeId (the Admin SDK or the Firebase console; no browser can).',
  'Reactivate the retired account with setStudentAccountStatus (this re-enables its Google sign-in) and put it back in its class (retireFieldsBefore.classId) with setStudentClass (this gives its teacher back its records). Its records were never rewritten.',
  'Then set the retired account\'s classJoinedAt back from retireFieldsBefore, or delete it where it is marked absent (the Admin SDK or the Firebase console): setStudentClass stamps the time it put the student back, and the student did not newly join that class. Do the same with its signInOff: setStudentAccountStatus keeps the time sign-in was off, and it was off only for the merge.',
]);
