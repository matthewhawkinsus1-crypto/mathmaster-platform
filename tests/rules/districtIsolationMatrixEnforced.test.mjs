import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteField, doc, getDoc, serverTimestamp, setDoc, setLogLevel, Timestamp, updateDoc, writeBatch } from 'firebase/firestore';

import { TENANCY_COLLECTIONS, TENANCY_SCOPES } from '../platform/tenancy/tenancyInventory.mjs';
import { draftManifest } from '../platform/helpers/districtCheckCoverage.mjs';
import {
  OPERATIONS, OUTCOMES, PERSON_KINDS, buildIsolationMatrix, columnsFor, parseTable, tableDifferences,
} from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// THE RULES' DISTRICT SWITCH ON: DISTRICTS KEPT APART, through the real
// Security Rules in the Firestore emulator (`npm run test:rules`).
//
// The rules it tests are firestore.rules, which hold the district check since
// the draft file was promoted into them (docs/plans/2026-12-19-rules-promotion.md).
//
// The whole isolation matrix, with platformFlags/districtTenancy.enforced
// true, and a list of a district's top-level records asking by district (as
// the browser must first: a rule is not a filter). It holds the checked-in
// table districtIsolationMatrix.enforced.expected.json, and, against today's
// table (districtIsolationMatrix.expected.json), the three things the switch
// exists for:
//
//   - every district B cell on a district's records is refused: the same
//     sign-in carrying district B, and a different person of district B,
//     the root administrator included (one district at a time); except a
//     list of an owner-tied collection, which is not asked its district (the
//     lead, 2026-12-13; docs/plans/2026-12-13-owner-tied-lists.md): there a
//     different person of district B lists nothing of A's, and the same
//     sign-in lists only what its own district A cell lists;
//   - no district A cell moves: district A's own people do exactly what they
//     did, except the cells named in DISTRICT_A_MOVES, each with its decision
//     (a district administrator's roster-row create naming another teacher);
//   - the platform's own collections are as they were, and the shared settings
//     documents, named district A's on the switch's own document, are refused
//     to district B like its records (tests/rules/sharedSettingsByDistrict.test.mjs).
//
// And, by hand: a create must carry the caller's own district; an update
// may not change it (the known gap of districtStampRules.test.mjs, closed).
//
// Synthetic identities only. Own projectIds: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-district-isolation-matrix-enforced';
const HAND_PROJECT = 'mathmaster-district-enforced-hand-checks';
const STAYS_OPEN = new Set(['platform']);
const DISTRICT_PATHS = Object.keys(TENANCY_COLLECTIONS).filter((path) => [TENANCY_SCOPES.DISTRICT, TENANCY_SCOPES.UNDECIDED].includes(TENANCY_COLLECTIONS[path]));

let rulesText;
let matrix;
let today;
let expected;
let measured;
let env;

before(async () => {
  setLogLevel('silent');
  rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  today = parseTable(await readFile(new URL('./districtIsolationMatrix.expected.json', import.meta.url), 'utf8'));
  expected = parseTable(await readFile(new URL('./districtIsolationMatrix.enforced.expected.json', import.meta.url), 'utf8'));
  measured = await runIsolationMatrix({ matrix, world: WORLD, rulesText, projectId: PROJECT, flag: true, listByDistrict: true });
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  env = await initializeTestEnvironment({ projectId: HAND_PROJECT, firestore: { rules: rulesText, host, port: Number(port) } });
});

after(async () => { await env?.cleanup(); });

const cellsOf = (table) => Object.keys(table.collections).flatMap((path) => OPERATIONS.flatMap((op) => PERSON_KINDS
  .flatMap((kind) => columnsFor(kind).map((column) => ({ path, op, kind, column, outcome: table.collections[path][op][kind][column] })))));

test('with the switch on, the rules decide every case as the checked-in enforced table says', () => {
  assert.deepEqual(matrix.problems, []);
  const differences = tableDifferences(expected, measured);
  assert.deepEqual(differences, [], `${differences.length} cells differ from tests/rules/districtIsolationMatrix.enforced.expected.json.`);
});

