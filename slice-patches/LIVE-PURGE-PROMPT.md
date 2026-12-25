# The live purge: the prompt for the owner's terminal

**This page is not a yes.** The live purge needs the owner's own yes, asked by number, and then the typed yes of step 5. Not run by anybody yet. Everything below the line is the prompt.

It deletes every current student's records and sign-in accounts from the live site, for good. The only way back is the backup of step 2.

## What could not be verified while writing this

- **Nothing here was run against Google, and the purge commands were not run.** The tool was read at the live commit `2bd2bc82a`. The commands are the practice's, which passed on the scratch copy on 25 December (plan 47 minutes, run 61, check 2), with the scratch copy's flag taken out.
- **The way back for the sign-in accounts has never been run for real.** The export and the import of accounts cannot be tried on the test emulators. They were rehearsed only with a stand-in. A database import over a live site that is already in use has not been tried either: the practice imported into an empty project. Nobody has checked whether the site's background jobs wake up during such an import.
- **This backup itself is not restored anywhere first.** The practice restored one made the same way and counted it: the same. This one is checked by Google's own word, its size and its files.
- **The practice had no sign-in accounts, no background jobs and nobody using it.** Steps 4 to 7 say what is different for each. The small read-only programs below (`compare.mjs`, `accounts.mjs`) and the look at the night (`tonight.mjs`) were tried on the emulators with made-up data, by the fourth audit too, with the rest of the page's small files. `accounts.mjs` gave the same answer as the deletion rule. None was tried on a real project.
- **Whether a teacher's address stands only in the setting `INITIAL_TEACHER_EMAILS`** could not be seen from here. Step 1 looks.

What was confirmed from the code: the plan counts under `rewritten`, for `adminAuditLog`, the entries that name a student (they are kept, without the student) PLUS one new entry for each student deleted. So the practice's 272 was 72 of the 127 entries that were there, and 200 new ones, and the log ended at 327. No entry is ever deleted.

It follows steps 1, 1b, 4d, 4e and 4f of `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md` on the branch `claude/district-platform-phase2`. It differs on purpose in five things: the tool's own checkout test is asked before the plan; the run may only start late in the evening; the accounts are checked by a small program before and after; the local copy of the student accounts is kept until the end; and the two plans are compared by a small program. If anything ELSE differs, stop and show me.

---

You are helping me, the owner of MathMaster, in my own terminal. Do the live purge: delete the records and the sign-in accounts of the fall's test students from the LIVE site, after a fresh backup, and prove that nothing of theirs is left and that nothing of a teacher's is gone.

## Rules

- This is LIVE. There is no undo except the backup of step 2.
- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said, and wait. Do not repair, retry or work around it.
- Nothing is deleted before my typed yes in step 5. That yes covers one run, and one `--resume` if it is cut off. Nothing else.
- Every command that writes to LIVE starts with `. ./live.sh &&`. If that file says STOP, stop.
- Never use `--checkout-vouched-by`: it is for the scratch copy only. Never read the practice's `names.sh` or `purge.sh` in the same command as `live.sh`.
- No deploy, no release, no change of any setting, no role for any account, no virtual machine. No commit, no push, no edit of any file in a checkout.
- **From step 1 until step 8 is done, nobody releases anything to LIVE.** Ask me to confirm that now.
- **Nobody uses the site during steps 2 to 7.** Ask me to confirm that no class, teacher or student is expected, and that teachers know.
- **When.** Step 1 can be done at any time. Step 2 starts after 22:05 Central, and the run of step 6 starts between 22:05 and 01:45 Central. From 06:00 to 22:00 a job of the site writes the TEAMS grades again every half hour, from the students' records: it could put back what the run has just taken out. Other jobs run at 03:17, 03:41 and 04:23. If it gets later than 01:45, STOP. Another night starts again at step 2, with a new backup and a new plan, in a new folder: `~/mathmaster-live-purge` gets another name, in step 1a AND in `live.sh`.
- Work from LIVEWORK all the time, the private folder of step 1, never from inside a checkout. Never start Claude in the checkout and never `cd` into it: a `.claude` folder there makes the tool refuse.
- LIVEWORK holds files that name students and accounts. Never print or open `student-purge-plan.json`, `student-purge-search-values.json`, `student-purge-names-to-review.json`, `student-purge-leftover-accounts.json`, `student-purge-journal.json`, `student-accounts.json`, `accounts-all.json` or `accounts-before.json`, and copy nothing out of LIVEWORK but what step 2 says. Never put a student's name or id, a project's id, a bucket's name or an address in a public place.
- My computer stays on, awake and online.

## 1. Look (nothing in LIVE is changed)

**a. The folder and the checkout.** PRACTICE is the full path of the practice's folder (the one with `names.sh`, `purge.sh` and `purge-2`). LIVEWORK is a new folder beside it, never inside a checkout:

```
mkdir -m 700 ~/mathmaster-live-purge && cd ~/mathmaster-live-purge && umask 077 && pwd
command -v gcloud ; command -v node ; node --version
git -C ~/mathmaster-purge-2 rev-parse HEAD
git -C ~/mathmaster-purge-2 status --porcelain
env | grep -E 'EMULATOR|MATHMASTER_|NODE_OPTIONS'
free -m
grep -hc '^INITIAL_TEACHER_EMAILS=.' ~/mathmaster-platform/functions/.env*
```

Expect: a path for `gcloud` and for `node`, Node 22; the commit `2bd2bc82a4496bc877672c108650da6ec64af565`; nothing from `status`; **nothing from `env`** (no emulator, and no `MATHMASTER_DEPLOY_ALLOW…` override); at least 2,000 MB available. If `~/mathmaster-purge-2` is gone, make it again exactly as step 1b of the practice's prompt says.

The last command says whether a teacher's address stands only in a setting. `0`, or no such file: tell me, and go on. A `1`: such an address is protected on the site but not in this terminal, so add the line `export INITIAL_TEACHER_EMAILS='…'` to `live.sh` below, with the value from that file, and do not print it.

**b. The names.** Write `live.sh` in LIVEWORK. Take DISTRICT from the practice's `purge.sh` and BUCKET from its `names.sh` (the live bucket, NOT the scratch bucket) by reading those files, not by running them. GCLOUD_DIR is the folder `command -v gcloud` printed, without `/gcloud` at the end. In the practice, scripts could not find `gcloud`; this line is why they will now.

```
umask 077
export PATH="GCLOUD_DIR:$PATH"
export CHECKOUT="$HOME/mathmaster-purge-2"
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).projects.default' "$CHECKOUT/.firebaserc")"
export OUT="$PWD/purge-live"
export PRACTICE_OUT="PRACTICE/purge-2"
DISTRICT=...
BUCKET=...
FOLDER=before-live-purge-YYYYMMDD-HHMM
[ -n "$LIVE" ] && [ -n "$DISTRICT" ] && [ -n "$BUCKET" ] && [ -n "$FOLDER" ] || { echo "STOP: a name is missing"; return 1; }
[ "$PWD" = "$HOME/mathmaster-live-purge" ] || { echo "STOP: not in LIVEWORK"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -f "$PRACTICE_OUT/student-purge-dry-run.json" ] || { echo "STOP: the practice's plan is not found"; return 1; }
```

**c. Will the run be allowed?** Write `gate.mjs`:

```
import fs from 'node:fs';
const { CHECKOUT, LIVE } = process.env;
const { readCheckout } = await import(`${CHECKOUT}/scripts/lib/deploymentVouches.mjs`);
const { knownLiveProjects, liveRunVouch, vouchPlan } = await import(`${CHECKOUT}/scripts/lib/purgeVouch.mjs`);
const vouch = vouchPlan({ project: LIVE, checkoutVouchedBy: null, backend: 'live', liveProjects: knownLiveProjects(fs.readFileSync(`${CHECKOUT}/.firebaserc`, 'utf8')) });
const answer = vouch.problems.length ? { vouches: false, problem: vouch.problems.join(' ') } : await liveRunVouch({ vouch, project: LIVE, checkout: readCheckout(CHECKOUT) });
console.log(answer.vouches ? 'GATE: OPEN' : `GATE: REFUSED. ${answer.problem}`);
process.exit(answer.vouches ? 0 : 1);
```

```
. ./live.sh && node gate.mjs
```

It must say `GATE: OPEN`: the live site's own functions answer that they run exactly this commit, from a clean tree, and the checkout is that commit to the last byte. Anything else: STOP.

**d. The practice's proof.** Read only:

```
. ./live.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(r.status, r.finishedStudents, "of", r.planned)' "$PRACTICE_OUT/student-purge-receipt.json"
```

Expect `done 200 of 200`. STOP otherwise.

## 2. The backup (after 22:05 Central)

**First: is the night quiet?** The site acts by itself when a due, late or release time comes: it marks saved answers and sends grades to Google Classroom. Most such times are at midnight, in the middle of the run, and it could write a student's record back. This program looks for any such time in the next seven hours. Write `tonight.mjs`:

