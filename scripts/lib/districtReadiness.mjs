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
 *                                  staff and students apart; COUNTS ONLY. An account without the label is NOT READY
 *                                  when the claim is expected, or the jobs' walks are scoped (on, or expected)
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
 *  12. grades in no class          the student records (grades) in no class, asked of
 *                                  functions/shared/rosterMembership.mjs: with requestDistrictFromAccount on, a
 *                                  grade's district is decided by its class, so these will be refused by the
 *                                  grade triggers (functions/lib/districtRequest.js). READY at none; otherwise
 *                                  NOT READY once requestDistrictFromAccount is to go on or is on, else NOTED
 *  13. first links: classes and    from line 3's count: the classes and the class codes (classJoinCodes) without
 *      class codes                 a district. Under claimRequired a student's first Google link is judged by
 *                                  its class code's class (a period-only code: by the code itself), so one with
 *                                  no district is refused. READY at none in either; otherwise NOT READY once
 *                                  claimRequired is to go on or is on, else NOTED
 *  15. the restroom pass           (docs/plans/2026-12-16-restroom-pass-district-design.md, 4.1, 8.2 and 9): NOTED
 *                                  while the district's switch is off. On: NOT READY with what is missing while the
 *                                  pass cannot start anything (restroomPassAvailable: stamping and the claim check,
 *                                  as the CODE IN THIS CHECKOUT has them), or no browser can read it (issueDistrictClaim:
 *                                  the rules read the district on the sign-in), or while classes or roster rows carry no
 *                                  district (from line 3's count: the pass refuses those, and their students read
 *                                  "not working right now"); else READY. Either way it says how many pass records
 *                                  are past the district's retention date: what the next nightly run deletes
 *  14. anchors: classes, class     from line 3's count: classes, classJoinCodes and teacherDirectory without a
 *      codes and staff records     district (A1). With requestDistrictFromAccount on, these decide the district of
 *                                  what points at them, and nothing stamps them but the typed backfill. READY at
 *                                  none in all three; otherwise NOT READY once requestDistrictFromAccount is to go
 *                                  on or is on, else NOTED
 *
 * Lines 5 and 7 are NOTED, not judged, unless the runbook says what to expect:
 * what a switch should be at a given step is the runbook's to say, and the tool
 * holds no targets. `--expect name=value` (a switch's name, or `enforced` for
 * the rules' flag; true or false) adds a judged line for that switch, or judges
 * line 7. Line 6 says NOTED for a district with no accounts yet (a new district
 * has none before rostering), and judges accounts lacking the label NOT READY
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
import { PLATFORM_DEFAULT_PROFILE, programDistrictIds } from '../../functions/shared/districtProfile.mjs';
import { restroomPassAvailable, restroomPassSettings, retentionCutoffMs } from '../../functions/shared/restroomPass.mjs';
import { classIdsOfStudent } from '../../functions/shared/rosterMembership.mjs';
import { isConnectionProbe } from '../../functions/shared/connectionProbe.js';
import { countClaims } from './districtClaimsBackfill.mjs';
import { BROWSER_CARRIES_DISTRICT } from '../../src/platform/district/browserCarriesDistrict.js';
import { COMPLETENESS_MAX_AGE_MS, completenessProblems, countAllCollections } from './districtCompleteness.mjs';
import { COPY_STATUS, readSettingsCopyPlan } from './districtSettingsCopy.mjs';
import { countUnwalkedRecords, unwalkedSummary } from './districtUnwalkedRecords.mjs';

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
export const RULES_FLAG_PATH = 'platformFlags/districtTenancy';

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
export const gatherReadiness = async ({ db, auth, district, project, completeness = null, profileProblems = null, expect = {}, now = () => new Date() }) => {
  const reader = districtRecords.districtRecordsFor(db, { ttlMs: 0 });
  const recordFacts = async (id) => {
    const found = await reader.readDistrictRecord(id);
    if (!found) return { id, found: false };
    return {
      id, found: true, status: found.record?.status ?? null,
      problems: districtRecordProblems({ record: found.record, settings: found.settings }),
      unstoredFeatures: unstoredDistrictFeatures(found.record),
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
  const statusById = Object.fromEntries([record, ...others].filter((entry) => entry.found).map((entry) => [entry.id, entry.status]));
  const unwalked = await countUnwalkedRecords({ db, statusById, now: () => at });
  const gradeClasses = await db.collection('grades').select('classId').get();
  // The connection check's own document is no student (functions/shared/connectionProbe.js): left out, and counted apart (KG20).
  const studentRows = gradeClasses.docs.filter((doc) => !isConnectionProbe('grades', doc.id));
  const gradesInNoClass = { grades: studentRows.length, inNoClass: studentRows.filter((doc) => classIdsOfStudent(doc.data()).length === 0).length, connectionProbe: gradeClasses.size - studentRows.length };
  const flag = await db.doc(RULES_FLAG_PATH).get();
  const restroomPass = await restroomPassFacts({ db, reader, district, at });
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
    switches: { tenancy: { ...DISTRICT_TENANCY }, outsideIds: { ...outsideIdStore.OUTSIDE_ID_SWITCHES }, schools: { ...schoolStore.SCHOOL_SWITCHES }, browser: { BROWSER_CARRIES_DISTRICT } },
    accounts,
    rulesFlag: flag.exists ? { exists: true, enforced: flag.data()?.enforced } : { exists: false },
    known,
    unwalked,
    gradesInNoClass,
    restroomPass,
  };
};

/**
 * Line 15's facts: whether the record has the restroom pass on, and how many of the district's pass records
 * started before its retention date (the district's own setting, in its own zone): the next nightly run of
 * tidyRestroomPasses deletes them. A count only. null when the record's settings cannot say the date.
 */
const restroomPassFacts = async ({ db, reader, district, at }) => {
  const found = await reader.readDistrictRecord(district);
  const on = found?.record?.features?.restroomPass === true;
  let pastRetention = null;
  try {
    const values = found?.settings?.values ?? {};
    const cutoff = retentionCutoffMs({
      keepRecords: restroomPassSettings(values.restroomPass ?? null).keepRecords,
      nowValue: at.getTime(),
      timeZone: values.timeZone ?? PLATFORM_DEFAULT_PROFILE.settings.timeZone,
    });
    const counted = await db.collection('restroomPassRequests').where(DISTRICT_FIELD, '==', district).where('requestedAt', '<', new Date(cutoff).toISOString()).count().get();
    pastRetention = counted.data().count;
  } catch {
    pastRetention = null;
  }
  return { on, pastRetention };
};

const line = (number, topic, status, why, code = null, info = null) => ({ number, topic, status, why, ...(code ? { code } : {}), ...(info ? { info } : {}) });

/**
 * The machine-readable reason of line 1 and of each line 6 (`code`), beside
 * the words: a tool reads these, never the words, and checks them against the
 * report's `record` and `accounts` facts (scripts/lib/districtRulesFlag.mjs).
 */
export const RECORD_CODES = Object.freeze({ NO_RECORD: 'no-record', NOT_VALID: 'not-valid', NOT_ACTIVE: 'not-active', ACTIVE: 'active' });
export const ACCOUNTS_CODES = Object.freeze({ NO_ACCOUNTS: 'no-accounts', NOT_JUDGED: 'not-judged', LACK_LABEL: 'lack-label', ALL_LABELLED: 'all-labelled' });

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
  // line with its code, as the rules-flag tool requires (scripts/lib/districtRulesFlag.mjs reportFactsReasons).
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
  for (const entry of completeness.report.collections ?? []) {
    lines.push(entry.none
      ? line(3, `backfill ${entry.collection}`, READINESS.NOT_READY, `${plural(entry.none, 'record')} without a district (${age})`)
      : line(3, `backfill ${entry.collection}`, READINESS.READY, `every record carries a district (${age})`));
  }

  // 4. The settings copy. Equal now stays equal only while the server writes both copies (KG16 of the break
  // rehearsal): dualWriteDistrictSettings on (expected, or on in this checkout), then the copy, then this line.
  // Equal with dual writes off is READY for nothing: NOTED, and NOT READY once the copies are to be read
  // (readDistrictSettings expected, or on in this checkout).
  const factsExpect = facts.expect ?? {};
  const dualWrites = factsExpect.dualWriteDistrictSettings === true || facts.switches.tenancy?.dualWriteDistrictSettings === true;
  const readingCopies = factsExpect.readDistrictSettings === true || facts.switches.tenancy?.readDistrictSettings === true;
  const waiting = facts.settings.filter((entry) => entry.status === COPY_STATUS.TO_COPY);
  const differs = facts.settings.filter((entry) => entry.status === COPY_STATUS.DIFFERS);
  if (!waiting.length && !differs.length && dualWrites) {
    lines.push(line(4, 'settings copy', READINESS.READY, 'every settings document the program copies is there and equal to its source'));
  } else if (!waiting.length && !differs.length) {
    lines.push(line(4, 'settings copy', readingCopies ? READINESS.NOT_READY : READINESS.NOTED, 'every settings document the program copies is there and equal to its source, '
      + 'but dualWriteDistrictSettings is off: the next change is written to the shared document only, and the district\'s copy then differs. '
      + 'Release dualWriteDistrictSettings on first, then copy, then check'));
  } else {
    const parts = [];
    if (waiting.length) parts.push(`not copied: ${waiting.map((entry) => entry.name).join(', ')}`);
    if (differs.length) parts.push(`differs from its source: ${differs.map((entry) => `${entry.name} (${entry.differingFields.join(', ') || 'its fields'})`).join(', ')}`);
    const why = parts.join('; ');
    lines.push(line(4, 'settings copy', READINESS.NOT_READY, dualWrites ? why : `${why}; and dualWriteDistrictSettings is off: copy only once the server writes both copies`));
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

  // 6. Accounts: counts only. An account without the label is judged when the claim is expected, and when the
  // jobs' walks are scoped (on in this checkout, or expected): a browser keeps the district on what it saves whole
  // only from a token that carries one.
  const labelsJudged = expect.issueDistrictClaim === true || expect.scopeJobWalks === true || facts.switches.tenancy?.scopeJobWalks === true;
  for (const [kind, counts] of Object.entries({ staff: facts.accounts.staff, students: facts.accounts.students })) {
    const missing = counts.wouldClaim + counts.couldNotBeClaimed;
    const why = `${counts.alreadyThisDistrict} carry the district's label; ${counts.wouldClaim} belong to it by their record and do not; `
      + `${counts.couldNotBeClaimed} could not be told; ${counts.anotherDistrict} carry another district's; ${counts.noRecord} have no record to read`;
    let status = READINESS.READY;
    let note = '';
    let code = ACCOUNTS_CODES.ALL_LABELLED;
    if (counts.alreadyThisDistrict + missing === 0) {
      status = READINESS.NOTED;
      note = 'no accounts yet: ';
      code = ACCOUNTS_CODES.NO_ACCOUNTS;
    } else if (missing && !labelsJudged) {
      status = READINESS.NOTED;
      note = 'some lack the label, not judged without --expect issueDistrictClaim=true: ';
      code = ACCOUNTS_CODES.NOT_JUDGED;
    } else if (missing) {
      status = READINESS.NOT_READY;
      code = ACCOUNTS_CODES.LACK_LABEL;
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

  // 12. Grades in no class. With requestDistrictFromAccount on, a grade's district is decided by its classes
  // (functions/lib/districtRequest.js); a grade in none has no anchor, and the grade triggers refuse it.
  const inNoClass = facts.gradesInNoClass?.inNoClass;
  if (inNoClass === 0) {
    const probe = facts.gradesInNoClass?.connectionProbe ? ' (the connection check\'s own document, grades/test_connection, is no student: left out)' : '';
    lines.push(line(12, 'grades in no class', READINESS.READY, `every student record is in a class, so the grade triggers can decide its district${probe}`));
  } else {
    const deciding = expect.requestDistrictFromAccount === true || facts.switches.tenancy?.requestDistrictFromAccount === true;
    lines.push(line(12, 'grades in no class', deciding ? READINESS.NOT_READY : READINESS.NOTED, inNoClass === undefined
      ? 'not counted'
      : `${plural(inNoClass, 'student record')} ${inNoClass === 1 ? 'is' : 'are'} in no class: ${inNoClass === 1 ? 'it' : 'they'} will be refused by the grade triggers (syncGradeToClassroom, syncSectionGradeToClassroom) while requestDistrictFromAccount is on, since a grade's district is decided by its class`));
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

  // 14. The anchors themselves: classes, class codes and staff records (A1 of the real-shape sweep; due before
  // break step G 26). With requestDistrictFromAccount on, a grade's and an assignment's district is read from
  // their classes and the teachers they name (functions/lib/districtRequest.js), and a request from the record its
  // caller owns: an unstamped class drops out of listClasses and refuses its grade triggers, an unstamped class
  // code refuses the join, an unstamped staff record refuses its teacher. These have no anchor of their own, so
  // the typed backfill stamps them, before the switch goes on.
  const anchorCollections = ['classes', 'classJoinCodes', 'teacherDirectory'];
  const anchorsUncounted = anchorCollections.filter((name) => !noneIn.has(name));
  const anchorsWithout = anchorCollections.filter((name) => noneIn.get(name) > 0);
  if (!anchorsUncounted.length && !anchorsWithout.length) {
    lines.push(line(14, 'anchors: classes, class codes and staff records', READINESS.READY, 'every class, class code and staff record (classes, classJoinCodes, teacherDirectory) carries a district, so requestDistrictFromAccount can read each record\'s district from them'));
  } else {
    const deciding = expect.requestDistrictFromAccount === true || facts.switches.tenancy?.requestDistrictFromAccount === true;
    const parts = [
      ...anchorsWithout.map((name) => `${name}: ${plural(noneIn.get(name), 'record')} without a district`),
      ...anchorsUncounted.map((name) => `${name}: not counted`),
    ];
    lines.push(line(14, 'anchors: classes, class codes and staff records', deciding ? READINESS.NOT_READY : READINESS.NOTED,
      `${parts.join('; ')}. With requestDistrictFromAccount on, a class without a district drops out of its teacher's list and refuses its grade triggers, a class code without one refuses the join, and a staff record without one refuses its teacher: backfill them (typed, one collection a run) before the switch goes on`));
  }

  // 15. The restroom pass: why it cannot start anything, the classes and roster rows it would refuse, and what the
  // next night deletes.
  const pass = facts.restroomPass ?? { on: false, pastRetention: null };
  const passInfo = pass.pastRetention === null ? null : `${plural(pass.pastRetention, 'pass record')} past the district's retention date: the next nightly run deletes ${pass.pastRetention === 1 ? 'it' : 'them'}`;
  if (!pass.on) {
    lines.push(line(15, 'restroom pass', READINESS.NOTED, 'off for this district (features.restroomPass)', null, passInfo));
  } else {
    const missing = [...restroomPassAvailable({ features: { restroomPass: true }, tenancy: facts.switches.tenancy }).missing];
    // The rules compare a reader's district with the record's using the sign-in's own label (firestore.rules
    // callerDistrict), which only issueDistrictClaim writes: without it every browser read of the pass is refused,
    // the student's card and the teacher's strip alike (audit three, build step 4).
    if (facts.switches.tenancy?.issueDistrictClaim !== true) missing.push('DISTRICT_TENANCY.issueDistrictClaim');
    const refused = ['classes', 'grades'].filter((name) => !noneIn.has(name) || noneIn.get(name) > 0)
      .map((name) => (noneIn.has(name) ? `${name}: ${plural(noneIn.get(name), 'record')} without a district` : `${name}: not counted`));
    if (missing.length || refused.length) {
      lines.push(line(15, 'restroom pass', READINESS.NOT_READY, [
        ...(missing.length ? [`on for this district, but it starts nothing until ${missing.join(' and ')} ${missing.length === 1 ? 'is' : 'are'} on`] : []),
        ...(refused.length ? [`${refused.join('; ')}: the pass refuses a class or a student whose record carries no district, and the student reads "not working right now"`] : []),
      ].join('. '), null, passInfo));
    } else {
      lines.push(line(15, 'restroom pass', READINESS.READY, 'on for this district, with stamping, the claim check and the district on every sign-in on, and every class and roster row carrying a district', null, passInfo));
    }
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
  });
  return {
    kind: READINESS_REPORT_KIND,
    district: facts.district,
    project: facts.project,
    checkedAt: facts.checkedAt,
    ready: !lines.some((entry) => entry.status === READINESS.NOT_READY),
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
