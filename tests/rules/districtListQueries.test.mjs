// THE BROWSER'S LIST QUERIES UNDER THE DRAFT RULES WITH THE DISTRICT SWITCH ON
// (the lead's decision, 2026-12-13: docs/plans/2026-12-13-owner-tied-lists.md).
//
// On a list, the draft checks the district only where nothing else ties the
// query to its caller: the branches that let a role list a whole collection
// (the root administrator above all), and every owner branch whose owner field
// a browser can write naming someone else. A list tied to its owner (the
// student's own id, the teacher's own verified address on a server-written
// access list) is accepted as the app sends it today. Gets keep the district
// check everywhere (districtIsolationMatrixEnforced.test.mjs).
//
// Every list query the app sends to a district-checked collection
// (helpers/districtListQueries.mjs), run in the Firestore emulator by every
// person of the isolation matrix in every query shape, against the draft with
// platformFlags/districtTenancy.enforced true and against today's
// firestore.rules. It holds:
//   - district A's own people get exactly today's result: as the app sends
//     the query, or, where the query must ask by district, with that one
//     filter added;
//   - a query that must ask by district is refused without it;
//   - nobody of district B (a student, a teacher, an administrator, the root
//     administrator) lists district A's record by any shape: as the app sends
//     it with their own identity, the whole collection, filtered by district
//     A's value, filtered by district A's owner (A's teacher's address, A's
//     student's id), or both. The one exception is measured, not assumed:
//     district A's own sign-in carrying district B's claim (a token no account
//     has: one account, one district) still lists its own records by owner;
//   - which queries must ask is exactly the inventory's `asksByDistrict`;
//   - an owner field a district's browser CAN write naming someone else (the
//     reason a branch keeps its district check) shows nothing across
//     districts; every create and update a browser can make on a collection
//     listed by its owner tie (computed from the draft) refuses naming
//     someone of district B in an owner field, and B lists none of it; and
//     the platform administrator's unconstrained creates are not a district
//     administrator's;
//   - src/ sends no list query on a district-checked collection that the
//     inventory does not hold.
//
// This file and tests/platform/queriesAskByDistrict.test.mjs depend on each
// other: this file's count of two references per asksByDistrict row holds
// only while that file pins each switched site's exact form and the sites as
// exactly rows 1-5, 7 and 8, so neither may be dropped or narrowed alone.
//
// The emulator only, made-up project ids, synthetic identities.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  Timestamp, collection, deleteDoc, doc, getDocs, query, setDoc, setLogLevel, updateDoc, where,
} from 'firebase/firestore';

import { districtCheckCoverage } from '../platform/helpers/districtCheckCoverage.mjs';
import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import {
  ASKERS, DISTRICT_A, DISTRICT_B, OUTCOMES, PERSONS, buildIsolationMatrix, claimsFor, stampedWorld, whoIs,
} from './helpers/districtIsolationMatrix.mjs';
import { runContext as matrixRunContext } from './helpers/districtIsolationRunner.mjs';
import {
  DISTRICT_A_IDENTITY, LIST_QUERIES, REFERENCES_BY_PARAMETER, SHARED_REFERENCES, SITES_THAT_ARE_NOT_LISTS, SUPPORT_DATE_KEY, whoAsks,
} from './helpers/districtListQueries.mjs';
import { ASSIGNMENT_A, CLASS_A, ISOLATION_SEEDS, S_A, T_A, TEACHER_UID, WORLD } from './helpers/districtIsolationSeeds.mjs';

const ROOT = new URL('../../', import.meta.url);
const DRAFT_PROJECT = 'mathmaster-district-list-queries-draft';
const TODAY_PROJECT = 'mathmaster-district-list-queries-today';
const ATTACK_PROJECT = 'mathmaster-district-list-queries-attacks';
const CLASS_B = 'class-b';
const T_B = 'teacher.b@example.test';
const MINUTE = 60 * 1000;

const OUT = Object.freeze({ REFUSED: 'refused', WITH_A: 'withA', WITHOUT_A: 'withoutA' });
const SHAPES = Object.freeze(['asApp', 'asAppInOwnDistrict', 'whole', 'wholeInDistrictA', 'asA', 'asAInDistrictA']);

const owned = { studentId: S_A, classId: CLASS_A, authorizedTeacherEmails: [T_A] };

