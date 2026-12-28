"use strict";

/**
 * THE REQUEST WRAPPER: WHOSE REQUEST IS RUNNING (priorities item 11, step 1,
 * second half; docs/plans/2026-12-10-district-server-enforcement-design.md;
 * the scheduled jobs design depends on it).
 *
 * Which functions are wrapped is listed, by name, in
 * tests/platform/districtRequestCoverage.test.mjs. It does not install the
 * guard (functions/lib/districtGuard.js; nothing under functions/ calls
 * installDistrictGuard, a test holds that): requiring this file loads the
 * guard module and its AsyncLocalStorage, and patches nothing. It only runs a
 * handler inside the guard's request context, so that whatever runs under it
 * can ask whose request it is.
 *
 * IT NEVER REFUSES ANYONE (the lead, 2026-12-10). A sign-in naming a district
 * the platform does not have runs the handler with district null and
 * unknownDistrict true; each function's own checks then decide exactly as
 * they did before it was wrapped, in the same order, with the same messages.
 * Refusing here is a later step of its own, a named behaviour change released
 * alone: today a function that never reads the district (platformBuildInfo,
 * reportClientCrashes, managePlatformHealthReporting) accepts such a sign-in,
 * and one that does refuses it after its own role check.
 *
 * ONE EXCEPTION, BEHIND A SWITCH THAT IS OFF: with refuseInactiveDistrict on,
 * a caller whose district's record says it is not active (being set up,
 * suspended, ended) is refused before the handler runs (gap 12;
 * refuseInactiveDistrictOf below). Off: nothing is read and nothing refused.
 *
 * A SECOND ONE, BEHIND ITS OWN SWITCH (functions/lib/maintenance.js
 * holdWhileClosed, off): while MathMaster is closed for maintenance a callable
 * is refused as "unavailable" and a scheduled job returns without working. A
 * document trigger never is. Off: nothing is read and nothing awaited.
 *
 *   withCallerDistrict(name, handler)                  a callable (onCall): the caller's district
 *   withRecordDistrict(name, handler)                  a document trigger: the record's district
 *   withEachDistrict(name, listDistricts, handler)     a scheduled job: once per district, in turn
 *   currentDistrictRequest()                           { district, name, unknownDistrict } of the request now running, or null
 *
 * Each wrapper returns a handler of the same signature that settles with the
 * handler's own result, or rejects with the handler's own error object. A
 * handler that returns a plain value is answered with a promise of it:
 * firebase-functions awaits what every v2 onCall, onSchedule and onDocument
 * handler returns, so that changes nothing they do.
 */

const logger = require("firebase-functions/logger");
const { HttpsError } = require("firebase-functions/v2/https");
const { runWithDistrictRequest, currentRequestIdentity, currentRequestOwnAnswer, settleRequestDistrict } = require("./districtGuard");
const { recordRefusedPass, recordedPass } = require("./scheduledRunRecord");
const { holdIsOn, jobIsHeld, refuseWhileClosed } = require("./maintenance");

const {
  DISTRICTS_UNAVAILABLE, RECORDS_UNAVAILABLE, isDocumentPath, namesNone, onlyKnownDistrict, programDistrictIds, standInActiveRecordIdsForTest, standInProgramDistrictIdsForTest, unlabelledClassDistrict,
} = require("./oneKnownDistrict");
const { isHeldToItsDistrict, refuseAnotherDistrictsRecords } = require("./administratorDistrict");

const DISTRICT_FIELD = "district";
let platformRolesModule = null;
const loadPlatformRoles = async () => {
  if (!platformRolesModule) platformRolesModule = await import("../shared/platformRoles.mjs");
  return platformRolesModule;
};
let tenancy = null;
let profiles = null;
const loadTenancyAndOneKnown = async () => {
  if (!tenancy) {
    tenancy = await import("../shared/districtTenancy.mjs");
    // requestDistrict() reads the request this wrapper keeps. Every wrapper loads this before its
    // handler runs, so inside any wrapped request requestDistrict() can find it.
    tenancy.useRequestContextForDistrict(currentRequestIdentity, currentRequestOwnAnswer);
  }
  // Switch off: nothing is read, required or awaited here.
  if (tenancy.districtTenancy().knownDistrictsFromRecords) await refreshKnownDistricts(tenancy);
  // claimRequired on (release R5): no label is the one known district's while exactly one is known (the integrator's
  // ruling of 2026-12-27). Every wrapper comes through here before it decides anything, so callerDistrictId and
  // accountDistrictId, which cannot wait, find the answer handed in. Read as R2 reads it (onlyKnownDistrict: the
  // program's list and the active records, kept a minute). A read that fails is never "one": it is handed in as
  // not known, and only a decision that needs it (no label) answers "try again"; a caller or a record that
  // carries its label is served as before. Switch off: nothing is read here.
  let known = null;
  if (tenancy.districtTenancy().claimRequired) {
    try {
      known = { district: await onlyKnownDistrict(tenancy, RECORDS_UNAVAILABLE), unavailable: null };
    } catch (error) {
      if (!(error instanceof HttpsError)) throw error;
      known = { district: null, unavailable: error.message };
    }
    tenancy.setOnlyKnownDistrict(known.district, { unavailable: known.unavailable });
  }
  return { tenancy, known };
};
/** The tenancy module, loaded, with the one known district handed in (claimRequired on). */
const loadTenancy = async () => (await loadTenancyAndOneKnown()).tenancy;

/**
 * THE DISTRICTS KNOWN FROM THEIR RECORDS (piece 5 of
 * docs/plans/2026-12-11-callers-district-design.md), with
 * knownDistrictsFromRecords on: before each wrapped request decides anything,
 * the active records' profiles (functions/lib/districtRecords.js, which keeps
 * its answer a minute per server instance) are handed to districtProfileOf.
 * A read that fails keeps the last answer this instance had, and is logged; an
 * instance that has never read one knows only the checked-in list, so a
 * district from a record is refused rather than read as another.
 */
let readActiveDistrictProfiles = async () => require("./districtRecords").activeDistrictProfiles();
async function refreshKnownDistricts(loaded) {
  try {
    loaded.setDistrictRecordProfiles(await readActiveDistrictProfiles());
  } catch (error) {
    logger.warn("District records could not be read; the districts known before are kept.", { message: String(error?.message ?? error).slice(0, 300) });
  }
}

/** TESTS ONLY: read the active records' profiles with `reader()` (and forget the last answer) until the returned function is called. */
function standInDistrictRecordProfilesForTest(reader) {
  const original = readActiveDistrictProfiles;
  readActiveDistrictProfiles = reader;
  if (tenancy) tenancy.setDistrictRecordProfiles(null);
  return () => {
    readActiveDistrictProfiles = original;
    if (tenancy) tenancy.setDistrictRecordProfiles(null);
  };
}
const loadProfiles = async () => {
  if (!profiles) profiles = await import("../shared/districtProfile.mjs");
  return profiles;
};

/** The request now running, as { district, name, unknownDistrict }, or null outside one. */
function currentDistrictRequest() {
  return currentRequestIdentity();
}

