# The district steps after the first two: DRAFT runbooks

**Date:** 2026-12-11
**Status:** DRAFT, from the two-district rehearsal (`docs/plans/2026-12-11-two-district-rehearsal.md`). Not approved by anyone. The owner-approved runbooks are `2026-12-10-district-go-ahead-runbooks.md`, and only the lead changes them.
**For:** the lead, to read and correct before any of these is put to the owner.

**How these were made.** Every command below was run in the rehearsal, against the practice database and sign-in service (the emulators), with a made-up project id. On the day, the project is the live project's id, typed out. Where a step has no tool yet, the runbook says **NO TOOL YET** and names the gap from the rehearsal plan. It does not invent a command. In the rehearsal the switches were turned on through test settings that work only on the practice copy. On the day, a switch is a code change released in the usual way, as the stamping runbook (step 11) describes.

## The order, and why

These constraints were found by running the steps. Each is a hard order, not a preference.

1. **The current district's record before anything that writes.** The backfill, the pass over accounts and the purge all refuse without it.
2. **Stamping on before the backfill.** The backfill refuses while stamping is off, and a backfill run before it would never finish.
3. **The current district finished completely before a second district's record is written.** Finished means every collection backfilled (including the nine the browser rewrites whole, which wait for the browser to carry its district), and the pass over accounts done. Once a second record exists, the backfill and the account pass refuse for the current district (rehearsal step 3b).
4. **The same for ending a district.** A district's export, and so its purge, is incomplete while any record in the database has no district (rehearsal step 5a2). The backfill cannot be run while that district's record still exists.
5. **Gap 7 closed before any record of a second district is written,** in any order of the other steps: a sign-in can move a record between districts.
6. **The label switch before the pass over accounts.** The pass refuses while the switch is off.
7. **A district's people deleted before its record.** Deleting the record alone leaves its people and classes, and the current district's backfill then stops at them (rehearsal step 5a).

---

## Runbook A: the backfill, one collection at a time

**What it is.** Adds `district: "tx-desoto"` to records that already exist and have none, one collection per run. Nothing else on a record changes.

**What the owner is approving.** That the existing records of one named collection get one extra field saying which district they belong to.

**Before you start.**
1. Runbook steps 12 and 11 are done: the district's record is written, and stamping is on in the released build.
2. No second district record exists.
3. A clean checkout of the main branch that was released.

**Steps.**
1. The plan. It reads nothing and writes nothing:
   ```
   node scripts/backfill-district.mjs
   ```
   It lists every collection in order: the small ones, then `assignments` and `grades`, then the nine the browser rewrites whole. It also says whether stamping is on in this checkout. If it says OFF, stop.
2. Count one collection (reads only):
   ```
   node scripts/backfill-district.mjs --count --project <the live project id> --collection <name> --district tx-desoto
   ```
   Read the line "N records; X already carry the district, Y carry none, 0 carry another district". If "another district" is not 0, stop.
3. Run it:
   ```
   node scripts/backfill-district.mjs --execute --project <the live project id> --district tx-desoto --collection <name> \
     --operator "<your full name>" --out <a new directory> --i-understand-this-writes
   ```
   The rehearsal also passed `--batch-size 50 --pause-ms 0`. On the day, leave both out: the defaults are slower on purpose (batches of 25, ten seconds apart, for `assignments` and `grades`).
4. Run `assignments` and `grades` last, outside class hours.

**Check it worked.** Run step 2 again: "0 carry none". The report in the `--out` directory says COMPLETE, with counters. A teacher's class list is unchanged.

**Keep the run's directory.** Each run leaves, beside its report, `backfill-stamped.jsonl`: the path of every record it stamped and the exact time of each write. It holds document ids (for `grades`, student numbers): keep it, and destroy it, as you would an export. Do not mail it or attach it to a ticket. Delete it once the district is enforced and an undo is no longer wanted.

**Undo** (its own go-ahead; text from the connectors lane, which built the tool, `dd506e8e`). Only with stamping of new records **off**: with it on, the tool refuses, because the field would come straight back at each record's next save. Dry run first, read by a second person:
```
node scripts/undo-district-backfill.mjs --from <the run's directory> --project <the live project id> --district <id> --collection <name>
```
For each record the run stamped, it says whether it would lose the field, or is gone, no longer this district's, or saved since. Then:
```
node scripts/undo-district-backfill.mjs --execute --from <the run's directory> --project <id> --confirm-project <the same id> \
  --district <id> --collection <name> --operator "<your full name>" --out <a new directory> --i-understand-this-writes
```
It takes `district` off a record only when the record still names this district and has not been saved since the backfill's own write, as one conditional write per record. Every other record keeps the field and is listed in the undo's report, with why: a record saved since may have been stamped on purpose. It refuses a list that is not the one the run's report describes. A run cut off mid-batch leaves records whose stamp cannot be proven to be the backfill's: they are listed, never touched. Run again, it removes nothing. A run from before this list was kept cannot be undone this way. Rehearsed (step 5d, after stamping was turned off): the class the backfill stamped lost the field and nothing else; the class the server stamped kept it. The rehearsal also passed `--pause-ms 0`.

