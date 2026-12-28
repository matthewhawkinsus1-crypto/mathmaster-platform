// ADDING THE DISTRICT TO THE SIGN-IN ACCOUNTS THAT ALREADY EXIST (priorities
// item 9, second half; docs/plans/2026-12-10-district-claims-design.md, step b;
// the lead's decisions C1-C6).
//
// Every sign-in path now writes its claims through signInClaims
// (functions/shared/districtTenancy.mjs). An account that already holds a
// role and is not re-checked at sign-in keeps its old claims; this goes
// through the account list once and gives each such account its district,
// through the same function, so it obeys the same switch.
//
//   countClaims({ ... })          DRY RUN (C1): reads the account list and each account's record; writes nothing
//   backfillClaims({ ... })       writes; refuses unless every condition below holds
//
// IT REFUSES, before anything is written, unless (C1, C2):
//   - the operator typed the project, the district, their name, a new
//     directory for the report, and "I understand this writes";
//   - giving sign-ins a district is switched on (DISTRICT_TENANCY.issueDistrictClaim);
//   - the district's own record exists, says "active", and is the only one.
//
// FOR EACH ACCOUNT (C3, C4):
//   - no claims, empty claims, or no role: left, counted `noRole`;
//   - a role and this district already: counted, left;
//   - a role and ANOTHER district: the run STOPS, with the uid;
//   - a role and no district: its own record is read from the database (a
//     teacher: teacherDirectory/{email}; a student: grades/{studentId}), and
//     its claims become signInClaims(claims, record): every claim it had,
//     exactly, plus `district`. An account whose record cannot be found is
//     counted `noRecord` and LEFT: a district is never given by guess.
//   - each account is read again just before it is written, and its claims
//     worked out again from what it holds then.
//
// PACED (C5): page by page, with a pause; a journal after each page; --resume
// continues from it; a report at the end. The report and the journal name an
// account only by uid, and only the ones that could not be handled. Never an
// email.

import fs from 'node:fs';
import path from 'node:path';

import { DISTRICT_FIELD, accountDistrictId, namesNoDistrict, signInClaims } from '../../functions/shared/districtTenancy.mjs';
import { districtRecordReasons } from './districtBackfill.mjs';

export const CLAIMS_JOURNAL_FILE = 'claims-backfill-journal.json';
export const CLAIMS_REPORT_FILE = 'claims-backfill-report.json';
export const CLAIMS_REPORT_TEXT_FILE = 'claims-backfill-report.md';
export const CLAIMS_REPORT_KIND = 'mathmaster-district-claims-backfill-report';
export const CLAIMS_COUNTERS = Object.freeze(['seen', 'claimed', 'alreadyThisDistrict', 'noRole', 'noRecord', 'couldNotBeClaimed']);
export const DEFAULT_CLAIMS_PACING = Object.freeze({ pageSize: 100, pauseMs: 1000 });
export const TEACHER_RECORDS = 'teacherDirectory';
export const STUDENT_RECORDS = 'grades';