// A list of an owner-tied collection is not asked its district (the lead,
// 2026-12-13: docs/plans/2026-12-13-owner-tied-lists.md): the owner tie keeps
// it to the caller's own records. On exactly the statements named below, and
// on a list only:
//   - a different person of district B, and the same sign-in where its own
//     district A cell returns nothing, are answered with NOTHING of district
//     A's: the list is allowed and its result set holds no record of A's
//     (counted, not inferred from the outcome);
//   - the same sign-in carrying district B's claim lists exactly what it lists
//     with its own claim. No account has such a token: an account whose record
//     is in one district is never issued a claim for another
//     (tests/platform/districtSignInClaims.test.mjs, "an account whose record
//     is in one district is never issued a claim for another").
// Every other district B cell is refused.
const LISTED_BY_OWNER = Object.freeze([
  'assignmentAuthoringDrafts', 'assignmentQuestionReviews', 'assignmentReviewScreenshots', 'askTeacherQuestions',
  'classPointAccounts', 'classPointRewardRedemptions', 'classPointTransactions', 'classRewardRequests',
  'gradeTransferSnapshots', 'grades', 'latePassUses', 'liveChallengeClassMemory', 'liveChallengeInvites', 'liveChallengeReports',
  'liveChallengeRooms', 'liveChallengeTeacherActive', 'liveSpotlightRequests', 'parentContactLogs', 'rewardGrants',
  'studentAssignmentOverrides', 'studentCcmrPlans', 'studentDevicePersistenceReports', 'studentMasteryHistory',
  'studentMasteryProfiles', 'studentPathInterventions', 'studentPersistenceResolutions', 'studentResponseCheckpoints',
  'studentRetentionSchedules', 'studentSessionSummaries', 'studentSubmissionReceipts', 'studentSupportEvents',
  'studentWorkspaceDrafts', 'walkthroughSessions',
]);

test('the statements whose list goes by the owner tie are exactly the named ones', () => {
  const byOwner = [...new Set(draftManifest(rulesText, DISTRICT_PATHS)
    .filter((line) => line.endsWith(': checkedListByOwner')).map((line) => line.split(' ')[0].split('/')[1]))].sort();
  assert.deepEqual(byOwner, [...LISTED_BY_OWNER].sort(), 'a statement joined or left the owner-tied lists: name it here (and in districtRulesCheckCoverage.test.mjs) with the lead\'s word');
});

test('with the switch on, every district B cell on a district\'s records is refused: the same sign-in and a different person alike', () => {
  const byOwner = new Set(LISTED_BY_OWNER);
  const ownA = new Map(cellsOf(measured).filter(({ column }) => column === 'districtA').map((cell) => [`${cell.path}|${cell.op}|${cell.kind}`, cell.outcome]));
  const nothingOfA = ({ path, kind, column }) => measured.listedOfDistrictA[`${path}|${kind}|${column}`] === 0;
  const listedByOwner = (cell) => {
    const { path, op, kind, column, outcome } = cell;
    if (op !== 'list' || !byOwner.has(path)) return false;
    const own = ownA.get(`${path}|${op}|${kind}`);
    if (outcome === OUTCOMES.ALLOWED_WITHOUT_THE_RECORD) return column === 'districtBOther' || own !== OUTCOMES.ALLOWED;
    return column === 'districtB' && outcome === own;
  };
  const open = cellsOf(measured).filter((cell) => cell.column !== 'districtA' && !STAYS_OPEN.has(today.scopes[cell.path]) && cell.outcome !== OUTCOMES.REFUSED);
  assert.deepEqual(open.filter((cell) => !listedByOwner(cell)).map(({ path, op, kind, column, outcome }) => `${path} ${op} ${kind} ${column}: ${outcome}`), []);
  // "Nothing of A's" is the result set, counted: no record of district A came back.
  const withA = open.filter((cell) => cell.outcome === OUTCOMES.ALLOWED_WITHOUT_THE_RECORD && !nothingOfA(cell));
  assert.deepEqual(withA.map(({ path, kind, column }) => `${path} list ${kind} ${column}`), []);
  // A different person of district B lists nothing of A's anywhere.
  assert.deepEqual(open.filter(({ column, outcome }) => column === 'districtBOther' && outcome === OUTCOMES.ALLOWED).map(({ path, op, kind }) => `${path} ${op} ${kind}`), []);
  // ... the root administrator included: one district at a time.
  const rootB = cellsOf(measured).filter(({ path, kind, column }) => kind === 'rootAdministrator' && column === 'districtB' && !STAYS_OPEN.has(today.scopes[path]));
  assert.ok(rootB.length > 0 && rootB.every(({ outcome }) => outcome === OUTCOMES.REFUSED));
  assert.ok(cellsOf(measured).some(({ kind, column, outcome }) => kind === 'rootAdministrator' && column === 'districtA' && outcome === OUTCOMES.ALLOWED));
});

