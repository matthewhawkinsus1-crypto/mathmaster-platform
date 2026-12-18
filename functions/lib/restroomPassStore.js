"use strict";

/**
 * THE RESTROOM PASS'S DATABASE WORK (docs/plans/2026-12-16-restroom-pass-district-design.md, approved by the
 * owner on 2026-12-17; build step 2). The rules are pure, in functions/shared/restroomPass.mjs; this module reads
 * the facts they need and writes the result, each change in one transaction. The callables are in
 * functions/restroomPassFunctions.js.
 *
 * THE RECORDS (design 4.2). No browser writes any of them.
 *   restroomPassClassPolicies/{classId}            one class's settings, by its teacher
 *   restroomPassBoards/{classId}                   the live line: random tokens and an out-count, no names
 *   restroomPassRequests/{requestId}               one request and the pass it became: the pass record
 *   restroomPassTickets/{requestId}                what the student's own device reads while waiting or out
 *   restroomPassStudentStatus/{classId}__{studentId}  one student's weekly count and tiers in one class
 *   restroomPassMarks/{classId}__{studentId}       the "no limits apply" mark, with no reason
 *   restroomPassShares/{shareId}                   an administrator's share of one class (written in step 6)
 *
 * THE DISTRICT (design 4.1). Every create and set goes through `stamp`: the platform's district writer, required
 * below, wrapped so that it refuses a record that comes back without its district: with
 * stampNewWrites off, nothing new is ever written. Before any write that starts something, the request's
 * district, the class record's and the student's roster row's must be the same, and none missing.
 *
 * WHAT WORKS WITH THE PASS OFF (design 4.1, the audit's F9). Closing something that is already open (leaving
 * the line, "I'm back", the teacher's Back, Clear and Not back yet, and the nightly close) only UPDATES records
 * that exist and carry their district, and deletes tickets. It never creates a record, so it needs no stamp
 * and works whatever the switches say. Everything that starts something refuses unless the pass is available.
 */

const { randomBytes } = require("node:crypto");
const { districtStampFor } = require("./districtStamp");

const COLLECTIONS = Object.freeze({
  policies: "restroomPassClassPolicies",
  boards: "restroomPassBoards",
  requests: "restroomPassRequests",
  tickets: "restroomPassTickets",
  status: "restroomPassStudentStatus",
  marks: "restroomPassMarks",
  shares: "restroomPassShares",
});

let rulesModule = null;
async function rules() {
  if (!rulesModule) rulesModule = await import("../shared/restroomPass.mjs");
  return rulesModule;
}
let tenancyModule = null;
async function tenancy() {
  if (!tenancyModule) tenancyModule = await import("../shared/districtTenancy.mjs");
  return tenancyModule;
}

/** A refusal a callable answers as it is: `code` is an HttpsError code. */
class RestroomPassRefusal extends Error {
  constructor(code, message, details = undefined) {
    super(message);
    this.name = "RestroomPassRefusal";
    this.code = code;
    this.details = details;
  }
}
const refuse = (code, message, details) => { throw new RestroomPassRefusal(code, message, details); };

