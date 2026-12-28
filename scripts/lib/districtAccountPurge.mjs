// DELETING ONE DISTRICT'S SIGN-IN ACCOUNTS AND STORED FILES.
//
// WHETHER THIS IS EVER RUN, AND BY WHOM, IS THE OWNER'S DECISION (decision 4
// in docs/commercial/data-export-and-deletion.md), AND IT IS STILL OPEN. It is
// built dry-run and unexecuted, so that "yes" costs nothing more and "no"
// costs nothing. No test and no session has run it against a real project.
//
// It is a separate step from the record purge (districtPurge.mjs), behind its
// own flag, because it deletes outside the database: Firebase Authentication
// accounts and Cloud Storage files.
//
//   purgeDistrictAccounts({ ... })   DRY RUN unless `execute` is true.
//
// IT REFUSES UNLESS ALL OF THIS IS TRUE, and says every reason it found,
// before anything is deleted or written:
//
//   1. `execute`, the project, the bucket, `confirmDeletes`,
//      `confirmAccountsAndFiles` and the operator's name were all given;
//   2. a completed export of THIS district from THIS project is supplied,
//      reads back clean, says it is complete, and matched records the same way
//      this run does (the same checks as the record purge: exportReasons);
//   3. the district's record says status `ended`, says when (`endedAt`), and
//      that date plus its retention period has passed (purgeAllowedByRecord);
//   4. when one district is being assumed, no other district has a record.
//
// WHAT "THIS DISTRICT'S" MEANS TODAY. No sign-in account carries a district
// claim and no stored file sits under a district's path, so neither can say
// whose it is. An account or a file is the district's only when a record in
// the district's verified export proves it:
//
//   a student account   its uid is exactly `student:<KEY>`, where KEY is the
//                       sign-in key (trimmed, upper case: functions/lib/auth.js
//                       studentIdKey) of exactly one student whose
//                       `grades/{studentId}` record is in the export; its
//                       claims say role "student" and that same studentId; it
//                       has no email.
//   a Google account    a `studentDirectory/{email}` record in the export names
//   of a student        its uid and one student of the export, its email is that
//                       email, and its claims say role "student" and that same
//                       studentId.
//   a teacher account   its uid is the `uid` of a `teacherDirectory/{email}`
//                       record in the export, its email is that email, its
//                       claims say role "teacher", and neither the record nor
//                       the account is the platform administrator's.
//   a stored file       it is `classroomResources/{teacherUid}/{assignmentId}/{name}`
//                       (the only place the backend writes files:
//                       functions/classroomFunctions.js), `assignments/{assignmentId}`
//                       is in the export, and the file's own labels
//                       (mathMasterAssignmentId, mathMasterTeacherUid) agree
//                       with its place.
//
// AND ITS OWN LABEL. An account whose claims carry a `district` other than the
// one being purged is never deleted, whatever the export says (a student who
// moved after the export). An account with NO `district` label is judged as
// above, but is deleted only when the operator typed back how many such
// accounts the plan holds (--acknowledge-unlabelled-accounts <n>): nothing
// outside the export says it is this district's.
//
// Anything else is NEVER deleted. What looks like the district's but cannot
// be proven is listed by name in the certificate, with the reason; everything
// else is only counted.
//
// WHAT IT WRITES: nothing to the database. To `outDir`, a journal before the
// first delete (the exact accounts and files it planned, so a run that is cut
// off can be finished with `resume` and never reach anything new), and a
// certificate when it is done. After the deletes it lists the accounts and
// files again; anything provably the district's still there makes the
// certificate say NOT COMPLETE.

import fs from 'node:fs';
import path from 'node:path';

import { isRootAdminEmail } from '../../functions/shared/rolePolicy.mjs';
import { DISTRICT_RECORDS_COLLECTION, canonicalJson, exportFileFor, firestoreBackendOf, sha256 } from './districtExport.mjs';
import { readExportFile, verifyDistrictExport } from './districtExportVerify.mjs';
import { exportReasons, purgeAllowedByRecord } from './districtPurge.mjs';