/**
 * A callable's handler, run as a request of its caller's district. No
 * sign-in: the district is null (several callables run before sign-in; the
 * handler's own checks still decide). A sign-in whose district cannot be
 * worked out (it names a district the platform does not have) is NOT refused
 * here: the handler runs with district null and unknownDistrict true, and its
 * own checks decide, as before it was wrapped.
 */
/**
 * THE FIRST SIGN-IN'S TWO CALLABLES (the break rehearsal's KG14). With
 * requestDistrictFromAccount on, a sign-in that carries no district and no
 * role (its account's record cannot be found from the sign-in: a teacher's
 * or a Google student's first sign-in) is not decided here for these two:
 * the request is "awaiting its district". It acts in no district (every
 * stamp is refused, functions/shared/districtTenancy.mjs requestDistrict)
 * until the handler settles it from a SERVER record it reads, the caller's
 * own staff record or roster row (settleRequestDistrictFromRecord). Exactly
 * these two; a test holds the list, and that no other callable is awaited.
 */
const FIRST_SIGN_IN_CALLABLES = Object.freeze(["resolveSignedInRole", "linkGoogleAccount"]);
const awaitsItsDistrict = (loaded, name, auth) => FIRST_SIGN_IN_CALLABLES.includes(name)
  && loaded.districtTenancy().requestDistrictFromAccount === true
  && (auth?.token?.[DISTRICT_FIELD] === undefined || auth?.token?.[DISTRICT_FIELD] === null)
  && loaded.accountRecordPathFor(auth) === null;

/** What a caller is told when their own record could not be read for the request's district (a transient error). */
const ACCOUNT_RECORD_UNAVAILABLE = "Your account's record could not be read just now. Try again.";
function withCallerDistrict(name, handler) {
  if (typeof handler !== "function") throw new Error("withCallerDistrict needs the handler it wraps.");
  return async function callerDistrictHandler(request, ...rest) {
    if (holdIsOn()) await refuseWhileClosed(name, request);
    let district = null;
    let unknownDistrict = false;
    let awaitingDistrict = false;
    let districtUnavailable = null;
    const { tenancy: loaded, known } = await loadTenancyAndOneKnown();
    if (request?.auth && awaitsItsDistrict(loaded, name, request.auth)) {
      awaitingDistrict = true;
    } else if (request?.auth) {
      // The caller's own record, in its own step (audit four): with requestDistrictFromAccount off, or a label on
      // the sign-in, nothing is read (undefined). A refusal of its own (a student's class naming no district, or a
      // roster row naming another than its class: studentRecordFromClass) reaches the caller as it is; a read that
      // fails is "unavailable", never "not assigned to a district", and nothing is kept, so the next call reads again.
      let accountRecord;
      try {
        accountRecord = await accountRecordFor(loaded, request.auth);
      } catch (error) {
        if (error instanceof HttpsError) throw error;
        throw new HttpsError("unavailable", ACCOUNT_RECORD_UNAVAILABLE);
      }
      try {
        // The one decision for this request (docs/plans/2026-12-11-callers-district-design.md).
        // With requestDistrictFromAccount off, or a label on the sign-in, the answer is
        // callerDistrictId(request.auth), as before.
        // Decided on this request's own answer: another request may have handed its own in while this one read
        // its record. No await between the two lines.
        if (known) loaded.setOnlyKnownDistrict(known.district, { unavailable: known.unavailable });
        district = loaded.decideRequestDistrict(request.auth, { accountRecord });
      } catch (error) {
        district = null;
        unknownDistrict = true;
        // The districts could not be read and the caller has no label: a handler that asks for no district still
        // runs (a crash report must get through); one that asks is told "try again" (requestDistrict).
        if (error?.code === "unavailable" && typeof error.message === "string") districtUnavailable = error.message;
      }
    }
    // Gap 12, behind refuseInactiveDistrict (off: no read, no await): the district this request is in, or the one
    // its label names when the platform does not know it, refused when its record says it is not active.
    if (loaded.districtTenancy().refuseInactiveDistrict && await districtIsInactive(district ?? labelOf(request?.auth))) {
      throw new HttpsError("permission-denied", INACTIVE_DISTRICT_REFUSAL);
    }
    // The administrator (and anyone at the callables in ASKED_OF_EVERYONE) names records of its own district only (Q40; functions/lib/administratorDistrict.js). With
    // requestDistrictFromAccount off, and for anyone else: no read, no await.
    if (loaded.districtTenancy().requestDistrictFromAccount && district && isHeldToItsDistrict(name, request?.auth)) {
      await refuseAnotherDistrictsRecords({ data: request.data, district });
    }
    // A district refusal from a writer that stamps without going through districtStampFor (the shared
    // stores call districtStamper() themselves) reaches the browser as the refusal it is, not as a bare
    // "INTERNAL". No such refusal arose with every tenancy switch off; every other error is the
    // handler's own object, unchanged. Not awaited here: an await would add this function to the stack of
    // every error a handler logs, and the wrapper adds none (tests/platform/helpers/wrappedFunctionsProof.mjs).
    const asRefusal = (error) => {
      if (error?.name === "DistrictTenancyError" && loaded.DistrictTenancyError && error instanceof loaded.DistrictTenancyError) {
        throw new HttpsError(error.code, error.message);
      }
      throw error;
    };
    let answer;
    try {
      answer = runWithDistrictRequest({ district, name, unknownDistrict, awaitingDistrict, oneKnown: known, districtUnavailable }, () => handler.call(this, request, ...rest));
    } catch (error) {
      // A handler that throws before it returns a promise.
      return asRefusal(error);
    }
    return Promise.resolve(answer).catch(asRefusal);
  };
}

/**
 * The caller's own record, read only when requestDistrictFromAccount is on and
 * the sign-in carries no label; undefined otherwise (no read at all). A record
 * that does not exist is null. Kept for ACCOUNT_RECORD_CACHE_MS per record, and
 * at most ACCOUNT_RECORD_CACHE_LIMIT records per server instance (the oldest
 * is dropped first), so a long-lived instance does not grow without limit.
 *
 * "No record" is kept like any answer, on purpose: a caller with no record of
 * their own is decided as one with no district (the current district, or
 * refused once claimRequired is on), and a record created in that minute is
 * seen when the minute is over. A teacher cannot use the platform before
 * their staff record exists (isAuthorizedTeacher reads it), so the minute
 * matters only for a record created while its owner is already signed in.
 */
