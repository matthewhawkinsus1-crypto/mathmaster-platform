# A fresh scratch copy of the live database: the prompt for the owner's terminal

Not run by anybody yet. Nothing is purged by it. Everything below the line is the prompt.

---

You are helping me, the owner of MathMaster, in my own terminal. Make a fresh copy of the live database in a NEW scratch project, for a purge rehearsal.

It follows steps 1, 2a, 2b and 3c of `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md` on the branch `claude/district-platform-phase2`. It differs from that page on purpose in five things: the sign-in accounts are not exported (1b belongs to the live purge); the export bucket is found from Google's list of past exports; the scratch bucket has two flags that keep it private; Authentication is started at once; and the index settings of step 3 are new. If anything ELSE differs, stop and show me.

## Rules

- LIVE is `mathmaster-aleks`. In LIVE you only READ, with one exception that I approve in step 4: the export, which writes files to a bucket and changes no record.
- Before EVERY command that writes, print the project it writes to, and wait for my yes.
- Never import, delete, purge or deploy anything in LIVE. Never deploy anything to SCRATCH either: no functions, no rules, no Hosting.
- Never run `firebase use --add`, and never add SCRATCH to `.firebaserc`: the purge tool would then take it for a live project and refuse it.
- If Google refuses for lack of permission, or an answer is not what is written here, STOP and show me. Give no account any role, and do not work around it.
- The copy holds real students' records: give nobody access, print no record, copy no export file to my computer.
- Work inside tmux, in a new empty folder OUTSIDE the MathMaster checkout, private to me (`chmod 700`). It is called WORK below.

## 1. Look (reads only)

```
gcloud auth list
gcloud firestore databases describe --database='(default)' --project mathmaster-aleks --format="value(locationId,type)"
gcloud billing projects describe mathmaster-aleks --format="value(billingAccountName)"
gcloud firestore operations list --database='(default)' --project mathmaster-aleks --format="value(name,metadata.outputUriPrefix,metadata.startTime)" --limit=10
```

The first gives LOC; the type must be `FIRESTORE_NATIVE`. The next gives BILLING, the part after `billingAccounts/`. The last shows which bucket the past exports went to: that is BUCKET. If it shows none, ask me.

```
gcloud storage buckets describe gs://BUCKET --format="value(location,public_access_prevention)"
```

The location is BUCKETLOC.

Ask me for the new project's id: 6 to 30 characters, lowercase letters, digits and hyphens, a letter first, not ending with a hyphen, never used before. It must not be `mathmaster-aleks`, and not the old scratch project: its students are gone, and an import does not take away what is already there.

Write the names into `WORK/names.sh`, with FOLDER a name never used in BUCKET (date and time):

```
SCRATCH=the-new-id
LOC=...
BILLING=...
BUCKET=...
BUCKETLOC=...
SCRATCHBUCKET=the-new-id-export
FOLDER=rehearsal-YYYYMMDD-HHMM
[ -n "$SCRATCH" ] && [ "$SCRATCH" != mathmaster-aleks ] || { echo "STOP: SCRATCH is not a scratch project"; false; }
```

Every command below that writes to SCRATCH starts with `. ./names.sh &&`. If the last line of that file says STOP, the command does not run. Never leave that part out.

## 2. The new project (writes: creates SCRATCH)

```
. ./names.sh && firebase projects:create "$SCRATCH" --display-name "MathMaster scratch copy"
. ./names.sh && gcloud billing projects link "$SCRATCH" --billing-account "$BILLING"
. ./names.sh && gcloud services enable firestore.googleapis.com identitytoolkit.googleapis.com --project "$SCRATCH"
. ./names.sh && gcloud firestore databases create --database='(default)' --location="$LOC" --type=firestore-native --project "$SCRATCH"
```

Then I open the Firebase console, project SCRATCH, Authentication, and press Get started. The copy holds no sign-in accounts; the purge still asks that service about each student.

## 3. The index settings, BEFORE the import (writes to SCRATCH only)

One record may hold 40,000 index entries. In LIVE, indexing is turned off for eleven large fields of the students' records; an export does not carry that, so without this step the largest records could be refused. This is a setting, not a deploy.

```
. ./names.sh && for F in gradesByAssignment classroomSectionSyncStatusByAssignment assignmentActivity classroomReleaseSignals sectionRecoveryByAssignment dolGradesByAssignment classworkGradesByAssignment supportUsageByAssignment classroomSyncStatusByAssignment teacherGradeOverridesByAssignment testCycleGrades; do gcloud firestore indexes fields update "$F" --collection-group=grades --database='(default)' --disable-indexes --project "$SCRATCH" --quiet || { echo "STOP: $F was not set"; break; }; done
```

