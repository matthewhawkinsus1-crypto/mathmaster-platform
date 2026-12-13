# The fresh start over the break: DRAFT runbook

**Date:** 2026-12-12
**Status:** DRAFT, by the connectors lane, for the lead to read and correct before any of it is put to the owner. Not approved by anyone. Nothing here has been run against a real project yet. Every command below has run only against the emulators, in the lane's suites and the two-district rehearsal.
**For:** the lead, and the owner's fresh start (Dec 19 to Jan 4): a managed export, a restore test into a scratch project, a rehearsed purge of this semester's student records, the purge on the owner's explicit yes, then stamping and a small backfill of teacher content only.

**What is a placeholder.** `<live-project-id>` is the live project, typed out. `<scratch-project-id>` is the project the managed export is restored into. `<district>` is the current district's id (the program's own list names it). `<you>` is the operator's full name. Each `--out` is a NEW directory outside the repository, under directories only the operator (or root) can write to; the tools refuse anything else.

**Credentials.** On the operator's machine, signed in to Google with an account that can read and write the project: `gcloud auth application-default login`. Every tool prints `Backend: the LIVE project <id> ... with your own Google credentials.` before it opens anything. If it says anything else, stop.

**The checkout.** Run every command from a clean checkout of the commit that is deployed. The seal tool checks this for itself; the others do not, so check it by hand: `git status --porcelain` prints nothing.

---

## 1. The managed export (Google's, not a MathMaster tool)

Taken in the Google Cloud console, or `gcloud firestore export gs://<bucket>/<folder> --project <live-project-id>`. Write down the operation name it prints, and the `gs://` path: the purge (step 4) asks for one of them and records it in its receipt. **The purge tool cannot check Google's export.** It records what you typed and says so. Checking the export is step 2.

## 2. The restore test into a scratch project

`gcloud firestore import gs://<bucket>/<folder> --project <scratch-project-id>`. The scratch project then holds a copy of everything. Steps 3 to 5 are run there first, read-only, then (step 4) for real there, before anything touches the live project.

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

Write down the fingerprint. It is typed back in step 5a.

**3c. The backfill, counted.** READS ONLY: how many records of each collection, how many already carry the district.

```
node scripts/backfill-district.mjs
node scripts/backfill-district.mjs --count --project <scratch-project-id> --collection classes --district <district>
node scripts/backfill-district.mjs --count-all --project <scratch-project-id> --district <district> --out <new-file.json>
```

The first prints the plan (every collection, in order, with its pacing) and opens nothing. Pick the teacher-content collections from it for step 5c.

## 4. The purge of this semester's student records

**THE TOOL IS BEING BUILT** (the connectors lane, around the audit lane's batch deletion; design note sent to the lead on 2026-12-12). The order it will follow:

1. dry run on the scratch copy (counts only on screen, the named list in its `--out`);
2. execute on the scratch copy;
3. compare: every student gone, every teacher record byte-identical, sign-in accounts of the students gone;
4. dry run on the live project;
5. **the owner's explicit yes**;
6. execute on the live project, with the managed export's operation name typed in.

The exact commands will be written here when the tool exists.

## 5. Stamping, and a small backfill of teacher content only

**5a. The district's record** (live, after the purge). Dry run as in 3b with `--project <live-project-id>`, then:

```
node scripts/write-district-record.mjs --district <district> --execute --project <live-project-id> --confirm-project <live-project-id> \
  --plan <fingerprint> --operator "<you>" --out <new-directory>
```

**5b. Stamping on.** A code change, `DISTRICT_TENANCY.stampNewWrites` to true, released the usual way. Then check:

```
node scripts/district-readiness.mjs --district <district> --project <live-project-id> --expect stampNewWrites=true
```

**5c. The backfill, one teacher-content collection per run** (dry run first: `--count` as in 3c).

```
node scripts/backfill-district.mjs --execute --project <live-project-id> --confirm-project <live-project-id> --district <district> \
  --collection <name> --operator "<you>" --out <new-directory> --i-understand-this-writes
```

Each run leaves the list of what it stamped. `scripts/undo-district-backfill.mjs` takes a run back (its own go-ahead).

## What each tool still lacks to be run for real

- **district-readiness, write-district-record, backfill-district:** each has been proven only on the emulators. Each needs one supervised dry run against the restored scratch copy (step 3), by the operator, with the output read before anything is executed.
- **The purge:** the tool itself (being built).