// The district A cells the switch is MEANT to move, each with the decision behind it. Nothing else may.
const DISTRICT_A_MOVES = Object.freeze({
  // The lead, 2026-12-13 (docs/plans/2026-12-13-owner-tied-lists.md): a district administrator's browser create of a
  // roster row names only themselves or no one (rosterCreateNamesOnlyItsCreator). The matrix's row names teacher.a.
  // Slice R of docs/plans/2026-12-17-district-admin-build-plan.md: the district administrator is let in where today's
  // administrator is, on records of their own district only. A list proves that only when it asks by district, which
  // the switched-on table's lists do (QUERIES_ASK_BY_DISTRICT, January step 5) and today's do not.
  // In the order the table lists them (path, then operation, then person).
  'assignmentOverrideArchives list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'classPointRewardRedemptions list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'classRewardCatalogs list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'gradeTransferSnapshots list districtAdministrator districtA: refused -> allowedWithoutTheRecord': 'slice R: a district administrator\'s list asks by district',
  'grades create administrator districtA: allowed -> refused': 'a roster row created in the browser names only its creator',
  'grades create districtAdministrator districtA: allowed -> refused': 'a roster row created in the browser names only its creator (slice R keeps rosterCreateNamesOnlyItsCreator for the root administrator alone)',
  // The lead, 2026-12-20 (option (a), on audit four's finding): a teacher's browser create of a roster row that names
  // a class names one they teach, in their district (rosterCreateClassIsCallersOwn), the root administrator's sign-in
  // included. The matrix's row names class-a, whose teacher of record is teacher.a.
  'grades create rootAdministrator districtA: allowed -> refused': 'a roster row created in the browser names only a class its creator teaches, in their district',
  'helpAcknowledgements list districtAdministrator districtA: refused -> allowedWithoutTheRecord': 'slice R: a district administrator\'s list asks by district',
  'latePassClassPolicies list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'liveChallengeTeacherActive list districtAdministrator districtA: refused -> allowedWithoutTheRecord': 'slice R: a district administrator\'s list asks by district',
  'liveSpotlightFrames list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'liveSpotlightRequests list districtAdministrator districtA: refused -> allowedWithoutTheRecord': 'slice R: a district administrator\'s list asks by district',
  'pathHistory list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'presence list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'studentDevicePersistenceReports list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'studentPathInterventions list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'studentPersistenceResolutions list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'studentResponseCheckpoints list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'studentSubmissionReceipts list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
  'studentWorkspaceDrafts list districtAdministrator districtA: refused -> allowed': 'slice R: a district administrator\'s list asks by district',
});