/** One district A record per collection the queries read, each matching every query the app sends to it with A's identity. */
const records = (ctx) => [
  [`studentAssignmentOverrides/${S_A.length}:${S_A}:${ASSIGNMENT_A}`, { ...owned, assignmentId: ASSIGNMENT_A, excused: true }],
  ['studentResponseCheckpoints/checkpoint-a', { studentId: S_A, assignmentId: ASSIGNMENT_A, status: 'active', revision: 1 }],
  [`askTeacherQuestions/${S_A}__${ASSIGNMENT_A}__0`, { studentId: S_A, classId: CLASS_A, teacherEmail: T_A, assignmentId: ASSIGNMENT_A, questionIndex: 0, text: 'Why is it 2?', status: 'open' }],
  [`studentWorkspaceDrafts/${S_A}__${ASSIGNMENT_A}`, { studentId: S_A, assignmentId: ASSIGNMENT_A, updatedAt: ctx.at(-MINUTE) }],
  ['assignmentAuthoringDrafts/draft-a', { title: 'Draft', authoringReview: { ownerUid: TEACHER_UID } }],
  [`classPointAccounts/${S_A.length}:${S_A}:${CLASS_A}`, { ...owned, balance: 5 }],
  ['classPointTransactions/transaction-a', { ...owned, points: 1, createdAt: ctx.at(-MINUTE) }],
  ['classPointRewardRedemptions/redemption-a', { studentId: S_A, classId: CLASS_A, rewardId: 'practice-pass' }],
  ['classRewardRequests/request-a', { ...owned, rewardId: 'reward-a', status: 'pending' }],
  ['rewardGrants/grant-a', { ...owned, rewardId: 'reward-a', status: 'available' }],
  ['latePassUses/use-a', { ...owned, assignmentId: ASSIGNMENT_A }],
  ['studentSupportEvents/event-a', { ...owned, dateKey: SUPPORT_DATE_KEY, kind: 'parentFollowUp', createdAt: ctx.at(-MINUTE) }],
  ['parentContactLogs/contact-a', { ...owned, recordType: 'contact', followUpDate: '2026-12-20', occurredAt: ctx.at(-MINUTE) }],
  ['parentContactLogs/resolution-a', { ...owned, recordType: 'followUpResolution', parentContactId: 'contact-a', occurredAt: ctx.at(-MINUTE) }],
  ['studentSessionSummaries/summary-a', { ...owned, minutes: 20, endedAt: ctx.at(-MINUTE) }],
  [`studentMasteryProfiles/${S_A}`, { ...owned, skills: { 'A.1': 0.8 } }],
  // The restroom pass's teacher reads (build step 4): an open pass and a mark in district A's class.
  ['restroomPassRequests/pass-a', { classId: CLASS_A, studentId: S_A, teacherEmail: T_A, kind: 'regular', status: 'out', open: true }],
  [`restroomPassMarks/${CLASS_A}__${S_A}`, { classId: CLASS_A, studentId: S_A, setAt: '2027-01-11T15:00:00.000Z', setBy: T_A }],
];

const seed = async (env, ctx, { enforced }) => env.withSecurityRulesDisabled(async (context) => {
  const db = context.firestore();
  for (const [path, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(db, path), data);
  for (const [path, data] of records(ctx)) await setDoc(doc(db, path), { district: DISTRICT_A, ...data });
  if (enforced !== undefined) await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced });
});

const runContext = () => {
  const nowMs = Date.now();
  return {
    nowMs,
    now: Timestamp.fromMillis(nowMs),
    at: (offsetMs) => Timestamp.fromMillis(nowMs + offsetMs),
    // What WORLD's records read (its live spotlight's expiry among them).
    spotlightExpiresMs: nowMs + 4 * MINUTE,
    timestamp: (ms) => Timestamp.fromMillis(ms),
  };
};

const listOutcome = async (db, collectionPath, filters, recordPaths) => {
  try {
    const snapshot = await getDocs(query(collection(db, collectionPath), ...filters.map(([f, op, v]) => where(f, op, v))));
    return snapshot.docs.some((found) => recordPaths.has(found.ref.path)) ? OUT.WITH_A : OUT.WITHOUT_A;
  } catch (error) {
    if (error?.code === 'permission-denied') return OUT.REFUSED;
    throw new Error(`${collectionPath} ${JSON.stringify(filters)}: neither allowed nor refused (${error?.code}: ${error?.message})`);
  }
};

/** The filters of one shape of one query, for one asker. */
const shapeFilters = (entry, shape, who, ownDistrict, ctx) => {
  const byDistrict = (district) => (district ? [['district', '==', district]] : []);
  switch (shape) {
    case 'asApp': return entry.where(who, ctx);
    case 'asAppInOwnDistrict': return [...entry.where(who, ctx), ...byDistrict(ownDistrict)];
    case 'whole': return [];
    case 'wholeInDistrictA': return byDistrict(DISTRICT_A);
    case 'asA': return entry.where(DISTRICT_A_IDENTITY[entry.asker], ctx);
    case 'asAInDistrictA': return [...entry.where(DISTRICT_A_IDENTITY[entry.asker], ctx), ...byDistrict(DISTRICT_A)];
    default: throw new Error(shape);
  }
};

