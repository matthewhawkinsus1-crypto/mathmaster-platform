// EVERY WAY INTO A DISTRICT'S RECORD PASSES THE DISTRICT CHECK (no emulator).
//
// The rules-enforcement design, point 7 (docs/plans/2026-12-10-district-rules-enforcement-design.md):
// every `allow` that is not "if false" on a district's collection must reach
// the district check, or be on a short reviewed list with its reason. Read
// with the privacy lane's reader of the rules (scripts/lib/rulesPermissions.mjs),
// and stricter than "the condition mentions a check somewhere": every
// alternative of the condition, after every helper is expanded, must pass a
// check (helpers/districtCheckCoverage.mjs). So a branch added later that
// skips the check (a new `|| someoneElse()`) fails here, though another branch
// of the same statement is checked.
//
// The rules it reads are firestore.rules, which hold the district check since
// the draft file was promoted into them (docs/plans/2026-12-19-rules-promotion.md).
//
// And the cost of the check, measured on the rules text: no statement may read
// more documents than the service allows one request (10 for a single-document
// request or a query); the count is an upper bound (two expressions may name
// one document).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TENANCY_COLLECTIONS, TENANCY_SCOPES } from './tenancy/tenancyInventory.mjs';
import { districtCheckCoverage, documentsRead, guarded, statementReads } from './helpers/districtCheckCoverage.mjs';

const RULES_TEXT = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const READ_LIMIT = 10;

/** Granting rules on collections that are not a district's, and why they carry no district check. */
const REVIEWED = Object.freeze({
  settings: 'One document per name, all of them one district\'s: the switch\'s own document names it (sharedSettingsDistrict), and sharedSettingIsCallers refuses every other district (tests/rules/sharedSettingsByDistrict.test.mjs). No record check applies: the documents carry no district. serverGrading is the platform\'s.',
  'districts/settings': 'A district\'s own copy of the seven documents its screens share. The district is the one in the path, asked of the sign-in itself (isCallerDistrict), whether the switch is on or off (tests/rules/districtOwnSettings.test.mjs).',
  platformFlags: 'The platform\'s switches, the same for every district (the district switch among them); every signed-in user reads them.',
  platformHealthDaily: 'The platform\'s own health counts; the root administrator reads them.',
  platformMigrations: 'Markers of the whole deployment\'s one-time migrations; the root administrator reads them.',
  pathQuestionBank: 'The shared question bank, the same for every district.',
  pathCoverage: 'Derived from the shared question bank.',
  pathReleaseState: 'Which release of the shared question bank is live.',
  'pathReleaseState/documentIndex': 'The index of that release.',
  pathReleaseJobs: 'Bookkeeping of a release of the shared question bank.',
  'pathReleaseJobs/chunks': 'The parts of a release job of the shared question bank.',
});

const DISTRICT_PATHS = Object.keys(TENANCY_COLLECTIONS).filter((path) => [TENANCY_SCOPES.DISTRICT, TENANCY_SCOPES.UNDECIDED].includes(TENANCY_COLLECTIONS[path]));
const ALL_PATHS = Object.keys(TENANCY_COLLECTIONS);

test('the check walks every alternative: one that skips it is found, however the condition is written', () => {
  assert.equal(guarded('recordInCallerDistrict()'), true);
  assert.equal(guarded('(teacher() || rootAdmin()) && recordInCallerDistrict()'), true);
  assert.equal(guarded('teacher() && rosterInCallerDistrict(studentId) || rootAdmin()'), false, 'a branch with no check');
  assert.equal(guarded('a ? recordInCallerDistrict() : b'), false, 'a ternary branch with no check');
  assert.equal(guarded('a ? (b && classInCallerDistrict(c)) : false'), true);
  assert.equal(guarded('!recordInCallerDistrict()'), false, 'a negated check is no check');
  assert.equal(guarded("callerDistrict() != ''"), false, 'naming the caller\'s district is not checking the record');
  assert.equal(guarded('false'), true);
});

