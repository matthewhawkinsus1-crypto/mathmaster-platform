// A4 SCRIPT 2: A DISTRICT'S TWO MESSAGING SWITCHES, FOR ONE NAMED DISTRICT (the option A work list,
// docs/plans/2026-12-17-district-admin-option-a-work-list.md on claude/lane-roles-district-admins, "A4 script 2,
// on paper", at 82616a5ed, as the audit took it: TAKE WITH CHANGES, row 76a50a6f6).
//
// It sets family messaging (off, test with named test students, or live) and the TEAMS failure-notices switch
// (on or off) for ONE district, as the platform's tier, run by staff on the district's written request, while
// staff cannot enter districts through the app (option A).
//
// WHY NOT SIMPLY THE CALLABLES' LIBRARY. Their writes go through setSharedSetting, which asks requestDistrict():
// from a script that is the one current district. With dualWriteDistrictSettings on, every write reaches BOTH the
// district's copy and the shared document, which a district with no copy reads. So:
//   - the CURRENT district (the one this code resolves as current, which must be the one named): exactly the
//     callable's write, through the library's own function (familyOutbox.saveMessagingSettings,
//     noticeOutbox.setTeamsNoticeSwitch);
//   - ANY OTHER district: ONLY that district's own copy (districtSettingsPath), NEVER the shared document, and
//     only while readDistrictSettings and dualWriteDistrictSettings are both on (only then does that district read
//     its own copy). The value is the library's own (messagingSettingsRecord, teamsNoticeSwitchRecord), the copy
//     stamped with the NAMED district explicitly.
// Either way, one line in adminAuditLog, stamped with the named district explicitly (never districtStampFor(),
// which from a script is the current district), naming the operator. listAdminAuditLog has no district filter
// yet, so the first district's administrator sees this line until it gains one.
//
// Its way back (turnBack) restores the district's copy as the receipt says and NEVER deletes a copy: with
// readDistrictSettings on, a district with no copy reads the shared document, which may say live. Where there was
// no copy, it writes an explicit `off` copy. It refuses if the copy has changed since.
//
// New server function: none. Pure where it can be: the plan, the guards and the fingerprint read nothing. The
// reads (gatherFacts) and the writes (applyPlan, turnBack) take the Admin SDK's Firestore as `db`, and the two
// libraries as `libraries` (loaded by the caller once the backend is decided).

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { districtRecordProblems, profileOverridesFromRecord } from '../../functions/shared/districtRecord.mjs';
import { buildDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtSettingsPath, sharedSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';
import { districtStudentIdVariants } from '../../functions/shared/studentDistrictId.mjs';
import { DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION } from './districtRecordWriter.mjs';
import { deploymentVouches } from './deploymentVouches.mjs';

export const TOOL_NAME = 'set-district-messaging-switches';
export const RECEIPT_FILE = 'messaging-switches-receipt.json';
export const AUDIT_COLLECTION = 'adminAuditLog';
export const AUDIT_ACTION = 'district_messaging_switches_set';
export const AUDIT_ACTION_TURN_BACK = 'district_messaging_switches_turned_back';
export const FAMILY_MODES = Object.freeze(['off', 'test', 'live']);
export const TEAMS_MODES = Object.freeze(['off', 'on']);

/** The two settings this tool changes, by their shared-settings names, and the feature each needs (requireDistrictFeature). */
export const SETTINGS = Object.freeze({
  familyMessaging: Object.freeze({ feature: 'familyMessaging' }),
  teamsNotices: Object.freeze({ feature: 'failureNotices' }),
});

/** How far each value reaches real families: a value is never turned back to one that reaches further. */
const REACH = Object.freeze({ familyMessaging: { off: 0, test: 1, live: 2 }, teamsNotices: { off: 0, on: 1 } });
export const reachOf = (name, data) => REACH[name][data?.mode] ?? 0;

/** Values that reach real families (the audit's second change: TEAMS `on` and family `test` count). */
export const reachesRealFamilies = ({ familyMessaging = null, teamsNotices = null }) => (
  (familyMessaging !== null && familyMessaging.mode !== 'off') || (teamsNotices !== null && teamsNotices.mode === 'on'));

export class MessagingSwitchesRefused extends Error {
  constructor(problems) {
    super(`REFUSED. Nothing was written:\n  - ${problems.join('\n  - ')}`);
    this.name = 'MessagingSwitchesRefused';
    this.problems = problems;
  }
}

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object' && typeof value.toDate === 'function') return JSON.stringify(value.toDate().toISOString());
  if (isRecord(value)) return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value === undefined ? null : value);
};
export const canonicalText = canonical;
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const pathText = (parts) => parts.join('/');