/** Run every query in every shape by every asker: Map(`${row}|${kind}|${column}|${shape}`) -> outcome. */
const measure = async ({ projectId, rulesText, enforced, shapes = SHAPES }) => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  const env = await initializeTestEnvironment({ projectId, firestore: { rules: rulesText, host, port: Number(port) } });
  const results = new Map();
  try {
    await env.clearFirestore();
    const ctx = runContext();
    await seed(env, ctx, { enforced });
    const recordPaths = new Set([...stampedWorld(WORLD, ctx), ...records(ctx)]
      .map(([path]) => path).filter((path) => path.split('/').length === 2 && !path.endsWith('/S_B') && !path.endsWith(`/${CLASS_B}`)));
    for (const { kind, column, district, person } of ASKERS) {
      const claims = claimsFor(person, district);
      const db = claims ? env.authenticatedContext(person.uid, claims).firestore() : env.unauthenticatedContext().firestore();
      const who = whoAsks(person, { classId: column === 'districtBOther' ? CLASS_B : CLASS_A });
      for (const entry of LIST_QUERIES) {
        for (const shape of shapes) {
          const filters = shapeFilters(entry, shape, who, claims ? district : null, ctx);
          results.set(`${entry.row}|${kind}|${column}|${shape}`, await listOutcome(db, entry.collection, filters, recordPaths));
        }
      }
    }
  } finally {
    await env.cleanup();
  }
  return results;
};

let draft;
let today;
let enforcedDraft;
let todaysRules;

before(async () => {
  setLogLevel('silent');
  todaysRules = await readFile(new URL('firestore.rules', ROOT), 'utf8');
  enforcedDraft = await readFile(new URL('firestore.rules.district-draft', ROOT), 'utf8');
  today = await measure({ projectId: TODAY_PROJECT, rulesText: todaysRules, enforced: undefined, shapes: ['asApp'] });
  draft = await measure({ projectId: DRAFT_PROJECT, rulesText: enforcedDraft, enforced: true });
});

const ownCell = (entry, shape) => `${entry.row}|${entry.asker}|districtA|${shape}`;

test('premise: today, each query as the app sends it by district A\'s own person returns district A\'s record', () => {
  const missing = LIST_QUERIES.filter((entry) => today.get(ownCell(entry, 'asApp')) !== OUT.WITH_A)
    .map((entry) => `row ${entry.row} (${entry.collection}): ${today.get(ownCell(entry, 'asApp'))}`);
  assert.deepEqual(missing, [], 'the seeded records must answer every query today, or the rows below prove nothing');
});

test('district A\'s own people get exactly today\'s result: as sent, or with the district filter where the query must ask', () => {
  const moved = LIST_QUERIES.flatMap((entry) => {
    const shape = entry.asksByDistrict ? 'asAppInOwnDistrict' : 'asApp';
    const now = draft.get(ownCell(entry, shape));
    return now === today.get(ownCell(entry, 'asApp')) ? [] : [`row ${entry.row} (${entry.collection}, ${shape}): today ${today.get(ownCell(entry, 'asApp'))}, draft ${now}`];
  });
  assert.deepEqual(moved, []);
});

test('a query that must ask by district is refused without the filter, to district A\'s own person', () => {
  const open = LIST_QUERIES.filter((entry) => entry.asksByDistrict && draft.get(ownCell(entry, 'asApp')) !== OUT.REFUSED)
    .map((entry) => `row ${entry.row} (${entry.collection}): ${draft.get(ownCell(entry, 'asApp'))}`);
  assert.deepEqual(open, []);
});

test('which queries must ask by district is exactly the inventory\'s', () => {
  const measured = LIST_QUERIES.map((entry) => ({ row: entry.row, asksByDistrict: draft.get(ownCell(entry, 'asApp')) === OUT.REFUSED }));
  assert.deepEqual(measured, LIST_QUERIES.map(({ row, asksByDistrict }) => ({ row, asksByDistrict })));
});

// District A's own sign-in carrying district B's claim (the matrix's "same
// sign-in" column), by owner, without a district filter of B's: the one way a
// district B token reaches A's records. No account has such a token (one
// account, one district; the claim is the account's, set by the server:
// functions/shared/districtTenancy.mjs signInClaims). Even so it reaches
// nothing its own sign-in does not reach with its own claim, and only on an
// owner-tied query.
const OWN_IDENTITY_SHAPES = ['asApp', 'asA', 'asAInDistrictA'];