const ACCOUNT_RECORD_CACHE_MS = 60 * 1000;
const ACCOUNT_RECORD_CACHE_LIMIT = 5000;
const accountRecords = new Map();
/** Keep one answer; a Map keeps insertion order, so the first key is the oldest kept. */
const keepAccountRecord = (path, record) => {
  while (accountRecords.size >= ACCOUNT_RECORD_CACHE_LIMIT) accountRecords.delete(accountRecords.keys().next().value);
  accountRecords.set(path, { record, expiresAt: Date.now() + ACCOUNT_RECORD_CACHE_MS });
};
let readAccountRecord = async (path) => {
  const { getFirestore } = require("firebase-admin/firestore");
  const snapshot = await getFirestore().doc(path).get();
  return snapshot.exists ? snapshot.data() : null;
};
async function accountRecordFor(loaded, auth) {
  const claim = auth?.token?.[DISTRICT_FIELD];
  if (!loaded.districtTenancy().requestDistrictFromAccount || (claim !== undefined && claim !== null)) return undefined;
  const path = loaded.accountRecordPathFor(auth);
  if (!path) return null;
  const kept = accountRecords.get(path);
  if (kept && Date.now() < kept.expiresAt) return kept.record;
  const read = await readAccountRecord(path);
  // A student's roster row decides as its class says (studentRecordFromClass); refused, nothing is kept.
  const record = path.startsWith("grades/") ? await studentRecordFromClass(read) : read;
  keepAccountRecord(path, record);
  return record;
}

/** TESTS ONLY: how many callers' records are kept now. */
const accountRecordsKeptForTest = () => accountRecords.size;

/** TESTS ONLY: read callers' own records with `reader(path)` (and forget what was kept) until the returned function is called. */
function standInAccountRecordReaderForTest(reader) {
  const original = readAccountRecord;
  readAccountRecord = reader;
  accountRecords.clear();
  return () => { readAccountRecord = original; accountRecords.clear(); };
}

/**
 * Whether a request before sign-in decides its district from the record it
 * names (requestDistrictFromAccount): the PIN sign-in asks first, so that
 * with the switch off it reads nothing more than it did.
 */
async function requestDistrictFromAccountOn() {
  return (await loadTenancy()).districtTenancy().requestDistrictFromAccount === true;
}

/**
 * The PIN sign-in's decision (the design's rule 3), with the switch on: the
 * request is in the district of the student's own roster record. A record
 * naming a district the platform does not know is refused here, as
 * "not assigned to a district", before the sign-in writes anything. A record
 * with no district is the current district (refused once claimRequired is
 * on). Switch off: nothing.
 */
async function settleRequestDistrictFromRecord(record) {
  const loaded = await loadTenancy();
  if (!loaded.districtTenancy().requestDistrictFromAccount) return null;
  let district;
  try {
    district = loaded.accountDistrictId(record);
  } catch (error) {
    if (error instanceof loaded.DistrictTenancyError) throw new HttpsError(error.code, error.message);
    throw error;
  }
  settleRequestDistrict(district);
  return district;
}

/**
 * THE FIRST SIGN-IN'S DECISION (KG14), with requestDistrictFromAccount on,
 * from `record`: the caller's own staff record or roster row, read by the
 * handler from the server. A request awaiting its district
 * (FIRST_SIGN_IN_CALLABLES) is settled in the record's district; a record
 * with no district is the current district, refused once claimRequired is on;
 * a record naming a district the platform does not know is refused. A
 * request that already has a district is refused a record that names
 * ANOTHER (a sign-in never moves an account between districts), and is
 * otherwise left as it is. Switch off: nothing, and nothing is read.
 */
async function settleFirstSignInFromRecord(record) {
  const loaded = await loadTenancy();
  if (!loaded.districtTenancy().requestDistrictFromAccount) return null;
  const current = currentRequestIdentity();
  if (!current) return null;
  if (current.awaitingDistrict === true) {
    const settled = await settleRequestDistrictFromRecord(record);
    // The wrapper's gap-12 refusal, which a first sign-in could not be given before its district was known.
    if (loaded.districtTenancy().refuseInactiveDistrict && await districtIsInactive(settled)) {
      throw new HttpsError("permission-denied", INACTIVE_DISTRICT_REFUSAL);
    }
    return settled;
  }
  const named = record?.[DISTRICT_FIELD];
  if (typeof current.district !== "string" || namesNone(named)) return null;
  let district;
  try {
    district = loaded.accountDistrictId(record);
  } catch (error) {
    if (error instanceof loaded.DistrictTenancyError) throw new HttpsError(error.code, error.message);
    throw error;
  }
  if (district !== current.district) throw new HttpsError("permission-denied", "That record belongs to another district.");
  return null;
}

/**
 * WHETHER A RECORD IS ANOTHER DISTRICT'S than the one this request has decided (the audit's SI2), with
 * requestDistrictFromAccount on: a record naming a district (one the platform does not know included) that
 * is not the request's. A record naming none: false. Off: false, and nothing is read. linkGoogleAccount
 * answers such a row as an id not on the roster, so a guess learns nothing about another district.
 *
 * A request awaiting its district (a first sign-in, KG14) has none of its own yet: it is judged by
 * `awaitingJudgedBy`, a record only the server writes that the caller named alongside (linkGoogleAccount:
 * the class code's class), and the row is another district's unless that record proves the same one (the
 * audit's SI2b). Without `awaitingJudgedBy`, or for a request with no district that is not awaiting one:
 * false (it is settled from the record once proved, settleFirstSignInFromRecord).
 */
async function recordOfAnotherDistrict(record, { awaitingJudgedBy } = {}) {
  const loaded = await loadTenancy();
  if (!loaded.districtTenancy().requestDistrictFromAccount) return false;
  if (namesNone(record?.[DISTRICT_FIELD])) return false;
  const current = currentRequestIdentity();
  try {
    let district = current && typeof current.district === "string" ? current.district : null;
    if (district === null) {
      if (awaitingJudgedBy === undefined || !loaded.requestAwaitsDistrict()) return false;
      district = loaded.accountDistrictId(awaitingJudgedBy);
    }
    return loaded.accountDistrictId(record) !== district;
  } catch (error) {
    if (error instanceof loaded.DistrictTenancyError) return true;
    throw error;
  }
}

/**
 * A DISTRICT WHOSE RECORD SAYS IT IS NOT ACTIVE (gap 12), with
 * refuseInactiveDistrict on. The record's answer (functions/lib/districtRecords.js
 * districtAllowsSignIn, kept a minute per server instance) refuses only when
 * the record exists and says the district is being set up, suspended or
 * ended. A district with no record, or a record that is not valid, is not
 * refused by this switch: whether a district is known at all is
 * knownDistrictsFromRecords' and claimRequired's job. A read that fails keeps
 * the last answer for that district, and is logged; an instance that has
 * never had an answer allows, so an outage cannot lock a district out. The
 * refusal names no status.
 */
const INACTIVE_DISTRICT_REFUSAL = "Your district cannot use MathMaster right now. Please contact your school.";
const INACTIVE_ANSWERS = new Set(["setup", "suspended", "ended"]);
const DISTRICT_ANSWER_LIMIT = 1000;
const districtAnswers = new Map();
let readDistrictAnswer = async (district) => require("./districtRecords").districtAllowsSignIn(district);
const labelOf = (auth) => {
  const claim = auth?.token?.[DISTRICT_FIELD];
  return typeof claim === "string" && claim !== "" ? claim : null;
};
async function districtIsInactive(district) {
  if (typeof district !== "string" || district === "") return false;
  try {
    const { code } = await readDistrictAnswer(district);
    if (!districtAnswers.has(district) && districtAnswers.size >= DISTRICT_ANSWER_LIMIT) districtAnswers.delete(districtAnswers.keys().next().value);
    districtAnswers.set(district, code);
  } catch (error) {
    logger.warn("A district's record could not be read; its last answer is kept.", { district, message: String(error?.message ?? error).slice(0, 300) });
  }
  return INACTIVE_ANSWERS.has(districtAnswers.get(district));
}