```
// READS ONLY. Does any date the site's own jobs act on fall between now and seven hours from now? Counts only.
process.env.TZ = 'America/Chicago';
const { CHECKOUT, LIVE } = process.env;
const { openDatabase } = await import(`${CHECKOUT}/scripts/lib/districtDataCli.mjs`);
const { db } = openDatabase(LIVE);
const from = Date.now();
const to = from + 7 * 3600 * 1000;
const within = (at) => at >= from && at <= to;
const day = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(ms);
const days = new Set([day(from), day(to)]);
const soon = (value) => {
  if (typeof value?.toMillis === 'function') return within(value.toMillis());
  if (typeof value === 'number') return within(value);
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value)) return false;
  return value.length === 10 ? days.has(value) : within(Date.parse(value));
};
const found = {};
const look = (collection, value, field) => {
  if (soon(value)) { const name = `${collection} ${field}`; found[name] = (found[name] ?? 0) + 1; }
  else if (value && typeof value === 'object' && typeof value.toMillis !== 'function') Object.entries(value).forEach(([key, inner]) => look(collection, inner, /^[A-Za-z]+$/.test(key) ? key : field));
};
for (const name of ['assignments', 'studentAssignmentOverrides', 'studentResponseCheckpoints', 'examSessions', 'classroomPushQueue', 'classroomGradeCheckpointState', 'classroomSectionGradeCheckpointState', 'accessMoves']) {
  const docs = (await db.collection(name).get()).docs;
  docs.filter((doc) => name !== 'studentResponseCheckpoints' || (doc.data().status === 'active' && !doc.data().heldAt)).forEach((doc) => look(name, doc.data(), '(top)'));
  console.log(`${name}: ${docs.length} read`);
  if (name === 'classroomPushQueue' && docs.length) found['classroomPushQueue waiting'] = docs.length;
}
const lines = Object.entries(found);
lines.forEach(([name, count]) => console.log(`SOON ${name}: ${count}`));
console.log(lines.length ? 'TONIGHT: STOP' : 'TONIGHT: QUIET');
process.exit(lines.length ? 1 : 0);
```

```
. ./live.sh && node tonight.mjs
```

The last line must be `TONIGHT: QUIET`. (Grades still waiting to go to Google Classroom also count as STOP.) `TONIGHT: STOP` means another night, not another try tonight. It can say STOP for a date that does no harm: show me the `SOON` lines, and let the integrator decide. Change no date on the site to make it quiet.

The backup itself writes files to a bucket and changes no record. Ask me first: "May I export the live database and the sign-in accounts now?" Wait for my yes.

**a. The bucket keeps files long enough.** The backup is kept until **30 June 2027**:

```
. ./live.sh && gcloud storage buckets describe "gs://$BUCKET" --format="yaml(location,public_access_prevention,lifecycle_config,retention_policy)"
. ./live.sh && gcloud storage ls "gs://$BUCKET/$FOLDER"
```

STOP if a `lifecycle_config` rule deletes files by age: it could delete the backup before that day. The second command must find nothing: the folder is new.

**b. The database.**

```
. ./live.sh && gcloud firestore export "gs://$BUCKET/$FOLDER" --database='(default)' --project "$LIVE" > export.txt 2>&1 ; echo "exit $?"
grep -oE 'operations/[A-Za-z0-9_-]+' export.txt | sort -u
```

The second command must print **exactly one** name. That is THE export operation: one name, of this export, made tonight. Not the import's, not the practice's, never two. If it prints none or more than one, STOP.

Add to the END of `live.sh`: `EXPORT_OPERATION='operations/…'` with that name, and on the next line `[ "$(printf '%s\n' "$EXPORT_OPERATION" | grep -cE '^operations/[A-Za-z0-9_-]+$')" = 1 ] || { echo "STOP: not one export operation"; return 1; }`. Then:

```
. ./live.sh && gcloud firestore operations describe "${EXPORT_OPERATION#operations/}" --database='(default)' --project "$LIVE" --format="value(done,metadata.operationState,metadata.outputUriPrefix,metadata.progressDocuments.completedWork,metadata.progressDocuments.estimatedWork,metadata.startTime,metadata.endTime)"
. ./live.sh && gcloud storage ls "gs://$BUCKET/$FOLDER/"
. ./live.sh && gcloud storage du -s "gs://$BUCKET/$FOLDER"
```

Expect: `True`, `SUCCESSFUL`, **the folder of tonight**, and the number of documents written; a file ending `.overall_export_metadata`; a size well above 0. Show me the number of documents and the size beside those of the practice's export, from its logs. If either is clearly smaller, STOP.

**c. The sign-in accounts.** A database export holds none. `accounts-all.json` holds every account, teachers' too: it is deleted at once and never uploaded.

```
. ./live.sh && "$CHECKOUT/node_modules/.bin/firebase" auth:export "$PWD/accounts-all.json" --format=json --project "$LIVE" ; echo "exit $?"
node -e 'const fs=require("fs");const all=JSON.parse(fs.readFileSync("accounts-all.json","utf8")).users;const role=(u)=>{try{return JSON.parse(u.customAttributes||"{}").role}catch{return null}};const s=all.filter((u)=>String(u.localId).startsWith("student:")||role(u)==="student");fs.writeFileSync("student-accounts.json",JSON.stringify({users:s}),{flag:"wx",mode:0o600});console.log(`${all.length} accounts; ${s.length} student accounts written; ${s.filter((u)=>u.passwordHash).length} with a password`)'
rm accounts-all.json
```

Expect `… 0 with a password`. Any other last number: STOP. The middle number is SAVED. If `firebase` asks for a sign-in, I do it myself.

```
. ./live.sh && gcloud storage cp student-accounts.json "gs://$BUCKET/$FOLDER-accounts/"
. ./live.sh && gcloud storage cat "gs://$BUCKET/$FOLDER-accounts/student-accounts.json" | sha256sum
sha256sum student-accounts.json
```

The two codes must be the same. Keep `student-accounts.json` in LIVEWORK until step 8.

