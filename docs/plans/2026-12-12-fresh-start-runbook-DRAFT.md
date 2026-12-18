# The fresh start over the break: DRAFT runbook

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-12
**Status:** DRAFT, by the connectors lane, for the lead to read and correct before any of it is put to the owner. Not approved by anyone. Nothing here has been run against a real project yet. Every command below has run only against the emulators, in the lane's suites and the two-district rehearsal.
**For:** the lead, and the owner's fresh start (Dec 19 to Jan 4): a managed export, a restore test into a scratch project, a rehearsed purge of this semester's student records, the purge on the owner's explicit yes, then stamping and a small backfill of teacher content only.

**What is a placeholder.** `<live-project-id>` is the live project, typed out. `<scratch-project-id>` is the project the managed export is restored into. `<district>` is the current district's id (the program's own list names it). `<you>` is the operator's full name. Each `--out` is a NEW directory outside the repository, under directories only the operator (or root) can write to; the tools refuse anything else.

**Credentials.** On the operator's machine, signed in to Google with an account that can read and write the project: `gcloud auth application-default login`. Every tool prints `Backend: the LIVE project <id> ... with your own Google credentials.` before it opens anything. If it says anything else, stop.

**The checkout.** Run every command from a clean checkout of the commit that is deployed. The seal tool and the purge (step 4) check this for themselves before they write; the others do not, so check it by hand: `git status --porcelain` prints nothing.

---

## 1. The managed export (Google's, not a MathMaster tool)

