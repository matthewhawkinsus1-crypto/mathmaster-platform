// SIGN-IN ACCOUNTS A STUDENT PURGE DOES NOT REACH. READS ONLY: this file never
// deletes, disables or changes an account.
//
// The deletion rule finds a student's accounts from their ID-and-PIN uid
// (student:<ID>), their studentDirectory records and their row's linkedEmail
// (functions/accountsFunctions.js). An account none of those leads to stays
// after a purge. This counts them, in two kinds:
//
//   TIED to a planned student: their own ID-and-PIN account, once the rule
//   would no longer find the student (no roster row, directory record or alias
//   is left, so it answers "not found" and touches nothing); the account of a retired record combined into a
//   planned one (mergedInto); an account labelled with a planned student's id;
//   an account whose address is a planned row's Google address (googleEmail, or
//   linkedEmail) that the rule will not reach by it.
//
//   WITH NO OWNER ON RECORD: no teacher and no student with a roster row leads
//   to it. A directory record naming a student who has no roster row, or none,
//   makes nobody its owner: such an account is marked recordOfNoStudent. It may be a student who never finished linking or whom a
//   teacher unlinked, or anybody else who once signed in. NOTHING HERE PROVES
//   WHOSE IT IS.
//
// Never counted, in either kind: an account a teacher record names (by address
// or uid), one INITIAL_TEACHER_EMAILS names (only when this shell has it set, as
// the deployed functions do), the root administrator's, one labelled a staff
// role, one labelled another district, and one another rostered student's
// record leads to.

import { createRequire } from 'node:module';

export const LEFTOVER_ACCOUNTS_FILE = 'student-purge-leftover-accounts.json';

const lower = (value) => String(value ?? '').trim().toLowerCase();
const keyOf = (studentId) => String(studentId ?? '').trim().toUpperCase();
/** Whom a combined record names once that student is deleted (functions/lib/studentSharedRecordScrub.js), as keyOf reads it. */
const DELETED_STUDENT = 'DELETED-STUDENT:';
const STAFF_ROLES = new Set(['teacher', 'admin', 'districtAdmin', 'platformAdmin', 'rootAdmin']);

const everyAccount = async (auth) => {
  const users = [];
  let pageToken;
  do {
    // eslint-disable-next-line no-await-in-loop
    const page = await auth.listUsers(1000, pageToken);
    users.push(...page.users);
    pageToken = page.pageToken;
  } while (pageToken);
  return users;
};

/**
 * { tied: [{ uid, kind, studentId }], unowned: [{ uid }] } for the planned ids, both sorted by uid.
 * `recorded` is what the plan found: an account it tied to a student stays tied while it exists, because the purge
 * removes the row that tied it.
 */
