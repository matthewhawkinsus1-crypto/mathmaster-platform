// STAMPING A DISTRICT'S RECORDS WITH THEIR DISTRICT
// (functions/shared/districtTenancy.mjs, functions/lib/districtStamp.js;
// tenancy design step 1, priorities item 7).
//
//   - THE SWITCH IS ON as shipped (release R1); off (a stand-in, tests only,
//     and the undo: a release with it off) means off: a wired writer writes
//     exactly what it wrote before, byte for byte, with no `district`;
//   - on, every record a wired writer creates or sets
//     carries the caller's district, an update never does, and a record is
//     never moved between districts;
//   - a sign-in that names an unknown district is refused, never read as
//     another district;
//   - in a wired file every create and set goes through the stamp, so a new
//     write added there cannot forget it.

import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';
import { closingOf } from './helpers/functionsBackendSource.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import {
  COLLECTIONS_NOT_STAMPED, DISTRICT_FIELD, DISTRICT_TENANCY, DistrictTenancyError, callerDistrictId, districtStamper, districtTenancy, placeIsStamped, stampDistrict,
  standInDistrictTenancyForTest,
} from '../../functions/shared/districtTenancy.mjs';
import { withActiveRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';
import { TENANCY_COLLECTIONS, isDistrictCollection, tenancyScopeOf } from './tenancy/tenancyInventory.mjs';
import { BROWSER_WRITES_WHOLE } from '../../scripts/lib/districtBackfill.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CURRENT = resolveDistrictProfile().id;
const withTenancy = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};
// claimRequired is on as shipped since release R5. The cases below are the stamp, and most of their callers carry
// no district label (the stamp's fallback to the current district is what they hold), so both stand-ins name
// claimRequired off: what shipped from R1 until R5. The cases that are about the claim name it on themselves.
const STAMPING = { stampNewWrites: true, claimRequired: false };
// Stamping off: the undo of release R1 (a release with the switch off), which must stay proven.
const NOT_STAMPING = { stampNewWrites: false, claimRequired: false };