test('nobody of district B lists district A\'s record, by any query shape (the one exception measured)', () => {
  const leaks = [];
  const exception = [];
  for (const [key, outcome] of draft) {
    const [row, kind, column, shape] = key.split('|');
    if (column === 'districtA' || outcome !== OUT.WITH_A) continue;
    const entry = LIST_QUERIES.find((candidate) => String(candidate.row) === row);
    const sameSignIn = column === 'districtB' && !entry.asksByDistrict && OWN_IDENTITY_SHAPES.includes(shape)
      && draft.get(`${row}|${kind}|districtA|${shape}`) === OUT.WITH_A;
    (sameSignIn ? exception : leaks).push(key);
  }
  assert.deepEqual(leaks, []);
  // The exception is real (it is measured, not assumed away), and only where an owner-tied query is sent as the app sends it or with A's owner.
  // Not every owner-tied query has it: the teacher's spotlight list (row 15) also reads the class, whose district its rule checks.
  assert.ok(exception.some((key) => key.endsWith('|asApp')));
  // Nothing of a query that must ask by district, and nothing in a shape without A's own identity.
  assert.ok(exception.every((key) => !LIST_QUERIES.find((entry) => String(entry.row) === key.split('|')[0]).asksByDistrict));
});

test('a different person of district B: every query shape is refused or returns nothing of district A\'s', () => {
  const kinds = new Set();
  for (const [key, outcome] of draft) {
    const [, kind, column] = key.split('|');
    if (column !== 'districtBOther') continue;
    kinds.add(kind);
    assert.notEqual(outcome, OUT.WITH_A, key);
  }
  assert.deepEqual([...kinds].sort(), ['administrator', 'student', 'teacher']);
});

// The restroom pass gives the root administrator no browser read at all (design 7.1, N4: pass history can reveal a
// health need): every shape is refused, the stricter expectation.
const NO_ROOT_ADMINISTRATOR_READ = new Set(['restroomPassRequests', 'restroomPassMarks']);

test('the root administrator lists by district only: refused without it, district A\'s with district A\'s claim, nothing with district B\'s', () => {
  for (const entry of LIST_QUERIES.filter(({ collection: name }) => NO_ROOT_ADMINISTRATOR_READ.has(name))) {
    for (const shape of ['whole', 'wholeInDistrictA']) {
      assert.equal(draft.get(`${entry.row}|rootAdministrator|districtA|${shape}`), OUT.REFUSED, `row ${entry.row}, ${shape}: no read for the root administrator`);
    }
    assert.equal(draft.get(`${entry.row}|rootAdministrator|districtB|wholeInDistrictA`), OUT.REFUSED, `row ${entry.row}`);
  }
  for (const entry of LIST_QUERIES.filter(({ collection: name }) => !NO_ROOT_ADMINISTRATOR_READ.has(name))) {
    assert.equal(draft.get(`${entry.row}|rootAdministrator|districtA|whole`), OUT.REFUSED, `row ${entry.row}`);
    assert.equal(draft.get(`${entry.row}|rootAdministrator|districtA|wholeInDistrictA`), OUT.WITH_A, `row ${entry.row}`);
    assert.equal(draft.get(`${entry.row}|rootAdministrator|districtB|wholeInDistrictA`), OUT.REFUSED, `row ${entry.row}`);
  }
});

// ---- an owner field a district's browser can write naming someone else ----
//
// The one owner branch that keeps the district check on a list (a student's
// class assignments) does so because a teacher's browser writes
// assignedClassIds naming any class. That write is made for real under the
// draft with the switch on, by a teacher of district A, and then the victim in
// district B sends the app's query, without a filter and with their own
// district's: neither shows it. The roster's owner field, which used to be the
// second such write, can no longer name anyone but its creator.