const text = (value, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const iso = (ms) => new Date(ms).toISOString();
const msOf = (value) => (value ? Date.parse(value) : NaN);
const pairId = (classId, studentId) => `${classId}__${studentId}`;
const newToken = () => randomBytes(12).toString("hex");
const newRequestId = () => `rp_${randomBytes(10).toString("hex")}`;
const dataOf = (snap) => (snap && snap.exists ? snap.data() || {} : null);

/**
 * The district writer, made strict for the pass: the record it hands back must carry its district (design 4.1,
 * guard 3). Fetched once per request, outside any transaction.
 */
async function strictStampFor(auth) {
  const stamp = await districtStampFor(auth);
  return (place, record, options) => {
    const stamped = stamp(place, record, options);
    if (!stamped || typeof stamped.district !== "string" || !stamped.district) {
      refuse("failed-precondition", "The restroom pass cannot write a record without its district. Nothing was written.");
    }
    return stamped;
  };
}

/**
 * Where the pass stands for the request's district: the district's id, its profile (switches, settings, time
 * zone), and whether the pass may start anything (restroomPassAvailable).
 */
async function districtContext(auth) {
  const tenancyRules = await tenancy();
  let district;
  try {
    district = tenancyRules.requestDistrict(auth);
  } catch (error) {
    if (error?.name === "DistrictTenancyError") refuse(error.code, error.message);
    throw error;
  }
  const profile = tenancyRules.districtProfileOf(district);
  const passRules = await rules();
  // The switch as the feature gate reads it (requireDistrictFeature), so the two can never disagree.
  const { districtFeatureOnFor } = await import("../shared/districtFeatureGate.mjs");
  const features = { ...profile.features, restroomPass: districtFeatureOnFor("restroomPass", district) };
  const settingProblems = passRules.restroomPassSettingsProblems(profile.settings.restroomPass ?? null);
  const checked = passRules.restroomPassAvailable({ features, tenancy: tenancyRules.districtTenancy() });
  // A setting that fails its full check (the profile checks only its shape) makes the pass unavailable.
  const availability = settingProblems.length
    ? { available: false, missing: [...checked.missing, "settings.restroomPass"] }
    : checked;
  return { district, profile, features, availability, rules: passRules, settings: profile.settings.restroomPass ?? null, timeZone: profile.settings.timeZone };
}

/** The three districts must be one (design 4.1, guard 2): the request's, the class's and the student's roster row's. */
function requireOneDistrict(context, { classRecord, rosterRow }) {
  const named = [context.district, classRecord?.district, rosterRow?.district];
  if (named.some((district) => typeof district !== "string" || !district) || new Set(named).size !== 1) {
    refuse("failed-precondition", "This class cannot use the restroom pass yet. Ask your teacher in person.", { restroomPassDistrictsDiffer: true });
  }
}

/** Refuses anything that starts something while the pass is not available in the district (design 6.1, levels 1 and 2). */
function requireAvailable(context) {
  if (!context.availability.available) {
    refuse("failed-precondition", "The restroom pass is not turned on for your district.", { restroomPassUnavailable: [...context.availability.missing] });
  }
}

/**
 * The policy in force for a class, or a refusal when the class's school or teacher has it off. Asked only after
 * the district's availability (levels 1 and 2), so the tenancy given here is the one that was just checked.
 */
function classPolicyInForce(context, { classRecord, policyRecord }) {
  const passRules = context.rules;
  const on = context.availability.available && passRules.restroomPassOnForClass({
    features: context.features,
    tenancy: { stampNewWrites: true, claimRequired: true },
    settings: context.settings,
    classRecord,
    classPolicy: policyRecord ? stripPolicy(policyRecord) : null,
  });
  if (!on) refuse("failed-precondition", "Restroom passes are not on for this class. Ask your teacher in person.", { restroomPassClassOff: true });
  return passRules.resolveRestroomPassPolicy({ settings: context.settings, classPolicy: stripPolicy(policyRecord) });
}

const POLICY_FIELDS = ["enabled", "weeklyLimit", "maxOutAtOnce", "reminderMinutes", "longAbsenceMinutes", "nudgeWaiting", "passTiers", "today"];
const stripPolicy = (record) => (record ? Object.fromEntries(POLICY_FIELDS.filter((field) => Object.hasOwn(record, field)).map((field) => [field, record[field]])) : null);

/** The class's bell window right now, by the server's clock. */
async function windowNow(db, context, { classRecord, policy, nowMs }) {
  const { getSharedSetting } = require("./sharedSettings");
  const snapshot = await getSharedSetting(db, "classSchedule");
  return context.rules.passWindow({ schedule: dataOf(snapshot) || {}, period: text(classRecord.period, 40), nowValue: nowMs, timeZone: context.timeZone, policy });
}

/** The open requests of a class, in the transaction: the line and who is out, authoritative. */
async function openRequestsOf(db, transaction, classId) {
  const snapshot = await transaction.get(db.collection(COLLECTIONS.requests).where("classId", "==", classId).where("open", "==", true));
  return snapshot.docs.map((doc) => ({ id: doc.id, ref: doc.ref, data: doc.data() || {} }));
}

/**
 * The board, worked out from the open requests (design 4.2): the waiting tokens in line order, and how many are
 * out, never more than the class's maximum (the audit's F12).
 */
function boardFrom(passRules, open, { dateKey, period, maxOutAtOnce, nextSequence }) {
  const waiting = passRules.passLineOrder(open.filter((entry) => entry.data.status === "waiting").map((entry) => ({
    token: entry.data.lineToken, tier: entry.data.lineTier ?? null, requestedAtMs: msOf(entry.data.requestedAt), sequence: entry.data.sequence ?? 0,
  }))).map((entry) => entry.token);
  const out = open.filter((entry) => entry.data.status === "out" || entry.data.status === "backClaimed").length;
  return { dateKey, period, waiting, outCount: Math.min(out, maxOutAtOnce), maxOutAtOnce, nextSequence };
}

/** The ticket of a request: only what the student's screen needs, nothing that differs for a marked student (F2). */
const ticketOf = (requestId, request, status = request.status) => ({
  classId: request.classId, studentId: request.studentId, status, lineToken: request.lineToken ?? null, goAt: request.approvedAt ?? null,
});

/** A student's weekly standing in a class, settled to this week (design 4.2; #775 19.4). Teacher-only record. */
function settledStatus(passRules, stored, { weekKey, policy }) {
  const base = stored || {};
  const sameWeek = base.weekKey === weekKey;
  const status = {
    weekKey,
    usedThisWeek: sameWeek ? Number(base.usedThisWeek) || 0 : 0,
    thisWeek: sameWeek && base.thisWeek && typeof base.thisWeek === "object" ? { ...base.thisWeek } : {},
  };
  if (policy.passTiers) {
    const tiers = base.weekKey && Array.isArray(base.passes)
      ? passRules.settlePassWeeks({ weekKey: base.weekKey, passes: base.passes, usedTiersThisWeek: base.usedTiersThisWeek || [], noUpgradeThisWeek: base.noUpgradeThisWeek === true }, weekKey)
      : passRules.initialPassStatus(weekKey);
    Object.assign(status, { passes: [...tiers.passes], usedTiersThisWeek: [...tiers.usedTiersThisWeek], noUpgradeThisWeek: tiers.noUpgradeThisWeek });
  }
  return status;
}

/** Everything a student's request needs, read in the transaction. */
async function readStudentFacts(db, transaction, { studentId }) {
  const rosterRef = db.collection("grades").doc(studentId);
  const rosterSnap = await transaction.get(rosterRef);
  const rosterRow = dataOf(rosterSnap);
  if (!rosterRow) refuse("not-found", "Your class was not found. Ask your teacher in person.");
  const { classIdsOfStudent } = await import("../shared/rosterMembership.mjs");
  const classId = classIdsOfStudent(rosterRow)[0];
  if (!classId) refuse("failed-precondition", "You are not in a class yet. Ask your teacher in person.");
  const classRef = db.collection("classes").doc(classId);
  const [classSnap, policySnap, statusSnap, markSnap] = await Promise.all([
    transaction.get(classRef),
    transaction.get(db.collection(COLLECTIONS.policies).doc(classId)),
    transaction.get(db.collection(COLLECTIONS.status).doc(pairId(classId, studentId))),
    transaction.get(db.collection(COLLECTIONS.marks).doc(pairId(classId, studentId))),
  ]);
  const classRecord = dataOf(classSnap);
  if (!classRecord) refuse("not-found", "Your class was not found. Ask your teacher in person.");
  return { rosterRow, classId, classRecord, policyRecord: dataOf(policySnap), statusSnap, status: dataOf(statusSnap), marked: markSnap.exists };
}

/* ------------------------------------------------------------------ the student */

/**
 * Asks to go (`kind: 'regular'`, with `tier` when the class uses tiers) or takes an Emergency pass
 * (`kind: 'emergency'`). The server's clock decides the window. Emergency is accepted in every state the pass
 * is available in (#775 R1). A marked student goes at once, approved by the class's teacher (design 4.2).
 */
async function requestPass(db, { auth, studentId, kind = "regular", tier = null, nowMs = Date.now() }) {
  if (!["regular", "emergency"].includes(kind)) refuse("invalid-argument", "Ask to go, or choose Emergency.");
  const context = await districtContext(auth);
  const stamp = await strictStampFor(auth);
  const passRules = context.rules;
  return db.runTransaction(async (transaction) => {
    const facts = await readStudentFacts(db, transaction, { studentId });
    requireAvailable(context);
    requireOneDistrict(context, facts);
    const policy = classPolicyInForce(context, facts);
    const { classId, classRecord, marked } = facts;
    const open = await openRequestsOf(db, transaction, classId);
    if (open.some((entry) => entry.data.studentId === studentId)) refuse("already-exists", "You already have a request open.");
    const window = await windowNow(db, context, { classRecord, policy, nowMs });
    const weekKey = passRules.passWeekKey(nowMs, context.timeZone);
    const status = settledStatus(passRules, facts.status, { weekKey, policy });
    const boardRef = db.collection(COLLECTIONS.boards).doc(classId);
    const boardSnap = await transaction.get(boardRef);
    const board = dataOf(boardSnap) || {};
    const sequence = (Number(board.nextSequence) || 0) + 1;
    const requestId = newRequestId();
    const requestRef = db.collection(COLLECTIONS.requests).doc(requestId);
    const teacherEmail = text(classRecord.teacherOfRecord).toLowerCase();
    const at = iso(nowMs);
    const base = {
      classId, school: text(classRecord.school, 40), studentId, teacherEmail, dateKey: passRules.zonedDateKey(nowMs, context.timeZone),
      period: text(classRecord.period, 40), weekKey, requestedAt: at, sequence, updatedAt: at,
    };
    // Asking to go follows the window, for every student: nobody leaves before passes open (#775 20.2). Emergency
    // is never refused by it (#775 R1).
    if (kind === "regular" && !["beforeOpen", "open", "timesUnknown"].includes(window.state)) {
      refuse("failed-precondition", "Passes are not open right now. If you need to go, ask your teacher.", { restroomPassWindow: window.state });
    }
    let request;
    if (kind === "emergency" || (marked && window.state !== "beforeOpen")) {
      // Emergency, or a student marked "no limits apply" while passes are open: out at once. Never counted,
      // never a tier (#775 8, R2). A marked student who asks before passes open waits in line like anyone, and
      // their pass is never counted when it is approved.
      request = {
        ...base, kind: kind === "emergency" ? "emergency" : "regular", status: "out", open: true, lineToken: null,
        approvedAt: at, approvedBy: kind === "emergency" ? "none" : teacherEmail,
      };
      if (kind === "emergency" && policy.passTiers) status.noUpgradeThisWeek = true;
    } else if (marked) {
      request = { ...base, kind: "regular", status: "waiting", open: true, lineToken: newToken() };
    } else {
      if (policy.passTiers) {
        const chosen = tier || status.passes[0];
        const check = passRules.mayUsePass(status, chosen);
        if (!check.ok) refuse("failed-precondition", "You have no pass you can use right now. If you need to go, ask your teacher.", { restroomPassTier: check.reason });
        request = { ...base, kind: "regular", status: "waiting", open: true, lineToken: newToken(), lineTier: chosen };
      } else {
        if (passRules.weeklyLimitReached({ usedThisWeek: status.usedThisWeek, weeklyLimit: policy.weeklyLimit })) {
          refuse("failed-precondition", "You have used your passes this week. If you need to go, ask your teacher.", { restroomPassLimit: true });
        }
        request = { ...base, kind: "regular", status: "waiting", open: true, lineToken: newToken() };
      }
    }
    const opened = [...open, { id: requestId, data: request }];
    transaction.create(requestRef, stamp(requestRef, request));
    const ticketRef = db.collection(COLLECTIONS.tickets).doc(requestId);
    transaction.create(ticketRef, stamp(ticketRef, ticketOf(requestId, request)));
    const statusRef = facts.statusSnap.ref || db.collection(COLLECTIONS.status).doc(pairId(classId, studentId));
    transaction.set(statusRef, stamp(statusRef, { classId, studentId, ...status, updatedAt: at }, { stored: facts.statusSnap }));
    transaction.set(boardRef, stamp(boardRef, {
      ...boardFrom(passRules, opened, { dateKey: base.dateKey, period: base.period, maxOutAtOnce: policy.maxOutAtOnce, nextSequence: sequence }),
      updatedAt: at,
    }, { stored: boardSnap }));
    return { requestId, ticket: ticketOf(requestId, request), window: window.state };
  });
}

/**
 * The student's own open request, read in a transaction for a closing action. Closing works with the pass off:
 * it only updates (F9).
 */
async function ownOpenRequest(db, transaction, { studentId, requestId }) {
  const ref = db.collection(COLLECTIONS.requests).doc(text(requestId, 80));
  const snap = await transaction.get(ref);
  const request = dataOf(snap);
  if (!request || request.studentId !== studentId || request.open !== true) refuse("not-found", "That pass is not open.");
  return { ref, request };
}

/** A class's board, read for a closing change before anything is written (a transaction reads nothing after a write). */
const readBoard = (db, transaction, classId) => transaction.get(db.collection(COLLECTIONS.boards).doc(classId));

/** The board after a closing change, by update only (it exists while anything is open). */
function updateBoardAfter(transaction, passRules, boardSnap, { open, nowMs }) {
  if (!boardSnap.exists) return;
  const board = boardSnap.data() || {};
  transaction.update(boardSnap.ref, {
    ...boardFrom(passRules, open, { dateKey: board.dateKey ?? null, period: board.period ?? null, maxOutAtOnce: Number(board.maxOutAtOnce) || 1, nextSequence: Number(board.nextSequence) || 0 }),
    updatedAt: iso(nowMs),
  });
}

/** The student leaves the line: no reason, no mark, nothing spent (#775 S8, 20.6). Works with the pass off. */
async function leaveLine(db, { studentId, requestId, nowMs = Date.now() }) {
  const passRules = await rules();
  return db.runTransaction(async (transaction) => {
    const { ref, request } = await ownOpenRequest(db, transaction, { studentId, requestId });
    if (request.status !== "waiting") refuse("failed-precondition", "You are not in line.");
    const open = (await openRequestsOf(db, transaction, request.classId)).filter((entry) => entry.id !== ref.id);
    const boardSnap = await readBoard(db, transaction, request.classId);
    transaction.update(ref, { status: "left", open: false, updatedAt: iso(nowMs) });
    transaction.delete(db.collection(COLLECTIONS.tickets).doc(ref.id));
    updateBoardAfter(transaction, passRules, boardSnap, { open, nowMs });
    return { requestId: ref.id, status: "left" };
  });
}

/** "I'm back": the timer stops and the teacher is asked to clear the pass (#775 20.5). Works with the pass off. */
async function markBack(db, { studentId, requestId, nowMs = Date.now() }) {
  const passRules = await rules();
  return db.runTransaction(async (transaction) => {
    const { ref, request } = await ownOpenRequest(db, transaction, { studentId, requestId });
    if (request.status !== "out") refuse("failed-precondition", "You are not out on a pass.");
    const open = (await openRequestsOf(db, transaction, request.classId)).map((entry) => (entry.id === ref.id ? { ...entry, data: { ...entry.data, status: "backClaimed" } } : entry));
    const boardSnap = await readBoard(db, transaction, request.classId);
    transaction.update(ref, { status: "backClaimed", backClaimedAt: iso(nowMs), updatedAt: iso(nowMs) });
    transaction.update(db.collection(COLLECTIONS.tickets).doc(ref.id), { status: "backClaimed" });
    updateBoardAfter(transaction, passRules, boardSnap, { open, nowMs });
    return { requestId: ref.id, status: "backClaimed" };
  });
}

/**
 * The student's screen (function 1). Says whether the pass is on and which state to show, after the same
 * three-district check as a write (the audit's S1). No weekly count: when the class has a limit, what is left
 * of it; a marked student's answer is exactly an unmarked student's in a class with no limit (S2).
 */
async function studentState(db, { auth, studentId, nowMs = Date.now() }) {
  const context = await districtContext(auth);
  const passRules = context.rules;
  if (!context.availability.available) return { on: false };
  return db.runTransaction(async (transaction) => {
    const facts = await readStudentFacts(db, transaction, { studentId });
    try {
      requireOneDistrict(context, facts);
    } catch (error) {
      if (error instanceof RestroomPassRefusal) return { on: true, state: "S20", words: passRules.studentPassWords("S20") };
      throw error;
    }
    let policy;
    try {
      policy = classPolicyInForce(context, facts);
    } catch (error) {
      if (error instanceof RestroomPassRefusal) return { on: false };
      throw error;
    }
    const open = await openRequestsOf(db, transaction, facts.classId);
    const mine = open.find((entry) => entry.data.studentId === studentId) || null;
    const window = await windowNow(db, context, { classRecord: facts.classRecord, policy, nowMs });
    const board = boardFrom(passRules, open, { dateKey: null, period: null, maxOutAtOnce: policy.maxOutAtOnce, nextSequence: 0 });
    // The state and the times the student's words need (design 9, function 1; build step 3): when passes open and
    // close, when class ends, the class's no-pass minutes, and the day the next school week starts.
    const weekKey = passRules.passWeekKey(nowMs, context.timeZone);
    const answer = {
      on: true, window: window.state, opensAt: window.opensAtMs ? iso(window.opensAtMs) : null, closesAt: window.closesAtMs ? iso(window.closesAtMs) : null,
      endsAt: window.endMs ? iso(window.endMs) : null, noPassStartMinutes: policy.noPassStartMinutes, noPassEndMinutes: policy.noPassEndMinutes,
      nextWeekStarts: passRules.nextWeekKey(weekKey), waiting: board.waiting.length,
      // What the device needs to follow its own ticket and the class's line live (numbers only, never names), and
      // the server's clock, which the timer and the window's changes are worked out from.
      classId: facts.classId, at: iso(nowMs),
    };
    if (mine) {
      answer.ticket = ticketOf(mine.id, mine.data, mine.data.status);
      answer.requestId = mine.id;
      // Whether the student's own open pass is an Emergency pass, from its record, so a reload still says the
      // teacher has been told (S17, not S10). The student's own fact; the same for a marked student.
      answer.emergency = mine.data.kind === "emergency";
    }
    // A marked student's answer is exactly an unmarked student's in a class with no limit (S2): none of these.
    if (!facts.marked) {
      const status = settledStatus(passRules, facts.status, { weekKey, policy });
      if (policy.passTiers) {
        answer.passes = status.passes;
        answer.usableTiers = status.passes.filter((tier, index, list) => list.indexOf(tier) === index && passRules.mayUsePass(status, tier).ok);
      } else if (policy.weeklyLimit !== null) {
        answer.passesLeftThisWeek = Math.max(0, policy.weeklyLimit - status.usedThisWeek);
        answer.weeklyLimit = policy.weeklyLimit;
      }
    }
    return answer;
  });
}

/** The student's own passes this school year (function 5). Named fields only; identical for a marked student. */
async function myPasses(db, { auth, studentId, nowMs = Date.now() }) {
  const context = await districtContext(auth);
  const cutoffMs = context.rules.retentionCutoffMs({ keepRecords: context.rules.restroomPassSettings(context.settings).keepRecords, nowValue: nowMs, timeZone: context.timeZone });
  const snapshot = await db.collection(COLLECTIONS.requests).where("district", "==", context.district).where("studentId", "==", studentId).get();
  return snapshot.docs.map((doc) => doc.data() || {})
    .filter((pass) => pass.approvedAt && msOf(pass.requestedAt) >= cutoffMs)
    .sort((left, right) => msOf(right.approvedAt) - msOf(left.approvedAt))
    .map((pass) => ({
      date: pass.dateKey, period: pass.period, start: pass.approvedAt, end: pass.backClaimedAt ?? pass.clearedAt ?? null,
      minutes: Number.isFinite(pass.outSeconds) ? Math.round(pass.outSeconds / 60) : null, emergency: pass.kind === "emergency",
    }));
}

/* ------------------------------------------------------------------ the teacher */

/** The class and its teacher check: only the class's current teacher (design 7.1). */
async function readClassForTeacher(db, transaction, { classId, teacherEmail }) {
  const classRef = db.collection("classes").doc(text(classId, 120));
  const classSnap = transaction ? await transaction.get(classRef) : await classRef.get();
  const classRecord = dataOf(classSnap);
  if (!classRecord) refuse("not-found", "That class was not found.");
  if (!teacherEmail || text(classRecord.teacherOfRecord).toLowerCase() !== teacherEmail) refuse("permission-denied", "Only this class's teacher can do that.");
  return { classRef, classRecord, classId: classRef.id };
}

const CLOSING_ACTIONS = Object.freeze(["back", "clear", "notBackYet"]);
const STARTING_ACTIONS = Object.freeze(["approve", "notNow", "clearAndApproveNext", "givePass"]);
const DECIDE_ACTIONS = Object.freeze([...CLOSING_ACTIONS, ...STARTING_ACTIONS]);

/** Closes an out (or back-claimed) pass: the student's own press is the time back, when there is one (#775 22). */
function closedPass(request, { teacherEmail, nowMs, byTeacherNow }) {
  const backAt = byTeacherNow ? iso(nowMs) : request.backClaimedAt ?? iso(nowMs);
  const outSeconds = Math.max(0, Math.round((msOf(backAt) - msOf(request.approvedAt)) / 1000));
  return { status: "back", open: false, backClaimedAt: backAt, clearedAt: iso(nowMs), clearedBy: teacherEmail, outSeconds, updatedAt: iso(nowMs) };
}

/**
 * The teacher's decisions (function 6). Closing actions (Back, Clear, Not back yet) work with the pass off and
 * only update. The rest start something and refuse unless the pass is available and the districts agree.
 */
async function decide(db, { auth, teacherEmail, action, classId, requestId = null, studentId = null, approveOverMax = false, countToLimit = false, nowMs = Date.now() }) {
  if (!DECIDE_ACTIONS.includes(action)) refuse("invalid-argument", "Choose what to do with the pass.");
  const starting = STARTING_ACTIONS.includes(action);
  const context = starting ? await districtContext(auth) : null;
  const stamp = starting ? await strictStampFor(auth) : null;
  const passRules = await rules();
  return db.runTransaction(async (transaction) => {
    const { classRecord, classId: cls } = await readClassForTeacher(db, transaction, { classId, teacherEmail });
    let open = await openRequestsOf(db, transaction, cls);
    const find = (id) => open.find((entry) => entry.id === text(id, 80));
    const at = iso(nowMs);
    const results = [];
    if (CLOSING_ACTIONS.includes(action)) {
      const entry = find(requestId);
      if (!entry || !["out", "backClaimed"].includes(entry.data.status)) refuse("not-found", "That pass is not out.");
      const boardSnap = await readBoard(db, transaction, cls);
      if (action === "notBackYet") {
        if (entry.data.status !== "backClaimed") refuse("failed-precondition", "That student has not pressed I'm back.");
        transaction.update(entry.ref, { status: "out", backClaimedAt: null, updatedAt: at });
        transaction.update(db.collection(COLLECTIONS.tickets).doc(entry.id), { status: "out" });
        entry.data = { ...entry.data, status: "out" };
      } else {
        transaction.update(entry.ref, closedPass(entry.data, { teacherEmail, nowMs, byTeacherNow: action === "back" && entry.data.status === "out" }));
        transaction.delete(db.collection(COLLECTIONS.tickets).doc(entry.id));
        open = open.filter((candidate) => candidate.id !== entry.id);
      }
      updateBoardAfter(transaction, passRules, boardSnap, { open, nowMs });
      return { action, requestId: entry.id };
    }

    // Everything below starts something: the pass must be available, and the three districts one.
    requireAvailable(context);
    const policyRecord = dataOf(await transaction.get(db.collection(COLLECTIONS.policies).doc(cls)));
    const policy = classPolicyInForce(context, { classRecord, policyRecord });
    const boardRef = db.collection(COLLECTIONS.boards).doc(cls);
    const boardSnap = await transaction.get(boardRef);
    const board = dataOf(boardSnap) || {};
    const weekKey = passRules.passWeekKey(nowMs, context.timeZone);
    let sequence = Number(board.nextSequence) || 0;
    const outNow = () => open.filter((entry) => entry.data.status === "out").length;
    const readStudent = async (sid) => {
      const rosterRow = dataOf(await transaction.get(db.collection("grades").doc(sid)));
      requireOneDistrict(context, { classRecord, rosterRow });
      const statusRef = db.collection(COLLECTIONS.status).doc(pairId(cls, sid));
      const statusSnap = await transaction.get(statusRef);
      const marked = (await transaction.get(db.collection(COLLECTIONS.marks).doc(pairId(cls, sid)))).exists;
      return { rosterRow, statusRef, statusSnap, marked, status: settledStatus(passRules, dataOf(statusSnap), { weekKey, policy }) };
    };
    // Approving reads first and writes after (a transaction reads nothing once it has written): planApprove
    // reads and checks, applyApprove writes.
    const planApprove = async (entry) => {
      if (entry.data.status !== "waiting") refuse("failed-precondition", "That student is not waiting.");
      if (outNow() >= policy.maxOutAtOnce && !approveOverMax) {
        refuse("failed-precondition", `${outNow()} already out. Approve anyway?`, { restroomPassOverMax: outNow() });
      }
      const window = await windowNow(db, context, { classRecord, policy, nowMs });
      if (!["open", "timesUnknown"].includes(window.state)) refuse("failed-precondition", "Passes are not open now.", { restroomPassWindow: window.state });
      return readStudent(entry.data.studentId);
    };
    const applyApprove = (entry, student) => {
      const update = { status: "out", approvedAt: at, approvedBy: teacherEmail, updatedAt: at };
      const record = { ...student.status, thisWeek: { ...student.status.thisWeek } };
      // A pass is spent only here, on Approve (#775 20.6), and checked again: two may have asked on one pass.
      if (!student.marked) {
        if (policy.passTiers) {
          const spent = passRules.spendPass(record, entry.data.lineTier);
          Object.assign(record, { passes: [...spent.passes], usedTiersThisWeek: [...spent.usedTiersThisWeek] });
          record.thisWeek[entry.id] = { ...record.thisWeek[entry.id], counted: true, tier: entry.data.lineTier };
        } else {
          if (passRules.weeklyLimitReached({ usedThisWeek: record.usedThisWeek, weeklyLimit: policy.weeklyLimit })) {
            refuse("failed-precondition", "That student has used this week's passes.", { restroomPassLimit: true });
          }
          record.usedThisWeek += 1;
          record.thisWeek[entry.id] = { ...record.thisWeek[entry.id], counted: true };
        }
      }
      transaction.update(entry.ref, update);
      transaction.update(db.collection(COLLECTIONS.tickets).doc(entry.id), { status: "out", goAt: at });
      transaction.set(student.statusRef, stamp(student.statusRef, { classId: cls, studentId: entry.data.studentId, ...record, updatedAt: at }, { stored: student.statusSnap }));
      entry.data = { ...entry.data, ...update };
      results.push(entry.id);
    };

    if (action === "approve") {
      const entry = find(requestId);
      if (!entry) refuse("not-found", "That request is not open.");
      applyApprove(entry, await planApprove(entry));
    } else if (action === "notNow") {
      const entry = find(requestId);
      if (!entry || entry.data.status !== "waiting") refuse("not-found", "That student is not waiting.");
      const student = await readStudent(entry.data.studentId);
      const thisWeek = { ...student.status.thisWeek, [entry.id]: { ...student.status.thisWeek[entry.id], notNow: ((student.status.thisWeek[entry.id] || {}).notNow || 0) + 1 } };
      transaction.update(db.collection(COLLECTIONS.tickets).doc(entry.id), { status: "notNow" });
      transaction.set(student.statusRef, stamp(student.statusRef, { classId: cls, studentId: entry.data.studentId, ...student.status, thisWeek, updatedAt: at }, { stored: student.statusSnap }));
      results.push(entry.id);
    } else if (action === "clearAndApproveNext") {
      const entry = find(requestId);
      if (!entry || entry.data.status !== "backClaimed") refuse("not-found", "That student has not pressed I'm back.");
      open = open.filter((candidate) => candidate.id !== entry.id);
      const first = passRules.passLineOrder(open.filter((candidate) => candidate.data.status === "waiting").map((candidate) => ({ id: candidate.id, tier: candidate.data.lineTier ?? null, requestedAtMs: msOf(candidate.data.requestedAt), sequence: candidate.data.sequence ?? 0 })))[0];
      // The entry itself, not the line's copy of it, so the board below sees it approved.
      const next = first ? open.find((candidate) => candidate.id === first.id) : null;
      const nextStudent = next ? await planApprove(next) : null;
      transaction.update(entry.ref, closedPass(entry.data, { teacherEmail, nowMs, byTeacherNow: false }));
      transaction.delete(db.collection(COLLECTIONS.tickets).doc(entry.id));
      results.push(entry.id);
      if (next) applyApprove(next, nextStudent);
    } else if (action === "givePass") {
      // An in-person ask, recorded: never blocked by the window, the limit or a pause (#775 5). Counts only when chosen.
      const sid = text(studentId, 120);
      if (!sid) refuse("invalid-argument", "Choose the student.");
      if (open.some((entry) => entry.data.studentId === sid)) refuse("already-exists", "That student already has a pass open.");
      const student = await readStudent(sid);
      if (student.rosterRow?.classId !== cls) refuse("not-found", "That student is not in this class.");
      sequence += 1;
      const requestId2 = newRequestId();
      const ref = db.collection(COLLECTIONS.requests).doc(requestId2);
      const request = {
        classId: cls, school: text(classRecord.school, 40), studentId: sid, teacherEmail, dateKey: passRules.zonedDateKey(nowMs, context.timeZone),
        period: text(classRecord.period, 40), weekKey, requestedAt: at, sequence, updatedAt: at, kind: "teacherGiven", status: "out", open: true,
        lineToken: null, approvedAt: at, approvedBy: teacherEmail,
      };
      const record = { ...student.status, thisWeek: { ...student.status.thisWeek } };
      if (countToLimit === true && !student.marked) {
        if (policy.passTiers && record.passes?.length) {
          const lowest = [...record.passes].sort((left, right) => passRules.PASS_TIERS.indexOf(left) - passRules.PASS_TIERS.indexOf(right))[0];
          const spent = passRules.spendPass({ ...record, usedTiersThisWeek: [] }, lowest);
          Object.assign(record, { passes: [...spent.passes], usedTiersThisWeek: [...record.usedTiersThisWeek, lowest] });
          record.thisWeek[requestId2] = { counted: true, tier: lowest };
        } else if (!policy.passTiers) {
          record.usedThisWeek += 1;
          record.thisWeek[requestId2] = { counted: true };
        }
      }
      transaction.create(ref, stamp(ref, request));
      const ticketRef = db.collection(COLLECTIONS.tickets).doc(requestId2);
      transaction.create(ticketRef, stamp(ticketRef, ticketOf(requestId2, request)));
      transaction.set(student.statusRef, stamp(student.statusRef, { classId: cls, studentId: sid, ...record, updatedAt: at }, { stored: student.statusSnap }));
      open = [...open, { id: requestId2, ref, data: request }];
      results.push(requestId2);
    }
    transaction.set(boardRef, stamp(boardRef, {
      ...boardFrom(passRules, open, { dateKey: passRules.zonedDateKey(nowMs, context.timeZone), period: text(classRecord.period, 40), maxOutAtOnce: policy.maxOutAtOnce, nextSequence: sequence }),
      updatedAt: at,
    }, { stored: boardSnap }));
    return { action, requestIds: results };
  });
}

/** One class's settings (function 7), within the district's bounds; the teacher of the class only. */
async function saveClassPolicy(db, { auth, teacherEmail, classId, policy = {}, nowMs = Date.now() }) {
  const context = await districtContext(auth);
  const stamp = await strictStampFor(auth);
  return db.runTransaction(async (transaction) => {
    const { classRecord, classId: cls } = await readClassForTeacher(db, transaction, { classId, teacherEmail });
    requireAvailable(context);
    // Only once the pass is available: a district setting that fails its full check makes it unavailable, and is
    // never read here (audit two's X1). Nothing is written before this.
    const problems = context.rules.classPolicyProblems(policy, context.settings);
    if (problems.length) refuse("invalid-argument", problems.join(" "));
    if (context.district !== classRecord.district) refuse("failed-precondition", "This class cannot use the restroom pass yet.", { restroomPassDistrictsDiffer: true });
    const ref = db.collection(COLLECTIONS.policies).doc(cls);
    const snap = await transaction.get(ref);
    const record = { classId: cls, school: text(classRecord.school, 40), ...stripPolicy(policy), updatedAt: iso(nowMs), updatedBy: teacherEmail };
    transaction.set(ref, stamp(ref, record, { stored: snap }));
    return { classId: cls, policy: stripPolicy(record) };
  });
}

/**
 * A student's standing (function 8): set, confirm or remove "no limits apply" (no reason, ever), or remove a pass
 * recorded by mistake, with the weekly count put right.
 */
async function setStudentStatus(db, { auth, teacherEmail, classId, studentId, action, requestId = null, nowMs = Date.now() }) {
  if (!["mark", "confirmMark", "unmark", "removeRecord"].includes(action)) refuse("invalid-argument", "Choose what to change.");
  const context = await districtContext(auth);
  const stamp = await strictStampFor(auth);
  return db.runTransaction(async (transaction) => {
    const { classRecord, classId: cls } = await readClassForTeacher(db, transaction, { classId, teacherEmail });
    const sid = text(studentId, 120);
    const rosterRow = dataOf(await transaction.get(db.collection("grades").doc(sid)));
    if (!rosterRow || rosterRow.classId !== cls) refuse("not-found", "That student is not in this class.");
    const markRef = db.collection(COLLECTIONS.marks).doc(pairId(cls, sid));
    const at = iso(nowMs);
    if (action === "unmark") {
      transaction.delete(markRef);
      return { action };
    }
    requireAvailable(context);
    requireOneDistrict(context, { classRecord, rosterRow });
    if (action === "mark" || action === "confirmMark") {
      const markSnap = await transaction.get(markRef);
      const year = markSchoolYear(context, nowMs);
      transaction.set(markRef, stamp(markRef, {
        classId: cls, studentId: sid, setAt: markSnap.exists ? markSnap.data().setAt : at, setBy: markSnap.exists ? markSnap.data().setBy : teacherEmail,
        confirmedForYear: year, flaggedNotInClassAt: null,
      }, { stored: markSnap }));
      return { action };
    }
    // removeRecord: a pass made by mistake is deleted, not hidden, and its count given back.
    const ref = db.collection(COLLECTIONS.requests).doc(text(requestId, 80));
    const snap = await transaction.get(ref);
    const request = dataOf(snap);
    if (!request || request.classId !== cls || request.studentId !== sid) refuse("not-found", "That pass was not found.");
    if (request.open) refuse("failed-precondition", "Close the pass first.");
    const statusRef = db.collection(COLLECTIONS.status).doc(pairId(cls, sid));
    const statusSnap = await transaction.get(statusRef);
    const status = dataOf(statusSnap);
    transaction.delete(ref);
    if (status && status.thisWeek && status.thisWeek[ref.id]) {
      const { [ref.id]: removed, ...rest } = status.thisWeek;
      const update = { thisWeek: rest, updatedAt: at };
      if (removed.counted && removed.tier && Array.isArray(status.passes)) {
        update.passes = [...status.passes, removed.tier].slice(0, 2);
        update.usedTiersThisWeek = (status.usedTiersThisWeek || []).filter((tier, index, list) => index !== list.indexOf(removed.tier));
      } else if (removed.counted) update.usedThisWeek = Math.max(0, (Number(status.usedThisWeek) || 0) - 1);
      transaction.update(statusRef, update);
    }
    return { action, requestId: ref.id };
  });
}

/**
 * One class's pass history (function 9): the passes taken under the caller as the class's teacher (design 7.1,
 * the audit's F6), or a class an administrator shared with them until a date (7.3). Named fields only: never
 * the mark, the count or the tier.
 */
async function classPasses(db, { auth, teacherEmail, classId, nowMs = Date.now() }) {
  const context = await districtContext(auth);
  const cls = text(classId, 120);
  const classSnap = await db.collection("classes").doc(cls).get();
  const classRecord = dataOf(classSnap);
  if (!classRecord) refuse("not-found", "That class was not found.");
  const isTeacher = text(classRecord.teacherOfRecord).toLowerCase() === teacherEmail;
  let shared = false;
  if (!isTeacher) {
    const shares = await db.collection(COLLECTIONS.shares).where("district", "==", context.district).where("classId", "==", cls).where("teacherEmail", "==", teacherEmail).get();
    const today = context.rules.zonedDateKey(nowMs, context.timeZone);
    shared = shares.docs.some((doc) => { const share = doc.data() || {}; return !share.endedAt && text(share.endsOn, 10) >= today; });
    if (!shared) refuse("permission-denied", "Only this class's teacher, or a teacher it is shared with, can see its passes.");
  }
  const cutoffMs = context.rules.retentionCutoffMs({ keepRecords: context.rules.restroomPassSettings(context.settings).keepRecords, nowValue: nowMs, timeZone: context.timeZone });
  let query = db.collection(COLLECTIONS.requests).where("district", "==", context.district).where("classId", "==", cls);
  if (!shared) query = query.where("teacherEmail", "==", teacherEmail);
  const snapshot = await query.get();
  const rosterNames = new Map();
  const passes = snapshot.docs.map((doc) => doc.data() || {}).filter((pass) => pass.approvedAt && msOf(pass.requestedAt) >= cutoffMs);
  const ids = [...new Set(passes.map((pass) => pass.studentId))];
  if (ids.length) {
    // The name as every teacher screen shows it (functions/shared/studentIdentity.mjs): the roster row's first and
    // last name, its display name, or the other sources that helper knows (audit two, finding B).
    const { resolveStudentIdentity } = await import("../shared/studentIdentity.mjs");
    const rows = await db.getAll(...ids.map((id) => db.collection("grades").doc(id)));
    rows.forEach((row) => rosterNames.set(row.id, row.exists ? resolveStudentIdentity({ ...(row.data() || {}), studentId: row.id }).displayName : ""));
  }
  return {
    shared,
    passes: passes.sort((left, right) => msOf(right.approvedAt) - msOf(left.approvedAt)).map((pass) => ({
      studentName: rosterNames.get(pass.studentId) || "", date: pass.dateKey, period: pass.period, start: pass.approvedAt,
      end: pass.backClaimedAt ?? pass.clearedAt ?? null, minutes: Number.isFinite(pass.outSeconds) ? Math.round(pass.outSeconds / 60) : null,
      kind: pass.kind === "emergency" ? "emergency" : "pass",
    })),
  };
}

/**
 * The school year a "no limits apply" mark is confirmed for (design 8.2): the date the district's current year of
 * records began, by its own retention setting and time zone. The mark's confirmMark writes it; the teacher's answer
 * names it (T4, the owner's yes of 2026-12-18), so "Still applies?" asks the same question the server answers.
 */
function markSchoolYear(context, nowMs) {
  const passRules = context.rules;
  return new Date(passRules.retentionCutoffMs({ keepRecords: passRules.restroomPassSettings(context.settings).keepRecords, nowValue: nowMs, timeZone: context.timeZone })).toISOString().slice(0, 10);
}

/**
 * What a class's teacher may know of the district's pass rules (T2, the owner's yes of 2026-12-18): whether a weekly
 * limit and passes (tiers) are allowed, the bounds of each number a class may choose, and the district's no-pass
 * minutes and periods. The district's setting only; nothing of any student.
 */
function allowedFor(context) {
  const passRules = context.rules;
  const district = passRules.restroomPassSettings(context.settings);
  const bound = (key) => [...passRules.RESTROOM_PASS_BOUNDS[key]];
  return {
    weeklyLimitAllowed: district.weeklyLimitAllowed === true,
    passTiersAllowed: district.passTiersAllowed === true,
    bounds: { weeklyLimit: bound("weeklyLimit"), maxOutAtOnce: bound("maxOutAtOnce"), reminderMinutes: bound("reminderMinutes"), longAbsenceMinutes: bound("longAbsenceMinutes") },
    noPassStartMinutes: district.noPassStartMinutes,
    noPassEndMinutes: district.noPassEndMinutes,
    noPassPeriods: [...district.noPassPeriods],
  };
}

const NOT_THIS_SCHOOL = "The restroom pass is not on for this school.";
const CHOOSE_AGAIN = "The district's pass rules changed. Choose this class's settings again to turn it on.";

/**
 * One of the teacher's own classes (T1 and T2): whether the pass is on for it (`enabled`, exactly
 * restroomPassOnForClass), whether it may be turned on (the district's school list), one plain sentence when not,
 * and its settings in force, in exactly the fields saveRestroomPassClassPolicy accepts, so saving them back is
 * never refused. A stored setting the district's rules no longer allow reads as the district's own values, off.
 */
function classStateOf(context, { classId, classRecord, policyRecord }) {
  const passRules = context.rules;
  const stored = stripPolicy(policyRecord);
  const fits = passRules.classPolicyProblems(stored, context.settings).length === 0;
  const mayTurnOn = passRules.schoolHasRestroomPass(context.settings, classRecord.school);
  const enabled = passRules.restroomPassOnForClass({
    features: context.features, tenancy: { stampNewWrites: true, claimRequired: true }, settings: context.settings, classRecord, classPolicy: stored,
  });
  const resolved = passRules.resolveRestroomPassPolicy({ settings: context.settings, classPolicy: fits ? stored : null });
  const policy = Object.fromEntries(POLICY_FIELDS.map((field) => [field, resolved[field]]));
  let why = null;
  if (!mayTurnOn) why = NOT_THIS_SCHOOL;
  else if (!fits) why = CHOOSE_AGAIN;
  return { classId, enabled, mayTurnOn, why, policy };
}

/**
 * The teacher's answer (function 1). Off (the district's pass unavailable, or none of the teacher's own classes may
 * be turned on): exactly today's { on: false, classes: [] }. Otherwise, the owner's yes of 2026-12-18 (T1 to T4):
 *   classes       the ids of the classes with the pass on, as before
 *   classStates   T1 and T2, one per class whose teacher of record is the caller, in the caller's own district only
 *   allowed       T2, the district's pass rules
 *   at            T3, the server's time, so the strip's clock is the server's
 *   schoolYear    T4, the marks' school year, only with a class on
 * Nothing of any student, and nothing of a class in another district.
 */
async function teacherState(db, { auth, teacherEmail, nowMs = Date.now() }) {
  const context = await districtContext(auth);
  if (!context.availability.available) return { on: false, classes: [] };
  const snapshot = await db.collection("classes").where("teacherOfRecord", "==", teacherEmail).get();
  // Only the caller's own district's classes: a class carrying another district (or none) is never named.
  const own = snapshot.docs.filter((doc) => (doc.data() || {}).district === context.district);
  const policies = own.length ? await db.getAll(...own.map((doc) => db.collection(COLLECTIONS.policies).doc(doc.id))) : [];
  const classStates = own.map((doc, index) => classStateOf(context, { classId: doc.id, classRecord: doc.data() || {}, policyRecord: dataOf(policies[index]) }));
  if (!classStates.some((state) => state.mayTurnOn)) return { on: false, classes: [] };
  const on = classStates.filter((state) => state.enabled).map((state) => state.classId);
  const answer = { on: on.length > 0, classes: on, classStates, allowed: allowedFor(context), at: iso(nowMs) };
  // T4: the school year the marks are confirmed for, so the strip can ask "Still applies?"; only with a class on.
  if (on.length) answer.schoolYear = markSchoolYear(context, nowMs);
  return answer;
}

/* ---------------------------------------------------------------- the nightly job */

const BATCH = 400;

/** Deletes every document a query finds, in batches, and answers how many. */
async function deleteAll(db, query) {
  let deleted = 0;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await query.limit(BATCH).get();
    if (snapshot.empty) return deleted;
    const batch = db.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
    deleted += snapshot.size;
    if (snapshot.size < BATCH) return deleted;
  }
}

