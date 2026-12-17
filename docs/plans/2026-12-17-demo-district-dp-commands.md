# The demo district's people: the exact commands, for the owner's steps page

**Date:** 2026-12-17. **By:** the demo-district lane. **Status:** command lines only. **Revised** after the third audit's read (row `6498955b` on `claude/lane-audit-three`): four changes, marked (1) to (4). The example profile file and input file were checked against the tools' own readers (no problems; the input plans 2 teachers, 2 classes and 40 students). **Nothing here has been run**, and none of it may be run against the live project before its own yes. Every form below is copied from the tool's own header or from its test, at the spine with DP (`0c256628e`).

**When this applies:** Path 3's second step, about 25 January, the page's steps 18 and 19 ([the demo district before January](2026-12-17-demo-district-before-january.md)). Before it:
- the two-district rules are deployed and the flag reads enforced (January step 6);
- `claimRequired`, `scopeJobWalks` and `knownDistrictsFromRecords` are released (steps 16, 16a and 17);
- **you run from a clean checkout of exactly the commit the deployed functions run** (`node scripts/release-firebase.mjs --whats-live` names it). The writer refuses `--execute` otherwise (its guard 16).

**Placeholders:**
- `<project>`: the live project, typed out;
- `<first>`: the first district's id (the program's own list);
- `<you>`: your full name; `<your email>`: yours;
- `<private>`: a folder of yours outside the repository, not readable by others. Every `--out` is a NEW folder inside it.

## 1. The count, then the demo district's record (step 18)

1. **The completeness count** (it must say nothing is left without a district; the record writer refuses a report over 30 minutes old):

   ```
   node scripts/backfill-district.mjs --count-all --project <project> --district <first> --out <private>/count-1.json
   ```

2. **The demo district's profile file**, `<private>/demo-district.json`, mode 0600. One JSON object, the fields `scripts/lib/districtProfileFile.mjs` allows:

   ```
   { "id": "mathmaster-demo", "name": "MathMaster Demo District", "shortName": "Demo District", "state": "Texas",
     "identity": { "allowedEmailDomains": ["<the demo domain>"] },
     "features": { "gradebookSync": false, "studentGradebookView": false, "attendanceMirror": false, "failureNotices": false,
                   "familyMessaging": false, "disciplineTracker": false, "lmsSync": false, "aiAssist": false },
     "demo": true }
   ```

   The id, names and domain are your decisions (the page, section 5). `demo: true` is what the writer requires (W1). `allowedEmailDomains` holds exactly one domain (its guard 10).

3. **Enforcement, checked before the record (1).** A readiness report of the first district with the flag expected enforced. Line 7 must read READY. This is step 18's order on the demo page (the F1 order): the record writer does not read the flag, so this is the check.

   ```
   node scripts/district-readiness.mjs --district <first> --project <project> --expect enforced=true
   ```

   **The record's dry run** (reads and writes nothing; prints the two documents and a fingerprint):

   ```
   node scripts/write-district-record.mjs --profile <private>/demo-district.json --project <project>
   ```

4. **The record, written** (with the fingerprint the dry run printed, and the count of 1.):

   ```
   node scripts/write-district-record.mjs --profile <private>/demo-district.json --execute --project <project> --confirm-project <project> \
     --plan <fingerprint> --completeness <private>/count-1.json --operator "<you>" --out <private>/record-run
   ```

   **This order is yours to keep:** the record writer does not read the rules' flag, so it would also write the record before enforcement. That is why 3. checks line 7 first.

## 2. The people (step 19)

5. **A fresh readiness report of the first district**, the flag expected enforced, as JSON (the writer refuses one over 30 minutes old):

   ```
   node scripts/district-readiness.mjs --district <first> --project <project> --expect enforced=true --json > <private>/readiness.json
   ```

6. **The input file**, `<private>/demo-people.json`, mode 0600 (`chmod 600`; the writer refuses one others can read). Its shape is `readInput` in `scripts/lib/demoPeopleWriter.mjs`. Student ids and names are made by the tool, never typed:

   ```
   { "kind": "mathmaster-demo-people-input", "district": "mathmaster-demo",
     "teachers": ["train-a@<the demo domain>", "train-b@<the demo domain>"],
     "classes": [
       { "name": "Demo Algebra I", "course": "algebra1", "courseLevel": "standard", "period": "1", "teacher": "train-a@<the demo domain>", "students": 20 },
       { "name": "Demo Algebra II", "course": "algebra2", "courseLevel": "standard", "period": "2", "teacher": "train-b@<the demo domain>", "students": 20 } ] }
   ```

   **Condition:** the nine-digit id block (900000000 to 900009999) has been agreed with whoever issues the first district's student ids (W7).