export const ACCOUNT_DELETION_CERTIFICATE_KIND = 'mathmaster-district-account-deletion-certificate';
export const ACCOUNT_DELETION_CERTIFICATE_VERSION = 1;
export const ACCOUNT_PURGE_JOURNAL_FILE = 'account-purge-journal.json';
/**
 * THE LIST TO REVIEW (operator tools safety audit, finding 6). --execute
 * without --plan computes exactly which accounts and files would be deleted,
 * writes them here (0600: they name every account and file) with their
 * sha256, and stops: nothing is deleted. --execute --plan <sha256> deletes
 * only when what would be deleted now is that list, unchanged.
 */
export const ACCOUNT_PURGE_PLAN_FILE = 'account-purge-plan.json';
export const ACCOUNT_PURGE_PLAN_KIND = 'mathmaster-account-purge-plan';
export const ACCOUNT_CERTIFICATE_FILE = 'account-deletion-certificate.json';
export const ACCOUNT_CERTIFICATE_TEXT_FILE = 'account-deletion-certificate.md';
export const STUDENT_UID_PREFIX = 'student:';
export const CLASSROOM_RESOURCES_PREFIX = 'classroomResources/';

/** What cannot be proven today, and what would make it provable. Written into every certificate. */
export const PROOF_GAPS = Object.freeze([
  'An account is matched to the district only through a record in its export (a roster record for a student, a teacher directory record for a teacher). An account whose record is not in the export cannot be matched and is left. An account labelled with another district (claims.district) is left. An account with no label is deleted only when the operator acknowledged how many there were; nothing but the export says it is the district\'s.',
  'A student account is keyed by the student\'s id alone (student:<ID>), across every district. Two districts that used the same student id would share one account. Today one roster collection holds one record per id, so the export decides; once districts can share an id, the account needs a district claim before it can be matched.',
  'A Google account a student signs in with is matched only through the export\'s studentDirectory record of it. One that never finished linking, or that a teacher unlinked, has no record: it cannot be matched and is left.',
  'No stored file sits under a district\'s path. A file is matched only through the assignment it belongs to. A file of an assignment that is no longer in the export, or a file anywhere other than classroomResources/, is left.',
]);