/* ---- what is asked ---- */

/**
 * The request, from the flags: { district, familyMessaging: { mode, testDistrictIds } | null, teamsNotices: { mode }
 * | null }, and its problems. At least one of the two is asked for.
 */
export const readRequest = ({ district, family = null, testStudents = null, teams = null }) => {
  const problems = [];
  if (typeof district !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district)) problems.push('--district <id> is needed, typed out: lowercase letters, digits and hyphens. It is never defaulted.');
  if (family === null && teams === null) problems.push('Ask for --family-messaging off|test|live, --teams-notices on|off, or both.');
  if (family !== null && !FAMILY_MODES.includes(family)) problems.push('--family-messaging is off, test or live.');
  if (teams !== null && !TEAMS_MODES.includes(teams)) problems.push('--teams-notices is on or off.');
  const ids = testStudents === null ? [] : String(testStudents).split(/[\s,]+/).map((id) => id.trim()).filter(Boolean);
  if (family === 'test' && !ids.length) problems.push('--family-messaging test needs --test-students <district ids>: the students whose families may be written to.');
  if (family !== 'test' && ids.length) problems.push('--test-students is for --family-messaging test only.');
  return {
    request: problems.length ? null : {
      district,
      familyMessaging: family === null ? null : { mode: family, testDistrictIds: ids },
      teamsNotices: teams === null ? null : { mode: teams },
    },
    problems,
  };
};

/* ---- the facts ---- */

/** What the guards and the dry run read, for the named district. Reads only. */
export const gatherFacts = async ({ db, district, testDistrictIds = [] }) => {
  const recordRef = db.collection(DISTRICT_RECORDS_COLLECTION).doc(district);
  const [record, settings] = await Promise.all([recordRef.get(), recordRef.collection(DISTRICT_SETTINGS_SUBCOLLECTION).doc(DISTRICT_SETTINGS_DOC).get()]);
  const stored = {};
  for (const name of Object.keys(SETTINGS)) {
    // eslint-disable-next-line no-await-in-loop
    const [copy, shared] = await Promise.all([db.doc(pathText(districtSettingsPath(district, name))).get(), db.doc(pathText(sharedSettingsPath(name))).get()]);
    stored[name] = {
      copy: copy.exists ? copy.data() : null,
      copyUpdateTime: copy.exists ? copy.updateTime?.toDate?.().toISOString() ?? null : null,
      shared: shared.exists ? shared.data() : null,
    };
  }
  // The test students, by the server's own rule for one district id however many leading zeros it is written with.
  const testStudents = [];
  for (const id of testDistrictIds) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.collection('grades').where('sisStudentId', 'in', districtStudentIdVariants(id).length ? districtStudentIdVariants(id) : [id]).select('sisStudentId', DISTRICT_FIELD).get();
    testStudents.push({ id, rows: found.docs.map((doc) => ({ district: doc.data()?.[DISTRICT_FIELD] ?? null })) });
  }
  return {
    record: record.exists ? record.data() : null,
    settings: settings.exists ? settings.data() : null,
    stored,
    testStudents,
  };
};

