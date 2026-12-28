// STAMPING A DISTRICT'S RECORDS WITH THEIR DISTRICT (tenancy design,
// docs/plans/2026-12-07-district-tenancy-design.md, step 1; priorities item 7).
//
// Keeping districts' data apart starts with every record saying whose it is:
// a `district` field on each document of a district's collections. This
// module is the switch for that, the district a write belongs to, and the
// stamp itself.
//
// THE SWITCH IS ON since release R1 (it shipped off before). While it is off
// `stampDistrict` hands back the very
// record it was given, so wiring a writer to it changes nothing that is
// written. Turning it on writes a new field on live records, and is a
// reviewed change of its own with these done first
// (tests/platform/districtStamping.test.mjs holds the switch off and names
// them):
//   1. no rule refuses the browser's next save of a stamped document. DONE for
//      the rules as they stand, and it needed no rules change: the four rules
//      that list a document's keys are for documents the browser writes whole
//      (tests/rules/districtStampRules.test.mjs in the emulator; the list of
//      such rules is held by tests/platform/districtStamping.test.mjs);
//   2. proof that a write changing only `district` wakes none of the
//      grades/assignments triggers into doing anything (priorities item 8).
//      DONE for the code as it stands: tests/platform/districtStampTriggers.test.mjs
//      runs every shipped trigger on a stamp-only write. A new trigger must
//      join it;
//   3. the owner's go-ahead: it writes to production data.
//
// WHICH WRITES ARE STAMPED. A writer does not decide: it hands the stamp the
// place it is writing to, `stamp(ref, record)` (a document or collection
// reference, or the collection's name), for EVERY create and set, and the
// stamp decides from the path:
//   - a document of a top-level collection that is a district's: stamped;
//   - a subcollection document: not stamped (it sits under a stamped parent);
//   - a platform collection, or one of the documents that is still one for
//     the whole deployment (COLLECTIONS_NOT_STAMPED): not stamped.
// An `update` is not stamped (the document exists; the backfill stamps what
// is already there). tests/platform/districtStamping.test.mjs holds the list
// below equal to the tenancy inventory.
//
// WHOSE DISTRICT: the caller's `district` claim. No account carries one
// yet, so until the claims are backfilled (priorities item 9) a caller with
// none belongs to the one current district. `claimRequired` ends that.
//
// Pure and shared. It names no collection.

import { resolveDistrictProfile } from './districtProfile.mjs';
import { DISTRICT_FIELD } from './districtScope.mjs';
// The role labels (platformAdmin, districtAdmin), behind ROLE_SWITCHES.issueRoleClaims, off as shipped.
import { isPlatformAdminClaims, roleSwitches, signInRoleClaims } from './platformRoles.mjs';

export { DISTRICT_FIELD };

