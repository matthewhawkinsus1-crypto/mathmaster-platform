# Labelling the old records with the district: the owner's page

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

Status: owner-facing summary of Runbook A in `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`. Where this page and Runbook A differ, Runbook A is right. This page adds nothing to what Runbook A says and the tests check.

## What this is, in one paragraph

Every record MathMaster saves now gets a label naming the district it belongs to (`tx-desoto`). Records saved before that have no label. The labelling tool goes through them one collection at a time (classes, assignments, grades and so on) and adds that one label. Nothing else on any record changes, and teachers and students see no difference. Each run keeps a private list of exactly which records it labelled, so a run can be undone.

You approve one thing: that the old records of one named collection get the label. Undoing a run needs its own approval.

## Before the day

- New records are already being labelled. The plan (step 1) says so. If it says OFF, stop: labelling old records now would leave every newer record without one.
- **Only one district exists.** In the console, the `districts` list shows `tx-desoto` and nothing else. If a second district is there, stop: this page is not the procedure to follow, and the tool refuses anyway.
- You have a folder for the run's files **outside the code folder**. The tool refuses one inside it. The folder holds record ids (for grades, student numbers), so keep it the way you keep an export: private, not emailed, not attached to a ticket.
- Plan `assignments` and `grades` for last, outside class hours.

## On the day, for each collection

### 1. Look at the plan (opens nothing)

```
node scripts/backfill-district.mjs
```

It lists every collection in the order to do them and ends with `Stamping of new records is ON.` If it says OFF, stop.

### 2. The dry run: count first (reads only, changes nothing)

```
node scripts/backfill-district.mjs --count --project <the live project id> --collection <name> --district tx-desoto
```

It prints one line:

`READ ONLY. <name>: N records; X already carry the district, Y carry none, Z carry another district.`

| Number | What it means | Do you need a person? |
|---|---|---|
| N records | How many records the collection holds. | No. |
| X already carry the district | Already labelled, for example saved since labelling began. The run leaves them as they are. | No. |
| Y carry none | Not labelled yet. The real run should label exactly these. | No. |
| Z carry another district | Labelled with a different district. | **Yes, if it is not 0.** Stop and ask. |

For `assignments` there is a second line saying how many are legacy (older format). That is for information: labelling those costs a little more work behind the scenes. It is not a problem.

### 3. The real run

```
node scripts/backfill-district.mjs --execute --project <the live project id> --confirm-project <the same id> \
  --district tx-desoto --collection <name> --operator "<your full name>" --out <a new folder> --i-understand-this-writes
```

For the nine collections the plan marks as rewritten whole by the browser, it also needs `--browser-carries-district`. Do not run those over the break. They wait until January: [the switch order](2026-12-14-january-switch-order.md), step 4, one hour after every existing account has been given its label. Run too early, a teacher's next save takes the label off again.

The first thing it prints (on its error stream) is `Backend: the LIVE project <id> (Firestore), with your own Google credentials.` If it says EMULATORS instead, stop.

It ends with a line like this:

`COMPLETE: <name>. seen N, stamped S, alreadyStamped A, changedAndReread 0, gone 0, couldNotBeStamped 0.`

and `Report: <folder>/backfill-report.md (and .json)`.

| Word | What it means | Do you need a person? |
|---|---|---|
| COMPLETE | Every record without a label got one. | No. |
| NOT-COMPLETE | Some records could not be labelled. Each one is listed in the report with why. | **Yes**, to read the report. |
| STOPPED | It met a record naming a district that does not exist (or an empty district, `null`), and stopped there. Nothing after that record was read. | **Yes.** That record is broken, and a person looks at it. |
| seen | Records it looked at. | No. |
| stamped | Records it labelled in this run. Should equal "carry none" from the dry run. | No. |
| alreadyStamped | Already labelled, left alone. Should equal "already carry the district" from the dry run. | No. |
| changedAndReread | Someone saved the record while the tool was working. It read the record again and carried on. | No. |
| gone | Deleted while the tool was working. Nothing to do. | No. |
| couldNotBeStamped | Not labelled. Listed in the report with the reason. | **Yes, if it is not 0.** |

If the run is cut off (the laptop sleeps, the connection drops), run the same command again with `--resume` and the same `--out` folder. It carries on where it left off. Records it labelled before the cut are still counted as `stamped`, so the totals still match the dry run. (This is tested on a stand-in database, but not rehearsed: no rehearsal has cut a real run.)

### 4. Check it worked

Run the dry run (step 2) again: it should say `0 carry none`. The report says COMPLETE. A teacher's class list looks the same as before.

### 5. When every collection is done: the completeness count (reads only)

```
node scripts/backfill-district.mjs --count-all --project <the live project id> --district tx-desoto --out <a new file>.json
```

It should end with `COMPLETE: no record without a district in any collection.` Otherwise it says `NOT COMPLETE: N records without a district.`, and the lines above it say which collections. Adding a second district later needs this file, less than 30 minutes old.

## Undoing a run (its own approval)

Undoing only works once labelling of new records has been switched off again (the previous version released). While it is on, the tool refuses, because the label would come straight back the next time each record is saved.

### 1. The undo's dry run (reads only), read by a second person

```
node scripts/undo-district-backfill.mjs --from <the run's folder> --project <the live project id> --district tx-desoto --collection <name>
```

It prints `DRY RUN. READ ONLY: <name>. listed N, removed 0, wouldRemove W, gone 0, notThisDistrict 0, changedSince C, intentOnly 0, couldNotBeRemoved 0.`

| Number | What it means | Do you need a person? |
|---|---|---|
| listed | Records the run says it labelled. | No. |
| wouldRemove | Records the undo would take the label off: still this district's, and not saved since the run labelled them. | No. |
| gone | Deleted since. Nothing to do. | No. |
| notThisDistrict | Now names another district. Left alone. | Yes, to read the report. |
| changedSince | Saved since the run labelled it. It keeps the label, because that save may have labelled it on purpose. | No. This is by design. |
| intentOnly | The run was cut off just before recording these, so nothing proves the label is the tool's. Never touched. Listed with what each holds now. | Yes, to read the report. |
| couldNotBeRemoved | Only in the real undo: an error. Listed with the reason. | **Yes, if it is not 0.** |

Which records, by id, appears only in the report file (private to you), never on the screen.

### 2. The real undo

```
node scripts/undo-district-backfill.mjs --execute --from <the run's folder> --project <the live project id> \
  --confirm-project <the same id> --district tx-desoto --collection <name> --operator "<your full name>" \
  --out <a new folder> --i-understand-this-writes
```

It prints `UNDONE: <name>. listed N, removed W, …` with the same numbers as the dry run, and `Report: <folder>/backfill-undo-report.md (and .json)`. Run again, it removes nothing.

It refuses, and changes nothing, if the run's list has been altered (its line count or fingerprint no longer match the run's report), or if the project, district or collection typed do not match the run.

## It refuses, and changes nothing, when

- labelling of new records is off;
- the district's own record is missing, or not "active";
- a second district exists;
- the collection is not one the tool labels;
- the collection is one the browser rewrites whole, without `--browser-carries-district`;
- the `--out` folder already holds a finished run, or is inside the code folder.

Each refusal prints `REFUSED.` and the reasons.