/**
 * The sign-in's half (functions/lib/districtClaims.js, before any claims are
 * set or any sign-in token is minted): the district the account's own record
 * names, else the label it carries, else the current district. Refused as the
 * wrapper refuses. Switch off: nothing.
 */
async function refuseInactiveSignIn(claims, record = null) {
  const loaded = await loadTenancy();
  if (!loaded.districtTenancy().refuseInactiveDistrict) return;
  // Claims being cleared (an empty object) are not a sign-in.
  if (!claims || typeof claims !== "object" || Object.keys(claims).length === 0) return;
  // A platform administrator's sign-in is in no district: skipped only with issueRoleClaims on, as signInClaims does.
  const roles = await loadPlatformRoles();
  if (roles.roleSwitches().issueRoleClaims && roles.isPlatformAdminClaims(claims)) return;
  const recorded = record?.[DISTRICT_FIELD];
  const named = typeof recorded === "string" && recorded !== ""
    ? recorded
    : (typeof claims[DISTRICT_FIELD] === "string" && claims[DISTRICT_FIELD] !== "" ? claims[DISTRICT_FIELD] : (await loadProfiles()).resolveDistrictProfile().id);
  if (await districtIsInactive(named)) throw new HttpsError("permission-denied", INACTIVE_DISTRICT_REFUSAL);
}

/** TESTS ONLY: answer whether a district may sign in with `reader(district)` (and forget what was kept) until the returned function is called. */
function standInDistrictAnswerReaderForTest(reader) {
  const original = readDistrictAnswer;
  readDistrictAnswer = reader;
  districtAnswers.clear();
  return () => { readDistrictAnswer = original; districtAnswers.clear(); };
}

/** The `district` on a document snapshot (or anything with data()), or undefined. */
const districtOn = (snapshot) => {
  try {
    const data = typeof snapshot?.data === "function" ? snapshot.data() : null;
    const value = data?.[DISTRICT_FIELD];
    return typeof value === "string" && value !== "" ? value : undefined;
  } catch {
    return undefined;
  }
};

/*
 * WHAT THE BROWSER CANNOT WRITE, FOR A GRADE OR AN ASSIGNMENT (the lead's order
 * of 2026-12-12, point 3). A teacher's browser can write a grade's or an
 * assignment's own `district` until the rules' switch is on. With
 * requestDistrictFromAccount on, these two are decided by a record only the
 * server writes:
 *   grades/{studentId}         its classes (classes/{classId}), asked of
 *                              shared/rosterMembership.mjs as a list; every one
 *                              must give the same district. A grade in no class
 *                              is the one known district's (rowInNoClassDistrict),
 *                              and refused once a second is known (there is no
 *                              fallback to its teacher: the single-class guard
 *                              lets no new file name that field).
 *   assignments/{assignmentId} the backfill's own rule (the lead's decision F1;
 *                              functions/shared/assignmentAnchors.mjs, which
 *                              scripts/lib/districtAnchors.mjs reads too): its
 *                              classes (classes/{id} for each of
 *                              assignedClassIds), and every teacher it names,
 *                              an email as its staff record
 *                              (teacherDirectory/{email}), a uid as its Auth
 *                              account's email's staff record (a deleted or
 *                              disabled account, or one with no email, gives
 *                              none). An assignment in no class has none,
 *                              whoever it names. (Until K2 this was the
 *                              owner's staff record alone, and a published
 *                              assignment names no owner: every one was
 *                              refused.)
 * The record's own value must agree with them; with none, it takes theirs. A
 * missing anchor (no such record, or one with no district) refuses, and so do
 * anchors that disagree: it never falls back to the record's own value. But a class with no district is the one known
 * district's while no second is known (classAnchorDistrict). One
 * read per anchor at most: an answer is kept a minute per instance, so a class
 * or a teacher moved to another district is seen within that minute (a class's
 * district does not move in normal use).
 */
const RECORD_ANCHOR_CACHE_MS = 60 * 1000;
const RECORD_ANCHOR_CACHE_LIMIT = 5000;
const recordAnchors = new Map();
let readRecordAnchor = async (where) => {
  const { getFirestore } = require("firebase-admin/firestore");
  const snapshot = await getFirestore().doc(where).get();
  return snapshot.exists ? snapshot.data() : null;
};
/** An Auth account named by uid, as an anchor: "account:{uid}" (it is no document). */
const ACCOUNT_ANCHOR = "account:";
/** The email of the Auth account `uid`, or null when there is none, it is disabled, or it has no email. */
let readAccountEmail = async (uid) => {
  const { getAuth } = require("firebase-admin/auth");
  try {
    const user = await getAuth().getUser(uid);
    return user.disabled ? null : (typeof user.email === "string" && user.email.trim() !== "" ? user.email : null);
  } catch (error) {
    if (error?.code === "auth/user-not-found") return null;
    throw error;
  }
};
/**
 * What an anchor says, kept a minute: its district, whether its record exists, and for a class its teachers' emails (rosterMembership
 * teachersOfClass: today its teacher of record, trimmed and lower-cased; none for any other anchor). The same
 * one read gives both, so asking for a class's teachers never reads it a second time.
 */
const keptAnchor = (where) => {
  const kept = recordAnchors.get(where);
  return kept && Date.now() < kept.expiresAt ? kept : null;
};
async function anchorEntry(where) {
  const kept = keptAnchor(where);
  if (kept) return kept;
  let district;
  let teachers = [];
  let exists = true;
  let unlabelled = false;
  if (where.startsWith(ACCOUNT_ANCHOR)) {
    // A uid: its account's email's staff record, itself an anchor kept a minute.
    const staff = staffRecordPath(await readAccountEmail(where.slice(ACCOUNT_ANCHOR.length)));
    district = staff ? await anchorDistrict(staff) : null;
  } else {
    // (An id no document can have, "Period 1/A" say, is a record that is not there.)
    const read = isDocumentPath(where) ? await readRecordAnchor(where) : null;
    exists = Boolean(read);
    const value = read?.[DISTRICT_FIELD];
    district = typeof value === "string" && value !== "" ? value : null;
    unlabelled = namesNone(value);
    if (read && where.startsWith("classes/")) {
      if (!rosterMembership) rosterMembership = await import("../shared/rosterMembership.mjs");
      teachers = rosterMembership.teachersOfClass(read).map((teacher) => teacher.email);
    }
  }
  while (recordAnchors.size >= RECORD_ANCHOR_CACHE_LIMIT) recordAnchors.delete(recordAnchors.keys().next().value);
  const entry = { district, teachers, exists, unlabelled, expiresAt: Date.now() + RECORD_ANCHOR_CACHE_MS };
  recordAnchors.set(where, entry);
  return entry;
}
async function anchorDistrict(where) {
  return (await anchorEntry(where)).district;
}
const staffRecordPath = (email) => {
  const clean = typeof email === "string" ? email.trim().toLowerCase() : "";
  return clean ? `teacherDirectory/${clean}` : null;
};
/** The districts these teachers' staff records name (one with no staff record, or naming none, left out). Kept a minute. */
const staffDistrictsOf = async (emails) => (await Promise.all(emails.map(staffRecordPath).filter(Boolean).map(anchorDistrict))).filter(Boolean);
let rosterMembership = null;
let assignmentAnchors = null;
/**
 * The anchors of a grade or an assignment (their paths, possibly none), or undefined for any other
 * record. A grade's are its classes, asked as a list (today at most one). An assignment's are its classes
 * and every teacher it names (in no class, the teachers alone); assignmentAnchorsDistrict judges them.
 */
