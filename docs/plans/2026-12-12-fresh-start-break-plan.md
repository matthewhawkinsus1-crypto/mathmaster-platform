# The fresh-start break plan (19 December to 4 January)

Written 2026-12-12 by the district platform lead. A plan, not a go-ahead: every step that touches production is the owner's, on his explicit yes at the time. Nothing here has been run against a real project.

**Corrections folded in (2026-12-14).** This text includes the corrections the break rehearsal measured. They were first proposed as a diff in [the corrections](2026-12-13-break-plan-corrections.md), which is kept as the record of why each was made. Each one comes from [the rehearsal's findings](2026-12-13-break-rehearsal-findings.md) (the KG numbers), measured by `tests/integration/breakRehearsal/breakRehearsal.test.mjs`. Where a step was not measured by the rehearsal, it says **not rehearsed**. Step numbers are kept; the one new step is 22a.

**The pages that go with it:**
- the purge, step by step: [the fresh-start runbook DRAFT](2026-12-12-fresh-start-runbook-DRAFT.md); where things stand with deletion and the purge: [deletion and purge state](2026-12-13-deletion-and-purge-state.md);
- the backfill (step 23), for the owner: [labelling the old records](2026-12-14-labelling-old-records-owner-page.md), from Runbook A of [the DRAFT runbooks](2026-12-11-district-go-ahead-runbooks-DRAFT.md);
- January, step by step: [the January switch order](2026-12-14-january-switch-order.md).

## What this achieves

By the time students return on 5 January: no student records from the fall; the platform at `app.mathmasterlearning.org`; every new record stamped with its district from its first day; and the first district switches on and exercised with a made-up class. A second district can sign in in late January, after one to two weeks of real use.

## What must be true before it starts (by about 20 December)

**State on 14 December**, from [deletion and purge state](2026-12-13-deletion-and-purge-state.md) and the spine's code at `2474b5de0`. "The spine" is the working branch `claude/district-platform-phase2`; "main" is what is released. Nothing in the P2, P3 and P5 rows is on main yet.

| # | What | Who | State on 14 December |
|---|---|---|---|
| P1 | The operator tools pass the audit with nothing serious open | connectors + audit lanes | Not yet. The purge's faults P1, P1b, P2, P3, P4, KG3/K1 and F1 are fixed. Open before a real purge: P1c in the tool (the plan passing each row's creation time) and `--verify`, both on the connectors lane, not on the spine; and the deletion learning the outside-ids lookup (`functions/lib/studentOwnWorkErasure.js` says it does not, by the lead's decision O8), before anything writes one. KG17 to KG20 are open until the connectors lane's fixes are on the spine. |
| P2 | Permanent deletion is safe to run again after a failure, has a dry run and a batch mode | audit lane | On the spine (`functions/lib/studentDeletionBatch.js`), not on main. Rehearsed in the emulators (break step D, the batch case). |
| P3 | The student purge tool exists, is audited and rehearsed on a test database | connectors lane | The tool is on the spine (`scripts/purge-students.mjs`), not on main. It was rehearsed in the emulators (break step D, through the tool), with KG17 to KG20 open. Not yet rehearsed on a real scratch copy (step C). |
| P4 | The address move is on main | rehearsal lane | Phase 1 built: the extensions accept the new address ([the address page](2026-12-12-platform-address.md)). Phase 2 is the owner's decision, later. Not checked here whether it is on main. |
| P5 | The four creation-stamp triggers are on main | export lane | Exported on the spine (`functions/platformFunctions.js`, `stampCreated*`), not on main. Approved by the owner. |
| P6 | The owner's console steps for the address are done and tested | owner | Not known to the lanes: the owner's to confirm. |
| P7 | The extensions 1.2.6 / 0.8.4 / 0.1.4 are republished and approved by the store | owner | Not known to the lanes: the owner's to confirm. |
| P8 | DeSoto has whitelisted `app.mathmasterlearning.org` | owner | Not known to the lanes: the owner's to confirm. |

**As written on 12 December (history, not kept up to date):**

| # | What | Who | State on 12 December |
|---|---|---|---|
| P1 | The operator tools pass the audit with nothing serious open | connectors + audit lanes | fourth pass made; its seven findings are being fixed; a fifth pass follows |
| P2 | Permanent deletion is safe to run again after a failure, has a dry run and a batch mode | audit lane | done, on the working branch (not yet on main) |
| P3 | The student purge tool exists, is audited and rehearsed on a test database | connectors lane | being built on the batch mode of P2 |
| P4 | The address move is on main | rehearsal lane | built; held off the working branch until the owner's console steps (P6) are done |
| P5 | The four creation-stamp triggers are on main | export lane | approved by the owner; built, in their checks; their own change |
| P6 | The owner's console steps for the address are done and tested | owner | checklist written, not started |
| P7 | The extensions 1.2.6 / 0.8.4 / 0.1.4 are republished and approved by the store | owner | can be done now |
| P8 | DeSoto has whitelisted `app.mathmasterlearning.org` | owner | owner is asking |

If P1 to P3 are not done, the purge waits. Everything after it can still happen, with a larger backfill. For P3, [deletion and purge state](2026-12-13-deletion-and-purge-state.md) lists what must still land before a real purge (see step 12).

## The steps, in order

Each step ends with a check and has a way back. "Release" means the owner's release from Cloud Shell.

### A. Save evidence, then back up (day 1). Not rehearsed (console steps).
1. Export the fall's usage numbers you want for marketing (counts only, no names).
2. A full managed export of the database to a storage bucket, and an export of sign-in accounts. Write down the export's name.
3. **Check:** the export finished without errors and the bucket holds it.
4. **Way back:** this step changes nothing.

### B. Prove the backup (day 1 to 2). Not rehearsed (console steps).
5. Create a scratch project and import the export into it.
6. **Check:** record counts in the scratch copy match production, collection by collection.
7. An export nobody has restored is not a backup. Do not go on until this passes.

### C. Rehearse on the scratch copy (day 2 to 3)
8. Run the purge tool's dry run against the scratch copy: it prints how many students, and what would be deleted, anonymised and kept.
9. Run the purge for real against the scratch copy.
10. **Check:** no student record is left; classes, answer keys, question banks and settings are unchanged. Assignments and discipline settings are unchanged except that each student's own entry is taken out; the dry run lists these rewrites (KG4). Every student the dry run counted is finished. The receipt's `asPlanned` equals the dry run's totals (KG5). After a failed student and a resume, the rule's own `totals` can fall short of the plan although nothing is left behind (KG21), so the check is `asPlanned` plus the search of this step, not `totals`.
11. Run the dry runs of the district record writer, the readiness report and the backfill against the scratch copy, so each tool has touched a real project once before production.

### D. The purge, on production (one day, on the owner's explicit yes)
12. Dry run on production. Read the counts. Compare with the scratch rehearsal. Before this step, read [deletion and purge state](2026-12-13-deletion-and-purge-state.md): on 13 December it listed three things that must land before a real purge (the tool passing each planned row's creation time, P1c; the read-only `--verify` check; the deletion learning the outside-ids lookup before anything writes one).
13. **The owner says yes, or stops here.**
14. Run the purge, with `--delete-kept-records` and the typed confirmation for the whole batch. If it stops part-way, run the same command again **with `--resume`**: it finishes the rest and repeats nobody (KG1).
15. **Check:** the completeness count (`node scripts/backfill-district.mjs --count-all --project <project> --district <id> --out <file>`, reading only) shows every student collection at 0. The readiness report has no line for student records (KG6). Teacher content is unchanged, as in step 10. The audit log holds one `student_permanently_deleted` entry per student. The journal is removed when the purge finishes, and the receipt holds counts only (KG2).
16. **Way back:** restore from the export of step 2. After this step that is the only way back, which is why B and C come first.

**While the break rehearsal still pins KG17 to KG20 as open** (it does at spine `05bd691ea`), steps 8, 12, 14, 15, 24 and 29 need these words too. Each was measured through the tool in the rehearsal.
- **Steps 8 and 12, KG17.** The plan of the whole district stops at the roster's connection probe (`grades/test_connection`), which the tool takes for a student and the rule refuses. Make one plan per class (`--class <id>`) instead. Each plan is its own `--out` directory and its own receipt. Do not plan by list (`--students-file`): such a plan cannot be run again once any of its students is finished (KG19).
- **Step 14, KG18.** If `--resume` answers "The roster is not the plan now (0 student(s) not in the plan, 1 planned student(s) no longer on it)", the run was cut off between a student's deletion and the journal's record of it. That student is finished: records, account and audit entry. Make a new plan of the class in a new `--out` directory, and run it. The first directory keeps its journal and a "pending" receipt; keep both with the run's records.
- **Steps 15, 24 and 29, KG20.** The connection probe is a roster row in no class. Before F, readiness line 3 reads "backfill grades: not ready" because of it. Line 12, "grades in no class", reads NOT READY for it from step 26 on. The completeness count shows `grades` at 1, which is the probe, not a student. Until the tools leave it out by its id, as the app does, these three readings are expected.

The vouch flag (`--checkout-vouched-by`) is **not rehearsed**: the tool refuses it against the emulators, so only step C, on the real scratch copy, exercises it.

### E. The address (same week). Not rehearsed (console steps and a release).
17. Console steps B1 to B6 from [the address page](2026-12-12-platform-address.md), each with its five-minute test.
18. Release: Hosting first, then functions.
19. **Check:** A1 to A6 from the address page: sign-in on the new address, an old Classroom link landing on the same assignment, the extensions finding the tab.
20. **Way back:** release the previous version; the console additions stay and harm nothing.

### F. Stamping (same week)
21. Write the district's record (dry run, then for real).
22. Release with stamping on (`stampNewWrites`), the four creation-stamp triggers, and the server writing both copies of the shared settings (`dualWriteDistrictSettings` on, KG16). The four triggers stamp nothing until one district per request is on (step 26). No student writes before then (KG7).
22a. Copy the shared settings to the district: `node scripts/copy-district-settings.mjs` (dry run), then `--execute` with its fingerprint (KG9). It must come after 21, because it refuses until the district's record is the only one and active. It must come after 22, because without the server writing both copies, the next change makes the copy stale.
23. Backfill teacher content, one collection at a time, from the tool's printed plan ([the owner's page](2026-12-14-labelling-old-records-owner-page.md)). Not the nine collections the browser rewrites whole, `teacherPreferences` among them: the tool refuses them without `--browser-carries-district`. They are backfilled in January, step 4 of the switch order, once the browser carries its district and every open session's token carries the label (KG8, KG22).
24. **Check:** the readiness report, run with `--expect dualWriteDistrictSettings=true` from the released checkout, shows every record carries the district and none is unknown, except line 3 for the nine of step 23. Line 4 (the settings copy) is READY. Without the `--expect`, line 4 reads NOTED, not READY (KG16).
25. **Way back:** the backfill has an undo; stamping off is a release.

