# The break calendar: Monday 21 December 2026 to the demo district

**Date:** Monday 2026-12-21, written from the facts at 17:45 UTC. **For:** the owner. **By:** the documents-only calendar lane, for the integrator lead. **Status:** a plan. Nothing here was run, built or released. Every step that touches production needs the owner's own yes for that one thing, at the time. This page asks for none of them.

**Sources** (all read on this branch, `claude/district-platform-phase2`): the critical-path page (`2026-12-19-critical-path-to-the-demo-district.md`, "the critical path page" below); the January order (`2026-12-14-january-switch-order.md`); the owner's steps page (`2026-12-17-owner-steps-to-two-districts.md`); the fresh-start runbook and break plan (`2026-12-12-...`); the December steps rehearsal (`2026-12-19-december-steps-rehearsal.md`); the demo district page (`2026-12-17-demo-district-before-january.md`, "the demo page") and its commands, people writer and Path 3 pages; the second release plan (`2026-12-19-second-release-operator-plan.md`); the lead's handoff (`docs/handoffs/district-platform-lead.md`, its 20 and 21 December states); the decisions page (`docs/commercial/owner-decisions.md`) and the questions page (`docs/commercial/open-questions.md`).

**Words used here**

- **Release:** the owner's deploy to production, run by his terminal agent. It prints a plan, then deploys only when he types his yes at the stop.
- **Switch:** one line of code that is off today. Turning it on is a merge, then a release.
- **R1 to R7:** the seven switch releases. R1 stamps new records with their district. R2 gives each sign-in a district label. R3 makes the browser carry its district. R4 makes lists ask by district. R5 makes sign-in require the label. R6 makes the scheduled jobs walk one district at a time. R7 lets the server know districts from their own records, which is what lets a second district exist.
- **Readiness line:** one numbered check printed by the readiness report. It says READY, NOTED or NOT READY.
- **Backfill:** adding the district label to records saved before labelling began.
- **The purge:** deleting the fall's student records. **The flag:** the database record that turns the two-district security rules on.
- **Draft pull request (draft):** a finished change held on the shared site until the owner says merge.

---

## 1. The answer

**Earliest:** training accounts inside the first district on **Thursday 24 December 2026**. District separation fully live (R7 on) on **Thursday 14 January 2027**. The isolated demo district fully up on **Friday 15 January 2027**. **Comfortable** (no work on 24, 25 and 31 December or 1 January, and one spare day after each release): **Monday 28 December**, **Thursday 21 January** and **Saturday 23 January**.

The lead's rough estimate of 11 to 12 January **does not hold on the pages as they stand**. It holds only if the owner drops two of the pages' own waits and runs some releases two to a day (section 6, owner question 3, last table). Over the break the work can finish by Saturday 26 December, but the January steps cannot move into the break: Q101 says R6 needs a real school day, and Path 3 holds R4, the rules, R5 and R7 until classes are back. So the break's pace moves the training date and nothing else. **What each date depends on most:**

| Date | What it depends on most |
|---|---|
| (a) Training accounts | **The owner's yes to the production purge**, after the backup is proved and the scratch rehearsal is done. The pages' latest day for that yes is Wednesday 23 December. |
| (b) Separation fully live (R7 on) | **The first school week.** Q101 means R6 waits for a real school day (Tuesday 5 January at the earliest). The page's rule of no switch changes while classes are in session (Tuesday 5 to Friday 8 January) then holds R4 to the evening of Friday 8. Two school days with sign-in requiring the label come before R7. Whether the rule bars whole days or only school hours is **not settled by the owner's words** (section 6, owner question 1). |
| (c) Demo district fully up | **R7's date**, then one day. Also the owner's answer on the company account (section 5), and the profile file, which is the owner's to write. |

**One more date that is not on the list but binds everything before it: re-rostering.** The administrator must create every real student again by hand before classes return on Tuesday 5 January. It can only start after R2 is live. Nothing in the pages counts the days it takes. In the comfortable schedule it has only four days. It is the first thing to break (section 5, item 3).

---

## 2. How long things take, and where I assumed

| Thing | Time | Source |
|---|---|---|
| `main`'s own checks after a merge | Recorded **about 45 minutes**. **I assumed about 25** (the owner upgraded GitHub; no page records the new time). | Critical path page, intro to "The steps"; demo page section 1 |
| A release that changes `functions/shared/districtTenancy.mjs` (R1, R2, R5, R6, R7) | **About 83 minutes** of deploy for all 272 functions (37 groups, 45 seconds apart), plus the read-only stage and the owner's stop. The demo page says "2 to 3 hours" from merge to verified. With the faster checks I count about 2 hours. **Assumed:** these five switch lines are read by nearly every function. | Second release plan section 2 and 2.1; demo page section 1 ("Every switch flip") |
| R3 | The demo page says 2 to 3 hours. Not timed. | Demo page, step 10 |
| R4 | "Hosting only, so shorter." Not timed. | Demo page, step 13 |
| A rules-only release (the draft rules) | **Not recorded.** I assumed under an hour. | None |
| The backup and the restore proof | "Hours", set by Google. Not timed anywhere. | Demo page, step 3; December steps rehearsal, section 5 |
| The purge rehearsal | "Half a day" | Demo page, step 4 |
| The production purge | "Half a day to a day" | Demo page, step 5 |
| The settings copy and teacher-content backfill | "An hour or two" on an empty platform | Demo page, step 8 |
| One hour after the claims backfill | Forced by Google's sign-in tokens | January order, step 4; demo page, step 12 |
| One night after R2 | Forced by the scheduled jobs' own timetable | Break plan, step 27; demo page, step 9 (day 5) |