test('every granting allow on a district\'s collection passes the district check on every way in', () => {
  const rows = districtCheckCoverage(RULES_TEXT, DISTRICT_PATHS);
  assert.ok(rows.length > 100, 'the rules were read');
  const open = rows.filter((row) => !row.guarded && !row.listByOwner).map(({ line, path, operations }) => `firestore.rules:${line} ${path} (${operations.join(', ')})`);
  assert.deepEqual(open, [], 'these permissions let someone into a district\'s record without the district check');
});

/*
 * The statements whose LIST passes by the owner tie alone (the lead,
 * 2026-12-13; docs/plans/2026-12-13-owner-tied-lists.md): every one is here
 * with why no browser can write its owner field naming someone else. A new one
 * fails until it is added with its reason; a statement whose owner field a
 * browser can write keeps the full check (recordInCallerDistrict) instead.
 */
const SERVER_WRITES_EVERY_OWNER_FIELD = 'Every write of the collection is the server\'s (`allow create, update, delete: if false`).';
const PLATFORM_ADMIN = 'Otherwise written by the owner-tied user under their own constraints, or by the platform administrator.';
const LISTED_BY_OWNER = Object.freeze({
  studentPathInterventions: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentCcmrPlans: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentSessionSummaries: SERVER_WRITES_EVERY_OWNER_FIELD,
  classPointAccounts: SERVER_WRITES_EVERY_OWNER_FIELD,
  classPointTransactions: SERVER_WRITES_EVERY_OWNER_FIELD,
  classPointRewardRedemptions: `${SERVER_WRITES_EVERY_OWNER_FIELD} The teacher's branch reads classes/{classId}, which only the server writes.`,
  rewardGrants: SERVER_WRITES_EVERY_OWNER_FIELD,
  latePassUses: SERVER_WRITES_EVERY_OWNER_FIELD,
  classRewardRequests: `${SERVER_WRITES_EVERY_OWNER_FIELD} The class teacher's branch reads classes/{classId}, which only the server writes.`,
  askTeacherQuestions: 'The student\'s branch: a create names the student who sends it (ownsStudent(data.studentId)), and no update moves studentId. The teacher\'s branch: teacherEmail is pinned to the roster row\'s assignedTeacherEmail, which names only the row\'s creator, the server\'s choice or the platform administrator\'s (grades, below).',
  grades: 'The student\'s own row by id, and the teacher\'s roster by assignedTeacherEmail: a browser\'s create names only its creator or no one (rosterCreateNamesOnlyItsCreator; the root administrator, one platform-wide account, any teacher), and no browser update moves it (rosterAuthorizationUnchanged).',
  liveChallengeInvites: SERVER_WRITES_EVERY_OWNER_FIELD,
  liveChallengeRooms: SERVER_WRITES_EVERY_OWNER_FIELD,
  liveChallengeTeacherActive: SERVER_WRITES_EVERY_OWNER_FIELD,
  liveChallengeReports: SERVER_WRITES_EVERY_OWNER_FIELD,
  liveChallengeClassMemory: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentAssignmentOverrides: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentResponseCheckpoints: 'A create names the student who sends it (ownsStudent(request.resource.data.studentId)); an update keeps the identity (checkpointIdentityUnchanged).',
  studentWorkspaceDrafts: 'A create names the student who sends it, under an id that names them; an update keeps studentId.',
  studentSubmissionReceipts: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentDevicePersistenceReports: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentPersistenceResolutions: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentMasteryProfiles: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentMasteryHistory: SERVER_WRITES_EVERY_OWNER_FIELD,
  studentRetentionSchedules: SERVER_WRITES_EVERY_OWNER_FIELD,
  gradeTransferSnapshots: 'A create names the teacher who sends it (teacherUid == request.auth.uid) for a class they teach (classes/{classId}, server-written); an update adds only the upload confirmation.',
  // The root administrator's create branch may name anyone, but it is ONE
  // platform-wide account, the owner's, not a district's (the lead,
  // 2026-12-13): no district's user can name someone in another district.
  // A district administrator does not inherit it (districtListQueries.test.mjs).
  studentSupportEvents: `${PLATFORM_ADMIN} A teacher's create names only themselves (authorizedTeacherEmails is [their address]) for their own roster's student.`,
  parentContactLogs: `${PLATFORM_ADMIN} A teacher's create names only themselves, for their own roster's student.`,
  liveSpotlightRequests: `${PLATFORM_ADMIN} A teacher's create names themselves (teacherUid, teacherEmail) for a student of a class they teach; a student's update changes only the status.`,
  walkthroughSessions: `${PLATFORM_ADMIN} A teacher's create names themselves (ownerUid); an update keeps the owner.`,
  assignmentAuthoringDrafts: `${PLATFORM_ADMIN} A teacher's create names themselves (authoringReview.ownerUid); an update keeps it.`,
  assignmentQuestionReviews: `${PLATFORM_ADMIN} A teacher's create names themselves (ownerUid); an update keeps it.`,
  assignmentReviewScreenshots: `${PLATFORM_ADMIN} A teacher's create names themselves (ownerUid); an update keeps it.`,
});