/** The value a district reads now, by the shared-settings module's rule (sharedSettingsDocs.mjs, step 3). */
export const effectiveValue = ({ stored, switches }) => (
  switches.readDistrictSettings === true && switches.dualWriteDistrictSettings === true && stored.copy !== null ? stored.copy : stored.shared);

/* ---- the guards ---- */

/** Every refusal, at once (the design's refusals 0 to 6; guard 16 is checked by deploymentProblems). */
export const planProblems = ({ request, facts, switches, currentDistrict }) => {
  const problems = [];
  const { record, settings } = facts;
  // (1) The record.
  if (!record) return [`"${request.district}" has no district record: nothing is written for a district without one (refusal 1).`];
  const recordIssues = districtRecordProblems({ record, settings: settings ?? { version: record.version, values: {} } });
  if (recordIssues.length) return [`The record of "${request.district}" is not valid: ${recordIssues.join(' ')} (refusal 1).`];
  if (record.status === 'ended') problems.push(`"${request.district}" has ended: its switches are not changed (refusal 1).`);
  // (2) The callables' own check, for the named district, from its record.
  let features = {};
  try {
    features = buildDistrictProfile(record.id, profileOverridesFromRecord({ record, settings: settings ?? { values: {} } })).features;
  } catch (error) {
    problems.push(`The record of "${request.district}" does not make a profile: ${error.message} (refusal 2).`);
  }
  for (const name of Object.keys(SETTINGS)) {
    if (request[name] !== null && features[SETTINGS[name].feature] !== true) {
      problems.push(`${name} needs the feature "${SETTINGS[name].feature}", which is off for "${request.district}" (refusal 2, as the callable's requireDistrictFeature).`);
    }
  }
  // (0) and (3) Where it would write.
  if (request.district !== currentDistrict) {
    if (switches.readDistrictSettings !== true) problems.push(`"${request.district}" is not the current district ("${currentDistrict}"), and readDistrictSettings is off in this checkout: that district would not read its own copy (refusal 3).`);
    if (switches.dualWriteDistrictSettings !== true) problems.push(`"${request.district}" is not the current district ("${currentDistrict}"), and dualWriteDistrictSettings is off in this checkout: that district would not read its own copy (refusal 3).`);
  }
  // (4) Test students of the named district only.
  for (const student of facts.testStudents) {
    if (!student.rows.length) problems.push(`Test student ${student.id} is on no roster record (refusal 4).`);
    const elsewhere = student.rows.filter((row) => !(row.district === request.district || (row.district === null && request.district === currentDistrict)));
    if (elsewhere.length) problems.push(`Test student ${student.id} has a roster record that is not of "${request.district}" (refusal 4).`);
  }
  // (5) Nothing that reaches real families for a district being set up.
  if (record.status === 'setup' && reachesRealFamilies(request)) {
    problems.push(`"${request.district}" is being set up ("setup"): family messaging test or live, and TEAMS notices on, reach real families, and are refused until it is active (refusal 5).`);
  }
  return problems;
};

/** Guard 16 (as the demo people writer's, after the first audit's change A on it): at --execute against a live project, this checkout must be what the deployed functions run. */
export const deploymentProblems = async ({ execute, backend, project, checkout, fetchImpl = globalThis.fetch }) => {
  if (!execute || backend !== 'live') return [];
  const vouched = await deploymentVouches({ project, ...checkout, fetchImpl });
  return vouched.vouches ? [] : [`${vouched.problem} Refusal 3 judges this checkout's settings switches, so this checkout must be what the deployed functions run (guard 16).`];
};

/* ---- the plan ---- */

/**
 * What would be written, where, and the fingerprint over it and over what is stored now. `values` are the
 * libraries' own records for the request (messagingSettingsRecord, teamsNoticeSwitchRecord), before any stamp.
 */
