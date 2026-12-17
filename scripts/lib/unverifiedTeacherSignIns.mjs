/*
 * WHICH TEACHER SIGN-INS HAVE AN ADDRESS THAT WAS NEVER VERIFIED, AND WHICH
 * SIGN-INS ALREADY CARRY AN ADMINISTRATOR LABEL (scripts/report-unverified-teacher-sign-ins.mjs).
 *
 * Why: the rules read a teacher's address only when it is verified
 * (firestore.rules verifiedEmail(), pull request #779). A sign-in that holds
 * the teacher role on an address nobody proved sees empty rosters once those
 * rules are deployed. Google proves the address; a password account may never
 * have. Neither the console nor any other tool lists them
 * (docs/plans/2026-12-17-live-build-against-main-rules.md, step B).
 *
 * READ ONLY, and it says so in its shape: this module calls exactly two
 * things, `auth.listUsers` (the account list, page by page) and `db.getAll`
 * (the staff record of an account that is already a candidate, and whether
 * it is active). It sets no
 * claim, writes no record and deletes nothing; tests/platform/
 * unverifiedTeacherSignInsReport.test.mjs runs it against clients that throw
 * on anything else.
 *
 * What it keeps of an account is only what it gives back: for a found
 * account its address, the names of its sign-in providers and where its
 * teacher role comes from. The account list hands this program every field
 * of an account, its password hash among them; it keeps and prints none of
 * a hash, a token or a uid. An account that is not found is counted, not kept.
 */
import { isRootAdminEmail } from '../../functions/shared/rolePolicy.mjs';
import { TEACHER_RECORDS } from './districtClaimsBackfill.mjs';

export const REPORT_FILE = 'unverified-teacher-sign-ins.txt';
export const DEFAULT_PAGE_SIZE = 500;
/** The custom claims slice R of the district administrators' work will issue; today no sign-in should carry either. */
export const ADMIN_CLAIMS = Object.freeze(['districtAdmin', 'platformAdmin']);
/** Where a teacher role can come from, in the order they are printed. */
export const ROLE_SOURCES = Object.freeze({
  claim: 'the sign-in carries the teacher role',
  staffRecord: 'a staff record names this address',
  rootAdministrator: 'the platform administrator\'s address',
});

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isPlain = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const normalEmail = (value) => (isText(value) ? value.trim().toLowerCase() : '');

/** The provider names of an account, sorted, each once: `password`, `google.com`, ... */
export const providersOf = (user) => [...new Set((Array.isArray(user?.providerData) ? user.providerData : [])
  .map((entry) => entry?.providerId).filter(isText))].sort();

/**
 * Where an account's teacher role comes from, as keys of ROLE_SOURCES; empty when it has none.
 * `hasStaffRecord` is whether teacherDirectory holds its address and does not say `active: false`.
 */
export const roleSourcesOf = (user, hasStaffRecord) => {
  const claims = isPlain(user?.customClaims) ? user.customClaims : {};
  return [
    ...(claims.role === 'teacher' ? ['claim'] : []),
    ...(hasStaffRecord ? ['staffRecord'] : []),
    ...(isRootAdminEmail(normalEmail(user?.email)) ? ['rootAdministrator'] : []),
  ];
};

/** Every account, page by page (the Admin SDK's listUsers). */
const pagesOf = async function* (auth, pageSize) {
  let token;
  do {
    // eslint-disable-next-line no-await-in-loop
    const page = await auth.listUsers(pageSize, token);
    token = page.pageToken;
    yield page.users;
  } while (token);
};

/**
 * The report. Reads the account list, and the staff record of each account
 * whose address is not verified (only those: a verified account is never a
 * finding, so its record is not asked for).
 *
 * {
 *   accounts, unverifiedAccounts,
 *   unverifiedTeachers: [{ email, providers: [...], roleSources: [...] }],   sorted by address
 *   adminClaims: { districtAdmin: n, platformAdmin: n }                       sign-ins carrying each claim, whatever its value
 * }
 */
export const gatherUnverifiedTeacherSignIns = async ({ auth, db, pageSize = DEFAULT_PAGE_SIZE } = {}) => {
  const report = {
    accounts: 0,
    unverifiedAccounts: 0,
    unverifiedTeachers: [],
    adminClaims: Object.fromEntries(ADMIN_CLAIMS.map((name) => [name, 0])),
  };
  for await (const users of pagesOf(auth, pageSize)) {
    const candidates = [];
    for (const user of users) {
      report.accounts += 1;
      const claims = isPlain(user?.customClaims) ? user.customClaims : {};
      for (const name of ADMIN_CLAIMS) if (Object.hasOwn(claims, name)) report.adminClaims[name] += 1;
      // The rules refuse exactly `email_verified == false`; an account with no address has nothing to verify.
      if (user?.emailVerified !== false || !normalEmail(user?.email)) continue;
      report.unverifiedAccounts += 1;
      candidates.push(user);
    }
    if (!candidates.length) continue;
    // eslint-disable-next-line no-await-in-loop
    const records = await db.getAll(...candidates.map((user) => db.doc(`${TEACHER_RECORDS}/${normalEmail(user.email)}`)));
    candidates.forEach((user, index) => {
      // A staff record that says `active: false` gives no role (functions/accountsFunctions.js isAuthorizedTeacher).
      const roleSources = roleSourcesOf(user, records[index]?.exists === true && records[index].data()?.active !== false);
      if (!roleSources.length) return;
      report.unverifiedTeachers.push({ email: normalEmail(user.email), providers: providersOf(user), roleSources });
    });
  }
  report.unverifiedTeachers.sort((a, b) => a.email.localeCompare(b.email));
  return report;
};

/** What the screen shows: counts only, never an address. */
export const countLines = (report) => [
  `Sign-in accounts read: ${report.accounts}.`,
  `Teacher sign-ins whose address is NOT verified: ${report.unverifiedTeachers.length}.`,
  ...(report.unverifiedTeachers.length ? [
    `  of them with a password sign-in: ${report.unverifiedTeachers.filter((entry) => entry.providers.includes('password')).length};`,
    `  of them carrying the teacher role on the sign-in itself (the ones the rules will refuse): ${report.unverifiedTeachers.filter((entry) => entry.roleSources.includes('claim')).length}.`,
  ] : []),
  `Accounts whose address is not verified, teacher or not: ${report.unverifiedAccounts}.`,
  ...ADMIN_CLAIMS.map((name) => `Sign-ins already carrying the claim "${name}": ${report.adminClaims[name]} (expected 0).`),
];

/** The private list: one line for each found account, with its address, its providers and where the role comes from. Nothing else. */
export const listText = (report, { project, checkedAt }) => [
  `Teacher sign-ins whose address is not verified. Project ${project}, read at ${checkedAt}.`,
  'This file names staff: keep it private and delete it when the accounts are settled.',
  '',
  ...countLines(report),
  '',
  ...(report.unverifiedTeachers.length
    ? report.unverifiedTeachers.map((entry) => `${entry.email} | sign-in: ${entry.providers.join(', ') || 'none recorded'} | teacher because: ${entry.roleSources.map((source) => ROLE_SOURCES[source]).join('; ')}`)
    : ['None found.']),
  '',
].join('\n');