/** The tenancy switches as shipped. R1 turns on stampNewWrites and dualWriteDistrictSettings; R2 turns on issueDistrictClaim and requestDistrictFromAccount (each sign-in is given its district, and a request is in its caller's own record's district); R5 turns on claimRequired (a caller whose sign-in and own record name no district is refused); R6 turns on scopeJobWalks (each scheduled job's pass walks only its own district's records); R7 turns on knownDistrictsFromRecords (a district whose record is active and valid is known, and the scheduled jobs list their districts from the records); the second settings release turns on readDistrictSettings (the server reads the district's own settings documents); the rest are off. */
export const DISTRICT_TENANCY = Object.freeze({
  /** Add `district` to the records the wired writers create. */
  stampNewWrites: true,
  /**
   * Put `district` on the claims every sign-in path writes (signInClaims,
   * below). Off: an account's claims are exactly what they were. Turning it
   * on writes to sign-in accounts as people sign in: the owner's go-ahead
   * (docs/plans/2026-12-10-district-claims-design.md).
   */
  issueDistrictClaim: true,
  /**
   * Refuse a caller whose sign-in carries no district, instead of reading them as the current district's, once
   * a second district is known. ON since release R5 (it shipped off before). While exactly one district is
   * known, a caller and an account's own record that name none are that district's, as before (the integrator's
   * ruling of 2026-12-27; setOnlyKnownDistrict below): whoever can sign in and work today still can. Once a
   * second is known both are refused (accountDistrictId): a teacher whose staff record carries none cannot sign
   * in then, and a sign-in never stamps a record from that guess
   * (tests/integration/callableBoundaries/claimRequiredStaffRecord.test.mjs). So a second district is made
   * active only after every staff record, class and class code carries its district. Off, the undo: a caller
   * and a record with no district are the current district's whatever is known.
   */
  claimRequired: true,
  /**
   * Which district a request is in, decided once per request by the request
   * wrapper (functions/lib/districtRequest.js) and asked by requestDistrict():
   * a sign-in with no label is read from the account's own record (a
   * teacher's staff record, a student's roster record), and a trigger or a
   * job is in the district of its record or run. Off: requestDistrict(auth)
   * is callerDistrictId(auth), exactly, and the wrapper reads nothing
   * (docs/plans/2026-12-11-callers-district-design.md, rules 2 to 4).
   */
  requestDistrictFromAccount: true,
  /**
   * A district is known when its record is active and valid, as well as when
   * it is in the checked-in list (the design's "known", piece 5). The request
   * wrapper reads the active records (functions/lib/districtRecords.js, kept a
   * minute) and hands their profiles to districtProfileOf. A district in the
   * checked-in list keeps the list's profile. A scheduled job told no list
   * runs for every district whose record is active and valid
   * (functions/lib/districtRequest.js currentDistrictOnly), and its run FAILS,
   * with no pass run, while a district of the program's own list has no such
   * record. ON since release R7 (it shipped off before), after releases R1 to
   * R6: so it goes on only after the current district's own record is active
   * and valid (the readiness report's district-record and jobs lines). With
   * that true, one district sees nothing change: its jobs make their one pass,
   * and each server instance reads the district records once a minute. Off,
   * the undo (a release with it off): only the list, nothing is read, and
   * every job runs for the current district alone again
   * (tests/platform/districtKnownFromRecords.test.mjs and
   * tests/platform/districtRequest.test.mjs hold it off).
   */
  knownDistrictsFromRecords: true,
  /**
   * Refuse a district whose record says it is not active (being set up,
   * suspended, ended): at sign-in (functions/lib/districtClaims.js, before any
   * claim is set or token minted) and at the request wrapper (before the
   * handler). A district with no record, or a record that is not valid, is not
   * refused by this switch; a read that fails keeps the last answer, and an
   * instance that never had one allows (functions/lib/districtRequest.js,
   * gap 12). Moved here from functions/lib/districtRecords.js. Off: nothing is
   * read. Turning it on is the owner's go-ahead, with the current district's
   * record checked active in the same release.
   */
  refuseInactiveDistrict: false,
  /** Server: read a district's own copy of a shared settings document (districts/{id}/settings|status/{name}); only the district the shared ones belong to falls back to them (settings design, step 2). On since the second settings release, with the screens' OWN_SETTINGS readOwn. */
  readDistrictSettings: true,
  /** Server: write a shared settings document to the district's own copy and the shared one in one batch (settings design, step 4, the server's half). */
  dualWriteDistrictSettings: true,
  /**
   * Scheduled jobs: limit each pass's walks to its own district
   * (docs/plans/2026-12-11-jobs-walk-their-own-district.md, decision 3). Off:
   * every walk, lease and cursor is today's, byte for byte. On: each pass of
   * withEachDistrict walks only the records of the district it runs for.
   * It may go on only after the backfill shows zero unstamped records in every
   * collection a job walks (JOB_WALKED_COLLECTIONS: a scoped walk can never
   * find a record with no district); and stampNewWrites with two or more
   * active districts requires it, because an unscoped pass reaches another
   * district's records and creates new ones for them in its own district. It
   * needs stampNewWrites on (off, new records have no district, and no scoped
   * pass finds them) and requestDistrictFromAccount on: off, every pass's
   * writes are stamped as the current district's (jobWalkDistrict refuses such a pass;
   * jobWalksReadiness answers all of these, for the readiness report).
   * ON since release R6 (it shipped off before), after releases R1 to R3 and
   * the readiness report's jobs line reading READY. What had to be true first:
   * four walked collections are created by the browser
   * with no district (studentResponseCheckpoints, presence,
   * askTeacherQuestions, liveSpotlightFrames). A scoped walk never finds a
   * record with none, so such a record is invisible to its job (no finalize,
   * archive or expiry). One creation stamp exists, for ask-teacher questions
   * (functions/platformFunctions.js, stampCreatedAskTeacherQuestion): the
   * app's later writes to a question are updates, which keep it. The other
   * three are saved whole by the browser on every heartbeat, revision or
   * frame, which takes any stamp off, so they keep their district only when
   * the browser carries it (BROWSER_CARRIES_DISTRICT, with issueDistrictClaim
   * giving the token its district). It needs those two on, with
   * requestDistrictFromAccount and stampNewWrites, and readiness line 11
   * saying no record is overdue. The way back is a release with it off:
   * every walk is the unscoped one again (tests/platform/jobWalkScope.test.mjs
   * and tests/platform/districtJobWalksSwitch.test.mjs hold it off).
   */
  scopeJobWalks: true,
});