**What can go wrong.**
- It refuses, and writes nothing, when: stamping is off; there is no district record, or it is not "active"; another district's record exists; the collection is not one the server stamps; or the collection is one the browser rewrites whole, without `--browser-carries-district`.
- It stops at a record of another district and says which one (rehearsal steps 5a and 5a2).
- A run cut off is continued with `--resume` and the same `--out`. **Not rehearsed.**
- In the nine collections the browser rewrites whole, a stamp is lost at the browser's next save, until the browser carries its district.

---

## Runbook B: turn on the sign-in label

**What it is.** From this release on, every sign-in path gives the account `district: "tx-desoto"` beside its role, and the PIN sign-in puts it in the token it mints.

**What the owner is approving.** That every person's sign-in carries one more label, saying their district, from their next sign-in on.

**Before you start.** Runbooks 12 and 11 done. Decide first who the platform administrator is: the label gives that account the current district.

**Steps.** A code change, prepared by the lead like the stamping switch: `issueDistrictClaim: true` in `functions/shared/districtTenancy.mjs`, and the tests that hold it off turned round. Released with the ordinary functions release. In the rehearsal it was turned on through the test switch only.

**Check it worked.** Verified in the rehearsal:
- A teacher who signs in again carries the label.
- A student who signs in with a PIN carries it in the token the server minted, and on the account (step 2d2).
- Anything the sign-in writes carries the district.
- Screens are unchanged.

**Undo.** Release the previous build. Then this is what happens, as measured in rehearsal step 5b (the claims design says otherwise):
- Turning the label off does not take labels away. Teachers, and students who do not sign in again, keep theirs.
- A student who signs in with ID and PIN loses theirs at that sign-in.
- Until the switch is on again, some accounts carry the label and some do not. Nothing reads it for a decision until enforcement, and a missing label is read as the current district, so nobody sees a difference.
- **Do not** turn on enforcement, the rules switch or `claimRequired` while the label is off.
- To return to one state, turn the switch on again and rerun runbook C.

**What can go wrong.** A person whose own record names a district the platform does not know is refused at sign-in: "This account is not assigned to a district." With one district this happens only if a record carries a wrong district. Today's rules allow a browser to write that on some records (gap 5).

---

## Runbook C: the pass over existing accounts

**What it is.** Gives the label to every account that already has a role and does not sign in again (Google students, "keep me signed in" PIN students, the administrator).

**What the owner is approving.** That every existing sign-in account gets its district label once, without anyone signing in.

**Before you start.** Runbook B released. The district's record exists and is the only one.

**Steps.**
1. Dry run. It reads the account list and each account's record, and writes nothing:
   ```
   node scripts/backfill-district-claims.mjs --project <the live project id> --district tx-desoto
   ```
   Read the counts. If "anotherDistrict" is not 0, stop.
2. Run it:
   ```
   node scripts/backfill-district-claims.mjs --execute --project <the live project id> --district tx-desoto \
     --operator "<your full name>" --out <a new directory> --i-understand-this-writes
   ```
   The rehearsal also passed `--pause-ms 0`. On the day, leave it out.

**Check it worked.** The report says COMPLETE. In the rehearsal, the student and the open PIN session that never signed in again carried the label at their next refresh, which happens by itself within an hour.

**Undo.** **NO TOOL YET (gap 11).** Nothing removes a label. Turning Runbook B off does not remove the labels this pass gave.

**What can go wrong.** It refuses while the label switch is off, without the district's record, or when a second district's record exists (step 3b). It leaves an account whose own record cannot be found, and lists it by uid.

---

## Runbook D: wire the district's record into sign-in

**What it is.** Sign-in asks the district's record whether the district may sign in (active, not suspended or ended).

**What the owner is approving.** That a district marked suspended or ended can no longer sign in.

**Steps.** **NO TOOL YET (gap 12).** The reader exists (`functions/lib/districtRecords.js`). Nothing calls it, and its switch `refuseInactiveDistrict` is off. In the rehearsal a district marked suspended was still served (step 4c).

**Undo, when built.** The rehearsal measured one thing that must change on the same day: the undo of runbook step 12 ("delete the two records") would then refuse every sign-in of the current district.

---

## Runbook E: install the server guard in report-only mode, and read the count of sign-ins without a label

**What it is.** The guard counts, per request, which district's records were read and written. It also counts requests whose sign-in has no label; enforcement waits until that count stays at zero.