test('as shipped stamping is on and the shared settings are written twice (R1), sign-ins carry their district and a request\'s district is read from the account (R2), the district claim is required (R5), each scheduled pass walks only its own district (R6), districts are known from their records (R7), the server reads the district\'s own settings (the second settings release), every other switch off, and nothing in the program can change them at run time', () => {
  // Turning stamping on writes a new field on live records. Before it did:
  //   1. no rule refuses the browser's next save of a stamped document (held below, and in the emulator by
  //      tests/rules/districtStampRules.test.mjs: it needed no rules change);
  //   2. a write that changes only `district` was proven to wake no grades/assignments trigger
  //      (districtStampTriggers.test.mjs holds it for the shipped triggers);
  //   3. the owner said go.
  // If you are changing the line below, those three are done and this test changes with it. They were done for
  // release R1, which turned it on.
  // `dualWriteDistrictSettings` (the server writes a shared settings document to the district's copy and the
  // shared one; the settings move, the connectors lane's) is on too, in the same release. `readDistrictSettings`
  // (the server reads the district's own copy) is on since the second settings release, with the screens' half
  // (OWN_SETTINGS); its own test is tests/platform/sharedSettingsStep3.test.mjs.
  // `issueDistrictClaim` (the district on sign-in claims) is on since release R2: it writes to sign-in
  // accounts and has its own test, tests/platform/districtSignInClaims.test.mjs.
  // `requestDistrictFromAccount` (which district a request is in:
  // docs/plans/2026-12-11-callers-district-design.md) is on in the same release. Its own test is
  // tests/platform/districtRequestDistrict.test.mjs.
  // `knownDistrictsFromRecords` (a district whose record is active and valid is known, and the scheduled jobs
  // list their districts from the records) is on since release R7. Before it went on: the current district's
  // record was active and valid (the readiness report), because with it on a job told no list fails its run
  // when a district of the program's own list has no such record. Its own tests are
  // tests/platform/districtKnownFromRecords.test.mjs and tests/platform/districtRequest.test.mjs.
  // `refuseInactiveDistrict` (moved here from functions/lib/districtRecords.js; gap 12) is off too; its own test is
  // tests/platform/districtRecords.test.mjs.
  // `scopeJobWalks` (each scheduled job's pass walks only its own district) is on since release R6. A scoped walk
  // asks for its district's records by a where, so a walked record with no district is found by no pass: before
  // it went on, the readiness report's jobs line read READY (every walked collection counted at zero records
  // without a district; functions/shared/districtTenancy.mjs jobWalksReadiness). Its own tests are
  // tests/platform/districtJobWalksSwitch.test.mjs and tests/platform/jobWalkScope.test.mjs.
  // `claimRequired` (a caller whose sign-in and own record name no district is refused, not read as the current
  // district's) is on since release R5. Before it went on: every staff record and roster row named its district
  // and every sign-in account carried its label (the readiness report), because a sign-in over a record that
  // names none is refused and nothing stamps it (tests/platform/signInUnderClaimRequired.test.mjs, as shipped;
  // tests/integration/callableBoundaries/claimRequiredStaffRecord.test.mjs in the emulators).
  const SHIPPED = {
    stampNewWrites: true, issueDistrictClaim: true, claimRequired: true, requestDistrictFromAccount: true, knownDistrictsFromRecords: true,
    refuseInactiveDistrict: false, readDistrictSettings: true, dualWriteDistrictSettings: true, scopeJobWalks: true,
  };
  assert.deepEqual(DISTRICT_TENANCY, SHIPPED);
  assert.ok(Object.isFrozen(DISTRICT_TENANCY));
  assert.equal(districtTenancy(), DISTRICT_TENANCY);
  // The stand-in turns stamping off (the undo), on top of the shipped switches.
  const restore = standInDistrictTenancyForTest(NOT_STAMPING);
  assert.deepEqual(districtTenancy(), { ...SHIPPED, stampNewWrites: false, claimRequired: false });
  assert.deepEqual(DISTRICT_TENANCY, SHIPPED, 'the stand-in never changes the shipped switches');
  restore();
  assert.equal(districtTenancy(), DISTRICT_TENANCY);
  // The field (and the claim) is `district`, NOT `districtId`: in this platform "district ID" already
  // means the number a district gives a student, and account-merge records store that number under
  // `districtId` (functions/shared/studentAccountMerge.mjs). A stamp must never be mistaken for it.
  assert.equal(DISTRICT_FIELD, 'district');
  const merge = executableSource(readFileSync(path.join(repoRoot, 'functions/shared/studentAccountMerge.mjs'), 'utf8'));
  assert.match(merge, /districtId: plan\?\.districtId \|\| null/, 'the name that is already taken, where it is stored');
  assert.doesNotMatch(merge, new RegExp(`\\b${DISTRICT_FIELD}:`), 'and the stamp\'s own name is not used there');
  // Only the tests' stand-in can change the switches in force.
  const source = executableSource(readFileSync(path.join(repoRoot, 'functions/shared/districtTenancy.mjs'), 'utf8'));
  assert.equal((source.match(/switchesForTest\s*=[^=]/g) || []).length, 3, 'declared, set by the stand-in, cleared by its undo: nowhere else');
  assert.doesNotMatch(source, /process\.env|getFirestore|\.collection\(|\bimport\(/, 'no environment variable or database flag turns stamping on or off: the module reads neither');
  assert.equal((source.match(/platformFlags/g) || []).length, 1, 'platformFlags is named once, as a collection that is not stamped');
});

test('off, the stamp hands back the very record it was given; on, a copy that says its district', async () => {
  const record = Object.freeze({ studentId: 'u-ada', note: 'x', nested: Object.freeze({ a: 1 }) });
  const ref = { path: 'disciplineIncidents/alg1-p3_tap1' };
  await withTenancy(NOT_STAMPING, () => {
    assert.equal(stampDistrict(ref, record, CURRENT), record, 'the same object: nothing a writer writes can differ');
    // Off, it looks at nothing it is given: not the record, not the place, not the district.
    [null, undefined, 'text', 7, ['a']].forEach((value) => assert.equal(stampDistrict(ref, value, CURRENT), value));
    assert.equal(stampDistrict(null, record, ''), record);
  });

  await withTenancy(STAMPING, () => {
    const stamped = stampDistrict(ref, record, 'north-district');
    assert.deepEqual(stamped, { studentId: 'u-ada', note: 'x', nested: { a: 1 }, district: 'north-district' });
    assert.notEqual(stamped, record);
    assert.equal('district' in record, false, 'the record given is not changed');
    // A collection's name is a place too.
    assert.deepEqual(stampDistrict('disciplineIncidents', { a: 1 }, 'north-district'), { a: 1, district: 'north-district' });
    // Stamping what is already this district's is the same record again.
    assert.deepEqual(stampDistrict(ref, stamped, 'north-district'), stamped);
    // A write never moves a record between districts.
    assert.throws(() => stampDistrict(ref, stamped, 'south-district'), (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied');
    assert.throws(() => stampDistrict(ref, { district: '' }, 'south-district'), DistrictTenancyError, 'an empty district on a record is not "none"');
    // On, a stamp with no district, no place, or of something that is not a record, is a mistake in the code.
    ['', null, undefined, 7].forEach((district) => assert.throws(() => stampDistrict(ref, { a: 1 }, district), (error) => error.code === 'internal', String(district)));
    [null, undefined, '', 7, {}, { path: '' }].forEach((place) => assert.throws(() => stampDistrict(place, { a: 1 }, 'north-district'), (error) => error.code === 'internal'));
    [null, undefined, 'text', 7, ['a']].forEach((value) => assert.throws(() => stampDistrict(ref, value, 'north-district'), (error) => error.code === 'internal'));
  });
});

test('the stamp decides from where a record is written: a district\'s top-level document, and nothing else', async () => {
  // The server's list of what is not stamped is the tenancy inventory's, so a new platform collection cannot be left off it.
  const topLevel = Object.keys(TENANCY_COLLECTIONS).filter((name) => !name.includes('/'));
  const notADistricts = topLevel.filter((name) => !isDistrictCollection(name)).sort();
  const listed = Object.keys(COLLECTIONS_NOT_STAMPED).sort();
  const singletons = listed.filter((name) => COLLECTIONS_NOT_STAMPED[name] === 'singleton');
  assert.deepEqual(listed.filter((name) => COLLECTIONS_NOT_STAMPED[name] === 'platform'), topLevel.filter((name) => tenancyScopeOf(name) === 'platform').sort());
  // The singletons: the settings documents (their own scope in the inventory) and one collection of
  // fixed-name status documents that is a district's but cannot be told apart by a field.
  assert.deepEqual(singletons, ['disciplineStatus', 'settings']);
  assert.equal(tenancyScopeOf('settings'), 'districtSettings');
  assert.equal(tenancyScopeOf('disciplineStatus'), 'district');
  // A district's own record: its id is the district, so it carries no second copy of it.
  assert.deepEqual(listed.filter((name) => COLLECTIONS_NOT_STAMPED[name] === 'record'), topLevel.filter((name) => tenancyScopeOf(name) === 'districtRecord').sort());
  assert.deepEqual(listed.filter((name) => COLLECTIONS_NOT_STAMPED[name] === 'record'), ['districts']);
  assert.deepEqual([...new Set(Object.values(COLLECTIONS_NOT_STAMPED))].sort(), ['platform', 'record', 'singleton']);
  notADistricts.forEach((name) => assert.ok(listed.includes(name), `${name} is not a district's and is not on the server's list`));
  listed.forEach((name) => assert.ok(topLevel.includes(name), `${name} is on the server's list and not in the inventory`));

  // Every top-level collection: stamped exactly when it is a district's and not a singleton.
  topLevel.forEach((name) => {
    const expected = isDistrictCollection(name) && !singletons.includes(name);
    assert.equal(placeIsStamped(name), expected, name);
    assert.equal(placeIsStamped({ path: `${name}/some-id` }), expected, name);
    // A subcollection document sits under its parent: never stamped.
    assert.equal(placeIsStamped({ path: `${name}/some-id/parts/0` }), false, name);
    assert.equal(placeIsStamped(`${name}/some-id/parts`), false, name);
  });
  assert.ok(topLevel.filter(placeIsStamped).length > 100 && placeIsStamped('grades') && placeIsStamped('assignments'));

  await withTenancy(STAMPING, () => {
    const record = { a: 1 };
    // Not stamped: the very record back, even one that is not an object.
    ['platformMigrations/overrides', 'pathQuestionBank/q1', 'settings/classSchedule', 'disciplineStatus/form', 'grades/u-ada/responseDetail/a1', 'studentAccountMerges/m1/parts/0']
      .forEach((path) => assert.equal(stampDistrict({ path }, record, CURRENT), record, path));
    assert.equal(stampDistrict({ path: 'grades/u-ada/notes/n1' }, 'text', CURRENT), 'text');
    // Stamped.
    ['grades/u-ada', 'assignments/a1', 'studentAccountMerges/m1', 'classes/alg1-p3']
      .forEach((path) => assert.deepEqual(stampDistrict({ path }, record, CURRENT), { a: 1, district: CURRENT }, path));
    // A record that already uses the OLD name for something else keeps it: the stamp is its own field.
    assert.deepEqual(stampDistrict({ path: 'studentAccountMerges/m1' }, { districtId: '104512' }, CURRENT), { districtId: '104512', district: CURRENT });
  });
});

test('the district of a caller: their claim; with none, the current district until claims are required; an unknown one is refused', async () => {
  // Until claims are required (release R5's undo, stood in): with no claim, the current district.
  await withTenancy({ claimRequired: false }, () => {
    assert.equal(callerDistrictId(), CURRENT);
    assert.equal(callerDistrictId(null), CURRENT);
    assert.equal(callerDistrictId({ uid: 'u', token: { role: 'teacher' } }), CURRENT);
  });
  assert.equal(callerDistrictId({ token: { district: CURRENT } }), CURRENT);
  const refused = (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied' && !/north|south|unknown/i.test(error.message);
  // A claim for a district the platform does not have is never read as the current one.
  ['north-district', '', 42, {}, ['x'], true].forEach((claim) => assert.throws(() => callerDistrictId({ token: { district: claim } }), refused, JSON.stringify(claim)));
  // A claim must be the id itself, as text: nothing that merely reads as it.
  [[CURRENT], { toString: () => CURRENT }].forEach((claim) => assert.throws(() => callerDistrictId({ token: { district: claim } }), refused));
  ['__proto__', 'constructor', 'toString'].forEach((claim) => assert.throws(() => callerDistrictId({ token: { district: claim } }), refused, claim));
  // Claims required: as shipped since release R5 (no stand-in), and the same with the switch named.
  const required = () => {
    assert.throws(() => callerDistrictId(), refused);
    assert.throws(() => callerDistrictId(null), refused);
    assert.throws(() => callerDistrictId({ token: { role: 'teacher' } }), refused);
    assert.throws(() => callerDistrictId({ uid: 'u', token: { role: 'teacher' } }), (error) => error.message === 'This account is not assigned to a district.');
    assert.equal(callerDistrictId({ token: { district: CURRENT } }), CURRENT);
    assert.throws(() => districtStamper(), refused, 'and nothing is stamped for a caller with no district');
  };
  required();
  await withTenancy({ claimRequired: true }, required);
  await withTenancy(STAMPING, () => {
    assert.deepEqual(districtStamper({ token: { district: CURRENT } })('classes', { a: 1 }), { a: 1, district: CURRENT });
    assert.deepEqual(districtStamper()('classes', { a: 1 }), { a: 1, district: CURRENT });
    assert.deepEqual(districtStamper()('platformFlags', { a: 1 }), { a: 1 });
    assert.throws(() => districtStamper({ token: { district: 'north-district' } }), refused, 'refused before anything is stamped');
  });
  // Off (the undo), the stamper hands back the very record.
  const untouched = { a: 1 };
  await withTenancy(NOT_STAMPING, () => assert.equal(districtStamper()('classes', untouched), untouched));
});

// THE WIRED WRITERS. In a file listed here EVERY create and set goes through
// the stamp, with the place it writes to. The writer does not choose: the
// stamp decides from the place (the test above). `collections` is what the
// file writes that is stamped.
const WIRED = Object.freeze({
  'functions/disciplineFunctions.js': ['disciplineIncidents', 'disciplineSettings'],
  'functions/lib/familyOutreach.js': ['familyOutreachSettings', 'parentContactLogs'],
  'functions/lib/outsideIdStore.js': ['outsideIds', 'adminAuditLog'],
  'functions/lib/schoolStore.js': ['schools', 'adminAuditLog'],
  'functions/lib/studentAnswerHistoryStore.js': ['studentAnswerHistory'],
  // A goal and its words, stamped with the caller's own sign-in (the goal-setting build, S1; the audit's defect A).
  'functions/lib/studentGoalStore.js': ['studentGoals', 'studentGoalWords'],
  // A class's goal cycle, stamped with its teacher's sign-in; a goal set in it, with its student's.
  'functions/lib/goalCycleStore.js': ['classGoalCycles', 'studentGoals'],
  // A conference on a goal, stamped with its teacher's sign-in; a look back, with its student's.
  'functions/lib/goalConferStore.js': ['studentGoalCheckIns'],
  'functions/lib/familyMessageOutbox.js': ['familyMessages', 'familyOutreachSettings', 'parentContactLogs'],
  'functions/lib/teamsNoticeOutbox.js': ['teamsNoticeJobs', 'teamsNoticeSettings', 'parentContactLogs'],
  'functions/accountsFunctions.js': ['grades', 'classes', 'classJoinCodes', 'studentCredentials', 'studentAliases', 'teacherDirectory', 'adminAuditLog', 'studentAccountMerges'],
  'functions/classroomFunctions.js': ['oauthStates', 'classroomCourseMappings', 'classroomRosterLinks', 'classroomGradeSyncs', 'grades'],
  'functions/classroomSectionEntry.js': ['classroomGradeSyncs'],
  'functions/mathPathFunctions.js': ['pathSessions', 'grades'],
  'functions/platformFunctions.js': [],
  // This file already had a `stamp` of its own (a draft's), so the district stamp is `districtStamp` here.
  'functions/testCycleFunctions.js': ['examSessions', 'testCycleRecords'],
  // As test cycles: this file has a `stamp` of its own (a time), so the district stamp is `districtStamp`.
  'functions/authoringFunctions.js': ['assignments', 'assignmentAiAudit', 'assignmentDeletionLog', 'assignmentVersionEvents'],
  // Nine of its writers are not asynchronous and are handed the stamp (the helper test below).
  'functions/liveChallengeFunctions.js': ['liveChallengeRooms', 'liveChallengeInvites', 'liveChallengeMatchResults'],
  'functions/gradingFunctions.js': ['grades', 'gradeTransferSnapshots', 'teamsSyncClasses'],
  // Rewards and Late Passes. The three shared modules are not asynchronous to load, so they import the
  // stamp (districtStamper) where the others fetch it.
  'functions/rewardsFunctions.js': ['classPointAccounts', 'classPointTransactions'],
  'functions/lib/accessMoves.js': ['accessMoves', 'grades'],
  'functions/lib/classRewardStore.js': ['classRewardCatalogs', 'classRewardRequests'],
  'functions/lib/growthRewards.js': ['rewardGrants'],
  'functions/shared/rewardActionStore.mjs': ['rewardGrants'],
  'functions/shared/liveChallengeClassPoints.mjs': ['classPointAccounts', 'classPointTransactions'],
  'functions/shared/latePassStore.mjs': ['latePassUses', 'latePassClassPolicies'],
  'functions/shared/latePassBonus.mjs': ['classPointAccounts'],
  'functions/shared/rewardGrantStore.mjs': ['rewardGrants'],
  // The smaller writers: entry points, libraries and stores.
  'functions/entry.js': ['liveChallengeRooms', 'assignmentAiAudit'],
  'functions/functionsCommon.js': ['adminAuditLog'],
  'functions/classroomSectionForceEntry.js': [],
  // How new lessons start, for a class or for all a teacher's classes, and its record of changes.
  'functions/shared/teachingSettingsStore.mjs': ['classTeachingSettings', 'teacherTeachingSettings'],
  'functions/shared/studentAssignmentOverrideStore.mjs': ['studentAssignmentOverrides', 'assignmentOverrideArchives'],
  'functions/lib/auth.js': ['authThrottle'],
  'functions/lib/assignmentKeyShadow.js': ['assignmentKeys'],
  'functions/lib/classroom.js': ['teacherIntegrations'],
  'functions/lib/classroomPushQueue.js': ['classroomPushQueue', 'classroomGradeCheckpointState', 'classroomSectionGradeCheckpointState'],
  'functions/lib/classroomReconcileRuns.js': ['classroomReconcileRuns'],
  'functions/lib/classroomStudentCheckpoints.js': [],
  'functions/lib/disciplineFormBatch.js': [],
  'functions/lib/retroactiveAccommodation.js': [],
  'functions/lib/reviewMyWork.js': [],
});
// Every call that creates or sets a document: through a transaction, a batch or a writer (the record is
// its second argument), or on a document or collection reference (its first). The call is read whole,
// across lines, to the bracket that closes it.
const SHARED_SETTINGS_WRITE = /\bsetSharedSetting\(/g;
const WRITE = /(\b(?:\w*(?:[tT]ransaction|[bB]atch|[wW]riter)|tx)|\)|\b\w*[rR]ef)\.(create|set|add)\(/g;
const topLevelArguments = (text) => {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let at = 0; at < text.length; at += 1) {
    const char = text[at];
    if (char === '"' || char === "'" || char === '`') {
      for (at += 1; at < text.length && text[at] !== char; at += 1) if (text[at] === '\\') at += 1;
    } else if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) depth -= 1;
    else if (char === ',' && depth === 0) { parts.push(text.slice(from, at)); from = at + 1; }
  }
  parts.push(text.slice(from));
  return parts.map((part) => part.trim());
};
const writesOf = (source) => {
  const text = String(source);
  return [...text.matchAll(WRITE)].flatMap((match) => {
    const open = match.index + match[0].length - 1;
    const close = closingOf(text, open);
    if (close === -1) return [];
    const given = topLevelArguments(text.slice(open + 1, close));
    const throughWriter = !/^\)$|[rR]ef$/.test(match[1]);
    // `add` on a batch or a writer is not a Firestore write; a Set's or a Map's is not either.
    if (throughWriter && match[2] === 'add') return [];
    const data = (throughWriter ? given[1] : given[0]) || '';
    const lineStart = text.lastIndexOf('\n', match.index) + 1;
    return [{ call: text.slice(lineStart, text.indexOf('\n', match.index)).trim(), data }];
  }).concat([...text.matchAll(SHARED_SETTINGS_WRITE)].flatMap((match) => {
    // A write through the shared settings accessor (functions/lib/sharedSettings.js): setSharedSetting(db, name, data, options).
    const open = match.index + match[0].length - 1;
    const close = closingOf(text, open);
    if (close === -1) return [];
    const lineStart = text.lastIndexOf('\n', match.index) + 1;
    return [{ call: text.slice(lineStart, text.indexOf('\n', match.index)).trim(), data: topLevelArguments(text.slice(open + 1, close))[2] || '' }];
  }));
};

test('in a wired file every create and set goes through the stamp, and an update never does', () => {
  for (const [file, collections] of Object.entries(WIRED)) {
    const source = executableSource(readFileSync(path.join(repoRoot, file), 'utf8'));
    const writes = writesOf(source);
    assert.ok(writes.length >= 1, `${file}: its writes were found (${writes.length})`);
    // No exceptions: a write to a place that is not stamped goes through it too, and comes back as it was.
    assert.deepEqual(writes.filter((write) => !/(?:^|[\s,(])(?:stamp|districtStamp)\(\s*\S/.test(write.data)).map((write) => write.call), [], `${file}: a create or set that does not go through stamp(place, record)`);
    assert.doesNotMatch(source, /\.update\(\s*[^,\n]+,\s*(?:stamp|districtStamp)\(|\)\.update\(\s*(?:stamp|districtStamp)\(/, `${file}: an update is not stamped (the backfill stamps what exists)`);
    // The stamp is the caller's or the current district's, asked for once, outside the transaction.
    assert.match(source, /const \{ districtStampFor(?:, refuseUnissuedDistrict)? \} = require\("\.\/(?:lib\/)?districtStamp"\);|import \{ districtStamper \} from '\.\/districtTenancy\.mjs';/, file);
    assert.doesNotMatch(source, /runTransaction\(async \(transaction\) => \{[^}]*await districtStampFor/, `${file}: the stamp is not fetched inside a transaction`);
    collections.forEach((name) => assert.ok(placeIsStamped(name), `${file}: ${name}`));
  }
  // The detector sees a bare write, in each shape, and passes a stamped one.
  assert.deepEqual(writesOf('transaction.create(ref, record);').map((write) => write.data.startsWith('stamp(')), [false]);
  assert.deepEqual(writesOf('transaction.set(ref, { a: 1 }, { merge: true });\nawait db.collection("x").doc(id).set({ ...settings });\nawait db.collection("x").add(record);').length, 3);
  assert.deepEqual(writesOf('transaction.create(ref, stamp(ref, record));\nawait ref(db).set(stamp("things", { a: 1 }), { merge: true });').map((write) => write.data.startsWith('stamp(')), [true, true]);
  assert.deepEqual(writesOf('byStudent.set(id, []);\nseen.add(id);\ntransaction.update(ref, { a: 1 });'), [], 'a Map, a Set and an update are not creates');
  // A write through the shared settings accessor is a write: its data is its third argument.
  assert.deepEqual(writesOf('await setSharedSetting(db, "disciplineForm", { ok: true }, { merge: true });\nawait setSharedSetting(db, "teamsNotices", stamp("disciplineStatus", record));').map((write) => write.data.startsWith('stamp(')), [false, true]);
});

// A database that keeps what is written to it. Every document is missing; every query is empty.
const recordingDb = () => {
  const written = [];
  const missing = { exists: false, data: () => undefined, docs: [], empty: true, size: 0, forEach: () => {} };
  const refOf = (collection, id) => ({
    path: `${collection}/${id}`,
    get: async () => missing,
    set: async (data, options) => { written.push({ op: 'set', path: `${collection}/${id}`, data, options }); },
    create: async (data) => { written.push({ op: 'create', path: `${collection}/${id}`, data }); },
  });
  const transaction = {
    get: async () => missing,
    create: (ref, data) => { written.push({ op: 'create', path: ref.path, data }); },
    set: (ref, data, options) => { written.push({ op: 'set', path: ref.path, data, options }); },
    update: (ref, data) => { written.push({ op: 'update', path: ref.path, data }); },
  };
  const db = {
    collection: (name) => {
      const query = { where: () => query, orderBy: () => query, limit: () => query, select: () => query, get: async () => missing, doc: (id) => refOf(name, id) };
      return query;
    },
    getAll: async (...refs) => refs.filter((ref) => ref && ref.path).map(() => missing),
    runTransaction: async (run) => run(transaction),
  };
  return { db, written };
};

const require = createRequire(import.meta.url);
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const Module = require('node:module');
const adminFirestore = functionsRequire('firebase-admin/firestore');
const live = { db: null };
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => live.db };
  return loadModule.call(this, request, ...rest);
};
const discipline = functionsRequire('./disciplineFunctions.js');
Module._load = loadModule;
// With requestDistrictFromAccount on (release R2), the request wrapper reads a caller with no label's own staff
// record before the handler runs, through firebase-admin, which it loads only then (after the stand-in above is
// gone). Here it reads as the recording database does: every document is missing. So a teacher with no label is
// the current district's (claimRequired is off), as before. The read is the wrapper's, and is not a write.
const { standInAccountRecordReaderForTest } = functionsRequire('./lib/districtRequest.js');
const restoreAccountRecordReader = standInAccountRecordReaderForTest(async () => null);
test.after(() => restoreAccountRecordReader());
const outreachLib = functionsRequire('./lib/familyOutreach.js');

const teacher = (claims = {}) => ({ uid: 'uid-teacher', token: { role: 'teacher', email: 'teacher@example.org', email_verified: true, ...claims } });
const settingsInput = { signName: 'Ms. A', tutoring: 'Tuesdays', emailOpensIn: 'mailto' };
const saveOutreach = async () => {
  const { db, written } = recordingDb();
  await outreachLib.saveOutreachSettings({ db, teacherEmail: 'Teacher@Example.org', input: settingsInput, nowMs: 1000 });
  return written;
};
const saveDiscipline = async (auth) => {
  const recording = recordingDb();
  live.db = recording.db;
  await discipline.saveDisciplineSettings.run({ auth, data: { principalEmail: 'principal@example.org', principalName: 'Dr. P', teacherName: 'Ms. A' } });
  return recording.written;
};
const withoutDistrict = ({ district, ...rest }) => rest;

test('with the switch off (the undo) a wired writer writes what it always wrote: no district on anything', () => withTenancy(NOT_STAMPING, async () => {
  const outreach = await saveOutreach();
  assert.deepEqual(outreach.map((write) => [write.op, write.path, write.options]), [['set', 'familyOutreachSettings/teacher@example.org', { merge: true }]]);
  assert.equal('district' in outreach[0].data, false);
  assert.equal(outreach[0].data.updatedAtMs, 1000);
  const settings = await saveDiscipline(teacher());
  assert.deepEqual(settings.map((write) => [write.op, write.path, write.options]), [['set', 'disciplineSettings/teacher@example.org', { merge: true }]]);
  assert.deepEqual(Object.keys(settings[0].data).sort(), ['principalEmail', 'principalName', 'teacherName', 'updatedAt']);
  // Even a caller who carries a district writes none while the switch is off.
  assert.equal('district' in (await saveDiscipline(teacher({ district: CURRENT })))[0].data, false);
}));

test('with the switch on, the same writers write the same record plus its district, to the same place', async () => {
  const [offOutreach] = await withTenancy(NOT_STAMPING, saveOutreach);
  const [onOutreach] = await withTenancy(STAMPING, saveOutreach);
  assert.equal(onOutreach.data.district, CURRENT);
  assert.deepEqual(withoutDistrict(onOutreach.data), offOutreach.data, 'nothing else about the record changes');
  assert.deepEqual([onOutreach.op, onOutreach.path, onOutreach.options], [offOutreach.op, offOutreach.path, offOutreach.options]);

  const [offSettings] = await withTenancy(NOT_STAMPING, () => saveDiscipline(teacher()));
  const [onSettings] = await withTenancy(STAMPING, () => saveDiscipline(teacher({ district: CURRENT })));
  assert.equal(onSettings.data.district, CURRENT);
  assert.deepEqual(Object.keys(withoutDistrict(onSettings.data)).sort(), Object.keys(offSettings.data).sort());
  assert.equal(onSettings.path, offSettings.path);
  // A caller with no claim is the current district's, until claims are required.
  assert.equal((await withTenancy(STAMPING, () => saveDiscipline(teacher())))[0].data.district, CURRENT);
});

test('a sign-in that names a district the platform does not have writes nothing and is refused as a callable refuses', async () => {
  for (const switches of [STAMPING, NOT_STAMPING]) {
    const recording = recordingDb();
    live.db = recording.db;
    const error = await withTenancy(switches, () => discipline.saveDisciplineSettings.run({ auth: teacher({ district: 'north-district' }), data: { teacherName: 'Ms. A' } }).then(() => null, (thrown) => thrown));
    assert.equal(error?.code, 'permission-denied', JSON.stringify(switches));
    assert.equal(error.constructor.name, 'HttpsError');
    assert.deepEqual(recording.written, []);
  }
  // And with claims required, once a second district is known, a caller with none is refused the same way.
  const recording = recordingDb();
  live.db = recording.db;
  const save = () => withTenancy({ ...STAMPING, claimRequired: true }, () => discipline.saveDisciplineSettings.run({ auth: teacher(), data: { teacherName: 'Ms. A' } }).then(() => null, (thrown) => thrown));
  const error = await withSecondDistrict(save);
  assert.equal(error?.code, 'permission-denied');
  assert.deepEqual(recording.written, []);
  // While one district is known they are that district's: saved, and stamped as it.
  assert.equal(await withActiveRecords([], save), null);
  assert.deepEqual(recording.written.map((write) => [write.path, write.data.district]), [['disciplineSettings/teacher@example.org', CURRENT]]);
});

// THE RULES AND A STAMPED RECORD. A rule that lists exactly the keys a
// document may have would refuse the browser's next save of a record the
// server has stamped, unless the browser writes that document whole (then its
// save simply does not carry the stamp). tests/rules/districtStampRules.test.mjs
// proves the saves in the emulator; this holds the list of such rules, so a
// new one cannot arrive unnoticed.
const rulesText = readFileSync(path.join(repoRoot, 'firestore.rules'), 'utf8').split('\n').filter((line) => !line.trim().startsWith('//')).join('\n');
// Rule functions that check a whole document's keys.
const keyListFunctions = [...rulesText.matchAll(/\n {4}function (\w+)\(([^)]*)\) \{([\s\S]*?)\n {4}\}/g)]
  .filter(([, , , body]) => /\b(?:d|data|request\.resource\.data)\.keys\(\)\.hasOnly\(/.test(body)).map(([, name]) => name);
/** Top-level collections whose update rule lists the document's keys. */
const keyListedOnUpdate = (text) => [...text.matchAll(/\n {4}match \/(\w+)\/\{\w+\} \{([\s\S]*?)\n {4}\}/g)].filter(([, , block]) => {
  // Its own rules only: a subcollection's document is never stamped.
  const own = block.replace(/\n {6}match \/[\s\S]*?\n {6}\}/g, '');
  return [...own.matchAll(/allow ([a-z, ]+):([\s\S]*?);/g)].some(([, operations, condition]) => /\b(?:update|write)\b/.test(operations)
    && (/request\.resource\.data\.keys\(\)\.hasOnly\(/.test(condition) || keyListFunctions.some((name) => new RegExp(`\\b${name}\\(`).test(condition))));
}).map(([, name]) => name).sort();

test('the rules that list a document\'s keys on update are these four, and the browser writes each of them whole', () => {
  assert.ok(keyListFunctions.includes('presenceKeysKnown'), 'the rule functions were read');
  const listed = keyListedOnUpdate(rulesText);
  // A NEW ENTRY HERE: a stamped (or backfilled) record of that collection would be refused on the browser's
  // next save unless the browser writes it whole. Either write it whole, or allow `district` in its list
  // (unchanged from the stored value), and add its save to tests/rules/districtStampRules.test.mjs.
  // Each is one the backfill refuses without --browser-carries-district (scripts/lib/districtBackfill.mjs, decision B8).
  // The list is longer: the browser also rewrites records whole where no rule lists their keys
  // (tests/platform/districtBrowserWholeWrites.test.mjs holds the whole list).
  listed.forEach((name) => assert.ok(BROWSER_WRITES_WHOLE.includes(name), `${name}: a rule lists its keys, so it must be in BROWSER_WRITES_WHOLE`));
  listed.forEach((name) => assert.equal(tenancyScopeOf(name), 'district', name));
  // The detector sees such a rule, and passes one that checks only what changed.
  assert.deepEqual(keyListedOnUpdate('\n    match /things/{id} {\n      allow update: if request.resource.data.keys().hasOnly([\'a\']);\n    }'), ['things']);
  assert.deepEqual(keyListedOnUpdate('\n    match /things/{id} {\n      allow create, update: if presenceKeysKnown(request.resource.data);\n    }'), ['things']);
  assert.deepEqual(keyListedOnUpdate('\n    match /things/{id} {\n      allow create: if request.resource.data.keys().hasOnly([\'a\']);\n      allow update: if request.resource.data.diff(resource.data).affectedKeys().hasOnly([\'a\']);\n    }'), []);
  assert.deepEqual(keyListedOnUpdate('\n    match /things/{id} {\n      allow update: if false;\n      match /parts/{part} {\n        allow update: if request.resource.data.keys().hasOnly([\'a\']);\n      }\n    }'), []);

  // Each is saved by one setDoc of the whole document: no merge, and no updateDoc of it anywhere.
  const browser = (file) => executableSource(readFileSync(path.join(repoRoot, file), 'utf8'));
  const WHOLE = [
    ['presence', 'src/App.jsx', /setDoc\(presenceRef, \{[\s\S]{0,900}?\}\)\.catch\(/, /updateDoc\(presenceRef\b/],
    // With the browser's district switch (src/platform/district/browserCarriesDistrict.js), off as shipped: still one whole setDoc.
    ['helpAcknowledgements', 'src/platform/supports/askTeacherStore.js', /await setDoc\(helpAcknowledgementRef\(db, studentId\), globalThis\.__BROWSER_CARRIES_DISTRICT__ \? db\.withCallerDistrict\(data\) : data\);/, /updateDoc\(helpAcknowledgementRef\b/],
    ['liveSpotlightFrames', 'src/app/student/useStudentSpotlight.js', /publish: \(frame\) => setDoc\(frameRef, \{[\s\S]{0,400}?\}\)\.catch\(/, /updateDoc\(frameRef\b/],
    ['teacherPreferences', 'src/platform/classroom/teacherTopicStyle.js', /setDoc\(teacherPreferencesRef\(db, uid\), \{ classroomTopicStyle: style, updatedAt: serverTimestamp\(\), \.\.\.\(globalThis\.__BROWSER_CARRIES_DISTRICT__ \? db\.callerDistrictField\(\) : null\) \}\);/, /updateDoc\(teacherPreferencesRef\b/],
  ];
  assert.deepEqual(WHOLE.map(([name]) => name).sort(), listed);
  WHOLE.forEach(([name, file, save, partial]) => {
    const source = browser(file);
    const found = save.exec(source);
    assert.ok(found, `${name}: its save in ${file}`);
    assert.doesNotMatch(found[0], /merge/, `${name} is written whole`);
    assert.doesNotMatch(source, partial, `${name} is never updated in part`);
  });
  // And the browser never writes the stamp itself.
  ['src/App.jsx', 'src/platform/supports/askTeacherStore.js', 'src/app/student/useStudentSpotlight.js', 'src/platform/classroom/teacherTopicStyle.js']
    .forEach((file) => assert.doesNotMatch(browser(file), new RegExp(`\\b${DISTRICT_FIELD}:`), file));
});

// THE ACCOUNTS MODULE, through the harness that runs a callable as written against a stand-in database.
const { FakeFirestore, runServerCallable, teacherRequest } = await import('./helpers/serverCallableHarness.mjs');
const accountsDb = () => new FakeFirestore({
  classes: { 'class-alg1': { name: 'Algebra 1', period: 'Period 3', teacherOfRecord: 'teacher@example.org', status: 'active' } },
  teacherDirectory: { 'teacher@example.org': { email: 'teacher@example.org', active: true } },
  grades: {},
});
const createAccount = async () => {
  const database = accountsDb();
  await runServerCallable('createStudentAccount', {
    db: database,
    request: teacherRequest(ROOT_ADMIN_EMAIL, { studentId: '104512', firstName: 'Ada', lastName: 'Student', classId: 'class-alg1' }, { rootAdmin: true }),
  });
  return database;
};

test('creating a student account: off, no record says a district; on, every top-level record it creates does, and nothing else differs', async () => {
  const off = await withTenancy(NOT_STAMPING, createAccount);
  const on = await withTenancy(STAMPING, createAccount);
  const created = (database) => database.writes.filter((write) => write.op !== 'update').map((write) => `${write.collection}/${write.id}`).sort();
  assert.ok(created(off).length >= 2 && created(off).some((docPath) => docPath.startsWith('grades/')), `the account's records were written: ${created(off)}`);
  // The same documents are written either way. (An audit record has a new id each time.)
  const withoutIds = (paths) => paths.map((docPath) => (docPath.startsWith('adminAuditLog/') ? 'adminAuditLog/*' : docPath));
  assert.deepEqual(withoutIds(created(on)), withoutIds(created(off)));
  for (const write of off.writes) assert.equal(write.keys.includes(DISTRICT_FIELD), false, `${write.collection}/${write.id} carries a district with the switch off`);
  for (const write of on.writes.filter((entry) => entry.op !== 'update')) {
    assert.equal(write.keys.includes(DISTRICT_FIELD), placeIsStamped(write.collection), `${write.collection}/${write.id}`);
    assert.equal(on.data(write.collection, write.id)[DISTRICT_FIELD], placeIsStamped(write.collection) ? CURRENT : undefined);
  }
  // Apart from the district, the student's record is the same record.
  const record = (database) => {
    const { [DISTRICT_FIELD]: _district, ...rest } = database.data('grades', '104512');
    return rest;
  };
  assert.deepEqual(record(on), record(off));
});

// A HELPER THAT IS HANDED THE STAMP IS HANDED IT BY EVERY CALLER. A writer that
// is not asynchronous cannot fetch the stamp, so it takes it as a parameter.
// A caller that forgot would crash that write with the switch OFF as much as
// on ("districtStamp is not a function"), so this is held for every such helper.
const callsOf = (source, name) => {
  const calls = [];
  const pattern = new RegExp(`(?<!function )\\b${name}\\(`, 'g');
  for (let match = pattern.exec(source); match; match = pattern.exec(source)) {
    let depth = 0;
    let end = match.index + match[0].length - 1;
    for (; end < source.length; end += 1) {
      if (source[end] === '(') depth += 1;
      else if (source[end] === ')') { depth -= 1; if (depth === 0) break; }
    }
    calls.push(source.slice(match.index, end + 1));
  }
  return calls;
};

test('a helper that takes the stamp as a parameter is given it by every one of its callers', () => {
  let helpers = 0;
  for (const file of Object.keys(WIRED)) {
    const source = executableSource(readFileSync(path.join(repoRoot, file), 'utf8'));
    for (const [, name, parameters] of source.matchAll(/^(?:async )?function (\w+)\(([^\n]*)\) \{$/gm)) {
      const taken = /\b(districtStamp|stamp)\b/.exec(parameters)?.[1];
      if (!taken) continue;
      helpers += 1;
      const calls = callsOf(source, name);
      assert.ok(calls.length > 0, `${file}: ${name} takes the stamp and is called`);
      calls.forEach((call) => assert.match(call, new RegExp(`\\b${taken}\\b`), `${file}: a call of ${name} does not hand it the stamp: ${call.slice(0, 80)}`));
    }
  }
  assert.ok(helpers >= 4, `the helpers were found (${helpers})`);
  // The detector sees a call that forgot, across lines, and is not fooled by the definition.
  const sample = 'function save(transaction, { record, stamp }) {\n}\nsave(transaction, {\n  record,\n});\nsave(transaction, { record, stamp });';
  assert.deepEqual(callsOf(sample, 'save').map((call) => /\bstamp\b/.test(call)), [false, true]);
});

// THE STAMP TAKEN OUT (tests/platform/helpers/functionsBackendSource.mjs
// withoutDistrictStamp). The contracts that read the backend as text read it
// without the stamp, so a write still reads `transaction.set(ref, record)`.
// That is safe only if taking the stamp out leaves exactly the rest: held here.
const { withoutDistrictRequest, withoutDistrictStamp, withoutEarlyDistrictRefusal, functionsBackendSource, functionsBackendSourceAsWritten } = await import('./helpers/functionsBackendSource.mjs');

test('with the stamp taken out a wired file names no stamp, and loses nothing else', () => {
  const sample = [
    'const { districtStampFor } = require("./lib/districtStamp");',
    'exports.save = onCall(async (request) => {',
    '  await requireTeacher(request);',
    '  const stamp = await districtStampFor(request.auth);',
    '  await db.runTransaction(async (transaction) => {',
    '    transaction.set(ref, stamp(ref, { a: 1, note: "it\'s (fine), really" }), { merge: true });',
    '    transaction.create(other.collection("parts").doc(String(index)), stamp(other.collection("parts").doc(String(index)), record));',
    '    writeSent(db, transaction, { ref, stored, stamp });',
    '    writeRecord(transaction, db, {',
    '      districtStamp,',
    '      record,',
    '    });',
    '    close(transaction, { districtStamp, roomRef, room });',
    // A `stamp` of the file's own (test cycles and authoring have one) is not the district's, and stays.
    '    if (staleDraftWrite(itemData?.draftResponse, stamp)) return;',
    '    transaction.update(ref, { stampedAt: now, timestamp: stamp2(now) });',
    '  });',
    '});',
    'function writeSent(db, transaction, { ref, stored, stamp }) {',
    '  transaction.set(db.collection("logs").doc(id), stamp("logs", { ...stored, // a comment with a ) in it',
    '    at: 1 }));',
    '}',
  ].join('\n');
  assert.equal(withoutDistrictStamp(sample), [
    'exports.save = onCall(async (request) => {',
    '  await requireTeacher(request);',
    '  await db.runTransaction(async (transaction) => {',
    '    transaction.set(ref, { a: 1, note: "it\'s (fine), really" }, { merge: true });',
    '    transaction.create(other.collection("parts").doc(String(index)), record);',
    '    writeSent(db, transaction, { ref, stored });',
    '    writeRecord(transaction, db, {',
    '      record,',
    '    });',
    '    close(transaction, { roomRef, room });',
    // A `stamp` of the file's own (test cycles and authoring have one) is not the district's, and stays.
    '    if (staleDraftWrite(itemData?.draftResponse, stamp)) return;',
    '    transaction.update(ref, { stampedAt: now, timestamp: stamp2(now) });',
    '  });',
    '});',
    'function writeSent(db, transaction, { ref, stored }) {',
    '  transaction.set(db.collection("logs").doc(id), { ...stored, // a comment with a ) in it',
    '    at: 1 });',
    '}',
  ].join('\n'));
  // A writer that hands the stamp the stored record (piece 4 of the callers' district design) reads as the plain write too.
  assert.equal(withoutDistrictStamp([
    'transaction.set(ref, stamp(ref, { a: 1 }, { stored: snapshot }), { merge: true });',
    'await ref.set(stamp(ref, {',
    '  b: 2,',
    '}, { stored: existing.data }), { merge: true });',
  ].join('\n')), [
    'transaction.set(ref, { a: 1 }, { merge: true });',
    'await ref.set({',
    '  b: 2,',
    '}, { merge: true });',
  ].join('\n'));
  // Text with no stamp in it is returned as it is, and taking the stamp out twice changes nothing more.
  const plain = 'const a = 1;\nfunction timestamp(value) { return value; }\nconst stampedAt = timestamp(2);\n';
  assert.equal(withoutDistrictStamp(plain), plain);
  assert.equal(withoutDistrictStamp(withoutDistrictStamp(sample)), withoutDistrictStamp(sample));

  for (const file of Object.keys(WIRED)) {
    const written = readFileSync(path.join(repoRoot, file), 'utf8');
    const without = withoutDistrictStamp(written);
    assert.match(written, /districtStampFor|districtStamper/, `${file} is wired`);
    // Left: only the early refusal's own require (refuseUnissuedDistrict, behaviour the ledger boxes), never the stamp.
    assert.doesNotMatch(without.replace(/^const \{ refuseUnissuedDistrict \} = require\("\.\/lib\/districtStamp"\);\n/gm, ''), /districtStampFor|districtStamper|\bdistrictStamp\b/, `${file}: something of the district stamp is left`);
    assert.doesNotMatch(executableSource(without), /(?:\.set|\.create|\.add)\(\s*(?:[^,\n]+,\s*)?stamp\(/, `${file}: a write still goes through stamp( in the text contracts read`);
    // Nothing was changed or added: what is left is the file with characters only REMOVED (it can be read
    // off the written file in order).
    let at = 0;
    for (const char of written) if (at < without.length && char === without[at]) at += 1;
    assert.equal(at, without.length, `${file}: the text without the stamp is not the written text with parts removed`);
    assert.ok(without.length < written.length && without.length > written.length * 0.9, file);
  }
  // The helper hands contracts the text without the stamp (and without the request wrapper,
  // tests/platform/districtRequestTextContracts.test.mjs), and keeps the text as written beside it.
  assert.equal(functionsBackendSource(), withoutEarlyDistrictRefusal(withoutDistrictStamp(withoutDistrictRequest(functionsBackendSourceAsWritten()))));
  assert.match(functionsBackendSourceAsWritten(), /districtStampFor/);
  assert.doesNotMatch(functionsBackendSource(), /districtStampFor/);
});

// EVERY WRITER OF THE BACKEND IS WIRED, OR SAYS WHY NOT. A file with a create or
// set that is in neither list fails here: a new writer cannot arrive unstamped.
const NOT_WIRED = Object.freeze({
  'functions/lib/gradeDetailStore.js': 'Writes only grades/{id}/responseDetail: documents under a student\'s record, which are never stamped. It is on the path of every graded answer, and is left as it is.',
  'functions/lib/heldResults.js': 'Takes the stamp as an argument: its one create is `transaction.create(ref, stamp(ref, record))`, a waiting evidence record copied as it was written, under the same student\'s record. Its caller, countReleasedResults, fetches the stamp (tests/integration/heldResults.test.mjs).',
  'functions/lib/studentKeptRecords.js': 'Its one set adds a part to studentAccountMerges/{id}/parts, a document under a merge record, which is never stamped; it copies what the first part says, so whatever that says of a district the new one says too.',
  'functions/lib/scheduledRunRecord.js': 'Its one create is `ref.create(record)`, the record stamped by stampDistrict with the district of the pass it records, which withEachDistrict names (no caller to ask). Proven by tests/platform/scheduledRunRecord.test.mjs.',
  'functions/lib/platformHealth.js': 'Writes only the platform\'s own health collections.',
  'functions/lib/aiSpend.js': 'Takes the stamp as an argument: every create and set is `stamp(ref, record)` with the record already naming its district, and the caller (a function behind aiLessonImport) fetches `districtStampFor(request.auth)` and hands it in. Tested with and without a stamp, against the real database (tests/integration/lessonImport).',
  'functions/lib/lessonDraftRun.js': 'Takes the stamp as an argument, as lessonImportStore.js does: its claim, its revert and its stored draft are `stamp(ref, record, { stored })` over a record that already names its district.',
  'functions/lib/lessonImportStore.js': 'Takes the stamp as an argument, as aiSpend.js does: its one create is `ref.create(stamp(ref, record))` with the record naming its district. Its discard writes a tombstone for a record that already has one, and its purge deletes.',
  'functions/shared/pathBankRelease.mjs': 'Writes only the platform\'s shared question bank and its releases.',
  'functions/shared/sharedSettingsDocs.mjs': 'Writes only the value its caller hands it, stamped by the caller (lib/disciplineFormBatch.js, lib/familyMessageOutbox.js, lib/teamsNoticeOutbox.js, each WIRED); the module is import-free. Proven by running: tests/integration/districtSettingsRead/stampedCallers.test.mjs.',
});

test('every backend file that creates or sets a document is wired to the stamp, or is listed with why it is not', () => {
  const backendFiles = ['functions', 'functions/lib', 'functions/shared'].flatMap((directory) => readdirSync(path.join(repoRoot, directory))
    .filter((name) => /\.(?:js|mjs|cjs)$/.test(name)).map((name) => `${directory}/${name}`));
  assert.ok(backendFiles.length > 300, `the backend was read (${backendFiles.length} files)`);
  const writers = backendFiles.filter((file) => {
    const source = executableSource(readFileSync(path.join(repoRoot, file), 'utf8'));
    // A write through a transaction, a batch or a bulk writer, or on a document or collection reference.
    return /\b(?:\w*(?:[tT]ransaction|[bB]atch|[wW]riter)|tx)\.(?:create|set)\(|\b\w*[rR]ef\.(?:set|create|add)\(|\.(?:doc|collection)\([^()\n]*(?:\([^()\n]*\))?[^()\n]*\)\s*\.(?:set|create|add)\(/.test(source);
  });
  assert.ok(writers.length >= 30, `the writers were found (${writers.length})`);
  const unaccounted = writers.filter((file) => !Object.hasOwn(WIRED, file) && !Object.hasOwn(NOT_WIRED, file));
  assert.deepEqual(unaccounted, [], 'wire the file (every create and set through stamp(place, record)) and add it to WIRED, or add it to NOT_WIRED with the reason');
  // Nothing is in both lists, every excuse has a reason and is for a file that does write, and a file that is not wired names no stamp.
  Object.entries(NOT_WIRED).forEach(([file, why]) => {
    assert.ok(String(why).trim().length > 20, `${file}: why it is not wired`);
    assert.equal(Object.hasOwn(WIRED, file), false, `${file} is listed as wired and as not`);
    assert.ok(writers.includes(file), `${file} is excused but no longer writes: remove it`);
    assert.doesNotMatch(readFileSync(path.join(repoRoot, file), 'utf8'), /districtStampFor|districtStamper/, file);
  });
  Object.keys(WIRED).forEach((file) => assert.ok(backendFiles.includes(file), `${file} is listed as wired and is not a backend file`));
});