/**
 * The collections the scheduled jobs walk (the jobs design, decision 7): each
 * must show zero records without a district before scopeJobWalks goes on.
 */
export const JOB_WALKED_COLLECTIONS = Object.freeze([
  'classroomLinks', 'liveChallengeMatchResults', 'liveChallengeRooms', 'liveChallengeAchievementJobs',
  'disciplineIncidents', 'weeklyPathClassroomConfig', 'teamsSyncClasses', 'studentResponseCheckpoints',
  'classroomPushQueue', 'examSessions', 'liveChallengePrivate', 'presence', 'liveSpotlightFrames', 'askTeacherQuestions',
  'accessMoves',
]);

/**
 * THE READINESS RULE FOR scopeJobWalks (the jobs design, decision 3), as a
 * pure answer the readiness report can call: nothing is read here.
 *   switches          the switches to judge (DISTRICT_TENANCY's names, and the
 *                     browser's BROWSER_CARRIES_DISTRICT, which the caller hands in)
 *   activeDistricts   how many districts are active
 *   unstamped         { collection: count of records with no district } for
 *                     JOB_WALKED_COLLECTIONS, from the backfill's count; a
 *                     collection left out is not known, so not ready
 *   withoutActiveRecord the districts of the program's own list (programDistrictIds()) whose record is
 *                     not active and valid: with knownDistrictsFromRecords on, every scheduled job's run
 *                     told no list fails while one is (functions/lib/districtRequest.js currentDistrictOnly)
 * Returns { ready, problems }: each problem a sentence saying what is wrong.
 */