export const findLeftoverAccounts = async ({ db, auth, district, plannedIds, recorded = [], accountRules = null }) => {
  const rules = accountRules ?? createRequire(import.meta.url)('../../functions/lib/auth.js');
  const [roster, directory, aliases, teachers, accounts] = await Promise.all([
    db.collection('grades').get(),
    db.collection(rules.DIRECTORY_COLLECTION).get(),
    db.collection(rules.ALIAS_COLLECTION).get(),
    db.collection(rules.TEACHER_COLLECTION).get(),
    everyAccount(auth),
  ]);
  const planned = new Map(plannedIds.map((id) => [keyOf(id), id]));
  const rows = new Map(roster.docs.map((doc) => [keyOf(doc.id), doc.data() ?? {}]));
  const anotherDistrict = (data) => typeof data?.district === 'string' && data.district !== '' && data.district !== district;
  /** The planned student a retired record was combined into, following a chain of combinations; else null. */
  const combinedInto = (key) => {
    const seen = new Set([key]);
    let next = keyOf(rows.get(key)?.mergedInto);
    while (next && !seen.has(next)) {
      // The deletion takes the id of a deleted student out of the record that was combined into them, and leaves this.
      if (next.startsWith(DELETED_STUDENT)) return DELETED_STUDENT;
      if (planned.has(next)) return planned.get(next);
      seen.add(next);
      next = keyOf(rows.get(next)?.mergedInto);
    }
    return null;
  };
  const retired = new Map();
  for (const [key, data] of rows) {
    if (planned.has(key) || anotherDistrict(data)) continue;
    const into = combinedInto(key);
    if (into !== null) retired.set(key, into);
  }

  // What leads to whose account: a uid or an address, to the student keys that name it.
  const byUid = new Map();
  const byEmail = new Map();
  const namedByNoStudent = { uids: new Set(), emails: new Set() };
  const note = (map, at, key) => { if (at) map.set(at, (map.get(at) ?? new Set()).add(key)); };
  for (const [key, data] of rows) {
    note(byUid, `student:${key}`, key);
    note(byEmail, lower(data.linkedEmail), key);
    note(byEmail, lower(data.googleEmail), key);
  }
  // Whom the rule would still find: a roster row, a directory record or an alias (findStudentForDeletion).
  const found = new Set([...rows.keys(), ...[...directory.docs, ...aliases.docs].map((record) => keyOf(record.data()?.studentId)).filter(Boolean)]);
  const reachedByTheRule = new Set();
  // The rule skips a linkedEmail whose directory record names another student.
  const directoryNames = new Map(directory.docs.map((record) => [lower(record.id), keyOf(record.data()?.studentId)]));
  for (const key of planned.keys()) {
    if (!found.has(key)) continue;
    reachedByTheRule.add(`uid:student:${key}`);
    const linked = lower(rows.get(key)?.linkedEmail);
    if (linked && [undefined, '', key].includes(directoryNames.get(linked))) reachedByTheRule.add(`email:${linked}`);
  }
  for (const record of directory.docs) {
    const data = record.data() ?? {};
    const key = keyOf(data.studentId);
    if (planned.has(key)) {
      reachedByTheRule.add(`email:${lower(record.id)}`);
      if (data.uid) reachedByTheRule.add(`uid:${data.uid}`);
    }
    // Only a student with a roster row (or a planned one) owns an account.
    if (rows.has(key) || planned.has(key)) {
      note(byEmail, lower(record.id), key);
      if (data.uid) note(byUid, data.uid, key);
    } else {
      namedByNoStudent.emails.add(lower(record.id));
      if (data.uid) namedByNoStudent.uids.add(data.uid);
    }
  }

  const teacherEmails = new Set(teachers.docs.map((doc) => lower(doc.id)));
  const teacherUids = new Set(teachers.docs.map((doc) => doc.data()?.uid).filter(Boolean));
  const staff = (user, emails) => teacherUids.has(user.uid)
    || STAFF_ROLES.has(user.customClaims?.role)
    || user.customClaims?.districtAdmin === true
    || user.customClaims?.platformAdmin !== undefined
    || emails.some((email) => teacherEmails.has(email) || rules.isRootAdminEmail(email) || rules.bootstrapTeacherEmails().includes(email));
  const before = new Map(recorded.map((entry) => [entry.uid, entry]));

  const tied = [];
  const unowned = [];
  for (const user of accounts) {
    const emails = [...new Set([user.email, ...(user.providerData ?? []).map((entry) => entry.email)].map(lower).filter(Boolean))];
    const claims = user.customClaims ?? {};
    if (staff(user, emails) || (claims.district && claims.district !== district)) continue;
    const owners = new Set([...(byUid.get(user.uid) ?? []), ...emails.flatMap((email) => [...(byEmail.get(email) ?? [])])]);
    // Another student's record leads to it: theirs, not a leftover of this purge.
    if ([...owners].some((key) => !planned.has(key) && !retired.has(key))) continue;
    const claimed = claims.studentId ? keyOf(claims.studentId) : null;
    if (claimed && rows.has(claimed) && !planned.has(claimed) && !retired.has(claimed)) continue;
    // The rule deletes it: not a leftover. By address it looks an account up by the account's own address only,
    // never a linked provider's.
    if (reachedByTheRule.has(`uid:${user.uid}`) || reachedByTheRule.has(`email:${lower(user.email)}`)) continue;
    const ownKey = user.uid.startsWith('student:') ? user.uid.slice('student:'.length) : null;
    const retiredKey = [...owners].find((key) => retired.has(key));
    const plannedKey = [...owners].find((key) => planned.has(key));
    if (retiredKey && retired.get(retiredKey) === DELETED_STUDENT) {
      // Whose it was is no longer written there: this plan's when the plan tied it, else another deletion's.
      if (before.has(user.uid)) tied.push(before.get(user.uid));
    } else if (retiredKey) tied.push({ uid: user.uid, kind: 'combinedRecord', studentId: retired.get(retiredKey) });
    else if (ownKey !== null && planned.has(ownKey)) tied.push({ uid: user.uid, kind: 'ownSignIn', studentId: planned.get(ownKey) });
    else if (claimed && planned.has(claimed)) tied.push({ uid: user.uid, kind: 'label', studentId: planned.get(claimed) });
    else if (plannedKey) tied.push({ uid: user.uid, kind: 'rosterAddress', studentId: planned.get(plannedKey) });
    else if (before.has(user.uid)) tied.push(before.get(user.uid));
    else if (namedByNoStudent.uids.has(user.uid) || emails.some((email) => namedByNoStudent.emails.has(email))) unowned.push({ uid: user.uid, kind: 'recordOfNoStudent' });
    else unowned.push({ uid: user.uid });
  }
  const byId = (a, b) => (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0);
  return { tied: tied.sort(byId), unowned: unowned.sort(byId) };
};

/** Counts only, for the screen: never an account's id or address. */
export const leftoverAccountsLine = ({ tied, unowned }) => {
  const count = (kind) => tied.filter((entry) => entry.kind === kind).length;
  return `Sign-in accounts this purge will NOT delete: ${tied.length} tied to a planned student `
    + `(${count('combinedRecord')} of a combined record, ${count('label')} labelled with their id, ${count('rosterAddress')} with their Google address${count('ownSignIn') ? `, ${count('ownSignIn')} their own ID-and-PIN account` : ''}); `
    + `${unowned.length} with no owner on record (no teacher or rostered student leads to them, so whose they are is not proven).`;
};
