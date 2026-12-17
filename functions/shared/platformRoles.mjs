// THE PLATFORM'S ADMINISTRATORS AND A DISTRICT'S ADMINISTRATORS: who they
// are, as pure functions of a verified sign-in and of an account's own record
// (the roles design, docs/plans/2026-12-10-roles-and-staff-access-design.md,
// sections 2 and 5; the build plan,
// docs/plans/2026-12-17-district-admin-build-plan.md, step 1).
//
// SERVER ONLY. Nothing in src/ imports this module (a test holds that), so it
// adds nothing to the browser's first load. rolePolicy.mjs, which the browser
// does load, is not touched.
//
// Two labels a sign-in may carry, written only by the server, only through
// signInClaims (districtTenancy.mjs), and only with ROLE_SWITCHES.issueRoleClaims
// on (off as shipped: nothing here changes any account's labels):
//
//   platformAdmin: true   an address on PLATFORM_ADMIN_EMAILS. Such an account
//                         is the platform's and nobody's teacher: its labels
//                         are exactly { platformAdmin: true }, with no role,
//                         no admin or rootAdmin and no district (the owner's
//                         decision 5 of 2026-12-11).
//   districtAdmin: true   an account whose own staff record lists
//                         'districtAdmin' in its `roles`, beside the district
//                         label taken from the same record. Never without it.

export const PLATFORM_ADMIN_LABEL = 'platformAdmin';
export const DISTRICT_ADMIN_LABEL = 'districtAdmin';

/** The staff roles a staff record's `roles` list may hold. */
export const STAFF_ROLES = Object.freeze(['districtAdmin']);

/**
 * THE SWITCH. Off as shipped. On, sign-ins carry the two labels above. Turning
 * it on writes to sign-in accounts, so it is the owner's go-ahead, in a change
 * of its own.
 */
export const ROLE_SWITCHES = Object.freeze({
  issueRoleClaims: false,
  // Step 2 (A2): the server's administrator gates accept a platform administrator on the platform's own callables
  // and a district administrator, of the request's own district, on a district's; the platform's own actions are
  // logged in platformAuditLog, not a district's log. Off: every gate decides exactly as requireRootAdmin does.
  // It stays off until (1) each of the eleven district callables refuses another district's record (today none
  // does: listAdminAuditLog reads the whole log, setStudentAccountStatus takes any student id), held by
  // tests/platform/callableIsolationCoverage.test.mjs, which fails while this is on and any of the eleven lacks its
  // refusal in the callable isolation table; and (2) platformAuditLog has a reader (slice A3), or today's
  // administrator stops seeing the platform's five logged actions.
  districtAdminGates: false,
});

let switchesForTest = null;

/** TESTS ONLY: run as if these switches were set, until the returned function is called. */
export const standInRoleSwitchesForTest = (switches) => {
  switchesForTest = switches && typeof switches === 'object' ? { ...ROLE_SWITCHES, ...switches } : null;
  return () => { switchesForTest = null; };
};

/** The switches in force. */
export const roleSwitches = () => switchesForTest || ROLE_SWITCHES;

/**
 * THE PLATFORM'S ADMINISTRATORS, by address. Empty as shipped: the
 * company-owned account is added when the owner has created it (Q1; step 4).
 *
 * Today's administrator address (ROOT_ADMIN_EMAIL) is deliberately NOT here.
 * That account teaches in its district and carries its district's label,
 * and a platform account carries neither. It keeps admin and rootAdmin until
 * step 5. And `isRootAdminEmail` never reads this list: `isAuthorizedTeacher`
 * makes that address a teacher, which a platform account must never be.
 *
 * Code, not an environment variable, for the reason rolePolicy.mjs gives:
 * unsetting a variable must never strand the platform.
 */
export const PLATFORM_ADMIN_EMAILS = Object.freeze([]);

let platformEmailsForTest = null;

/** TESTS ONLY: run as if the list held these addresses, until the returned function is called. */
export const standInPlatformAdminEmailsForTest = (emails) => {
  platformEmailsForTest = Array.isArray(emails) ? Object.freeze(emails.map(normalizeEmail)) : null;
  return () => { platformEmailsForTest = null; };
};

