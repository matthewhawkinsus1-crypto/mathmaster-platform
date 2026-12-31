/*
 * THE UNUSED-PASS BONUS (Late Pass plan, phase 6; decided, question 4):
 * "Unused passes reward on-time work: each Late Pass still unused when
 * marking period 3 ends becomes 25 Class Points."
 *
 * Run by the owner after the passes expire (Fri Dec 18, 2026, 11:59 pm
 * America/Chicago), through scripts/pay-late-pass-bonus.mjs. A dry run by
 * default. This file decides what is paid and pays it; the script reads the
 * project, asks for the project id again, and prints the counts.
 *
 * WHAT IS PAID. One credit of LATE_PASS_UNUSED_BONUS_POINTS for each pass of
 * the owner's grant (`source.type: 'program'`, `source.id`: the campaign)
 * that is past its own end and was never used:
 *   - stored `available` (it reads as expired: lazy expiry) or `expired`;
 *   - NOT a used pass (`redeemed`), a pass a teacher took back (`revoked`),
 *     a pass given back after an Undo (a `restored` grant: the student did
 *     use one), or a pass a teacher gave (`teacher`): only the grant's own
 *     passes are "never needed";
 *   - never before the pass's own end: a pass that can still be used pays
 *     nothing, so running it early does nothing.
 *
 * NEVER TWICE. Each credit has a fixed id, `lpb_` + sha256(campaign, student,
 * pass), and is written in its own transaction that first reads that id: a
 * second run, or two runs at once, pay nothing more. Each transaction also
 * reads the pass and the roster again, so a pass used, or a student moved,
 * since the dry run is not paid.
 *
 * WHERE IT GOES. The student's Class Points in their class of record now
 * (grades/{id}.classId), the class the TEAMS card and My Rewards show. A
 * student not on a roster (no record, an archived class, a disabled or
 * deleted account) is skipped and counted.
 *
 * The credit is a growth reward (classPoints.mjs SOURCE_TYPES.GROWTH_REWARD),
 * like the other credits the server pays by rule: "Unused Late Pass", +25.
 *
 * NOT ANNOUNCED (owner, 2026-12-05): students are not told about it, and the
 * owner may not pay it this marking period. Nothing the student sees may
 * import this file (tests/platform/latePassBonusNotAnnounced.test.mjs).
 */
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import {
  CLASS_POINTS_SCHEMA_VERSION,
  SOURCE_TYPES,
  accountId,
  applyTransaction,
  classPointsAuthorizationContext,
  emptyAccount,
} from './classPoints.mjs';
import { REWARD_GRANTS_COLLECTION, REWARD_GRANT_STATUS, REWARD_SOURCE, effectiveGrantStatus } from './rewardGrants.mjs';
import { LATE_PASS_GRANT_DEFAULTS, LATE_PASS_REWARD_CODE, LATE_PASS_UNUSED_BONUS_POINTS } from './latePass.mjs';
import { rosterAuthorizationFromRecords } from './liveChallengeClassPoints.mjs';
import { districtStamper } from './districtTenancy.mjs';
import { accountDistrictId, districtProfileOf, requestDistrict } from './districtTenancy.mjs';

export const LATE_PASS_BONUS_RULE_ID = 'late-pass-unused';
export const LATE_PASS_BONUS_RULE_VERSION = 1;
export const LATE_PASS_BONUS_LABEL = 'Unused Late Pass';
const LEDGER = 'classPointTransactions';
const ACCOUNTS = 'classPointAccounts';
const GET_ALL_BATCH = 100;

const text = (value) => String(value ?? '').trim();
const toMs = (value) => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const ms = typeof value === 'number' ? value : Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
};

/** The fixed id of one pass's credit: one per (campaign, student, pass). */
export const latePassBonusId = ({ campaign, studentId, grantId }) => {
  if (!text(campaign) || !text(studentId) || !text(grantId)) throw new TypeError('A Late Pass bonus id needs a campaign, a student and a pass.');
  return `lpb_${createHash('sha256').update(`${text(campaign)}\u0000${text(studentId)}\u0000${text(grantId)}`).digest('hex').slice(0, 40)}`;
};

/** Why a pass is not paid (or null: it is). */
export const LATE_PASS_BONUS_SKIP = Object.freeze({
  NOT_A_LATE_PASS: 'not-a-late-pass',
  NOT_THE_GRANT: 'not-from-the-owners-grant',
  OTHER_CAMPAIGN: 'another-campaign',
  USED: 'used',
  TAKEN_BACK: 'taken-back',
  NOT_ENDED: 'not-ended-yet',
  NO_END: 'no-end-date',
  NOT_ON_ROSTER: 'student-not-on-a-roster',
  ANOTHER_DISTRICT: 'class-not-of-the-district-named',
});