async function anchorsOf(where, data) {
  const segments = String(where || "").split("/");
  if (segments.length !== 2) return undefined;
  if (segments[0] === "grades") {
    if (!rosterMembership) rosterMembership = await import("../shared/rosterMembership.mjs");
    return rosterMembership.classIdsOfStudent(data).map((classId) => `classes/${classId}`);
  }
  if (segments[0] === "assignments") {
    if (!assignmentAnchors) assignmentAnchors = await import("../shared/assignmentAnchors.mjs");
    const classIds = assignmentAnchors.assignmentClassIds(data);
    const teachers = assignmentAnchors.assignmentTeachers(data).map((person) => (person.kind === assignmentAnchors.ASSIGNMENT_PERSON_KIND.STAFF
      ? staffRecordPath(person.value)
      : `${ACCOUNT_ANCHOR}${person.value}`));
    return [...new Set([...classIds.map((classId) => `classes/${classId}`), ...teachers])];
  }
  return undefined;
}
/**
 * AN ASSIGNMENT'S DISTRICT FROM ITS ANCHORS (the lead's ruling of 2026-12-21, on the assignment saved in no
 * class). Its classes decide: every class must give a district, and the same one. A class that no longer
 * exists is left out: deleting an empty class (setClassStatus) leaves its id in assignedClassIds, and must not
 * stop the triggers of the classes still there. With none left, it is an assignment in no class. A named teacher is
 * evidence only against: one giving another district refuses; one giving none (a uid with no Auth email, an
 * email with no stamped staff record) is no evidence against the classes' district. In no class (a library
 * item, the server's own content release, an assignment whose classes were all removed), while there is one
 * known district (onlyKnownDistrict), it is that district: there is no other an author could be in. The record's own district, if any, must equal it (the caller checks, as
 * for every record). With knownDistrictsFromRecords on, a document trigger does not see its writer and no
 * author field is written on every save path (docs/plans/switch-ledger/notes/r2-sign-in-district.md), so in
 * no class it is its OWN district, `own`, and only while the two-district rules are enforced (the owner's
 * choice (C), Q93, 2026-12-21; docs/plans/2026-12-21-assignment-district-without-a-class.md). Enforced, a
 * browser creates an assignment only with the caller's own district and updates one only when it already
 * carries the caller's district and keeps it (firestore.rules recordInCallerDistrict), and the
 * server stamps its own writes (R1), so the field is proof. Not enforced, or carrying none: refused, as
 * before. The flag is read fresh each time (only for an assignment in no class with that switch on). Null
 * when refused.
 */
async function assignmentAnchorsDistrict(anchors, tenancy, own = undefined) {
  const classes = [];
  for (const anchor of anchors) {
    // eslint-disable-next-line no-await-in-loop -- a few at most; a cached read each
    if (anchor.startsWith("classes/") && (await anchorEntry(anchor)).exists) classes.push(anchor);
  }
  const teachers = anchors.filter((anchor) => !anchor.startsWith("classes/"));
  let district;
  if (classes.length) {
    district = await anchorsDistrict(classes, tenancy);
    if (!district) return null;
  } else {
    // One district known: it is that district's, with knownDistrictsFromRecords on or off (release R7). Once a
    // second is known: its own district, and only while the two-district rules are enforced (design (C)).
    district = await onlyKnownDistrict(tenancy);
    if (!district) {
      if (!tenancy.districtTenancy().knownDistrictsFromRecords) return null;
      if (typeof own !== "string" || own === "" || !(await readRulesEnforced())) return null;
      district = own;
    }
  }
  for (const teacher of teachers) {
    // eslint-disable-next-line no-await-in-loop -- a few at most; a cached read each
    const given = await anchorDistrict(teacher);
    if (given && given !== district) return null;
  }
  return district;
}
/**
 * Whether the two-district rules are enforced: platformFlags/districtTenancy says `enforced: true` (the flag
 * the enforced rules themselves read, districtEnforced(); written by scripts/set-district-rules-flag.mjs).
 * Read fresh each time: a flag turned off is honoured at once.
 */
let readRulesEnforced = async () => {
  const { getFirestore } = require("firebase-admin/firestore");
  const flag = await getFirestore().doc("platformFlags/districtTenancy").get();
  return flag.exists && flag.get("enforced") === true;
};
/** TESTS ONLY: answer whether the rules are enforced with `reader()` until the returned function is called. */
function standInRulesEnforcedForTest(reader) {
  const original = readRulesEnforced;
  readRulesEnforced = reader;
  return () => { readRulesEnforced = original; };
}
/**
 * The district of a roster row in no class: the one known district, unless something about the row names another:
 * its own `district`, or the staff record of the teacher it names. Null when there is none.
 */
async function rowInNoClassDistrict(record, tenancy) {
  const only = await onlyKnownDistrict(tenancy);
  if (!only) return null;
  const own = record?.[DISTRICT_FIELD];
  if (!namesNone(own) && own !== only) return null;
  if (!rosterMembership) rosterMembership = await import("../shared/rosterMembership.mjs");
  const given = await staffDistrictsOf(rosterMembership.teachersOfStudent(record).map((teacher) => teacher.email));
  return given.every((district) => district === only) ? only : null;
}
/**
 * What a class gives: the district it names; or, naming none (or no longer there), the one known district's, unless its
 * teachers' staff records name another (functions/lib/oneKnownDistrict.js, the integrator's ruling of 2026-12-27).
 * Null once a second district is known.
 */
async function classAnchorDistrict(anchor, tenancy) {
  const { district, teachers, unlabelled, exists } = await anchorEntry(anchor);
  // A label that is no text is not a missing one: it is refused, as one naming an unknown district is.
  if (district || !unlabelled) return district;
  return unlabelledClassDistrict({
    where: anchor,
    tenancy,
    gone: !exists,
    staffDistricts: () => staffDistrictsOf(teachers),
  });
}
/** The one district every class gives, or null when there is none, one gives none, or they disagree. */
async function anchorsDistrict(anchors, tenancy) {
  if (anchors.length === 0) return null;
  const districts = new Set();
  for (const anchor of anchors) {
    // eslint-disable-next-line no-await-in-loop -- a few at most; a cached read each
    const district = await classAnchorDistrict(anchor, tenancy);
    if (!district) return null;
    districts.add(district);
  }
  return districts.size === 1 ? [...districts][0] : null;
}