/** The list in force. */
export const platformAdminEmails = () => platformEmailsForTest || PLATFORM_ADMIN_EMAILS;

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isAuthenticated = (auth) => Boolean(auth && auth.uid);
const hasNoLabel = (token, key) => token?.[key] === undefined || token?.[key] === null;

/** Whether an address is on the platform's list (case and padding ignored). An empty address never is. */
export const isPlatformAdminEmail = (value, emails = platformAdminEmails()) => {
  const email = normalizeEmail(value);
  return email !== '' && emails.includes(email);
};

/**
 * A platform administrator: the label, a verified address on the list, and no
 * district and no role on the sign-in. The label alone is never enough (a
 * stale or mistaken grant), nor is the address alone.
 */
export const isPlatformAdmin = (auth, { emails = platformAdminEmails() } = {}) => {
  if (!isAuthenticated(auth)) return false;
  const token = auth.token || {};
  return token[PLATFORM_ADMIN_LABEL] === true
    && token.email_verified !== false
    && isPlatformAdminEmail(token.email, emails)
    && hasNoLabel(token, 'district')
    && hasNoLabel(token, 'role');
};

/**
 * A district's administrator, of `district`. Reads the sign-in's OWN district
 * label and never callerDistrictId, which reads a sign-in with no label as the
 * current district: a sign-in with no district label is nobody's district
 * administrator. A staff entry's sign-in (step 3) carries `districtEntryUntil`
 * (seconds); once that has passed it is nobody's administrator.
 */
export const isDistrictAdmin = (auth, district, { nowSeconds = Math.floor(Date.now() / 1000) } = {}) => {
  if (!isAuthenticated(auth)) return false;
  const token = auth.token || {};
  if (token[DISTRICT_ADMIN_LABEL] !== true) return false;
  if (typeof token.district !== 'string' || token.district === '') return false;
  if (typeof district !== 'string' || district === '' || token.district !== district) return false;
  if (!hasNoLabel(token, 'districtEntryUntil')) {
    if (typeof token.districtEntryUntil !== 'number' || !(token.districtEntryUntil > nowSeconds)) return false;
  }
  return true;
};

/**
 * The staff roles a staff record holds, read strictly: only an array, only
 * the known roles spelled exactly. Anything else is no role at all.
 */
export const staffRolesOf = (record) => {
  const roles = isPlainObject(record) ? record.roles : undefined;
  if (!Array.isArray(roles)) return Object.freeze([]);
  return Object.freeze(STAFF_ROLES.filter((role) => roles.includes(role)));
};

/** The labels of a platform administrator's sign-in, and nothing else. */
export const platformAdminClaims = () => ({ [PLATFORM_ADMIN_LABEL]: true });

/** Whether claims are exactly a platform administrator's. */
export const isPlatformAdminClaims = (claims) => isPlainObject(claims)
  && Object.keys(claims).length === 1
  && claims[PLATFORM_ADMIN_LABEL] === true;

/**
 * The role labels of a sign-in, from the account's own record. Called by
 * signInClaims ONLY with issueRoleClaims on; it never adds `district` (that is
 * signInClaims' own work, from the same record).
 *
 * - Cleared claims (an empty object) stay empty.
 * - A platform administrator's claims are returned as they are.
 * - Any other claims lose platformAdmin and districtAdmin, and a teacher's
 *   gain districtAdmin when their staff record lists it, the record names its
 *   OWN district (a non-empty text), and the district label is being issued
 *   with it. So the label is never carried from an account's old claims, never
 *   without its district, and never for a district guessed for a record that
 *   names none (with claimRequired off, such a record is read as the current
 *   district's: the audit's A1 finding).
 */
export const signInRoleClaims = (claims, record = null, { districtLabelIssued = false } = {}) => {
  if (!isPlainObject(claims) || Object.keys(claims).length === 0) return claims;
  if (isPlatformAdminClaims(claims)) return claims;
  const next = { ...claims };
  delete next[PLATFORM_ADMIN_LABEL];
  delete next[DISTRICT_ADMIN_LABEL];
  const ownDistrict = isPlainObject(record) && typeof record.district === 'string' && record.district !== '';
  if (next.role === 'teacher' && districtLabelIssued === true && ownDistrict && staffRolesOf(record).includes('districtAdmin')) {
    next[DISTRICT_ADMIN_LABEL] = true;
  }
  return next;
};

