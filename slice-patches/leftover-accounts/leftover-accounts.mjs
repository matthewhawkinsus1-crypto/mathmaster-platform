// ONE-OFF, FOR THE OWNER'S TERMINAL. The 27 sign-in accounts the live purge left behind that its own list ties, by
// their Google address, to a purged student. Not part of the platform; nothing imports it.
//
//   node leftover-accounts.mjs --project X --confirm-project X --district D --purge DIR --plan-sha P --dry-run-sha R
//        THE DRY RUN, the default. Reads only. Prints counts and a FINGERPRINT, never an id or an address.
//   ... the same ... --execute --fingerprint F --type "DELETE 27 SIGN-IN ACCOUNTS" --operator "NAME" --out NEWDIR
//        DELETES exactly those accounts, for good, one by one, and writes a receipt. Cut off: a dry run again, then
//        --execute again with the new fingerprint and a new --out. An account already gone is counted, never an error.
//   ... the same as the dry run ... --show-the-seven
//        For the owner ALONE, in a window of their own: shows the 7 accounts with no owner. Deletes and saves nothing.
//
// CHECKOUT (environment) is the purge's own checkout: its code opens the project and says what a staff account is.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';

const TIED = 27;
const UNOWNED = 7;
const CHECKOUT = process.env.CHECKOUT;
const sha = (text) => createHash('sha256').update(text).digest('hex');
const low = (value) => String(value ?? '').trim().toLowerCase();
const key = (value) => String(value ?? '').trim().toUpperCase();
const stop = (...reasons) => {
  console.error('REFUSED. Nothing was deleted.');
  reasons.forEach((reason) => console.error(`  - ${reason}`));
  process.exit(1);
};

let given;
try {
  const text = { type: 'string' };
  given = parseArgs({ options: { project: text, 'confirm-project': text, district: text, purge: text, 'plan-sha': text, 'dry-run-sha': text, execute: { type: 'boolean' }, fingerprint: text, type: text, operator: text, out: text, 'show-the-seven': { type: 'boolean' } } }).values;
} catch (error) {
  stop(error.message);
}
const { project, district, purge } = given;
if (!CHECKOUT) stop('CHECKOUT is not set.');
if (!project || given['confirm-project'] !== project) stop('--project and --confirm-project must both be there, and the same.');
if (!district || !purge) stop('--district and --purge are needed.');
if (given.execute && given['show-the-seven']) stop('--execute and --show-the-seven do not go together.');
if (given.execute && (!given.fingerprint || !given.operator?.trim() || !given.out)) stop('--execute needs --fingerprint, --operator and --out.');
if (given.execute && given.type !== `DELETE ${TIED} SIGN-IN ACCOUNTS`) stop(`--type must be exactly: DELETE ${TIED} SIGN-IN ACCOUNTS`);
if (!given.execute && (given.fingerprint || given.type || given.out || given.operator)) stop('--fingerprint, --type, --operator and --out go only with --execute.');
if (given.execute && fs.existsSync(given.out)) stop('--out is there already: a new folder each time.');