test('owner fields a district\'s browser can write naming another district\'s people show nothing across districts', async () => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  const env = await initializeTestEnvironment({ projectId: ATTACK_PROJECT, firestore: { rules: enforcedDraft, host, port: Number(port) } });
  try {
    await env.clearFirestore();
    const ctx = runContext();
    await seed(env, ctx, { enforced: true });
    const as = (uid, claims) => env.authenticatedContext(uid, claims).firestore();
    const teacherA = as(TEACHER_UID, { role: 'teacher', email: T_A, district: DISTRICT_A });
    const teacherB = as('uid-teacher-b', { role: 'teacher', email: T_B, district: DISTRICT_B });
    const studentB = as('uid-student-b', { role: 'student', studentId: 'S_B', district: DISTRICT_B });

    const injected = [];
    // A new roster row naming B's teacher: refused (rosterCreateNamesOnlyItsCreator). One naming its creator, or no one, is allowed.
    await assertFails(setDoc(doc(teacherA, 'grades/S_INJECTED'), { status: 'active', classId: CLASS_B, assignedTeacherEmail: T_B, district: DISTRICT_A }));
    await assertSucceeds(setDoc(doc(teacherA, 'grades/S_OWN'), { status: 'active', classId: CLASS_A, assignedTeacherEmail: T_A, district: DISTRICT_A }));
    await assertSucceeds(setDoc(doc(teacherA, 'grades/S_UNSET'), { status: 'active', classId: CLASS_A, district: DISTRICT_A }));
    const administratorA = as('uid-admin', { role: 'teacher', admin: true, districtAdmin: true, email: 'district.admin@example.test', district: DISTRICT_A });
    await assertFails(setDoc(doc(administratorA, 'grades/S_INJECTED'), { status: 'active', classId: CLASS_B, assignedTeacherEmail: T_B, district: DISTRICT_A }));
    // No browser UPDATE moves a roster row's owner fields to someone else (rosterAuthorizationUnchanged): not its
    // teacher, not the student, not the root administrator.
    const rootA = as('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test', district: DISTRICT_A });
    const studentA = as('uid-student', { role: 'student', studentId: S_A, district: DISTRICT_A });
    for (const [who, db] of [['teacher', teacherA], ['student', studentA], ['root administrator', rootA]]) {
      for (const moved of [{ assignedTeacherEmail: T_B }, { classId: CLASS_B }, { classPeriod: '9' }, { assignedTeacherEmail: null }]) {
        await assertFails(updateDoc(doc(db, `grades/${S_A}`), moved), `${who}: ${JSON.stringify(moved)}`);
      }
    }
    // An unset address names no one: no teacher's owner-tied roster list returns the row, and asking for "no teacher" is refused.
    for (const teacher of [teacherA, teacherB]) {
      const email = teacher === teacherA ? T_A : T_B;
      const snapshot = await getDocs(query(collection(teacher, 'grades'), where('assignedTeacherEmail', '==', email)));
      assert.ok(!snapshot.docs.some((found) => found.id === 'S_UNSET'), email);
      await assertFails(getDocs(query(collection(teacher, 'grades'), where('assignedTeacherEmail', '==', null))));
    }
    // An assignment for B's class (a teacher writes assignedClassIds).
    await assertSucceeds(setDoc(doc(teacherA, 'assignments/asg-injected'), { title: 'For class B', teacherEmail: T_A, assignedClassIds: [CLASS_B], district: DISTRICT_A }));
    injected.push(['assignments/asg-injected', studentB, [['assignedClassIds', 'array-contains', CLASS_B]]]);

    const shown = [];
    for (const [path, victim, filters] of injected) {
      const collectionPath = path.split('/')[0];
      for (const withFilter of [false, true]) {
        const outcome = await listOutcome(victim, collectionPath, [...filters, ...(withFilter ? [['district', '==', DISTRICT_B]] : [])], new Set([path]));
        if (outcome === OUT.WITH_A) shown.push(`${path}${withFilter ? ', with the victim\'s district' : ''}`);
      }
    }
    assert.deepEqual(shown, []);
  } finally {
    await env.cleanup();
  }
});

// ---- every owner field a district's browser can write names only the writer ----
//
// The owner tie holds because no district's user can put a record under
// another district's person (docs/plans/2026-12-13-owner-tied-lists.md, the
// invariant's write half). So for EVERY create and update a browser can make
// on a collection listed by its owner tie (the set is computed from the
// draft, below), a teacher or student of district A makes the write the
// isolation matrix knows to be valid, then the same write naming someone of
// district B in each owner field: the valid one is allowed, each naming one
// is refused, and district B's person, asking by their own owner field (with
// and without their district), sees none of it.

const T_B_UID = 'uid-teacher-b';
const S_B = 'S_B';
const toTeacherB = (set, field, value = T_B, op = '==') => ({ set, victim: 'teacher', filters: [[field, op, value]] });
const toStudentB = (set) => ({ set, victim: 'student', filters: [['studentId', '==', S_B]] });
const toTeacherBByAddress = (field) => toTeacherB({ [field]: T_B }, field);
const toTeacherBByUid = (field) => toTeacherB({ [field]: T_B_UID }, field, T_B_UID);
const grantsTeacherB = [
  toTeacherB({ authorizedTeacherEmails: [T_A, T_B] }, 'authorizedTeacherEmails', T_B, 'array-contains'),
  toTeacherB({ authorizedTeacherEmails: [T_B] }, 'authorizedTeacherEmails', T_B, 'array-contains'),
];
const ownedByTeacherB = [toTeacherBByUid('ownerUid')];