**What the owner is approving.** That the server writes one counting line per request to its own log, and changes nothing else.

**Steps.** **NO TOOL YET (gap 13).** The guard (`functions/lib/districtGuard.js`) is never installed, and nothing writes the count. Not rehearsed.

---

## Runbook F: the rules switch, and server enforcement

**What it is.** The database rules and the server refuse a person any record of another district.

**What the owner is approving.** That people are kept to their own district's records by the platform itself, not only by each screen's own checks.

**Steps.** **NO TOOL YET.** The rules draft is on the rules lane's branch, not merged. Server enforcement is designed and not built. The rehearsal measured the "before": with every other step done, another district's teacher still gets every class through `listClasses`, and any browser reads any class and any assignment (steps 4a and 4b).

**Before you start, when built.** Runbooks A to E done. The count from Runbook E at zero for a full school day. Gaps 5 and 6 closed, or the platform administrator decided.

---

## Runbook G: add a district

**What it is.** A second district: its record, its teachers, classes and students.

**What the owner is approving.** That a new district is set up on the platform, apart from the current one.

**Before you start.** Order constraints 3 and 5 above. Gap 7 closed.

**Steps.**
1. Its record. **NO TOOL YET (gap 4).** The record script refuses a district that is not in the list in the program's code:
   ```
   node scripts/write-district-record.mjs --district <new id>
   ```
   Rehearsed; it refused with "No district profile". The rehearsal wrote the record through the script's library instead. That is not an operator's tool.
2. Make the server know the district. **NO TOOL YET (gap 5).** Either a code change to the district list and a release, or the server reading districts from their records.
3. Its people and classes. **NO TOOL YET (gap 6).** The administrator's tools put every record in the administrator's own district (step 3c).

**Check it worked, when built.** The district's teacher and student sign in, and their labels say the new district (the rehearsal's step 3d, turned round).

**Undo.** Runbook H. Deleting the record alone is not an undo (constraint 7).

---

## Runbook H: end a district

**What it is.** A district whose contract has ended: its data exported, handed over, then deleted; then its record.

**What the owner is approving.** That one named district's data is deleted for good, after its export, once its waiting period is over.

**Before you start.** Constraint 4 above: every record in the database carries a district. The district's record says "ended", with the day it ended, and the waiting period (30 days) has passed.

**Steps.**
1. Mark the district ended. Dry run first (reads the record, writes nothing, prints the change and a plan fingerprint):
   ```
   node scripts/mark-district-ended.mjs --project <the live project id> --district <id> --ended-at <YYYY-MM-DD>
   ```
   Read it with a second person: only `status` and `endedAt` change. Then:
   ```
   node scripts/mark-district-ended.mjs --project <the live project id> --district <id> --ended-at <YYYY-MM-DD> \
     --execute --plan <the fingerprint> --operator "<your full name>" --out <a new directory> --i-understand-this-writes
   ```
   Undo, for a mistaken mark and only before the purge: the same tool with `--undo --receipt <the receipt the mark wrote>`, dry run first, then `--execute --plan ...` (rehearsed in `tests/integration/districtEndMark/`). The waiting period is counted from `--ended-at`.
2. Export (reads only; writes files):
   ```
   node scripts/export-district-data.mjs --district <id> --execute --project <the live project id> --out <a new directory> --operator "<your full name>"
   ```
   It must not say "THIS EXPORT IS NOT COMPLETE". In the rehearsal it did, the first time, because some of the current district's records were not backfilled.
3. Check the export:
   ```
   node scripts/verify-district-export.mjs <the export directory>
   ```
4. Dry runs (they read the export's files only):
   ```
   node scripts/purge-district-data.mjs --district <id> --export <the export directory>
   node scripts/purge-district-accounts.mjs --district <id> --export <the export directory>
   ```
5. Delete the data:
   ```
   node scripts/purge-district-data.mjs --district <id> --export <the export directory> --execute --project <the live project id> \
     --i-understand-this-deletes --operator "<your full name>" --out <a new directory for the certificate>
   ```
6. Delete the sign-in accounts and stored files: `scripts/purge-district-accounts.mjs --execute ...` **Not rehearsed:** the tool opens the live services only and has no practice path. In the rehearsal the district's 5 sign-in accounts were left.
7. Delete the district's record and its settings record.

**Check it worked.** In the rehearsal:
- No record saying the district was left.
- The current district's backfill then ran to the end.
- One record of the ended district stayed behind: the alias its student's refused sign-in had written, stamped as the current district's (gap 15). The purge cannot find what does not say the district.

**Undo.** Before step 5, the mark is undone with its receipt (step 1). After step 5, none: the purge deletes for good, and the export is the only copy.

**What can go wrong.** It refuses unless the record says ended, the waiting period has passed, the export is complete and checked, and the database still holds exactly what the export holds.