test('a list passes by its owner tie alone only on the statements listed with why no browser can write their owner field', () => {
  const byOwner = [...new Set(districtCheckCoverage(RULES_TEXT, DISTRICT_PATHS).filter((row) => row.listByOwner).map(({ key }) => key))].sort();
  assert.deepEqual(byOwner, Object.keys(LISTED_BY_OWNER).sort());
});

test('the owner tie guards every method but a list', () => {
  const statement = '(rootAdmin() && recordInCallerDistrict()) || (ownsStudent(resource.data.studentId) && ownerTiedInCallerDistrict())';
  assert.equal(guarded(statement), true);
  assert.equal(guarded(statement, { list: true }), false);
  assert.equal(guarded('(rootAdmin() || ownsStudent(x)) && recordInCallerDistrict()', { list: true }), true);
  assert.equal(guarded('rootAdmin() || (ownsStudent(x) && ownerTiedInCallerDistrict())'), false, 'the root administrator\'s branch unchecked');
});

test('every other granting allow is on the reviewed list with its reason, and the list holds nothing stale', () => {
  const others = districtCheckCoverage(RULES_TEXT, ALL_PATHS.filter((path) => !DISTRICT_PATHS.includes(path)));
  const unreviewed = [...new Set(others.filter(({ key }) => !Object.hasOwn(REVIEWED, key)).map(({ key }) => key))];
  assert.deepEqual(unreviewed, [], 'a granting rule outside a district\'s collections needs a reason on the reviewed list');
  const granting = new Set(others.map(({ key }) => key));
  assert.deepEqual(Object.keys(REVIEWED).filter((key) => !granting.has(key)), [], 'remove what no longer grants anything');
  for (const [key, why] of Object.entries(REVIEWED)) assert.ok(why.length > 20, `${key} has its reason`);
});

test('no rule reads more documents than one request may, with the check on', () => {
  const rows = statementReads(RULES_TEXT);
  const worst = rows.reduce((max, row) => (row.reads.length > max.reads.length ? row : max));
  assert.ok(worst.reads.length <= READ_LIMIT, `firestore.rules:${worst.line} ${worst.key} may read ${worst.reads.length} documents`);
  // Measured 2026-12-10 for the draft: 4, liveSpotlightFrames (read, and create and update).
  assert.ok(worst.reads.length >= 4, 'the reads were counted');
  assert.deepEqual(documentsRead("get(/databases/$(database)/documents/grades/$((studentId))).data.get('x', null) && exists((/databases/$(database)/documents/grades/$(studentId)))"),
    ['/databases/$(database)/documents/grades/$(studentId)'], 'one document named twice is one read, and a map\'s .get is none');
});