/** `${collection} ${method}` -> who of district A writes it, and each write naming someone of district B. */
const OWNER_FIELD_WRITES = Object.freeze({
  'grades create': { writers: ['teacher'], naming: [toTeacherBByAddress('assignedTeacherEmail')] },
  'grades update': { writers: ['teacher', 'student'], naming: [toTeacherBByAddress('assignedTeacherEmail')] },
  'studentSupportEvents create': { writers: ['teacher'], naming: grantsTeacherB },
  'parentContactLogs create': { writers: ['teacher'], naming: grantsTeacherB },
  'askTeacherQuestions create': { writers: ['student'], naming: [toTeacherBByAddress('teacherEmail'), toStudentB({ studentId: S_B })] },
  'askTeacherQuestions update': { writers: ['student', 'teacher'], naming: [toTeacherBByAddress('teacherEmail'), toStudentB({ studentId: S_B })] },
  'walkthroughSessions create': { writers: ['teacher'], naming: [...ownedByTeacherB, toTeacherB({ teacherEmail: T_B }, 'ownerUid', T_B_UID)] },
  'walkthroughSessions update': { writers: ['teacher'], naming: [...ownedByTeacherB, toTeacherB({ teacherEmail: T_B }, 'ownerUid', T_B_UID)] },
  'liveSpotlightRequests create': { writers: ['teacher'], naming: [toTeacherBByAddress('teacherEmail'), toTeacherBByUid('teacherUid')] },
  'liveSpotlightRequests update': {
    writers: ['student', 'teacher'],
    naming: [toTeacherBByAddress('teacherEmail'), toTeacherBByUid('teacherUid'), toStudentB({ studentId: S_B })],
  },
  'studentResponseCheckpoints create': { writers: ['student'], naming: [toStudentB({ studentId: S_B })] },
  'studentResponseCheckpoints update': { writers: ['student'], naming: [toStudentB({ studentId: S_B })] },
  'studentWorkspaceDrafts create': { writers: ['student'], naming: [toStudentB({ studentId: S_B })] },
  'studentWorkspaceDrafts update': { writers: ['student'], naming: [toStudentB({ studentId: S_B })] },
  'assignmentAuthoringDrafts create': {
    writers: ['teacher'], naming: [toTeacherB({ authoringReview: { ownerUid: T_B_UID } }, 'authoringReview.ownerUid', T_B_UID)],
  },
  'assignmentAuthoringDrafts update': {
    writers: ['teacher'], naming: [toTeacherB({ authoringReview: { ownerUid: T_B_UID } }, 'authoringReview.ownerUid', T_B_UID)],
  },
  'assignmentQuestionReviews create': { writers: ['teacher'], naming: ownedByTeacherB },
  'assignmentQuestionReviews update': { writers: ['teacher'], naming: ownedByTeacherB },
  'assignmentReviewScreenshots create': { writers: ['teacher'], naming: ownedByTeacherB },
  'assignmentReviewScreenshots update': { writers: ['teacher'], naming: ownedByTeacherB },
  'gradeTransferSnapshots create': { writers: ['teacher'], naming: [toTeacherBByUid('teacherUid'), toTeacherB({ teacherEmail: T_B }, 'teacherUid', T_B_UID)] },
  'gradeTransferSnapshots update': { writers: ['teacher'], naming: [toTeacherBByUid('teacherUid')] },
});

/** Every create and update a browser can make on a collection whose list goes by the owner tie, from the draft itself. */
const ownerTiedBrowserWrites = (rulesText) => {
  const rows = districtCheckCoverage(rulesText, Object.keys(TENANCY_COLLECTIONS));
  const ownerTied = new Set(rows.filter(({ listByOwner }) => listByOwner).map(({ key }) => key));
  return [...new Set(rows.filter(({ key }) => ownerTied.has(key)).flatMap(({ key, operations }) => operations
    .flatMap((operation) => (operation === 'write' ? ['create', 'update'] : [operation]))
    .filter((operation) => ['create', 'update'].includes(operation))
    .map((operation) => `${key} ${operation}`)))].sort();
};

test('every create and update a browser can make on an owner-tied collection is pinned below (computed from the draft)', () => {
  assert.deepEqual(ownerTiedBrowserWrites(enforcedDraft), Object.keys(OWNER_FIELD_WRITES).sort());
});