export const buildPlan = ({ project, request, facts, switches, currentDistrict, values, operatorEmail }) => {
  const route = request.district === currentDistrict ? 'current' : 'copy';
  const writes = Object.keys(SETTINGS).filter((name) => request[name] !== null).map((name) => {
    const target = targetsOf({ district: request.district, name, route, dualWrite: switches.dualWriteDistrictSettings === true });
    return { name, route, target, value: values[name], merge: name === 'familyMessaging' };
  });
  const before = Object.fromEntries(Object.keys(SETTINGS).map((name) => [name, {
    copy: facts.stored[name].copy, shared: facts.stored[name].shared, effective: effectiveValue({ stored: facts.stored[name], switches }),
  }]));
  const audit = {
    actorUid: null,
    actorEmail: operatorEmail,
    action: AUDIT_ACTION,
    target: request.district,
    details: {
      district: request.district,
      route,
      familyMessaging: request.familyMessaging ? { mode: request.familyMessaging.mode, testStudents: request.familyMessaging.testDistrictIds.length } : null,
      teamsNotices: request.teamsNotices ? { mode: request.teamsNotices.mode } : null,
      tool: TOOL_NAME,
    },
    [DISTRICT_FIELD]: request.district,
  };
  const body = {
    tool: TOOL_NAME, project, district: request.district, currentDistrict, route,
    switches: { readDistrictSettings: switches.readDistrictSettings === true, dualWriteDistrictSettings: switches.dualWriteDistrictSettings === true },
    writes: writes.map(({ name, target, value, merge }) => ({ name, target, value: { ...value, updatedAtMs: null }, merge })),
    before: Object.fromEntries(Object.entries(before).map(([name, entry]) => [name, { copy: entry.copy, shared: entry.shared }])),
    operatorEmail,
  };
  const fingerprint = sha256(canonical(body)).slice(0, 16);
  audit.details.plan = fingerprint;
  return { ...body, writes, before, audit, fingerprint, reachesRealFamilies: reachesRealFamilies(request) };
};

/** What a dry run prints: everything the design asks for, the switches marked as this checkout's code. */
export const dryRunReport = ({ plan, facts, switches }) => ({
  district: plan.district,
  currentDistrictInThisCheckout: plan.currentDistrict,
  status: facts.record?.status ?? null,
  features: facts.record?.features ?? null,
  switchesOfThisCheckout: { ...plan.switches, note: 'This is the code in this checkout, NOT necessarily the deployed code.' },
  now: Object.fromEntries(Object.entries(plan.before).map(([name, entry]) => [name, {
    effective: entry.effective, districtCopy: entry.copy, sharedDocument: entry.shared,
    reads: switches.readDistrictSettings === true && switches.dualWriteDistrictSettings === true && entry.copy !== null ? 'its own copy' : 'the shared document',
  }])),
  wouldWrite: plan.writes.map(({ name, target, value, merge }) => ({ name, where: target, value, merge, stampedWith: plan.route === 'copy' ? plan.district : 'the library\'s own stamp (the current district)' })),
  auditLine: { collection: AUDIT_COLLECTION, stampedWith: plan.district, action: plan.audit.action },
  reachesRealFamilies: plan.reachesRealFamilies,
  fingerprint: plan.fingerprint,
});

/* ---- writing ---- */

const writeJson = (file, value) => {
  const temporary = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(temporary, file);
};

const readStored = async (db, district) => {
  const out = {};
  for (const name of Object.keys(SETTINGS)) {
    // eslint-disable-next-line no-await-in-loop
    const [copy, shared] = await Promise.all([db.doc(pathText(districtSettingsPath(district, name))).get(), db.doc(pathText(sharedSettingsPath(name))).get()]);
    out[name] = { copy: copy.exists ? copy.data() : null, shared: shared.exists ? shared.data() : null };
  }
  return out;
};

/**
 * The run. The current district: the library's own write, then the audit line. Another district: the copy (or
 * copies) and the audit line in ONE batch; the copy and the line carry the named district. A receipt holds what
 * was there before and what is there after.
 */