/** A run refused before anything was written. `reasons` is every reason found. */
export class DistrictClaimsRefused extends Error {
  constructor(reasons) {
    super(`The claims backfill was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'DistrictClaimsRefused';
    this.reasons = reasons;
  }
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isPlain = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const zeroCounters = () => Object.fromEntries(CLAIMS_COUNTERS.map((name) => [name, 0]));
const directoryEntries = (directory) => (fs.existsSync(directory) ? fs.readdirSync(directory) : []);
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

/** Whether `next` is exactly `claims` plus `district` and nothing else (C4): every claim kept, none changed, one added. */
export const isExactMerge = (claims, next, district) => isPlain(next)
  && next[DISTRICT_FIELD] === district
  && Object.keys(claims).every((name) => Object.hasOwn(next, name) && same(next[name], claims[name]))
  && same(Object.keys(next).filter((name) => !Object.hasOwn(claims, name)), [DISTRICT_FIELD]);

/** Where an account's own record is (C3): a teacher's by email, a student's by the studentId claim. Null when it has none. */
export const recordPathFor = (user) => {
  const claims = isPlain(user?.customClaims) ? user.customClaims : {};
  if (claims.role === 'teacher') return isText(user?.email) ? `${TEACHER_RECORDS}/${user.email.trim().toLowerCase()}` : null;
  if (claims.role === 'student') return isText(claims.studentId) && !claims.studentId.includes('/') ? `${STUDENT_RECORDS}/${claims.studentId}` : null;
  return null;
};

/**
 * What happens to one account (C3), from its claims and its record.
 * { verdict: 'noRole' | 'already' | 'stop' | 'noRecord' | 'claim' | 'couldNot', why? }
 * `record` is the record's data, or null when there is none.
 */
export const accountClaimVerdict = (user, record, district) => {
  const claims = isPlain(user?.customClaims) ? user.customClaims : {};
  if (Object.keys(claims).length === 0 || !isText(claims.role)) return { verdict: 'noRole' };
  const held = claims[DISTRICT_FIELD];
  if (held === district) return { verdict: 'already' };
  if (held !== undefined) return { verdict: 'stop', why: `Its claims say the district "${held}".` };
  if (!record) return { verdict: 'noRecord', why: recordPathFor(user) ? 'Its own record was not found.' : 'It has no record to read (no email for a teacher, no studentId for a student, or a role this script does not know).' };
  let recordDistrict;
  try {
    recordDistrict = accountDistrictId(record);
  } catch (error) {
    return { verdict: 'couldNot', why: String(error?.message ?? error) };
  }
  if (recordDistrict !== district) return { verdict: 'stop', why: `Its record belongs to the district "${recordDistrict}".` };
  return { verdict: 'claim' };
};

const readRecord = async (db, user) => {
  const where = recordPathFor(user);
  if (!where) return null;
  const [snapshot] = await db.getAll(db.doc(where));
  return snapshot.exists ? snapshot.data() : null;
};

/** Every account, page by page (the Admin SDK's listUsers). */
const pagesOf = async function* (auth, pageSize, pageToken = undefined) {
  let token = pageToken ?? undefined;
  do {
    // eslint-disable-next-line no-await-in-loop
    const page = await auth.listUsers(pageSize, token);
    token = page.pageToken;
    yield { users: page.users, next: token ?? null };
  } while (token);
};

/**
 * DRY RUN (C1): counts only. Reads the account list and each account's record; writes nothing. Two are parts of
 * others: `noRecordDisabled` of noRecord (nobody can sign in with a disabled account), and `recordNamesNone` of
 * wouldClaim (the account's record names no district).
 */
export const countClaims = async ({ auth, db, district, pageSize = DEFAULT_CLAIMS_PACING.pageSize } = {}) => {
  const counts = { accounts: 0, wouldClaim: 0, alreadyThisDistrict: 0, anotherDistrict: 0, noRole: 0, noRecord: 0, noRecordDisabled: 0, recordNamesNone: 0, couldNotBeClaimed: 0 };
  const key = { claim: 'wouldClaim', already: 'alreadyThisDistrict', stop: 'anotherDistrict', noRole: 'noRole', noRecord: 'noRecord', couldNot: 'couldNotBeClaimed' };
  for await (const { users } of pagesOf(auth, pageSize)) {
    for (const user of users) {
      counts.accounts += 1;
      const claims = isPlain(user?.customClaims) ? user.customClaims : {};
      const needsRecord = isText(claims.role) && claims[DISTRICT_FIELD] === undefined;
      // eslint-disable-next-line no-await-in-loop
      const record = needsRecord ? await readRecord(db, user) : null;
      const { verdict } = accountClaimVerdict(user, record, district);
      counts[key[verdict]] += 1;
      if (verdict === 'noRecord' && user.disabled === true) counts.noRecordDisabled += 1;
      if (verdict === 'claim' && namesNoDistrict(record[DISTRICT_FIELD])) counts.recordNamesNone += 1;
    }
  }
  return counts;
};

/** A run stopped at an account of another district (C3). */
class ClaimsStopped extends Error {
  constructor(uid, why) {
    super(`Stopped at the account ${uid}: ${why}`);
    this.uid = uid;
    this.why = why;
  }
}

const reportText = (report) => [
  '# District sign-in claims backfill',
  '',
  report.outcome === 'complete'
    ? `Every account with a role and a record now carries the district "${report.district}" (project "${report.project}").`
    : report.outcome === 'stopped'
      ? `**STOPPED** at the account \`${report.stoppedAt}\`: ${report.stoppedBecause} Nothing after it was read.`
      : '**NOT COMPLETE.** Some accounts were left; they are listed below by uid.',
  '',
  `- District: ${report.district}`,
  `- Project: ${report.project}`,
  `- Carried out by: ${report.operator}`,
  `- Tool: ${report.tool?.name ?? ''} ${report.tool?.gitSha ?? ''}`.trimEnd(),
  `- Started: ${report.startedAt}${report.resumed ? ' (resumed)' : ''}`,
  `- Finished: ${report.completedAt}`,
  '',
  '| Counter | Accounts |',
  '| --- | ---: |',
  ...CLAIMS_COUNTERS.map((name) => `| ${name} | ${report.counters[name]} |`),
  '',
  ...(report.left.length ? ['## Left, by uid', '', ...report.left.map((entry) => `- \`${entry.uid}\` (${entry.counter}): ${entry.reason}`), ''] : []),
].join('\n');

/** Give existing sign-in accounts their district (C1-C5). `claimSwitchOn`: the checkout's issueDistrictClaim, passed by the script. */
export const backfillClaims = async ({
  auth = null, db = null, district, project = '', operator = '', outDir = '', confirmWrites = false, claimSwitchOn = false,
  pageSize = DEFAULT_CLAIMS_PACING.pageSize, pauseMs = DEFAULT_CLAIMS_PACING.pauseMs, resume = false,
  sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }), now = () => new Date(), tool = {}, beforeStep = null,
} = {}) => {
  const reasons = [];
  if (!confirmWrites) reasons.push('This writes to sign-in accounts. It runs only with --i-understand-this-writes typed out.');
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(district)) reasons.push('The district is needed, typed out (--district).');
  if (!isText(operator)) reasons.push('The name of the person running it is needed (--operator): the report says by whom.');
  if (!isText(outDir)) reasons.push('A directory for the journal and the report is needed (--out).');
  if (!claimSwitchOn) reasons.push('Giving sign-ins a district is switched off (DISTRICT_TENANCY.issueDistrictClaim). It is the owner\'s go-ahead to turn it on; until then nothing is written.');
  if (!auth) reasons.push('There is no sign-in account service.');
  if (!db) reasons.push('There is no database to read each account\'s record from.');
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 1000) reasons.push('The page size is a whole number from 1 to 1000.');
  if (!Number.isInteger(pauseMs) || pauseMs < 0) reasons.push('The pause between pages is a whole number of milliseconds.');
  const journalFile = isText(outDir) ? path.join(outDir, CLAIMS_JOURNAL_FILE) : '';
  let journal = null;
  if (isText(outDir)) {
    const entries = directoryEntries(outDir);
    if (entries.includes(CLAIMS_REPORT_FILE)) reasons.push(`"${outDir}" already holds a report. A finished run is never run over: use a new directory.`);
    else if (resume) {
      try {
        journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
      } catch {
        journal = null;
      }
      if (!journal) reasons.push(`There is no journal in "${outDir}" to resume from.`);
      else if (journal.project !== project || journal.district !== district) reasons.push('The journal is for a different project or district.');
    } else if (entries.length) {
      reasons.push(entries.includes(CLAIMS_JOURNAL_FILE) ? `"${outDir}" holds the journal of a run that did not finish. Finish it with --resume.` : `"${outDir}" is not empty. The journal and report are written to a new directory.`);
    }
  }
  if (reasons.length) throw new DistrictClaimsRefused(reasons);
  reasons.push(...await districtRecordReasons(db, district));
  if (reasons.length) throw new DistrictClaimsRefused(reasons);

  // ---- The first write of any kind: the journal. ----
  const startedAt = now();
  fs.mkdirSync(outDir, { recursive: true });
  const counters = journal ? { ...zeroCounters(), ...journal.counters } : zeroCounters();
  const left = journal ? [...(journal.left ?? [])] : [];
  let pageToken = journal?.pageToken ?? null;
  const writeJournal = () => {
    journal = { project, district, operator, startedAt: journal?.startedAt ?? startedAt.toISOString(), pageToken, counters, left };
    fs.writeFileSync(journalFile, `${JSON.stringify(journal, null, 2)}\n`);
  };
  writeJournal();

  const leave = (uid, counter, reason) => {
    counters[counter] += 1;
    left.push({ uid, counter, reason });
  };
  const handle = async (listed) => {
    // Worked out again from the account as it is now (C3).
    let user;
    try {
      user = await auth.getUser(listed.uid);
    } catch (error) {
      if (error?.code === 'auth/user-not-found') return leave(listed.uid, 'couldNotBeClaimed', 'It was deleted while the run was going.');
      throw error;
    }
    const claims = isPlain(user.customClaims) ? user.customClaims : {};
    const record = isText(claims.role) && claims[DISTRICT_FIELD] === undefined ? await readRecord(db, user) : null;
    const { verdict, why } = accountClaimVerdict(user, record, district);
    if (verdict === 'noRole') { counters.noRole += 1; return undefined; }
    if (verdict === 'already') { counters.alreadyThisDistrict += 1; return undefined; }
    if (verdict === 'stop') throw new ClaimsStopped(user.uid, why);
    if (verdict === 'noRecord') return leave(user.uid, 'noRecord', why);
    if (verdict === 'couldNot') return leave(user.uid, 'couldNotBeClaimed', why);
    let next;
    try {
      next = signInClaims(claims, record);
    } catch (error) {
      return leave(user.uid, 'couldNotBeClaimed', String(error?.message ?? error));
    }
    // Merging only (C4): every claim it had, exactly, and `district`; nothing else.
    if (!isExactMerge(claims, next, district)) {
      return leave(user.uid, 'couldNotBeClaimed', 'Its claims would not have been exactly its old ones plus this district.');
    }
    try {
      await auth.setCustomUserClaims(user.uid, next);
      counters.claimed += 1;
    } catch (error) {
      return leave(user.uid, 'couldNotBeClaimed', String(error?.message ?? error));
    }
    return undefined;
  };

  let outcome = 'complete';
  let stoppedAt = null;
  let stoppedBecause = null;
  try {
    for await (const { users, next } of pagesOf(auth, pageSize, pageToken ?? undefined)) {
      if (beforeStep) await beforeStep(); // eslint-disable-line no-await-in-loop
      for (const user of users) {
        counters.seen += 1;
        // eslint-disable-next-line no-await-in-loop
        await handle(user);
      }
      pageToken = next;
      writeJournal();
      // eslint-disable-next-line no-await-in-loop
      if (next) await sleep(pauseMs);
    }
    if (left.length) outcome = 'not-complete';
  } catch (error) {
    if (!(error instanceof ClaimsStopped)) throw error;
    outcome = 'stopped';
    stoppedAt = error.uid;
    stoppedBecause = error.why;
    writeJournal();
  }

  const report = {
    kind: CLAIMS_REPORT_KIND, schemaVersion: 1, outcome, stoppedAt, stoppedBecause,
    project, district, operator, tool, pageSize, pauseMs,
    startedAt: journal.startedAt, completedAt: now().toISOString(), resumed: resume === true,
    counters: { ...counters }, left,
  };
  fs.writeFileSync(path.join(outDir, CLAIMS_REPORT_FILE), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
  fs.writeFileSync(path.join(outDir, CLAIMS_REPORT_TEXT_FILE), reportText(report), { flag: 'wx' });
  return report;
};

/**
 * Whether giving sign-ins a district counts as on for this run (C2). The
 * checkout's switch decides. Against the emulators only, a test may stand it
 * in as on with MATHMASTER_CLAIMS_EMULATOR_SWITCH=on: refused anywhere else.
 */
export const EMULATOR_CLAIMS_VARIABLE = 'MATHMASTER_CLAIMS_EMULATOR_SWITCH';
export const claimSwitchForRun = ({ shipped, env = process.env, project = '' }) => {
  const asked = env[EMULATOR_CLAIMS_VARIABLE];
  if (asked === undefined || asked === '') return { on: shipped === true, standIn: false, problem: null };
  if (asked !== 'on') return { on: false, standIn: false, problem: `${EMULATOR_CLAIMS_VARIABLE} may only be "on".` };
  if (!env.FIREBASE_AUTH_EMULATOR_HOST || !env.FIRESTORE_EMULATOR_HOST || !String(project).startsWith('demo-')) {
    return { on: false, standIn: false, problem: `${EMULATOR_CLAIMS_VARIABLE} works only against the Auth and Firestore emulators with a demo- project. It is never a way to give a real project's accounts a district.` };
  }
  return { on: true, standIn: true, problem: null };
};