// 1. THE LIST, as the purge wrote it: the plan by its sha256, the dry-run file by its own, and the list by the one in it.
const { openAccountsAndDatabase, outputPlaceProblem } = await import(`${CHECKOUT}/scripts/lib/districtDataCli.mjs`);
const { reviewedPlan } = await import(`${CHECKOUT}/scripts/lib/studentPurge.mjs`);
const { findLeftoverAccounts } = await import(`${CHECKOUT}/scripts/lib/studentPurgeLeftovers.mjs`);
const rules = createRequire(`${CHECKOUT}/scripts/`)(`${CHECKOUT}/functions/lib/auth.js`);
// An error's own words can hold the project or an account's id: its code only.
const quiet = (error) => { console.error(`STOPPED: ${error?.code ?? error?.name ?? 'error'}. Make a new dry run to see what is left.`); process.exit(1); };
process.on('uncaughtException', quiet);
process.on('unhandledRejection', quiet);
if (given.execute && outputPlaceProblem(given.out)) stop('--out is not a private place outside the repository.');
const read = (name) => fs.readFileSync(path.join(purge, name), 'utf8');
let plan; let dryText; let listText; let receipt;
try {
  plan = reviewedPlan(purge, given['plan-sha']);
  dryText = read('student-purge-dry-run.json');
  listText = read('student-purge-leftover-accounts.json');
  receipt = JSON.parse(read('student-purge-receipt.json'));
} catch (error) {
  stop(`The purge's files could not be read as they were written: ${(error.reasons ?? [error.code ?? error.name]).join(' ')}`);
}
if (sha(dryText) !== given['dry-run-sha']) stop('student-purge-dry-run.json is not the file whose sha256 was typed.');
if (sha(listText) !== JSON.parse(dryText).leftoverAccountsSha256) stop('student-purge-leftover-accounts.json was changed after the purge\'s plan wrote it.');
const list = JSON.parse(listText);
const planned = plan.students.map((row) => row.studentId);
const plannedKeys = new Set(planned.map(key));
const uids = list.tied.map((entry) => entry.uid);
const seven = list.unowned.map((entry) => entry.uid);
const wrong = [];
if (plan.project !== project) wrong.push('The plan is another project\'s.');
if (receipt.status !== 'done' || receipt.planSha256 !== given['plan-sha'] || receipt.finishedStudents !== planned.length) wrong.push('The purge\'s receipt does not say that this plan is done.');
if (list.planSha256 !== given['plan-sha']) wrong.push('The list is another plan\'s.');
if (uids.length !== TIED || new Set(uids).size !== TIED) wrong.push(`The list ties ${new Set(uids).size} accounts to a student, not ${TIED}.`);
if (seven.length !== UNOWNED) wrong.push(`The list holds ${seven.length} accounts with no owner, not ${UNOWNED}.`);
if (seven.some((uid) => uids.includes(uid))) wrong.push('An account with no owner is among those to delete.');
if (list.tied.some((entry) => entry.kind !== 'rosterAddress')) wrong.push('An account on the list is tied in another way than by its address.');
if (list.tied.some((entry) => !plannedKeys.has(key(entry.studentId)))) wrong.push('An account on the list is tied to a student who was not purged.');
if (wrong.length) stop(...wrong);

const { db, auth } = openAccountsAndDatabase(project);

// 2. FOR THE OWNER'S EYES: shown, never written, and wiped from the window.
if (given['show-the-seven']) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) stop('This shows people\'s addresses. The owner runs it, in a window of their own.');
  const ask = createInterface({ input: process.stdin, output: process.stdout });
  if ((await ask.question('This shows 7 people\'s addresses on this screen. If you are alone, type: I AM ALONE\n> ')).trim() !== 'I AM ALONE') stop('Not confirmed.');
  // However it ends (Enter, Ctrl-C, an error), the window is wiped.
  process.on('exit', () => process.stdout.write('\x1b[2J\x1b[3J\x1b[H'));
  for (const [index, uid] of seven.entries()) {
    const user = await auth.getUser(uid).catch((error) => { if (error.code === 'auth/user-not-found') return null; throw error; });
    console.log(`\n${index + 1} of ${UNOWNED}: ${user ? [user.displayName, user.email].filter(Boolean).join(', ') || 'no name and no address' : 'no longer there'}`);
    if (user) console.log(`   made ${user.metadata.creationTime}; last signed in ${user.metadata.lastSignInTime ?? 'never'}`);
  }
  await ask.question('\nNothing was deleted or saved. Press Enter to clear this window. ').catch(() => {});
  ask.close();
  process.exit(0);
}

// 3. EACH ACCOUNT AS IT IS NOW.
const now = async (uid) => auth.getUser(uid).catch((error) => { if (error.code === 'auth/user-not-found') return null; throw error; });
const lastUse = (user) => user.metadata.lastRefreshTime ?? user.metadata.lastSignInTime ?? '';
// The whole look, made again before every single deletion.
const look = async () => {
const teachers = (await db.collection('teacherDirectory').get()).docs;
const teacherEmails = new Set(teachers.map((doc) => low(doc.id)));
const teacherUids = new Set(teachers.map((doc) => doc.data()?.uid).filter(Boolean));
const addresses = (user) => [...new Set([user.email, ...(user.providerData ?? []).map((entry) => entry.email)].map(low).filter(Boolean))];
const staff = (user) => teacherUids.has(user.uid) || addresses(user).some((email) => teacherEmails.has(email) || rules.isRootAdminEmail(email) || rules.bootstrapTeacherEmails().includes(email));
const labelled = (user) => Object.entries(user.customClaims ?? {}).some(([name, value]) => name !== 'district' && value !== undefined && value !== null && value !== false);

const users = [];
for (const uid of uids) users.push(await now(uid));
const there = users.filter(Boolean);
const [rows, directory, aliases] = await Promise.all(['grades', 'studentDirectory', 'studentAliases'].map(async (name) => (await db.collection(name).get()).docs));
const theirs = new Set(there.flatMap(addresses));
const thereUids = new Set(there.map((user) => user.uid));
const back = rows.filter((doc) => plannedKeys.has(key(doc.id))).length + [...directory, ...aliases].filter((doc) => plannedKeys.has(key(doc.data()?.studentId))).length;
const used = rows.filter((doc) => [doc.data()?.linkedEmail, doc.data()?.googleEmail].map(low).some((email) => theirs.has(email))).length
  + directory.filter((doc) => theirs.has(low(doc.id)) || thereUids.has(doc.data()?.uid)).length;
// The purge check's own reading of whose accounts these are: each must still be one it calls left behind.
const counted = await findLeftoverAccounts({ db, auth, district, plannedIds: planned, recorded: list.tied });
const stillTied = new Set(counted.tied.map((entry) => entry.uid));

const found = [];
const none = (number, what) => { if (number) found.push(`${number} ${what}`); };
none(there.filter(staff).length, 'of them belong to a teacher or an administrator.');
none(there.filter(labelled).length, 'of them carry a role or a student\'s label: they were linked.');
none(there.filter((user) => user.uid.startsWith('student:')).length, 'of them are ID-and-PIN accounts.');
none(back, 'record(s) of a purged student are back.');
none(used, 'student record(s) now name one of these accounts.');
none(there.filter((user) => !stillTied.has(user.uid)).length, 'of them are not left-behind accounts by the purge check\'s own rule.');
none(counted.tied.filter((entry) => !uids.includes(entry.uid)).length, 'other account(s) are tied to a purged student and are not on the list.');
return { there, found };
};
const { there, found } = await look();
if (found.length) stop(...found);