Taken in the Google Cloud console, or `gcloud firestore export gs://<bucket>/<folder> --project <live-project-id>`. Write down the operation name it prints, and the `gs://` path: the purge (step 4) asks for one of them and records it in its receipt. **Keep this export until 30 June 2027** (the owner's decision of 2026-12-12). **The purge tool cannot check Google's export.** It records what you typed and says so. Checking the export is step 2.

## 2. The restore test into a scratch project

`gcloud firestore import gs://<bucket>/<folder> --project <scratch-project-id>`. The scratch project then holds a copy of everything. Steps 3 to 5 are run there first, read-only, then (step 4) for real there, before anything touches the live project.

**The check that the restore worked** (the break plan's step 6): count both projects with the same reading-only command, each into its own new file, and compare.

```
node scripts/backfill-district.mjs --count-all --project <live-project-id> --district <district> --out <new-file-live.json> > <live-counts.txt>
node scripts/backfill-district.mjs --count-all --project <scratch-project-id> --district <district> --out <new-file-scratch.json> > <scratch-counts.txt>
diff <(grep records <live-counts.txt>) <(grep records <scratch-counts.txt>)
```

The `diff` prints nothing when every collection matches. Both counts end `NOT COMPLETE: <n> records without a district.` and exit 1 before stamping; that is expected. What this does not count: `settings/*`, `disciplineStatus/*`, `questionBanks` and every subcollection (look at those in the console), and sign-in accounts. Google's managed export holds documents only, so the scratch copy has no sign-in accounts: readiness line 6 says `no accounts yet` there, and the purge on the scratch copy deletes no accounts (on the live project it does). Rehearsed on the emulators, 2026-12-19 (`docs/plans/2026-12-19-december-steps-rehearsal.md`).

## 3. Read-only checks on the scratch copy (the supervised live DRY RUN path)

These open the scratch project through the one opener, read, and write nothing. Each refuses a project typed differently from what it prints.

**3a. What a district needs, and what is in place.** READS ONLY; it has no `--execute`.

```
node scripts/district-readiness.mjs --district <district> --project <scratch-project-id>
```

Expect: the district's record NOT READY (it is not written yet), stamping NOTED as off. Exit 1 is expected here; exit 2 means the command is wrong.

**3b. The district's record, dry run.** Prints the two documents and a PLAN FINGERPRINT over them and the project. It does not open the database.

```
node scripts/write-district-record.mjs --district <district> --project <scratch-project-id>
```

Write down the fingerprint, as a record that the dry run was read. **It is not typed back in step 5a.** The fingerprint covers the project, so the scratch copy's and the live project's differ; 5a types the fingerprint of its own dry run on the live project. A fingerprint from another project is refused with `REFUSED. --plan does not match what would be written now: the district, its profile or the aliases changed since the dry run.`: there, the cause is the project. Run the dry run and its `--execute` from the same checkout: a newer tool can write a different record (the spine's adds two features), and its fingerprint differs too.

**3c. The backfill, counted.** READS ONLY: how many records of each collection, how many already carry the district.

```
node scripts/backfill-district.mjs
node scripts/backfill-district.mjs --count --project <scratch-project-id> --collection classes --district <district>
node scripts/backfill-district.mjs --count-all --project <scratch-project-id> --district <district> --out <new-file.json>
```

The first prints the plan (every collection, in order, with its pacing) and opens nothing. It does not mark which collections are teacher content. The list for step 5c is the collections that `--count-all` still shows with records after the purge (4c).

**Before any purge: `outsideIds` must read `0 records` in this `--count-all`.** If it shows any, stop and report it. The deletion does not yet learn the outside-ids lookup (the break plan, step 12), so such a record survives the purge, and the check fails after the deletion has run (rehearsed: `--verify` line 3, `1 document(s) still name a planned student: outsideIds (1)`).

## 4. The purge of this semester's student records

**Check each plan right after its run. A late check counts the receipts of the other plans in the same purge folder, so keep every plan's --out under one folder and never move or edit one. The owner's yes is given per plan.**

`scripts/purge-students.mjs`, around the rostering lane's batch deletion (`functions/lib/studentDeletionBatch.js`): what a student's records are, and what is deleted, scrubbed or kept, is that rule's. Proven only on the emulators so far (`npm run test:student-purge:emulator`, with the real batch).

**The owner's decision (2026-12-12, 17:11 UTC):** the fresh-start purge ALSO deletes the records a deletion keeps by default: contact logs, family messages and discipline incidents (and the account merges, and the student's mention in the audit entries). So every command below carries `--delete-kept-records`, and every execution the batch confirmation, typed exactly: `--kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"`, where `<n>` is the count the plan printed.

**The managed export (step 1) is kept until 30 June 2027** (the owner's decision). Its operation name is typed into the execution, and the receipt records it, with that date.

The roster rows of this semester carry no district yet, so `--assume-current-district` takes them as the named district's. Each step's `--out` is a new directory; the plan, the journal and the receipt are written there, and the plan names every student: keep it private.

**4a. The plan, on the scratch copy.** Deletes nothing. Prints counts only, and the rule's own dry run; writes the named list and a PLAN sha256. It prints two sha256s, the plan's and its dry-run file's: write both in the ticket. 4b types both back, so a dry-run file changed between the plan and the run is refused, and the run prints the one it recorded. A plan is written only when the rule's dry run previewed every student. If it could not (it prints how many, by reason: failed, out of scope, not found), the plan is REFUSED and `--out` is left as it was. Out of scope or not found means the roster changed while the plan ran: plan again. Failed means the database did not answer for those students: plan again, and if it fails again, stop and report it. A plan made by an older copy of the tool, without each student's dry run marked planned, is refused by 4b: make a new plan.

**One plan for the whole district.** The roster's connection probe (`grades/test_connection`) is left out of the plan and counted, never taken for a student (KG17, closed by this lane's `066273c6c` and `2606eda54`, both on the spine). A plan per class (`--class <class-id>`) still works if the owner wants smaller steps: each in its own `--out` directory with its own receipt, all of them under one folder (`<purge-folder>/<class-id>`).

```
node scripts/purge-students.mjs --project <scratch-project-id> --confirm-project <scratch-project-id> \
  --checkout-vouched-by <live-project-id> \
  --district <district> --assume-current-district --delete-kept-records --out <new-dir-scratch>
```

`--checkout-vouched-by` is there because the scratch copy has no functions of its own: at 4b the live project's deployed functions are asked which commit they run, and this checkout must be exactly it. The plan records it (under its sha256) and prints it in capitals; the run must repeat it. It is refused for the project being purged, and for every live project by name, before anything is asked: each project `.firebaserc` names, and the list in `scripts/lib/purgeVouch.mjs`. And at 4b the scratch copy itself is asked first: unless it gives Google's own "page not found" for the build-info function, from that address itself (a redirect is not followed), the run is refused, because a project with functions answers for itself. So the flag works only for a copy with no functions, never for the live project or any other deployed one. **Against the emulators the flag is refused** (`--checkout-vouched-by means nothing against the emulators ... Leave it out.`), so it has never been rehearsed: its first run is this one, on the real scratch copy.

Read the counts. Open `<new-dir-scratch>/student-purge-plan.json` and check the students are this semester's, and only those.

**4b. The purge, on the scratch copy.** The same command, with:

```
  --execute --plan <sha256 from 4a> --dry-run-sha256 <dry-run sha256 from 4a> --i-understand-this-deletes \
  --operator "<you>" --operator-email <your email> \
  --managed-export "<the operation name from step 1>" \
  --kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"
```

(4a's `--checkout-vouched-by` stays in the command.) Expect `DONE: <n> of <n> student(s) finished; 0 failed.`

**If it stops part-way, or says NOT COMPLETE:** run the same command again WITH `--resume` added. Without it the tool refuses ("Run the same command again WITH --resume"), because its journal is there. With it, it sends only the students not finished, and never a finished one.

**When it is done,** it removes its journal. The record of each student's deletion is that student's audit log entry, action `student_permanently_deleted`, target `deleted-student:<receipt>`, one per student. The tool prints how many.

**The receipt is honest, not the proof (KG21).** Its counts are what the rule answered, added up over the runs: after a run that was cut off they can fall short of what was deleted, and after a `--resume` a shared record can be counted once per run. So do not check the receipt against the plan's dry run; the check is 4b2, `--verify`, which reads the database. `<new-dir-scratch>/student-purge-receipt.json` gives `actual`: what the rule says it deleted and rewrote, by collection, added up over every run. If a run was cut off it says so in words ("a run was cut off: the counts below are at least what was deleted"); after a `--resume` it says "shared records may be counted once per run". When the purge ran in one go with nothing failed, the tool also prints `actual equals planned` for each collection: each must say yes, and a no is a FAIL (exit 1). `finishedStudents` must equal the planned count.

**4b2. The check: `--verify`, which only reads.** The same command as the plan (4a), with `--verify --plan <sha256 from 4a> --dry-run-sha256 <dry-run sha256 from 4a>` added (both from the ticket) and without `--delete-kept-records` (the plan says whether the kept records went, and the check follows it):

```
node scripts/purge-students.mjs --project <scratch-project-id> --confirm-project <scratch-project-id> \
  --district <district> --assume-current-district --checkout-vouched-by <live-project-id> \
  --out <new-dir-scratch> --verify --plan <sha256 from 4a> --dry-run-sha256 <dry-run sha256 from 4a>
```

With `--dry-run-sha256`, the check refuses a dry-run file that is not the one the plan printed, even one a run recorded, and reads nothing. Its first line names the file it judged by: `The dry-run file checked against: sha256 … (the one typed).`

Every line must say PASS; the last line says `PASS: the plan's purge is complete.` (exit 0). The four lines:
1. every planned student is finished in the journal, or has no roster record;
2. the plan's scope holds no student now, and the rule's own dry run over the planned students would delete and rewrite nothing;
3. no document names a planned student (the deletion's own search; it reads every document once, and searches the kept records too when they were deleted);
4. no collection the plan deletes nothing from has fewer documents than when the plan was made. Under it, as information (never a FAIL): for each collection the plan only rewrites (an assignment's per-student entries, for example), that the entries naming the planned students were removed and the documents remain; and for each collection the plan never writes (from the rule's own dry run, not a list kept by hand), whether it is unchanged or changed since the plan, by a fingerprint taken at the plan (each document's id and last update time). Changed is normal while teachers work.

A FAIL says which line and why, in counts. It writes nothing. A FAIL on 1 or 2 after a cut-off: `--resume` (4b), then `--verify` again.

**With several plans (one per class), check each plan right after its own run, before the next plan's run.** Line 4 compares collection sizes with the plan's own counts, so the other plans' deletions read as losses (KG23). If an earlier plan is checked later all the same, keep every plan's `--out` in one folder: `--verify` then counts the receipts beside it of the plans run since it was made (by their own planned deletions, and only if their dry-run files are the ones their runs recorded), names them under line 4, and still fails on a loss none of them explains. A receipt counts at its plan's deletions only if its run finished ("done"); any other counts only what it actually deleted; each plan counts once; and its plan file must be there, exactly as written.

**Line 4 is an honest-operator check, not proof against someone who can write the output folder.** Its counts come from files in that folder; whoever can write them can make it pass. What it catches is an accident (a plan run out of order, a folder moved, another district's record deleted by mistake). The proof that no record names a student is line 3, which reads the database.

**4c. The comparison, on the scratch copy.** Run step 3a again: the classes, assignments, answer keys, banks, settings and teacher directory as before; no roster row of this semester left; `node scripts/backfill-district.mjs --count-all --project <scratch-project-id> --district <district> --out <new-file.json>` again, and compare the teacher-content counts with step 3c's (they must not change). Two counts do change, and that is right: `adminAuditLog` grows by one per student (each student's `student_permanently_deleted` entry), and `grades` keeps one record, the roster's connection probe `grades/test_connection` (a newer tool prints it apart, as "the connection check's own document"). `assignments` and `disciplineSettings` keep their count; only each student's entry is taken out. The question banks and the settings are in neither printout: look at them in the console.

**4d. The plan, on the live project.** As 4a, with `--project <live-project-id> --confirm-project <live-project-id>`, WITHOUT `--checkout-vouched-by` (the live project answers for itself; the tool refuses it there), and a new `--out`. Compare its counts with 4a's: the numbers, not the text. The dry-run listing can print the same collections in another order.

**4e. The owner's explicit yes,** given on 4d's counts.

**4f. The purge, on the live project.** As 4b, with the live project, 4d's `--out` and `--plan`, and without `--checkout-vouched-by`; then 4b2's `--verify` the same way, every line PASS. Keep the receipt, `<new-dir-live>/student-purge-receipt.json`: it names no student.

## 5. Stamping, and a small backfill of teacher content only

**5a. The district's record** (live, after the purge). Dry run as in 3b with `--project <live-project-id>`, then:

```
node scripts/write-district-record.mjs --district <district> --execute --project <live-project-id> --confirm-project <live-project-id> \
  --plan <fingerprint> --operator "<you>" --out <new-directory>
```

**5b. The release: stamping on, the four creation-stamp triggers, and the server writing both copies of the shared settings** (the break plan's step 22). One code change, released the usual way: `DISTRICT_TENANCY.stampNewWrites` to true, the four creation-stamp triggers (`stampCreated*`) deployed, and `dualWriteDistrictSettings` on (KG16). The four triggers stamp nothing until one district per request is on (the break plan's step 26).

**5b2. The settings copy** (the break plan's step 22a, KG9). After 5a (it refuses until the district's record is the only one and active) and after 5b (without the server writing both copies, the next change makes the copy stale). **The tool does not hold the copy back until 5b**: with dual-write off it copies all the same (rehearsed), and readiness line 4 then reads NOTED. Keep the order by hand. If a teacher saves a setting after a copy made too early, the next copy refuses (`... differs from ...`) unless `--overwrite` is typed. The dry run reads only and prints the plan's fingerprint:

```
node scripts/copy-district-settings.mjs --project <live-project-id> --district <district>
```

Then, with that fingerprint:

```
node scripts/copy-district-settings.mjs --execute --project <live-project-id> --confirm-project <live-project-id> \
  --district <district> --plan <fingerprint from the dry run> --operator "<you>" --out <new-directory>
```

**5b3. Check** (the break plan's step 24), from the released checkout:

```
node scripts/district-readiness.mjs --district <district> --project <live-project-id> --expect stampNewWrites=true --expect dualWriteDistrictSettings=true
```

Line 4 (the settings copy) must read READY; without `--expect dualWriteDistrictSettings=true` it reads NOTED, not READY (KG16). The two line-5 lines must read READY too. From a checkout without the release they read `NOT READY 5. switch stampNewWrites (this checkout): off in this checkout's code, expected on.` (the same for `dualWriteDistrictSettings`): this means the checkout is not the release's. The run exits 1 until 5c is done, because lines 3 stay NOT READY until each collection is labelled.

**5c. The backfill, one teacher-content collection per run** (dry run first: `--count` as in 3c).

```
node scripts/backfill-district.mjs --execute --project <live-project-id> --confirm-project <live-project-id> --district <district> \
  --collection <name> --operator "<you>" --out <new-directory> --i-understand-this-writes
```

Each run leaves the list of what it stamped. `scripts/undo-district-backfill.mjs` takes a run back (its own go-ahead). **The undo refuses while stamping is on** (`Stamping of new records is on. Undoing now would be undone by the next save of each record ... Turn stamping off first.`), so after 5b taking a run back needs a release with stamping off first.

**Until 5b is released, every `--execute` here refuses:** `Stamping of new records is off (DISTRICT_TENANCY.stampNewWrites). ... turn stamping on first.`

**Teacher content is not all of it.** To reach `COMPLETE: no record without a district in any collection.` at the closing `--count-all`, `adminAuditLog` is labelled too (the purge's own entries are among them), and, from `main` at `33782fbd1`, `grades` for its connection probe (a newer tool counts the probe apart and never stamps it). Rehearsed on the emulators: 20 collections after the purge, each `COMPLETE`.

## What each tool still lacks to be run for real

- **district-readiness, write-district-record, backfill-district:** each has been proven only on the emulators. Each needs one supervised dry run against the restored scratch copy (step 3), by the operator, with the output read before anything is executed.
- **The purge:** proven only on the emulators, with the real batch. Needs the scratch rehearsal (4a to 4c) by the operator, with each output read before the next step.