test('with the switch on, no district A cell moves, and the platform\'s own are as they were', () => {
  const byKey = new Map(cellsOf(today).map((cell) => [`${cell.path}|${cell.op}|${cell.kind}|${cell.column}`, cell.outcome]));
  const moved = cellsOf(measured)
    .filter(({ path, column }) => column === 'districtA' || STAYS_OPEN.has(today.scopes[path]))
    .filter((cell) => byKey.get(`${cell.path}|${cell.op}|${cell.kind}|${cell.column}`) !== cell.outcome)
    .map(({ path, op, kind, column, outcome }) => `${path} ${op} ${kind} ${column}: ${byKey.get(`${path}|${op}|${kind}|${column}`)} -> ${outcome}`);
  assert.deepEqual(moved, Object.keys(DISTRICT_A_MOVES));
});

// ---- by hand ----

const TEACHER = 'teacher.a@example.test';
const teacherIn = (district) => env.authenticatedContext('uid-teacher', { role: 'teacher', email: TEACHER, district }).firestore();
const asServer = (work) => env.withSecurityRulesDisabled((context) => work(context.firestore()));
const seed = async ({ enforced }) => asServer(async (db) => {
  await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced });
  await setDoc(doc(db, 'grades/S_GAP'), { status: 'active', classId: 'class-a', assignedTeacherEmail: TEACHER, gradesByAssignment: {}, district: 'district-a' });
  await setDoc(doc(db, 'classes/class-a'), { teacherOfRecord: TEACHER, district: 'district-a' });
});

test('with the switch on, a create must carry the caller\'s own district', async () => {
  await seed({ enforced: true });
  // A lab definition is created only with its new assignment, in one batch (decision 74): the
  // assignment carries the caller's own district, and the lab's own `district` is what is judged.
  const publish = (db, labId, labDistrict, assignmentDistrict = labDistrict) => {
    const batch = writeBatch(db);
    batch.set(doc(db, `assignments/a-${labId}`), { title: 'Lab lesson', ...(assignmentDistrict ? { district: assignmentDistrict } : {}) });
    batch.set(doc(db, `modelingLabDefinitions/${labId}`), { labId, assignmentId: `a-${labId}`, title: 'Ramp lab', ...(labDistrict ? { district: labDistrict } : {}) });
    return batch.commit();
  };
  await assertSucceeds(publish(teacherIn('district-a'), 'lab-own', 'district-a'));
  await assertFails(publish(teacherIn('district-a'), 'lab-none', null, 'district-a'));
  await assertFails(publish(teacherIn('district-a'), 'lab-other', 'district-b', 'district-a'));
  await assertFails(publish(teacherIn(''), 'lab-no-claim', 'district-a'));
  // With the switch off, today's browser (no district on the record or the sign-in) is not asked for one.
  await seed({ enforced: false });
  await assertSucceeds(publish(env.authenticatedContext('uid-teacher', { role: 'teacher', email: TEACHER }).firestore(), 'lab-today', null));
});

// isCallerDistrict() asks that the caller HAS a district (callerDistrict() != '') as well as that it matches. Without
// the first half, a sign-in with no district claim would match every record whose district is empty or missing.
test('with the switch on, a sign-in with no district claim is refused on a record with no district, or an empty one', async () => {
  await seed({ enforced: true });
  await asServer(async (db) => {
    await setDoc(doc(db, 'teacherPreferences/uid-teacher'), { classroomTopicStyle: 'module', updatedAt: Timestamp.now() });
    await setDoc(doc(db, 'teacherPreferences/uid-teacher-empty'), { classroomTopicStyle: 'module', updatedAt: Timestamp.now(), district: '' });
  });
  const noClaim = (uid) => env.authenticatedContext(uid, { role: 'teacher', email: TEACHER }).firestore();
  const emptyClaim = (uid) => env.authenticatedContext(uid, { role: 'teacher', email: TEACHER, district: '' }).firestore();
  for (const [who, signIn] of [['no district claim', noClaim], ['an empty district claim', emptyClaim]]) {
    /* eslint-disable no-await-in-loop */
    await assertFails(getDoc(doc(signIn('uid-teacher'), 'teacherPreferences/uid-teacher')), `${who}: get, record with no district`);
    await assertFails(getDoc(doc(signIn('uid-teacher-empty'), 'teacherPreferences/uid-teacher-empty')), `${who}: get, record with an empty district`);
    await assertFails(setDoc(doc(signIn('uid-teacher-new'), 'teacherPreferences/uid-teacher-new'), { classroomTopicStyle: 'week', updatedAt: serverTimestamp() }), `${who}: create with no district`);
    /* eslint-enable no-await-in-loop */
  }
  // The same records, with the switch off, are the owner's to read and write, as today.
  await asServer(async (db) => setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced: false }));
  await assertSucceeds(getDoc(doc(noClaim('uid-teacher'), 'teacherPreferences/uid-teacher')));
  await assertSucceeds(getDoc(doc(noClaim('uid-teacher-empty'), 'teacherPreferences/uid-teacher-empty')));
  await assertSucceeds(setDoc(doc(noClaim('uid-teacher-new'), 'teacherPreferences/uid-teacher-new'), { classroomTopicStyle: 'week', updatedAt: serverTimestamp() }));
});