/**
 * One district's night (function 10, design 8.2). Every query names the district. Closing runs where anything is
 * open; deleting by retention runs whether or not the pass, or stamping, is on. Marks are never deleted by the
 * calendar: one whose student has been out of its class for 14 days is.
 */
async function tidyDistrict(db, { district, nowMs = Date.now() }) {
  const passRules = await rules();
  const profile = (await tenancy()).districtProfileOf(district);
  const settings = passRules.restroomPassSettings(profile.settings.restroomPass ?? null);
  const timeZone = profile.settings.timeZone;
  const today = passRules.zonedDateKey(nowMs, timeZone);
  const at = iso(nowMs);
  const report = { district, closed: 0, deleted: { requests: 0, status: 0, shares: 0 }, marksFlagged: 0, marksDeleted: 0 };

  // 1. Close: anything still open from an earlier day (#775 7.4, 20.5). Updates only.
  const open = await db.collection(COLLECTIONS.requests).where("district", "==", district).where("open", "==", true).get();
  const boards = new Set();
  for (const doc of open.docs) {
    const request = doc.data() || {};
    if (request.dateKey === today) continue;
    const update = request.status === "waiting" ? { status: "closedAtBell", open: false, updatedAt: at }
      : request.status === "backClaimed" ? { ...closedPass(request, { teacherEmail: "none", nowMs, byTeacherNow: false }), notCleared: true }
        : { status: "notMarkedBack", open: false, updatedAt: at };
    if (request.status !== "waiting" && request.status !== "backClaimed") delete update.outSeconds;
    // eslint-disable-next-line no-await-in-loop
    await doc.ref.update(update);
    // eslint-disable-next-line no-await-in-loop
    await db.collection(COLLECTIONS.tickets).doc(doc.id).delete();
    boards.add(request.classId);
    report.closed += 1;
  }
  for (const classId of boards) {
    const boardRef = db.collection(COLLECTIONS.boards).doc(classId);
    // eslint-disable-next-line no-await-in-loop
    const board = await boardRef.get();
    // eslint-disable-next-line no-await-in-loop
    if (board.exists) await boardRef.update({ waiting: [], outCount: 0, updatedAt: at });
  }

  // 2. Shares past their end date are ended.
  const shares = await db.collection(COLLECTIONS.shares).where("district", "==", district).get();
  for (const doc of shares.docs) {
    const share = doc.data() || {};
    if (!share.endedAt && text(share.endsOn, 10) < today) {
      // eslint-disable-next-line no-await-in-loop
      await doc.ref.update({ endedAt: at, endedBy: "endsOn" });
    }
  }

  // 3. Marks: flagged, never deleted on one night's mismatch (the audit's S3); deleted after 14 days out of the class.
  const { classIdsOfStudent } = await import("../shared/rosterMembership.mjs");
  const marks = await db.collection(COLLECTIONS.marks).where("district", "==", district).get();
  for (const doc of marks.docs) {
    const mark = doc.data() || {};
    // eslint-disable-next-line no-await-in-loop
    const [roster, classSnap] = await db.getAll(db.collection("grades").doc(mark.studentId), db.collection("classes").doc(mark.classId));
    if (!classSnap.exists) {
      // eslint-disable-next-line no-await-in-loop
      await doc.ref.delete();
      report.marksDeleted += 1;
      continue;
    }
    const inClass = roster.exists && classIdsOfStudent(roster.data() || {}).includes(mark.classId);
    if (inClass) {
      // eslint-disable-next-line no-await-in-loop
      if (mark.flaggedNotInClassAt) await doc.ref.update({ flaggedNotInClassAt: null });
    } else if (!mark.flaggedNotInClassAt) {
      // eslint-disable-next-line no-await-in-loop
      await doc.ref.update({ flaggedNotInClassAt: at });
      report.marksFlagged += 1;
    } else if (nowMs - msOf(mark.flaggedNotInClassAt) >= MARK_GRACE_DAYS * 86400000) {
      // eslint-disable-next-line no-await-in-loop
      await doc.ref.delete();
      report.marksDeleted += 1;
    }
  }

  // 4. Retention, whether or not the pass is on (the audit's F4): every pass record that started before tonight's cut-off.
  const cutoff = iso(passRules.retentionCutoffMs({ keepRecords: settings.keepRecords, nowValue: nowMs, timeZone }));
  report.deleted.requests = await deleteAll(db, db.collection(COLLECTIONS.requests).where("district", "==", district).where("requestedAt", "<", cutoff));
  report.deleted.status = await deleteAll(db, db.collection(COLLECTIONS.status).where("district", "==", district).where("updatedAt", "<", cutoff));
  report.deleted.shares = await deleteAll(db, db.collection(COLLECTIONS.shares).where("district", "==", district).where("grantedAt", "<", cutoff));
  return report;
}

/**
 * The night of the district this pass of the job runs for, as withEachDistrict runs it (its request): never the
 * current district by default (the audit's S5).
 */
async function tidyThisDistrictsPass(db, { nowMs = Date.now() } = {}) {
  const district = require("./districtRequest").currentDistrictRequest()?.district;
  if (!district) throw new Error("tidyRestroomPasses runs only as one district's pass of the job.");
  return tidyDistrict(db, { district, nowMs });
}

/** How long a mark whose student has left its class is kept, flagged for its teacher (the audit's S3). */
const MARK_GRACE_DAYS = 14;

module.exports = {
  CLOSING_ACTIONS,
  COLLECTIONS,
  DECIDE_ACTIONS,
  MARK_GRACE_DAYS,
  RestroomPassRefusal,
  STARTING_ACTIONS,
  classPasses,
  decide,
  leaveLine,
  markBack,
  myPasses,
  requestPass,
  saveClassPolicy,
  setStudentStatus,
  strictStampFor,
  studentState,
  teacherState,
  tidyDistrict,
  tidyThisDistrictsPass,
};