export const RECEIPT_KIND = 'mathmaster-district-messaging-switches-receipt';

/** The documents a run of this route writes for one setting: worked out from the district and the name, never read from a file. */
export const targetsOf = ({ district, name, route, dualWrite }) => (route === 'copy'
  ? [pathText(districtSettingsPath(district, name))]
  : [pathText(sharedSettingsPath(name)), ...(dualWrite ? [pathText(districtSettingsPath(district, name))] : [])]);

export const applyPlan = async ({ db, plan, libraries, serverTime, outDir, operator, tool, nowMs = Date.now() }) => {
  const auditRef = db.collection(AUDIT_COLLECTION).doc();
  // The receipt's folder, and what was there before, BEFORE any database write (the first audit's change 1 on the
  // built tool): a run that cannot keep its receipt writes nothing.
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  const pending = {
    kind: RECEIPT_KIND, toolName: TOOL_NAME, state: 'pending: written before the run\'s first database write',
    tool, project: plan.project, district: plan.district, route: plan.route, dualWrite: plan.switches.dualWriteDistrictSettings, plan: plan.fingerprint,
    operator, auditLine: auditRef.path,
    before: Object.fromEntries(Object.entries(plan.before).map(([name, entry]) => [name, { copy: entry.copy, shared: entry.shared }])),
    written: plan.writes.map((write) => write.name),
    targets: Object.fromEntries(plan.writes.map((write) => [write.name, write.target])),
  };
  writeJson(path.join(outDir, RECEIPT_FILE), pending);
  if (plan.route === 'current') {
    // The library's writers stamp as a writer handed no caller does: inside a district's run, with that district;
    // outside one, with the current district until claimRequired is on, and a refusal after. So the run is
    // started for the district it names (R5-PRE4), as a scheduled job's pass for one district is
    // (libraries.runInDistrict: functions/lib/districtRequest.js withEachDistrict, as scripts/purge-students.mjs).
    await libraries.runInDistrict(plan.district, async () => {
      for (const write of plan.writes) {
        // eslint-disable-next-line no-await-in-loop
        if (write.name === 'familyMessaging') await libraries.familyOutbox.saveMessagingSettings({ db, input: { mode: write.value.mode, testDistrictIds: write.value.testDistrictIds }, byEmail: plan.operatorEmail, nowMs });
        // eslint-disable-next-line no-await-in-loop
        else await libraries.noticeOutbox.setTeamsNoticeSwitch({ db, mode: write.value.mode, byEmail: plan.operatorEmail, nowMs });
      }
    });
    await auditRef.set({ ...plan.audit, createdAt: serverTime });
  } else {
    const batch = db.batch();
    for (const write of plan.writes) {
      for (const where of write.target) batch.set(db.doc(where), { ...write.value, updatedAtMs: nowMs, [DISTRICT_FIELD]: plan.district }, write.merge ? { merge: true } : undefined);
    }
    batch.set(auditRef, { ...plan.audit, createdAt: serverTime });
    await batch.commit();
  }
  const after = await readStored(db, plan.district);
  const receipt = {
    ...pending,
    state: 'written',
    after,
    note: 'listAdminAuditLog has no district filter yet: the first district\'s administrator sees this run\'s audit line until it gains one.',
  };
  writeJson(path.join(outDir, RECEIPT_FILE), receipt);
  return receipt;
};

/**
 * The way back, from a receipt: each setting the run wrote goes back to what the receipt says was there before,
 * in the district's copy. It NEVER deletes a copy: where there was none, it writes an explicit `off` copy (the
 * audit's first change). It refuses if the copy (or, on the current route, the shared document) has changed since
 * the receipt's `after`, and it never writes a value that reaches further than the district read before the run.
 */
