# January: the order the switches go on

**Date:** 2026-12-14. **For:** the owner, and whoever releases for him. **Status:** a plan, not a go-ahead. Each step is the owner's, on the owner's yes at the time. Nothing here has been run.

**Sources:**
- [the break plan](2026-12-12-fresh-start-break-plan.md), with [the rehearsal's corrections](2026-12-13-break-plan-corrections.md) folded into it (2026-12-14), and [the findings](2026-12-13-break-rehearsal-findings.md) (KG numbers). The break plan's January section is an outline of this page; this page is the order to follow;
- the readiness report's lines (`scripts/lib/districtReadiness.mjs`);
- the switch rows and audit notes of [the switch ledger](2026-12-11-what-changes-with-every-switch-off.md).

## How to read this page

- **Two kinds of switch.**
  - Most switches are one line of code. The lead prepares the change, and **turning it on is a release** (`node scripts/release-firebase.mjs`, then `--execute`), the usual way.
  - One switch is a record in the database: the rules' flag, `platformFlags/districtTenancy`.
- **Do the steps in order.** Do not start a step until the check before it has passed.
- **"Readiness"** means running this from a clean checkout of **the commit that was just released**:

  ```
  node scripts/district-readiness.mjs --district <district> --project <project>
  ```

  The report judges the switches of the code it is run from, not what is deployed (KG11). Add `--expect <switch>=true` for each switch the step turned on. The step is done only when no line says NOT READY, apart from the exceptions the step names. Line 12 (grades in no class) leaves out the roster's connection probe, which is stamped but in no class (KG20, fixed on the district branch at `fbe56ae4d`); only a checkout from before that fix reads NOT READY for it.
- **"Not rehearsed"** marks a check the break rehearsal did not measure: expect it to hold, and read it closely the first time.
- **Way back.** A code switch goes off by releasing with that line set back. Records already written keep their district, and nothing is harmed by it.

## Already on from the break (steps F and G of the corrected break plan)

| When | Switches | Its check |
|---|---|---|
| F 22 | `stampNewWrites`, `dualWriteDistrictSettings`, and the creation-stamp trigger (`stampCreatedAskTeacherQuestion`) | readiness with `--expect dualWriteDistrictSettings=true`: line 4 READY after the settings copy (22a). Without the `--expect`, line 4 reads NOTED, not READY (KG16) |
| G 26 | `issueDistrictClaim`, `requestDistrictFromAccount` | **Before the release** (A1): readiness with `--expect requestDistrictFromAccount=true` reads line 14 READY, so every class, class code and staff record carries a district (backfilled at F 23). Then the made-up class works end to end (G 27) |

G 28 (`scopeJobWalks`) is no longer in the break: it is step 4a below (finding J1, the lead, 2026-12-16).

**`requestDistrictFromAccount` (G 26) does not go on before K2 is deployed** (the lead, 2026-12-15). Before K2 the server took an assignment's district from its owner's staff record alone, and a published assignment names no owner: with the switch on, every published assignment's triggers (`queueReleasedAssessmentGrades`, `expediteCheckpointsOnSectionClose`, `absorbSharedStudentControls`, `shadowAssignmentKeys`) were refused, stamped or not. K2 decides it by the backfill's own rule: its classes, and every teacher it names. Check that the release carries K2's `functions/shared/assignmentAnchors.mjs` before G 26.

**The F1 gap (the audit, 2026-12-16).** The rules do not yet keep `assignedClassIds` within the caller's district, and a create that leaves out `district` is stamped from its anchors. So: between G 26 and step 6, no record of a second district (its district record, classes, staff records or roster) is written, in any project with real data. Step 6 (rules enforcement) comes before step 8. A deployment that starts with two districts turns `requestDistrictFromAccount` and rules enforcement on in the same step.

## The January steps

| # | When | What | Before it | Check it took | Way back |
|---|---|---|---|---|---|
| 1 | Week of 5 Jan | Nothing new. Real classes run on the break's switches. | The break's steps done | Sign-in, Classroom pushes, the TEAMS extension and the jobs all work | Each break switch off is a release |
| 2 | Before 12 Jan | **The browser writes its district** (`BROWSER_CARRIES_DISTRICT` on; a release) | G 26 is live, so new sign-ins carry the label | A teacher creates an assignment and saves a preference. In the console, both records have `district`. This holds only for a teacher who has signed in since G 26: anyone else's writes carry no district until step 3 (KG22) | A release with it off |
| 3 | Same day | **Give existing accounts the label.** `node scripts/backfill-district-claims.mjs` dry run, then `--execute`. The tool refuses while `issueDistrictClaim` is off | Step 2 released | Readiness with `--expect issueDistrictClaim=true`: line 6 READY (not rehearsed) | No undo tool. The labels stay, and turning G 26 off stops new ones |
| 4 | **One hour after step 3** | **Backfill teacherPreferences**, and anything else line 3 still names. `backfill-district.mjs --execute ... --browser-carries-district`, one collection a run | Every open tab's token has refreshed with the label (KG22). Too early, and a teacher's next save drops the district | Readiness line 3 READY for every collection | `scripts/undo-district-backfill.mjs` |
| 4a | After step 4, on a school day (the week of 12 Jan at the earliest) | **The scheduled jobs walk their own district** (`scopeJobWalks` on; a release) (finding J1) | Steps 2, 3 and 4 done: `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim` on in the released checkout (readiness refuses `scopeJobWalks` otherwise). At least one hour after the claims backfill (step 3), so every open tab's token carries the label. Readiness line 3 READY for every collection the browser rewrites whole (the nine of `BROWSER_WRITES_WHOLE`). Line 11 at zero for a whole **school** day, not a break day: presence, checkpoints and spotlight frames are written only while classes run | Readiness with `--expect scopeJobWalks=true` (not rehearsed). The next day: work open at a section's close was submitted, presence expired, old spotlight frames removed | A release with it off |
| 5 | After step 4, before 12 Jan | **The browser's lists ask by district** (`QUERIES_ASK_BY_DISTRICT` on; a release; the browser switch stays on with it) | The audit's note: only after the labels are issued and tokens refreshed (steps 3 and 4). Also: line 3 READY for `assignments`, `classes`, `grades` and `studentAssignmentOverrides`, since a record without a district drops out of these lists; the two composite indexes in `firestore.indexes.json`, `assignments` (`assignedClassIds` CONTAINS, `district`) and `studentAssignmentOverrides` (`classId`, `district`), deployed by the owner and finished building (state READY in `gcloud firestore indexes composite list`), since a list whose index is missing or still building fails; the owner's wording for a student's "could not load" screen in this release | A teacher, the administrator and a student each see the same classes and assignments as the day before | A release with it off |
| 6 | Week of 12 Jan | **The two-district security rules.** In this order: first release the draft rules (`firestore.rules.district-draft`) and confirm they are the rules deployed. Then, and only then, the flag: `node scripts/set-district-rules-flag.mjs --project <project> --district <district> --readiness <report.json>` (a dry run), then the same with `--execute` and its confirmations. The report is `district-readiness ... --expect issueDistrictClaim=true --json`, under 30 minutes old. When more than one district has a record, `--readiness` is given once for each district with a record, or the tool refuses. For each district other than the one named, it needs that district's record valid, whatever its status (setup, suspended or ended is shown in the dry run and the receipt, not refused), line 3 READY, and, while its record is active, line 6 READY or NOTED only because it has no accounts. A district that is not active has its accounts' counts shown, not refused: nothing can label them while it is not active. A report whose facts disagree with its own lines is refused. Documents under `districts/<id>` with no record document are refused until they are removed or the record is written. **Only one tool at a time:** a district record written between the tool's read of the list and its write is not seen, so nothing else that writes district records runs while it does. **Warning:** releasing the draft rules while the flag is already true starts enforcement at that release, not at the tool's run. Read the flag first (readiness line 7, or the tool's dry run). The tool cannot see which rules are deployed: its receipt says only that the flag is set | Step 5 live. Without it, under these rules, teachers' lists show nothing. Line 3 READY: backfill again after any switch-off. Any spell with the switches off before the 12th (a way back like G 30, or a rollback) leaves records without a district, and the tool refuses on line 3 until each such collection is backfilled again (measured by the rehearsal lane, running the tool as step 6). The tool refuses unless readiness lines 1, 3 and 6 are READY for the district named, and the other districts with a record pass the check in the previous column. Before the run, the operator reads line 6's counts for staff and students: the accounts that carry another district's label, and the accounts that have no record to read. Line 6 can be READY with either above zero, and enforcement refuses those accounts. The readiness report is a check against accidents, not proof | Readiness with `--expect enforced=true`: line 7 READY (not rehearsed). A teacher creates an assignment, saves a preference and sees their lists. A student saves a draft | The same tool with `--turn-back --receipt <the run's receipt>`: the flag goes back to what it was, at once. Then, if needed, release the previous rules |
| 7 | Week of 19 Jan | **Sign-in requires the label** (`claimRequired` on; a release) | The sign-in fixes (KG13, KG14) are in the release. Readiness line 13 READY: every class and class code has a district | Readiness with `--expect claimRequired=true`. The administrator, a returning teacher, a new teacher, a PIN student and a new Google student each sign in | A release with it off |
| 8 | Late Jan | **A second district can sign in.** (a) `knownDistrictsFromRecords` on (a release). (b) Backfill, then count again, until no record lacks a district. (c) Before the second district's record is written, readiness for the first district with `--expect enforced=true` reads line 7 READY: the rules' flag is enforced (the F1 gap, above). Then write the second district's record. From here on, a backfill typed with `--district` is refused, because a second district has a record: any later backfill uses `--district-from-anchors`. (d) Import a made-up roster. No tool does this yet, and the administrator's own tools put a new teacher and class in the first district (KG15 (3): `setTeacherAccess` and `saveClass` both stamp it), so until the import exists the roster is written as a connector would write it, carrying the second district. (e) One test teacher and one test student sign in | Step 7 done. The second district's record is refused while any record lacks a district (KG15). From the audit: if the second district is added to the program's own checked-in list, it needs an active record before (a), so write its record (c) first; otherwise every scheduled job fails (readiness line 9) From the real-shape sweep (the lead, 2026-12-16): presence carries the student's district only once `BROWSER_CARRIES_DISTRICT` is on (J2), so step 2 is live and line 3 READY for `presence`; and `recordWeeklyPathClassWeekGoals` stamps from the class's district, deployed before the second district's record exists (P1, placed with the report lane) | Readiness for the second district: lines 1, 2 and 8 READY (not rehearsed). In the browser, neither district sees the other's | A release with (a) off: the server then refuses the second district again |

**The indexes before step 5.** `firestore.indexes.json` declares the two composite indexes step 5 needs (row 8's is required, row 7's precautionary; `tests/platform/queriesAskByDistrictIndexes.test.mjs` holds that every switched list's index is declared). They are not deployed by CI, and the emulator does not check indexes. The owner deploys them, and step 5 waits until both have finished building.

## Not in January

These ship off and stay off. Each needs its own go-ahead later:
- `readDistrictSettings`;
- `refuseInactiveDistrict`;
- the outside-ids lookup;
- school records;
- My Path active time;
- sealing teachers' Google tokens;
- the pilot report.

No plan places them yet. Before `readDistrictSettings` goes on, readiness line 4 must be READY.