/** A step that was refused. `reasons` is every reason found, as sentences. */
export class DistrictAccountPurgeRefused extends Error {
  constructor(reasons) {
    super(`The account and file deletion was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'DistrictAccountPurgeRefused';
    this.reasons = reasons;
  }
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const lower = (value) => String(value ?? '').trim().toLowerCase();
/** The key a student signs in with (functions/lib/auth.js studentIdKey). */
export const studentSignInKey = (studentId) => String(studentId ?? '').trim().toUpperCase();

/** The people and assignments the district's export proves are the district's. */
export const districtIdentitiesFromExport = (exportDir, manifest) => {
  const exported = new Set(manifest.collections.map((entry) => entry.collection));
  const topRecords = (collection) => (exported.has(collection) ? readExportFile(path.join(exportDir, exportFileFor(collection))) : [])
    .filter((record) => record.path.split('/').length === 2);
  const studentsByKey = new Map();
  topRecords('grades').forEach((record) => {
    const key = studentSignInKey(record.id);
    studentsByKey.set(key, [...(studentsByKey.get(key) ?? []), record.id]);
  });
  const teachersByUid = new Map();
  topRecords('teacherDirectory').forEach((record) => {
    const uid = typeof record.data.uid === 'string' ? record.data.uid : '';
    if (!uid) return;
    teachersByUid.set(uid, [...(teachersByUid.get(uid) ?? []), { email: lower(record.id), rootAdmin: record.data.accessLevel === 'rootAdmin' }]);
  });
  const teacherEmails = new Set([...teachersByUid.values()].flat().map((entry) => entry.email));
  const assignments = new Set(topRecords('assignments').map((record) => record.id));
  const studentLinksByUid = new Map();
  topRecords('studentDirectory').forEach((record) => {
    const uid = typeof record.data.uid === 'string' ? record.data.uid : '';
    if (!uid) return;
    studentLinksByUid.set(uid, [...(studentLinksByUid.get(uid) ?? []), { email: lower(record.id), studentId: record.data.studentId }]);
  });
  return { district: manifest.district, studentsByKey, teachersByUid, teacherEmails, assignments, studentLinksByUid };
};

/**
 * Whose a sign-in account is, as far as the export can prove.
 * { verdict: 'district', kind } | { verdict: 'protected', why } | { verdict: 'unproven', why } | { verdict: 'other' }
 * Only 'district' is ever deleted. 'unproven' is an account that looks like
 * the district's and could not be proven; 'other' is no sign of it.
 */
export const accountVerdict = (user, identities) => {
  const judged = verdictByExport(user, identities);
  if (judged.verdict !== 'district' || !hasDistrictLabel(user) || user.customClaims.district === identities.district) return judged;
  return { verdict: 'unproven', why: 'It is labelled as another district\'s account.' };
};

const hasDistrictLabel = (user) => (user?.customClaims?.district ?? null) !== null;

const verdictByExport = (user, identities) => {
  const uid = String(user?.uid ?? '');
  const email = lower(user?.email);
  const claims = user?.customClaims ?? {};
  if (isRootAdminEmail(email) || claims.rootAdmin === true || claims.admin === true) return { verdict: 'protected', why: 'The platform administrator\'s account is never deleted.' };
  if (uid.startsWith(STUDENT_UID_PREFIX)) {
    const ids = identities.studentsByKey.get(uid.slice(STUDENT_UID_PREFIX.length)) ?? [];
    if (!ids.length) return { verdict: 'other' };
    if (ids.length > 1) return { verdict: 'unproven', why: `More than one student in the export signs in with this key (${ids.join(', ')}).` };
    if (claims.role !== 'student' || claims.studentId !== ids[0]) return { verdict: 'unproven', why: `Its claims do not say it is the student "${ids[0]}".` };
    if (email) return { verdict: 'unproven', why: 'A student account has no email, and this one has one.' };
    return { verdict: 'district', kind: 'student' };
  }
  const entries = identities.teachersByUid.get(uid) ?? [];
  if (entries.length) {
    if (entries.some((entry) => entry.rootAdmin)) return { verdict: 'protected', why: 'The teacher directory says this is the platform administrator.' };
    if (entries.length > 1) return { verdict: 'unproven', why: 'More than one teacher directory record names this account.' };
    if (email !== entries[0].email) return { verdict: 'unproven', why: 'Its email is not the email of the teacher directory record that names it.' };
    if (claims.role !== 'teacher') return { verdict: 'unproven', why: 'Its claims do not say it is a teacher.' };
    return { verdict: 'district', kind: 'teacher' };
  }
  const links = identities.studentLinksByUid.get(uid) ?? [];
  if (links.length) {
    if (links.length > 1) return { verdict: 'unproven', why: 'More than one student directory record names this account.' };
    const [link] = links;
    if (![...identities.studentsByKey.values()].flat().includes(link.studentId)) return { verdict: 'unproven', why: 'The student directory record that names it is for a student who is not in the export.' };
    if (email !== link.email) return { verdict: 'unproven', why: 'Its email is not the email of the student directory record that names it.' };
    if (identities.teacherEmails.has(email)) return { verdict: 'unproven', why: 'Its email is also a teacher of the district\'s.' };
    if (claims.role !== 'student' || claims.studentId !== link.studentId) return { verdict: 'unproven', why: 'Its claims do not say it is the student its directory record names.' };
    return { verdict: 'district', kind: 'student' };
  }
  if (claims.role === 'student' && [...identities.studentsByKey.values()].flat().includes(claims.studentId)) return { verdict: 'unproven', why: `Its claims name the district's student "${claims.studentId}", but it is not that student's sign-in account (${STUDENT_UID_PREFIX}<ID>).` };
  if (email && identities.teacherEmails.has(email)) return { verdict: 'unproven', why: 'Its email is a teacher of the district\'s, but the teacher directory names another account.' };
  return { verdict: 'other' };
};

/** Whose a stored file is, as far as the export can prove. The same verdicts as accountVerdict. */
export const fileVerdict = (file, identities) => {
  const name = String(file?.name ?? '');
  if (!name.startsWith(CLASSROOM_RESOURCES_PREFIX)) return { verdict: 'other' };
  const segments = name.split('/');
  if (segments.length !== 4 || segments.some((segment) => segment === '')) return { verdict: 'other' };
  const [, teacherUid, assignmentId] = segments;
  if (!identities.assignments.has(assignmentId)) {
    return identities.teachersByUid.has(teacherUid) ? { verdict: 'unproven', why: `It is filed under a teacher of the district's, but its assignment "${assignmentId}" is not in the export.` } : { verdict: 'other' };
  }
  const labels = file?.metadata?.metadata ?? {};
  if (labels.mathMasterAssignmentId !== assignmentId || labels.mathMasterTeacherUid !== teacherUid) return { verdict: 'unproven', why: 'Its own labels do not agree with the place it is stored.' };
  return { verdict: 'district', kind: 'file' };
};

/** Every sign-in account, page by page (the Admin SDK's listUsers). */
const listAccounts = async (auth) => {
  const users = [];
  let pageToken;
  do {
    // eslint-disable-next-line no-await-in-loop
    const page = await auth.listUsers(1000, pageToken);
    users.push(...page.users);
    pageToken = page.pageToken;
  } while (pageToken);
  return users.sort((left, right) => (left.uid < right.uid ? -1 : left.uid > right.uid ? 1 : 0));
};

/** Every stored file in the bucket (the Admin SDK's getFiles). */
const listFiles = async (bucket) => {
  const [files] = await bucket.getFiles({ autoPaginate: true });
  return [...files].sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0));
};