Every release also needs, before it: the owner's checkout moved clear of the two old `deploy-provenance.json` files (second release plan, section 7, item 1), `main`'s own checks green on the exact commit, and the owner's typed yes at the stop. After it comes a look at the sign-in screen by hand, because the live-site check has been skipped twice (second release plan, section 7). **I assumed one release per day.** No page says two in a day is unsafe, and none says it is safe (section 6, question B).

---

## 3. The earliest calendar

**Rules of this schedule:** the owner acts every day of the break, weekends and holidays included, and nothing goes wrong. Every wait the pages force is kept. The no-switch-changes rule of Tuesday 5 to Friday 8 January is read as barring **whole days** (the stricter reading; section 6, owner question 1). **Owner acts?** is **YES** on every day the owner must do something himself.

| Day | What happens | Who | Which yes of the owner's | What must be true first | Forced wait after |
|---|---|---|---|---|---|
| **Mon 21 Dec** | Back up the database (Google's managed export, then the student sign-in accounts file). Create the scratch project and restore into it. Compare record counts, collection by collection. In parallel: the lead merges #867, #866 and #862 when each is green; the readiness lane then merges `main` into the district drafts #869 to #873. | The owner's terminal agent (backup, restore); the owner (the scratch project, billing); lanes and the lead (merges) | None for the backup (it changes nothing). The merges ride the yes he already gave "when green" (Q100, Q98, Q85). **Owner acts: YES** | A clean checkout of exactly the live commit `e281c2f33c48`. The owner has the operator prompt for steps 10 to 12 today | Export and import take "hours". The proof must pass before anything goes on ("an export nobody has restored is not a backup") |
| **Tue 22 Dec** | Rehearse the purge on the scratch copy: plan, run, then `--verify` (all four lines PASS). The lead checks the final district set once. | The owner's terminal agent; the lead | None (scratch only). **Owner acts: YES** | The proof passed. The scratch project has no functions deployed | None stated. The owner reads the scratch result before he is asked for the production yes |
| **Wed 23 Dec** | The production purge: dry run on production, compare its counts with the scratch rehearsal, the owner reads them, the run, `--verify`, the completeness count at zero. Then delete the scratch project. | The owner's terminal agent; the owner | **Yes to the production purge**, given on the dry-run counts. **Owner acts: YES** | Rehearsal passed. `outsideIds` reads 0 records. The student sign-in accounts file is stored beside the export | None. After this the export is the only way back. This is the pages' **latest day** for the purge yes |
| **Thu 24 Dec** | (1) Write the first district's record. (2) Set up training: grant the training teachers, create the "TRAINING" classes, create the spare made-up students. (3) Merge R1 (#869), then release R1. (4) Settings copy, then label the teacher content. | (1) and (4) the owner's terminal agent; (2) the owner as administrator; (3) the lead merges, the owner's agent releases | **Yes to write the record** (accepted 10 Dec as a step; ask again at the time). **Yes to merge #869. Yes to release R1.** **Yes to the settings copy. Yes to the backfill.** **Owner acts: YES** (a heavy day) | The purge is done and the record is written **before** R1 reaches `main`: #869 is held for exactly that. The id block, the training addresses and the list of trainees are agreed (Path 3 runbook, B1 to B4) | None forced. Line 14 must read READY before R2 |
| **Fri 25 Dec** | R2: read readiness with `--expect requestDistrictFromAccount=true`, then merge #870 and release R2. Then the made-up class: PIN and Google sign-in, assign, answer, grade, push to a test Classroom course. | The owner's terminal agent; the lead merges; the owner with test accounts | **Yes to go-ahead G4 for R2** (Q14). **Yes to merge #870. Yes to release R2.** **Owner acts: YES** | Readiness lines 3, 12, 14 and 16 READY on a real run (Q14). Line 14 covers the staff records. K2 (`assignmentAnchors.mjs`) is in the release. No second district's record exists | **One night**, for the scheduled jobs to run |
| **Sat 26 Dec** | Read what the night's jobs did. R3: merge #871, release. Then the claims backfill. **Wait an hour.** Then backfill the nine collections the browser rewrites whole, one a run. **Re-rostering starts** (the administrator). | The owner's terminal agent; the lead merges; the administrator | **Yes to merge #871. Yes to release R3.** **Yes to the claims backfill** (no undo tool; the labels stay). **Yes to each nine-collection backfill run.** **Owner acts: YES** | The made-up class passed and the night's jobs are clean. R3 live before the claims backfill (the tool refuses while the label switch is off). Check the two indexes read Enabled (section 5, item 2) | **One hour** between the claims backfill and the nine-collection backfill |
| **Sun 27 Dec** | Re-rostering continues, one student at a time or by the pasted-list screen if it has been switched on (section 6, question A). Read line 3 for every collection. | The administrator; the owner's agent for readiness | None. **Owner acts: YES** (the administrator's work) | R2 live, so each new row is stamped and each first sign-in carries the label | None |
| **Mon 28 Dec** | Re-rostering continues. | The administrator | None. **Owner acts: YES** | As above | None |
| **Tue 29 Dec** | Re-rostering continues. | The administrator | None. **Owner acts: YES** | As above | None |
| **Wed 30 Dec** | Re-rostering continues. | The administrator | None. **Owner acts: YES** | As above | None |
| **Thu 31 Dec** | Re-rostering continues. | The administrator | None. **Owner acts: YES** | As above | None |
| **Fri 1 Jan** | Re-rostering continues. | The administrator | None. **Owner acts: YES** | As above | None |
| **Sat 2 Jan** | Re-rostering continues. | The administrator | None. **Owner acts: YES** | As above | None |
| **Sun 3 Jan** | Re-rostering continues. | The administrator | None. **Owner acts: YES** | As above | None |
| **Mon 4 Jan** | Re-rostering must be finished (the hard limit). Tell teachers to reload their open tabs. A made-up class of a real class's size signs in first. | The administrator; the owner | None. **Owner acts: YES** | Readiness line 3 READY for `grades` and `studentAliases` | None. Classes start tomorrow |
| **Tue 5 Jan** | Classes return. **No switch changes.** After the last class, the agent reads readiness line 11 (the Q101 count). Watch sign-in, Classroom pushes, the TEAMS extension and the jobs. | The owner's terminal agent; the owner looks at sign-in | None. **Owner acts: look only** | R1 to R3 and both backfills live. Real students signing in for the first time | The first real school day. Line 11 must read READY after it |
| **Wed 6 Jan** | Watch. Read line 3 for the nine collections after school. Start R5's checks: lines 13, 21, 23 and 24 with `--expect claimRequired=true`. | The owner's terminal agent | None. **Owner acts: no** | As above | None |
| **Thu 7 Jan** | Watch. In the lanes: R5 to R7 pull requests opened (each on his yes by number), merged only when due. | Lanes; the lead | **Yes to open each of the R5, R6 and R7 pull requests** (by number). **Owner acts: one answer** | R5 to R7 re-gated on the final base (about 100 minutes each), audited, rebuilt by the lead | None |
| **Fri 8 Jan** | After the last class: R4. Merge #872, release R4. The student's "could not load" wording goes in this release. | The lead merges; the owner's terminal agent | **Yes to merge #872. Yes to release R4.** **Owner acts: YES** | Line 3 READY for `assignments`, `classes`, `grades`, `studentAssignmentOverrides`. Both indexes Enabled. Claims backfill and the nine-collection backfill done | From now until the flag, read line 3 **every school day** |
| **Sat 9 Jan** | R6: merge, then release. | The lead merges; the owner's terminal agent | **Yes to merge R6. Yes to release R6.** **Owner acts: YES** | **Line 11 READY after a real school day** (Q101). R1 to R3 live, claims backfill and its hour done. Line 9 READY | The scoped jobs run from now. Mon 11 Jan at 07:00 Chicago is the first scoped weekly publish over a real school week (section 6, owner question 4) |
| **Sun 10 Jan** | Merge the rules promotion (#840, re-cut on the day's `main`). No release. | The lead; the rules lane | **Yes to merge the rules promotion** (Q13), "the day before its own release", re-merged with `main` first | The re-cut is audited. Both rule matrices show no difference | None |
| **Mon 11 Jan** | A school day with R4 on. After school, read line 3. Evening: release the draft rules, confirm they are the deployed rules, then run the flag (dry run, then `--execute`). | The owner's terminal agent | **Yes to the rules deploy. Yes to run the flag.** **Owner acts: YES** | Line 3 READY after a school day (the demo page's "read it after a school day"). Lines 1, 3 and 6 READY, report under 30 minutes old. Read the flag first: draft rules released with the flag already true start enforcement at the release | The flag goes back at once with `--turn-back` if a teacher's save is refused. Read line 7 |
| **Tue 12 Jan** | R5: merge, release. | The lead merges; the owner's terminal agent | **Yes to merge R5. Yes to release R5.** **Owner acts: YES** | Line 13 READY. Staff records with no district at zero. Lines 21, 23, 24 READY with `--expect claimRequired=true`. The `INITIAL_TEACHER_EMAILS` hand check | **Two school days** with sign-in requiring the label (the demo page, "E3": "two or three") |
| **Wed 13 Jan** | School day one with the label required. Watch every kind of sign-in. The company account question is settled (section 5). | The owner's terminal agent; the owner | The owner's answer on the company account, if not already given. **Owner acts: YES** | R5 live | School day one of two |
| **Thu 14 Jan** | School day two. After the last class: **R7** (district separation fully live). Then backfill and count until no record lacks a district. | The lead merges; the owner's terminal agent | **Yes to merge R7. Yes to release R7.** **Owner acts: YES** | R5 and R6 live. Readiness for the first district with `--expect enforced=true` reads line 7 READY. Company account in place if the rule applies | None forced |
| **Fri 15 Jan** | The demo district: count again (nothing without a district), write the demo district's record, run the people writer, a training teacher signs in and hosts a Live Challenge, a trainee joins. **Fully up.** | The owner's terminal agent; the owner with a trainee | **Yes to write the demo record. Yes to run the people writer.** **Owner acts: YES** | The owner's profile file written. Readiness for the first district with `--expect enforced=true` reads line 7 READY. `classes` and `teacherDirectory` at zero. A fresh readiness report under 30 minutes old. A clean checkout of the exact deployed commit | The record is cached about a minute per server |

