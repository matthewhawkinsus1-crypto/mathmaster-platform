# The critical path to a demo district that is live and isolated

**Written 2026-12-19 by the two-district rehearsal lane, for the lead and the owner. Documents only; nothing here was run.** Sources: the lead's state entries on the spine (`9432d4afe`), the demo-district page ("the demo district before January", Path 3), the demo-district commands page, `main` `a53a3ab0d`, and the lanes' branches. Where I could not check something myself, the row says "per the lead's page".

## Where we are, in five lines

- **Live today:** `33782fbd1` (the first release, done 18 December). `main` is `a53a3ab0d` with #811, #815, #816, #818 to #823 merged, **not deployed**.
- **The plan the owner chose is Path 3:** training accounts inside the first district from about **Mon 28 December**; the separate, isolated demo district about **Mon 25 January**. Option A for the real second district.
- **The production purge is not approved.** The owner's yes is due **Wed 23 December**. Everything after the purge waits on it.
- **R1 (#830) is cut and audited, held as a draft until the purge is done and the first district's record is written.**
- **R2 to R7, the rules promotion, and the people writer on `main` are not cut.** That is the gap this page is about.

## The steps, in order

"Built" means the code exists where it says. "Who" is the party that must act. Every release also waits about 45 minutes for `main`'s own checks, and runs outside class hours.

| # | Step | Built? | Who | Needs first | How it is undone |
|---|---|---|---|---|---|
| 1 | **Back up the database and prove the backup** (export, restore to a scratch project, counts match) | Built: export and import tools on `main`; runbook and Steps page on the spine (`9432d4afe`) | The owner's terminal agent | Nothing | Changes nothing |
| 2 | **Make deactivation safe before the purge** (it reports accounts it could not turn off; a deactivated student cannot sign in; reactivation restores it) | **Not built.** Ordered from the readiness lane on 19 December ("DEACT") | The readiness lane, then audit two | Nothing | A release without it |
| 3 | **Rehearse the purge on the scratch copy** | Built: the purge, the accounts purge and the data export are on `main`; the sign-in accounts export is a command in the runbook, not a script; the December-steps rehearsal page is done | The owner's terminal agent | Steps 1 and 2 | Scratch only |
| 4 | **The production purge** | Built (above) | **The owner's yes**, due Wed 23 Dec, after he has seen the dry-run counts; then the terminal agent | Steps 1 to 3 | Restore from the backup. It takes two imports: the database, then the student-accounts file |
| 5 | **Re-create the first district's students by hand** (one at a time, or the pasted-list screen) | Built: the pasted-list screen is #808, on `main` (off the critical path to *code*, on it for *time*: days of the administrator's work) | The administrator | Step 4. **Do it after step 9** (the order the demo page keeps): the stamp on a new roster row comes from R1's `stampNewWrites` (step 7), and the label at a student's first sign-in from R2's `issueDistrictClaim` (step 9). Rows made before step 7 are covered by the step-8 backfill, not by being stamped as they are written. (Corrected 19 Dec: this row first said "R2 so each student is stamped", which put it before the step it needs.) | A mistaken row is purged by `purge-students --students-file` |
| 6 | **Write the first district's record** | Built: `write-district-record.mjs` on `main` | The owner's terminal agent | Step 4; the rules in force (Step 8's note) | The record changes nothing anyone sees until a switch reads it |
| 7 | **Release R1: stamping and the settings copy on** (#830, draft) | **Cut**, audited, held | The lead merges on the owner's yes; the owner releases on his own yes | Steps 4 and 6 | A release with both switches off |
| 8 | **Copy the settings and label the teacher content** | Built: `copy-district-settings.mjs`, `backfill-district.mjs`, `undo-district-backfill.mjs` on `main` | The terminal agent | Step 7 live | The undo tool |
| 9 | **Release R2: the sign-in label and one district per request** (`issueDistrictClaim`, `requestDistrictFromAccount`) | **Not cut** | A lane (the switches lane, or the readiness lane that cut R1) | Step 8; **K2 in the release** (`functions/shared/assignmentAnchors.mjs`, on `main`; the January page does not turn `requestDistrictFromAccount` on before K2 is deployed); readiness line 14 reads READY **and covers the staff records** (classes, `classJoinCodes`, `teacherDirectory`); **no record of a second district written from here until the rules flag is on (the F1 gap)**; a made-up class is signed in end to end; then one night for the scheduled jobs | A release with them off |
| 10 | **Release R3: the browser carries its district**, and the two indexes | **Not cut.** The code and indexes are on `main` (#805), switch off; the indexes are created by the next release | A lane | Step 9 live | A release with it off |
| 11 | **Give existing accounts the label, wait one hour, then label the nine collections** | Built: `backfill-district-claims.mjs`, `backfill-district.mjs` | The terminal agent | Step 10 live. The hour is forced by Google's sign-in tokens | `undo-district-backfill.mjs` (the labels themselves stay) |
| 12 | **Release R4: the lists ask by district** | **Not cut** | A lane | Step 11; both indexes finished building; **readiness line 3 READY for `assignments`, `classes`, `grades`, `studentAssignmentOverrides`**; **the owner's wording for a student's "could not load" screen is in that release** (January step 5) | A release with it off |
| 13 | **A made-up class session in the first district**, then read the job records the next day | Built: tests and a runbook step | The owner with test accounts | Steps 10 to 12 | Nothing to undo |
| 14 | **Promote the two-district rules into `firestore.rules`, deploy them through the release tool, then turn the flag on** | **Rules promotion: not cut** (a proposal and a trial cut exist on the rules lane; no patch). The draft rules file, the flag tool (#803) and the release tool exist on `main` | The rules lane cuts it; the owner releases and then runs the flag | Step 12 live; readiness lines 1, 3 and 6 READY | The flag has a turn-back; the rules go back with the previous commit's release |
| 15 | **Release R5: the claim required** (`claimRequired`) | **Not cut** | A lane | Readiness line 13 READY; no staff record without a district | A release with it off |
| 16 | **Release R6: the scheduled jobs walk their own district** (`scopeJobWalks`) | **Not cut.** The guard that refuses it without R2 and R3 is on the spine (the report lane's package), **not on `main`** | A lane | Steps 9 and 10 live and the claims backfill plus one hour done (step 11); `stampNewWrites` on (step 7); **line 11 at zero un-districted records in the 14 job-walked collections, held for a whole school day** (the January page puts R6 at 4a, before the rules). **It does not need R5 (`claimRequired`):** `jobWalksReadiness` requires `requestDistrictFromAccount`, `stampNewWrites`, `BROWSER_CARRIES_DISTRICT`, `issueDistrictClaim` and nothing else. Anywhere after step 11's hour. **R6 rule: no second active district until this is on** | A release with it off |
| 17 | **Release R7: districts known from their own records** (`knownDistrictsFromRecords`) | **Not cut** | A lane | Steps 15 and 16. The company master account (decision 13) is needed for a **real** second district; for the demo the demo page recommends "no, for two conditions" and calls it the owner's call, not yet answered in `owner-decisions.md` | A release with it off (the server then refuses the second district again) |
| 18 | **Write the demo district's record** (id, name, domain; every feature off; status active) | Built (the tool). The demo's profile file is the owner's to write, from the example on the commands page | The terminal agent | Step 14's flag reads enforced; the count shows nothing without a district; readiness line 7 | Mark the district ended, export, purge |
| 19 | **Put the training people in** (teachers, classes, spare students, no credentials) | **Cut as a patch, not on `main`:** the people writer is on the spine (`0c256628e`, from `DP.patch`). **No pull request.** Its way back has to be written and rehearsed *before* it first runs (the demo page, D7) | The demo lane cuts it onto `main`; audit; the terminal agent runs it | Step 18 | The mark-ended tool, the export and the purge |
| 20 | **Live Challenge in the demo district**, a training teacher hosts and trainees join | Built | The owner with a trainee | Steps 17 to 19 | End the game |

**For the real second district (option A), not for the demo:** the roles chain A2a to S with SA1 to SA3 is gated and **waiting for a re-cut on the new `main`**; the "appoint a district's first administrator" operator script is **not on `main` or the spine** (the roles lane says it is working on operator scripts now). Neither is on the demo's path.

**Held or open and not on this path:** #824 and #825 (yes given), #826 to #828 (held, red in CI), #829 and #831 (yes given). **Out of the path but in its way:** every merge to `main` costs about 45 minutes of CI, and any switch change is barred while classes are in session (Tue 5 to Fri 8 January).

## What stands between R1 and a second district, and who has cut it

"Cut" means a patch or a pull request exists. "Not cut" means nothing exists but a design page.

| Piece | Cut? | Where it is | Who |
|---|---|---|---|
| R1: stamping and the settings copy | **Cut** | #830, a draft | the readiness lane; waits for the purge and the record |
| R2: the label and one district per request | **Not cut.** The lead answered "both, R2 first" on 2026-12-19 for the two claim issues | a design (step 9) | nobody is on it |
| The claims backfill for existing accounts (the lead answered "both, R2 first" on 2026-12-19) | **Cut** | `backfill-district-claims.mjs` on `main` | done |
| R3: the browser carries its district | **Not cut** (the code is on `main`, off) | #805 | nobody is on the switch PR |
| R4: the lists ask by district | **Not cut** (the code is on `main`, off) | #805 | nobody |
| Rules promotion (the draft into `firestore.rules`), the deploy through the release tool, and the flag | **Not cut.** A proposal and a trial cut on the rules lane's branch; no patch. The flag tool and release tool are on `main` | `claude/lane-rules-matrix` | the rules lane |
| R5: `claimRequired` | **Not cut.** One question is open: whether a staff record is stamped where `claimRequired` is on (the rehearsal lane owes the measurement) | none | nobody |
| R6: `scopeJobWalks` | **Switch not cut; its guard is cut for `main` as R6-GUARD** (`slice-patches/R6-GUARD.patch`, `c3363b19b` on `claude/lane-people-writer`, with audit two). It refuses the switch without R1, R2 and R3 on and a zero un-districted count; it does not ask for R5 | `claude/lane-people-writer` | the people-writer lane |
| R7: `knownDistrictsFromRecords` (and `refuseInactiveDistrict` on his yes) | **Not cut** | none | nobody |
| The demo district's record | **The tool is cut** (on `main`). The profile file is not written: it is the owner's, with the example on the commands page | `scripts/write-district-record.mjs` | the owner's terminal agent |
| Seeding it: the people writer | **Cut, on the spine only; no PR.** Its way back is to be written and rehearsed first | `0c256628e` on the spine | the demo lane |
| Rehearsing the tail of the order (R5 to R7, the demo record, the writer) | **Partly.** The two-district rehearsal proves a second district's record and its isolation, R1 to R4 in the break's order, and the sign-in checks. It does not run the real people writer | `tests/integration/twoDistrictRehearsal` on `main` | this lane |

## The three earliest things a lane could start now that nobody has

1. **Cut R2, R3 and R4 as switch-on pull requests, stacked on R1** (the switches lane, or the readiness lane). Each is two switch lines plus the tests that pin the switch off by name and the ledger rows; R3 and R4 also move the first-load budget. They can be cut and audited now, and merged only when the earlier step is live. This is the longest uncut stretch.
2. **Cut the rules promotion** (the rules lane): `firestore.rules` after the patch equals the draft before it, byte for byte, with the flag off changing no decision. It has to be on `main` the day before its deploy, and it is the one step the whole of January waits behind.
3. **Put the people writer on `main` as its own slice, with its undo written and rehearsed** (the demo lane), and have this lane add the writer and the demo record to the two-district rehearsal. The writer is on the spine only; step 19 cannot run from `main`, and nothing may run it before its way back has been exercised.

## What I could not check

- Whether the live rules (the first release's) are the ones the plan assumes: the plan's own first step is to read them (the demo page, D6).
- The state of the people writer's undo and of the demo profile file: the commands page has an example, not a file.
- "The claim issue": the lead answered "both, R2 first" (19 Dec); both stay on the path.
- The readiness lane's corrections of 19 Dec (re-roster order, R6 without R5, the extra preconditions on R2 and R4) were each checked against `jobWalksReadiness`, `assignmentAnchors.mjs` and the January page; the January page, not the code, is my source for the readiness-line numbers and the rules/R6 order.
- **Dates:** none of these corrections moves a date. They reorder or add preconditions inside the Path 3 calendar (R4 8/9 Jan, rules and R6 week of 12 Jan, R5 19 Jan, R7 about 25 Jan); training stays about 28 Dec, the isolated district about 25 Jan.