**d. The way back, written down before anything is deleted.** Make the file `WAY-BACK.txt`, and show it to me:

```
. ./live.sh && cat > WAY-BACK.txt <<END
ONLY on my own words "yes, restore the database", and after the integrator has been told.
It puts every document back as it was at the backup, over anything newer: a teacher's work since then is lost.
It does not take away documents made since. Nobody uses the site while it runs. Neither command was ever run for real.
A. gcloud firestore import gs://$BUCKET/$FOLDER --database='(default)' --project $LIVE
   Then count again (step 3's command, a new file name). The numbers of live-before.txt, or STOP before B.
   adminAuditLog may be higher by the purge's own entries.
ONLY on my second words "yes, restore the accounts":
B. gcloud storage cp gs://$BUCKET/$FOLDER-accounts/student-accounts.json .
   $CHECKOUT/node_modules/.bin/firebase auth:import student-accounts.json --project $LIVE
   As many accounts as SAVED, and no question about a password hash: the file holds no passwords.
   Without B, a student who signs in with Google gets a new account, and turning them off does not lock them out.
Every error: STOP, show it, do not try again.
Kept until 30 June 2027: gs://$BUCKET/$FOLDER and gs://$BUCKET/$FOLDER-accounts
END
cat WAY-BACK.txt
```

It holds the project's id and the bucket's name: it stays in LIVEWORK.

## 3. The counts before (reads only)

```
. ./live.sh && node "$CHECKOUT/scripts/backfill-district.mjs" --count-all --project "$LIVE" --district "$DISTRICT" --out "$PWD/live-before.json" > live-before.txt
grep -c ' records, ' live-before.txt
grep -E '^ +(grades|outsideIds|adminAuditLog|presence) ' live-before.txt
. ./live.sh && diff <(grep records "$PRACTICE_OUT/../before-2.txt") <(grep records live-before.txt)
```

It ends NOT COMPLETE with exit 1: expected. Expect 119 collections, **outsideIds 0** (STOP if not: the purge does not handle those), and **presence 0** (STOP if not: somebody has the site open; ask me).

The `diff` shows what changed on the site since the practice's copy was made. Show me every line. A few are normal. STOP if `grades` differs and I cannot say why.

## 4. The plan (reads only; it deletes nothing)

**a.** Write `plan.sh`:

```
[ ! -e plan.txt ] || { echo "STOP: plan.txt is there already"; exit 1; }
{
date -u
. ./live.sh && node "$CHECKOUT/scripts/purge-students.mjs" --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --assume-current-district --delete-kept-records --out "$OUT"
echo "exit $?"
date -u
} > plan.txt 2>&1
```

```
tmux new-session -d -s liveplan -c "$PWD" bash plan.sh
```

About 47 minutes. Finished when `plan.txt` holds an `exit` line. It must say:

| Line | Must be |
|---|---|
| exit | `exit 0` |
| `Backend: the LIVE project …` | there, naming LIVE |
| `PLAN WRITTEN. Nothing was deleted.` | there |
| `CHECKOUT VOUCHED FOR …` | no such line |
| `… student(s) in … class(es)` | the practice's numbers. The first is STUDENTS |
| `Left out:` | no such line |
| `The district's record:` | `none yet` |
| `Kept records:` | `DELETED TOO (--delete-kept-records)` |
| `Planned students whose id differs only in its capitals …` | 0 |
| `Sign-in accounts the purge would delete:` | a number, never `not counted`. This is ACCOUNTS |
| `Sign-in accounts this purge will NOT delete:` | write down both numbers: tied to a planned student (TIED) and with no owner on record (NOOWNER) |

If it says REFUSED, or ends in any other way: STOP. Copy the two long codes of the last lines exactly, and add to the END of `live.sh`:

```
export PLAN_SHA=...
DRY_SHA=...
STUDENTS=...
OPERATOR=''
OPERATOR_EMAIL=''
[ "${#PLAN_SHA}" = 64 ] && [ "${#DRY_SHA}" = 64 ] && [ -n "$STUDENTS" ] || { echo "STOP: a value of the plan is missing"; return 1; }
```

OPERATOR and OPERATOR_EMAIL stay empty until step 5: without them the tool refuses to delete.

**b. The plan beside the practice's.** Write `compare.mjs`:

```
// READS TWO FOLDERS, NOTHING ELSE. The live plan beside the practice's: counts only, never a student.
import fs from 'node:fs';
const [practice, live] = [process.env.PRACTICE_OUT, process.env.OUT].map((folder) => ({
  dry: JSON.parse(fs.readFileSync(`${folder}/student-purge-dry-run.json`, 'utf8')),
  students: JSON.parse(fs.readFileSync(`${folder}/student-purge-plan.json`, 'utf8')).students,
}));
let same = 0;
const line = (what, then, now) => { if (JSON.stringify(then) === JSON.stringify(now)) same += 1; else console.log(`DIFFERENT ${what}: practice ${JSON.stringify(then ?? 0)}, live ${JSON.stringify(now ?? 0)}`); };
const both = (what, a = {}, b = {}) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().forEach((name) => line(`${what} ${name}`, a[name] ?? 0, b[name] ?? 0));
const ids = (plan) => new Set(plan.students.map((row) => row.studentId));
console.log(`Students: practice ${practice.students.length}, live ${live.students.length}; only in the practice ${[...ids(practice)].filter((id) => !ids(live).has(id)).length}, only on live ${[...ids(live)].filter((id) => !ids(practice).has(id)).length}.`);
both('deleted', practice.dry.byCollection.deleted, live.dry.byCollection.deleted);
both('rewritten', practice.dry.byCollection.rewritten, live.dry.byCollection.rewritten);
both('documents in', practice.dry.collectionsAtPlan, live.dry.collectionsAtPlan);
for (const name of ['achievementJobs', 'combinedAccounts', 'sharedNumbers', 'untiedRows', 'signInAccounts']) line(name, practice.dry[name], live.dry[name]);
console.log(`The same: ${same} number(s).`);
```

```
. ./live.sh && node compare.mjs | tee compare.txt
```

It prints every number that is not the same, and counts those that are. Show me EVERY `DIFFERENT` line, and beside each say what step 3's `diff` showed for that collection, if anything. Do not explain one away.

- `signInAccounts` differs always: 0 in the practice.
- STOP if a student is only on live or only in the practice, unless I can say who and why.
- STOP if a collection is under `deleted` on live and was not there in the practice, and the other way round.
- For `rewritten adminAuditLog`, live must be STUDENTS plus the entries that name a student; the practice's was 200 + 72.

**c. The accounts: whose they are.** The practice could not test this. Write `accounts.mjs`:

```
// READS ONLY. Which sign-in accounts the purge deletes, by the deletion's own rule, and who they are. Counts only.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { CHECKOUT, LIVE, OUT, PLAN_SHA } = process.env;
const after = process.argv[2] === 'after';
const { openAccountsAndDatabase } = await import(`${CHECKOUT}/scripts/lib/districtDataCli.mjs`);
const { reviewedPlan } = await import(`${CHECKOUT}/scripts/lib/studentPurge.mjs`);
const rules = createRequire(`${CHECKOUT}/scripts/`)(`${CHECKOUT}/functions/lib/auth.js`);
const { db, auth } = openAccountsAndDatabase(LIVE);
const low = (value) => String(value ?? '').trim().toLowerCase();
const users = [];
for (let page; !page || page.pageToken;) { page = await auth.listUsers(1000, page?.pageToken); users.push(...page.users); }
const teachers = (await db.collection('teacherDirectory').get()).docs;
const teacherEmails = new Set(teachers.map((doc) => low(doc.id)));
const teacherUids = new Set(teachers.map((doc) => doc.data()?.uid).filter(Boolean));
const teacherEmail = (email) => teacherEmails.has(email) || rules.isRootAdminEmail(email) || rules.bootstrapTeacherEmails().includes(email);
const staff = (user) => teacherUids.has(user.uid) || ['teacher', 'admin', 'districtAdmin', 'platformAdmin', 'rootAdmin'].includes(user.customClaims?.role)
  || user.customClaims?.districtAdmin === true || user.customClaims?.platformAdmin !== undefined
  || [user.email, ...(user.providerData ?? []).map((entry) => entry.email)].map(low).filter(Boolean).some(teacherEmail);
let failed = false;
const must = (what, number, wanted) => { const ok = number === wanted; if (!ok) failed = true; console.log(`${ok ? 'PASS' : 'STOP'} ${what}: ${number}${ok ? '' : ` (must be ${wanted})`}`); };

if (!after) {
  const planned = reviewedPlan(OUT, PLAN_SHA).students.map((row) => row.studentId);
  const dry = JSON.parse(fs.readFileSync(`${OUT}/student-purge-dry-run.json`, 'utf8'));
  const rows = new Map((await db.collection('grades').select('linkedEmail').get()).docs.map((doc) => [doc.id, doc.data()]));
  const directory = (await db.collection('studentDirectory').get()).docs.map((doc) => ({ ...doc.data(), email: doc.id }));
  const uidOf = new Map(users.filter((user) => user.email).map((user) => [low(user.email), user.uid]));
  const going = new Set();
  for (const id of planned) {
    const entries = directory.filter((entry) => entry.studentId === id);
    const uids = new Set([`student:${rules.studentIdKey(id)}`, ...entries.map((entry) => entry.uid).filter(Boolean)]);
    for (const email of new Set([rows.get(id)?.linkedEmail, ...entries.map((entry) => entry.email)].map(low).filter(Boolean))) {
      const named = String(directory.find((entry) => entry.email === email)?.studentId ?? '').trim();
      if (teacherEmail(email)) entries.filter((entry) => entry.email === email).forEach((entry) => uids.delete(entry.uid));
      else if ((!named || named === id) && uidOf.has(email)) uids.add(uidOf.get(email));
    }
    uids.forEach((uid) => going.add(uid));
  }
  const goes = users.filter((user) => going.has(user.uid));
  const saved = new Set(JSON.parse(fs.readFileSync('student-accounts.json', 'utf8')).users.map((user) => user.localId));
  console.log(`Accounts now: ${users.length}, of which ${users.filter(staff).length} of a teacher or an administrator.`);
  console.log(`The purge deletes ${goes.length}: ${goes.filter((user) => user.uid.startsWith('student:')).length} ID-and-PIN, ${goes.filter((user) => !user.uid.startsWith('student:')).length} Google.`);
  must('found here, against the number the plan printed', goes.length, dry.signInAccounts);
  must('of them, a teacher\'s or an administrator\'s', goes.filter(staff).length, 0);
  must('of them, not in student-accounts.json, so not in the backup', goes.filter((user) => !saved.has(user.uid)).length, 0);
  fs.writeFileSync('accounts-before.json', JSON.stringify(users.map((user) => ({ uid: user.uid, goes: going.has(user.uid), staff: staff(user) }))), { flag: 'wx', mode: 0o600 });
} else {
  const before = JSON.parse(fs.readFileSync('accounts-before.json', 'utf8'));
  const now = new Set(users.map((user) => user.uid));
  const known = new Set(before.map((entry) => entry.uid));
  const fresh = users.filter((user) => !known.has(user.uid));
  console.log(`Accounts: ${before.length} before, ${users.length} now.`);
  must('accounts the purge had to delete and that are there', before.filter((entry) => entry.goes && now.has(entry.uid)).length, 0);
  must('teachers\' and administrators\' accounts gone', before.filter((entry) => entry.staff && !now.has(entry.uid)).length, 0);
  must('other accounts gone', before.filter((entry) => !entry.goes && !entry.staff && !now.has(entry.uid)).length, 0);
  must('accounts made since, not a teacher\'s', fresh.filter((user) => !staff(user)).length, 0);
}
console.log(failed ? 'ACCOUNTS: STOP' : 'ACCOUNTS: AS EXPECTED');
process.exit(failed ? 1 : 0);
```