/*
 * A STUDENT'S DISTRICT, FROM THEIR CLASS (audit four's R2 verdict; the lead's
 * ruling of 2026-12-19). A student's roster row (grades/{studentId}) carries
 * `district`, but the student's teacher can write that field from a browser
 * (tests/rules/districtStampRules.test.mjs, "KNOWN GAP"); a class only the
 * server writes (tests/rules/classDistrictServerOnly.test.mjs). So wherever a
 * student's own record decides a district (the wrapper's read of the caller's
 * own record, the PIN sign-in, the linked Google sign-in, the Google link),
 * it is the roster row as its classes say: the same anchors and the same kept
 * reads as a grade's trigger. Refused, never guessed: a student in no class
 * or in a class missing or with no district once a second district is known (until then the one known district,
 * rowInNoClassDistrict and classAnchorDistrict), or classes that disagree
 * (STUDENT_CLASS_HAS_NO_DISTRICT); a class naming no known district, as any
 * record naming one is ("not assigned to a district", accountDistrictId); or
 * a roster row naming another district than its class. And a class whose
 * teacher is not the teacher the row names is "unavailable"
 * (STUDENT_CLASS_TAUGHT_BY_ANOTHER, below).
 * With both issueDistrictClaim and requestDistrictFromAccount off, the record
 * as given and nothing read.
 */
const STUDENT_CLASS_HAS_NO_DISTRICT = "This student's class is not assigned to a district yet. Ask your teacher.";
const STUDENT_IN_NO_CLASS = "This student is not in a class, so MathMaster cannot tell which district the student belongs to. A campus administrator must put the student in a class before the student can use MathMaster.";
const STUDENT_ROSTER_DISAGREES = "This student's roster record and class name different districts. Ask your teacher.";
/*
 * A ROW'S CLASS IS TRUSTED ONLY WHEN ITS TEACHER IS THE ROW'S (the lead's
 * ruling, option (b), on audit four's gap). Any teacher can create a roster
 * row from a browser, and the rule does not check the class it names
 * (firestore.rules, grades create). So a teacher in one district could name
 * another district's class, and the student would then be in that district;
 * resetStudentPasscode accepts the teacher the row names. So the class gives
 * its district only when the teacher named on the row (`assignedTeacherEmail`,
 * which the server copies from the class: classModel membershipFieldsFor;
 * asked through rosterMembership teachersOfStudent) is one of the class's
 * teachers (rosterMembership teachersOfClass: today its teacher of record).
 * Emails are compared trimmed and lower-cased, as the server compares them
 * elsewhere (classPoints, attendanceExtensionAuthorization).
 * A row naming no teacher, or a class with no teacher, does not agree either
 * (STUDENT_CLASS_HAS_NO_TEACHER).
 * WHILE ONE DISTRICT IS KNOWN (onlyKnownDistrict) none of this refuses: there
 * is no other district's class to name, and a student who signs in today must
 * still sign in (the integrator's rulings of 2026-12-27). Unless a teacher the
 * row or the class names has a staff record naming another district.
 * Answered "unavailable": nothing about the class's district is said, and a
 * campus administrator can act on it. A row naming no class is not this case
 * (STUDENT_IN_NO_CLASS).
 */
const STUDENT_CLASS_HAS_NO_TEACHER = "This student's class or roster record names no teacher, so MathMaster cannot tell which district the student belongs to. A campus administrator must choose the class's teacher, then put the student in the class again, before the student can use MathMaster.";
const STUDENT_CLASS_TAUGHT_BY_ANOTHER = "This student's roster record names a class taught by a different teacher, so MathMaster cannot tell which district the student belongs to. A campus administrator must check that the student belongs in that class and correct the roster record before the student can use MathMaster.";
/**
 * Whether every class the row names is taught by a teacher the row names (rosterMembership teachersOfStudent): null
 * when so, else the refusal's words. `anchored` is the district those classes give.
 */
async function rowTeacherRefusal(record, anchors, anchored, tenancy) {
  if (!rosterMembership) rosterMembership = await import("../shared/rosterMembership.mjs");
  const named = rosterMembership.teachersOfStudent(record).map((teacher) => teacher.email);
  for (const anchor of anchors) {
    // eslint-disable-next-line no-await-in-loop -- a class or two at most; each already read and kept
    const { teachers } = await anchorEntry(anchor);
    if (named.some((email) => teachers.includes(email))) continue;
    // eslint-disable-next-line no-await-in-loop -- kept a minute
    if (await onlyKnownDistrict(tenancy) === anchored && (await staffDistrictsOf([...named, ...teachers])).every((given) => given === anchored)) continue;
    return named.length && teachers.length ? STUDENT_CLASS_TAUGHT_BY_ANOTHER : STUDENT_CLASS_HAS_NO_TEACHER;
  }
  return null;
}
/**
 * Whether a student's district is decided from their class (issueDistrictClaim or requestDistrictFromAccount on):
 * a caller that reads the roster row for it asks first, so that with both off it reads exactly what it did.
 */
async function studentDistrictFromClassOn() {
  const switches = (await loadTenancy()).districtTenancy();
  return Boolean(switches.issueDistrictClaim || switches.requestDistrictFromAccount);
}
async function studentRecordFromClass(record) {
  const loaded = await loadTenancy();
  if (!await studentDistrictFromClassOn()) return record;
  if (record === null || record === undefined) return record;
  const anchors = await anchorsOf("grades/student", record);
  const kept = anchors.filter(keptAnchor);
  let anchored = anchors.length ? await anchorsDistrict(anchors, loaded) : await rowInNoClassDistrict(record, loaded);
  if (!anchored && !anchors.length) throw new HttpsError("permission-denied", STUDENT_IN_NO_CLASS);
  let teacherRefusal = anchored ? await rowTeacherRefusal(record, anchors, anchored, loaded) : null;
  // A class given to another teacher: the row, read just now, names the new one, and a class kept from up to a
  // minute ago the old one. What was kept is read once more before the student is refused.
  if (teacherRefusal && kept.length) {
    kept.forEach((anchor) => recordAnchors.delete(anchor));
    anchored = await anchorsDistrict(anchors, loaded);
    teacherRefusal = anchored ? await rowTeacherRefusal(record, anchors, anchored, loaded) : null;
  }
  if (!anchored) throw new HttpsError("permission-denied", STUDENT_CLASS_HAS_NO_DISTRICT);
  // Before anything else is said of the class's district (whether it is active, or known here): a class taught by
  // another teacher than the row names gives this row no district at all.
  if (teacherRefusal) throw new HttpsError("unavailable", teacherRefusal);
  // Gap 12, in the order signInClaimsFor checks (refuseInactiveSignIn before the unknown district): with
  // refuseInactiveDistrict on, a class whose district's record says it is not active is refused as such.
  if (loaded.districtTenancy().refuseInactiveDistrict && await districtIsInactive(anchored)) {
    throw new HttpsError("permission-denied", INACTIVE_DISTRICT_REFUSAL);
  }
  // A class naming a district the platform does not know is refused exactly as a record naming one is
  // (settleRequestDistrictFromRecord: accountDistrictId's "not assigned to a district"), not as a class with none.
  try {
    loaded.accountDistrictId({ [DISTRICT_FIELD]: anchored });
  } catch (error) {
    if (error instanceof loaded.DistrictTenancyError) throw new HttpsError(error.code, error.message);
    throw error;
  }
  const own = record[DISTRICT_FIELD];
  if (!namesNone(own) && own !== anchored) throw new HttpsError("permission-denied", STUDENT_ROSTER_DISAGREES);
  return { ...record, [DISTRICT_FIELD]: anchored };
}