const since = there.filter((user) => Date.parse(user.metadata.lastRefreshTime ?? user.metadata.lastSignInTime ?? 0) > Date.parse(receipt.finishedAt)).length;
const fingerprint = sha(JSON.stringify([project, sha(listText), there.map((user) => [user.uid, lastUse(user)]).sort()])).slice(0, 16);
console.log(`On the list: ${TIED} tied by their address, all to purged students. ${UNOWNED} with no owner: NOT touched.`);
console.log(`Of the ${TIED}: ${there.length} there now, ${TIED - there.length} already gone. None is staff's, none has a role, no student's record names one.`);
console.log(`Used since the purge ended: ${since}. Switched off (disabled): ${there.filter((user) => user.disabled).length}.`);
if (!there.length) { console.log('NOTHING LEFT TO DELETE.'); process.exit(0); }
if (!given.execute) {
  console.log(`FINGERPRINT: ${fingerprint}\nDry run: nothing was deleted.`);
  process.exit(0);
}
if (fingerprint !== given.fingerprint) stop('The fingerprint is not the one the dry run printed: something changed since. Make a new dry run.');

// 4. DELETED, one by one, each looked at once more first. The receipt is written after every account.
fs.mkdirSync(given.out, { mode: 0o700 });
const result = { status: 'pending', project, planSha256: given['plan-sha'], listSha256: sha(listText), fingerprint, operator: given.operator.trim(), startedAt: new Date().toISOString(), before: there.length, deleted: [], goneMeanwhile: 0 };
const save = () => { const file = path.join(given.out, 'receipt.json'); fs.writeFileSync(`${file}.next`, `${JSON.stringify(result, null, 2)}\n`, { mode: 0o600 }); fs.renameSync(`${file}.next`, file); };
save();
try {
  for (const was of there) {
    const { uid } = was;
    const again = await look();
    if (again.found.length) throw new Error(`since the dry run, ${again.found.join(' ')}`);
    const user = again.there.find((entry) => entry.uid === uid);
    if (!user) { result.goneMeanwhile += 1; save(); continue; }
    if (lastUse(user) !== lastUse(was)) throw new Error('somebody used one of these accounts while this ran');
    await auth.deleteUser(uid);
    result.deleted.push(uid);
    save();
    await new Promise((done) => { setTimeout(done, 200); });
  }
  const left = (await Promise.all(uids.map(now))).filter(Boolean).length;
  const sevenNow = (await Promise.all(seven.map(now))).filter(Boolean).length;
  result.status = left ? 'not complete' : 'done';
  Object.assign(result, { left, noOwnerStillThere: sevenNow, finishedAt: new Date().toISOString() });
  save();
  console.log(`${left ? 'NOT COMPLETE' : 'DONE'}: ${result.deleted.length} deleted, ${result.goneMeanwhile} gone meanwhile, ${left} of the ${TIED} left. With no owner, still there: ${sevenNow} of ${UNOWNED}.`);
  process.exit(left ? 1 : 0);
} catch (error) {
  result.status = 'stopped';
  save();
  console.error(`STOPPED after ${result.deleted.length} deleted: ${error.code ?? error.message}. At most one more may be gone; the rest are untouched.`);
  process.exit(1);
}