```
. ./live.sh && node accounts.mjs before
```

Three lines must say PASS, and the last `ACCOUNTS: AS EXPECTED`:

1. it finds by itself the same number of accounts as the plan: ACCOUNTS
2. **none of them is a teacher's or an administrator's** (by the teacher list, the roles on the accounts, and the root administrator)
3. every one of them is in the backup

Any STOP line: STOP. Compare ACCOUNTS with SAVED too, and tell me both. SAVED may be higher: those accounts are students' that the purge does not reach, and they are in TIED or NOOWNER.

**TIED and NOOWNER are accounts the purge will leave.** If either is not 0, line 5 of the check in step 7 will say FAIL, and that is the tool being honest. Their ids are in `purge-live/student-purge-leftover-accounts.json`. Tell me the numbers. I open the file myself with `less`, and look each id up in the Firebase console, under Authentication: is it a teacher, a helper of mine, or a student who never finished signing in? I decide BEFORE the run whether they may stay for now. None is deleted by this prompt.

## 5. Show me, and wait for my yes

STOP here. Tell me, in this order:

1. students and classes; ACCOUNTS, and how many are ID-and-PIN and how many Google; TIED and NOOWNER
2. the numbers by collection, deleted and rewritten (the second list: each document once)
3. every DIFFERENT line of `compare.txt`, and the lines of `accounts.mjs`
4. the backup: its time, its number of documents, its size, SAVED, and that `WAY-BACK.txt` is there
5. the time now, Central, and when the run would end (about 61 minutes)

Then ask me:

- to open the list of students myself: `less purge-live/student-purge-plan.json`. Does it hold only students who should go?
- whether anybody has made or changed anything I want to keep since the backup. If yes: STOP. A restore would lose it.
- for my full name, and the email the log should record
- for my yes, typed by me exactly: `yes, purge the LIVE site: DELETE KEPT RECORDS OF <STUDENTS> STUDENTS and <ACCOUNTS> sign-in accounts`

Any other words are not a yes. Only then fill in OPERATOR and OPERATOR_EMAIL in `live.sh`.

## 6. The run (this deletes, for good)

**a. The last look**, just before. If more than half an hour has gone by since, do it again.

Run it as one block: each look gets its own name from the clock.

```
TZ=America/Chicago date
. ./live.sh && node gate.mjs
. ./live.sh && node tonight.mjs
L="live-now-$(date -u +%H%M)"
. ./live.sh && node "$CHECKOUT/scripts/backfill-district.mjs" --count-all --project "$LIVE" --district "$DISTRICT" --out "$PWD/$L.json" > "$L.txt"
diff <(grep records live-before.txt) <(grep records "$L.txt") && echo "SAME: $L"
```

Expect: between 22:05 and 01:45; `GATE: OPEN`; `TONIGHT: QUIET`; `SAME`, and nothing from the `diff`. If the `diff` shows a line, somebody or something wrote to the site since the backup: STOP and show me. (It counts records. It cannot see a change inside one.)

**b.** Write `run.sh`. It refuses to start at the wrong hour.

