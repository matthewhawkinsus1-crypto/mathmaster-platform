# The break plan's text, corrected: a proposal

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

> **FOLDED, 2026-12-14.** These corrections are now in [the break plan](2026-12-12-fresh-start-break-plan.md) itself, and the plan reads correctly on its own. This page is kept as the record of why each change was made. Do not follow it as a plan. Where the folded text differs from the diff below, it follows later documents, as listed here:
> - **Step 23 and its checks** name the nine collections the browser rewrites whole, not `teacherPreferences` alone. The tool refuses all nine without `--browser-carries-district`, and the findings' own order (KG8) names the nine.
> - **Before 12 January:** the role-wide lists asking by district come after the claims tool and the `teacherPreferences` backfill, not second. This is the order of [the January switch order](2026-12-14-january-switch-order.md), step 5, from the audit's note.
> - **Week of 12 January:** the flag is written by `scripts/set-district-rules-flag.mjs`, which now exists. The diff's "no tool writes it yet" is out of date.
> - **The KG17 to KG20 section** was kept in the plan while the rehearsal pinned them as open. It was removed on 15 December: integration B (`fbe56ae4d`) closed KG17 to KG21 and KG23, and steps 10, 12 and 14 now name `--verify --plan <sha>`.

**For the lead.** This is the corrected text of [the fresh-start break plan](2026-12-12-fresh-start-break-plan.md), as a diff to apply to it. The plan document itself is unchanged. Each change comes from [the rehearsal's findings](2026-12-13-break-rehearsal-findings.md), measured by `tests/integration/breakRehearsal/breakRehearsal.test.mjs`.

**What the diff covers.**
- **Wording:**
  - KG1, run again with `--resume` (step 14);
  - KG2, the audit log is the per-student record (step 15);
  - KG4, "unchanged" except each student's own entry (steps 10 and 15);
  - KG5's interim check, finished equals planned (step 10);
  - KG6, the completeness count instead of the readiness report (step 15);
  - KG7, the triggers act only from step 26 (step 22);
  - KG11, the readiness report run from the released checkout, and its lines 3 and 6 (steps 28 and 29).
- **The five missing steps, in their places:**
  1. `dualWriteDistrictSettings` on, in the release of step 22 (KG16);
  2. the settings copy, new step 22a, with its check on line 4 in step 24 (KG9);
  3. before 12 January: the browser carrying its district, then the claims tool (KG11, KG12), then the teacherPreferences backfill (KG8; the order is KG22's);
  4. on 12 January: writing the enforcement flag (KG12);
  5. late January: known districts from records, a backfill and count again, a roster import (KG15).
- **The week of 19 January** gains the condition that the sign-in fixes (KG13, KG14) are in. Each January week gains a check.

Step numbers are kept: the one new step is 22a, so nothing else is renumbered.

## The diff

```diff
diff --git before.md after.md
index 8f8f5b8..18881b6 100644
--- before.md
+++ after.md
@@ -39,14 +39,14 @@ Each step ends with a check and has a way back. "Release" means the owner's rele
 ### C. Rehearse on the scratch copy (day 2 to 3)
 8. Run the purge tool's dry run against the scratch copy: it prints how many students, and what would be deleted, anonymised and kept.
 9. Run the purge for real against the scratch copy.
-10. **Check:** no student record is left; classes, assignments, answer keys, question banks and settings are unchanged; the tool's receipt matches the dry run.
+10. **Check:** no student record is left; classes, answer keys, question banks and settings are unchanged, and assignments and discipline settings are unchanged except each student's own entry taken out (the dry run lists these rewrites); every student the dry run counted is finished: the receipts' finished counts add up to the dry run's student count (a resumed run's receipt counts that run only, and names the roster rows "gradesWithSubcollections" where the dry run says "grades").
 11. Run the dry runs of the district record writer, the readiness report and the backfill against the scratch copy, so each tool has touched a real project once before production.
 
 ### D. The purge, on production (one day, on the owner's explicit yes)
 12. Dry run on production. Read the counts. Compare with the scratch rehearsal.
 13. **The owner says yes, or stops here.**
-14. Run the purge. If it stops part-way, run it again: it finishes the rest and repeats nobody.
-15. **Check:** the readiness report shows no student records; teacher content unchanged; one receipt per student in the journal.
+14. Run the purge, with `--delete-kept-records` and the typed confirmation for the whole batch. If it stops part-way, run the same command again **with `--resume`**: it finishes the rest and repeats nobody.
+15. **Check:** the completeness count (`node scripts/backfill-district.mjs --count-all --project <project> --district <id> --out <file>`, reading only) shows every student collection at 0 (the readiness report has no line for student records); teacher content unchanged as in step 10; the audit log holds one `student_permanently_deleted` entry per student (the journal is removed when the purge finishes; the receipt holds counts only).
 16. **Way back:** restore from the export of step 2. After this step that is the only way back, which is why B and C come first.
 
 ### E. The address (same week)
@@ -57,24 +57,36 @@ Each step ends with a check and has a way back. "Release" means the owner's rele
 
 ### F. Stamping (same week)
 21. Write the district's record (dry run, then for real).
-22. Release with stamping on, and the creation-stamp triggers.
-23. Backfill teacher content only, one collection at a time, from the tool's printed plan.
-24. **Check:** the readiness report shows every record carries the district, and none is unknown.
+22. Release with stamping on, the creation-stamp triggers, and the server writing both copies of the shared settings (`dualWriteDistrictSettings` on). The four triggers stamp nothing until one district per request is on (step 26); no student writes before then.
+22a. Copy the shared settings to the district: `node scripts/copy-district-settings.mjs` (dry run), then `--execute` with its fingerprint. Only after 21 (it refuses until the district's record is the only one and active) and after 22 (without the server writing both copies, the next change makes the copy stale).
+23. Backfill teacher content only, one collection at a time, from the tool's printed plan. Not teacherPreferences: it is backfilled only once the browser carries the district on its saves (January, before the 12th).
+24. **Check:** the readiness report shows every record carries the district, and none is unknown, except line 3 for teacherPreferences (above); line 4 (the settings copy) is READY.
 25. **Way back:** the backfill has an undo; stamping off is a release.
 
 ### G. The first switches, exercised with a made-up class (last days of the break)
 26. Release with the sign-in claim issued and one district per request on.
 27. As a teacher, with a made-up class of a few students: sign in by PIN and by Google, assign, answer, grade, push a grade to a test Classroom course, let the scheduled jobs run for a day.
-28. Release with per-district jobs on, once the standing readiness count has been at zero for a day.
-29. **Check:** the readiness report is clean; nothing in the logs is refused that should not be.
+28. Release with per-district jobs on, once the standing readiness count (line 11) has been at zero for a day. Run the readiness report from the released checkout: it judges the switches of the code it is run from (line 5), and with `--expect` for each switch that release turns on.
+29. **Check:** the readiness report is clean, except line 3 for teacherPreferences, and line 6 for staff accounts that have not signed in since step 26 (cleared before 12 January, below); nothing in the logs is refused that should not be.
 30. **Way back:** each switch off is a release.
 
 ## January, with classes running
 
 - **Week of 5 January:** real use with the switches of step G on. Watch sign-in, Classroom pushes, the TEAMS extension and the jobs.
-- **Week of 12 January:** release the two-district security rules.
-- **Week of 19 January:** make the sign-in claim required.
-- **Late January:** write a second district's record, import a made-up roster, one test teacher and one test student sign in. That is when a second district can safely sign in.
+- **Before 12 January:**
+  - release the browser carrying its district on its saves, switch on;
+  - release the role-wide lists asking by district (`QUERIES_ASK_BY_DISTRICT` on): under the rules of the 12th, without it every role-wide list a teacher, administrator or student screen reads is refused (the break rehearsal's RL4);
+  - give existing accounts the district's label: `node scripts/backfill-district-claims.mjs` (dry run), then `--execute`; check readiness line 6;
+  - an hour later (every open session's token refreshed with the label), backfill teacherPreferences with `--browser-carries-district`, then check readiness line 3.
+- **Week of 12 January:** release the two-district security rules, and turn them on by writing `platformFlags/districtTenancy` `{ enforced: true }` (no tool writes it yet). **Check:** a teacher creates an assignment and saves a preference; a student saves a draft.
+- **Week of 19 January:** make the sign-in claim required, only once the administrator's sign-in and first sign-ins (a teacher added after the 19th, a new Google student) are fixed. **Check:** the administrator, a returning teacher, a new teacher, a PIN student and a new Google student each sign in.
+- **Late January:**
+  - turn on known districts from records (`knownDistrictsFromRecords`);
+  - backfill and count again, so no record lacks a district: the second district's record is refused until then;
+  - write a second district's record;
+  - import a made-up roster (no tool for this yet);
+  - one test teacher and one test student sign in.
+  
+  That is when a second district can safely sign in.
 
 ## What this plan does not do
 
```

**Superseded (2026-12-16):** step 28 above is no longer in the break. Per-district jobs go on at step 4a of [the January order](2026-12-14-january-switch-order.md), after the browser carries its district (finding J1).


## Only if the purge tool's fixes are not on main by the break

The connectors lane is fixing four faults in the purge tool (KG17 to KG19 and KG5's names). If the break starts before those fixes are released, steps 12 and 14 need these words too. All of them were measured through the tool in the rehearsal.

- **Step 12, KG17.** The plan of the whole district stops at the roster's connection probe (`grades/test_connection`), which the tool takes for a student and the rule refuses. Make one plan per class (`--class <id>`) instead. Each plan is its own `--out` directory and its own receipt.
  - Do not plan by list (`--students-file`): such a plan cannot be run again once any of its students is finished (KG19).
- **Step 14, KG18.** If `--resume` answers "The roster is not the plan now (0 student(s) not in the plan, 1 planned student(s) no longer on it)", the run was cut off between a student's deletion and the journal's record of it.
  - That student is finished: records, account and audit entry.
  - Make a new plan of the class in a new `--out` directory, and run it.
  - The first directory keeps its journal and a "pending" receipt. Keep both with the run's records.
- **Steps 15, 24 and 29, KG20.** The connection probe is a roster row in no class.
  - Before F, readiness line 3 reads "backfill grades: not ready" because of it.
  - Line 12, "grades in no class", reads NOT READY for it from step 26 on.
  - The completeness count shows `grades` at 1, which is the probe, not a student.
  - Until the tools leave it out by its id, as the app does, these three readings are expected.

**The audit's fourth fault, the vouch flag (`--checkout-vouched-by`), is not rehearsed.** It concerns a restored scratch copy checked against the live deployment. The tool refuses the flag against the emulators, so only step C, on the real scratch copy, can exercise it.