/** Does this pass earn the bonus at `nowMs`? `{ pay, reason }`. */
export const latePassBonusDecision = (grant = {}, { campaign = LATE_PASS_GRANT_DEFAULTS.campaign, nowMs } = {}) => {
  const skip = (reason) => ({ pay: false, reason });
  if (text(grant?.rewardCode) !== LATE_PASS_REWARD_CODE) return skip(LATE_PASS_BONUS_SKIP.NOT_A_LATE_PASS);
  // A restored pass (given back after an Undo) or a teacher's pass: not the grant's.
  if (text(grant?.source?.type) !== REWARD_SOURCE.PROGRAM) return skip(LATE_PASS_BONUS_SKIP.NOT_THE_GRANT);
  if (text(grant?.source?.id) !== text(campaign)) return skip(LATE_PASS_BONUS_SKIP.OTHER_CAMPAIGN);
  const stored = text(grant?.status);
  if (stored === REWARD_GRANT_STATUS.REDEEMED) return skip(LATE_PASS_BONUS_SKIP.USED);
  if (stored === REWARD_GRANT_STATUS.REVOKED) return skip(LATE_PASS_BONUS_SKIP.TAKEN_BACK);
  const endsAt = toMs(grant?.expiresAt);
  if (endsAt === null) return skip(LATE_PASS_BONUS_SKIP.NO_END);
  if (!(Number(nowMs) >= endsAt)) return skip(LATE_PASS_BONUS_SKIP.NOT_ENDED);
  if (![REWARD_GRANT_STATUS.AVAILABLE, REWARD_GRANT_STATUS.EXPIRED].includes(stored)
    || effectiveGrantStatus(grant, nowMs) !== REWARD_GRANT_STATUS.EXPIRED) {
    return skip(LATE_PASS_BONUS_SKIP.USED);
  }
  return { pay: true, reason: null };
};

/** The roster check every credit passes, as Class Points deliveries make it (growthRewards.js). */
export const latePassBonusRoster = ({ gradeData = null, classRecord = null } = {}) => {
  if (!gradeData) return { valid: false, reason: 'grade_not_found' };
  if (gradeData.status === 'disabled') return { valid: false, reason: 'student_disabled' };
  const classId = text(gradeData.classId);
  return { ...rosterAuthorizationFromRecords({ classId, classExists: Boolean(classRecord), classRecord, gradeExists: true, gradeData }), classId };
};

/** Whether a class record is `district`'s: the district it names, or (naming none) the current one until `claimRequired` is on. */
const classIsOfDistrict = (classRecord, district) => {
  try {
    return accountDistrictId(classRecord) === district;
  } catch {
    return false;
  }
};

/**
 * The district a run names (R5-PRE4), or null when it names none. One the program does not have is refused. A run
 * that names a district must have been STARTED for it (scripts/pay-late-pass-bonus.mjs starts it inside
 * withEachDistrict, as a scheduled job's pass is): the stamp below is the running request's, so a run that named
 * one district while running as another, or as none, is refused before anything is read or written.
 */
const districtOfRun = (district) => {
  if (district === null || district === undefined) return null;
  const named = districtProfileOf(district).id;
  let running = null;
  try {
    running = requestDistrict();
  } catch {
    running = null;
  }
  if (running !== named) throw new Error(`This run names ${named} but was not started for it. Nothing was read or written.`);
  return named;
};

const bump = (counts, key, by = 1) => { counts[key] = (counts[key] || 0) + by; };

/**
 * What a run would pay. Pure.
 *
 *   grants    every Late Pass grant read: { grantId, ...data }
 *   students  Map<studentId, grades/{id} data | null>
 *   classes   Map<classId, classes/{id} data | null>
 *
 * Answers `{ payments, totals, byClass, byStudent, skipped }`. `byStudent` is
 * keyed by account id (no name); the script keeps it in its report file.
 */