test('with the switch on, an update may not change a record\'s district: the known gap of districtStampRules.test.mjs, closed', async () => {
  await seed({ enforced: true });
  await assertFails(setDoc(doc(teacherIn('district-a'), 'grades/S_GAP'), { district: 'district-b' }, { merge: true }));
  await assertFails(updateDoc(doc(teacherIn('district-a'), 'grades/S_GAP'), { district: 'district-b' }));
  await assertSucceeds(updateDoc(doc(teacherIn('district-a'), 'grades/S_GAP'), { teacherNoteMarker: 'allowed' }));
  // Another district's teacher cannot even read it.
  await assertFails(getDoc(doc(teacherIn('district-b'), 'grades/S_GAP')));
  await asServer(async (db) => assert.equal((await getDoc(doc(db, 'grades/S_GAP'))).data().district, 'district-a'));
});

// The roster row above is also guarded by its own line (rosterDistrictUnchanged, #844), whatever the
// switch says, so that test alone no longer proves districtUnchanged(). These two records are not
// roster rows: a teacher's own preferences (a top-level record, recordInCallerDistrict) and a
// scratchpad under the roster row (rosterInCallerDistrict). Only districtUnchanged() refuses here.
test('with the switch on, an update may not change or drop the district of a record that is not a roster row', async () => {
  await seed({ enforced: true });
  await asServer(async (db) => {
    await setDoc(doc(db, 'teacherPreferences/uid-teacher'), { classroomTopicStyle: 'module', updatedAt: Timestamp.now(), district: 'district-a' });
    await setDoc(doc(db, 'grades/S_GAP/scratchpads/pad-gap'), { assignmentId: 'assignment-gap', authorizedTeacherEmails: [TEACHER], strokes: [], district: 'district-a' });
  });
  const teacher = teacherIn('district-a');
  const preferences = doc(teacher, 'teacherPreferences/uid-teacher');
  await assertFails(updateDoc(preferences, { classroomTopicStyle: 'week', updatedAt: serverTimestamp(), district: deleteField() }));
  await assertSucceeds(updateDoc(preferences, { classroomTopicStyle: 'week', updatedAt: serverTimestamp() }));
  const pad = doc(teacher, 'grades/S_GAP/scratchpads/pad-gap');
  await assertFails(updateDoc(pad, { district: 'district-b' }));
  await assertFails(updateDoc(pad, { district: deleteField() }));
  await assertSucceeds(updateDoc(pad, { strokes: [{ x: 1, y: 2 }] }));
  await asServer(async (db) => {
    assert.equal((await getDoc(doc(db, 'teacherPreferences/uid-teacher'))).data().district, 'district-a');
    assert.equal((await getDoc(doc(db, 'grades/S_GAP/scratchpads/pad-gap'))).data().district, 'district-a');
  });
});