Now compare the two (reads only):

```
gcloud firestore indexes fields list --collection-group=grades --database='(default)' --project mathmaster-aleks
. ./names.sh && gcloud firestore indexes fields list --collection-group=grades --database='(default)' --project "$SCRATCH"
```

Both must show the same eleven fields. If not, stop. Do NOT copy any time-to-live setting (`studentGoalWords`): it would delete records from the copy.

## 4. The export (reads LIVE, writes files to BUCKET)

With my yes, when no class is in session, because an export takes in changes made while it runs:

```
. ./names.sh && gcloud firestore export "gs://$BUCKET/$FOLDER" --database='(default)' --project mathmaster-aleks
gcloud firestore operations list --database='(default)' --project mathmaster-aleks --limit=3
```

It is finished when the second command says SUCCESSFUL. WRITE DOWN the operation's name and the `gs://` path: the rehearsal asks for them.

## 5. Copy the export into SCRATCH (writes to SCRATCH only)

This way SCRATCH needs no access to the live bucket.

```
. ./names.sh && gcloud storage buckets create "gs://$SCRATCHBUCKET" --project "$SCRATCH" --location "$BUCKETLOC" --uniform-bucket-level-access --public-access-prevention
. ./names.sh && gcloud storage cp -r "gs://$BUCKET/$FOLDER" "gs://$SCRATCHBUCKET/"
```

## 6. The import (writes to SCRATCH only)

This is the one command that would overwrite live records if the wrong name went in. First see that this is the new database, and that nothing has ever been imported into it:

```
. ./names.sh && echo "$SCRATCH" && gcloud firestore databases describe --database='(default)' --project "$SCRATCH" --format="value(name,createTime)" && gcloud firestore operations list --database='(default)' --project "$SCRATCH" --format="value(name,metadata.inputUriPrefix)"
```

The name must hold SCRATCH's id, the creation time must be today's, and no operation may show an input. Show me that, and with my yes:

```
. ./names.sh && gcloud firestore import "gs://$SCRATCHBUCKET/$FOLDER" --database='(default)' --project "$SCRATCH"
. ./names.sh && gcloud firestore operations list --database='(default)' --project "$SCRATCH"
```

If the import ends in anything but SUCCESSFUL, stop.

## 7. Checks (they read both projects and write only their own reports, in WORK)

**a.** SCRATCH has no functions:

```
. ./names.sh && curl -s -X POST -H "Content-Type: application/json" -d '{"data":{}}' "https://us-central1-$SCRATCH.cloudfunctions.net/platformBuildInfo"
```

It must print a page titled `404 Page not found`. Anything else: stop.

**b.** The counts. The tool signs in with `gcloud auth application-default login`, which is a sign-in of its own, not the one step 1 shows; I do that login if it asks. CHECKOUT is a clean checkout of main: `git -C CHECKOUT status --porcelain` prints nothing. Run `npm ci` in CHECKOUT and again in `CHECKOUT/functions`. DISTRICT is the district's id we used last time. Run all three from WORK: `names.sh` and the reports are found by where the shell is.

```
node CHECKOUT/scripts/backfill-district.mjs --count-all --project mathmaster-aleks --district DISTRICT --out "$PWD/live.json" > live.txt
. ./names.sh && node CHECKOUT/scripts/backfill-district.mjs --count-all --project "$SCRATCH" --district DISTRICT --out "$PWD/scratch.json" > scratch.txt
diff <(grep records live.txt) <(grep records scratch.txt)
```

Each count ends with NOT COMPLETE and exit 1: expected before the districts are stamped. The `diff` should print nothing. If LIVE changed since the export, a few lines may differ: show me them, do not explain them away. If the `grades` line differs, stop. The line for `outsideIds` must say 0 records; if not, stop. Keep `scratch.txt` and `scratch.json`: they are the "before" of the rehearsal.

**c.** If a tool says the API "requires a quota project": `gcloud auth application-default set-quota-project mathmaster-aleks`, then again. It only sets who is billed for the call.

## 8. Tell me, then stop

SCRATCH's id, LOC, the scratch bucket, the export's operation name and `gs://` path, the start and end times of the export and the import, and the result of 3, 7a and 7b. Then STOP. Do not run the purge tool, not even its plan: that has its own prompt and my own yes, after the release.

Do not create a virtual machine. Keep the export and SCRATCH until I say otherwise. Deleting any scratch project, the old one too, is my own yes.