/** A receipt this tool wrote, for a known district, settings and route: anything else is refused (the first audit's change 3). */
export const receiptProblems = ({ receipt, project, currentDistrict }) => {
  const problems = [];
  if (!isRecord(receipt) || receipt.kind !== RECEIPT_KIND || receipt.toolName !== TOOL_NAME) problems.push('This is not a receipt of this tool (its kind or tool).');
  if (isRecord(receipt) && receipt.kind === RECEIPT_KIND && receipt.state !== 'written') problems.push(`The receipt says "${receipt.state}": its run did not finish, so there is nothing it can turn back exactly. Read what is stored and run the tool again instead.`);
  if (receipt?.project !== project) problems.push(`The receipt is for the project "${receipt?.project}", not "${project}".`);
  if (typeof receipt?.district !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(receipt.district)) problems.push('The receipt names no district.');
  if (!['current', 'copy'].includes(receipt?.route)) problems.push('The receipt names no route.');
  // The route must fit the district (the first audit's last read): the current district's run goes through the
  // library, any other district's through its own copy. A receipt that says otherwise is not this tool's.
  else if ((receipt.route === 'current') !== (receipt.district === currentDistrict)) {
    problems.push(`The receipt's route "${receipt.route}" does not fit "${receipt.district}" (the current district is "${currentDistrict}").`);
  }
  if (!Array.isArray(receipt?.written) || !receipt.written.length || receipt.written.some((name) => !Object.hasOwn(SETTINGS, name))) problems.push('The receipt names no setting this tool writes.');
  if (problems.length) return problems;
  for (const name of receipt.written) {
    const derived = targetsOf({ district: receipt.district, name, route: receipt.route, dualWrite: receipt.dualWrite === true });
    if (canonical(receipt.targets?.[name]) !== canonical(derived)) problems.push(`The receipt's documents for ${name} are not the ones this tool writes for "${receipt.district}" on its route: it is refused.`);
  }
  return problems;
};

/**
 * The way back, from a receipt: each setting the run wrote goes back to what the receipt says was there before.
 * The documents are worked out from the district, the setting and the route, never taken from the receipt. It
 * NEVER deletes a document: where there was none, it writes an explicit `off` (the audit's first change). It
 * refuses if anything it would restore has changed since the run, and a way back that would switch real families
 * ON is held to the run's own guards (the first audit's change 2 on the built tool).
 */
export const planTurnBack = ({ receipt, storedNow, operatorEmail, facts, currentDistrict, switches, reachingFamiliesConfirmed = false }) => {
  const problems = [];
  const writes = [];
  const offValue = (name) => (name === 'familyMessaging' ? { mode: 'off', testDistrictIds: [] } : { mode: 'off' });
  for (const name of receipt.written) {
    const before = receipt.before[name];
    const after = receipt.after[name];
    const now = storedNow[name];
    const targets = targetsOf({ district: receipt.district, name, route: receipt.route, dualWrite: receipt.dualWrite === true });
    const copyPath = pathText(districtSettingsPath(receipt.district, name));
    const restores = [];
    for (const where of targets) {
      const isCopy = where === copyPath;
      if (canonical(isCopy ? now.copy : now.shared) !== canonical(isCopy ? after.copy : after.shared)) {
        problems.push(`${where} has changed since the run: it is not turned back over someone else's change.`);
      }
      const was = isCopy ? before.copy : before.shared;
      // Never a delete: a document that was not there before is written as an explicit `off` (the audit's first change).
      restores.push({ where, value: was !== null ? { ...was } : offValue(name), district: isCopy ? receipt.district : null });
    }
    writes.push({ name, restores });
  }
  // A way back that would reach real families is held to the run's own guards.
  const reaching = writes.some(({ name, restores }) => restores.some(({ value }) => reachOf(name, value) > 0));
  if (reaching) {
    if (!reachingFamiliesConfirmed) problems.push('Turning back would switch real families on again (family messaging test or live, or TEAMS notices on): it needs --i-understand-this-reaches-real-families, typed out.');
    const request = Object.fromEntries(Object.keys(SETTINGS).map((name) => {
      const restored = writes.find((write) => write.name === name)?.restores.at(-1)?.value ?? null;
      return [name, restored && reachOf(name, restored) > 0 ? restored : null];
    }));
    problems.push(...planProblems({ request: { district: receipt.district, ...request }, facts, switches, currentDistrict }));
  }
  return {
    problems,
    writes,
    audit: {
      actorUid: null, actorEmail: operatorEmail, action: AUDIT_ACTION_TURN_BACK, target: receipt.district,
      details: { district: receipt.district, route: receipt.route, turnedBack: receipt.written, receiptPlan: receipt.plan, tool: TOOL_NAME },
      [DISTRICT_FIELD]: receipt.district,
    },
  };
};