/** Sort what was listed into what is provably the district's, what is not, and why. */
const sortOut = (users, files, identities) => {
  const accounts = users.map((user) => ({ user, ...accountVerdict(user, identities) }));
  const stored = files.map((file) => ({ file, ...fileVerdict(file, identities) }));
  return {
    accounts: accounts.filter((entry) => entry.verdict === 'district'),
    files: stored.filter((entry) => entry.verdict === 'district'),
    unproven: [
      ...accounts.filter((entry) => entry.verdict === 'unproven').map((entry) => ({ what: `account ${entry.user.uid}`, why: entry.why })),
      ...stored.filter((entry) => entry.verdict === 'unproven').map((entry) => ({ what: `file ${entry.file.name}`, why: entry.why })),
    ],
    protectedAccounts: accounts.filter((entry) => entry.verdict === 'protected').length,
    otherAccounts: accounts.filter((entry) => entry.verdict === 'other').length,
    otherFiles: stored.filter((entry) => entry.verdict === 'other').length,
  };
};

const notFound = (error) => error?.code === 'auth/user-not-found' || error?.code === 404 || error?.code === '404';
const directoryEntries = (directory) => (fs.existsSync(directory) ? fs.readdirSync(directory) : []);

/** A certificate's own checksum: of everything in it but the checksum. */
export const accountCertificateChecksum = (certificate) => {
  const { certificateSha256: _left, ...rest } = certificate;
  return sha256(canonicalJson(rest));
};

const certificateText = (certificate) => [
  `# Sign-in account and stored file deletion certificate: ${certificate.district}`,
  '',
  certificate.complete
    ? `Every sign-in account and stored file that the district "${certificate.district}"'s export proves is the district's has been deleted (project "${certificate.project}", bucket "${certificate.bucket}").`
    : `**NOT COMPLETE.** Sign-in accounts and stored files of the district "${certificate.district}" were deleted (project "${certificate.project}", bucket "${certificate.bucket}"), but some are still there. See "Still there" below.`,
  '',
  `- Deleted: **${certificate.deleted.studentAccounts} student sign-in accounts, ${certificate.deleted.teacherAccounts} teacher sign-in accounts, ${certificate.deleted.files} stored files.**`,
  `- Started: ${certificate.startedAt}`,
  `- Finished: ${certificate.completedAt}`,
  `- Carried out by: ${certificate.operator}`,
  `- Accounts in the plan with no district label, acknowledged by the operator: ${certificate.unlabelledAccountsAcknowledged}.`,
  `- The district's contract ended: ${certificate.record.endedAt}. Retention period: ${certificate.record.purgeAfterEndDays} day(s). Deletion allowed from: ${certificate.record.purgeAllowedFrom}.`,
  `- The export that proved what is the district's: finished ${certificate.export.completedAt}, checksum ${certificate.export.manifestSha256}.`,
  '',
  '## Still there',
  '',
  ...(certificate.remaining.length ? certificate.remaining.map((entry) => `- ${entry}`) : ['Nothing that the export proves is the district\'s. The accounts and files were listed again after the deletes to check.']),
  '',
  '## Looked like the district\'s, not deleted because it could not be proven',
  '',
  ...(certificate.notDeleted.unproven.length ? certificate.notDeleted.unproven.map((entry) => `- ${entry.what}: ${entry.why}`) : ['None.']),
  '',
  `Also not deleted: ${certificate.notDeleted.protectedAccounts} protected account(s) (the platform administrator), ${certificate.notDeleted.otherAccounts} other account(s) and ${certificate.notDeleted.otherFiles} other file(s) with no sign of being the district's.`,
  '',
  '## What cannot be proven today',
  '',
  ...certificate.proofGaps.map((gap) => `- ${gap}`),
  '',
  `Certificate checksum: ${certificate.certificateSha256}`,
  '',
].join('\n');

