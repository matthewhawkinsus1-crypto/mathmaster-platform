# Four prompts for the terminal agent: the live purge, R1, R2 and R3

**Written:** Tuesday 22 December 2026, documents only. **For:** the integrator, who fills the blanks, and the owner, who pastes each prompt into the Claude in the Linux terminal. **Nothing here was run against production.** This page is not a yes to anything.

**Do not use a prompt while the last section still lists an open gap for it.** Gaps 1 and 2 stop P1 and P3 today.

| Prompt | What it does | When | Yeses it asks for |
|---|---|---|---|
| [P1](#p1-the-live-purge) | Deletes the fall's student records | After the backup is proved and the purge rehearsed | Q3; deleting the scratch project |
| [P2](#p2-the-first-district-record-and-r1) | Writes the first district's record, then releases R1 | After P1. The record **before** R1 is merged | The record; R1 |
| [P3](#p3-the-labels-r2-and-the-night-after) | Copies settings, labels old records, releases R2, checks the night | Part A on R1's day or later; R2 at least a day after R1 | The copy; the labels; R2 (Q14) |
| [P4](#p4-r3-and-the-last-labels) | Releases R3, labels accounts, waits an hour, labels the last nine groups | At least a day after R2 | R3; the accounts; the nine |

**Rulings built in:** one release a day. No student signs in before R2. The night after R2 is R2's own check; no code makes R3 wait for it, but P4 asks for it. If R1 is turned back after students were made, the labels run again before R2.

**Before each release, these readiness lines must read READY** (measured on the drafts; each prompt says what else is expected):

| Before | READY |
|---|---|
| R1 | 1, 2, 5 (two switches), 8, 9 |
| R2 | 1, 2, 3 (all but the nine), 4, 5 (four switches), 8, 9, 13, 19, 20, 21. Line 12: see gap 2 |
| R3 | The same as R2 |

**What each release deploys** (the tool's own sorting of the changed files, run here on `main` at `fadc4f06eff0` and the drafts #869, #870, #871):

| Release | Targets | Functions |
|---|---|---|
| R1 (with all of `main` since the live build) | indexes, functions, Path admin, **Firestore rules**, Hosting | 277 default and 4 Path admin; 5 are new |
| R2 | functions, Path admin, Hosting | the same 281 |
| R3 | Hosting only | none |

**Blanks** are in angle brackets. The integrator fills those listed at the top of each prompt. The agent fills the rest as it goes (fingerprints, sha256s, times).

---

## P1. The live purge

Source: [the runbook](2026-12-12-fresh-start-runbook-DRAFT.md), sections 1, 1b and 4d to 4f.

```
You are running the live purge of the fall's test student records from MathMaster's
production project, mathmaster-aleks. There is no undo except a restore from backup.
Assume nothing about what ran before: prove it.

Blanks from the integrator (STOP if one is still in angle brackets):
  <EXPORT_PATH>        gs://... folder of the database export
  <EXPORT_OPERATION>   the export's operation name
  <ACCOUNTS_PATH>      gs://.../student-accounts-<date>.json
  <ACCOUNTS_COUNT>     student accounts the filter wrote
  <SCRATCH_PROJECT>    the project the backup was restored into
  <SCRATCH_PLAN_DIR>   folder of the rehearsal's plan and receipt
  <SCRATCH_BEFORE_TXT> the count-all printout from the scratch project before its purge
  <SCRATCH_COUNT_FILE> the count-all file made on the scratch project after its purge
  <STUDENTS> <CLASSES> the rehearsal plan's two numbers

THE RULES
- One command at a time. After each, compare what it printed with what I say to
  expect. Anything else is a STOP.
- STOP means: run nothing more, tell me word for word what you saw, and wait.
- Until I type my yes at the numbered yes step, run only the commands of the steps
  before it. A yes covers the one thing it names, once.
- Your shell may forget variables between commands. Type every value out in full.
- No commit, no push, no pull request, no edit of any tracked file, no force of any kind.
- Never set FIRESTORE_EMULATOR_HOST, FIREBASE_AUTH_EMULATOR_HOST or any other
  emulator variable. If one is set, STOP.
- Files that name students or hold accounts stay in the notes folder. Never print
  their contents, never paste a student's name or ID to me or anyone.
- Everything runs from commit e281c2f33c483529aae51ee86dcca6b5aaa9e33f (the live build),
  NOT from main. The tool refuses to purge from any other commit.
- Never pass --checkout-vouched-by. It is for the scratch copy only.

1. A CLEAN COPY OF THE LIVE COMMIT (reads only)
   mkdir -p -m 700 ~/mathmaster-notes
   git clone "$(git remote get-url origin)" ~/mathmaster-purge
   cd ~/mathmaster-purge && git checkout --detach e281c2f33c483529aae51ee86dcca6b5aaa9e33f
   (If ~/mathmaster-purge exists already, do not delete it. Use ~/mathmaster-purge-2.)
   npm ci && npm ci --prefix functions
   git rev-parse HEAD ; git status --porcelain
   Expect: that commit, then nothing. Stay in this folder for every step.
   env | grep EMULATOR            (expect nothing)
   node scripts/release-firebase.mjs --whats-live
   Expect: Functions e281c2f33c48, "clean tree", "= local HEAD". Hosting the same.
   STOP if the functions run any other commit: the purge would be refused, and this
   prompt must be rewritten for the commit that is live.
   gcloud auth list ; gcloud config get-value project

2. THE BACKUP EXISTS (reads only)
   gcloud firestore operations list --project mathmaster-aleks --limit 20
   Expect: <EXPORT_OPERATION>, an export, done and successful, writing to <EXPORT_PATH>.
   gcloud storage ls <EXPORT_PATH>
   Expect: the folder holds a file ending .overall_export_metadata.
   gcloud storage ls -l <ACCOUNTS_PATH>
   Expect: one file, larger than 0 bytes.
   Tell me the export's date and time. Ask me: "Has anyone created or changed anything
   you want to keep since then?" If yes, STOP: a restore would lose it.
   STOP if any of the three is missing.

3. THE RESTORE WAS PROVED (reads only)
   The proof is the same count on both projects. Take both now:
   node scripts/backfill-district.mjs --count-all --project mathmaster-aleks --district tx-desoto --out ~/mathmaster-notes/live-before-purge.json | tee ~/mathmaster-notes/live-before-purge.txt
   It ends "NOT COMPLETE: ... records without a district". That is expected:
   nothing is labelled yet. Its first line must name project "mathmaster-aleks".
   STOP if outsideIds does not read "0 records": the purge would leave them behind.
   Then find <SCRATCH_BEFORE_TXT>, the count taken on <SCRATCH_PROJECT> BEFORE its
   purge, and compare the "records" lines of the two printouts:
   diff <(grep records <SCRATCH_BEFORE_TXT>) <(grep records ~/mathmaster-notes/live-before-purge.txt)
   Expect: nothing, or only collections that change by themselves (presence,
   authThrottle, adminAuditLog). Show me every line it prints.
   STOP if there is no such printout: then nobody can say the restore was proved.
   STOP if grades, classes or assignments differ.

4. THE REHEARSAL PASSED (reads only)
   ls <SCRATCH_PLAN_DIR>
   Expect: student-purge-plan.json, a dry-run file, student-purge-receipt.json.
   node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(Object.keys(r).join(" "));console.log("finished",r.finishedStudents)' <SCRATCH_PLAN_DIR>/student-purge-receipt.json
   Expect: finished <STUDENTS>.
   Ask me to confirm that the rehearsal's check ended "PASS: the plan's purge is
   complete.". If I cannot, or the notes do not show it, STOP: rehearse first.

5. THE LIVE PLAN (deletes nothing; runbook step 4d)
   node scripts/purge-students.mjs --project mathmaster-aleks --confirm-project mathmaster-aleks --district tx-desoto --assume-current-district --delete-kept-records --out ~/mathmaster-notes/purge-live
   (--out must be a new folder outside the repository.)
   Expect, in this order:
     Backend: the LIVE project mathmaster-aleks (...), with your own Google credentials.
     PLAN WRITTEN. Nothing was deleted.
     <STUDENTS> student(s) in <CLASSES> class(es) of district "tx-desoto".
     The district's record: none yet.
     Kept records: DELETED TOO (--delete-kept-records).
     the dry run's counts, by collection
     Sign-in accounts the purge would delete: <ACCOUNTS_COUNT> (...)
     Keep both in the ticket: the plan's sha256 ..., and its dry-run file's sha256 ...
   Write both sha256s in the notes. Below they are <PLAN_SHA> and <DRY_RUN_SHA>.
   Compare the dry run's numbers with the rehearsal's, collection by collection. The
   order may differ; the numbers may not. The scratch copy had no accounts, so its
   accounts line reads 0; compare the live line with <ACCOUNTS_COUNT> instead.
   STOP if: the plan is REFUSED; a "Left out:" line appears; the district's record is
   anything but "none yet"; any number differs from the rehearsal's; or the accounts
   number is more than <ACCOUNTS_COUNT> (an account not in the backup would be deleted).
   Do NOT stop on a lower number, but REPORT it as a finding of its own: a number LOWER
   than <ACCOUNTS_COUNT> means sign-in accounts the purge will LEAVE (an account no roster
   row leads to: never linked, unlinked, or the retired half of a combined account), and
   --verify will still say PASS. Say how many, and I decide before the purge what is done
   with them. After the purge, list what remains in Authentication by count only (teachers
   and administrators expected); anything else is left over and is reported, not deleted.

6. MY YES (this is Q3)
   STOP here. Tell me: students, classes, accounts, the numbers by collection, every
   difference, and the names of the two backup files. Ask me to open
   ~/mathmaster-notes/purge-live/student-purge-plan.json myself and check that it lists
   only students who should go. Then wait for me to type, exactly:
     yes to Q3, delete <STUDENTS> students
   and to give you my full name and the email the audit log should record.

7. THE PURGE (this deletes, for good; runbook step 4f)
   node scripts/purge-students.mjs --project mathmaster-aleks --confirm-project mathmaster-aleks --district tx-desoto --assume-current-district --delete-kept-records --out ~/mathmaster-notes/purge-live --execute --plan <PLAN_SHA> --dry-run-sha256 <DRY_RUN_SHA> --i-understand-this-deletes --operator "<MY FULL NAME>" --operator-email <MY EMAIL> --managed-export "<EXPORT_OPERATION>" --kept-records-confirmation "DELETE KEPT RECORDS OF <STUDENTS> STUDENTS"
   Expect: "DONE: <STUDENTS> of <STUDENTS> student(s) finished; 0 failed.", a PASS line
   "actual equals planned" for each collection, the receipt's path, "The journal is
   removed.", exit 0.
   REFUSED: nothing was deleted. STOP and show me the reason.
   Cut off, or "NOT COMPLETE": run the same command once more with --resume added at
   the end. If that does not end in DONE, STOP.
   "DONE, NOT AS PLANNED": STOP and show me every FAIL line. Do not run it again.

8. THE CHECK (reads only)
   node scripts/purge-students.mjs --project mathmaster-aleks --confirm-project mathmaster-aleks --district tx-desoto --assume-current-district --out ~/mathmaster-notes/purge-live --verify --plan <PLAN_SHA> --dry-run-sha256 <DRY_RUN_SHA>
   (No --delete-kept-records here. The tool refuses it with --verify.)
   Expect: PASS 1, PASS 2, PASS 3, PASS 4, "PASS: the plan's purge is complete.", exit 0.
   node scripts/backfill-district.mjs --count-all --project mathmaster-aleks --district tx-desoto --out ~/mathmaster-notes/live-after-purge.json | tee ~/mathmaster-notes/live-after-purge.txt
   Expect (still "NOT COMPLETE"): the same collections empty as in
   <SCRATCH_COUNT_FILE>; grades 1 record (the connection check, grades/test_connection);
   classes, assignments, assignmentKeys, classJoinCodes, teacherDirectory with the same
   numbers as in step 3; adminAuditLog larger by <STUDENTS>.
   STOP on any FAIL, or if a teacher collection is smaller.
   Ask me to sign in as a teacher and look at one class (empty), one assignment (still
   there) and one setting (still there), and to look in the Firebase console at the
   question banks: neither printout covers those.

9. WHAT THE PURGE DOES NOT TOUCH
   Classes, class codes, assignments (each student's entries are taken out, the
   assignment stays), answer keys, question banks, settings, the teacher directory,
   every teacher's sign-in account, the code, the rules. If any of these changed, STOP.

10. DELETE THE SCRATCH COPY (its own yes; it holds the students' records)
   gcloud projects describe <SCRATCH_PROJECT>
   Expect: the scratch project, and NOT mathmaster-aleks. STOP if they are the same.
   Ask me to type: yes, delete <SCRATCH_PROJECT>
   gcloud projects delete <SCRATCH_PROJECT>
   Keep <EXPORT_PATH> and <ACCOUNTS_PATH> until 30 June 2027. Do not delete them.

THE WAY BACK (do NOT run this unless I ask for it, in words, after a failure)
   Both commands write to production. They have never been run for real: the accounts
   import was rehearsed only with a stand-in. Tell the integrator first.
   A. STOP and tell me what is wrong and what a restore would do: it puts back every
      document in the export as it was at the export's time, over anything newer; it does
      not remove documents made since. Wait for: yes, restore the database
      gcloud firestore import <EXPORT_PATH> --project mathmaster-aleks
      Then the count of step 8 again. Expect step 3's numbers. STOP if they differ,
      before touching the accounts.
   B. Wait for a second yes: yes, restore the accounts
      gcloud storage cp <ACCOUNTS_PATH> ~/mathmaster-notes/
      npx firebase auth:import ~/mathmaster-notes/student-accounts-<date>.json --project mathmaster-aleks
      Expect about <ACCOUNTS_COUNT> accounts imported and no hash question (the file
      holds no passwords). Without B, a student who uses Google comes back on a new
      account, and deactivating them does not lock them out.
      STOP and show me every error. Do not retry it by yourself.

REPORT BACK TO ME
   Commit the tool ran from:            Backup (operation, path, date):
   Restore proof (diff lines):          Plan sha256 / dry-run sha256:
   Planned: students / classes / accounts:
   My yes, word for word, and UTC time:
   Run: DONE line, runs needed, start and end UTC:
   Check: PASS 1 / 2 / 3 / 4, last line, exit code:
   Counts before and after: grades, classes, assignments, adminAuditLog:
   What I saw in the browser:           Scratch project deleted (yes/no):
   Receipt path (it names no student):  Anything unexpected:
   Next: the first district record (prompt P2). It is written BEFORE R1 is merged.
```

---

## P2. The first district record, and R1

Source: runbook 5a and 5b; [the second release's plan](2026-12-19-second-release-operator-plan.md).

```
You are doing two things for MathMaster's production project, mathmaster-aleks, in
this order: writing the first district's record, then releasing R1 (new records get their
district; settings are saved in both places). Assume nothing about what ran before.

Blanks from the integrator (STOP if one is still in angle brackets):
  <R1_COMMIT>               the full 40-character commit on main
  <R1_MERGED_PULL_REQUESTS> every pull request between the live build and it
  <R1_PATH_RELEASE>         the My Math Path release id in that commit

THE RULES
- One command at a time. After each, compare what it printed with what I say to
  expect. Anything else is a STOP.
- STOP means: run nothing more, tell me word for word what you saw, and wait.
- Until I type my yes at the numbered yes step, run only the commands of the steps
  before it. A yes covers the one thing it names, once.
- Your shell may forget variables between commands. Type every value out in full.
- No commit, no push, no pull request, no edit of any tracked file, no force of any kind.
- Never set FIRESTORE_EMULATOR_HOST, FIREBASE_AUTH_EMULATOR_HOST or any other
  emulator variable. If one is set, STOP.
- Files that name students or hold accounts stay in the notes folder. Never print
  their contents, never paste a student's name or ID to me or anyone.
- Release only through scripts/release-firebase.mjs. With it, never use --project,
  --yes, --since, --only, --functions or --continue-after-function-failure, and never
  set any MATHMASTER_DEPLOY_ALLOW_* variable. Never run a raw `firebase deploy`.
  The one exception: a command the tool itself prints under "Finish with:".
- No rollback unless I ask for it, in this terminal, on a new yes.
- Do not publish the My Math Path release. That is mine, in the browser.
- Run inside tmux, and do not touch the pane while a release runs.
  (The record tool of part A does take --project. That is a different tool.)

PART A. THE DISTRICT'S RECORD. It must exist before R1 is merged.

A1. A CLEAN COPY OF THE LIVE COMMIT (reads only)
   mkdir -p -m 700 ~/mathmaster-notes
   Use the folder the purge ran from, ~/mathmaster-purge, or make it:
   git clone "$(git remote get-url origin)" ~/mathmaster-purge
   cd ~/mathmaster-purge && git checkout --detach e281c2f33c483529aae51ee86dcca6b5aaa9e33f
   npm ci && npm ci --prefix functions
   git rev-parse HEAD ; git status --porcelain      (that commit, then nothing)
   env | grep EMULATOR                               (expect nothing)
   node scripts/release-firebase.mjs --whats-live
   Expect: Hosting and Functions both e281c2f33c48.
   Why this commit and not main: main's tool writes one more feature switch,
   studentGoals. The live build calls a record with it "not valid".
   git fetch origin && git show origin/main:functions/shared/districtTenancy.mjs | grep -E '^  stampNewWrites:'
   Expect: false. If it is true, R1 is merged already: STOP and tell me.

A2. THE PURGE IS DONE (reads only)
   node scripts/backfill-district.mjs --count-all --project mathmaster-aleks --district tx-desoto --out ~/mathmaster-notes/before-record.json | tee ~/mathmaster-notes/before-record.txt
   Expect ("NOT COMPLETE" is normal here): grades 1 record.
   STOP if grades has more. The purge is not done, or students were made again: a
   student made before R1 is not labelled.

A3. THE RECORD, DRY RUN (opens no database)
   node scripts/write-district-record.mjs --project mathmaster-aleks --district tx-desoto
   Expect: "executed": false; two documents, districts/tx-desoto and
   districts/tx-desoto/settings/policy; "status": "active"; "aliases": [];
   "purgeAfterEndDays": 30; "staffAccess" mode "audited"; then
   "PLAN FINGERPRINT for project mathmaster-aleks: ..." (below, <FINGERPRINT>).
   STOP if "studentGoals" appears: this is the wrong checkout.
   Read me the district's name, the settings and every feature that is true.

A4. MY YES
   Wait for me to type: yes, write the district record

A5. WRITE IT (writes two documents)
   node scripts/write-district-record.mjs --execute --project mathmaster-aleks --confirm-project mathmaster-aleks --district tx-desoto --plan <FINGERPRINT> --operator "<MY FULL NAME>" --out ~/mathmaster-notes/district-record
   Expect: "Backend: the LIVE project mathmaster-aleks", "outcome": "written", a receipt.
   STOP if it says EMULATORS or another project, or "REFUSED".

A6. CHECK (reads only)
   node scripts/district-readiness.mjs --project mathmaster-aleks --district tx-desoto ; echo "exit $?"
   Expect: READY 1 (record: exists, is valid and is active), READY 2 (no other district
   has a record), READY 8. Line 3 says NOT READY for each collection with old records and
   the exit is 1: expected, nothing is labelled yet. STOP if line 1, 2 or 8 is not READY.
   Way back, on my yes only: I delete the two documents in the Firebase console, settings
   first, then the record.

STOP AFTER PART A. Tell me "the record is written". I tell the integrator, who merges R1
and fills in the commit. Go on only when I give you <R1_COMMIT> and main's checks are green.

PART B. R1'S RELEASE

Go back to the usual checkout (not ~/mathmaster-purge).

1. THE COMMIT (reads only)
   mkdir -p -m 700 ~/mathmaster-notes
   git fetch origin && git checkout main && git pull --ff-only origin main
   git rev-parse HEAD; git rev-parse origin/main
   git status --porcelain --untracked-files=no
   git cat-file -e e281c2f33c483529aae51ee86dcca6b5aaa9e33f^{commit} && echo "live commit present"
   git log --first-parent --reverse --format='%h %s' e281c2f33c483529aae51ee86dcca6b5aaa9e33f..HEAD
   Expect: both rev-parse lines are exactly <R1_COMMIT>; git status prints nothing;
   "live commit present"; the log is one line per merged pull request and matches this
   list from the integrator: <R1_MERGED_PULL_REQUESTS>.
   STOP if HEAD is any other commit, if R1's pull request is not in the log, or if
   a pull request is there that the list does not name.
   STOP if this prints anything (the two-district rules must not be in it):
   git log --format='%s' e281c2f33c483529aae51ee86dcca6b5aaa9e33f..HEAD | grep -E '#880|#840'

2. THE SWITCHES IN THIS COMMIT (reads only)
   node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
   grep -nE '^export const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT) = ' src/platform/district/browserCarriesDistrict.js
   grep -n '^export const PASTED_LIST_ROSTERING = ' src/platform/admin/pastedRosterSwitch.js
   Expect: stampNewWrites=true and dualWriteDistrictSettings=true. Every other one of
   these is false, issueDistrictClaim and requestDistrictFromAccount above all.
   BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT and PASTED_LIST_ROSTERING false.
   STOP on any difference, whatever anyone says.

3. WHAT IS LIVE NOW (reads only)
   env | grep -E 'EMULATOR|MATHMASTER_DEPLOY_ALLOW'     (expect nothing)
   npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
   npx firebase login:list ; gcloud auth list ; gcloud config get-value project
   node scripts/release-firebase.mjs --whats-live
   Expect: Hosting and Functions e281c2f33c48; Labels one row, 276 functions (272 default,
   4 path-admin).
   STOP if anything else is live: this prompt was written for that build.

4. READY FOR R1? (reads only)
   node scripts/district-readiness.mjs --project mathmaster-aleks --district tx-desoto --expect stampNewWrites=true --expect dualWriteDistrictSettings=true ; echo "exit $?"
   Must read READY: 1 record, 2 other records, both "switch" lines of 5, 8, 9.
   Line 1 may add "(note: features not stored, read as off: studentGoals ...)". Fine.
   Expected and not a STOP: line 3 NOT READY for each unlabelled collection; line 4 NOT
   READY or NOTED, because the settings are copied after R1; NOTED on 5, 6, 7, 11, 12,
   13, 14. Exit 1.
   Line 7 must say platformFlags/districtTenancy does not exist, or enforced is false. If
   it says true: STOP.
   A "NOT READY" that this step does not list as expected is a STOP.

5. THE FUNCTIONS THAT CHANGE (reads only; do step 6's two "mv" lines first)
   node scripts/functions-manifest.mjs --compare e281c2f33c483529aae51ee86dcca6b5aaa9e33f
   Expect (exit 1): "functions: 272 function(s) at e281c2f33c483529aae51ee86dcca6b5aaa9e33f,
   277 in this checkout.", five lines "added": discardLessonImport,
   draftAssignmentFromLesson, listClassTechniqueStages, purgeExpiredLessonImports,
   startLessonImport; none removed; none changed; "The definitions differ."
   node scripts/functions-manifest.mjs --dir functions-path-admin --compare e281c2f33c483529aae51ee86dcca6b5aaa9e33f
   Expect: 4 and 4, "Every function's definition is identical."
   STOP on anything else, unless the integrator's list explains it.

6. THE RELEASE PLAN (reads only)
   Move the two old, gitignored provenance files aside, if they are there (they make
   the function compare print every function as "changed"):
   mkdir -p ~/mathmaster-notes/provenance-before-R1
   mv functions/deploy-provenance.json ~/mathmaster-notes/provenance-before-R1/functions.json
   mv functions-path-admin/deploy-provenance.json ~/mathmaster-notes/provenance-before-R1/path-admin.json
   ("No such file" is fine for either.)
   node scripts/check-deploy-provenance.mjs ; echo "exit $?"
   Expect: "Contains main: yes", "CI gate:      passed", "Provenance OK", exit 0.
   If it cannot ask GitHub (HTTP 401): export GH_TOKEN="$(gh auth token)" and run it
   again in the same shell. If the CI gate is still running, wait and tell me.
   node scripts/release-firebase.mjs
   Expect the targets: firestore:indexes, functions, functions:path-admin,
   firestore:rules, hosting. "Functions: all 277" or a number close below it.
   One NOTE, "not mapped to a target (deployed by nothing)", naming storage.rules and
   firestore.rules.district-draft. Both are right: this release does not deploy them.
   STOP if "database" is a target, if a target is missing, or if a third file is in the
   NOTE.
   The rules: git diff --stat e281c2f33c483529aae51ee86dcca6b5aaa9e33f HEAD -- firestore.rules firestore.indexes.json
   Read me the rules' difference (git diff, the same two names). Expect only blocks that
   say "allow read, write: if false" (student goals, lesson imports, AI usage). Any line
   that ALLOWS something, or removes a rule: STOP.
   Last line: "Plan only. Re-run with --execute to deploy."
   Show me the whole plan.

7. MY YES
   STOP here. Tell me: the commit, the pull requests in it, the targets, how many
   functions, about how many minutes. Then wait for me to type: yes, release R1

8. THE RELEASE (this deploys to production)
   date -u
   node scripts/release-firebase.mjs --execute
   It prints the plan again and asks "Type the project id to continue". Read the plan
   again. If it is the one I said yes to, type mathmaster-aleks.
   If it stops part-way: run the command it printed under "Finish with:", exactly, once.
   If the terminal was cut off: run the resumeCommand in the newest file in
   release-reports/, once. If it stops a second time: STOP and give me the last 40
   lines and the report file's name.
   Good end: "Release complete: ..." with the targets of the plan, exit 0.
   Then check (reads only):
   node scripts/release-firebase.mjs --whats-live
   npm run verify:deployed-build ; echo "exit $?"
   Expect: Hosting <R1_COMMIT>'s first 12 characters "= local HEAD"; Functions the same,
   "clean tree", "= local HEAD"; Labels one row, 281 functions (277 default, 4
   path-admin). Two rows are right only if the plan did not deploy every function.
   verify:deployed-build exits 0. (If main moved during the release it exits 1 and lists
   the newer commits. Report that; it is not a fault of this release.)
   If it says "Live-site check skipped", ask me to open https://mathmaster-aleks.web.app
   in a private window and say whether the sign-in screen appears.

   WAY BACK, only if the site is broken for users and only on my new yes, after the
   integrator has been told: ask the integrator for a
   release with the two switches off. Records already labelled keep their label, and
   nothing is harmed. After R1 is turned back, and if any student was made meanwhile,
   the labelling of prompt P3 part A must run AGAIN before R2.

9. AFTER R1 (reads only)
   node scripts/district-readiness.mjs --project mathmaster-aleks --district tx-desoto --expect stampNewWrites=true --expect dualWriteDistrictSettings=true
   Same lines READY as in step 4.
   gcloud firestore indexes composite list --project mathmaster-aleks
   Report every index that is not READY. Building is normal for a while; an error is a STOP.
   Ask me to make one test class in the app, then look at it in the Firebase console: it
   must carry district = tx-desoto. STOP if it does not: stamping is not working.
   Then tell me two things that are mine:
   - No student signs in before R2. I may make students now, but give out no class codes.
   - The My Math Path release in this build is <R1_PATH_RELEASE>. Students get it only
     when I publish it: Administration, Path content coverage, "Course Path release",
     if "Deployed" shows that id. It is its own yes. Leaving it unpublished is safe.

REPORT BACK TO ME
   Record: fingerprint, outcome, receipt path, readiness 1 / 2 / 8:
   R1 commit and pull requests:         Switches as printed:
   Targets, functions deployed:         My two yeses and UTC times:
   Start and end UTC, exit code, last line, report file:
   failedFunctions / heldFunctions / verification / access / liveSite:
   --whats-live rows:                   verify:deployed-build exit:
   Readiness lines not READY:           Indexes not READY:
   Test class carries the district:     Sign-in screen seen by me:
   Owed by me: the Path publish, no class codes until R2.
   Next: copy the settings and label the old records (P3 part A). It may be today.
   R2 is a release, so not today: one release a day.
```

---

## P3. The labels, R2, and the night after

Source: runbook 5b2 to 5c; [the break plan](2026-12-12-fresh-start-break-plan.md), steps 23 to 29.

```
You are working on MathMaster's production project, mathmaster-aleks. Part A copies the
settings and labels the old records, from R1's code. Part B releases R2 (each sign-in gets
its district; each request takes its district from the caller's own record). Part C is the
check the next morning. Part A may be the day of R1. Part B must be a later day: one
release a day. Assume nothing about what ran before.

Blanks from the integrator (STOP if one is still in angle brackets):
  <R1_COMMIT>               what must be live now, 40 characters
  <R2_COMMIT>               what part B releases, 40 characters (part A does not need it)
  <R2_MERGED_PULL_REQUESTS> every pull request between the two

THE RULES
- One command at a time. After each, compare what it printed with what I say to
  expect. Anything else is a STOP.
- STOP means: run nothing more, tell me word for word what you saw, and wait.
- Until I type my yes at the numbered yes step, run only the commands of the steps
  before it. A yes covers the one thing it names, once.
- Your shell may forget variables between commands. Type every value out in full.
- No commit, no push, no pull request, no edit of any tracked file, no force of any kind.
- Never set FIRESTORE_EMULATOR_HOST, FIREBASE_AUTH_EMULATOR_HOST or any other
  emulator variable. If one is set, STOP.
- Files that name students or hold accounts stay in the notes folder. Never print
  their contents, never paste a student's name or ID to me or anyone.
- Release only through scripts/release-firebase.mjs. With it, never use --project,
  --yes, --since, --only, --functions or --continue-after-function-failure, and never
  set any MATHMASTER_DEPLOY_ALLOW_* variable. Never run a raw `firebase deploy`.
  The one exception: a command the tool itself prints under "Finish with:".
- No rollback unless I ask for it, in this terminal, on a new yes.
- Do not publish the My Math Path release. That is mine, in the browser.
- Run inside tmux, and do not touch the pane while a release runs.
  (The copy, labelling and readiness tools do take --project. They are different tools.)

PART A. THE SETTINGS COPY AND THE LABELS

A1. R1 IS LIVE, AND THIS IS ITS CODE (reads only)
   mkdir -p -m 700 ~/mathmaster-notes
   git fetch origin && git checkout --detach <R1_COMMIT>
   git rev-parse HEAD ; git status --porcelain --untracked-files=no
   npm ci && npm ci --prefix functions
   env | grep EMULATOR                               (expect nothing)
   node scripts/release-firebase.mjs --whats-live
   Expect: Hosting and Functions both <R1_COMMIT>'s first 12 characters.
   node scripts/backfill-district.mjs
   Expect: the plan, no database opened, "Stamping of new records is ON".
   STOP if stamping is OFF or R1 is not what is live.
   node scripts/district-readiness.mjs --project mathmaster-aleks --district tx-desoto --expect stampNewWrites=true --expect dualWriteDistrictSettings=true
   Must read READY: 1, 2, both "switch" lines of 5, 8, 9. STOP otherwise.

A2. THE SETTINGS COPY, DRY RUN (reads only)
   node scripts/copy-district-settings.mjs --project mathmaster-aleks --district tx-desoto
   Expect: ten documents, then "N to copy, N already equal, 0 differ, N with no source."
   (the first, second and fourth add up to 10) and "Plan fingerprint: ...".
   STOP if "differ" is not 0. Never use --overwrite.
   Tell me the four numbers. Wait for me to type: yes, copy the settings

A3. THE COPY (writes up to ten documents)
   node scripts/copy-district-settings.mjs --execute --project mathmaster-aleks --confirm-project mathmaster-aleks --district tx-desoto --plan <COPY_FINGERPRINT> --operator "<MY FULL NAME>" --out ~/mathmaster-notes/settings-copy
   Expect: "COPIED." and the number of "copied" equals A2's "to copy". Exit 0.
   Run A2's dry run again: 0 to copy, 0 differ. Run A1's readiness again: line 4 READY.
   Way back, on my yes: I delete the copies in the console. Never "policy".

A4. WHAT NEEDS A LABEL (reads only)
   node scripts/backfill-district.mjs --count-all --project mathmaster-aleks --district tx-desoto --out ~/mathmaster-notes/before-labels.json | tee ~/mathmaster-notes/before-labels.txt
   ("NOT COMPLETE" is expected.)
   STOP if any collection shows "another district's" above 0.
   Make the list: every collection with "without a district" above 0, in the order
   printed, EXCEPT these nine, which wait for R3 (the tool refuses them now):
     askTeacherQuestions, assignmentQuestionReviews, helpAcknowledgements,
     liveSpotlightFrames, presence, studentResponseCheckpoints,
     studentWorkspaceDrafts, teacherPreferences, walkthroughSessions
   Put assignments and grades last. The rehearsal had about 20 collections.
   Show me the list with the numbers. Wait for me to type one of these:
     yes, label these collections      (all of the list, one after another)
     yes, label <name>                 (that one only)

A5. LABEL THEM, ONE COLLECTION AT A TIME (writes the district on old records)
   Outside class hours. For each <NAME> my yes covers:
   a. node scripts/backfill-district.mjs --count --project mathmaster-aleks --collection <NAME> --district tx-desoto
      Expect: "READ ONLY. <NAME>: n records; a already carry the district, b carry none,
      0 carry another district." Write b down.
   b. node scripts/backfill-district.mjs --execute --project mathmaster-aleks --confirm-project mathmaster-aleks --district tx-desoto --collection <NAME> --operator "<MY FULL NAME>" --out ~/mathmaster-notes/label-<NAME> --i-understand-this-writes
      Expect: "COMPLETE: <NAME>. seen n, stamped b, ...". Exit 0. "stamped" may be a
      little lower than b if somebody saved a record meanwhile.
      Cut off: the same command once more with --resume. If that is not COMPLETE: STOP.
   c. the count of (a) again. Expect: 0 carry none. STOP otherwise; do not go on to
      the next collection.
   Way back: scripts/undo-district-backfill.mjs, but it refuses while stamping is on, so
   it needs a release with the switch off first. A label left in place harms nothing.

A6. CLOSE PART A (reads only)
   node scripts/backfill-district.mjs --count-all --project mathmaster-aleks --district tx-desoto --out ~/mathmaster-notes/after-labels.json | tee ~/mathmaster-notes/after-labels.txt
   Expect: "without a district" is 0 everywhere except, at most, the nine, and a few in
   authThrottle (sign-in attempts, which may carry none by design).
   A1's readiness again. Must read READY: 1, 2, 4, both "switch" lines of 5, 8, 9, 13, and
   line 3 for every collection but the nine.
   STOP and report. Part B waits for my go-ahead for R2 (G4, asked as Q14).

PART B. R2'S RELEASE (a later day)

1. THE COMMIT (reads only)
   mkdir -p -m 700 ~/mathmaster-notes
   git fetch origin && git checkout main && git pull --ff-only origin main
   git rev-parse HEAD; git rev-parse origin/main
   git status --porcelain --untracked-files=no
   git cat-file -e <R1_COMMIT>^{commit} && echo "live commit present"
   git log --first-parent --reverse --format='%h %s' <R1_COMMIT>..HEAD
   Expect: both rev-parse lines are exactly <R2_COMMIT>; git status prints nothing;
   "live commit present"; the log is one line per merged pull request and matches this
   list from the integrator: <R2_MERGED_PULL_REQUESTS>.
   STOP if HEAD is any other commit, if R2's pull request is not in the log, or if
   a pull request is there that the list does not name.
   STOP if this prints anything (the two-district rules must not be in it):
   git log --format='%s' <R1_COMMIT>..HEAD | grep -E '#880|#840'

2. THE SWITCHES IN THIS COMMIT (reads only)
   node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
   grep -nE '^export const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT) = ' src/platform/district/browserCarriesDistrict.js
   grep -n '^export const PASTED_LIST_ROSTERING = ' src/platform/admin/pastedRosterSwitch.js
   Expect true: stampNewWrites, dualWriteDistrictSettings, issueDistrictClaim,
   requestDistrictFromAccount. Every other one false, claimRequired and
   knownDistrictsFromRecords above all. BROWSER_CARRIES_DISTRICT and
   QUERIES_ASK_BY_DISTRICT false. PASTED_LIST_ROSTERING false, unless the optional block
   below was left in.
   test -f functions/shared/assignmentAnchors.mjs && echo "K2 present"
   Expect: "K2 present". Without it every published assignment's jobs are refused.
   STOP on any difference, whatever anyone says.

3. WHAT IS LIVE NOW (reads only)
   env | grep -E 'EMULATOR|MATHMASTER_DEPLOY_ALLOW'     (expect nothing)
   npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
   npx firebase login:list ; gcloud auth list ; gcloud config get-value project
   node scripts/release-firebase.mjs --whats-live
   Expect: Hosting and Functions both <R1_COMMIT>'s first 12 characters.
   STOP if anything else is live: this prompt was written for that build.
   If something older than R1 is live, R1 was turned back. STOP: R1 must be released
   again, and all of part A run again if any student was made meanwhile, before R2.

4. READY FOR R2? (reads only)
   node scripts/backfill-district.mjs --count-all --project mathmaster-aleks --district tx-desoto --out ~/mathmaster-notes/before-r2.json
   Expect: "without a district" 0 everywhere except, at most, the nine of A4 (and
   authThrottle, which may carry none by design). Anything else, students' records
   (grades) above all: STOP. Those records must be labelled first (part A, from
   <R1_COMMIT>).
   node scripts/district-readiness.mjs --project mathmaster-aleks --district tx-desoto --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true ; echo "exit $?"
   Must read READY:
     1 record                    2 other records              8 known to the server
     3 for classes, classJoinCodes and teacherDirectory (else a class disappears from its
       teacher, a class code is refused, or a teacher is refused), and for every other
       collection but the nine
     4 settings copy             5 all four "switch" lines    9 scheduled jobs
     13 classes and class codes  19 roster rows not naming their class's teacher
     20 one active district      21 claimRequired only with requestDistrictFromAccount
   Expected and not a STOP:
     3 NOT READY for any of the nine that holds a record (they wait for R3)
     6 NOT READY: accounts "belong to it by their record and do not" carry the label (R2 is
       what gives it to them). But "carry another district's" must be 0.
     12 NOT READY with exactly "1 student record is in no class", IF it is the connection
       check. Ask me to look in the console: grades/test_connection exists and names no
       class. Two or more, or no such document: STOP.
     7, 11, 14, 22, 23, 24 NOTED. (Line 14 here is about goal words. It never reads READY
       while that feature is off.)
   Line 7: enforced must not be true.
   A "NOT READY" that this step does not list as expected is a STOP.
   Show me the whole report.

5. THE RELEASE PLAN (reads only)
   Move the two old, gitignored provenance files aside, if they are there (they make
   the function compare print every function as "changed"):
   mkdir -p ~/mathmaster-notes/provenance-before-R2
   mv functions/deploy-provenance.json ~/mathmaster-notes/provenance-before-R2/functions.json
   mv functions-path-admin/deploy-provenance.json ~/mathmaster-notes/provenance-before-R2/path-admin.json
   ("No such file" is fine for either.)
   node scripts/check-deploy-provenance.mjs ; echo "exit $?"
   Expect: "Contains main: yes", "CI gate:      passed", "Provenance OK", exit 0.
   If it cannot ask GitHub (HTTP 401): export GH_TOKEN="$(gh auth token)" and run it
   again in the same shell. If the CI gate is still running, wait and tell me.
   node scripts/release-firebase.mjs
   Expect the targets: functions, functions:path-admin, hosting. No indexes, no rules,
   unless the integrator's list names a pull request that changes them.
   STOP if firestore:rules, firestore:indexes or database is there and the list does not
   explain it.
   node scripts/functions-manifest.mjs --compare <R1_COMMIT>
   Expect: the same number on both sides, "Every function's definition is identical."
   (Unless the integrator's list says a function was added.)
   Last line: "Plan only. Re-run with --execute to deploy."
   Show me the whole plan.

6. MY YES
   STOP here. Tell me: the commit, the pull requests in it, the targets, how many
   functions, about how many minutes. Then wait for me to type: yes, release R2 (Q14)

7. THE RELEASE (this deploys to production)
   date -u
   node scripts/release-firebase.mjs --execute
   It prints the plan again and asks "Type the project id to continue". Read the plan
   again. If it is the one I said yes to, type mathmaster-aleks.
   If it stops part-way: run the command it printed under "Finish with:", exactly, once.
   If the terminal was cut off: run the resumeCommand in the newest file in
   release-reports/, once. If it stops a second time: STOP and give me the last 40
   lines and the report file's name.
   Good end: "Release complete: ..." with the targets of the plan, exit 0.
   Then check (reads only):
   node scripts/release-firebase.mjs --whats-live
   npm run verify:deployed-build ; echo "exit $?"
   Expect: Hosting and Functions both <R2_COMMIT>'s first 12 characters, "= local HEAD";
   Labels as after R1, 281 functions unless the list added one.
   verify:deployed-build exits 0. (If main moved during the release it exits 1 and lists
   the newer commits. Report that; it is not a fault of this release.)
   If it says "Live-site check skipped", ask me to open https://mathmaster-aleks.web.app
   in a private window and say whether the sign-in screen appears.

   WAY BACK, only if the site is broken for users and only on my new yes, after the
   integrator has been told: ask the integrator for a
   release with R2's two switches off (R1's stay on). Records keep their labels.

8. THE MADE-UP CLASS (I do this; you wait and write down what I see)
   Ask me to do each of these in the app, with made-up people only:
   - as a teacher: sign out and in again, see my classes, make a class with a few students
   - as a student: sign in once with an ID and PIN, once with Google
   - assign, answer, grade, and push a grade to a TEST Classroom course
   Then in the console: the new assignment and the student's record carry
   district = tx-desoto.
   STOP if anything is refused. Real students get class codes only after this passes.
   Leave one assignment due tonight, so the night jobs have something to do.
   Then run step 4's readiness command again. Line 12 must not have grown.

[OPTIONAL: PASTE A LIST. The integrator deletes this block unless the fixes and the
switch are merged into <R2_COMMIT>, audited, and I said yes to that switch by its number.]
   In step 2, expect PASTED_LIST_ROSTERING = true instead of false.
   In step 6, the yes must also name it: yes, release R2 (Q14) with Paste a list (<Q>)
   After step 8, ask me to: open Administration, Accounts & sign-in, "Paste a list...";
   choose the made-up class; paste two made-up students with a heading row (ID, first
   name, last name); press Preview and check each name is in the right column; create
   them; press Refresh and count two. STOP if a name is swapped or a row is missing.
[END OF THE OPTIONAL BLOCK]

PART C. THE NEXT MORNING (reads only; it checks R2, and is owed before R3)

C1. git checkout --detach <R2_COMMIT> ; node scripts/release-firebase.mjs --whats-live
    Expect: <R2_COMMIT> live.
C2. The jobs that ran in the night. For each NAME below:
    gcloud functions logs read NAME --gen2 --region us-central1 --project mathmaster-aleks --start-time <R2_END_UTC> --min-log-level error --limit 100
      finalizeStudentResponseCheckpoints   queueClassroomGradeCheckpoints
      finalizeAbandonedSecureExams         expireStaleStudentPresence
      deleteExpiredStudentSpotlightFrames  closeOverdueLiveChallengeRounds
      retryLiveChallengeAchievementJobs    publishTeamsSyncTargetsOnSchedule
      expireAskTeacherQuestions (03:17)    purgeExpiredLessonImports (03:17)
      prunePlatformHealth (03:41)          reduceStudentAnswerHistory (04:23)
    (Chicago time. submitDisciplineFormsOnSchedule runs 07:00 to 18:00;
    publishWeeklyPathGrades runs Mondays at 07:00: add it if last night was a Sunday.)
    Expect: nothing. Then run it for the four with a time, without --min-log-level, with
    --limit 20: each must show a run last night. No run at all is not a pass.
C3. The same command for syncGradeToClassroom, syncSectionGradeToClassroom,
    queueReleasedAssessmentGrades and shadowAssignmentKeys, errors only.
    STOP and show me any line that says a district is missing, unknown or refused. One
    line about grades/test_connection may appear: show it to me all the same.
C4. Ask me: did the work left open last night get handed in, and did its grade reach the
    test Classroom course?

REPORT BACK TO ME
   Part A: copied / equal / no source; each collection: before, stamped, after; my yeses:
   R2 commit and pull requests; switches as printed; K2 present:
   Readiness before R2, line by line; what line 12 counted:
   Targets, functions, start and end UTC, exit code, last line, report file:
   --whats-live rows; verify:deployed-build exit; sign-in screen:
   Made-up class: PIN / Google / assign / answer / grade / Classroom push:
   Paste a list: not in this release, or what I saw:
   Night: each job, ran or not, errors:
   Next: R3 (P4), not on the same day as R2.
```

---

## P4. R3, and the last labels

Source: [the January order](2026-12-14-january-switch-order.md), steps 2 to 4.

```
You are releasing R3 to MathMaster's production project, mathmaster-aleks: the browser
starts writing the district on what it saves. Then, on their own yeses, existing accounts
get the label, and after a full hour the last nine groups of records are labelled. Keep
R3 for the day after R2 or later: one release a day. Assume nothing about what ran before.

Blanks from the integrator (STOP if one is still in angle brackets):
  <R2_COMMIT>               what must be live now, 40 characters
  <R3_COMMIT>               what this releases, 40 characters
  <R3_MERGED_PULL_REQUESTS> every pull request between the two

THE RULES
- One command at a time. After each, compare what it printed with what I say to
  expect. Anything else is a STOP.
- STOP means: run nothing more, tell me word for word what you saw, and wait.
- Until I type my yes at the numbered yes step, run only the commands of the steps
  before it. A yes covers the one thing it names, once.
- Your shell may forget variables between commands. Type every value out in full.
- No commit, no push, no pull request, no edit of any tracked file, no force of any kind.
- Never set FIRESTORE_EMULATOR_HOST, FIREBASE_AUTH_EMULATOR_HOST or any other
  emulator variable. If one is set, STOP.
- Files that name students or hold accounts stay in the notes folder. Never print
  their contents, never paste a student's name or ID to me or anyone.
- Release only through scripts/release-firebase.mjs. With it, never use --project,
  --yes, --since, --only, --functions or --continue-after-function-failure, and never
  set any MATHMASTER_DEPLOY_ALLOW_* variable. Never run a raw `firebase deploy`.
  The one exception: a command the tool itself prints under "Finish with:".
- No rollback unless I ask for it, in this terminal, on a new yes.
- Do not publish the My Math Path release. That is mine, in the browser.
- Run inside tmux, and do not touch the pane while a release runs.
  (The labelling and readiness tools do take --project. They are different tools.)

1. THE COMMIT (reads only)
   mkdir -p -m 700 ~/mathmaster-notes
   git fetch origin && git checkout main && git pull --ff-only origin main
   git rev-parse HEAD; git rev-parse origin/main
   git status --porcelain --untracked-files=no
   git cat-file -e <R2_COMMIT>^{commit} && echo "live commit present"
   git log --first-parent --reverse --format='%h %s' <R2_COMMIT>..HEAD
   Expect: both rev-parse lines are exactly <R3_COMMIT>; git status prints nothing;
   "live commit present"; the log is one line per merged pull request and matches this
   list from the integrator: <R3_MERGED_PULL_REQUESTS>.
   STOP if HEAD is any other commit, if R3's pull request is not in the log, or if
   a pull request is there that the list does not name.
   STOP if this prints anything (the two-district rules must not be in it):
   git log --format='%s' <R2_COMMIT>..HEAD | grep -E '#880|#840'

2. THE SWITCHES IN THIS COMMIT (reads only)
   node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
   grep -nE '^export const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT) = ' src/platform/district/browserCarriesDistrict.js
   grep -n '^export const PASTED_LIST_ROSTERING = ' src/platform/admin/pastedRosterSwitch.js
   Expect true: stampNewWrites, dualWriteDistrictSettings, issueDistrictClaim,
   requestDistrictFromAccount, BROWSER_CARRIES_DISTRICT. Every other one false:
   QUERIES_ASK_BY_DISTRICT, scopeJobWalks and claimRequired above all.
   PASTED_LIST_ROSTERING the same as in what is live.
   STOP on any difference, whatever anyone says.

3. WHAT IS LIVE NOW (reads only)
   env | grep -E 'EMULATOR|MATHMASTER_DEPLOY_ALLOW'     (expect nothing)
   npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
   npx firebase login:list ; gcloud auth list ; gcloud config get-value project
   node scripts/release-firebase.mjs --whats-live
   Expect: Hosting and Functions both <R2_COMMIT>'s first 12 characters.
   STOP if anything else is live: this prompt was written for that build.
   Ask me: did the made-up class work after R2, and was the night after R2 checked (P3
   part C)? If either was not done, STOP and do it first. If it found a fault, STOP.

4. READY FOR R3? (reads only)
   node scripts/district-readiness.mjs --project mathmaster-aleks --district tx-desoto --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true ; echo "exit $?"
   Must read READY: 1, 2, 4, all four "switch" lines of 5, 8, 9, 13, 19, 20, 21, and 3 for
   every collection but the nine named in step 11.
   (The browser's switch is not a name --expect knows. Step 2 is its proof.)
   Expected and not a STOP: 3 NOT READY for any of the nine; 6 NOT READY for accounts that
   have not signed in since R2 ("carry another district's" must be 0); 12 NOT READY with
   exactly "1 student record is in no class", the connection check (I confirm in the
   console that grades/test_connection exists); NOTED on 7, 11, 14, 22, 23, 24.
   Line 7: enforced must not be true.
   A "NOT READY" that this step does not list as expected is a STOP.

5. THE RELEASE PLAN (reads only)
   Move the two old, gitignored provenance files aside, if they are there (they make
   the function compare print every function as "changed"):
   mkdir -p ~/mathmaster-notes/provenance-before-R3
   mv functions/deploy-provenance.json ~/mathmaster-notes/provenance-before-R3/functions.json
   mv functions-path-admin/deploy-provenance.json ~/mathmaster-notes/provenance-before-R3/path-admin.json
   ("No such file" is fine for either.)
   node scripts/check-deploy-provenance.mjs ; echo "exit $?"
   Expect: "Contains main: yes", "CI gate:      passed", "Provenance OK", exit 0.
   If it cannot ask GitHub (HTTP 401): export GH_TOKEN="$(gh auth token)" and run it
   again in the same shell. If the CI gate is still running, wait and tell me.
   node scripts/release-firebase.mjs
   Expect ONE target: hosting. No functions, no rules, no indexes. R3 changes only the
   browser's code.
   If the integrator's list names other pull requests, more targets are right: STOP and
   have the integrator say which. STOP if firestore:rules is there unexplained.
   Last line: "Plan only. Re-run with --execute to deploy."
   Show me the whole plan.

6. MY YES
   STOP here. Tell me: the commit, the pull requests in it, the targets, how many
   functions, about how many minutes. Then wait for me to type: yes, release R3

7. THE RELEASE (this deploys to production)
   date -u
   node scripts/release-firebase.mjs --execute
   It prints the plan again and asks "Type the project id to continue". Read the plan
   again. If it is the one I said yes to, type mathmaster-aleks.
   If it stops part-way: run the command it printed under "Finish with:", exactly, once.
   If the terminal was cut off: run the resumeCommand in the newest file in
   release-reports/, once. If it stops a second time: STOP and give me the last 40
   lines and the report file's name.
   Good end: "Release complete: ..." with the targets of the plan, exit 0.
   Then check (reads only):
   node scripts/release-firebase.mjs --whats-live
   npm run verify:deployed-build ; echo "exit $?"
   Expect, when the plan was hosting alone: Hosting <R3_COMMIT>'s first 12 characters,
   "= local HEAD"; Functions still <R2_COMMIT>'s, marked "≠ local HEAD". That is right:
   no function was deployed. Labels as after R2.
   verify:deployed-build exits 0. (If main moved during the release it exits 1 and lists
   the newer commits. Report that; it is not a fault of this release.)
   If it says "Live-site check skipped", ask me to open https://mathmaster-aleks.web.app
   in a private window and say whether the sign-in screen appears.

   WAY BACK, only if the site is broken for users and only on my new yes, after the
   integrator has been told: Hosting back to the build
   from <R2_COMMIT> (Firebase console, Hosting, Release history), or a release with the
   switch off. If the claims step 9 has run, those labels stay: there is no undo.

8. IT TOOK (I do this; you write down what I see)
   Ask me, as a teacher who has signed in since R2, in a freshly loaded page: make an
   assignment and save a preference. In the console both records (assignments, and
   teacherPreferences) carry district = tx-desoto.
   STOP if either does not. Do not go on to step 9.

9. LABEL THE EXISTING ACCOUNTS (its own yes; THERE IS NO UNDO)
   Dry run (reads only):
   node scripts/backfill-district-claims.mjs --project mathmaster-aleks --district tx-desoto ; echo "exit $?"
   Expect: "DRY RUN. ... Nothing was written.", a list of counts, exit 0.
   STOP if anotherDistrict is not 0 (exit 1). Read me every count.
   Wait for me to type: yes, label the accounts
   node scripts/backfill-district-claims.mjs --execute --project mathmaster-aleks --confirm-project mathmaster-aleks --district tx-desoto --operator "<MY FULL NAME>" --out ~/mathmaster-notes/label-accounts --i-understand-this-writes
   Expect: "COMPLETE." and counts that match the dry run. Exit 0. Cut off: the same
   command once more with --resume. If that is not COMPLETE: STOP.
   Write down the UTC time it ended: <CLAIMS_END>.
   Step 4's readiness again: line 6 READY for staff and for students (NOTED "no accounts
   yet" is fine for a kind that has none).

10. WAIT ONE FULL HOUR from <CLAIMS_END>
   Every open tab keeps its old sign-in for up to an hour. Label too early, and the next
   save from an old tab takes the label off again. Ask me to reload every open MathMaster
   tab I know of. Do not shorten the hour.

11. LABEL THE LAST NINE GROUPS (its own yes)
   The nine: askTeacherQuestions, assignmentQuestionReviews, helpAcknowledgements,
   liveSpotlightFrames, presence, studentResponseCheckpoints, studentWorkspaceDrafts,
   teacherPreferences, walkthroughSessions
   The tool does not check by itself that R3 is live. You do:
   node scripts/release-firebase.mjs --whats-live     (Hosting must be <R3_COMMIT>)
   date -u                                            (at least an hour after <CLAIMS_END>)
   For each of the nine (reads only):
   node scripts/backfill-district.mjs --count --project mathmaster-aleks --collection <NAME> --district tx-desoto
   Leave out any with 0 that "carry none". STOP if any carries another district.
   Show me the numbers. Wait for me to type: yes, label the nine
   For each one that is left, outside class hours:
   node scripts/backfill-district.mjs --execute --project mathmaster-aleks --confirm-project mathmaster-aleks --district tx-desoto --collection <NAME> --operator "<MY FULL NAME>" --out ~/mathmaster-notes/label-<NAME> --i-understand-this-writes --browser-carries-district
   Expect: "COMPLETE: <NAME>. seen n, stamped b, ...", b as counted, exit 0. Then the count
   again: 0 carry none. Cut off: once more with --resume. Otherwise STOP.

12. THE END STATE (reads only)
   node scripts/backfill-district.mjs --count-all --project mathmaster-aleks --district tx-desoto --out ~/mathmaster-notes/after-r3.json ; echo "exit $?"
   Expect: "COMPLETE: no record without a district in any collection.", exit 0. If the
   only ones left are authThrottle or grades/test_connection, tell me: neither is a fault.
   Step 4's readiness again. Now READY: 1, 2, 3 for every collection, 4, 5 (four switch
   lines), 6, 8, 9, 13, 19, 20, 21. Line 12 as in step 4.
   If a label comes off again within the day (line 3 names one of the nine again), an old
   tab saved it: report it, and label that one again after the tabs are reloaded.

REPORT BACK TO ME
   R3 commit and pull requests; switches as printed:
   Readiness before, line by line:
   Targets, start and end UTC, exit code, last line, report file:
   --whats-live rows (Functions still at R2 is right); verify:deployed-build exit:
   New assignment and preference carry the district:
   Accounts: dry-run counts, final counts, ended at UTC:
   The nine: before, stamped, after, started at UTC (an hour or more later):
   Final count-all line; readiness lines not READY:
   My yeses, word for word, with times:
   Next: nothing until after the freeze (Tuesday 5 to Friday 8 January, whole days).
```

---

## Where each command comes from

VERIFIED means I read the code that reads its flags, or ran its `--help` or its form that opens nothing. The district tools other than `backfill-district.mjs` and `district-readiness.mjs` are the same file in the live build, `main` and all three drafts. Line numbers are the live build's for the purge, R2's for readiness, and `main`'s or R1's for the rest.

| Command | Defined in (file:line) | Flags read at | Status |
|---|---|---|---|
| `purge-students.mjs` (plan, `--execute`, `--resume`, `--verify`) | `scripts/purge-students.mjs` at `e281c2f33c48`: header 9 to 30 | parser 62 to 65, checks 73 to 90; output 154 to 161, 178 to 189, 192 to 229 | VERIFIED: parser read; run with no arguments (exit 2, refuses). Whole purge rehearsed on emulators by another lane ([rehearsal](2026-12-19-december-steps-rehearsal.md)) |
| `write-district-record.mjs` | `scripts/write-district-record.mjs` | 49 to 53, checks 62 to 77; refusal 116; receipt 137 | VERIFIED: parser read; dry run done here for `demo-scratch` from the live, `main`, R1, R2 and R3 code (it opens no database) |
| `backfill-district.mjs` (`--count-all`, `--count`, `--execute`, `--resume`, `--browser-carries-district`) | `scripts/backfill-district.mjs` | 60 to 63, checks 82 to 108; output 117 to 121, 172 to 174, 185 to 189; the nine: `scripts/lib/districtBackfill.mjs` 131 to 134, refusal 177 to 179 | VERIFIED: parser read; the plan (no arguments) run here from R1's code |
| `copy-district-settings.mjs` | `scripts/copy-district-settings.mjs` | 32 to 35, checks 46 to 56; output 75 to 82, 90 to 92 | VERIFIED: parser read; the list (no arguments) run here |
| `backfill-district-claims.mjs` | `scripts/backfill-district-claims.mjs` | 25 to 28, checks 43 to 52, refusal 60 to 65; output 74 to 76, 85 to 88 | VERIFIED: parser read; run with no arguments (exit 2). Its header leaves out `--confirm-project`, but line 45 needs it |
| `undo-district-backfill.mjs` (named, never run) | `scripts/undo-district-backfill.mjs` | 31 to 34 | VERIFIED: parser read; run with no arguments (exit 2) |
| `district-readiness.mjs` (`--project`, `--district`, `--expect`) | `scripts/district-readiness.mjs` header 5 to 21 | 36 to 66; lines in `scripts/lib/districtReadiness.mjs` | VERIFIED: parser read; run with no arguments (exit 2) |
| `release-firebase.mjs` (no flag, `--execute`, `--whats-live`) | `scripts/release-firebase.mjs` header 1 to 60 | 104, 271, 282, 299, 365, 369 to 373; end 553, 586, 587 | VERIFIED: parser read. Not run: even its plan reads production |
| `check-deploy-provenance.mjs` | `scripts/check-deploy-provenance.mjs` | none used; exit 0 or 5, line 61; words in `scripts/lib/deployProvenance.mjs` 125, 126, 145 | VERIFIED by reading |
| `functions-manifest.mjs --compare`, `--dir` | `scripts/functions-manifest.mjs` 10 to 12 | 147, 148 | VERIFIED: the print form run here on each commit; `--compare` read, not run. Path admin's compare not measured |
| `npm run verify:deployed-build` | `package.json` 24, `scripts/verify-deployed-build.mjs` | none used; exit 63 | VERIFIED by reading |
| `npx firebase login:list`, `auth:import [dataFile]` | firebase-tools 13.35.1, the repository's own | none but the CLI's global `--project` | VERIFIED: `--help` run. **Never run for real** |
| `gcloud firestore import` / `operations list` / `indexes composite list`, `gcloud storage ls` / `cp`, `gcloud projects describe` / `delete`, `gcloud functions logs read` | Google Cloud CLI | its own help | VERIFIED: `--help` run here (the terminal's version may differ). **What they print was not seen**, and is UNVERIFIED |
| `git`, `npm ci`, `diff`, `grep`, `tee` | standard | | not checked one by one |
| Purge receipt field `finishedStudents` | runbook 4b; `scripts/purge-students.mjs` 192 | | VERIFIED by reading; the one-line reader in P1 step 4 was not run on a real receipt |

**Not run by me:** any command against a real project, the emulators, or the prompts from end to end.

---

## What could move a date

| What | Effect |
|---|---|
| The backup or rehearsal has not run (gap 1) | The purge moves day for day. After **Monday 28 December**, R1 to R3 do not fit before classes return, and move past Friday 8 January |
| Q14 is left as written (gap 2) | R2 does not go. R3 cannot either |
| One collection a day (gap 10) | About 20 days between R1 and R2 |
| The final merges are late, or `main`'s checks are red (gap 3) | One day for each day |
| A release stops part-way | The rest of that day; the next step moves one day |
| The hour before the nine groups | R3's day is a long one: release, account labels, a full hour, nine groups. If it runs late, steps 9 to 12 can wait for the next day; they are not a release |

---

## Gaps the integrator must close before this prompt is used

Most serious first. Gaps 1 and 6 are P1's; 4, 5, 7 and 8 are P2's; 2, 9 to 12 and 16 are P3's; 13 to 15 are P4's; 3 is for P2 to P4; 17 is for all.

| # | Gap | Why it matters | What closes it |
|---|---|---|---|
| 1 | **No page records that the backup, the restore proof or the purge rehearsal has run.** Their prompt was given in chat and is not in the repository | P1 cannot start: eight of its blanks come from that run. If the scratch count was not saved as text, P1 step 3 stops by design | Ask for the backup report. Fill P1's blanks, and `<SCRATCH_BEFORE_TXT>`, the count printed on the scratch copy before its purge |
| 2 | **Q14 asks for readiness lines 3, 12, 14 and 16. No release commit can satisfy that.** Line 16 exists only in a patch. Line 14 is now "typed goal words", NOTED while that feature is off. Line 12 counts the connection check (`grades/test_connection`) as a student in no class, so it reads NOT READY in R2's code (`scripts/lib/districtReadiness.mjs` 267, 275, 589 to 596 on #870). Line 3 names nine collections that the tool refuses to label before R3 | Read as written, R2 never goes. Waved through, a real fault in line 12 or 3 would pass too | A ruling. P3 proposes: 3 (all but the nine), 4, 8, 9, 13, 19, 20, 21 READY; 12 READY, or exactly the one connection check. Better: the final R2 merge leaves the check out of line 12, and line 16's patch goes in |
| 3 | **The final merges of R1, R2 and R3 are not on `main`.** The drafts (#869, #870, #871) were cut from an older `main` | Every number here for R2 and R3 was measured on the drafts. P2 to P4 cannot be used | Fill the commits and pull-request lists; re-measure targets, function counts and readiness lines on the final commits |
| 4 | **R1 carries everything merged since the live build, not only R1:** 22 merges so far, 5 new functions, one of them a new night job, new indexes with an automatic-deletion rule, and new Firestore rules | The brief says rules are not released in R1 to R3. **They are, in R1**: the release tool deploys `firestore.rules` because `main` changed it. I read the whole difference: only new blocks that refuse every browser (student goals from #858, lesson import and AI usage from #862). It is not the two-district promotion (#880) | The owner's yes to R1 must say so. Keep #880 and #840 unmerged until R3 is live |
| 5 | **The record's checkout.** `main`'s tool writes `studentGoals`; the live build rejects a record with a feature it does not know (`functions/shared/districtRecord.mjs`, "Unknown feature switch"). No live switch reads the record today, so nobody would be locked out, but readiness from the live code would fail | No page says which checkout to use | P2 uses the live commit. R1's readiness then only adds a note. Confirm |
| 6 | **The restore of sign-in accounts has never been run for real** (runbook 1b), nor has a real database import over a live project | It is the only way back from the purge | Accept it by name with Q3, or try `auth:import` on the scratch project before it is deleted |
| 7 | **`storage.rules` is deployed by nothing.** The release tool has no storage target | No harm while `aiLessonImport` is off. It must be deployed by its own yes before that switch goes on, and it replaces rules this repository does not hold | A separate prompt, later. The new night job (`purgeExpiredLessonImports`) starts with R1: whether it runs cleanly without the bucket set up was not checked |
| 8 | **Does a Path publish follow R1?** The release changes the Path course file: `course-path-v2-34404d8fa2350ddb` on `main` today, a newer id if #879 merges; and an earlier publish may still be owed | Students keep the old questions until the owner publishes. Safe to leave | Fill `<R1_PATH_RELEASE>`; say whether to publish, after the owner's phone look at Grade 7 item 7.4A |
| 9 | **Where the settings copy and labels belong.** The brief puts them with R2; the calendar puts them on R1's day | If they wait for R2's day, that day holds a labelling run and a release | P3 part A runs from R1's code and may be the same day as R1. Confirm |
| 10 | **How fast to label.** Go-ahead G3 says one collection at a time, and a page says one a day; another says an hour or two | At one a day, about 20 collections put R2 in mid January | A ruling. P3 lets one yes cover the list, or one collection |
| 11 | **R1 turned back after students were made** | Labelling must run again before R2, but the undo refuses while stamping is on, and labelling refuses while it is off | P3 part B step 4 counts again just before R2, and stops. The integrator cuts the switch-off release if it is ever needed: none is ready |
| 12 | **The night check has no tool.** P3 part C reads Google's logs, job by job. The words a refused job writes were not looked up, and no command shows that a quiet job did its work | A silent failure could pass | Someone who knows the jobs names the exact words to search for |
| 13 | **The tools do not check that R3 is live** before they label accounts or the nine. They check only the code they run from, or a typed flag | Too early, and labels are lost at the next save; the account labels have no undo | P4 steps 8, 10 and 11 make the agent prove it |
| 14 | **R3 is Hosting alone** on the draft. Hosting and Functions then show different commits | A later purge, or any tool that asks the live functions for their commit, must use R2's commit, not R3's | Tell whoever writes the next prompt |
| 15 | **R3's browser journeys with the switch on** were recorded as owed on 19 December. The readiness lane did a check by hand on the emulators with the switch on (`slice-patches/switch-on-checks/r3`), but its page still lists the browser journeys as owed (`first-release-readiness.md` 303, 413) | R3 could go out on the check by hand alone | Say where the result is, or run them |
| 16 | **Paste a list is not merged and its audit asks for changes** | The optional block in P3 must be cut, unless that is settled by R2 | Keep or delete the block; fill its question number |
| 17 | **The second person.** The labelling page wants a second reader for a dry run; the undo does too | The prompts have only the owner | Say if the owner alone is enough |