export const turnBack = async ({
  db, project, receipt, operatorEmail, serverTime, execute = false, switches, currentDistrict, reachingFamiliesConfirmed = false,
}) => {
  const refused = receiptProblems({ receipt, project, currentDistrict });
  if (refused.length) throw new MessagingSwitchesRefused(refused);
  const storedNow = await readStored(db, receipt.district);
  const facts = await gatherFacts({ db, district: receipt.district, testDistrictIds: [] });
  const plan = planTurnBack({ receipt, storedNow, operatorEmail, facts, currentDistrict, switches, reachingFamiliesConfirmed });
  if (plan.problems.length) throw new MessagingSwitchesRefused(plan.problems);
  if (!execute) return { written: false, plan };
  const batch = db.batch();
  for (const write of plan.writes) {
    for (const restore of write.restores) {
      batch.set(db.doc(restore.where), restore.district ? { ...restore.value, [DISTRICT_FIELD]: restore.district } : restore.value);
    }
  }
  batch.set(db.collection(AUDIT_COLLECTION).doc(), { ...plan.audit, createdAt: serverTime });
  await batch.commit();
  return { written: true, plan };
};

/**
 * The whole run, as the command line and the emulator suite both make it: read, refuse on any problem (every one
 * at once, nothing written), plan; with `execute`, refuse a fingerprint that differs, then write.
 */
export const runMessagingSwitches = async ({
  db, project, request, switches, currentDistrict, libraries, operatorEmail, execute = false, planGiven = null, outDir = null, serverTime = null, operator = null, tool = null, nowMs = Date.now(),
}) => {
  const facts = await gatherFacts({ db, district: request.district, testDistrictIds: request.familyMessaging?.testDistrictIds ?? [] });
  const problems = planProblems({ request, facts, switches, currentDistrict });
  if (problems.length) throw new MessagingSwitchesRefused(problems);
  const values = {};
  if (request.familyMessaging) values.familyMessaging = (await libraries.familyOutbox.messagingSettingsRecord({ input: request.familyMessaging, byEmail: operatorEmail, nowMs })).record;
  if (request.teamsNotices) values.teamsNotices = (await libraries.noticeOutbox.teamsNoticeSwitchRecord({ mode: request.teamsNotices.mode, byEmail: operatorEmail, nowMs })).record;
  const plan = buildPlan({ project, request, facts, switches, currentDistrict, values, operatorEmail });
  const report = dryRunReport({ plan, facts, switches });
  if (!execute) return { written: false, plan, report };
  // The current district's run writes through the library, inside a run of that district: a run handed no
  // district helper is refused here, before the receipt's folder is made or anything is written.
  if (plan.route === 'current' && typeof libraries?.runInDistrict !== 'function') throw new MessagingSwitchesRefused(['No district helper was handed in (libraries.runInDistrict). Nothing was written.']);
  if (planGiven !== plan.fingerprint) throw new MessagingSwitchesRefused(['--plan does not match the plan made now: the request, the project, the switches or what is stored changed since the dry run. Run the dry run again and read it.']);
  const receipt = await applyPlan({ db, plan, libraries, serverTime, outDir, operator, tool, nowMs });
  return { written: true, plan, report, receipt };
};