export const jobWalksReadiness = ({ switches = DISTRICT_TENANCY, activeDistricts = 1, unstamped = null, withoutActiveRecord = [] } = {}) => {
  const problems = [];
  if (switches.stampNewWrites === true && activeDistricts >= 2 && switches.scopeJobWalks !== true) {
    problems.push(`Stamping is on with ${activeDistricts} active districts, and scopeJobWalks is off: every job's pass walks every district's records.`);
  }
  // A job told no list runs for every active district only with knownDistrictsFromRecords on
  // (functions/lib/districtRequest.js currentDistrictOnly); off, for the current district alone.
  if ((switches.stampNewWrites === true || switches.scopeJobWalks === true) && activeDistricts >= 2 && switches.knownDistrictsFromRecords !== true) {
    problems.push(`${activeDistricts} districts are active, and knownDistrictsFromRecords is off: every scheduled job runs for the current district only, and no other district's pass is run.`);
  }
  if (switches.knownDistrictsFromRecords === true && withoutActiveRecord.length) {
    problems.push(`knownDistrictsFromRecords is on, and ${withoutActiveRecord.join(', ')}, of the program's own list, has no active, valid record: every scheduled job's run fails, and no district's pass is run.`);
  }
  if (switches.scopeJobWalks === true) {
    if (switches.requestDistrictFromAccount !== true) {
      problems.push("scopeJobWalks is on, and requestDistrictFromAccount is off: every pass's writes would be stamped as the current district's, so every other district's pass is refused.");
    }
    if (switches.stampNewWrites !== true) {
      problems.push('scopeJobWalks is on, and stampNewWrites is off: new records are written with no district, and no scoped pass would find them.');
    }
    // presence, studentResponseCheckpoints and liveSpotlightFrames are saved whole by the browser, which keeps
    // their district only when it carries one, from a token that carries one.
    if (switches.BROWSER_CARRIES_DISTRICT !== true) {
      problems.push('scopeJobWalks is on, and BROWSER_CARRIES_DISTRICT is off: the browser saves presence, studentResponseCheckpoints and liveSpotlightFrames whole with no district, so a re-saved one loses its district and no scoped pass finds it (a re-saved draft is never finalized).');
    }
    if (switches.issueDistrictClaim !== true) {
      problems.push('scopeJobWalks is on, and issueDistrictClaim is off: sign-ins carry no district, so the browser has none to keep on the records it saves whole, and no scoped pass finds them.');
    }
    // A count is a whole number, zero or more: anything else (a negative, a fraction, text) counts nothing.
    const counted = (name) => Number.isInteger(unstamped?.[name]) && unstamped[name] >= 0;
    const notCounted = JOB_WALKED_COLLECTIONS.filter((name) => !counted(name));
    const left = JOB_WALKED_COLLECTIONS.filter((name) => counted(name) && unstamped[name] > 0);
    if (notCounted.length) problems.push(`scopeJobWalks is on, and these walked collections have no count of records without a district: ${notCounted.join(', ')}.`);
    if (left.length) problems.push(`scopeJobWalks is on, and these walked collections still have records without a district, which no pass would find: ${left.map((name) => `${name} (${unstamped[name]})`).join(', ')}.`);
  }
  return { ready: problems.length === 0, problems };
};

export class DistrictTenancyError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'DistrictTenancyError';
    this.code = code;
  }
}

let switchesForTest = null;

/**
 * TESTS ONLY: run as if these switches were set, until the returned function
 * is called. Nothing in the program can turn stamping on at run time: that is
 * a change to DISTRICT_TENANCY, reviewed and deployed.
 */
export const standInDistrictTenancyForTest = (switches) => {
  switchesForTest = switches && typeof switches === 'object' ? { ...DISTRICT_TENANCY, ...switches } : null;
  return () => { switchesForTest = null; };
};

/** The switches in force. */
export const districtTenancy = () => switchesForTest || DISTRICT_TENANCY;

/**
 * THE PROFILE OF A DISTRICT THE PLATFORM KNOWS: the one place that answers
 * whether a district id is known, for the caller's district, an account's
 * district, the feature switches and family outreach. Today a district is
 * known when it is in the checked-in list (districtProfileData.mjs); an id
 * that is not throws, and is never read as another district. With
 * `knownDistrictsFromRecords` on, a district whose record is active and
 * valid is known as well (the design's piece 5; setDistrictRecordProfiles).
 */
let profilesForTest = null;

/**
 * TESTS ONLY: districts known as well as the checked-in list, as profile
 * data in the list's own form ({ id: overrides }), until the returned
 * function is called. A test stands a second district in this way; nothing in
 * the program can.
 */
export const standInDistrictProfilesForTest = (data) => {
  profilesForTest = data && typeof data === 'object' ? { ...data } : null;
  return () => { profilesForTest = null; };
};