export const purgeDistrictAccounts = async ({
  db = null, auth = null, bucket = null, bucketName = '', district, project = '', exportDir = '', outDir = '', execute = false,
  confirmDeletes = false, confirmAccountsAndFiles = false, operator = '', assumeSingleDistrict = false, resume = false,
  now = () => new Date(), currentDistrictId = null, tool = {}, plan = null, backend = null, readRecord = false,
  acknowledgedUnlabelled = null, beforeStep = null,
} = {}) => {
  if (!isText(district)) throw new DistrictAccountPurgeRefused(['A district id is needed, typed out: this step is for ONE district.']);
  if (!isText(exportDir)) throw new DistrictAccountPurgeRefused(['A completed export of the district is needed (its directory). It is what proves which accounts and files are the district\'s.']);
  const verified = verifyDistrictExport(exportDir);
  const fromExport = exportReasons({ verified, district, project, assumeSingleDistrict, currentDistrictId, backend: execute ? (backend ?? firestoreBackendOf(project)) : null });
  const identities = verified.ok ? districtIdentitiesFromExport(exportDir, verified.manifest) : null;
  const candidates = identities ? {
    students: [...identities.studentsByKey.values()].flat().length,
    teachers: [...identities.teachersByUid.values()].flat().length,
    assignments: identities.assignments.size,
  } : null;

  if (!execute) {
    // With `readRecord` (the script: --project typed on a dry run), the district's record is read, one document and
    // nothing written, and judged as the real run judges it (purgeAllowedByRecord, the record purge's own judge).
    const recordChecked = readRecord === true && Boolean(db);
    let fromRecord = [];
    if (recordChecked) {
      const [recordSnapshot] = await db.getAll(db.doc(`${DISTRICT_RECORDS_COLLECTION}/${district}`));
      fromRecord = purgeAllowedByRecord(recordSnapshot.exists ? recordSnapshot.data() : null, district, now()).reasons;
    }
    return {
      executed: false, outcome: 'dry-run', candidates, recordChecked,
      wouldRefuse: [...fromExport, ...fromRecord],
      checkedOnlyWhenExecuting: [
        ...(recordChecked ? [] : ['the district\'s record says status "ended", says when it ended, and its retention period has passed']),
        'no other district has a record (when a single district is assumed)',
        'which sign-in accounts and stored files exist, and which of them the export proves are the district\'s',
      ],
    };
  }

  // ---- Everything from here on is an execution. Every refusal comes before the first delete. ----
  const reasons = [];
  if (!confirmDeletes) reasons.push('This step deletes sign-in accounts and files. It runs only with --i-understand-this-deletes typed out.');
  if (!confirmAccountsAndFiles) reasons.push('This step is separate from the record purge. It runs only with --delete-sign-in-accounts-and-files typed out.');
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(bucketName)) reasons.push('The storage bucket is needed, typed out (--bucket).');
  if (!isText(operator)) reasons.push('The name of the person running this step is needed (--operator): the certificate says by whom.');
  if (!isText(outDir)) reasons.push('A directory for the certificate is needed (--out).');
  if (!db) reasons.push('There is no database to read the district\'s record from.');
  if (!auth) reasons.push('There is no sign-in account service.');
  if (!bucket) reasons.push('There is no storage bucket.');
  reasons.push(...fromExport);

  const journalFile = isText(outDir) ? path.join(outDir, ACCOUNT_PURGE_JOURNAL_FILE) : '';
  const manifestSha256 = verified.manifest?.manifestSha256 ?? null;
  let journal = null;
  if (isText(outDir)) {
    const entries = directoryEntries(outDir);
    if (entries.includes(ACCOUNT_CERTIFICATE_FILE)) reasons.push(`"${outDir}" already holds a certificate. This step is never run over a finished one.`);
    else if (resume) {
      try {
        journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
      } catch {
        journal = null;
      }
      if (!journal) reasons.push(`There is no journal in "${outDir}" to resume from.`);
      else if (journal.district !== district || journal.project !== project || journal.bucket !== bucketName || journal.manifestSha256 !== manifestSha256) reasons.push('The journal is for a different district, project, bucket or export. A run is resumed only with the export it started with.');
    } else if (plan !== null && entries.length === 1 && entries[0] === ACCOUNT_PURGE_PLAN_FILE) {
      // The directory the plan was written to: the deletion that plan was reviewed for.
    } else if (entries.length) {
      reasons.push(entries.includes(ACCOUNT_PURGE_JOURNAL_FILE)
        ? `"${outDir}" holds the journal of a run that did not finish. Finish it with --resume, with the same export.`
        : `"${outDir}" is not empty. The certificate is written to a new directory.`);
    }
  }
  if (reasons.length) throw new DistrictAccountPurgeRefused(reasons);

  const startedAt = now();
  // The district's record: ended, and the retention period over.
  const [recordSnapshot] = await db.getAll(db.doc(`${DISTRICT_RECORDS_COLLECTION}/${district}`));
  const allowed = purgeAllowedByRecord(recordSnapshot.exists ? recordSnapshot.data() : null, district, startedAt);
  reasons.push(...allowed.reasons);
  if (assumeSingleDistrict) {
    const others = (await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments()).map((ref) => ref.id).filter((id) => id !== district).sort();
    if (others.length) reasons.push(`A single district was assumed, but other districts have records (${others.join(', ')}). Their people would be matched as this district's.`);
  }
  if (reasons.length) throw new DistrictAccountPurgeRefused(reasons);

  // ---- What exists, and what of it the export proves is the district's. ----
  const found = sortOut(await listAccounts(auth), await listFiles(bucket), identities);
  const plannedAccounts = found.accounts.map((entry) => entry.user.uid);
  const plannedFiles = found.files.map((entry) => entry.file.name);
  if (resume) {
    // A run that was cut off: only what it planned at the start may be deleted now.
    const plannedBefore = new Set([...(journal.accounts ?? []), ...(journal.files ?? [])]);
    const strangers = [...plannedAccounts, ...plannedFiles].filter((name) => !plannedBefore.has(name));
    if (strangers.length) {
      throw new DistrictAccountPurgeRefused([`${strangers.length} account(s) or file(s) are provably the district's now but were not planned when the run began. Nothing is deleted that was not planned; export the district again and start a new run.`]);
    }
  }

  const unlabelled = found.accounts.filter((entry) => !hasDistrictLabel(entry.user)).length;

  // ---- Without --plan: the list, written for review, and nothing deleted. With it: that list, unchanged, or nothing. ----
  if (!resume) {
    const planned = {
      kind: ACCOUNT_PURGE_PLAN_KIND, district, project, bucket: bucketName, manifestSha256,
      accounts: [...plannedAccounts].sort(), files: [...plannedFiles].sort(),
    };
    const planSha256 = sha256(canonicalJson(planned));
    const counts = {
      studentAccounts: planned.accounts.filter((uid) => !identities.teachersByUid.has(uid)).length,
      teacherAccounts: planned.accounts.filter((uid) => identities.teachersByUid.has(uid)).length,
      files: planned.files.length,
      unlabelledAccounts: unlabelled,
    };
    if (plan === null) {
      fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
      fs.writeFileSync(path.join(outDir, ACCOUNT_PURGE_PLAN_FILE), `${JSON.stringify({ ...planned, planSha256 }, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
      return { executed: false, outcome: 'planned', planSha256, planFile: path.join(outDir, ACCOUNT_PURGE_PLAN_FILE), counts };
    }
    // THE REVIEWED FILE IS READ BACK (the audit's R6): --plan must be the sha256 of the list in
    // account-purge-plan.json as it is now, and that list must be exactly what would be deleted now. A file
    // edited (one account taken out, to spare it), reordered, cut or missing is refused, with nothing deleted:
    // what a person read and what is deleted are the same list, or nothing happens. And the file's TEXT must be
    // exactly what this writes for what it parses to: a key written twice (a person reads the first "accounts",
    // JSON.parse keeps the last) or anything else a reader could see differently is refused.
    const planFile = path.join(outDir, ACCOUNT_PURGE_PLAN_FILE);
    let reviewed = null;
    let reviewedText = null;
    try {
      reviewedText = fs.readFileSync(planFile, 'utf8');
      reviewed = JSON.parse(reviewedText);
    } catch {
      reviewed = null;
    }
    if (!reviewed || typeof reviewed !== 'object' || Array.isArray(reviewed)) {
      throw new DistrictAccountPurgeRefused([`The reviewed list (${ACCOUNT_PURGE_PLAN_FILE}) is not in ${outDir}, or cannot be read. --plan is used only beside the list it was printed for. Nothing was deleted.`]);
    }
    if (reviewedText !== `${JSON.stringify(reviewed, null, 2)}\n`) {
      throw new DistrictAccountPurgeRefused([`The text of ${ACCOUNT_PURGE_PLAN_FILE} is not exactly as it was written (a key written twice, or anything else changed in it), so what a person reads in it may not be what would be deleted. Nothing was deleted. Run --execute without --plan into a new directory, review the new list, and run again with its sha256.`]);
    }
    const { planSha256: writtenSha256, ...reviewedList } = reviewed;
    const reviewedSha256 = sha256(canonicalJson(reviewedList));
    if (reviewedSha256 !== writtenSha256 || reviewedSha256 !== plan) {
      throw new DistrictAccountPurgeRefused([`The list in ${ACCOUNT_PURGE_PLAN_FILE} is not the list --plan was printed for: it was edited, reordered or cut after it was written. Nothing was deleted. Nothing is deleted but exactly the list that was reviewed; to spare an account, leave it out of the export's proof, not the file.`]);
    }
    if (plan !== planSha256) {
      throw new DistrictAccountPurgeRefused([`What would be deleted now (${counts.studentAccounts} student account(s), ${counts.teacherAccounts} teacher account(s), ${counts.files} file(s)) is not the plan reviewed (--plan). Nothing was deleted. Run --execute without --plan into a new directory, review the new list, and run again with its sha256.`]);
    }
    if (unlabelled !== (acknowledgedUnlabelled ?? 0)) {
      throw new DistrictAccountPurgeRefused([`${unlabelled} of the accounts in the plan carry no district label, so only the export says they are this district's. Check them in the list, then add --acknowledge-unlabelled-accounts ${unlabelled}. Nothing was deleted.`]);
    }
  }

  // ---- The first write of any kind: the journal, then the deletes. ----
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  if (!resume) {
    journal = { district, project, bucket: bucketName, manifestSha256, operator, startedAt: startedAt.toISOString(), accounts: plannedAccounts, files: plannedFiles, unlabelledAccountsAcknowledged: unlabelled };
    fs.writeFileSync(journalFile, `${JSON.stringify(journal, null, 2)}\n`, { flag: 'wx' });
  }
  for (const entry of found.accounts) {
    if (beforeStep) await beforeStep(); // eslint-disable-line no-await-in-loop
    // Proven once more at the point of deleting, from the account as it is now.
    let current;
    try {
      // eslint-disable-next-line no-await-in-loop
      current = await auth.getUser(entry.user.uid);
    } catch (error) {
      if (notFound(error)) continue;
      throw error;
    }
    const again = accountVerdict(current, identities);
    if (again.verdict !== 'district') throw new Error(`Stopped before deleting the account ${entry.user.uid}: it is no longer provably the district's.`);
    // Revoke before delete, so a run cut off between the two never leaves a live session.
    // eslint-disable-next-line no-await-in-loop
    await auth.revokeRefreshTokens(current.uid);
    // eslint-disable-next-line no-await-in-loop
    await auth.deleteUser(current.uid);
  }
  for (const entry of found.files) {
    if (beforeStep) await beforeStep(); // eslint-disable-line no-await-in-loop
    if (fileVerdict(entry.file, identities).verdict !== 'district') throw new Error(`Stopped before deleting the file ${entry.file.name}: it is not provably the district's.`);
    try {
      // eslint-disable-next-line no-await-in-loop
      await entry.file.delete();
    } catch (error) {
      if (!notFound(error)) throw error;
    }
  }

  // ---- List again: is anything provably the district's still there? ----
  const accountsNow = await listAccounts(auth);
  const filesNow = await listFiles(bucket);
  const after = sortOut(accountsNow, filesNow, identities);
  // STILL THERE is every account and file that exists and was planned, provable or not: one that stopped being
  // provable during a run is not deleted, and must not be counted as deleted or leave the certificate complete.
  const existingAccounts = new Set(accountsNow.map((user) => user.uid));
  const existingFiles = new Set(filesNow.map((file) => file.name));
  const stillAccounts = [...new Set([...after.accounts.map((entry) => entry.user.uid), ...(journal.accounts ?? []).filter((uid) => existingAccounts.has(uid))])].sort();
  const stillFiles = [...new Set([...after.files.map((entry) => entry.file.name), ...(journal.files ?? []).filter((name) => existingFiles.has(name))])].sort();
  const remaining = [...stillAccounts.map((uid) => `account ${uid}`), ...stillFiles.map((name) => `file ${name}`)];
  const allPlanned = [...(journal.accounts ?? []), ...(journal.files ?? [])];
  // Counted from the plan the run began with, less what is still there: the same whether or not it was resumed.
  const gone = (names, existing) => names.filter((name) => !existing.has(name));
  const deleted = {
    studentAccounts: gone(journal.accounts ?? [], existingAccounts).filter((uid) => !identities.teachersByUid.has(uid)).length,
    teacherAccounts: gone(journal.accounts ?? [], existingAccounts).filter((uid) => identities.teachersByUid.has(uid)).length,
    files: gone(journal.files ?? [], existingFiles).length,
  };
  const certificate = {
    kind: ACCOUNT_DELETION_CERTIFICATE_KIND,
    schemaVersion: ACCOUNT_DELETION_CERTIFICATE_VERSION,
    district,
    project,
    bucket: bucketName,
    operator,
    tool,
    startedAt: startedAt.toISOString(),
    completedAt: now().toISOString(),
    resumed: resume === true,
    complete: remaining.length === 0,
    record: { status: 'ended', endedAt: allowed.endedAt, purgeAfterEndDays: allowed.purgeAfterEndDays, purgeAllowedFrom: allowed.purgeAllowedFrom },
    export: { manifestSha256, completedAt: verified.manifest.completedAt, ownership: verified.manifest.ownership, assumeSingleDistrict: verified.manifest.assumeSingleDistrict === true },
    // Counts, and a checksum of exactly which: the journal beside the certificate holds the list.
    deleted: { ...deleted, plannedSha256: sha256(canonicalJson(allPlanned)) },
    remaining,
    unlabelledAccountsAcknowledged: journal.unlabelledAccountsAcknowledged ?? 0,
    notDeleted: { unproven: after.unproven, protectedAccounts: after.protectedAccounts, otherAccounts: after.otherAccounts, otherFiles: after.otherFiles },
    proofGaps: PROOF_GAPS,
  };
  certificate.certificateSha256 = accountCertificateChecksum(certificate);
  fs.writeFileSync(path.join(outDir, ACCOUNT_CERTIFICATE_FILE), `${JSON.stringify(certificate, null, 2)}\n`, { flag: 'wx' });
  fs.writeFileSync(path.join(outDir, ACCOUNT_CERTIFICATE_TEXT_FILE), certificateText(certificate), { flag: 'wx' });
  return { executed: true, outcome: certificate.complete ? 'deleted' : 'deleted-incomplete', certificate };
};