export const planLatePassBonus = ({ grants = [], students = new Map(), classes = new Map(), campaign = LATE_PASS_GRANT_DEFAULTS.campaign, nowMs } = {}) => {
  const payments = [];
  const skipped = {};
  const byClass = {};
  const byStudent = {};
  (Array.isArray(grants) ? grants : []).forEach((grant) => {
    const decision = latePassBonusDecision(grant, { campaign, nowMs });
    if (!decision.pay) return bump(skipped, decision.reason);
    const studentId = text(grant.studentId);
    const gradeData = students.get(studentId) || null;
    const classRecord = gradeData ? classes.get(text(gradeData.classId)) || null : null;
    const roster = latePassBonusRoster({ gradeData, classRecord });
    if (!roster.valid) return bump(skipped, `${LATE_PASS_BONUS_SKIP.NOT_ON_ROSTER}:${roster.reason}`);
    const classId = roster.classId;
    payments.push({
      id: latePassBonusId({ campaign, studentId, grantId: grant.grantId }),
      studentId,
      classId,
      grantId: grant.grantId,
      amount: LATE_PASS_UNUSED_BONUS_POINTS,
    });
    const cls = byClass[classId] || (byClass[classId] = { students: 0, passes: 0, points: 0 });
    const student = byStudent[studentId] || (byStudent[studentId] = { classId, passes: 0, points: 0 });
    if (!student.passes) cls.students += 1;
    cls.passes += 1;
    cls.points += LATE_PASS_UNUSED_BONUS_POINTS;
    student.passes += 1;
    student.points += LATE_PASS_UNUSED_BONUS_POINTS;
  });
  return {
    payments,
    totals: {
      grantsRead: grants.length,
      passesToPay: payments.length,
      students: Object.keys(byStudent).length,
      classes: Object.keys(byClass).length,
      points: payments.length * LATE_PASS_UNUSED_BONUS_POINTS,
    },
    byClass,
    byStudent,
    skipped,
  };
};

/**
 * Pay one pass's credit, once. Its own transaction: the credit's id, the pass
 * and the roster are all read again first. `{ outcome: 'paid' |
 * 'alreadyPaid' | 'skipped', reason }`.
 *
 * `district` (R5-PRE4): the district the run was started for, by the operator's own word. Named, the run must be
 * running as that district (districtOfRun above), so the credit and the balance are stamped with it, and a student
 * whose class is not that district's is skipped, not paid. Not named (as before): the stamp of a writer handed no
 * caller, which is the current district until `claimRequired` is on and a refusal after (so a run for no district
 * pays nothing once it is).
 */