```
[ ! -e "$1.txt" ] || { echo "STOP: $1.txt is there already"; exit 1; }
NOW="$(TZ=America/Chicago date +%H%M)"
[ "$1" != run ] || [ "$NOW" -ge 2205 ] || [ "$NOW" -le 0145 ] || { echo "STOP: it is $NOW Central"; exit 1; }
[ "$1" != resume ] || [ "$NOW" -ge 2205 ] || [ "$NOW" -le 0445 ] || { echo "STOP: it is $NOW Central"; exit 1; }
{
date -u
. ./live.sh && node "$CHECKOUT/scripts/purge-students.mjs" --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --assume-current-district --delete-kept-records --out "$OUT" --execute --plan "$PLAN_SHA" --dry-run-sha256 "$DRY_SHA" --i-understand-this-deletes --operator "$OPERATOR" --operator-email "$OPERATOR_EMAIL" --managed-export "$EXPORT_OPERATION" --kept-records-confirmation "DELETE KEPT RECORDS OF $STUDENTS STUDENTS" ${2:+"$2"}
echo "exit $?"
date -u
} > "$1.txt" 2>&1
```

```
. ./live.sh && tmux new-session -d -s liverun -c "$PWD" bash run.sh run
```

If `tmux ls` shows no `liverun` after a few seconds and there is no `run.txt`, it did not start: STOP. Otherwise it is finished when `run.txt` holds an `exit` line, after about 61 minutes. Do not stop it, and touch nothing in `purge-live`.

It must say:

- `DONE: <STUDENTS> of <STUDENTS> student(s) finished; 0 failed.` and `exit 0`
- `Sign-in accounts deleted: <ACCOUNTS>; the plan's dry run said <ACCOUNTS> would be.`
- `PASS actual equals planned, …: yes` for EVERY collection, and no FAIL
- `Shared records deleted, liveChallengeAchievementJobs: …, of which 0 held a place of somebody outside the plan`. Lines for the TEAMS copies may hold any number: show me them
- no `NOTE:` line
- `The journal is removed.` with `<STUDENTS> entries`, and the dry-run file's sha256, `(the one typed)`

**If somebody signs in while it runs.** Do NOT stop the run: half a purge is worse. Write down the time, and ask them to close the site.

- *A teacher or an administrator:* the purge touches none of their accounts, classes or assignments. Seeing students disappear is expected. They should change nothing. A student added now is not deleted, and the check's line 2 will then FAIL and say so.
- *A student:* their account goes early in the run and their own record last, so for a while they can still sign in with ID and PIN, and that makes their account anew. With Google they can come in again too, on a NEW account. An open page can also write a record back. The check finds both: line 3 (a record) or line 5 (an account). After the run they cannot sign in with ID and PIN. A student who presses the Google button afterwards gets in nowhere, but leaves an account with no owner, which line 5 counts too.

**If it stops halfway.**

- **`REFUSED. Nothing was deleted.`** STOP and show me the reason.
- **Cut off, `Stopped:` or `NOT COMPLETE`.** Records are gone, but nothing is lost: every step can be done again, and a finished student is never sent twice. First see with `tmux ls` that `liverun` is gone, so that two never run at once, and that `purge-live/student-purge-journal.json` is there. If there is no journal, STOP. **If it is before 04:45 Central:** at once, and only once, the command below. **If it is later:** STOP and tell me. Nobody uses the site by day: from 06:00 the TEAMS job would write again from the students not yet finished. It then goes on after 22:05, once, and only when `tonight.mjs` says QUIET:

  ```
  . ./live.sh && tmux new-session -d -s liveresume -c "$PWD" bash run.sh resume --resume
  ```

  `resume.txt` must say DONE for all. After a resume there are no `actual equals planned` lines, the accounts line says `at least`, and a NOTE says why: expected. The check in step 7 then decides.
- **It does not end in DONE.** STOP. Do NOT restore: finishing is safer than going back, and it is my decision with the integrator. Until then nobody uses the site, and nothing in LIVEWORK is moved.
- **`DONE, NOT AS PLANNED`, or any FAIL.** Do not run it again. Show me every FAIL and NOTE line, then do step 7, which only reads, and stop after it.

## 7. The check (reads only)

**a.** Write `check.sh`. It has no `--delete-kept-records`: the tool refuses that here.

```
[ ! -e "$1.txt" ] || { echo "STOP: $1.txt is there already"; exit 1; }
{
date -u
. ./live.sh && node "$CHECKOUT/scripts/purge-students.mjs" --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --assume-current-district --out "$OUT" --verify --plan "$PLAN_SHA" --dry-run-sha256 "$DRY_SHA" "${@:2}"
echo "exit $?"
date -u
} > "$1.txt" 2>&1
```

```
tmux new-session -d -s livecheck -c "$PWD" bash check.sh check
```