/**
 * The profiles of the districts whose records are active, by id, as the
 * request wrapper last read them; null before any read. Consulted only while
 * knownDistrictsFromRecords is on.
 */
let profilesFromRecords = null;

/**
 * The request wrapper hands in the active records' profiles ({ id: profile },
 * each built and validated by buildDistrictProfile) after each read. Anything
 * not a plain object is taken as none.
 */
export const setDistrictRecordProfiles = (profiles) => {
  profilesFromRecords = profiles && typeof profiles === 'object' ? Object.freeze({ ...profiles }) : null;
};

const fromRecords = (districtId) => (districtTenancy().knownDistrictsFromRecords && profilesFromRecords
  && Object.hasOwn(profilesFromRecords, String(districtId)) ? profilesFromRecords[String(districtId)] : null);

export const districtProfileOf = (districtId) => {
  if (profilesForTest && Object.hasOwn(profilesForTest, String(districtId))) return resolveDistrictProfile({ districtId, data: profilesForTest });
  try {
    return resolveDistrictProfile({ districtId });
  } catch (error) {
    // Not in the checked-in list: a district whose record is active, with the switch on; else the list's refusal.
    const found = fromRecords(districtId);
    if (found) return found;
    throw error;
  }
};

/**
 * WHILE ONE DISTRICT IS KNOWN, NO LABEL IS THAT DISTRICT'S, UNDER claimRequired TOO (the integrator's ruling of
 * 2026-12-27: whoever can sign in and work today still can on the day claimRequired is live). The request wrapper
 * hands in the one known district before each wrapped request decides anything (functions/lib/districtRequest.js
 * loadTenancy, from functions/lib/oneKnownDistrict.js onlyKnownDistrict), or null once a second is known. With
 * claimRequired on, a caller or a record with no label, or an empty one, is that district; with none handed in
 * (a second district known, or code that runs under no wrapper) it is refused. A label that names a district the
 * platform does not have is refused either way. With claimRequired off nothing here is consulted: no label is
 * the current district, a caller's empty label is refused and a record's empty one is no label, as before.
 */
let onlyKnownDistrictHandedIn = null;
let onlyKnownDistrictUnavailable = null;
/** `unavailable`: the words to refuse with when the districts could not be read just now ("try again"), else nothing. */
export const setOnlyKnownDistrict = (districtId, { unavailable = null } = {}) => {
  onlyKnownDistrictHandedIn = isText(districtId) ? districtId : null;
  onlyKnownDistrictUnavailable = !onlyKnownDistrictHandedIn && isText(unavailable) ? unavailable : null;
};
const carriesNoLabel = (value) => value === undefined || value === null || (value === '' && districtTenancy().claimRequired === true);
const districtOfNoLabel = () => {
  if (!districtTenancy().claimRequired) return resolveDistrictProfile().id;
  // A request decides on its own answer (the wrapper keeps it with the request), never on one a later request
  // handed in; outside a request, or in one that carries none, the answer last handed in.
  const own = requestOwnAnswer()?.oneKnown;
  const known = own ? (isText(own.district) ? own.district : null) : onlyKnownDistrictHandedIn;
  const unavailable = own ? (!known && isText(own.unavailable) ? own.unavailable : null) : onlyKnownDistrictUnavailable;
  if (known) return known;
  if (unavailable) throw new DistrictTenancyError('unavailable', unavailable);
  throw new DistrictTenancyError('permission-denied', 'This account is not assigned to a district.');
};

/**
 * The district a signed-in caller belongs to. `auth` is a callable's
 * `request.auth`; left out (a scheduled job, a trigger), as a caller with no
 * claim. A claim that names no district the platform has is refused: it is
 * never read as another district.
 */
export const callerDistrictId = (auth = null) => {
  const claim = auth?.token?.[DISTRICT_FIELD];
  if (carriesNoLabel(claim)) return districtOfNoLabel();
  try {
    if (typeof claim !== 'string') throw new Error('not text');
    return districtProfileOf(claim).id;
  } catch {
    throw new DistrictTenancyError('permission-denied', 'This account is not assigned to a district.');
  }
};

