/*
 * WHAT IS IN PLACE FOR A DISTRICT, AND WHAT IS NOT (scripts/district-readiness.mjs).
 *
 * READS ONLY. Nothing here writes, and the tool has no --execute: a go-ahead
 * runbook step can say "run this; every line must say ready".
 *
 * Each answer comes from the module that owns it, never re-worked here:
 *   1. the district's record       the record reader (functions/lib/districtRecords.js) and districtRecordProblems
 *   2. other districts' records    the same, for each other record
 *   3. backfill completeness       the completeness count (scripts/lib/districtCompleteness.mjs), per collection,
 *                                  with its age: a report handed in (--completeness) is judged by completenessProblems
 *   4. the settings copy           the settings-copy tool's own plan (scripts/lib/districtSettingsCopy.mjs); ready
 *                                  only with dualWriteDistrictSettings on (expected, or in this checkout), so the
 *                                  copy stays equal (KG16); equal without it is noted, and not ready once
 *                                  readDistrictSettings is to go on
 *   5. the switches                DISTRICT_TENANCY, OUTSIDE_ID_SWITCHES (the outside-ids lookup,
 *                                  functions/lib/outsideIdStore.js) and SCHOOL_SWITCHES (school records,
 *                                  functions/lib/schoolStore.js) as the CODE IN THIS CHECKOUT has them
 *                                  (refuseInactiveDistrict is a DISTRICT_TENANCY switch since the rehearsal lane's
 *                                  piece 5 moved it from districtRecords.js)
 *   6. accounts                    the claims tool's own count (scripts/lib/districtClaimsBackfill.mjs countClaims),
 *                                  staff and students apart, those with no record to read by whether they are
 *                                  disabled; COUNTS ONLY
 *   7. the rules' district flag    platformFlags/districtTenancy.enforced, read
 *   8. known to the server         the server's own decision for a sign-in labelled with the district
 *                                  (callerDistrictId), as the CODE IN THIS CHECKOUT makes it: a district with a
 *                                  record is still refused until the server learns districts from records
 *                                  (knownDistrictsFromRecords, the rehearsal lane's piece 5). With that switch
 *                                  on, the active records' profiles are handed to the server's module first,
 *                                  as the request wrapper does (functions/lib/districtRequest.js)
 *   9. the scheduled jobs          the switches' own rule (jobWalksReadiness, functions/shared/districtTenancy.mjs),
 *                                  judged on this checkout's switches, how many districts' records are active
 *                                  (lines 1 and 2) and the completeness count of the collections the jobs walk
 *                                  (line 3): records without a district, per collection; with
 *                                  knownDistrictsFromRecords on, a district of the program's own list
 *                                  (programDistrictIds()) whose record is not active and valid (lines 1
 *                                  and 2) is NOT READY: every scheduled job's run would fail
 *  10. records no pass walks       (scripts/lib/districtUnwalkedRecords.mjs): per walked collection, the records
 *                                  stamped with a district no pass runs for (ended, suspended, unknown) or with
 *                                  an active district's id in another letter case. Unknown and other-letter
 *                                  records are NOT READY once stampNewWrites, scopeJobWalks or the rules' flag is
 *                                  to go on (--expect ... =true) or is on in this checkout; otherwise, and for
 *                                  ended and suspended districts always, NOTED: nothing is changed
 *  11. records stamped in time     the standing count: records with no district, or an unknown one, created
 *                                  longer ago than their job's period (JOB_WALK_PERIOD_MS). READY at none;
 *                                  otherwise NOT READY once scopeJobWalks is to go on or is on, else NOTED
 *  12. grades in no class          the student records (grades) in no class, or whose class was deleted, asked of
 *                                  functions/shared/rosterMembership.mjs: with an R2 switch on, a
 *                                  student's district is their class's. One in no class is in the one known
 *                                  district, and refused (sign-in and grade triggers) once a second is known
 *                                  (functions/lib/districtRequest.js onlyKnownDistrict). READY at none; NOT READY
 *                                  with an R2 switch on or expected once a second district is known or being made,
 *                                  or one names another district;
 *                                  else NOTED
 *  13. first links: classes and    from line 3's count: the classes and the class codes (classJoinCodes) without
 *      class codes                 a district. Under claimRequired a student's first Google link is judged by
 *                                  its class code's class (a period-only code: by the code itself), so one with
 *                                  no district is refused. READY at none in either; otherwise NOT READY once
 *                                  claimRequired is to go on or is on, else NOTED
 *  14. typed goal words: deletion  the time-to-live policy on studentGoalWords.expireAt (the platform's first:
 *                                  firestore.indexes.json), read from the database's own field settings (its
 *                                  ttlConfig state: ACTIVE, CREATING, NEEDS_REPAIR, or none), and whether the
 *                                  district's record turns a student's own words on (settings.studentGoalOwnWords).
 *                                  The words are deleted by that policy when a goal ends even if nobody reads it
 *                                  again, so with the words on the line is NOT READY until the policy is ACTIVE
 *                                  (the goal-setting design, 4.1); READY with them on and the policy ACTIVE; NOTED
 *                                  with them off, saying the policy's state. The emulator has no such policies:
 *                                  there the state is not known, and so not ACTIVE
 *  15. student goals: stamping     whether the district's record turns student goals on (features.studentGoals)
 *                                  while stamping is off (DISTRICT_TENANCY.stampNewWrites, this checkout's, or
 *                                  --expect stampNewWrites=…): a goal must carry its district from its first
 *                                  write, so its functions refuse to write anything until stamping is on. NOT
 *                                  READY with goals on and stamping off; READY with both on; NOTED with goals off
 *  19. roster rows not naming      the student records (grades) in a class (classId) whose class's teacher of
 *      their class's teacher       record (teacherOfRecord) is not the teacher the record names
 *                                  (assignedTeacherEmail), asked of functions/shared/rosterMembership.mjs
 *                                  (teachersOfStudent, teachersOfClass: trimmed and lower-cased), exactly as
 *                                  the server asks (functions/lib/districtRequest.js rowTeacherRefusal):
 *                                  with issueDistrictClaim or requestDistrictFromAccount on, such a student's
 *                                  sign-in is refused "unavailable" (STUDENT_CLASS_TAUGHT_BY_ANOTHER or
 *                                  STUDENT_CLASS_HAS_NO_TEACHER). Counted
 *                                  by reason: names no teacher; class has no teacher of record; teachers differ.
 *                                  This district's: a record in a class carrying this district, or carrying none
 *                                  yet (counted in every district's report until its class is backfilled, line 3).
 *                                  Not this line's: a record in no class, or whose class no longer exists (line 12),
 *                                  and a class of another district (that district's report). READY at none;
 *                                  otherwise NOT READY once issueDistrictClaim or requestDistrictFromAccount is
 *                                  to go on or is on, else NOTED. Until a second district is known the server serves
 *                                  them (rowTeacherRefusal), so NOTED, but for one whose row or class names a teacher
 *                                  with a staff record of another district.
 *                                  (Lines 14 to 18 are taken on other branches.)
 *  20. one active district until   how many districts' records say active (lines 1 and 2), and the rules' flag
 *      the rules enforce           (line 7): while platformFlags/districtTenancy is not `enforced: true`, the
 *                                  browser rules let a teacher of one district create a roster row naming another
 *                                  district's class and its teacher, and with issueDistrictClaim or
 *                                  requestDistrictFromAccount on, that student's district is that class's
 *                                  (audit four's F1). The record tools refuse a second active district while the
 *                                  flag is off (scripts/lib/districtSecondActive.mjs); this line finds one already
 *                                  there. READY at one active record or none, or with the flag enforced; otherwise
 *                                  NOT READY once issueDistrictClaim or requestDistrictFromAccount is to go on or
 *                                  is on, else NOTED. Counts only.
 *  21. claimRequired only with     NOT READY when claimRequired will be on and requestDistrictFromAccount off.
 *      requestDistrictFromAccount
 *  22. assignments in no class     counted; once knownDistrictsFromRecords will be on and a second district is
 *                                  known or being made, NOT READY while any of
 *                                  them carries no district, or while the rules' flag does not read enforced
 *                                  (the owner's choice (C), Q93: then each runs as its own district).
 *  23. the root administrator's    the root administrator's own staff record (teacherDirectory, found by the
 *      staff record exists and     fingerprint functions/shared/rolePolicy.mjs asks, never printed): none, one with no
 *      carries this district       district, one naming another, or this district's. With claimRequired on, the
 *                                  administrator's sign-in is in the district that record names, and refused
 *                                  with none (resolveSignedInRole asks the record, not the token; KG13). READY
 *                                  with this district's. NOTED, not judged, when it names another sound, active
 *                                  district (their own: no standing access here, decision Q4). Otherwise NOT
 *                                  READY once claimRequired will be on, else NOTED.
 *  24. every staff account's own   every Auth account labelled a teacher (role claim 'teacher'), with its staff
 *      staff record carries this   record found as the server finds it (teacherDirectory/{verified email}). Not
 *      district                    this district's to judge: an account whose label, or whose record, names
 *                                  another district (that district's report). Judged: no verified email, no
 *                                  record, a record with no district, and a record naming another district on an
 *                                  account labelled this one. With claimRequired on, each is refused at sign-in
 *                                  (or, with no verified email, is no teacher). READY at none; otherwise NOT READY
 *                                  once claimRequired will be on, else NOTED. The tool cannot see an address let in
 *                                  with no record and no label (INITIAL_TEACHER_EMAILS on the deployed functions,
 *                                  the root administrator before a first sign-in): the line says so. Counts only.
 *  25. the scoped walks' indexes  the seven district-first indexes the scoped walks ask by
 *                                  (scripts/lib/scopedWalkIndexes.mjs). The tool reads no index: NOTED, "not
 *                                  read", unless the project's own list is handed in (--indexes <file>, the
 *                                  JSON of Google's index list). Handed in: READY when all seven are there
 *                                  and built; otherwise NOT READY once scopeJobWalks will be on, else NOTED,
 *                                  naming each collection whose index is missing or still building. A list
 *                                  that cannot be read as one is NOT READY.
 *
 * Lines 5 and 7 are NOTED, not judged, unless the runbook says what to expect:
 * what a switch should be at a given step is the runbook's to say, and the tool
 * holds no targets. `--expect name=value` (a switch's name, or `enforced` for
 * the rules' flag; true or false) adds a judged line for that switch, or judges
 * line 7. Line 6 says NOTED for a district with no accounts yet (a new district
 * has none before rostering), and judges accounts lacking the label, and those
 * with neither a label nor a record (unless disabled), NOT READY
 * only when `--expect issueDistrictClaim=true` is given; otherwise it notes
 * them. Every other line is READY or NOT READY, with why. The report is ready
 * only when no line is NOT READY.
 *
 * NO PERSON IN ANY OUTPUT: no names, ids or emails of staff or students, only
 * counts. District ids, collection names and settings document names appear.
 */