### G. The first switches, exercised with a made-up class (last days of the break)
26. Release with the sign-in claim issued (`issueDistrictClaim`) and one district per request on (`requestDistrictFromAccount`).
27. As a teacher, with a made-up class of a few students: sign in by PIN and by Google, assign, answer, grade, push a grade to a test Classroom course, let the scheduled jobs run for a day.
28. Release with per-district jobs on (`scopeJobWalks`), once the standing readiness count (line 11) has been at zero for a day. Run the readiness report from the released checkout: it judges the switches of the code it is run from (line 5), with `--expect` for each switch that release turns on (KG11).
29. **Check:** the readiness report is clean, with two exceptions. Line 3 still names the nine of step 23. Line 6 names staff accounts that have not signed in since step 26; these are cleared in January, step 3. Nothing in the logs is refused that should not be.
30. **Way back:** each switch off is a release. Any spell with the switches off leaves records without a district, and they must be backfilled again before the rules' flag (January, step 6).

## January, with classes running

Step by step, with each step's check and way back: [the January switch order](2026-12-14-january-switch-order.md). That page is the order to follow; this is its outline.

- **Week of 5 January:** real use with the switches of step G on. Watch sign-in, Classroom pushes, the TEAMS extension and the jobs.
- **Before 12 January, in this order:**
  1. release the browser carrying its district on its saves (`BROWSER_CARRIES_DISTRICT` on);
  2. the same day, give existing accounts the district's label: `node scripts/backfill-district-claims.mjs` (dry run), then `--execute`; check readiness line 6 (not rehearsed);
  3. an hour later, once every open session's token has refreshed with the label, backfill `teacherPreferences` and the other collections line 3 still names, with `--browser-carries-district`; check readiness line 3 (KG22);
  4. release the role-wide lists asking by district (`QUERIES_ASK_BY_DISTRICT` on). Under the rules of the 12th, without it every role-wide list a teacher, administrator or student screen reads is refused (the rehearsal's RL4).
- **Week of 12 January:** release the two-district security rules, then turn them on with `node scripts/set-district-rules-flag.mjs` (dry run, then `--execute`), which writes `platformFlags/districtTenancy` only with readiness lines 1, 3 and 6 READY (KG12). Release the rules first and the flag second. **Check:** a teacher creates an assignment, saves a preference and sees their lists; a student saves a draft.
- **Week of 19 January:** make the sign-in claim required (`claimRequired`), only once the release carries the sign-in fixes (KG13, KG14) and readiness line 13 is READY. **Check:** the administrator, a returning teacher, a new teacher, a PIN student and a new Google student each sign in.
- **Late January:**
  - turn on known districts from records (`knownDistrictsFromRecords`);
  - backfill and count again, so no record lacks a district: the second district's record is refused until then (KG15);
  - write a second district's record. From then on the typed backfill refuses, and any later backfill uses `--district-from-anchors`;
  - import a made-up roster. No tool does this yet;
  - one test teacher and one test student sign in.

  That is when a second district can safely sign in.

## What this plan does not do

- It does not create a new Firebase project. The project keeps its id; what people see moves to your own domain.
- It does not remove records held outside the platform: Google Classroom, TEAMS and SchoolStatus keep their copies.
- It does not delete the export. You decide how long it is kept, and delete it then.

## Decided by the owner on 2026-12-12 (17:11 UTC)

- **The purge also removes contact logs, family messages and discipline incidents.** This goes further than the standing deletion rule, knowingly: after the purge no student records remain on the platform, and the managed export is the copy. In step 14 the purge is run with its "delete kept records" option and the extra typed confirmation for the whole batch.
- **The four creation-stamp triggers are approved** (step 22).
- **The managed export is kept until 30 June 2027, then deleted.** Put a dated reminder where you will see it; deleting it is your step.
- **The forward from the old address** (about 300 bytes on the first page) is acceptable under the first-load rule.

The production purge itself still waits for the owner's explicit yes at the time, after he has seen the dry-run counts (step 13).