/**
 * The district of an account, from the account's own record (a teacher's
 * staff record or a student's roster record: the document's data), never
 * from anything a browser sent. A record that carries no district yet belongs
 * to the one current district, until `claimRequired` ends that. A record
 * naming a district the platform does not have is refused.
 */
export const accountDistrictId = (record = null) => {
  const found = record?.[DISTRICT_FIELD];
  if (namesNoDistrict(found)) return districtOfNoLabel();
  try {
    if (typeof found !== 'string') throw new Error('not text');
    return districtProfileOf(found).id;
  } catch {
    throw new DistrictTenancyError('permission-denied', 'This account is not assigned to a district.');
  }
};

/**
 * THE CLAIMS A SIGN-IN PATH WRITES. Every place that sets an account's
 * claims, or mints a sign-in token, hands what it would write through here
 * (functions/functionsCommon.js assignClaims and mintSignInToken are the only
 * two that reach the sign-in service; a test holds that).
 *
 * Switch off: the very object it was given. Switch on: a copy with the
 * account's `district`, from the account's own record. Claims that are being
 * CLEARED (an empty object: an unlinked Google account, a teacher switched
 * off) stay empty: an account with no role gets no district. Claims that
 * already name another district are refused: a sign-in never moves an
 * account between districts.
 */
export const signInClaims = (given, record = null) => {
  // The role labels first (platformAdmin, districtAdmin: platformRoles.mjs). Off, as shipped: `given` itself.
  // districtAdmin is given only with the district label, from the same record.
  const claims = roleSwitches().issueRoleClaims
    ? signInRoleClaims(given, record, { districtLabelIssued: districtTenancy().issueDistrictClaim === true })
    : given;
  if (!districtTenancy().issueDistrictClaim) return claims;
  if (!claims || typeof claims !== 'object' || Array.isArray(claims)) throw new DistrictTenancyError('internal', 'Sign-in claims are an object.');
  if (Object.keys(claims).length === 0) return claims;
  // A platform administrator's sign-in carries no district: it is in no district (the roles design, section 4).
  // Such claims exist only with issueRoleClaims on.
  if (roleSwitches().issueRoleClaims && isPlatformAdminClaims(claims)) return claims;
  const districtId = accountDistrictId(record);
  const already = claims[DISTRICT_FIELD];
  if (already !== undefined && already !== districtId) {
    throw new DistrictTenancyError('permission-denied', 'That account belongs to another district.');
  }
  return { ...claims, [DISTRICT_FIELD]: districtId };
};

/**
 * Top-level collections whose documents are NOT a district's records to
 * stamp. Every other top-level collection is a district's (the tenancy
 * inventory, tests/platform/tenancy/tenancyInventory.mjs: the test holds the
 * two equal, so a new platform collection cannot be left off this list).
 */
export const COLLECTIONS_NOT_STAMPED = Object.freeze({
  // The platform's own: the same for every district.
  adminControl: 'platform',
  classroomPushQueueState: 'platform',
  pathBankReleases: 'platform',
  pathContentReleases: 'platform',
  pathCoverage: 'platform',
  pathQuestionBank: 'platform',
  pathReleaseJobs: 'platform',
  pathReleaseState: 'platform',
  platformFlags: 'platform',
  platformHealthDaily: 'platform',
  platformHealthReporters: 'platform',
  platformMigrations: 'platform',
  secureTestQuestions: 'platform',
  // Documents with a fixed name, one for the whole deployment today. A field
  // cannot make one document mean two districts: each moves to a path of the
  // district's own (priorities item 21), and is not stamped where it is.
  settings: 'singleton',
  disciplineStatus: 'singleton',
  // A district's own record: its id IS the district, so a field saying so
  // would be a second copy that could disagree with the first.
  districts: 'record',
});