import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, DISTRICT_TENANCY, JOB_WALKED_COLLECTIONS, callerDistrictId, districtTenancy, jobWalksReadiness, setDistrictRecordProfiles } from '../../functions/shared/districtTenancy.mjs';
import { districtRecordProblems, unstoredDistrictFeatures } from '../../functions/shared/districtRecord.mjs';
import { programDistrictIds, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { classIdsOfStudent, teachersOfClass, teachersOfStudent } from '../../functions/shared/rosterMembership.mjs';
import { assignmentClassIds } from '../../functions/shared/assignmentAnchors.mjs';
import { isRootAdminEmail } from '../../functions/shared/rolePolicy.mjs';
import { countClaims } from './districtClaimsBackfill.mjs';
import { BROWSER_CARRIES_DISTRICT } from '../../src/platform/district/browserCarriesDistrict.js';
import { OWN_SETTINGS } from '../../src/platform/district/ownSettingsSwitch.js';
import { isConnectionProbe } from '../../functions/shared/connectionProbe.js';
import { COMPLETENESS_MAX_AGE_MS, EXPECTED_WITHOUT_DISTRICT, completenessProblems, countAllCollections } from './districtCompleteness.mjs';
import { COPY_STATUS, readSettingsCopyPlan } from './districtSettingsCopy.mjs';
import { countUnwalkedRecords, unwalkedSummary } from './districtUnwalkedRecords.mjs';
import { ACTIVE, RULES_FLAG_PATH } from './districtSecondActive.mjs';
import { SCOPED_WALK_INDEXES, judgeScopedWalkIndexes } from './scopedWalkIndexes.mjs';

const functionsRequire = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../functions/index.js'));
const districtRecords = functionsRequire('./lib/districtRecords.js');
const outsideIdStore = functionsRequire('./lib/outsideIdStore.js');
const schoolStore = functionsRequire('./lib/schoolStore.js');

/**
 * The browser's switch as this checkout has it, for the operator tools that judge the scheduled jobs' rule
 * (jobWalksReadiness) as this report does: scripts/write-demo-people.mjs. Read here, so the readiness script
 * stays the one importer of the browser's module outside src/ (tests/platform/browserCarriesDistrict.test.mjs).
 */
export const browserCarriesDistrictInThisCheckout = () => BROWSER_CARRIES_DISTRICT === true;

export const READINESS = Object.freeze({ READY: 'ready', NOT_READY: 'not ready', NOTED: 'noted' });
export const READINESS_REPORT_KIND = 'mathmaster-district-readiness-report';
/** Line 3's code for a count of records that may carry no district by design (EXPECTED_WITHOUT_DISTRICT). */
export const EXPECTED_WITHOUT_DISTRICT_CODE = 'expected-without-district';
export { RULES_FLAG_PATH };

/** The names `--expect` takes: every switch this checkout's code has, and the rules' flag. */
export const EXPECTABLE_NAMES = Object.freeze([
  ...Object.keys(DISTRICT_TENANCY),
  ...Object.keys(outsideIdStore.OUTSIDE_ID_SWITCHES),
  ...Object.keys(schoolStore.SCHOOL_SWITCHES),
  'enforced',
]);

/**
 * `--expect name=value` strings into { expect: { name: boolean }, problems }.
 * An unknown name, a value other than true or false, or one name given two
 * values is a problem: the caller refuses the command.
 */
export const readExpectations = (given = []) => {
  const expect = {};
  const problems = [];
  for (const text of given) {
    const match = /^([A-Za-z][A-Za-z0-9]*)=(true|false)$/.exec(String(text));
    if (!match) {
      problems.push(`--expect ${text}: write it as name=true or name=false.`);
      continue;
    }
    const [, name, value] = match;
    if (!EXPECTABLE_NAMES.includes(name)) {
      problems.push(`--expect ${text}: "${name}" is not a switch or flag this checkout has (${EXPECTABLE_NAMES.join(', ')}).`);
      continue;
    }
    if (name in expect && expect[name] !== (value === 'true')) {
      problems.push(`--expect ${name} is given both true and false.`);
      continue;
    }
    expect[name] = value === 'true';
  }
  return { expect, problems };
};

const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const minutesOld = (countedAt, now) => Math.max(0, Math.round((now.getTime() - Date.parse(countedAt)) / 60000));

/** An Admin Auth that lists only the accounts whose role claim is `role` (so countClaims counts one kind). */
const accountsWithRole = (auth, role) => ({
  listUsers: async (pageSize, pageToken) => {
    const page = await auth.listUsers(pageSize, pageToken);
    return { ...page, users: page.users.filter((user) => user?.customClaims?.role === role) };
  },
});

/**
 * READS ONLY: the facts each line is made from. `completeness` is a report handed in, or null to count now.
 * `profileProblems` are a profile file's problems, when the district was named by one.
 */
/** The database path of the time-to-live field that deletes a student's own words on a goal (line 14). */
export const GOAL_WORDS_TTL = Object.freeze({ collection: 'studentGoalWords', field: 'expireAt' });
export const goalWordsTtlFieldName = (project) => `projects/${project}/databases/(default)/collectionGroups/${GOAL_WORDS_TTL.collection}/fields/${GOAL_WORDS_TTL.field}`;

/**
 * Line 14's reader: the field's time-to-live state from the database's own settings. `readField` is the one
 * opener's reader (scripts/lib/districtDataCli.mjs openServices: readFirestoreField, through the Firestore admin
 * API; null against the emulator, which has no such settings). Reads only. With no reader, or when the read
 * fails, the state is not known: { state: null, reason }.
 */
export const readGoalWordsTtl = async ({ project, readField = null } = {}) => {
  if (!readField) return { state: null, reason: 'the Firestore emulator has no time-to-live policies' };
  try {
    const field = await readField(goalWordsTtlFieldName(project));
    return { state: field?.ttlConfig?.state ?? 'NONE', reason: '' };
  } catch (error) {
    return { state: null, reason: `the field's settings could not be read: ${String(error?.message ?? error)}` };
  }
};

export const gatherReadiness = async ({ db, auth, district, project, completeness = null, profileProblems = null, expect = {}, now = () => new Date(), readField = null, indexes = undefined }) => {
  const reader = districtRecords.districtRecordsFor(db, { ttlMs: 0 });
  const recordFacts = async (id) => {
    const found = await reader.readDistrictRecord(id);
    if (!found) return { id, found: false };
    return {
      id, found: true, status: found.record?.status ?? null,
      problems: districtRecordProblems({ record: found.record, settings: found.settings }),
      unstoredFeatures: unstoredDistrictFeatures(found.record),
      // Line 14: whether the record turns a student's own words on a goal on (a record that does not store the
      // setting reads it as off).
      goalOwnWords: found.settings?.values?.studentGoalOwnWords === true,
      // Line 15: whether the record turns student goals on.
      goalsOn: found.record?.features?.studentGoals === true,
    };
  };
  const ids = (await db.collection(districtRecords.DISTRICT_RECORDS_COLLECTION).listDocuments()).map((ref) => ref.id).sort();
  const record = { ...(await recordFacts(district)), signIn: await reader.districtAllowsSignIn(district) };
  const others = [];
  for (const id of ids.filter((other) => other !== district)) others.push(await recordFacts(id)); // eslint-disable-line no-await-in-loop
  const at = now();
  const report = completeness ?? await countAllCollections({ db, district, project, now: () => at });
  const completenessFacts = {
    handedIn: Boolean(completeness),
    report,
    problems: completeness ? completenessProblems(completeness, { district, project, now: at }) : [],
    minutesOld: minutesOld(report.countedAt, at),
  };
  const plan = await readSettingsCopyPlan({ db, district, project });
  const accounts = {
    staff: await countClaims({ auth: accountsWithRole(auth, 'teacher'), db, district }),
    students: await countClaims({ auth: accountsWithRole(auth, 'student'), db, district }),
  };
  // Line 19's reads: the roster rows' class and named teacher, and the classes' district and teacher of record.
  const rosterRows = await db.collection('grades').select('classId', 'assignedTeacherEmail').get();
  // And each staff record's district (line 23 too), by the address as the server finds it.
  const staffShapes = await db.collection('teacherDirectory').select(DISTRICT_FIELD).get();
  const staffDistricts = new Map(staffShapes.docs.map((doc) => [doc.id, doc.data()?.[DISTRICT_FIELD]]));
  const rosterClasses = await db.collection('classes').select(DISTRICT_FIELD, 'teacherOfRecord').get();
  const rowsNotNamingClassTeacher = rowsNotNamingTheirClassTeacher(rosterRows.docs.map((doc) => doc.data()), rosterClasses.docs.map((doc) => ({ id: doc.id, data: doc.data() })), district, staffDistricts);
  const statusById = Object.fromEntries([record, ...others].filter((entry) => entry.found).map((entry) => [entry.id, entry.status]));
  const unwalked = await countUnwalkedRecords({ db, statusById, now: () => at });
  const gradeClasses = await db.collection('grades').select('classId', DISTRICT_FIELD).get();
  // Line 22's read: each assignment's classes and district only.
  const assignmentShapes = await db.collection('assignments').select('assignedClassIds', DISTRICT_FIELD).get();
  const assignmentsInNoClass = assignmentsInNoClassCount(assignmentShapes.docs.map((doc) => doc.data()));
  // Line 24's reads: every account labelled a teacher, and its staff record as the server finds it.
  const staffRecords = await countStaffRecords({ auth: accountsWithRole(auth, 'teacher'), db, district });
  // Line 23's read: the root administrator's own staff record, its district only. The code holds a fingerprint of the
  // address, not the address, so the record is found among the staff records by its id (the address is never printed).
  const rootAdministratorRecord = rootAdministratorRecordFacts(staffShapes.docs.find((doc) => isRootAdminEmail(doc.id)) ?? { exists: false });
  // Line 12 counts student records only: the connection check's own document (grades/test_connection) is in no class
  // and is no student, so it is left out (functions/shared/connectionProbe.js).
  const classless = gradeClasses.docs.filter((doc) => !isConnectionProbe('grades', doc.id) && classIdsOfStudent(doc.data()).length === 0);
  // A record whose class was deleted is as one in no class (functions/lib/districtRequest.js classAnchorDistrict).
  const classIdsThere = new Set(rosterClasses.docs.map((doc) => doc.id));
  const inDeletedClass = gradeClasses.docs.filter((doc) => classIdsOfStudent(doc.data()).some((id) => !classIdsThere.has(id)));
  const namesAnother = [...classless, ...inDeletedClass].filter((doc) => { const own = doc.data()?.[DISTRICT_FIELD]; return own !== undefined && own !== null && own !== '' && own !== district; });
  const gradesInNoClass = { grades: gradeClasses.size, inNoClass: classless.length + inDeletedClass.length, inDeletedClass: inDeletedClass.length, namesAnother: namesAnother.length };
  const flag = await db.doc(RULES_FLAG_PATH).get();
  let known;
  try {
    // As the request wrapper does before each request: with knownDistrictsFromRecords on, the server knows a
    // district whose record is active, so it is handed the active records' profiles first.
    if (districtTenancy().knownDistrictsFromRecords) setDistrictRecordProfiles(await reader.activeDistrictProfiles());
    known = { known: callerDistrictId({ uid: 'readiness-check', token: { [DISTRICT_FIELD]: district } }) === district };
  } catch (error) {
    known = { known: false, reason: String(error?.message ?? error) };
  }
  return {
    district, project, checkedAt: at.toISOString(), profileProblems, expect: { ...expect }, record, others, completeness: completenessFacts,
    settings: plan.entries.map(({ name, to, status, differingFields }) => ({ name, to, status, differingFields })),
    switches: { tenancy: { ...DISTRICT_TENANCY }, outsideIds: { ...outsideIdStore.OUTSIDE_ID_SWITCHES }, schools: { ...schoolStore.SCHOOL_SWITCHES }, browser: { BROWSER_CARRIES_DISTRICT, OWN_SETTINGS } },
    accounts,
    rulesFlag: flag.exists ? { exists: true, enforced: flag.data()?.enforced } : { exists: false },
    known,
    rowsNotNamingClassTeacher,
    unwalked,
    gradesInNoClass,
    goalWords: { ownWords: record.goalOwnWords === true, ttl: await readGoalWordsTtl({ project, readField }) },
    assignmentsInNoClass,
    rootAdministratorRecord,
    staffRecords,
    goalsOn: record.goalsOn === true,
    // Line 25: the project's index list as handed in (undefined when none was), judged; nothing is read here.
    walkIndexes: indexes === undefined ? null : judgeScopedWalkIndexes(indexes),
  };
};

/** Line 24's counters. */
export const STAFF_RECORD_STATES = Object.freeze(['thisDistrict', 'anotherDistrict', 'noVerifiedEmail', 'noRecord', 'recordNoDistrict', 'recordDisagrees']);

/**
 * Line 24: the staff record of one account labelled a teacher, as the server finds it at sign-in
 * (functions/shared/districtTenancy.mjs accountRecordPathFor: teacherDirectory/{email, trimmed and lower-cased},
 * and none for an email the sign-in has not verified). `record` is the record's data, or null when there is none.
 * Pure.
 */
export const staffRecordState = (user, record, district) => {
  const claims = user?.customClaims && typeof user.customClaims === 'object' ? user.customClaims : {};
  const label = typeof claims[DISTRICT_FIELD] === 'string' && claims[DISTRICT_FIELD] !== '' ? claims[DISTRICT_FIELD] : null;
  const named = typeof record?.[DISTRICT_FIELD] === 'string' && record[DISTRICT_FIELD] !== '' ? record[DISTRICT_FIELD] : null;
  if (named === district) return 'thisDistrict';
  if (named !== null) return label === district ? 'recordDisagrees' : 'anotherDistrict';
  if (label !== null && label !== district) return 'anotherDistrict';
  if (!staffRecordPath(user)) return 'noVerifiedEmail';
  return record === null ? 'noRecord' : 'recordNoDistrict';
};

/** Where the server finds an account's staff record: none for an account with no email, or one not verified. */
export const staffRecordPath = (user) => (typeof user?.email === 'string' && user.email.trim() !== '' && user.emailVerified !== false
  ? `teacherDirectory/${user.email.trim().toLowerCase()}`
  : null);

/** Line 24's facts: every account `auth` lists, its staff record read page by page. READS ONLY. */
export const countStaffRecords = async ({ auth, db, district, pageSize = 500 }) => {
  const counts = { accounts: 0, ...Object.fromEntries(STAFF_RECORD_STATES.map((state) => [state, 0])) };
  let token;
  do {
    const page = await auth.listUsers(pageSize, token); // eslint-disable-line no-await-in-loop
    token = page.pageToken;
    const paths = page.users.map(staffRecordPath);
    const wanted = [...new Set(paths.filter(Boolean))];
    const found = new Map();
    // eslint-disable-next-line no-await-in-loop
    if (wanted.length) for (const snapshot of await db.getAll(...wanted.map((where) => db.doc(where)))) found.set(snapshot.ref.path, snapshot.exists ? snapshot.data() : null);
    page.users.forEach((user, index) => {
      counts.accounts += 1;
      counts[staffRecordState(user, paths[index] ? found.get(paths[index]) ?? null : null, district)] += 1;
    });
  } while (token);
  return counts;
};

/** Line 23's fact, from the root administrator's staff record as read: whether it exists, and its district (text or null). */
export const rootAdministratorRecordFacts = (snapshot) => {
  if (!snapshot?.exists) return { found: false, district: null };
  const value = snapshot.get(DISTRICT_FIELD);
  return { found: true, district: typeof value === 'string' && value !== '' ? value : null };
};

/**
 * Line 22's count: the assignments in no class (a library item, the server's own content release, one whose
 * classes were all removed), and how many of them carry no district either. Counts only.
 */
export const assignmentsInNoClassCount = (assignments) => {
  const inNoClass = assignments.filter((data) => assignmentClassIds(data).length === 0);
  return {
    assignments: assignments.length,
    inNoClass: inNoClass.length,
    noDistrict: inNoClass.filter((data) => !(typeof data?.[DISTRICT_FIELD] === 'string' && data[DISTRICT_FIELD] !== '')).length,
  };
};

/**
 * Line 19's count, from the roster rows (grades) and the classes as read: the rows in this district's classes whose
 * class is not taught by the teacher the row names, as the server judges it (functions/lib/districtRequest.js
 * rowTeacherRefusal: for every class the row names, one of the row's teachers, rosterMembership
 * teachersOfStudent, is one of the class's, teachersOfClass; both trimmed and lower-cased there). This district's
 * classes are those carrying `district`, and those carrying no district yet (not a non-empty text): their rows are
 * counted in every report until the class is backfilled. A row in no class, a class id naming no class (both line
 * 12's) and a class of another district (that district's report) are not judged here. Each row counted once, by its first reason: it names no teacher; a
 * class it names has no teacher of record; or the teachers differ. `neitherNamesOne`, of those, are the rows whose
 * failing classes name no teacher and which name none themselves ("No teacher yet"). `namesAnotherDistrictsTeacher`, of
 * those, are the rows that, or whose failing class, name a teacher whose staff record (`staffDistricts`: address to
 * district) names another district: refused even while one district is known, when the server takes the others as in it
 * (functions/lib/districtRequest.js rowTeacherRefusal). Counts only.
 */
export const rowsNotNamingTheirClassTeacher = (students, classes, district, staffDistricts = new Map()) => {
  const ofAnother = (email) => { const given = staffDistricts.get(email); return typeof given === 'string' && given !== '' && given !== district; };
  const classById = new Map(classes.map(({ id, data }) => [id, data ?? {}]));
  const inThisDistrict = (data) => {
    const value = data?.[DISTRICT_FIELD];
    return typeof value !== 'string' || value === '' || value === district;
  };
  const counted = { grades: students.length, judged: 0, rows: 0, namesNoTeacher: 0, classHasNoTeacher: 0, teachersDiffer: 0, neitherNamesOne: 0, namesAnotherDistrictsTeacher: 0 };
  for (const student of students) {
    const named = classIdsOfStudent(student).filter((id) => classById.has(id)).map((id) => classById.get(id));
    if (!named.length || !named.some(inThisDistrict)) continue;
    counted.judged += 1;
    const rowTeachers = teachersOfStudent(student).map((teacher) => teacher.email);
    const failing = named.map((data) => teachersOfClass(data).map((teacher) => teacher.email)).filter((teachers) => !rowTeachers.some((email) => teachers.includes(email)));
    if (!failing.length) continue;
    counted.rows += 1;
    if ([...rowTeachers, ...failing.flat()].some(ofAnother)) counted.namesAnotherDistrictsTeacher += 1;
    if (!rowTeachers.length && failing.every((teachers) => !teachers.length)) counted.neitherNamesOne += 1;
    if (!rowTeachers.length) counted.namesNoTeacher += 1;
    else if (failing.some((teachers) => !teachers.length)) counted.classHasNoTeacher += 1;
    else counted.teachersDiffer += 1;
  }
  return counted;
};

const line = (number, topic, status, why, code = null, info = null) => ({ number, topic, status, why, ...(code ? { code } : {}), ...(info ? { info } : {}) });

/**
 * The machine-readable reason of line 1 and of each line 6 (`code`), beside
 * the words: a tool reads these, never the words, and checks them against the
 * report's `record` and `accounts` facts (scripts/lib/districtRulesFlag.mjs).
 */
export const RECORD_CODES = Object.freeze({ NO_RECORD: 'no-record', NOT_VALID: 'not-valid', NOT_ACTIVE: 'not-active', ACTIVE: 'active' });
export const ACCOUNTS_CODES = Object.freeze({ NO_ACCOUNTS: 'no-accounts', NOT_JUDGED: 'not-judged', LACK_LABEL: 'lack-label', NO_RECORD: 'no-record', ALL_LABELLED: 'all-labelled' });

/** The topic of line 6 for one kind of account ('staff' or 'students'). */
export const accountsTopic = (kind) => `accounts: ${kind}`;

/** The lines, from the facts. Pure: the same facts give the same lines. */
export const readinessLines = (facts) => {
  const lines = [];
  if (Array.isArray(facts.profileProblems)) {
    lines.push(facts.profileProblems.length
      ? line(0, 'profile file', READINESS.NOT_READY, `the file has ${plural(facts.profileProblems.length, 'problem')}: ${facts.profileProblems.join(' ')}`)
      : line(0, 'profile file', READINESS.READY, 'the file is a sound profile'));
  }

  // A feature the record does not store reads as off and leaves it valid (a feature added after the record was
  // written). It is information on the record's own line (`info`), never a line of its own: line 1 stays one
  // line, as the rules-flag tool that comes with the two-district rules requires.
  const unstoredInfo = (entry) => (entry.found && entry.unstoredFeatures?.length
    ? `features not stored, read as off: ${entry.unstoredFeatures.join(', ')}. Rewrite the record to store ${entry.unstoredFeatures.length === 1 ? 'it' : 'each'} when convenient.`
    : null);

  // 1. The district's record.
  const { record } = facts;
  const recordInfo = unstoredInfo(record);
  if (!record.found) lines.push(line(1, 'record', READINESS.NOT_READY, `no record for "${facts.district}"`, RECORD_CODES.NO_RECORD));
  else if (record.problems.length) lines.push(line(1, 'record', READINESS.NOT_READY, `the record is not valid: ${record.problems.join(' ')}`, RECORD_CODES.NOT_VALID, recordInfo));
  else if (!record.signIn?.allowed) lines.push(line(1, 'record', READINESS.NOT_READY, `the record says "${record.status}": ${record.signIn?.reason ?? 'it is not active'}`, RECORD_CODES.NOT_ACTIVE, recordInfo));
  else lines.push(line(1, 'record', READINESS.READY, 'the record exists, is valid and is active', RECORD_CODES.ACTIVE, recordInfo));

  // 2. Other districts' records.
  if (!facts.others.length) lines.push(line(2, 'other records', READINESS.READY, 'no other district has a record'));
  for (const other of facts.others) {
    if (!other.found) lines.push(line(2, `other record ${other.id}`, READINESS.NOT_READY, 'listed, but its record cannot be read'));
    else if (other.problems.length) lines.push(line(2, `other record ${other.id}`, READINESS.NOT_READY, `not valid: ${other.problems.join(' ')}`, null, unstoredInfo(other)));
    else lines.push(line(2, `other record ${other.id}`, READINESS.READY, `valid, "${other.status}"`, null, unstoredInfo(other)));
  }

  // 3. Backfill completeness, per collection, with the count's age.
  const { completeness } = facts;
  const age = completeness.handedIn
    ? `the report handed in, counted ${plural(completeness.minutesOld, 'minute')} ago`
    : 'counted now';
  if (completeness.handedIn && completeness.problems.length) {
    lines.push(line(3, 'completeness report', READINESS.NOT_READY, `${age}: ${completeness.problems.join(' ')}`));
  }
  // A collection whose records may carry no district by design (EXPECTED_WITHOUT_DISTRICT: authThrottle) has its
  // count said apart, and its line stays READY: it never makes line 3 NOT READY. Every other collection is strict.
  for (const entry of completeness.report.collections ?? []) {
    // By kind, counts only: no district (the field missing, null or an empty text), a value that is no text, a district
    // with no record, a district whose record is not active. Any of them is NOT READY (the integrator's ruling of
    // 2026-12-27): the first is served only while one district is known, the others are refused now.
    const expectedNone = Object.hasOwn(EXPECTED_WITHOUT_DISTRICT, entry.collection);
    const wrong = [
      [entry.notText ?? 0, 'whose district is no text'],
      [entry.unknownDistrict ?? 0, 'naming a district that has no record'],
      [entry.inactiveDistrict ?? 0, 'of a district whose record is not active'],
    ].filter(([count]) => count > 0).map(([count, what]) => `${plural(count, 'record')} ${what}`);
    const empty = entry.emptyDistrict ? ` (${entry.emptyDistrict} with the field empty)` : '';
    if (entry.none && expectedNone && !wrong.length) {
      lines.push(line(3, `backfill ${entry.collection}`, READINESS.READY,
        `${plural(entry.none, 'record')} without a district, expected and not counted against readiness: ${EXPECTED_WITHOUT_DISTRICT[entry.collection]} (${age})`,
        EXPECTED_WITHOUT_DISTRICT_CODE));
      continue;
    }
    const missing = [...(entry.none && !expectedNone ? [`${plural(entry.none, 'record')} without a district${empty}`] : []), ...wrong];
    lines.push(missing.length
      ? line(3, `backfill ${entry.collection}`, READINESS.NOT_READY, `${missing.join('; ')} (${age})`)
      : line(3, `backfill ${entry.collection}`, READINESS.READY, `every record carries a district (${age})`));
  }

  // 4. The settings copy. Equal now stays equal only while the server writes both copies (KG16 of the break
  // rehearsal): dualWriteDistrictSettings on (expected, or on in this checkout), then the copy, then this line.
  // The screens too: they save the seven settings themselves, so OWN_SETTINGS must have left 'off' in this
  // checkout (src/platform/district/ownSettingsSwitch.js). Equal with either of them saving the shared documents
  // only is READY for nothing: NOTED, and NOT READY once the copies are to be read (readDistrictSettings
  // expected, or on in this checkout, or OWN_SETTINGS 'readOwn').
  // A district the shared documents do not belong to (any but the first) keeps its own settings once both the
  // server and the screens read them: they are no copy of anything, so nothing is compared.
  const factsExpect = facts.expect ?? {};
  const dualWrites = factsExpect.dualWriteDistrictSettings === true || facts.switches.tenancy?.dualWriteDistrictSettings === true;
  const serverReads = factsExpect.readDistrictSettings === true || facts.switches.tenancy?.readDistrictSettings === true;
  const ownSettings = facts.switches.browser?.OWN_SETTINGS ?? 'off';
  const screensSave = ownSettings !== 'off';
  const readingCopies = serverReads || ownSettings === 'readOwn';
  const onlyShared = [
    ...(dualWrites ? [] : ['dualWriteDistrictSettings is off']),
    ...(screensSave ? [] : ['OWN_SETTINGS is off in this checkout, so the screens save the shared documents only']),
  ].join(' and ');
  const waiting = facts.settings.filter((entry) => entry.status === COPY_STATUS.TO_COPY);
  const differs = facts.settings.filter((entry) => entry.status === COPY_STATUS.DIFFERS);
  if (facts.district !== resolveDistrictProfile().id && serverReads && dualWrites && screensSave) {
    lines.push(line(4, 'settings copy', READINESS.NOTED, `this district keeps its own settings, and the shared documents are another district's: nothing to compare. ${waiting.length ? `Not set, so the built-in ones are used: ${waiting.map((entry) => entry.name).join(', ')}` : 'Every one is set'}`));
  } else if (!waiting.length && !differs.length && !onlyShared) {
    lines.push(line(4, 'settings copy', READINESS.READY, 'every settings document the program copies is there and equal to its source'));
  } else if (!waiting.length && !differs.length) {
    lines.push(line(4, 'settings copy', readingCopies ? READINESS.NOT_READY : READINESS.NOTED, 'every settings document the program copies is there and equal to its source, '
      + `but ${onlyShared}: the next change is written to the shared document only, and the district's copy then differs. `
      + `Release ${[...(dualWrites ? [] : ['dualWriteDistrictSettings on']), ...(screensSave ? [] : ["OWN_SETTINGS 'saveBoth'"])].join(' and ')} first, then copy, then check`));
  } else {
    const parts = [];
    if (waiting.length) parts.push(`not copied: ${waiting.map((entry) => entry.name).join(', ')}`);
    if (differs.length) parts.push(`differs from its source: ${differs.map((entry) => `${entry.name} (${entry.differingFields.join(', ') || 'its fields'})`).join(', ')}`);
    const why = parts.join('; ');
    lines.push(line(4, 'settings copy', READINESS.NOT_READY, onlyShared ? `${why}; and ${onlyShared}: copy only once the server and the screens write both copies` : why));
  }

  // 5. The switches, as this checkout's code has them.
  const switches = (values) => Object.entries(values).map(([name, value]) => `${name} ${value === true ? 'on' : value === false ? 'off' : JSON.stringify(value)}`).join(', ');
  lines.push(line(5, 'switches (this checkout)', READINESS.NOTED, `DISTRICT_TENANCY: ${switches(facts.switches.tenancy)}. OUTSIDE_ID_SWITCHES: ${switches(facts.switches.outsideIds ?? {})}. SCHOOL_SWITCHES: ${switches(facts.switches.schools ?? {})}. This is the code in this checkout, NOT what is deployed.`));
  const expect = facts.expect ?? {};
  const onOff = (value) => (value === true ? 'on' : value === false ? 'off' : JSON.stringify(value ?? null));
  for (const [name, expected] of Object.entries(expect).filter(([name]) => name !== 'enforced')) {
    const actual = [facts.switches.tenancy, facts.switches.outsideIds ?? {}, facts.switches.schools ?? {}].find((group) => name in group)?.[name];
    lines.push(line(5, `switch ${name} (this checkout)`, actual === expected ? READINESS.READY : READINESS.NOT_READY,
      `${onOff(actual)} in this checkout's code, expected ${onOff(expected)}. This is the code in this checkout, NOT what is deployed.`));
  }

  // 6. Accounts: counts only. An account with neither the label nor a record to read is given no label by anything, so
  // the rules refuse it everything once their switch is on: NOT READY, as one that lacks the label. One that is
  // disabled is said, and not judged: nobody can sign in with it.
  for (const [kind, counts] of Object.entries({ staff: facts.accounts.staff, students: facts.accounts.students })) {
    const missing = counts.wouldClaim + counts.couldNotBeClaimed;
    const disabled = counts.noRecordDisabled ?? 0;
    const noRecord = counts.noRecord - disabled;
    const namesNone = counts.recordNamesNone ? ` (${counts.recordNamesNone} by a record naming no district)` : '';
    const why = `${counts.alreadyThisDistrict} carry the district's label; ${counts.wouldClaim} belong to it by their record and do not${namesNone}; `
      + `${counts.couldNotBeClaimed} could not be told; ${counts.anotherDistrict} carry another district's; ${counts.noRecord} have no record to read${disabled ? ` (${disabled} of them disabled, not judged)` : ''}`
      + (noRecord ? '. Nothing can label an account with no record: put its record back, or disable or delete the account' : '');
    let status = READINESS.READY;
    let note = '';
    let code = ACCOUNTS_CODES.ALL_LABELLED;
    if (counts.alreadyThisDistrict + missing + noRecord === 0) {
      status = READINESS.NOTED;
      note = 'no accounts yet: ';
      code = ACCOUNTS_CODES.NO_ACCOUNTS;
    } else if ((missing || noRecord) && expect.issueDistrictClaim !== true) {
      status = READINESS.NOTED;
      note = 'some lack the label, not judged without --expect issueDistrictClaim=true: ';
      code = ACCOUNTS_CODES.NOT_JUDGED;
    } else if (missing) {
      status = READINESS.NOT_READY;
      code = ACCOUNTS_CODES.LACK_LABEL;
    } else if (noRecord) {
      status = READINESS.NOT_READY;
      code = ACCOUNTS_CODES.NO_RECORD;
    }
    lines.push(line(6, accountsTopic(kind), status, `${note}${why}`, code));
  }

  // 7. The rules' district flag, read.
  const flagSays = facts.rulesFlag.exists
    ? `${RULES_FLAG_PATH}.enforced is ${JSON.stringify(facts.rulesFlag.enforced ?? null)}`
    : `${RULES_FLAG_PATH} does not exist (the rules do not enforce districts)`;
  if (typeof expect.enforced === 'boolean') {
    const enforced = facts.rulesFlag.exists && facts.rulesFlag.enforced === true;
    lines.push(line(7, 'rules flag', enforced === expect.enforced ? READINESS.READY : READINESS.NOT_READY, `${flagSays}, expected ${expect.enforced}`));
  } else {
    lines.push(line(7, 'rules flag', READINESS.NOTED, flagSays));
  }

  // 8. Known to the server (this checkout's code).
  lines.push(facts.known?.known
    ? line(8, 'known to the server', READINESS.READY, 'a sign-in labelled with this district is accepted by the server (this checkout\'s code)')
    : line(8, 'known to the server', READINESS.NOT_READY, `a sign-in labelled with this district is refused by the server (this checkout's code: ${facts.known?.reason ?? 'not known'}); `
      + 'the server knows a district only from the program\'s own list until it learns districts from records (knownDistrictsFromRecords)'));

  // 9. The scheduled jobs: the switches' own rule, on the active districts and the walked collections' counts.
  const activeDistricts = [facts.record, ...facts.others].filter((entry) => entry?.found && entry.status === 'active').length;
  const countedNone = new Map((completeness.report.collections ?? []).map((entry) => [entry.collection, entry.none]));
  const unstamped = Object.fromEntries(JOB_WALKED_COLLECTIONS.filter((name) => countedNone.has(name)).map((name) => [name, countedNone.get(name)]));
  // The program's own districts whose record is not active and valid: with the records' list on, each fails every job's run.
  const recordById = new Map([facts.record, ...facts.others].filter(Boolean).map((entry) => [entry.id, entry]));
  const withoutActiveRecord = programDistrictIds().filter((id) => {
    const entry = recordById.get(id);
    return !(entry?.found && entry.status === 'active' && !(entry.problems ?? []).length);
  });
  // The browser's switch is judged with the tenancy's: the jobs need it once their walks are scoped.
  const jobs = jobWalksReadiness({ switches: { ...facts.switches.tenancy, BROWSER_CARRIES_DISTRICT: facts.switches.browser?.BROWSER_CARRIES_DISTRICT === true }, activeDistricts, unstamped, withoutActiveRecord });
  lines.push(jobs.ready
    ? line(9, 'scheduled jobs', READINESS.READY, `the switches' rule for the scheduled jobs holds (${plural(activeDistricts, 'active district')})`)
    : line(9, 'scheduled jobs', READINESS.NOT_READY, jobs.problems.join(' ')));

  // 10. Records no pass walks. Those of no known active district (unknown, or an id in other letters) are
  // judged once stamping, scoped walks or the rules' flag is to go on (expected, or on in this checkout): no
  // trigger or pass may act on them as a district. Ended and suspended districts' records are reported only.
  const unwalked = unwalkedSummary(facts.unwalked);
  const notKnown = (facts.unwalked.collections ?? []).flatMap((entry) => Object.values(entry.unwalked))
    .filter(({ why }) => why === 'unknown' || why === 'letter case').reduce((sum, { records }) => sum + records, 0);
  const goingOn = expect.stampNewWrites === true || expect.scopeJobWalks === true || expect.enforced === true
    || facts.switches.tenancy?.stampNewWrites === true || facts.switches.tenancy?.scopeJobWalks === true;
  if (notKnown && goingOn) {
    lines.push(line(10, 'records no pass walks', READINESS.NOT_READY,
      `${plural(notKnown, 'record')} carry a district that is no known active district (unknown or in other letters), which no trigger or pass may act on: ${unwalked.join('; ')}`));
  } else {
    lines.push(line(10, 'records no pass walks', READINESS.NOTED, unwalked.length
      ? `${plural(facts.unwalked.unwalked, 'record')} carry a district no scheduled job's pass runs for (report only; nothing is changed): ${unwalked.join('; ')}`
      : 'every record in the collections the scheduled jobs walk carries an active district, exactly, or none'));
  }

  // 11. The standing count: a record with no district, or an unknown one, older than its job's period was
  // missed by its scoped pass. Judged once scoped walks are to go on (expected, or on in this checkout).
  const overdue = (facts.unwalked.collections ?? []).filter((entry) => entry.overdue);
  const overdueTotal = overdue.reduce((sum, entry) => sum + entry.overdue, 0);
  if (!overdueTotal) {
    lines.push(line(11, 'records stamped in time', READINESS.READY, 'no record in a walked collection has gone without a known district past its job\'s period'));
  } else {
    const scoping = expect.scopeJobWalks === true || facts.switches.tenancy?.scopeJobWalks === true;
    lines.push(line(11, 'records stamped in time', scoping ? READINESS.NOT_READY : READINESS.NOTED,
      `${plural(overdueTotal, 'record')} in walked collections ${overdueTotal === 1 ? 'has' : 'have'} no known district past ${overdueTotal === 1 ? 'its' : 'their'} job's period, so a scoped pass has missed them: ${overdue.map((entry) => `${entry.collection} (${entry.overdue})`).join(', ')}`));
  }

  // A SECOND DISTRICT, FOR LINES 12 AND 19 (the integrator's ruling of 2026-12-27; functions/lib/districtRequest.js
  // rowTeacherRefusal): a student in no class, or whose class and row do not name the same teacher, is in the one known
  // district until a second is known (unless something names another), and is refused from then on. So these are judged while the second is being
  // made: another district's record that is active or being set up (or in no state the server knows), a second
  // district in the program's list. knownDistrictsFromRecords on does not make a second: since release R7 one known
  // district holds with it on (functions/lib/oneKnownDistrict.js).
  const secondDistrict = programDistrictIds().length > 1
    || facts.others.some((entry) => entry?.found && !['suspended', 'ended'].includes(entry.status));
  const UNTIL_SECOND = 'Only one district is known, so they are taken as in it; as soon as a second is known they are refused, so none may be left before it is made';

  // 12. Students in no class. With an R2 switch on, a student's district is their class's
  // (functions/lib/districtRequest.js); one in none is refused, unless in the one known district (above).
  const inNoClass = facts.gradesInNoClass?.inNoClass;
  if (inNoClass === 0) {
    lines.push(line(12, 'grades in no class', READINESS.READY, 'every student record is in a class, so the grade triggers can decide its district'));
  } else {
    const deciding = ['requestDistrictFromAccount', 'issueDistrictClaim'].some((name) => expect[name] === true || facts.switches.tenancy?.[name] === true);
    const another = facts.gradesInNoClass?.namesAnother ?? 0;
    const gone = facts.gradesInNoClass?.inDeletedClass ?? 0;
    const counted = `${plural(inNoClass, 'student record')} ${inNoClass === 1 ? 'is' : 'are'} in no class${gone ? `, counting ${gone} whose class no longer exists` : ''}`;
    const refused = 'while issueDistrictClaim or requestDistrictFromAccount is on, such a student cannot sign in and the grade triggers (syncGradeToClassroom, syncSectionGradeToClassroom) do not run for them. Put each in a class';
    let why = `${counted}. ${UNTIL_SECOND}`;
    if (inNoClass === undefined) why = 'not counted';
    else if (secondDistrict) why = `${counted}, and a second district is known or being made: ${refused}`;
    else if (another) why = `${counted}, ${another} of them naming another district: ${refused}, or correct the district`;
    lines.push(line(12, 'grades in no class', deciding && (inNoClass === undefined || secondDistrict || another) ? READINESS.NOT_READY : READINESS.NOTED, why));
  }

  // 13. First links: classes and class codes. Under claimRequired a new account linking Google is judged by the
  // class of the code it typed (a period-only code: the code itself; functions/classroomFunctions.js
  // linkGoogleAccount), so a class or class code without a district refuses every first link through it.
  const firstLinkCollections = ['classes', 'classJoinCodes'];
  const noneIn = new Map((facts.completeness?.report?.collections ?? []).map((entry) => [entry.collection, entry.none]));
  const uncounted = firstLinkCollections.filter((name) => !noneIn.has(name));
  const without = firstLinkCollections.filter((name) => noneIn.get(name) > 0);
  if (!uncounted.length && !without.length) {
    lines.push(line(13, 'first links: classes and class codes', READINESS.READY, 'every class and class code (classes, classJoinCodes) carries a district, so a student\'s first Google link under claimRequired is judged by its class'));
  } else {
    const requiring = expect.claimRequired === true || facts.switches.tenancy?.claimRequired === true;
    const parts = [
      ...without.map((name) => `${name}: ${plural(noneIn.get(name), 'record')} without a district`),
      ...uncounted.map((name) => `${name}: not counted`),
    ];
    lines.push(line(13, 'first links: classes and class codes', requiring ? READINESS.NOT_READY : READINESS.NOTED,
      `${parts.join('; ')}. Under claimRequired a student's first Google link with a class code whose class (or, for a period-only code, the code itself) carries no district is refused`));
  }

  // 14. Typed goal words: deletion. A student's own words on a goal are deleted when the goal ends by a
  // time-to-live policy even if nobody reads the goal again; with the words on, nothing else covers that.
  const goalWords = facts.goalWords ?? { ownWords: false, ttl: { state: null, reason: 'not read' } };
  const ttlSays = goalWords.ttl?.state
    ? `the time-to-live policy on ${GOAL_WORDS_TTL.collection}.${GOAL_WORDS_TTL.field} is ${goalWords.ttl.state}`
    : `the time-to-live policy on ${GOAL_WORDS_TTL.collection}.${GOAL_WORDS_TTL.field} is not known (${goalWords.ttl?.reason || 'not read'})`;
  if (!goalWords.ownWords) {
    lines.push(line(14, 'typed goal words: deletion', READINESS.NOTED, `a student's own words on a goal are off for this district; ${ttlSays}. They may be turned on only once it is ACTIVE`));
  } else if (goalWords.ttl?.state === 'ACTIVE') {
    lines.push(line(14, 'typed goal words: deletion', READINESS.READY, `a student's own words on a goal are on, and ${ttlSays}: they are deleted when the goal ends even if it is never read again`));
  } else {
    lines.push(line(14, 'typed goal words: deletion', READINESS.NOT_READY, `a student's own words on a goal are on, but ${ttlSays}: words on a goal nobody reads again would never be deleted. Turn the words off, or deploy the indexes (firestore.indexes.json) and wait for ACTIVE`));
  }

  // 15. Student goals only once stamping is on: a goal must carry its district from its first write, so while stamping
  // is off its functions refuse to write anything, and the district would have the switch on and nothing working.
  const stamping = expect.stampNewWrites ?? facts.switches?.tenancy?.stampNewWrites === true;
  if (!facts.goalsOn) {
    lines.push(line(15, 'student goals: stamping', READINESS.NOTED, 'student goals are off for this district'));
  } else if (stamping === true) {
    lines.push(line(15, 'student goals: stamping', READINESS.READY, 'student goals are on and stamping is on: each goal carries its district from its first write'));
  } else {
    lines.push(line(15, 'student goals: stamping', READINESS.NOT_READY, 'student goals are on for this district but stamping is off: a goal must carry its district from its first write, so the goal functions refuse to write until stampNewWrites is on. Turn goals off, or turn stamping on first'));
  }

  // 19. Roster rows not naming their class's teacher. With issueDistrictClaim or requestDistrictFromAccount on, a
  // student's district is their class's only when the class's teacher of record is the teacher their row names
  // (functions/lib/districtRequest.js studentRecordFromClass); otherwise the sign-in is refused "unavailable".
  // Rows in no class are line 12's (or the owner's), not this line's. Counts only: no person.
  const taught = facts.rowsNotNamingClassTeacher;
  if (taught?.rows === 0) {
    lines.push(line(19, 'roster rows not naming their class\'s teacher', READINESS.READY, 'every student record in a class of this district names its class\'s teacher of record, so a student\'s district can be taken from their class'));
  } else {
    const fromClass = expect.issueDistrictClaim === true || expect.requestDistrictFromAccount === true
      || facts.switches.tenancy?.issueDistrictClaim === true || facts.switches.tenancy?.requestDistrictFromAccount === true;
    const reasons = taught === undefined ? [] : [
      [taught.namesNoTeacher, 'names no teacher', 'name no teacher'],
      [taught.classHasNoTeacher, 'is in a class with no teacher of record', 'are in a class with no teacher of record'],
      [taught.teachersDiffer, 'names a teacher other than its class\'s', 'name a teacher other than their class\'s'],
    ].filter(([count]) => count > 0).map(([count, one, many]) => `${count} ${count === 1 ? one : many}`);
    const ofAnother = taught?.namesAnotherDistrictsTeacher ?? 'not counted how many';
    const served = !secondDistrict && taught !== undefined && ofAnother === 0;
    lines.push(line(19, 'roster rows not naming their class\'s teacher', fromClass && !served ? READINESS.NOT_READY : READINESS.NOTED, taught === undefined
      ? 'not counted'
      : served ? `${plural(taught.rows, 'student record')} in a class of this district ${taught.rows === 1 ? 'does' : 'do'} not name ${taught.rows === 1 ? 'its' : 'their'} class's teacher of record (${reasons.join('; ')}). ${UNTIL_SECOND}. Correct each record, or explain it. Student records in no class are line 12's`
      : `${plural(taught.rows, 'student record')} in a class of this district ${taught.rows === 1 ? 'does' : 'do'} not name ${taught.rows === 1 ? 'its' : 'their'} class's teacher of record (${reasons.join('; ')}): `
        + (secondDistrict ? `while issueDistrictClaim or requestDistrictFromAccount is on, ${taught.rows === 1 ? 'that student\'s' : 'each such student\'s'} sign-in is refused "unavailable". `
          : `${ofAnother} of them ${ofAnother === 1 ? 'names, or its class names,' : 'name, or their classes name,'} a teacher whose staff record is another district's: while issueDistrictClaim or requestDistrictFromAccount is on, ${ofAnother === 1 ? 'that student\'s' : 'each such student\'s'} sign-in is refused "unavailable". The others are not refused until a second district is known. `)
        + 'Correct each record, or explain it, before either switch goes on. '
        + 'Student records in no class are line 12\'s'));
  }

  // 20. One active district until the rules enforce (audit four's F1). With the flag off, a teacher's browser can
  // name another district's class and its teacher on a roster row, and with issueDistrictClaim or
  // requestDistrictFromAccount on, the student is then in that district. Counts only: no person.
  const activeRecords = [facts.record, ...facts.others].filter((entry) => entry?.found && entry.status === ACTIVE).length;
  const rulesEnforced = facts.rulesFlag?.exists === true && facts.rulesFlag.enforced === true;
  if (rulesEnforced) {
    lines.push(line(20, 'one active district until the rules enforce', READINESS.READY, `the rules' flag reads enforced, so the rules keep the ${plural(activeRecords, 'active district')} apart`));
  } else if (activeRecords <= 1) {
    lines.push(line(20, 'one active district until the rules enforce', READINESS.READY, `${plural(activeRecords, 'district record')} ${activeRecords === 1 ? 'says' : 'say'} active, and the rules' flag does not read enforced: no second district exists to be reached`));
  } else {
    const claimSide = expect.issueDistrictClaim === true || expect.requestDistrictFromAccount === true
      || facts.switches.tenancy?.issueDistrictClaim === true || facts.switches.tenancy?.requestDistrictFromAccount === true;
    lines.push(line(20, 'one active district until the rules enforce', claimSide ? READINESS.NOT_READY : READINESS.NOTED,
      `${activeRecords} district records say active, and the rules' flag does not read enforced (${facts.rulesFlag?.exists ? `enforced is ${JSON.stringify(facts.rulesFlag.enforced ?? null)}` : 'it does not exist'}): `
      + 'a teacher\'s browser can create a roster row naming another district\'s class and its teacher, and while issueDistrictClaim or requestDistrictFromAccount is on, '
      + 'that student signs in in the other district. Only one district\'s record is active until the flag reads enforced: turn the flag on (scripts/set-district-rules-flag.mjs) before either switch goes on'));
  }

  // 21. claimRequired only with requestDistrictFromAccount (the lead's ruling, 2026-12-21, from the last-three-switches
  // lane's R5-PRE): with claimRequired on and requestDistrictFromAccount off, a sign-in with no district is refused
  // and nothing reads one from the account, so every PIN sign-in is refused, as on main. That pair must never be
  // released. Each switch is judged as it will be: its --expect value when one is given, else this checkout's.
  const willBe = (name) => (typeof expect[name] === 'boolean' ? expect[name] : facts.switches.tenancy?.[name] === true);
  const pairTopic = 'claimRequired only with requestDistrictFromAccount';
  const pairWhere = (name) => `${willBe(name) ? 'on' : 'off'} (${typeof expect[name] === 'boolean' ? 'expected' : 'this checkout'})`;
  if (willBe('claimRequired') && !willBe('requestDistrictFromAccount')) {
    lines.push(line(21, pairTopic, READINESS.NOT_READY, `claimRequired is ${pairWhere('claimRequired')} and requestDistrictFromAccount ${pairWhere('requestDistrictFromAccount')}: `
      + 'a sign-in with no district is refused and nothing reads one from the account, so every PIN sign-in is refused. Never release this pair: requestDistrictFromAccount goes on first (R2), claimRequired after it'));
  } else {
    lines.push(line(21, pairTopic, READINESS.READY, `claimRequired is ${pairWhere('claimRequired')} and requestDistrictFromAccount ${pairWhere('requestDistrictFromAccount')}: not the pair that refuses every PIN sign-in`));
  }

  // 22. Assignments in no class, before R7 (the lead's ruling of 2026-12-21; the owner's choice (C), Q93). With
  // knownDistrictsFromRecords on, an assignment in no class runs as its own district only while the rules' flag
  // reads enforced (functions/lib/districtRequest.js assignmentAnchorsDistrict); one carrying no district, or any
  // while the flag does not read enforced, is refused by every trigger on it: a library item's stale per-student
  // fields are no longer absorbed into private storage, it is never stamped, its answer-key shadow is not written,
  // a release of one whose classes were all removed queues no Classroom passback. Off, it is the one known
  // district, and they run. Judged once knownDistrictsFromRecords will be on (expected, else this checkout's);
  // otherwise noted with its count. The flag as read (line 7), since that is what the server reads.
  const inNoClassFacts = facts.assignmentsInNoClass;
  const recordsKnown = typeof expect.knownDistrictsFromRecords === 'boolean' ? expect.knownDistrictsFromRecords : facts.switches.tenancy?.knownDistrictsFromRecords === true;
  const flagEnforced = facts.rulesFlag?.exists === true && facts.rulesFlag.enforced === true;
  const noClassTopic = 'assignments in no class (before knownDistrictsFromRecords)';
  if (!inNoClassFacts) {
    lines.push(line(22, noClassTopic, recordsKnown && secondDistrict ? READINESS.NOT_READY : READINESS.NOTED, 'not counted'));
  } else if (!inNoClassFacts.inNoClass) {
    lines.push(line(22, noClassTopic, READINESS.READY, `none of ${plural(inNoClassFacts.assignments, 'assignment')} is in no class`));
  } else {
    const counted = `${plural(inNoClassFacts.inNoClass, 'assignment')} ${inNoClassFacts.inNoClass === 1 ? 'is' : 'are'} in no class (${inNoClassFacts.noDistrict} of them with no district)`;
    if (!inNoClassFacts.noDistrict && flagEnforced) {
      lines.push(line(22, noClassTopic, READINESS.READY, `${counted}, and the rules' flag reads enforced: with knownDistrictsFromRecords on, each runs as its own district`));
    } else {
      const missing = [
        inNoClassFacts.noDistrict ? `${inNoClassFacts.noDistrict === 1 ? 'one carries' : `${inNoClassFacts.noDistrict} carry`} no district (stamp them: scripts/backfill-district.mjs with --district, then count again)` : null,
        flagEnforced ? null : "the rules' flag does not read enforced (line 7)",
      ].filter(Boolean).join('; and ');
      // One district known: each is taken as that district's, with the switch on or off (release R7), so it is
      // noted; it decides once a second district is known or being made.
      lines.push(line(22, noClassTopic, recordsKnown && secondDistrict ? READINESS.NOT_READY : READINESS.NOTED,
        `${counted}: ${secondDistrict ? '' : 'only one district is known, so each is taken as in it; once a second is known, '}with knownDistrictsFromRecords on, such an assignment runs as its own district only while the rules are enforced, and every trigger on one is refused otherwise `
        + '(its stale per-student fields are not absorbed into private storage, it is never stamped, its answer-key shadow is not written, and a release of one whose classes were all removed queues no Classroom passback). '
        + `Before a second district is made active: ${missing} (docs/plans/2026-12-21-assignment-district-without-a-class.md)`));
    }
  }

  // 23. The root administrator's staff record, before claimRequired (the lead's order of 2026-12-21, from the
  // last-three-switches lane's emulator finding). With claimRequired on, resolveSignedInRole takes the
  // administrator's district from that record only (functions/accountsFunctions.js, KG13; the district on their
  // token is not consulted), so with no record, or a record with no district, their sign-in is refused. Their
  // sign-in writes the record when there is none, with no district; the backfill stamps it. Judged once
  // claimRequired will be on (expected, else this checkout's); otherwise noted.
  // Only the district the record names is judged (LINE23B, the lead's acceptance of 2026-12-21). Run for another
  // district, a record naming a sound, active district is NOTED: the administrator's sign-in is in that district
  // and does not depend on this one, and here they have no standing access (decision Q4: a logged, time-limited
  // staff entry, enterDistrict, not built). A record naming a district with no record, an unsound one or one not
  // active is NOT READY once claimRequired will be on: the server refuses that sign-in everywhere. The other
  // district's record is the one line 2 read; nothing more is read.
  const admin = facts.rootAdministratorRecord;
  const adminTopic = 'the root administrator\'s staff record exists and carries this district';
  const refused = (state) => line(23, adminTopic, willBe('claimRequired') ? READINESS.NOT_READY : READINESS.NOTED,
    `${state}: with claimRequired on, the root administrator's sign-in is refused. Before claimRequired goes on, that record must exist `
    + '(their own sign-in writes it, with no district) and carry their own district (the backfill stamps it: scripts/backfill-district.mjs)');
  if (admin?.found && admin.district === facts.district) {
    lines.push(line(23, adminTopic, READINESS.READY, `the root administrator's staff record carries "${facts.district}"`));
  } else if (!admin) {
    lines.push(refused('not read'));
  } else if (!admin.found) {
    lines.push(refused('the root administrator has no staff record'));
  } else if (admin.district === null) {
    lines.push(refused('the root administrator\'s staff record carries no district'));
  } else {
    const theirs = (facts.others ?? []).find((other) => other?.id === admin.district);
    const sound = theirs?.found === true && !(theirs.problems?.length) && theirs.status === 'active';
    if (sound) {
      lines.push(line(23, adminTopic, READINESS.NOTED,
        `not judged here: the root administrator's staff record carries the district "${admin.district}", their own, and their sign-in is judged by readiness for that district. `
        + 'It does not depend on this one. In this district they have no standing access (decision Q4): they come in only through a staff entry, which is not built'));
    } else {
      const why = !theirs ? 'which has no record' : !theirs.found ? 'whose record cannot be read' : theirs.problems?.length ? 'whose record is not valid' : `whose record says "${theirs.status}", not active`;
      lines.push(refused(`the root administrator's staff record carries the district "${admin.district}", ${why}`));
    }
  }

  // 24. Every staff account's own staff record (audit four's R5 verdict, the lead's order of 2026-12-21). With
  // claimRequired on, a teacher's sign-in takes its district from the staff record the server finds by the
  // verified email, never from the label on the account (resolveSignedInRole, KG13). Line 6 counts the label, and
  // reads the record only for an account that has none. What this tool cannot see is said on the line.
  const staff = facts.staffRecords;
  const staffTopic = 'every staff account\'s own staff record carries this district';
  const UNSEEN = 'This reads only accounts labelled a teacher. It cannot see an address the functions let in with no staff record and no label: '
    + 'INITIAL_TEACHER_EMAILS on the deployed functions, and the root administrator before a first sign-in (line 23). Check those by hand at the claimRequired step';
  if (!staff) {
    lines.push(line(24, staffTopic, willBe('claimRequired') ? READINESS.NOT_READY : READINESS.NOTED, `not counted. ${UNSEEN}`));
  } else {
    const failing = staff.noVerifiedEmail + staff.noRecord + staff.recordNoDistrict + staff.recordDisagrees;
    const counted = `of ${plural(staff.accounts, 'account')} labelled a teacher, ${staff.thisDistrict} have a staff record carrying "${facts.district}"; `
      + `${staff.anotherDistrict} are another district's (not judged here); ${staff.noVerifiedEmail} have no verified email, so the server finds no staff record; `
      + `${staff.noRecord} have no staff record; ${staff.recordNoDistrict} have one with no district; ${staff.recordDisagrees} are labelled "${facts.district}" with a record naming another district`;
    if (!failing) {
      lines.push(line(24, staffTopic, READINESS.READY, `${counted}. ${UNSEEN}`));
    } else {
      lines.push(line(24, staffTopic, willBe('claimRequired') ? READINESS.NOT_READY : READINESS.NOTED,
        `${counted}: with claimRequired on, each of those ${failing} is refused at sign-in (or, with no verified email, is not a teacher). `
        + `Before claimRequired goes on, each must have a staff record carrying this district (the backfill stamps a record: scripts/backfill-district.mjs). ${UNSEEN}`));
    }
  }

  // 25. The seven indexes the scoped walks ask by (audit four's finding on R6, the lead's ruling of 2026-12-22).
  // A scoped walk whose index is missing or still building fails, and only the function's log says so. The tool
  // reads no index; it judges the project's own list when the operator hands it in.
  const indexTopic = 'the scoped walks\' indexes are built';
  const walkIndexes = facts.walkIndexes ?? null;
  const once = willBe('scopeJobWalks') ? READINESS.NOT_READY : READINESS.NOTED;
  if (!walkIndexes) {
    lines.push(line(25, indexTopic, READINESS.NOTED, `not read: the tool reads no index. Hand in the project's own list (--indexes <file>) to have the ${SCOPED_WALK_INDEXES.length} judged`));
  } else if (!walkIndexes.readable) {
    lines.push(line(25, indexTopic, READINESS.NOT_READY, 'the file handed in (--indexes) is not the project\'s index list'));
  } else if (!walkIndexes.missing.length && !walkIndexes.building.length) {
    lines.push(line(25, indexTopic, READINESS.READY, `all ${SCOPED_WALK_INDEXES.length} are in the project's list and built`));
  } else {
    const said = [
      walkIndexes.missing.length ? `missing: ${walkIndexes.missing.join(', ')}` : null,
      walkIndexes.building.length ? `not built yet: ${walkIndexes.building.map(({ collectionGroup, state }) => `${collectionGroup} (${state})`).join(', ')}` : null,
    ].filter(Boolean).join('; ');
    lines.push(line(25, indexTopic, once, `${said}. With scopeJobWalks on, each of those collections' scheduled job fails at its first run until its index is built (firestore.indexes.json)`));
  }
  return lines;
};

/**
 * The whole report: ready only when no line is NOT READY. Beside the lines,
 * two facts a tool reads without reading the lines' words
 * (scripts/lib/districtRulesFlag.mjs): the record (whether there is one,
 * whether it is valid, its status, whether it allows sign-in), and line 6's
 * counts for each kind of account.
 */
export const readinessReport = (facts) => {
  const lines = readinessLines(facts);
  const { record } = facts;
  const counted = (counts) => ({
    carryLabel: counts.alreadyThisDistrict,
    lackLabel: counts.wouldClaim + counts.couldNotBeClaimed,
    anotherDistrict: counts.anotherDistrict,
    noRecord: counts.noRecord,
    noRecordDisabled: counts.noRecordDisabled ?? 0,
  });
  return {
    kind: READINESS_REPORT_KIND,
    district: facts.district,
    project: facts.project,
    checkedAt: facts.checkedAt,
    ready: !lines.some((entry) => entry.status === READINESS.NOT_READY),
    // What claimRequired was judged as (lines 21, 23 and 24): its --expect value when one was given, else this
    // checkout's. The release that turns it on reads this (scripts/lib/releaseReadinessGate.mjs), so a report
    // whose lines only noted what they found cannot pass for one that judged it.
    judgedWith: { claimRequired: typeof facts.expect?.claimRequired === 'boolean' ? facts.expect.claimRequired : facts.switches?.tenancy?.claimRequired === true },
    record: {
      found: record.found === true,
      valid: record.found === true && !(record.problems?.length),
      status: record.found ? record.status ?? null : null,
      active: record.found === true && !(record.problems?.length) && record.signIn?.allowed === true,
    },
    accounts: { staff: counted(facts.accounts.staff), students: counted(facts.accounts.students) },
    lines,
  };
};

/** The report as an operator reads it, one line each. */
export const readinessText = (report) => [
  `Readiness of district "${report.district}" in project "${report.project}", ${report.checkedAt}. READS ONLY: nothing was written.`,
  ...report.lines.map((entry) => `${entry.status.toUpperCase().padEnd(9)} ${entry.number}. ${entry.topic}: ${entry.why}${entry.info ? ` (note: ${entry.info})` : ''}`),
  report.ready ? 'READY: no line is not ready.' : `NOT READY: ${plural(report.lines.filter((entry) => entry.status === READINESS.NOT_READY).length, 'line')} not ready.`,
  '',
].join('\n');

export { COMPLETENESS_MAX_AGE_MS };