/*
 * AN UNSTAMPED GRADE OR ASSIGNMENT, STAMPED FROM ITS ANCHOR (the lead's point
 * 4). A browser creates these with no district: no server path stamps them
 * afterwards, and a re-run of the backfill would stamp them as the district it
 * runs for. With stampNewWrites (and the request's district) on, the one
 * trigger that answers every write of each stamps it: syncGradeToClassroom a
 * grade, absorbSharedStudentControls an assignment. In a transaction that
 * re-reads the record and writes only while it still has no district, so a
 * stamp that appeared meanwhile is never overwritten. The stamp's own write
 * fires the record's triggers again; each then finds nothing changed but the
 * district, and does nothing.
 */
const STAMPS_FROM_ANCHOR = new Set(["syncGradeToClassroom", "absorbSharedStudentControls"]);
let stampFromAnchor = async (where, district) => {
  const { getFirestore } = require("firebase-admin/firestore");
  const db = getFirestore();
  const ref = db.doc(where);
  return db.runTransaction(async (transaction) => {
    const stored = await transaction.get(ref);
    const held = stored.exists ? stored.data()?.[DISTRICT_FIELD] : undefined;
    if (!stored.exists || (held !== undefined && held !== null && held !== "")) return false;
    transaction.update(ref, { [DISTRICT_FIELD]: district });
    return true;
  });
};

/** TESTS ONLY: read anchors with `reader(path)` (and forget what was kept) until the returned function is called. */
function standInRecordAnchorReaderForTest(reader) {
  const original = readRecordAnchor;
  readRecordAnchor = reader;
  recordAnchors.clear();
  return () => { readRecordAnchor = original; recordAnchors.clear(); };
}

/** TESTS ONLY: stamp with `stamper(path, district)` instead of the transaction until the returned function is called. */
function standInStampFromAnchorForTest(stamper) {
  const original = stampFromAnchor;
  stampFromAnchor = stamper;
  return () => { stampFromAnchor = original; };
}

/** TESTS ONLY: answer an Auth account's email with `reader(uid)` (and forget what was kept) until the returned function is called. */
function standInAccountEmailReaderForTest(reader) {
  const original = readAccountEmail;
  readAccountEmail = reader;
  recordAnchors.clear();
  return () => { readAccountEmail = original; recordAnchors.clear(); };
}

/**
 * A document trigger's handler, run as a request of the record's district:
 * the `district` of the record after the write, else before it; a record
 * with none belongs to the current district (the stamp's own fallback). With
 * requestDistrictFromAccount on, a record naming no known active district is
 * refused (logged; the handler does not run). A
 * created or deleted document's event carries one snapshot, not a change.
 */
function withRecordDistrict(name, handler) {
  if (typeof handler !== "function") throw new Error("withRecordDistrict needs the handler it wraps.");
  return async function recordDistrictHandler(event, ...rest) {
    const data = event?.data;
    const isChange = data && typeof data === "object" && ("after" in data || "before" in data);
    const found = isChange ? (districtOn(data.after) ?? districtOn(data.before)) : districtOn(data);
    let district = found ?? (await loadProfiles()).resolveDistrictProfile().id;
    const loaded = await loadTenancy();
    const snapshot = isChange ? (data.after?.exists === false ? data.before : data.after) : data;
    const where = event?.document ?? snapshot?.ref?.path ?? null;
    // A browser can write a record's `district` (grades, assignments) until the rules' switch is on. With
    // the request's district taken from the record, a value that is no known ACTIVE district (unknown,
    // ended, suspended, or a district's id in other letters) is never acted on as that district: the
    // trigger is refused and logged. Off (as shipped), every value runs as today.
    if (found !== undefined && loaded.districtTenancy().requestDistrictFromAccount) {
      try {
        loaded.districtProfileOf(found);
      } catch {
        logger.error(`${name}: the record names "${found}", which is not a known active district; the trigger did not run.`, { name, district: found, path: where });
        return undefined;
      }
    }
    if (loaded.districtTenancy().requestDistrictFromAccount) {
      const record = typeof snapshot?.data === "function" ? snapshot.data() : null;
      const anchors = await anchorsOf(where, record);
      if (anchors !== undefined) {
        const anchor = anchors.length ? anchors.join(", ") : null;
        const anchored = String(where).startsWith("assignments/") ? await assignmentAnchorsDistrict(anchors, loaded, found)
          : await (anchors.length ? anchorsDistrict(anchors, loaded) : rowInNoClassDistrict(record, loaded));
        if (!anchored) {
          const none = "no class";
          logger.error(`${name}: nothing the browser cannot write gives this record's district (${anchor ?? none}); the trigger did not run.`, { name, district: found ?? null, anchor, path: where });
          return undefined;
        }
        // What an anchor carries is checked as the record's own value is (K2, the audit): a class or staff record
        // naming no known active district (a console edit, a script) is never acted on as that id.
        try {
          loaded.districtProfileOf(anchored);
        } catch {
          logger.error(`${name}: what the browser cannot write (${anchor ?? "no class"}) names "${anchored}", which is not a known active district; the trigger did not run.`, { name, district: found ?? null, anchor, anchorDistrict: anchored, path: where });
          return undefined;
        }
        if (found !== undefined && found !== anchored) {
          logger.error(`${name}: the record names "${found}", but what the browser cannot write (${anchor ?? "no class"}) says "${anchored}"; the trigger did not run.`, { name, district: found, anchor, anchorDistrict: anchored, path: where });
          return undefined;
        }
        district = anchored;
        // The record as written now has none (never stamped, or a browser took it off): stamp it.
        if (isChange && data.after?.exists !== false && districtOn(data.after) === undefined && STAMPS_FROM_ANCHOR.has(name) && loaded.districtTenancy().stampNewWrites) {
          await stampFromAnchor(where, anchored);
        }
      }
    }
    return runWithDistrictRequest({ district, name }, () => handler.call(this, event, ...rest));
  };
}