const isText = (value) => typeof value === 'string' && value !== '';
/** Whether a record's `district` names none: no field, null, or an empty text (the integrator's ruling of 2026-12-27). A value that is no text is not this: it is refused. */
export const namesNoDistrict = (value) => value === undefined || value === null || value === '';
const isPlainRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** The path a write is going to: a reference's `path`, or a collection's name. */
const pathOf = (place) => {
  const path = isText(place) ? place : place?.path;
  if (!isText(path)) throw new DistrictTenancyError('internal', 'A stamp needs the place being written to: a reference, or a collection\'s name.');
  return path.split('/').filter(Boolean);
};

/**
 * Whether a write to this place is stamped: a top-level collection's document
 * (`collection`, or `collection/id`) that is a district's. A subcollection
 * document is not, whatever its parent.
 */
export const placeIsStamped = (place) => {
  const segments = pathOf(place);
  if (segments.length > 2) return false;
  return !Object.hasOwn(COLLECTIONS_NOT_STAMPED, segments[0]);
};

/**
 * A record about to be created or set at `place`, with its district on it.
 *
 * Switch off: the record itself, untouched (the same object), whatever it is
 * and wherever it goes. Switch on: for a place that is stamped, a copy with
 * `district`; for one that is not, the record itself. A record that already
 * says another district is refused: a write never moves a record between
 * districts.
 */
/**
 * The district a stored record says, from what a writer already holds: a
 * document snapshot (exists or not), the record's data, or nothing (null or
 * undefined: none stored). undefined when it says none.
 */
/** The `district` of a stored record (a snapshot or its data), or undefined when it names none. */
export const storedDistrictOf = (stored) => {
  if (stored === null || stored === undefined) return undefined;
  const data = typeof stored.data === 'function' ? (stored.exists === false ? undefined : stored.data()) : stored;
  const found = data?.[DISTRICT_FIELD];
  return namesNoDistrict(found) ? undefined : found;
};

export const stampDistrict = (place, record, districtId, options = {}) => {
  if (!districtTenancy().stampNewWrites) return record;
  if (!isText(districtId)) throw new DistrictTenancyError('internal', 'A stamp needs the district it is for.');
  if (!placeIsStamped(place)) return record;
  if (!isPlainRecord(record)) throw new DistrictTenancyError('internal', 'Only a record (an object) can be stamped with a district.');
  const already = record[DISTRICT_FIELD];
  if (already !== undefined && already !== districtId) {
    throw new DistrictTenancyError('permission-denied', 'That record belongs to another district.');
  }
  // Gap 7 of the two-district rehearsal: a set with a merge over a record that is stored keeps the record's
  // own fields, and the stamp would replace its district. A writer that holds the stored record hands it in
  // (`{ stored }`), and a record that already names ANOTHER district is refused. A stored record with no
  // district (every record before the backfill) is never "another district".
  if (options && Object.hasOwn(options, 'stored')) {
    const storedDistrict = storedDistrictOf(options.stored);
    if (storedDistrict !== undefined && storedDistrict !== districtId) {
      throw new DistrictTenancyError('permission-denied', 'That record belongs to another district.');
    }
  }
  return { ...record, [DISTRICT_FIELD]: districtId };
};

/**
 * WHICH DISTRICT THE REQUEST NOW RUNNING IS IN
 * (docs/plans/2026-12-11-callers-district-design.md, option B).
 *
 * The request wrapper decides once, at the start of each request, and keeps
 * the answer with the request; this asks for it. `auth` is the caller's
 * sign-in when the asker has it, or nothing.
 *
 * Switch `requestDistrictFromAccount` off (as shipped before R2): callerDistrictId(auth),
 * exactly, wherever it is asked. On: inside a request the wrapper decided,
 * that request's district (a sign-in whose district could not be worked out
 * is refused here, as callerDistrictId refuses it); outside any request (a
 * function not yet wrapped, a script), callerDistrictId(auth), which refuses
 * a caller with no label once `claimRequired` is on.
 */
let requestContext = () => null;