test('an owner field a district\'s browser writes names only the writer: naming someone of district B is refused, and B sees nothing of it', async () => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  const env = await initializeTestEnvironment({ projectId: `${ATTACK_PROJECT}-owner-fields`, firestore: { rules: enforcedDraft, host, port: Number(port) } });
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText: enforcedDraft, seeds: ISOLATION_SEEDS, world: WORLD });
  const outcomeOf = async (write) => {
    try {
      await write();
      return OUTCOMES.ALLOWED;
    } catch (error) {
      if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
      throw error;
    }
  };
  try {
    await env.clearFirestore();
    const admin = (write) => env.withSecurityRulesDisabled((context) => write(context.firestore()));
    const writers = Object.fromEntries(['teacher', 'student'].map((kind) => {
      const person = PERSONS.find((candidate) => candidate.kind === kind);
      return [kind, { who: whoIs(person, DISTRICT_A), db: env.authenticatedContext(person.uid, claimsFor(person, DISTRICT_A)).firestore() }];
    }));
    const victims = {
      teacher: env.authenticatedContext(T_B_UID, { role: 'teacher', email: T_B, district: DISTRICT_B }).firestore(),
      student: env.authenticatedContext('uid-student-b', { role: 'student', studentId: S_B, district: DISTRICT_B }).firestore(),
    };
    const wrong = [];
    const shown = [];
    for (const [name, { writers: kinds, naming }] of Object.entries(OWNER_FIELD_WRITES)) {
      const [path, method] = name.split(' ');
      const entry = matrix.collections.find((candidate) => candidate.path === path);
      const ctx = matrixRunContext();
      await admin(async (db) => {
        for (const [at, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(db, at), data);
        await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced: true });
      });
      const target = entry.docPath(ctx);
      const reset = () => admin((db) => (method === 'create' ? deleteDoc(doc(db, target)) : setDoc(doc(db, target), entry.seed(ctx))));
      for (const kind of kinds) {
        const { who, db } = writers[kind];
        const write = (set) => outcomeOf(() => (method === 'create'
          ? setDoc(doc(db, target), { ...entry.create(ctx, who), ...set })
          : updateDoc(doc(db, target), { ...entry.update(ctx, who), ...set })));
        await reset();
        const valid = await write({});
        if (valid !== OUTCOMES.ALLOWED) wrong.push(`${name} by the ${kind}, naming no one else: ${valid}, expected allowed`);
        for (const { set, victim, filters } of naming) {
          await reset();
          const outcome = await write(set);
          if (outcome !== OUTCOMES.REFUSED) wrong.push(`${name} by the ${kind}, ${JSON.stringify(set)}: ${outcome}, expected refused`);
          for (const withDistrict of [false, true]) {
            const asked = [...filters, ...(withDistrict ? [['district', '==', DISTRICT_B]] : [])];
            if (await listOutcome(victims[victim], entry.collectionPath(ctx), asked, new Set([target])) === OUT.WITH_A) {
              shown.push(`${name} by the ${kind}, ${JSON.stringify(set)}: district B's ${victim} lists it by ${JSON.stringify(asked)}`);
            }
          }
        }
      }
      await reset();
    }
    assert.deepEqual({ wrong, shown }, { wrong: [], shown: [] });
  } finally {
    await env.cleanup();
  }
});

// ---- the platform administrator's unconstrained creates are the root administrator's alone ----
//
// The root administrator is one platform-wide account (the owner's), so its
// create branches, which may name anyone, give no district's user a way to
// put a record under another district's teacher or student. A district
// administrator (an admin claim without rootAdmin) must not inherit them: in
// each collection whose list goes by the owner tie and whose create has a
// root administrator's branch, an administrator's create naming someone else
// is refused, while the root administrator's own is allowed.

const NAMING_SOMEONE_ELSE = Object.freeze({
  studentSupportEvents: (ctx) => ({ studentId: S_A, classId: CLASS_A, createdByEmail: T_A, authorizedTeacherEmails: [T_A], kind: 'note', createdAt: ctx.now }),
  parentContactLogs: (ctx) => ({ studentId: S_A, classId: CLASS_A, recordType: 'contact', createdByEmail: T_A, originTeacherEmail: T_A, originClassId: CLASS_A, authorizedTeacherEmails: [T_A], method: 'phone', category: 'academics', occurredAt: ctx.now }),
  liveSpotlightRequests: (ctx) => ({ studentId: S_A, classId: CLASS_A, teacherEmail: T_A, teacherUid: TEACHER_UID, assignmentId: ASSIGNMENT_A, status: 'requested', requestedAt: ctx.now, expiresAt: ctx.at(4 * MINUTE) }),
  walkthroughSessions: () => ({ sessionId: 'walk-injected', ownerUid: TEACHER_UID, teacherEmail: T_A, classId: CLASS_A, assignmentId: ASSIGNMENT_A, step: 1 }),
  assignmentAuthoringDrafts: () => ({ title: 'Draft', authoringReview: { ownerUid: TEACHER_UID } }),
  assignmentQuestionReviews: () => ({ ownerUid: TEACHER_UID, assignmentId: ASSIGNMENT_A, note: 'A note.' }),
  assignmentReviewScreenshots: () => ({ ownerUid: TEACHER_UID, assignmentId: ASSIGNMENT_A, caption: 'A caption.' }),
});

test('a district administrator cannot create, naming someone else, where only the platform administrator may', async () => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  const env = await initializeTestEnvironment({ projectId: `${ATTACK_PROJECT}-admin`, firestore: { rules: enforcedDraft, host, port: Number(port) } });
  try {
    await env.clearFirestore();
    const ctx = runContext();
    await seed(env, ctx, { enforced: true });
    const administrator = env.authenticatedContext('uid-admin', { role: 'teacher', admin: true, districtAdmin: true, email: 'district.admin@example.test', district: DISTRICT_A }).firestore();
    const root = env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test', district: DISTRICT_A }).firestore();
    const ids = { walkthroughSessions: 'walk-injected' };
    for (const [name, data] of Object.entries(NAMING_SOMEONE_ELSE)) {
      const id = ids[name] ?? `${name}-injected`;
      await assertFails(setDoc(doc(administrator, `${name}/${id}`), { ...data(ctx), district: DISTRICT_A }));
      await assertSucceeds(setDoc(doc(root, `${name}/${id}`), { ...data(ctx), district: DISTRICT_A }));
    }
    // Every such collection is here: an owner-tied list with a root administrator's create branch.
    const withRootCreate = [...enforcedDraft.matchAll(/match \/([A-Za-z]+)\/\{[^}]+\} \{[\s\S]*?\n    \}/g)]
      .filter(([body]) => /ownerTiedInCallerDistrict\(\)/.test(body) && /\n {6}allow create[^:]*: if \(*rootAdmin\(\) \|\|/.test(body))
      .map(([, name]) => name).sort();
    assert.deepEqual(withRootCreate, Object.keys(NAMING_SOMEONE_ELSE).sort());
  } finally {
    await env.cleanup();
  }
});