/**
 * The districts a scheduled job runs for when it is not told. knownDistrictsFromRecords on: every district
 * whose record is active and valid (functions/lib/districtRecords.js, one read of the records per run, kept a
 * minute), and a read that fails fails the run. The records marked active but left out are logged. A district
 * of the program's own list (programDistrictIds()) with no active, valid record (none, "setup", suspended,
 * ended or malformed) fails the run, logged: no other district's pass runs without it. Off (as every
 * release before R7 shipped): the one current district, as before.
 */
let readDistrictRecordProblems = async () => require("./districtRecords").listDistrictRecordProblems();
async function currentDistrictOnly() {
  if (!(await loadTenancy()).districtTenancy().knownDistrictsFromRecords) return [(await loadProfiles()).resolveDistrictProfile().id];
  const listed = Object.keys(await readActiveDistrictProfiles()).sort();
  const problems = await readDistrictRecordProblems();
  if (problems.length) {
    logger.error("District records marked active are left out of the scheduled jobs' districts.", { problems: problems.map(({ id, code, reason }) => ({ id, code, reason })) });
  }
  const missing = (await programDistrictIds()).filter((id) => !listed.includes(id));
  if (missing.length) throw new Error(`No active, valid district record for ${missing.join(", ")}, of the program's own list; no district's pass was run.`);
  return listed;
}

/** TESTS ONLY: read the active records' problems with `reader()` until the returned function is called. */
function standInDistrictRecordProblemsForTest(reader) {
  const original = readDistrictRecordProblems;
  readDistrictRecordProblems = reader;
  return () => { readDistrictRecordProblems = original; };
}

/**
 * A scheduled job's handler, run once per district, one after another, each
 * as its own request. `listDistricts` (async allowed) gives the district ids;
 * left out, currentDistrictOnly's (above). A list that cannot be read is a
 * logged error and a failed run.
 *
 * An empty list is a logged error and a failed run: no job stops in silence.
 * A district listed twice runs once. A district this server does not know
 * (districtProfileOf refuses it) gets no pass: it is a logged failure, the
 * others still run, and the job fails at the end.
 *
 * With one district (today's only case) nothing is caught or logged: the
 * handler's own result and its own error object pass through unchanged. From
 * two districts up, a failure in one is logged with that district and does
 * not stop the others; the job then fails at the end, so the platform's
 * alerting still sees it.
 */
function withEachDistrict(name, listDistricts, handler) {
  if (typeof handler !== "function") throw new Error("withEachDistrict needs the handler it wraps.");
  const list = typeof listDistricts === "function" ? listDistricts : currentDistrictOnly;
  return async function eachDistrictHandler(event, ...rest) {
    // A scheduled run always has its event. An operator's tool runs its work through here with none, and may work while closed.
    if (event && holdIsOn() && await jobIsHeld(name)) return undefined;
    const listed = await Promise.resolve().then(() => list()).catch((error) => {
      logger.error(`${name}: the list of districts could not be read; nothing was done.`, { name, message: String(error?.message ?? error).slice(0, 300) });
      throw error;
    });
    const loaded = await loadTenancy();
    if (!Array.isArray(listed) || listed.some((id) => typeof id !== "string" || id === "")) {
      throw new Error(`${name}: the list of districts is not a list of district ids.`);
    }
    // Each district once, in the order listed: a district named twice would run its pass twice.
    const districts = [...new Set(listed)];
    // No district to run for (a mis-set status, or a read that finds none) would otherwise stop every job in
    // silence: a logged error and a failed run, which the platform's alerting sees (the jobs design, decision 5).
    if (!districts.length) {
      logger.error(`${name}: no district to run for; nothing was done.`, { name });
      throw new Error(`${name}: no district to run for.`);
    }
    // A district this server does not know (no profile, no active record) never gets a pass: a pass is
    // a request of its district, and the district's own settings decide what it does.
    const unknown = (district) => {
      try {
        loaded.districtProfileOf(district);
        return null;
      } catch (refusal) {
        return new Error(`${name}: ${district} is not a known district; its pass was not run (${String(refusal?.message ?? refusal).slice(0, 200)}).`);
      }
    };
    if (districts.length === 1) {
      const refused = unknown(districts[0]);
      if (refused) {
        logger.error(refused.message, { name, district: districts[0] });
        await recordRefusedPass({ job: name, district: districts[0] });
        throw refused;
      }
      return runWithDistrictRequest({ district: districts[0], name }, () => recordedPass({ job: name, district: districts[0] }, () => handler.call(this, event, ...rest)));
    }
    const failures = [];
    for (const district of districts) {
      const refused = unknown(district);
      if (refused) {
        failures.push({ district, error: refused });
        logger.error(refused.message, { name, district });
        // eslint-disable-next-line no-await-in-loop
        await recordRefusedPass({ job: name, district });
        continue;
      }
      try {
        // eslint-disable-next-line no-await-in-loop
        await runWithDistrictRequest({ district, name }, () => recordedPass({ job: name, district }, () => handler.call(this, event, ...rest)));
      } catch (error) {
        failures.push({ district, error });
        logger.error(`${name} failed for one district; the others still run.`, { name, district, message: String(error?.message ?? error).slice(0, 300) });
      }
    }
    if (failures.length) {
      const failed = new Error(`${name} failed for ${failures.length} of ${districts.length} district(s): ${failures.map((entry) => entry.district).join(", ")}.`);
      failed.failures = failures;
      throw failed;
    }
  };
}

module.exports = {
  ACCOUNT_RECORD_UNAVAILABLE,
  ACCOUNT_RECORD_CACHE_LIMIT,
  ACCOUNT_RECORD_CACHE_MS,
  FIRST_SIGN_IN_CALLABLES,
  accountRecordsKeptForTest,
  INACTIVE_DISTRICT_REFUSAL,
  currentDistrictRequest,
  recordOfAnotherDistrict,
  refuseInactiveSignIn,
  requestDistrictFromAccountOn,
  settleFirstSignInFromRecord,
  settleRequestDistrictFromRecord,
  standInAccountRecordReaderForTest,
  staffDistrictsOf,
  standInActiveRecordIdsForTest,
  standInDistrictAnswerReaderForTest,
  standInDistrictRecordProfilesForTest,
  standInDistrictRecordProblemsForTest,
  standInProgramDistrictIdsForTest,
  standInRulesEnforcedForTest,
  standInRecordAnchorReaderForTest,
  standInAccountEmailReaderForTest,
  standInStampFromAnchorForTest,
  DISTRICTS_UNAVAILABLE,
  STUDENT_CLASS_HAS_NO_DISTRICT,
  STUDENT_CLASS_HAS_NO_TEACHER,
  STUDENT_IN_NO_CLASS,
  STUDENT_ROSTER_DISAGREES,
  studentDistrictFromClassOn,
  rowInNoClassDistrict,
  studentRecordFromClass,
  STUDENT_CLASS_TAUGHT_BY_ANOTHER,
  withCallerDistrict,
  withEachDistrict,
  withRecordDistrict,
};