export async function payLatePassBonus(db, payment, { campaign = LATE_PASS_GRANT_DEFAULTS.campaign, nowMs = Date.now(), district = null } = {}) {
  const ledgerRef = db.collection(LEDGER).doc(payment.id);
  const grantRef = db.collection(REWARD_GRANTS_COLLECTION).doc(payment.grantId);
  const gradeRef = db.collection('grades').doc(payment.studentId);
  const runDistrict = districtOfRun(district);
  const stamp = districtStamper();
  return db.runTransaction(async (transaction) => {
    const [ledgerSnap, grantSnap, gradeSnap] = await Promise.all([transaction.get(ledgerRef), transaction.get(grantRef), transaction.get(gradeRef)]);
    if (ledgerSnap.exists) return { outcome: 'alreadyPaid' };
    const grant = grantSnap.exists ? { grantId: grantSnap.id, ...grantSnap.data() } : null;
    if (!grant) return { outcome: 'skipped', reason: 'pass-not-found' };
    if (text(grant.studentId) !== text(payment.studentId)) return { outcome: 'skipped', reason: 'pass-of-another-student' };
    const decision = latePassBonusDecision(grant, { campaign, nowMs });
    if (!decision.pay) return { outcome: 'skipped', reason: decision.reason };
    // The id names the campaign, student and pass: it must be this payment's.
    if (latePassBonusId({ campaign, studentId: payment.studentId, grantId: payment.grantId }) !== payment.id) {
      return { outcome: 'skipped', reason: 'id-mismatch' };
    }
    const gradeData = gradeSnap.exists ? gradeSnap.data() || {} : null;
    if (!gradeData || text(gradeData.classId) !== text(payment.classId)) return { outcome: 'skipped', reason: 'student-changed-class' };
    const classSnap = await transaction.get(db.collection('classes').doc(payment.classId));
    const roster = latePassBonusRoster({ gradeData, classRecord: classSnap.exists ? classSnap.data() || {} : null });
    if (!roster.valid) return { outcome: 'skipped', reason: `${LATE_PASS_BONUS_SKIP.NOT_ON_ROSTER}:${roster.reason}` };
    // A run started for a district pays that district's students only. The class says whose the student is: a
    // class naming no district is the current district's until `claimRequired` is on (accountDistrictId's rule).
    if (runDistrict && !classIsOfDistrict(classSnap.data() || {}, runDistrict)) return { outcome: 'skipped', reason: LATE_PASS_BONUS_SKIP.ANOTHER_DISTRICT };

    const accountRef = db.collection(ACCOUNTS).doc(accountId(payment.studentId, payment.classId));
    const accountSnap = await transaction.get(accountRef);
    const existingAccount = accountSnap.exists ? accountSnap.data() : null;
    const authContext = classPointsAuthorizationContext({ classRecord: roster.classRecord, existingRecord: existingAccount, studentRecord: gradeData });
    const at = new Date(nowMs).toISOString();
    const entry = {
      schemaVersion: CLASS_POINTS_SCHEMA_VERSION,
      studentId: payment.studentId,
      classId: payment.classId,
      amount: LATE_PASS_UNUSED_BONUS_POINTS,
      reasonCode: 'growthReward',
      reasonLabel: LATE_PASS_BONUS_LABEL,
      sourceType: SOURCE_TYPES.GROWTH_REWARD,
      isReversal: false,
      reversalOf: null,
      issuedByUid: null,
      issuedByEmail: null,
      originTeacherEmail: authContext.originTeacherEmail || '',
      authorizedTeacherEmails: authContext.authorizedTeacherEmails || [],
      ruleId: LATE_PASS_BONUS_RULE_ID,
      ruleVersion: LATE_PASS_BONUS_RULE_VERSION,
      growthSourceId: payment.grantId,
      awardIdentity: `${text(campaign)}|${payment.studentId}|${payment.grantId}`,
      // An ISO string, like every other ledger writer (growthRewards.js says why).
      createdAt: at,
    };
    const nextAccount = applyTransaction(existingAccount || emptyAccount({ studentId: payment.studentId, classId: payment.classId }), entry);
    transaction.set(accountRef, stamp(accountRef, {
      ...nextAccount,
      originTeacherEmail: authContext.originTeacherEmail || nextAccount.originTeacherEmail || '',
      authorizedTeacherEmails: authContext.authorizedTeacherEmails || nextAccount.authorizedTeacherEmails || [],
      updatedAt: FieldValue.serverTimestamp(),
      ...(accountSnap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    }, { stored: accountSnap }), { merge: true });
    transaction.set(ledgerRef, stamp(ledgerRef, { ...entry, id: payment.id, awardedBy: 'system', awardedByType: 'server', updatedAt: FieldValue.serverTimestamp() }, { stored: ledgerSnap }));
    return { outcome: 'paid' };
  });
}

const chunk = (values, size) => {
  const groups = [];
  for (let start = 0; start < values.length; start += size) groups.push(values.slice(start, start + size));
  return groups;
};

/**
 * One run: read every Late Pass, the students who hold one and their
 * classes; plan; and with `execute`, pay each credit in its own transaction.
 * A dry run (the default) writes nothing. `confirm(totals)` is asked before
 * the first write; false stops the run.
 */
export async function runLatePassBonus(db, { campaign = LATE_PASS_GRANT_DEFAULTS.campaign, nowMs = Date.now(), execute = false, confirm = null, district = null } = {}) {
  // The district the run is started for (R5-PRE4), checked before anything is read: one the program does not
  // have, or one the run is not running as, is refused here. Not named: as before.
  const runDistrict = districtOfRun(district);
  const snapshot = await db.collection(REWARD_GRANTS_COLLECTION).where('rewardCode', '==', LATE_PASS_REWARD_CODE).get();
  const grants = snapshot.docs.map((entry) => ({ grantId: entry.id, ...entry.data() }));
  const studentIds = [...new Set(grants.filter((grant) => latePassBonusDecision(grant, { campaign, nowMs }).pay).map((grant) => text(grant.studentId)).filter(Boolean))];
  const students = new Map();
  for (const group of chunk(studentIds, GET_ALL_BATCH)) {
    // eslint-disable-next-line no-await-in-loop
    (await db.getAll(...group.map((id) => db.collection('grades').doc(id)))).forEach((entry) => students.set(entry.id, entry.exists ? entry.data() || {} : null));
  }
  const classIds = [...new Set([...students.values()].filter(Boolean).map((data) => text(data.classId)).filter(Boolean))];
  const classes = new Map();
  for (const group of chunk(classIds, GET_ALL_BATCH)) {
    // eslint-disable-next-line no-await-in-loop
    (await db.getAll(...group.map((id) => db.collection('classes').doc(id)))).forEach((entry) => classes.set(entry.id, entry.exists ? entry.data() || {} : null));
  }
  const plan = planLatePassBonus({ grants, students, classes, campaign, nowMs });
  const result = { mode: execute ? 'execute' : 'dry-run', campaign, ...(runDistrict ? { district: runDistrict } : {}), ...plan, outcomes: {}, failures: [] };
  delete result.payments;
  if (!execute || !plan.payments.length) return result;
  if (confirm && !(await confirm(plan.totals))) return { ...result, aborted: true };
  for (const payment of plan.payments) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const { outcome, reason } = await payLatePassBonus(db, payment, { campaign, nowMs, district: runDistrict });
      bump(result.outcomes, reason ? `${outcome}:${reason}` : outcome);
    } catch (error) {
      bump(result.outcomes, 'failed');
      result.failures.push({ classId: payment.classId, message: String(error?.message || error).slice(0, 300) });
    }
  }
  return result;
}