**Earliest results.** (a) Thursday 24 December. (b) R7 on Thursday 14 January. (c) Friday 15 January.

---

## 4. The comfortable calendar

**Rules of this schedule:** no work on Thursday 24 December, Friday 25 December, Thursday 31 December or Friday 1 January. One spare day after each release, kept free. Every forced wait is kept. The purge chain runs as in the earliest schedule because Monday to Wednesday has no off day in it. The rule against switch changes on Tuesday 5 to Friday 8 January is read as in section 3.

| Day | What happens | Who | Which yes of the owner's | What must be true first | Forced wait after |
|---|---|---|---|---|---|
| **Mon 21 Dec** | Backup and restore proof. Merges of #867, #866, #862 and the drafts' last merge of `main`, as in section 3. | The owner's agent; the owner; lanes; the lead | As in section 3. **Owner acts: YES** | As in section 3 | "Hours" |
| **Tue 22 Dec** | Purge rehearsal on the scratch copy. | The owner's agent | None. **Owner acts: YES** | The proof passed | None |
| **Wed 23 Dec** | The production purge, its check, and deleting the scratch project. | The owner's agent; the owner | **Yes to the production purge.** **Owner acts: YES** | As in section 3 | None |
| **Thu 24 Dec** | Off. | | | | |
| **Fri 25 Dec** | Off. | | | | |
| **Sat 26 Dec** | Write the first district's record. Merge and release R1. Settings copy. Label the teacher content. | The owner's agent; the lead merges | **Yes to write the record. Yes to merge #869. Yes to release R1. Yes to the settings copy. Yes to the backfill.** **Owner acts: YES** | The purge is done. The record is written before R1 reaches `main` | None. The next day is the spare day |
| **Sun 27 Dec** | Spare day after R1. Check R1's readiness lines. Finish the backfill if it ran over. | The owner's agent | None. **Owner acts: no** | R1 live | None |
| **Mon 28 Dec** | Training setup: grant the training teachers, create the "TRAINING" classes and the spare made-up students. Read line 14 for R2. | The owner as administrator; the owner's agent | **Yes to go-ahead G4** (Q14), once lines 3, 12, 14 and 16 read READY. **Owner acts: YES** | The id block, training addresses and trainee list agreed | None |
| **Tue 29 Dec** | R2: merge #870, release, then the made-up class end to end. | The lead merges; the owner's agent; the owner | **Yes to merge #870. Yes to release R2.** **Owner acts: YES** | As on Friday 25 December in section 3 | **One night** |
| **Wed 30 Dec** | Spare day after R2. Read what the night's jobs did. **Re-rostering starts.** | The owner's agent; the administrator | None. **Owner acts: YES** (the administrator's work) | The made-up class passed | None |
| **Thu 31 Dec** | Off. | | | | |
| **Fri 1 Jan** | Off. | | | | |
| **Sat 2 Jan** | R3: merge #871, release. Claims backfill. **Wait an hour.** The nine-collection backfill. Re-rostering continues. | The lead merges; the owner's agent; the administrator | **Yes to merge #871. Yes to release R3. Yes to the claims backfill. Yes to each nine-collection run.** **Owner acts: YES** | The night's jobs clean. Both indexes Enabled | **One hour** |
| **Sun 3 Jan** | Spare day after R3. Re-rostering continues. | The administrator | None. **Owner acts: YES** | R3 live | None |
| **Mon 4 Jan** | Re-rostering finished (hard limit). Teachers told to reload. A made-up class of a real class's size signs in first. | The administrator; the owner | None. **Owner acts: YES** | Line 3 READY for `grades` and `studentAliases` | None |
| **Tue 5 Jan to Thu 7 Jan** | Classes. No switch changes. Line 11 is read after the first real school day (Q101). R5 to R7 pull requests opened on his yes by number. | The owner's agent; lanes; the lead | **Yes to open each of the R5, R6 and R7 pull requests.** **Owner acts: look only** | As in section 3 | The first real school day |
| **Fri 8 Jan** | Classes. No release. The last class of the school week. | | | | |
| **Sat 9 Jan** | R4: merge #872, release. | The lead merges; the owner's agent | **Yes to merge #872. Yes to release R4.** **Owner acts: YES** | As on Friday 8 January in section 3 | None |
| **Sun 10 Jan** | Spare day after R4. Merge the rules promotion (#840). | The owner's agent; the lead | **Yes to merge the rules promotion** (Q13) | The re-cut is audited | None |
| **Mon 11 Jan** | A school day. After school read line 3. Evening: draft rules, then the flag. | The owner's agent | **Yes to the rules deploy. Yes to run the flag.** **Owner acts: YES** | As on Monday 11 January in section 3 | None |
| **Tue 12 Jan** | Spare day after the rules and flag. A school day with enforcement. Read line 7. | The owner's agent | None. **Owner acts: no** | The flag set | None |
| **Wed 13 Jan** | R6: merge, release. | The lead merges; the owner's agent | **Yes to merge R6. Yes to release R6.** **Owner acts: YES** | Line 11 READY after real school days. Line 9 READY | The first scoped weekly publish is Monday 18 January (a holiday), after the spare day |
| **Thu 14 Jan** | Spare day after R6. A school day: work open at a section's close was submitted, presence expired, old spotlight frames removed. | The owner's agent | None. **Owner acts: no** | R6 live | None |
| **Fri 15 Jan** | After the last class: R5. | The lead merges; the owner's agent | **Yes to merge R5. Yes to release R5.** **Owner acts: YES** | As on Tuesday 12 January in section 3 | Three school days: Tue 19, Wed 20, Thu 21 Jan |
| **Sat 16 Jan** | Spare day after R5. | | None. **Owner acts: no** | | None |
| **Sun 17 Jan** | Nothing. | | | | |
| **Mon 18 Jan** | Holiday. Nothing. | | | | |
| **Tue 19 Jan** | School day one with the label required. Watch. | The owner's agent | None. **Owner acts: look only** | R5 live | None |
| **Wed 20 Jan** | School day two. Watch. The company account question is settled by now (section 5). | The owner | The owner's answer on the company account, if not given. **Owner acts: YES** | | None |
| **Thu 21 Jan** | School day three. After the last class: **R7** (district separation fully live). Backfill and count until no record lacks a district. | The lead merges; the owner's agent | **Yes to merge R7. Yes to release R7.** **Owner acts: YES** | R5 and R6 live. Line 7 READY for the first district | None forced |
| **Fri 22 Jan** | Spare day after R7. A school day. Check the first district's readiness lines 1, 2, 8 and 9. | The owner's agent | None. **Owner acts: no** | R7 live | None |
| **Sat 23 Jan** | The demo district: count, write the demo record, run the people writer, a training teacher hosts, a trainee joins. **Fully up.** | The owner's agent; the owner with a trainee | **Yes to write the demo record. Yes to run the people writer.** **Owner acts: YES** | As on Friday 15 January in section 3 | None |

**Comfortable results.** (a) Monday 28 December. (b) R7 on Thursday 21 January. (c) Saturday 23 January. This is close to the Path 3 pages' "about 25 January", which is a check on the arithmetic.

### The two schedules side by side

| Milestone | Earliest | Comfortable |
|---|---|---|
| Backup proved | Mon 21 Dec | Mon 21 Dec |
| Production purge | Wed 23 Dec | Wed 23 Dec |
| (a) Training accounts inside the first district | **Thu 24 Dec** | **Mon 28 Dec** |
| R1 released | Thu 24 Dec | Sat 26 Dec |
| R2 released | Fri 25 Dec | Tue 29 Dec |
| R3 released and backfills done | Sat 26 Dec | Sat 2 Jan |
| Re-rostering starts (only after R2 and its night) | Sat 26 Dec | Wed 30 Dec |
| Re-rostering must be finished | Mon 4 Jan | Mon 4 Jan |
| First real school day | Tue 5 Jan | Tue 5 Jan |
| R4 | Fri 8 Jan | Sat 9 Jan |
| R6 (after a real school day, Q101) | Sat 9 Jan | Wed 13 Jan |
| Draft rules deployed and the flag set | Mon 11 Jan | Mon 11 Jan |
| R5 | Tue 12 Jan | Fri 15 Jan |
| **(b) R7 on, separation fully live** | **Thu 14 Jan** | **Thu 21 Jan** |
| **(c) Demo district fully up** | **Fri 15 Jan** | **Sat 23 Jan** |
| Days the owner must act in December (21 to 31) | 11 of 11 | 7 of 11 |

---

## 5. What could move a date

**1. Readiness lines that must read READY.** Each is read from a clean checkout of the commit just released, with `--expect` for each switch the step turned on (January order, "How to read this page").

| Before | Lines that must read READY | Source |
|---|---|---|
| R2 (go-ahead G4) | 3, 12, 14 and 16 on a real run. Line 14 must cover staff records, classes and class codes | Questions page, Q14; critical path page, step 9 |
| The nine-collection backfill | 3, for every collection, read an hour after the claims backfill | January order, step 4 |
| R4 | 3 for `assignments`, `classes`, `grades`, `studentAssignmentOverrides` | January order, step 5 |
| The rules and the flag | 1, 3 and 6, from a report under 30 minutes old. Then 7 afterwards | January order, step 6 |
| R5 | 13, plus 21, 23 and 24 with `--expect claimRequired=true`, and staff records with no district at zero | January order, step 7 and "Staff records before step 7"; handoff, 16:55 UTC state on 21 December |
| R6 | 11 at zero **over a real school day** (Q101), and 9. The report refuses R6 without R1 to R3 on | January order, step 4a; demo page, step 16a; decisions page, Q101 entry |
| The demo record | 7 on the first district, a completeness count of zero, `classes` and `teacherDirectory` at zero; then 1, 2 and 8 for the demo district | January order, step 8; demo dp commands page, section 1 |

**2. Index builds.** R4 needs both indexes (`assignments` and `studentAssignmentOverrides`) finished building, state Enabled in `gcloud firestore indexes composite list` (January order, "The indexes before step 5"). **The pages disagree on when they were created.** See section 6, "Where two pages disagree", item 2. The read is cheap and should be done on Monday 21 December. If either is not Enabled, R4 waits for it. No page says how long a build takes on this data.

**3. Hand re-rostering of the first district's students.**
- **Where it sits:** after R2 is live and has had its night, so each new row is stamped when it is made and each first sign-in carries the label (critical path page, step 5; demo page, step 9a). Before classes on Tuesday 5 January. It is the "one job no lane can do for you" (demo page, section 4).
- **How long:** "days", for "hundreds of students", "the real number is not known here" (demo page, section 4). No page gives a number. I used none. The administrator needs to say how many students and how many a day.
- **What waits on it:** Tuesday 5 January (hard). The made-up class of a real class's size that signs in first (demo page, step 9a). The real school day Q101 needs, because real students must be there to write real records. **Nothing else in the code waits on it:** the stamping works row by row, and line 3 for `grades` reads READY as soon as each new row is stamped.
- **The squeeze:** in the earliest schedule re-rostering has Saturday 26 December to Monday 4 January, ten days. In the comfortable schedule it has Wednesday 30 December, Saturday 2 January, Sunday 3 January and Monday 4 January, four days. If the administrator needs more, the date to move is the start (section 6, question E), not the end.
- **A way to cut it:** the pasted-list screen (#808) is on `main` and creates accounts from a pasted list, but its switch `PASTED_LIST_ROSTERING` is off. Turning it on is a merge and a release, each on his yes. No page says it is wanted, or that it may share a release with another step (question A).

**4. The company master account with a hardware key.** The owner's decision 13 (accepted 10 December): "a company-owned account with a hardware key before any second district signs. **Still with you:** create the account, the web address and the key." The January order puts it before step 8, the step that lets a second district sign in. The demo page recommends it does **not** apply to a demo of made-up people, on two conditions, and calls it "your call". The owner has not answered. If it applies, the account and key must exist before R7 (Thursday 14 January earliest), and the one-line code change that adds its address to the platform list (slice A5, "not built; it waits for the account") needs its own merge and release. No page says how long a hardware key takes to arrive. **If it applies, (b) and (c) move by that wait and by one release day.** Sources: decisions page, decision 13; January order, step 8; demo page, section 3(d) and decision 5 of section 5; owner's steps page, step 26.

**5. The demo district's profile file.** The owner writes it, from the example on the demo commands page (section 1, step 2). It needs the district id, names, exactly one email domain, and `demo: true`. The page's recommended defaults are `mathmaster-demo`, "MathMaster Demo District", and a domain such as `demo.mathmasterlearning.org` with Google seats for each training teacher. None of these decisions is recorded as answered (demo page, section 5, decisions 1 to 4). They cost the owner an hour and nothing else waits on them until Thursday 14 January.

**6. The first train of merges (code).** The five drafts #869 to #873 need one last merge of `main` after #867, #866 and #862 are on it. The readiness lane makes that merge. The lead checks it once (handoff, 17:40 UTC on 21 December). R5, R6 and R7 are re-gated on the final base, about 100 minutes each, then audited, then rebuilt by the lead (handoff, 16:55 UTC). R1 needs this by Thursday 24 December (earliest) or Saturday 26 December (comfortable). R5 to R7 are needed only from Saturday 9 January. **So the code has about two weeks of slack and is not what sets any date**, unless a gate fails. The rules promotion is being re-cut on today's `main`; it is needed by Sunday 10 January.

**7. Things that already moved in the owner's favour.** The deactivation fix (DEACT) is live (#835 is in the second release). The people writer and its tests are on `main` (#838). The owner has chosen the wording for a student's "could not load" screen (decisions page, 19 December, item 5). The owner said not now to `refuseInactiveDistrict` with R7 (Q88), so R7 carries one switch, not two.

---

## 6. What the dates rest on, and what I could not settle

### Questions for the owner

**1. Does "no switch changes while classes are in session, Tuesday 5 to Friday 8 January" bar whole days, or only school hours?**
- **The owner's own words do not say.** I searched the decisions page for any word of his about switch changes in the first school week. There is none. The nearest are his "Go with your recommendations for other waiting for me tasks. Still waiting on you: Which demo path: 1, 2 or 3." (17 December, 12:22 UTC), which the lead read as choosing Path 3 and "a planning choice he can change"; and his "the semester is over so operate without fear" (19 December), which the lead read as "context for pace", "not as lifting a rule".
- **The rule is the demo page's recommendation:** "No switch changes while classes are in session, Tuesday 5 to Friday 8 January; R4 goes on after the last class on Friday 8 (or on Saturday 9). Have the previous commit's rollback ready to run." (demo page, section 3(a); repeated in section 4 and as decision 7 of section 5). The critical path page repeats it: "any switch change is barred while classes are in session (Tue 5 to Fri 8 January)."
- **The pages point two ways.** The dates read as whole days, and R4 is placed after Friday's last class rather than on an earlier evening, which fits whole days. But "outside class hours" is the pages' rule for every release (break plan, step 20a), which would let an evening release in. The reason the demo page gives is that "every way back costs a release of 2 to 3 hours while classes are running."
- **What it changes:** if only school hours are barred, R6 could go on Tuesday 5 January after the last class, R4 on Wednesday 6, and the rest follow, so (b) and (c) move about three days earlier (table under owner question 3). This page uses the stricter reading.

**2. Does the company account apply to the demo district?** (section 5, item 4.) Yes means (b) and (c) wait for the key and for slice A5. No means they do not.

**3. May the two "two or three school days" and "read line 3 after a school day" waits be dropped?** They are the demo page's own recommendations (Path 3 table, "E3" and "E4"), adopted by the owner's general "go with your recommendations". Nothing in the code forces them. Dropping them is how the lead's 11 to 12 January estimate becomes possible. Keeping them gives Friday 15 January. The sensitivity table follows.

| Change from the earliest schedule | New date for (c) |
|---|---|
| None (this page) | Fri 15 Jan |
| School-hours-only reading of the bar, E3 and E4 kept, one release a day | Tue 12 Jan: R4 on Tue 5 evening, rules and flag Wed 6 (after a school day with R4), R5 Thu 7, R6 Fri 8, school days Fri 8 and Mon 11 with the label required, R7 Mon 11, demo Tue 12. **My arithmetic, not a page's.** |
| Whole-day reading, E3 and E4 dropped, one release a day | Wed 13 Jan: R4 Fri 8, flag Sat 9, R6 Sun 10, R5 Mon 11, R7 Tue 12, demo Wed 13 |
| Whole-day reading, E3 and E4 dropped, two releases on some days | Mon 11 Jan: R4 and R6 Fri 8, flag and R5 Sat 9, R7 Sun 10, demo record and people Mon 11 |
| Company account applies | Add the key's delivery time and one release day |

**4. Is R6's first scoped weekly publish on Monday 11 January acceptable?** In the earliest schedule R6 goes on Saturday 9 January, so `publishWeeklyPathGrades` (Mondays at 07:00 Chicago) first runs scoped on Monday 11 January over a real school week. The demo page says "either it is run once by hand against the made-up class before then, or that run is accepted as first seen" (step 16a). The comfortable schedule avoids it: R6 on Wednesday 13 January, first run on Monday 18 January.

### Questions for the lead (candidates; no page allows any of them)

- **A.** May the pasted-list screen's switch go on in R1, R2 or R3's release, to save the administrator days? Or does it need its own release?
- **B.** May two releases run in one day? Every date above assumes one. It is what the whole difference between the last two rows of the sensitivity table rests on.
- **C.** May R5 go before the rules and the flag? The January order puts R5 (step 7) after the flag (step 6), but R5's own "before it" list does not name the flag. Only the demo record needs enforcement first.
- **D.** May R4 and R6 share the evening of Friday 8 January? They have different preconditions, and the pages split R5 from R6 on purpose ("different preconditions, different failures", demo page, step 16a). No page says R4 and R6 may share.
- **E.** May re-rostering start right after the purge, on Wednesday 23 December? The critical path page says do it after R2, but gives as its reason that "rows made before step 7 are covered by the step-8 backfill, not by being stamped as they are written", and that the label at first sign-in comes from R2. First sign-ins are on 5 January, after R2. That reason seems to allow an earlier start. The administrator would gain three to six days. The page's own order says after R2.
- **F.** What exactly does the night after R2 gate? The critical path page lists it under R2's "needs first". The demo page puts R3 the day after R2 ("Day 6"). I treated it as gating R3. If it gates only the made-up class's readiness check, R3 could follow R2 on the same day.

### Where two pages disagree, or one rests on an assumption

**1.** The bar on switch changes: two readings, no owner words. See question 1.

**2. When the two indexes were created.**
- *The critical path page, step 10:* "The code and indexes are on `main` (#805), switch off; the indexes are created by the next release." That is, R3's.
- *The first release readiness page, line 66, and the first release plan, line 112 and 116:* the first release carries `firestore:indexes`, "Two composite indexes are added".
- *The second release plan, section 2:* "`firestore.indexes.json`: **identical**, so there is no `firestore:indexes` step", between the first release `33782fbd1` and `e281c2f33`.
- **My reading:** the first release (18 December) created them, and the critical path page is stale on this. **Not verified:** no page records that they finished building. Read the state on Monday 21 December.

**3. The critical path page is out of date on several rows,** which the lead has partly said (handoff, 20 December, 16:43 UTC: "That was the 19 December critical-path page, which is stale on this row"). DEACT (step 2) is live. R1 is #869, not #830 (closed). R2, R3 and R4 are cut (#870 to #872). The rules promotion is cut (#840, being re-cut). The people writer is on `main`. The two-district rehearsal's order, not this page, is the guide where they differ.

**4. The company account.**
- *The January order, step 8:* "**The company-owned master account with a hardware key exists** (the owner's decision 13: no second district without it)."
- *The demo page, decision 5:* "**No, for the demo** on the conditions of 3(d). **Yes** for any real second district." Not answered.
- *The critical path page, step 17:* for the demo "the demo page recommends 'no, for two conditions' and calls it the owner's call, not yet answered".
- *The handoff, 14:20 UTC on 21 December:* "Two items written into the January order as the owner's, before step 8: the master account company-owned with a hardware key (Q1); no platform support for a second district's data until `enterDistrict` is built." **The January order page on this branch holds the first and not the second.** I could not find `enterDistrict` in it. The handoff says a staff entry into a second district is "the Q4 staff entry, not built". I read this as about the platform owner's own view of the demo district, not a training teacher's sign-in, so I did not put it on the calendar. **Not verified.**

**5. `refuseInactiveDistrict`.** The demo page, decision 6, recommends yes with R7. The owner answered "not now" to Q88 on 21 December (decisions page, entry for Q91, Q92, Q93 and Q88). I used the owner's answer. Consequence: ending the demo district will not stop its sign-ins; the way back is removing its people (demo dp commands, section 3).

**6. The made-up class and R6.**
- *The demo page, step 14 and the table "Which January waits fall away":* "The school day falls away; one job period stays. Step 14's made-up session must write presence, drafts and frames first."
- *Q101, answered by the owner on 21 December:* "no, keep the real school day; a made-up class does not exercise every way real teachers and students write records."
- The owner's answer overrides the demo page. I dropped the made-up session from the calendar. **Not settled:** whether it is still wanted as a smoke test before R6. It writes no date.

**7. How many days the first backfill takes.**
- *The decisions page, go-ahead G3 (the lead's description of how it will be done):* "Smallest collections first, one a day at the start; the two largest (assignments and grades) outside class hours. Each run is reported and checked before the next."
- *The demo page, step 8:* "An hour or two. On an empty platform, only teacher content is left to label."
- I used the demo page. If G3's pace stands, the label would take days, not an hour, and R2 would wait for it.

**8. The "45 minutes" and the "83 minutes".** The 45 minutes is the pages' figure for `main`'s checks. The lead says it is now about half. I assumed 25. The 83 minutes is the release plan's own estimate for 272 functions (37 groups at 135 seconds each, including the 45-second pauses), not a measured time, and it does not depend on GitHub, so the upgrade does not shorten it. No date in this page is a day short or long because of either.

**9. What "after the last class" means in clock time.** The bell schedule is not in any page I read. "Outside class hours" has no hour attached. I wrote "after the last class" and left it.

**10. Who "the administrator" is.** The Path 3 runbook says the owner does every training step "himself as the administrator". The pasted-list design says only the root administrator can create a student. I used "the administrator" for the re-roster and "the owner as administrator" for the training setup. If it is the same person, the owner's December load is heavier than the "Owner acts" column shows.

**11. Week names.** The January order says "week of 12 January". The Monday of that week is 11 January and 12 January is a Tuesday. I put the rules and the flag on Monday 11 January (evening) because the pages give no day (owner's steps page, step 27).

**12. Facts from the lead, checked against the pages.** All agree except where noted. Live `e281c2f33c48` (handoff, 09:45 UTC); `main` `ac7449653121` (handoff, 16:55 UTC); DEACT live (second release plan, #835); R1 to R4 and the claims work as drafts #869 to #873 (handoff, 16:10 UTC); R5 audited TAKE on the new stack (handoff, 16:55 UTC); R6 "sound on the old stack", not delivered; R5 to R7 about 100 minutes each; the people writer on `main` (#838); nothing of the backup, proof or rehearsal run, and the prompt covers steps 10 to 12 only (handoff, 16:55 UTC); the purge yes due Wednesday 23 December (critical path page; owner's steps page, step 13). **Disagree:** the critical path page says DEACT is "not built" and R1 is #830; both are stale (item 3 above). **Not on any page:** the faster checks.

---

## 7. If a date slips

- **The purge yes later than Wednesday 23 December.** The pages say Monday 28 December is the last day for the break switches. "Later than that, R1 to R3 move after the last class on Fri 8 Jan, and the separate district slips about a week" (demo page, section 4). That sentence was written before Q101. R6 then needs a real school day with R1 to R3 already live, so I would expect more than a week. **That is my reasoning, not a page's.** And re-rostering would then finish after classes start, or the fall's students would stay on the platform into January (demo page, section 4: "That choice is yours").
- **The backup proof fails or spills a day.** The purge moves a day. In the comfortable schedule, where 24 and 25 December are off, the purge would land on Saturday 26 December and everything after it shifts by two or three days. Re-rostering would be left with about three days, which I doubt is enough for hundreds of students. That is my reasoning, not a page's. The first thing to cut is the spare days.
- **A release stops part-way.** The tool prints a `Finish with:` command. Run it as printed (second release plan, section 5). That costs the rest of the day. The next step moves one day.
- **A readiness line reads NOT READY.** The step it gates waits until it reads READY. A backfill run again clears most of them.
- **A school day shows a fault.** Releases go back by a release with the switch off (about 2 to 3 hours while classes run). Records written meanwhile need another backfill before the flag (break plan, step 30).