/** Where requestDistrict finds the request now running: { district, unknownDistrict } or null. Set by functions/lib/districtStamp.js. */
export const useRequestContextForDistrict = (provider, ownAnswer = null) => {
  requestContext = typeof provider === 'function' ? provider : () => null;
  requestOwnAnswer = typeof ownAnswer === 'function' ? ownAnswer : () => null;
};
/** What the wrapper read for the request now running (claimRequired on): { oneKnown, districtUnavailable } or null (functions/lib/districtGuard.js currentRequestOwnAnswer). */
let requestOwnAnswer = () => null;

/** Whether a request (a callable, or one district's pass of a scheduled job) is running now. */
export const requestIsRunning = () => Boolean(requestContext());

/** Whether the request now running is a first sign-in still awaiting its district (KG14): it can stamp nothing yet. */
export const requestAwaitsDistrict = () => requestContext()?.awaitingDistrict === true;

/** Whether the request now running is one whose sign-in names no district the platform has (with claimRequired on: or carries none, and its own record names none). */
export const requestNamesUnknownDistrict = () => requestContext()?.unknownDistrict === true;

export const requestDistrict = (auth = null) => {
  if (!districtTenancy().requestDistrictFromAccount) return callerDistrictId(auth);
  const current = requestContext();
  if (!current) return callerDistrictId(auth);
  // The districts could not be read for this request, and it has no label to go by: "try again", not a refusal.
  const unavailable = requestOwnAnswer()?.districtUnavailable;
  if (current.unknownDistrict && isText(unavailable)) throw new DistrictTenancyError('unavailable', unavailable);
  if (current.unknownDistrict) throw new DistrictTenancyError('permission-denied', 'This account is not assigned to a district.');
  // A first sign-in whose district is not settled yet (KG14) acts in no district: nothing it would stamp is written.
  if (current.awaitingDistrict === true) throw new DistrictTenancyError('permission-denied', 'This account is not assigned to a district.');
  if (isText(current.district)) return current.district;
  // A request with no district of its own (a callable before sign-in): as today.
  return callerDistrictId(auth);
};

/**
 * What the request wrapper decides for a callable, once. `accountRecord` is
 * the caller's own record when the wrapper read one (only with the switch on
 * and no label), or undefined. Switch off, or a label present:
 * callerDistrictId(auth), exactly. A label always wins over the record.
 */
export const decideRequestDistrict = (auth = null, { accountRecord } = {}) => {
  const claim = auth?.token?.[DISTRICT_FIELD];
  if (claim !== undefined && claim !== null) return callerDistrictId(auth);
  if (!districtTenancy().requestDistrictFromAccount || accountRecord === undefined) return callerDistrictId(auth);
  return accountDistrictId(accountRecord);
};

/**
 * Where a signed-in caller's own record is, for decideRequestDistrict: a
 * teacher's staff record by email, a student's roster record by the id in
 * the sign-in. null when there is none to read (no sign-in, another role).
 */
export const accountRecordPathFor = (auth = null) => {
  const token = auth?.token ?? {};
  // An email the sign-in has not verified is one anyone can claim by signing up with it, so it finds no staff
  // record (the rule of callerEmail, functions/functionsCommon.js; the audit's SI3).
  if (token.role === 'teacher' && isText(token.email) && token.email_verified !== false) return `teacherDirectory/${token.email.trim().toLowerCase()}`;
  if (token.role === 'student' && isText(token.studentId) && !token.studentId.includes('/')) return `grades/${token.studentId}`;
  return null;
};

/** The stamp for one caller's writes: `const stamp = districtStamper(request.auth); transaction.create(ref, stamp(ref, record))`. */
export const districtStamper = (auth = null) => {
  // The request's district (requestDistrict): with requestDistrictFromAccount off, callerDistrictId(auth)
  // exactly. So every writer, the ones handed no caller included, asks the one answer.
  const districtId = requestDistrict(auth);
  return (place, record, options) => stampDistrict(place, record, districtId, options);
};
