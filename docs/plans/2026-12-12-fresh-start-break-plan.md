# The fresh-start break plan (19 December to 4 January)

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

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
| P1 | The operator tools pass the audit with nothing serious open | connectors + audit lanes | Not yet. The purge's faults P1, P1b, P2, P3, P4, KG3/K1 and F1 are fixed. P1c in the tool (the plan passing each row's creation time) and the read-only `--verify` are on the spine since integration B (`fbe56ae4d`, 15 December), and KG17 to KG21 and KG23 are closed there. Open before a real purge: the deletion learning the outside-ids lookup (`functions/lib/studentOwnWorkErasure.js` says it does not, by the lead's decision O8), before anything writes one. |
| P2 | Permanent deletion is safe to run again after a failure, has a dry run and a batch mode | audit lane | On the spine (`functions/lib/studentDeletionBatch.js`), not on main. Rehearsed in the emulators (break step D, the batch case). |
| P3 | The student purge tool exists, is audited and rehearsed on a test database | connectors lane | The tool is on the spine (`scripts/purge-students.mjs`), not on main. It was rehearsed in the emulators (break step D, through the tool), with KG17 to KG21 and KG23 closed since integration B (`fbe56ae4d`): one plan of the whole district, a stop or a kill finished by `--resume`, and `--verify` as the check. Not yet rehearsed on a real scratch copy (step C). |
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
8. Run the purge tool's dry run against the scratch copy: it prints how many students, and what would be deleted, anonymised and kept. Every plan's `--out` is a new directory inside one purge folder; keep them all there, and never move or edit one (a later `--verify` counts the receipts of the other plans in that folder).
9. Run the purge for real against the scratch copy.
10. **Check:** no student record is left; classes, answer keys, question banks and settings are unchanged. Assignments and discipline settings are unchanged except that each student's own entry is taken out; the dry run lists these rewrites (KG4). Every student the dry run counted is finished: right after each plan's run, `--verify --plan <sha>` for that plan, which only reads, shows all four lines PASS (KG21, KG23). The receipt says what the rule actually deleted and whether a run was cut off or resumed; it is information, not the check.
11. Run the dry runs of the district record writer, the readiness report and the backfill against the scratch copy, so each tool has touched a real project once before production.

### D. The purge, on production (one day, on the owner's explicit yes)
12. Dry run on production. Read the counts. Compare with the scratch rehearsal. Before this step, read [deletion and purge state](2026-12-13-deletion-and-purge-state.md): on 13 December it listed three things that must land before a real purge. Two are met on the spine since `fbe56ae4d`: the tool passing each planned row's creation time (P1c) and the read-only `--verify` check. The third is still open: the deletion learning the outside-ids lookup before anything writes one.
13. **The owner says yes, or stops here.**
14. Run the purge, with `--delete-kept-records` and the typed confirmation for the whole batch. If it stops part-way, run the same command again **with `--resume`**: it finishes the rest and repeats nobody (KG1). Then `--verify --plan <sha>` for that plan, as in step 10, every line PASS.
15. **Check:** the completeness count (`node scripts/backfill-district.mjs --count-all --project <project> --district <id> --out <file>`, reading only) shows every student collection at 0. The readiness report has no line for student records (KG6). Teacher content is unchanged, as in step 10. The audit log holds one `student_permanently_deleted` entry per student. The journal is removed when the purge finishes, and the receipt holds counts only (KG2).
16. **Way back:** restore from the export of step 2. After this step that is the only way back, which is why B and C come first.

The vouch flag (`--checkout-vouched-by`) is **not rehearsed**: the tool refuses it against the emulators, so only step C, on the real scratch copy, exercises it.

### E. The address (same week). Not rehearsed (console steps and a release).
17. Console steps B1 to B6 from [the address page](2026-12-12-platform-address.md), section "Phase 2: the owner's checklist", each with its five-minute test (B1 authorized domains; B2 the Google sign-in client; B3 the browser key; B4 the Classroom client; B5 the consent screen; B6 republish the three extensions and wait for the store). **Corrected 2026-12-17: an earlier correction here said the citation pointed at nothing. That was wrong; it was written against an older copy of the address page, which gains this checklist with the phase 2 code (commit `db5de2a20`, on the working branch and not on `main`).** The extensions' timing: B6 is done before the release, once the `.com` removal is released (decision 64). Decision 66 puts the address move over the winter break. See also [the address-move steps](2026-12-17-address-move-steps.md), a draft for the audit.
18. Release, in `AGENTS.md`'s order: indexes, functions, path-admin, rules, Hosting ("One command for a whole release"). **Settled by the lead, 2026-12-17:** the release tool has no Hosting-first run, so the address checklist's "R2 Hosting first" is not used. The cost, named: during the functions step (up to about 81 minutes by the demo page's figure, not measured) a Classroom post made then opens Home until Hosting lands, and connecting Classroom fails until then. So: **no posting and no Classroom connecting during the release**, outside class hours, in the break, after the purge. **The phase 2 code (`db5de2a20`, spine only, 15 files, behind no switch) is the move itself: its pull request merges the day before its own release and not before the first release is out**, or the first release carries the move by accident. Opening and merging it are each the owner's yes by name.
19. **Check** (A1 to A6 of the address page's checklist: the old address lands on the new one; Google sign-in on the new address; connect Google Classroom; a test post's link; an old post's link; a Teams sync finds the tab; the earlier note that these pointed at nothing was wrong, see step 17): sign-in on the new address, an old Classroom link landing on the same assignment, the extensions finding the tab.
20. **Way back:** release the previous version; the console additions stay and harm nothing.

### E2. The rules, before stamping (added 2026-12-17; the lead ruled it)
20a. **The rules go out inside the first release, not alone** (lead-ruled, corrected after the audit, 2026-12-17; this step first said the owner deploys the rules by themselves). D (#784) must be in force before any record is stamped, so the rules ride in the release of step 18 or the first release before F22: through the release tool, in `AGENTS.md`'s order (indexes, functions, path-admin, rules, Hosting), after `node scripts/check-deploy-provenance.mjs`, outside class hours, never by a raw `firebase deploy ... --only firestore:rules` (`firebase.json` has no Firestore predeploy, so the raw command checks nothing). One release carries #779, #782, #784, #796's class-joined rules and #777's `districts` rule. Also check that the live build has no browser write the new rules refuse (#782 shared banks, #784 district key). **Which rules are live now is recorded nowhere in the repository. Only the owner can see it, in the console.** See [the owner's steps page](2026-12-17-owner-steps-to-two-districts.md), step 9.

### F. Stamping (same week)
21. Write the district's record (dry run, then for real).
22. Release with stamping on (`stampNewWrites`), the creation-stamp trigger (`stampCreatedAskTeacherQuestion`; J, cut to it on 2026-12-16), and the server writing both copies of the shared settings (`dualWriteDistrictSettings` on, KG16). The trigger stamps nothing until one district per request is on (step 26). No student writes before then (KG7).
22a. Copy the shared settings to the district: `node scripts/copy-district-settings.mjs` (dry run), then `--execute` with its fingerprint (KG9). It must come after 21, because it refuses until the district's record is the only one and active. It must come after 22, because without the server writing both copies, the next change makes the copy stale.
23. Backfill teacher content, one collection at a time, from the tool's printed plan ([the owner's page](2026-12-14-labelling-old-records-owner-page.md)). Not the nine collections the browser rewrites whole, `teacherPreferences` among them: the tool refuses them without `--browser-carries-district`. They are backfilled in January, step 4 of the switch order, once the browser carries its district and every open session's token carries the label (KG8, KG22).
24. **Check** (during the break, readiness is the check, since there are no school hours; the runbook's "after a school hour" look at a new record's `district` is the first school day's confirmation, as well, not instead): the readiness report, run with `--expect dualWriteDistrictSettings=true` from the released checkout, shows every record carries the district and none is unknown, except line 3 for the nine of step 23. Line 4 (the settings copy) is READY. Without the `--expect`, line 4 reads NOTED, not READY (KG16).
25. **Way back:** the backfill has an undo; stamping off is a release.

### G. The first switches, exercised with a made-up class (last days of the break)
26. Release with the sign-in claim issued (`issueDistrictClaim`) and one district per request on (`requestDistrictFromAccount`). **Before it** (A1 of the real-shape sweep): readiness with `--expect requestDistrictFromAccount=true` from the checkout to be released reads line 14 READY. A class, class code or staff record with no district would, under that switch, drop the class from its teacher's list and refuse its grade triggers, refuse the join, or refuse the teacher. Nothing stamps them but the typed backfill (step 23).
27. As a teacher, with a made-up class of a few students: sign in by PIN and by Google, assign, answer, grade, push a grade to a test Classroom course, let the scheduled jobs run for a day.
28. **Not in the break** (the lead, 2026-12-16; finding J1 of the connectors lane's outage hunt). Per-district jobs (`scopeJobWalks`) go on in January, step 4a of [the switch order](2026-12-14-january-switch-order.md), after the browser carries its district. Presence, checkpoints and spotlight frames are rewritten whole by the browser, so a server stamp does not survive the next save. With scoped walks on before `BROWSER_CARRIES_DISTRICT`, real classes from 5 January would have unstamped second drafts: the finalizer would not submit work at close, presence would not expire, and frames would stay. Readiness will refuse `scopeJobWalks` until `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim` are on in the checkout it judges, once `jobWalksReadiness` requires them (the report lane's change, pending).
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