/*
 * THE ADMINISTRATOR-ONLY CALLABLES, BY WHOSE THEY ARE (the build plan, section 1). Together they are exactly
 * rolePolicy.mjs ADMIN_ONLY_OPERATIONS and PILOT_REPORT_ADMIN_OPERATIONS (tests/platform/rolePolicy.test.mjs), and each
 * callable awaits the gate of its own list.
 */

/**
 * The platform's own: the question bank, coverage, health, the Path release control plane (functions-path-admin).
 * The four of the release control plane (the V2 names) still call their own requireRootAdmin
 * (functions-path-admin/lib/authorization.js), not requirePlatformAdmin: on this list for where they belong, not
 * for the gate they ask today.
 */
export const PLATFORM_OPERATIONS = Object.freeze([
  'seedPathQuestionBank', 'initializeStarterPathQuestionBank', 'refreshBuiltInCoursePathBank', 'refreshReleasedAsvabPathBank',
  'refreshReleasedCcmrPathBanks', 'rebuildPathCoverage', 'getPathRuntimeStatus', 'withdrawQuestionFromPathBank',
  'managePlatformHealthReporting',
  'getCoursePathReleaseStatusV2', 'publishCoursePathReleaseV2', 'resumeCoursePathReleaseV2', 'getCoursePathReleaseJobV2',
]);

/**
 * A district administrator's own, in their own district (Q6). NOT YET CONFINED: none of the eleven refuses another
 * district's record today (listAdminAuditLog reads the whole log; setStudentAccountStatus takes any student id), so
 * ROLE_SWITCHES.districtAdminGates stays off until each does (see the switch).
 */
export const DISTRICT_ADMIN_OPERATIONS = Object.freeze([
  'createStudentAccount', 'setStudentClass', 'setStudentAccountStatus', 'combineStudentAccounts', 'permanentlyDeleteStudent',
  'assignStudentToTeacher', 'setTeacherAccess', 'setAssignmentRepairerAccess', 'saveClass', 'setClassStatus', 'listAdminAuditLog',
]);

/**
 * A district's data, done only by platform staff inside an entry (step 3): the two switch callables (R3), the
 * migrations and storage switches, the support tools, the pre-production reset and the pilot report (the owner,
 * 2026-12-13). Until entries exist, today's administrator only.
 */
export const ENTERED_PLATFORM_OPERATIONS = Object.freeze([
  'setFamilyMessagingMode', 'setTeamsNoticeSwitch',
  'migrateClassesFromPeriods', 'backfillRecordAuthorization', 'migrateAssignmentPrivacy', 'migrateStudentAssignmentOverrides',
  'setAssignmentOverrideStorage', 'setAssignmentReadScope',
  'diagnosePathSkill', 'assignmentAiSelfTest',
  'resetPreproductionTestData', 'lockPreproductionResetForProduction',
  'createPilot', 'storePilotWeeks',
]);

/**
 * THE CALLABLES THAT SERVE A SIGN-IN IN NO DISTRICT (a platform administrator's): the platform's own in this
 * codebase, and the build information. They read and write only the platform's collections, so nothing they do
 * asks for a district (held by tests/platform/districtAdminGates.test.mjs). The four of functions-path-admin are
 * not wrapped by the request wrapper at all.
 */
export const NO_DISTRICT_CALLABLES = Object.freeze([
  ...PLATFORM_OPERATIONS.filter((name) => !name.endsWith('V2')),
  'platformBuildInfo',
]);

/** Which gate a callable's list asks for, or null for a callable on none of the three. */
export const gateFor = (operation) => {
  if (PLATFORM_OPERATIONS.includes(operation)) return 'requirePlatformAdmin';
  if (DISTRICT_ADMIN_OPERATIONS.includes(operation)) return 'requireDistrictAdmin';
  if (ENTERED_PLATFORM_OPERATIONS.includes(operation)) return 'requireEnteredPlatformAdmin';
  return null;
};