1. PASS: every planned student finished. The information under it: ACCOUNTS deleted, ACCOUNTS planned
2. PASS: nothing left to delete
3. PASS: no record names a planned student. Under it, show me both as printed: the players that could not be tied to a student, and the finished Live Challenge records kept, which must end `None names a deleted player.`
4. PASS: teachers' content kept. The rewards jobs left: total and "name nobody" the same number
5. no sign-in account left behind. **PASS with 0 and 0, if TIED and NOOWNER were 0.** If they were not: FAIL, with exactly those two numbers, is what I accepted in step 5. Any other number: STOP

Then `PASS: the plan's purge is complete.` and `exit 0`.

- **Line 5 with exactly the numbers I accepted, and lines 1 to 4 PASS:** STOP and tell me. Only when I give you the number (TIED plus NOOWNER): `tmux new-session -d -s livecheck2 -c "$PWD" bash check.sh check-2 --acknowledge-leftover-accounts NUMBER`. It then says PASS, `EXCEPT … left and acknowledged`.
- **A sixth line, REVIEW:** documents with only a name, or an id inside a text or number. The list is `purge-live/student-purge-names-to-review.json`; I look at it myself. Only with the number I give you, add `--reviewed-name-matches NUMBER` to the same command, with a new name in place of `check-2`.
- **Any other FAIL:** STOP. Show me the line. Repair nothing, delete nothing, do not restore.

**b. The accounts, from the other side:**

```
. ./live.sh && node accounts.mjs after
```

Four PASS lines: none of the ACCOUNTS is left; **no teacher's or administrator's account is gone**; no other account is gone; no new one that is not a teacher's. STOP on anything else.

**c. What I check by hand.** First run the counts of step 8 (its first block only), so that my own sign-ins are not mixed into them. Then ask me to do these, one by one, and write down what I say:

1. Firebase console, Authentication: the number of accounts is what `accounts.mjs after` said. I search for my own address and for one other teacher's: both are there.
2. I sign in as the administrator, and one teacher signs in with Google. Both get in.
3. One class: it is there, and has no students. One assignment opens, with its questions and key. One setting is as it was. The question banks are there: no count covers them.
4. After line 5 is settled: one former test student's ID and old PIN are tried. The right answer is `First time here? Enter your class code and choose a PIN.`: the site no longer knows them. Stop there. **Type NO class code**: a wrong one leaves a record with that ID, and line 3 would fail, tomorrow too. And not the Google button: that would make a new account.

## 8. The counts after, the report, and STOP

This block runs once, before step 7c:

```
. ./live.sh && node "$CHECKOUT/scripts/backfill-district.mjs" --count-all --project "$LIVE" --district "$DISTRICT" --out "$PWD/live-after.json" > live-after.txt
diff <(grep records live-before.txt) <(grep records live-after.txt)
. ./live.sh && diff <(grep records "$PRACTICE_OUT/../after-2.txt") <(grep records live-after.txt)
```

Again NOT COMPLETE, as expected. Expect, from the first `diff`:

- `grades`: 0, or 1 if one roster record is the connection check
- `adminAuditLog`: STUDENTS more than before; `outsideIds`: 0
- every other collection that changed is one the plan listed under `deleted`, and is smaller
- the same as before, to the record: `classes`, `assignments`, `assignmentKeys`, `classJoinCodes`, `teacherDirectory`, `disciplineSettings`

The second `diff` sets it beside the practice's end. Show me every line of it, and every line of the first that does not fit.

Then delete the local copy of the accounts, once the one in the bucket is seen again:

```
. ./live.sh && gcloud storage ls -l "gs://$BUCKET/$FOLDER-accounts/student-accounts.json" "gs://$BUCKET/$FOLDER/*.overall_export_metadata" && rm student-accounts.json
```

The report:

```
Commit of the checkout; GATE before the plan / before the run:
Backup: start and end, documents, size, SAVED; WAY-BACK.txt written (yes/no):
Export operation given to the run: one name, tonight's (yes/no):
TONIGHT before the backup / before the run:
Plan: students / classes / ACCOUNTS (ID-and-PIN, Google) / TIED / NOOWNER:
Plan sha256 / dry-run sha256:
DIFFERENT lines against the practice, each with its reason:
Times, UTC, start and end: plan / run / resume (if any) / check:
My yes, word for word, and its time:
Run: the DONE line, the accounts line, exit code, runs needed:
"actual equals planned": how many PASS, how many FAIL, which:
Check: lines 1 to 5 as printed, line 6 if any, numbers acknowledged or reviewed, last line, exit code:
Under line 3: players tied to nobody / finished records still naming a deleted player:
accounts.mjs before and after, as printed:
By hand: 1 / 2 / 3 / 4:
Counts before and after: every collection that changed:
Anybody who signed in during it, and when:
Every refusal, STOP, retry or surprise, word for word:
```

Leave out names, ids, project ids, bucket names and addresses. Then STOP.

Ask me one last thing: may the check of step 7a be run once more tomorrow after 06:35 Central? It only reads. By then the site's own jobs have run once over the emptied records, which no practice could show.

Keep LIVEWORK, the practice's folder, the checkout, and the backup until 30 June 2027. The scratch project still holds the students' records: deleting it is its own yes, and so is the first district record.