7. **The dry run** (reads the project, writes nothing to it; prints the counts, every refusal at once, and a fingerprint; writes the plan, which names the made-up people, to `--out`):

   ```
   node scripts/write-demo-people.mjs --input <private>/demo-people.json --project <project> --confirm-project <project> \
     --operator-email <your email> --readiness <private>/readiness.json --out <private>/people-plan
   ```

8. **The run** (the same, with the fingerprint, your name, the typed confirmation the dry run states, and a NEW `--out`). For the input above, the confirmation reads `WRITE 42 DEMO PEOPLE TO mathmaster-demo`: 2 teachers and 40 students.

   ```
   node scripts/write-demo-people.mjs --input <private>/demo-people.json --project <project> --confirm-project <project> \
     --operator-email <your email> --readiness <private>/readiness.json --out <private>/people-run \
     --execute --plan <fingerprint> --operator "<you>" --confirm "WRITE 42 DEMO PEOPLE TO mathmaster-demo"
   ```

9. **If the run stops part-way:** the same command as 8., with the same `--out`, and `--resume`. A class already written is never sent again.

**Check:** each training teacher signs in with Google and sees only their demo class. They issue a class code, and a trainee signs in as a spare student with the id and the code, choosing a PIN. The receipt in `<private>/people-run` holds counts only.

## 3. The way back

The writer has no undo of its own (the design, section 3). The existing tools:

10. **The students** (made-up, and everything trainees did as them). The plan first, then the run, then the check:

    ```
    node scripts/purge-students.mjs --project <project> --confirm-project <project> --district mathmaster-demo --delete-kept-records --out <private>/purge-plan
    ```

    Then the same command with `--execute --plan <sha256> --i-understand-this-deletes --operator "<you>" --operator-email <your email> --managed-export "<the export's name>" --kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"`. Then **the plan's command without `--delete-kept-records`** (the tool refuses that flag with `--verify`, `scripts/purge-students.mjs:83`: the plan already records it), with `--verify --plan <sha256>`: every line PASS (2). Like every purge it needs a managed export ("1. The managed export" in `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md`). It also refuses unless your checkout is exactly the deployed commit.

11. **The classes, staff records and audit entries** (the whole demo district's data). First the end mark. Then, **after the retention wait and immediately before the purge (3)**, the export, its check, and the purge: the purge refuses unless the database still holds exactly what the export holds, so nothing may change between them. The demo record carries `retention.purgeAfterEndDays`; with the default of 30 days, the purge waits 30 days after the end date (the demo design, section 2, proposes 0 for the demo):

    ```
    node scripts/mark-district-ended.mjs --project <project> --district mathmaster-demo --ended-at <YYYY-MM-DD>
    node scripts/mark-district-ended.mjs --project <project> --confirm-project <project> --district mathmaster-demo --ended-at <YYYY-MM-DD> \
      --execute --plan <fingerprint> --operator "<you>" --out <private>/ended --i-understand-this-writes
    # ... the retention period passes; then, one straight after the other:
    node scripts/export-district-data.mjs --district mathmaster-demo --execute --project <project> --out <private>/demo-export --operator "<you>"
    node scripts/verify-district-export.mjs <private>/demo-export
    node scripts/purge-district-data.mjs --district mathmaster-demo --export <private>/demo-export
    node scripts/purge-district-data.mjs --district mathmaster-demo --export <private>/demo-export \
      --execute --project <project> --i-understand-this-deletes --operator "<you>" --out <private>/demo-purge
    ```

    Not `--assume-single-district`: two districts have records, and the demo's records carry its district. **Never rehearsed as a sequence** for the demo district (the design, section 2). Ending the record does not stop sign-ins unless `refuseInactiveDistrict` is on (the page's R7, D3).

12. **To use the demo district again after 11. (4):** the end mark's undo, back to active. **It only re-opens an empty district.** `scripts/lib/districtEndMark.mjs` says the undo is for a mark made by mistake, before any purge, and brings nothing back. It works here only because the purge keeps the record (`districts/{id}`). So after 11. the district is active again with no people, classes or settings, and 5. to 9. fill it afresh:

    ```
    node scripts/mark-district-ended.mjs --undo --receipt <private>/ended/<its receipt>.json --project <project> --district mathmaster-demo
    ```

    and the same with `--confirm-project <project> --execute --plan <fingerprint> --operator "<you>" --out <private>/unended --i-understand-this-writes`. Then from step 5.

**What is left on purpose:** the training teachers' sign-in accounts (the demo design, section 2). Stopping one training teacher is done in the demo domain's own console (the design, W5).