// ---- the detector: every list query in src/ on a district-checked collection is in the inventory ----

const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:"'`\\])\/\/[^\n]*/g, '$1');

const sourceFiles = async (dir) => {
  const out = [];
  for (const name of await readdir(dir)) {
    const path = join(dir, name);
    if ((await stat(path)).isDirectory()) out.push(...await sourceFiles(path));
    else if (/\.(m?js|jsx)$/.test(name) && !/\.test\./.test(name)) out.push(path);
  }
  return out;
};

/** The top-level collections whose draft read or list rule asks recordInCallerDistrict or ownerTiedInCallerDistrict. */
const districtCheckedCollections = (rulesText) => {
  const names = new Set();
  let current = null;
  for (const line of rulesText.split('\n')) {
    const match = line.match(/^ {4}match \/([A-Za-z]+)\/\{/);
    if (match) current = match[1];
    if (current && /(recordInCallerDistrict|ownerTiedInCallerDistrict)\(\)/.test(line)) names.add(current);
  }
  return names;
};

test('src/ has no list query on a district-checked collection that the inventory does not hold', async () => {
  const checked = districtCheckedCollections(enforcedDraft);
  const files = await sourceFiles(new URL('src', ROOT).pathname);
  const constants = {};
  for (const file of [...files, ...await sourceFiles(new URL('functions/shared', ROOT).pathname)]) {
    for (const m of (await readFile(file, 'utf8')).matchAll(/const ([A-Z][A-Z0-9_]*) = '([A-Za-z]+)'/g)) constants[m[1]] = m[2];
  }
  const found = new Map();
  const unresolved = [];
  for (const file of files) {
    const text = withoutComments(await readFile(file, 'utf8'));
    const site = file.slice(new URL('.', ROOT).pathname.length);
    // collection(db, NAME) with exactly two arguments: a top-level collection.
    for (const m of text.matchAll(/\bcollection\(\s*[A-Za-z_.]+\s*,\s*([^,()]+?)\s*\)/g)) {
      const raw = m[1];
      const name = /^'[^']*'$/.test(raw) ? raw.slice(1, -1) : constants[raw];
      if (!name) { unresolved.push({ site, argument: raw }); continue; }
      if (!checked.has(name)) continue;
      const key = `${site} ${name}`;
      found.set(key, (found.get(key) ?? 0) + 1);
    }
  }
  const declared = new Map();
  const add = (key, n) => declared.set(key, (declared.get(key) ?? 0) + n);
  const byParameter = new Set(REFERENCES_BY_PARAMETER.flatMap(({ rows }) => rows));
  // A query that must ask by district is built twice at its site, as today and
  // asking by district, behind QUERIES_ASK_BY_DISTRICT
  // (`ON ? query(collection(db, NAME), ..., ...db.callerDistrictWhere()) : today's`):
  // two references, one list. tests/platform/queriesAskByDistrict.test.mjs
  // holds that each such site is that one form and nothing else.
  LIST_QUERIES.filter(({ row }) => !byParameter.has(row))
    .forEach(({ site, collection: name, asksByDistrict }) => add(`${site} ${name}`, asksByDistrict ? 2 : 1));
  SITES_THAT_ARE_NOT_LISTS.forEach(({ site, collection: name, count }) => add(`${site} ${name}`, count));
  // A shared reference is one `collection(…)` serving the inventory's list(s) and other uses: counted once.
  SHARED_REFERENCES.forEach(({ site, collection: name }) => {
    const key = `${site} ${name}`;
    declared.set(key, 1);
  });
  assert.deepEqual(Object.fromEntries([...found].sort()), Object.fromEntries([...declared].sort()),
    'a collection(…) reference was added or removed: add its list query to helpers/districtListQueries.mjs (and its row to the plan), or say why it is not a list');
  // A name the scan cannot resolve is a parameter: each is declared with the rows it builds, and those rows are in the inventory.
  assert.deepEqual(unresolved, REFERENCES_BY_PARAMETER.map(({ site, argument }) => ({ site, argument })));
  REFERENCES_BY_PARAMETER.forEach(({ site, rows }) => rows.forEach((row) => {
    assert.equal(LIST_QUERIES.find((entry) => entry.row === row)?.site, site, `row ${row}`);
  }));
});
