# The district steps after the first two: DRAFT runbooks

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-11
**Status:** DRAFT, from the two-district rehearsal (`docs/plans/2026-12-11-two-district-rehearsal.md`). Not approved by anyone. The owner-approved runbooks are `2026-12-10-district-go-ahead-runbooks.md`, and only the lead changes them.
**For:** the lead, to read and correct before any of these is put to the owner.

**How these were made.** Every command below was run in the rehearsal, against the practice database and sign-in service (the emulators), with a made-up project id. On the day, the project is the live project's id, typed out. Where a step has no tool yet, the runbook says **NO TOOL YET** and names the gap from the rehearsal plan. It does not invent a command. In the rehearsal the switches were turned on through test settings that work only on the practice copy. On the day, a switch is a code change released in the usual way, as the stamping runbook (step 11) describes.

## The order, and why

These constraints were found by running the steps. Each is a hard order, not a preference.

1. **The current district's record before anything that writes.** The backfill, the pass over accounts and the purge all refuse without it.
2. **Stamping on before the backfill.** The backfill refuses while stamping is off, and a backfill run before it would never finish.
3. **The current district finished completely before a second district's record is written.** Finished means every collection backfilled (including the nine the browser rewrites whole, which wait for the browser to carry its district), and the pass over accounts done. This is now enforced: the completeness count (`backfill-district.mjs --count-all`) must say COMPLETE, and runbook G's record step refuses without it (gap 8, the connectors lane). Once a second district has a record, the typed `--district` backfill refuses again (the lead's decision of 2026-12-13, replacing gap 16's "counted and left"): with two districts, records are stamped each from its own anchors with `--district-from-anchors` (`docs/plans/2026-12-13-backfill-district-from-anchors-design.md`), run only by the owner. The pass over accounts still refuses (rehearsal step 3b).
4. **The same for ending a district.** A district's export, and so its purge, is incomplete while any record in the database has no district (rehearsal step 5a3).
5. **Gap 7 is closed** (piece 4 of the callers' district design): the stamp refuses a stored record of another district, handed in by every merge writer that holds it. The 30 merge writers that hold none are the lead's to decide before a second district.
6. **The label switch before the pass over accounts.** The pass refuses while the switch is off.
7. **A district's people deleted before its record.** Deleting the record alone leaves its people and classes, and the current district's backfill then stops at them (rehearsal step 5a).

**Every `--out`, in every runbook below,** is a new directory **outside the repository**: the tools refuse one inside it, because what they write names students and staff. They keep what they write private to you (directories 0700, files 0600). Use a new directory each time, not an existing shared one.

**Every tool says which backend it opened**, on its error stream, before it reads or writes: `Backend: the LIVE project <id> (Firestore), with your own Google credentials.` (the services named differ by tool). If it says `Backend: the EMULATORS`, stop.

---

## Runbook A: the backfill, one collection at a time, its completeness count, and its undo

**What it is.** Adds `district: "tx-desoto"` to records that already exist and have none, one collection per run. Nothing else on a record changes. Each run leaves a list of exactly what it stamped, so that it can be undone.

**What the owner is approving.** That the existing records of one named collection get one extra field saying which district they belong to. Undoing a run is a go-ahead of its own.

**Before you start.**
1. Runbook steps 12 and 11 are done: the district's record is written, and stamping is on in the released build.
2. A clean checkout of the main branch that was released.
3. A place to keep each run's directory, **outside the repository** (the tools refuse an `--out` inside it), kept and destroyed the way an export is: it holds document ids (for `grades`, student numbers). The tools make what they write private to you (directories 0700, files 0600). Do not mail it or attach it to a ticket.
4. **No second district's record exists.** List `districts` in the console: only `tx-desoto`. The typed backfill refuses, and names `--district-from-anchors`, once another district has a record; with two districts this runbook is not the one to follow.
5. **A record that carries `district: null` is never stamped**, by either mode. The typed run stops at it (as at a record naming a district with no record); the run from anchors lists it as `recordDisagrees` (carries null) when its anchors give a district, and otherwise counts it `alreadyStamped` under "null". Such a record is put right by hand, never by the backfill.
6. **With `--district-from-anchors`, read the `assignments` dry run first** (the lead's decision of 2026-12-14 on the cascade: accepted, no code change). An assignment the dry run lists (anchors that disagree, or one missing) also lists every record that takes its district from that assignment: its students' checkpoints (`studentResponseCheckpoints`) and drafts (`studentWorkspaceDrafts`), and its `liveSpotlightFrames`, `modelingLabDefinitions`, `assignmentQuestionReviews` and `assignmentReviewScreenshots`. Put the assignment right first and the others follow at their own runs. Two cases are listed and left for a person, by design: an assignment whose history names, by uid, a teacher whose account was since removed (`missingAnchor`), and one that the root administrator archived or unpublished while it belongs to another district (the administrator's district is the current one, so its anchors disagree).
7. **A stamp whose answer was lost is still recorded.** When a write fails with an error other than "changed since read" or "gone" (a timeout, the service unavailable), the record is read again: if it now carries the district and was saved after it was read, the write committed. It is counted `stamped`, and its line goes in the list with that save time, so the undo can remove it. Otherwise it is counted `couldNotBeStamped`, as before. A run killed inside a batch and continued with `--resume` counts what it stamped before the kill as `stamped` (from the list), in both modes, so the report equals the dry run.

**Steps.**
1. **The plan** (reads nothing, writes nothing):
   ```
   node scripts/backfill-district.mjs
   ```
   Right when it prints `THE BACKFILL PLAN. One collection per run, in this order. No database was opened.`, lists every collection (the small ones, then `assignments` and `grades`, then the nine the browser rewrites whole), and ends `Stamping of new records is ON.` If it says OFF, stop.
2. **Count one collection** (reads only):
   ```
   node scripts/backfill-district.mjs --count --project <the live project id> --collection <name> --district tx-desoto
   ```
   Right when it prints `READ ONLY. <name>: N records; X already carry the district, Y carry none, 0 carry another district.` A non-zero "another district" is a second district's records: see "What can go wrong".
3. **Run it:**
   ```
   node scripts/backfill-district.mjs --execute --project <the live project id> --confirm-project <the same id> \
     --district tx-desoto --collection <name> --operator "<your full name>" --out <a new directory> --i-understand-this-writes
   ```
   For the nine the browser rewrites whole, add `--browser-carries-district`, and only once the browser carries its district **and** every open session's token carries the label: [the January switch order](2026-12-14-january-switch-order.md), step 4, one hour after the claims tool (KG22). In the break plan they are left out of step 23. Right when it first prints, on its error stream, `Backend: the LIVE project <id> (Firestore), with your own Google credentials.` (if it says EMULATORS, stop), then `COMPLETE: <name>. seen N, stamped S, alreadyStamped A, changedAndReread 0, gone 0, couldNotBeStamped 0.` and `Report: <directory>/backfill-report.md (and .json)`. The report says, among other things, `What was stamped: backfill-stamped.jsonl, L lines, SHA-256 …`. L is two lines per stamped record: one before its batch, one after its write.
4. Run `assignments` and `grades` last, outside class hours.
5. **When every collection is done, the completeness count** (reads only):
   ```
   node scripts/backfill-district.mjs --count-all --project <the live project id> --district tx-desoto --out <a new file>.json
   ```
   Right when it lists every collection with `0 without a district`, and ends `COMPLETE: no record without a district in any collection.` and `Report: <file> (fingerprint …)`. It then exits with 0. Otherwise it ends `NOT COMPLETE: N records without a district.`, and the lines above say where. Runbook G asks for this file, under 30 minutes old.

**Check it worked.** Step 2 again says `0 carry none`. The report says COMPLETE. A teacher's class list is unchanged.

**Undo a run** (its own go-ahead). Only with stamping **off** (the previous build released): with it on, the tool refuses, because the field would come straight back at each record's next save.
1. **The dry run** (reads only), read by a second person:
   ```
   node scripts/undo-district-backfill.mjs --from <the run's directory> --project <the live project id> --district tx-desoto --collection <name>
   ```
   Right when it prints `DRY RUN. READ ONLY: <name>. listed N, removed 0, wouldRemove W, gone 0, notThisDistrict 0, changedSince C, intentOnly 0, couldNotBeRemoved 0.` and, for each reason a record would be left, `left: <count> record(s): <why>`. Which records, only in the report (a 0600 file in the run's directory), never on the screen. A record saved since the backfill (`changedSince`) keeps the field: a save with stamping on may have stamped it on purpose.
2. **The undo:**
   ```
   node scripts/undo-district-backfill.mjs --execute --from <the run's directory> --project <the live project id> \
     --confirm-project <the same id> --district tx-desoto --collection <name> --operator "<your full name>" \
     --out <a new directory> --i-understand-this-writes
   ```
   Right when it prints `UNDONE: <name>. listed N, removed W, …` with the same numbers as the dry run, and `Report: <directory>/backfill-undo-report.md (and .json)`. It takes `district` off a record only where the record still names this district and has not been saved since the backfill's own write, one conditional write per record. Run again, it removes nothing.
3. It refuses, and writes nothing, for a list that is not the one the run's report describes (its line count or SHA-256), and for another project, district or collection. A run from before the list was kept cannot be undone this way. A run cut off mid-batch leaves records whose stamp cannot be proven to be the backfill's: they are listed (`intentOnly`), never touched.

**What can go wrong.**
- It refuses, and writes nothing, when: stamping is off; there is no district record, or it is not "active"; another district's record is not sound; the collection is not one the server stamps; or the collection is one the browser rewrites whole, without `--browser-carries-district`.
- A second district with a sound record **refuses the typed run before it reads or writes anything**, and names `--district-from-anchors` (the lead's decision of 2026-12-13; `tests/platform/districtBackfill.test.mjs`, "a second district with a sound record: the typed run refuses"). This line said "counted and left" until 2026-12-14; that was gap 16's rule, since replaced. A record naming a district that has **no** record, or `district: null`, stops the run, with its path: that record is broken, and a person looks at it.
- A run cut off is continued with `--resume` and the same `--out`: it carries on from the journal and appends to the same list, and the records it stamped before the cut are counted `stamped` (unit-tested on a stand-in database; **not rehearsed**).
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

**Before you start.** Runbook B released. The district's record exists and is the only one. In January this is [the switch order](2026-12-14-january-switch-order.md), step 3, the same day as the browser carrying its district (step 2).

**Steps.**
1. Dry run. It reads the account list and each account's record, and writes nothing:
   ```
   node scripts/backfill-district-claims.mjs --project <the live project id> --district tx-desoto
   ```
   Read the counts. If "anotherDistrict" is not 0, stop.
2. Run it:
   ```
   node scripts/backfill-district-claims.mjs --execute --project <the live project id> --confirm-project <the same id> \
     --district tx-desoto --operator "<your full name>" --out <a new directory> --i-understand-this-writes
   ```
   The rehearsal also passed `--pause-ms 0`. On the day, leave it out.

**Check it worked.** The report says COMPLETE. In the rehearsal, the student and the open PIN session that never signed in again carried the label at their next refresh, which happens by itself within an hour.

**Undo.** **NO TOOL YET (gap 11).** Nothing removes a label. Turning Runbook B off does not remove the labels this pass gave.

**What can go wrong.** It refuses while the label switch is off, without the district's record, or when a second district's record exists (step 3b). It leaves an account whose own record cannot be found, and lists it by uid.

---

## Runbook D: wire the district's record into sign-in

**What it is.** Sign-in asks the district's record whether the district may sign in (active, not suspended or ended).

**What the owner is approving.** That a district marked suspended or ended can no longer sign in.

**Steps.** Built behind the switch `refuseInactiveDistrict` in `functions/shared/districtTenancy.mjs`, off (gap 12). Turning it on is a reviewed release that changes that one line to `true`. In the same release, before it is deployed, the readiness report's record line must read READY for the current district. In the rehearsal, with it on, a district marked suspended was refused at sign-in and at every call, and the current district was served (step 4c).

**Undo.** Release the previous build, with the switch off. Deleting a district's two records (the undo of runbook step 12) does not refuse that district: this switch refuses only a district whose record says it is being set up, suspended or ended.

---

## Runbook E: install the server guard in report-only mode, and read the count of sign-ins without a label

**NOT PLACED IN ANY PLAN. DO NOT RUN.** (2026-12-14.) Neither the break plan nor the January switch order places it, and nothing in the code installs it. The guard (`functions/lib/districtGuard.js`) is built and tested, counting only, but no function attaches it (`installDistrictGuard` is called nowhere under `functions/`; `tests/platform/districtGuard.test.mjs` holds that), and nothing writes the count this runbook was to read. The request wrapper uses the guard's request helpers (`runWithDistrictRequest`, `settleRequestDistrict`), not the counting. The rules' flag (Runbook F) does not wait for it: its checks are the readiness report's lines. Not rehearsed.

---

## Runbook F: the rules switch

**Rewritten 2026-12-14** to match `scripts/set-district-rules-flag.mjs` as built. This is [the January switch order](2026-12-14-january-switch-order.md), step 6; where they differ, the switch order is right. Server enforcement (the server refusing another district's records) is a separate piece, designed and not built, and not in any plan.

**What it is.** The two-district database rules (`firestore.rules`, since the rules promotion) refuse a person any record of another district, but only while the document `platformFlags/districtTenancy` says `enforced: true`. The tool writes that one document, with the district the shared settings documents belong to, and nothing else.

**What the owner is approving.** That from this moment the database itself keeps each district's people to their own district's records.

**Before you start** (the switch order, steps 2 to 5, done and checked):
- the browser carries its district (step 2);
- every existing account has its label, from the claims tool (step 3, Runbook C);
- the nine collections the browser rewrites whole are backfilled (step 4);
- the role-wide lists ask by district (step 5). Without it, under these rules, teachers' lists show nothing (the break rehearsal's RL4).

Any spell with the switches off since then leaves records without a district: backfill those collections again first, or the tool refuses on line 3.

**Steps.**
1. **The draft rules, released first, and confirmed to be the rules deployed.** The tool cannot see which rules are deployed: the flag keeps districts apart only under rules that read it. **Warning:** if the flag is already true when the draft rules are released, enforcement starts at that release. Read the flag first: readiness line 7, or the tool's dry run.
2. **A readiness report for each district with a record**, under 30 minutes old, from a clean checkout of the released commit:
   ```
   node scripts/district-readiness.mjs --district <id> --project <the live project id> --expect issueDistrictClaim=true --json > <report.json>
   ```
   Before the run, read line 6's counts for staff and students: the accounts that carry another district's label. Line 6 can be READY with that above zero, and with one district enforcement refuses those accounts. An account with neither the label nor a record to read makes line 6 NOT READY: put its record back, or disable or delete the account. A disabled one is counted and not judged.
3. **The dry run** (reads, writes nothing):
   ```
   node scripts/set-district-rules-flag.mjs --project <the live project id> --district <id> --readiness <report.json>
   ```
   Give `--readiness` once for each district with a record, or it refuses. With more than one, give `--shared-settings-district <id>` too: the district the shared settings documents belong to (the rules refuse them to every other: [the page](2026-12-26-shared-settings-by-district.md)). It prints `DRY RUN. Nothing was written.`, the document now and after, a line for each district's report, `No other document changes.` and `PLAN FINGERPRINT: <fingerprint>`.
4. **The write:**
   ```
   node scripts/set-district-rules-flag.mjs --project <the live project id> --district <id> --readiness <report.json> \
     --execute --confirm-project <the same id> --plan <the fingerprint> --operator "<your full name>" --out <a new directory> --i-understand-this-writes
   ```
   Right when it prints `TURNED ON: platformFlags/districtTenancy … -> …` and `Receipt: <directory>`. Keep the receipt: it is the way back.
5. **One tool at a time.** A district record written between the tool's read of the list and its write is not seen, so nothing else that writes district records runs while it does.

**It refuses, and writes nothing,** unless:
- readiness lines 1, 3 and 6 are READY for the district named;
- each other district with a record has its record valid (whatever its status: shown in the dry run and the receipt, not refused), line 3 READY, and, while its record is active, line 6 READY, or NOTED only because it has no accounts;
- a report's facts agree with its own lines.

It also refuses documents under `districts/<id>` with no record document, until they are removed or the record is written.

**Check it worked.** Readiness with `--expect enforced=true`: line 7 READY (**not rehearsed**). A teacher creates an assignment, saves a preference and sees their lists. A student saves a draft.

**Way back.** The same tool with `--turn-back --receipt <the run's receipt> --project <the live project id>`: dry run, then `--execute --confirm-project … --plan … --operator … --out … --i-understand-this-writes`. The document goes back to what the receipt says it was (deleted, if it did not exist), at once. Then, if needed, release the previous rules.

**What was rehearsed** (the break rehearsal, `tests/integration/breakRehearsal/`, KG12 (1); in the emulators, with the draft rules loaded there before the tool):
- on the 12th, the tool refused: on line 6 (accounts without the label) and on line 3 (records that G 30's way back left without a district);
- late in January, after the claims tool and a backfill again, given a READY report for each of two districts, it planned and turned the flag on;
- its receipt turned it back, and the document was absent again.

**Tested, not rehearsed** (`tests/platform/districtRulesFlag.test.mjs`, `tests/rules/districtRulesFlagTool.test.mjs`): the report's age, project and district; another district's status shown, not refused; the records read again at the write; a write that answers an error settled by reading again; every confirmation required; under the draft rules, every cell enforced with the flag on and as today with it off or turned back.

**Not rehearsed:** releasing the draft rules to the live project and confirming they are the rules deployed; line 7 READY after the write; the checks of the teacher and the student on the live project.

---

## Runbook G: add a district

**What it is.** A second district: its record, its teachers, classes and students.

**What the owner is approving.** That a new district is set up on the platform, apart from the current one.

**Before you start.** Order constraint 3: the current district is complete (runbook A, step 5, says COMPLETE). Constraint 5: gap 7 closed.

**Steps.**
1. **The current district's completeness count, fresh** (reads only; runbook A, step 5):
   ```
   node scripts/backfill-district.mjs --count-all --project <the live project id> --district tx-desoto --out <a new file>.json
   ```
   It must end `COMPLETE`. The next step accepts the file for 30 minutes only, from this project only, and refuses it edited.
2. **Its record, from a profile file** (gap 4, closed). Write the new district's profile as a file: one JSON object with `id`, `name`, `shortName` and `state`, and only what the district changes from the platform defaults in `identity`, `rostering`, `gradebook`, `settings` and `features` (the shape is at the top of `scripts/lib/districtProfileFile.mjs`). Nothing else may be in it: an unknown field is refused, never ignored. No secrets in it, ever: a secret is named by its Secret Manager name. Then the dry run, which reads and writes nothing:
   ```
   node scripts/write-district-record.mjs --profile <the profile file> --project <the live project id>
   ```
   It lists EVERY problem with the file at once and stops (`REFUSED. The profile file ... has N problem(s)`), or prints the two documents and `PLAN FINGERPRINT for project <id>: …` (the project is part of it: a fingerprint for another project is refused). Read the two documents before going on. Then, within 30 minutes of step 1:
   ```
   node scripts/write-district-record.mjs --profile <the profile file> --execute --project <the live project id> --confirm-project <the same id> \
     --plan <the fingerprint> --completeness <the file from step 1> --operator "<your full name>" --out <a new directory>
   ```
   Right when it prints `"outcome": "written"` and `Receipt: <directory>/district-record-receipt.json` (status `written`; it was written as `pending` before the write). A file changed since its dry run (or another alias) is refused: run the dry run again. Without the completeness file, or with one that is stale, another project's, edited, or not COMPLETE, it prints `REFUSED. Another district already has a record (tx-desoto). The record of "<new id>" is written only once the current district "tx-desoto" is complete in every collection:` and why, and it writes nothing (rehearsal step 3a). A district the program's own list already has (the current one) is refused from a file: its record comes from `--district <id>`, as before.

   **WHAT THIS DOES NOT DO.** The record is INERT. The server knows a district only from the program's own list until `DISTRICT_TENANCY.knownDistrictsFromRecords` is on (the rehearsal lane's piece 5): until then nothing serves the new district, signs its people in or stamps its records, and the tool says so every time it runs with a file. The record is the district's record and nothing more.
3. **Make the server know the district.** Built behind `DISTRICT_TENANCY.knownDistrictsFromRecords` (the rehearsal lane's piece 5), off: with it on, a district whose record is active and valid is known, with its profile built from its record (rehearsal steps 3b2 and 4d). Turning it on is a reviewed release.
4. **Its people and classes.** **NO TOOL YET (gap 6).** The administrator's tools put every record in the administrator's own district (rehearsal step 3c).

**Check it worked, when built.** The district's teacher and student sign in, and their labels say the new district (rehearsal step 3d, turned round).

**Undo.** Runbook H. Deleting the record alone is not an undo (constraint 7).

---

## Runbook H: end a district

**What it is.** A district whose contract has ended: its data exported, handed over, then deleted; then its record.

**What the owner is approving.** That one named district's data is deleted for good, after its export, once its waiting period is over.

**Before you start.** Constraint 4 above: every record in the database carries a district. The district's contract has ended, and step 1 is typed with **today's date in UTC**: it refuses a later day, and an earlier one for every real district (Q138, 2026-12-22). The retention period is counted from the day step 1 is run, so run it as soon as the contract ends. Its record does **not** say "ended" yet: step 1 marks it, and refuses a record already marked ended.

**Steps.** In this order, each with its dry run read by a second person (the connectors lane's order for gap 9; every command below was run in the rehearsal, steps 5a2 to 5a4):
1. **Mark the district ended.** Dry run first (reads the record, writes nothing, prints the change and a plan fingerprint):
   ```
   node scripts/mark-district-ended.mjs --project <the live project id> --district <id> --ended-at <YYYY-MM-DD>
   ```
   Read it with a second person: only `status` and `endedAt` change. Then:
   ```
   node scripts/mark-district-ended.mjs --project <the live project id> --confirm-project <the same id> --district <id> \
     --ended-at <YYYY-MM-DD> --execute --plan <the fingerprint> --operator "<your full name>" --out <a new directory> --i-understand-this-writes
   ```
   Undo, for a mistaken mark and only before step 4: the same tool with `--undo --receipt <the receipt the mark wrote>`, dry run first, then `--execute --confirm-project <the same id> --plan ...` (rehearsed in `tests/integration/districtEndMark/`).
2. **Wait out the retention period**: the record's `purgeAfterEndDays` (30), counted from `--ended-at`, the day step 1 was run.
3. **Export it, and check the export.** The export is the only copy:
   ```
   node scripts/export-district-data.mjs --district <id> --execute --project <the live project id> --out <a new directory> --operator "<your full name>"
   node scripts/verify-district-export.mjs <the export directory>
   ```
   Its `--out` must be outside the repository (it refuses one inside). It must not say "THIS EXPORT IS NOT COMPLETE". It does while any record in the database has no district (rehearsal step 5a3).
4. **Purge its records.** Dry run, with `--project` (it reads the export's files and the district's record, one document, and writes nothing; it says `AS THINGS STAND IT WOULD REFUSE` where the real run would, retention included; without `--project` it does not read the record and says `THE DISTRICT'S RECORD WAS NOT READ`). The dry run reads the record, not the district's data: a database changed since the export is caught only by `--execute`, which refuses it. Then:
   ```
   node scripts/purge-district-data.mjs --district <id> --export <the export directory> --project <the live project id>
   node scripts/purge-district-data.mjs --district <id> --export <the export directory> --execute --project <the live project id> \
     --i-understand-this-deletes --operator "<your full name>" --out <a new directory for the certificate>
   ```
   Keep the certificate. It refuses, and deletes nothing, for: an export from the other backend (emulators or live); another district's export, or another project's; an export that is not complete; a record that does not say ended, or a retention period not yet passed; under `--assume-single-district`, any other district's record; and a database that is not what was exported (a record added, gone or changed before its check). A record that changes after that check, before its own delete, is left, counted and named in the purge's own files (never on the screen), and the certificate says the purge is not complete: export the district again.
5. **Purge its sign-in accounts and stored files.** Whether this is ever run is the owner's decision (decision 4 in `docs/commercial/data-export-and-deletion.md`). Dry run, with `--project` (it reads the export's files and the district's record, one document, and no sign-in account or file; it writes nothing, and refuses where the real run would on the record):
   ```
   node scripts/purge-district-accounts.mjs --district <id> --export <the export directory> --project <the live project id>
   ```
   Then **two runs.** The first writes the list and deletes nothing:
   ```
   node scripts/purge-district-accounts.mjs --district <id> --export <the export directory> --execute --project <the live project id> \
     --bucket <the live project id>.appspot.com --i-understand-this-deletes --delete-sign-in-accounts-and-files \
     --operator "<your full name>" --out <a new directory>
   ```
   It writes `account-purge-plan.json` in `--out` (private: it names each account and file) and prints its sha256. Read the list with a second person. The second run is the same command with `--plan <that sha256>`, and deletes exactly that list, only if what would be deleted now is that list unchanged. Keep the certificate. **Waits on connectors' fix:** the second run does not yet read back the list you reviewed (the operator tools audit, R6): an account taken out of the file by hand would still be deleted. Until that is fixed, do not edit the file; if the list is wrong, stop.
   Rehearsed (step 5a4): both runs, in the emulators. There the list was empty: the export proved none of B's 5 accounts B's (its people were written by hand, gap 6), so all 5 stay. On the day, a list that leaves out accounts you know are the district's is a reason to stop and ask, not to edit the list.
6. **Only then delete its two records by hand:** `districts/<id>/settings/policy`, then `districts/<id>`. They are kept until then, so that no other district can be given this id.

**Deleting the record is never the undo for adding a district** while the district has other records: its people and classes stay. The undo of a new district is this runbook.

**Check it worked.** In the rehearsal:
- No record saying the district was left.
- The current district's backfill then ran to the end.
- One record of the ended district stayed behind: the alias its student's refused sign-in had written, stamped as the current district's (gap 15). The purge cannot find what does not say the district.

**Undo.** Before step 4, the mark is undone with its receipt (step 1). After step 4, none: the purge deletes for good, and the export is the only copy.

**What can go wrong.** It refuses unless the record says ended, the waiting period has passed, the export is complete and checked, and the database still holds exactly what the export holds.
