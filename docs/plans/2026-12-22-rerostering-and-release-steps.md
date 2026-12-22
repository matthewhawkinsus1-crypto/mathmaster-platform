# From the purge to Tuesday 5 January 2027: your steps

**Written:** Tuesday 22 December 2026, documents only. **For:** you, as owner and root administrator. **Nothing here was run.** This page is not a yes to anything: each merge, release and production write is still your own yes at the time.

**Words.** A **release** is your terminal agent putting new code live. **R1, R2, R3** are three releases that each turn one switch on. The **integrator** is the lead session you talk to. "My reasoning" means no page says it; I worked it out.

**Read this first.**
- The dates assume the backup was taken Monday 21 December and the purge rehearsed Tuesday 22 ([Cal:61-62]). **No page I read records that either was done.** The latest record says nothing of them had run ([Lead 16:55, 21 Dec]). If they are not done, tell the integrator today.
- **Do not use "Paste a list" until the integrator says the fixes are in and released** (section 2).

---

## 1. The order, day by day

"Earliest" is the schedule your answers to Q102 to Q104 rest on ([Dec:493]); it needs you on 24, 25, 31 December and 1 January. "Comfortable" leaves those four days free ([Cal:94-129]).

| # | Step | Earliest | Comfortable | Who acts | Your yes by number? | Waits on |
|---|---|---|---|---|---|---|
| 1 | Back up, and prove the backup by restoring a copy | Mon 21 Dec | Mon 21 Dec | Your terminal agent; you set up the scratch project | No (changes nothing live) ([Cal:61]) | Clean copy of the live code, `e281c2f33c48` |
| 2 | Rehearse the purge on the copy | Tue 22 | Tue 22 | Agent | No ([Cal:62]) | Step 1 proved |
| 3 | **Production purge**, then delete the copy | Wed 23 | Wed 23 | You, then agent | **Yes: Q3** ([OQ:34]) | Steps 1 and 2; you have seen the live dry-run counts |
| 4 | First district record | Thu 24 | Sat 26 | Agent | Yes, asked at the time ([Cal:64]) | Purge done |
| 5 | **R1** release (new records get a district label), then copy settings and label teacher content | Thu 24 | Sat 26 (spare: Sun 27) | Integrator merges; agent releases | **Yes: merge, release, copy, each labelling run** ([Cal:64]) | Record written **before** R1 is merged ([Cal:64]) |
| 6 | **Re-rostering may start** | from Thu 24, after R1 | from Sat 26, after R1 | **You** | No | R1 live and the record written, on two conditions (section 2) ([Lead:290]) |
| 7 | **R2** release (each sign-in gets the label), with the Paste-a-list switch; then the made-up class | Fri 25 | Tue 29 | Integrator, agent, you | **Yes: go-ahead G4 (Q14), merge, release; the paste switch by its own number** ([Cal:65], [Lead:303]) | Readiness lines 3, 12, 14, 16 ([OQ:36]; see question 3) |
| 8 | One night, then read what the scheduled jobs did | Sat 26 | Wed 30 | Agent | No | It is R2's own check ([Lead:291]) |
| 9 | **R3** release; give existing accounts the label; **wait one hour**; label the nine remaining record groups | Sat 26 | Sat 2 Jan (spare: Sun 3) | Integrator, agent | **Yes: merge, release, account labelling, each run** ([Cal:66]). Account labelling has **no undo** ([Jan:45]) | Made-up class passed; one release a day ([Lead:304]) |
| 10 | Re-rostering finished; teachers reload open tabs; a made-up class of real size signs in | Mon 4 Jan | Mon 4 Jan | You | No | Readiness line 3 READY for `grades` and `studentAliases` ([Cal:75]) |
| 11 | **Classes return** | Tue 5 | Tue 5 | Everyone | — | R1 to R3 live |
| 12 | **Freeze: no switch changes, whole days** | Tue 5 to Fri 8 | same | You watch | Q102 ([Dec:493]) | — |
| 13 | R4 and later | Fri 8 after class | Sat 9 | See [Cal] sections 3 and 4 | Yes, each | Not on this page |

Every release also needs: the two old `deploy-provenance.json` files moved aside, `main`'s own checks green, and your typed yes when the agent stops and asks ([Cal:51]). Allow about 2 to 3 hours for a release (not timed for R3) ([Cal:40-41]).

### What you should see at each step, and what to do if you do not

**Who you tell:** the integrator, after every step: that it passed, or exactly what you saw instead. Do not start the next step until it has passed.

| Step | You should see | If you see something else |
|---|---|---|
| 1 | The export finished without errors. Record counts in the copy match production, collection by collection ([Steps:203, 211]) | Stop. "An export nobody has restored is not a backup" ([Break:61]). Tell the integrator |
| 2 | The check ends `PASS: the plan's purge is complete.` ([Steps:223]) | Do not give the Q3 yes. Send the integrator the lines that failed |
| 3 | Live counts match the rehearsal; after the run every check line says PASS and every student collection shows 0 ([Steps:232], [Break:72-73]) | If the counts differ, do not say yes. If the run stops, the agent runs **the same command with `--resume`** ([Break:72]) |
| 4 | `Backend: the LIVE project …`, then `"outcome": "written"` ([Steps:269-270]) | If it says EMULATORS or another project: **stop** ([Steps:269]) |
| 5, 7, 9 | The plan ends `Plan only. Re-run with --execute to deploy.`; you type your yes; afterwards the site opens to the sign-in screen ([Rel2:145, 149, 170]) | If it stops part-way, the agent runs the printed `Finish with:` command, nothing else. If it fails again: **stop** and send the last 40 lines and the report file ([Rel2:159]) |
| 7 | The made-up class can sign in (PIN and Google), be assigned, answer, be graded, push to a test Classroom course ([Break:97]) | Do not start R3. Tell the integrator |
| 9 | A teacher's new assignment and saved preference both show `district`; line 3 READY for every collection ([Jan:44, 46]) | Too early a labelling can be lost at a teacher's next save; wait the full hour ([Jan:46]) |

"Readiness" is a report the agent runs from the exact code just released. Each line says READY, NOTED or NOT READY ([Jan:18-24]). A step is done when nothing says NOT READY, apart from the exceptions that step names.

---

## 2. Re-rostering

### When you may start
After **R1 is live and the first district record exists**. You need not wait for R2 ([Lead:290]; this is newer than the calendar, which says "after R2"). Two conditions:
1. **No student signs in before R2.** My reasoning: do not give out class codes before R2 is live.
2. **If R1 is turned back** after you created students, the labelling run ([Steps:281-288], step 17) must run again before R2.

A student created before R1 is not labelled at all ([first-release-readiness-questions-e-f, on `claude/lane-first-release-readiness`, section E]).

### Which tool
- **Before R2:** the single form only, one student at a time: Administration → Accounts & sign-in → "Create student account" ([Steps:299-305]).
- **After R2, if the fixes are in:** "**Paste a list…**", in the same place. Only you can see it ([Paste design:30-45]).

> Statements marked **[FIX]** depend on a second patch that **has not been audited yet** (lane at `ebd0b8641`; the audit's last row is `ed688fdb5`, TAKE WITH CHANGES). Without it, a sheet headed "ID, Last, First" previews **swapped names as Ready**, and a first student with a blank ID is silently dropped.

### Get your spreadsheet ready
1. Make one tab (or sheet) per class. **One class per paste** ([Paste design:98-100]).
2. Three columns, in this order, nothing else: **student ID, first name, last name** ([Paste design:93-97]).
3. Set the ID column to **Text** before typing or importing IDs, so **leading zeros** stay. The student signs in with the number exactly as created (`functions/accountsFunctions.js:510`), but the duplicate check ignores zeros (`functions/shared/studentDistrictId.mjs:106-110`). My reasoning from that code, not tested: a dropped zero makes an account the student cannot open with their real ID. Check two or three against the district list.
4. IDs are digits only, 1 to 20 ([Paste design:68]).
5. **200 rows at most** per paste ([Paste design:101]). Split a bigger class.
6. **Header row** **[FIX]**: optional. If there is one it must name ID, first, last **in that order**, or the whole paste is refused. A first row with a blank or wrong ID is listed as a bad row (lane `pastedRosterModel.js:71-102`). Headings in another language show as a bad row ([parser-fixes note]).
7. Use a **laptop, not a phone**, and leave that screen open until it finishes. My reasoning: the table is wide, and leaving the screen stops the sending ([Paste design:143-147]).

### Each class
1. Check the class exists and is active (the button is greyed out without one; lane `SignInAccess.jsx:332`). The purge leaves classes in place ([Break:66]).
2. Press **Paste a list…**, **choose the class**, paste, press **Preview**. Nothing is sent yet.
3. **Check the column headed "First name" really holds first names**, and that the class is right.
4. Deal with every row that is not plain **Ready** (table below).
5. Press **Create … accounts…**, then **Confirm and create**. Rows go one at a time. "Stop after this row" is safe.

| The preview says | What to do |
|---|---|
| **Ready** | Nothing |
| Ready, plus "A student with this name is already in MathMaster (ID …)" **[FIX]** | Check whether it is the same child. If so, remove the row. Two real students can share a name |
| "Expected 3 columns, found …" | Fix the columns and paste again |
| "The District/SIS student ID must be 1 to 20 digits." / "Enter a first name." / "Enter a last name." / a message about the name | Fix that cell from the district record |
| "This ID appears more than once in the paste (lines …)" | None of them is sent. Keep the right one and preview again |
| "Already in this class." | Nothing; the student is there |
| "Already in MathMaster (…)" | Do not create it. Tell the integrator if the class shown is wrong |
| "Choose a class for the list." | Choose the class |
| Whole paste refused: header order **[FIX]**, or more than 200 rows | Reorder the columns, or split the list |

### After a run
| Result | What to do |
|---|---|
| **Created** | Nothing |
| **Refused** (with the server's reason) | **Never invent or change an ID to get it through.** Copy the reason and report it to the integrator |
| **Outcome unknown** | The account **may exist**. Close, press **Refresh**, look for the ID. If it is there, done. Only if it is not there, paste that row again ([Paste design:133-138]) |
| **Not sent** | Use "Copy rows not created" and paste them again |

Then: press **Close** (the list refreshes), and count the class on screen against your sheet. "Download failures (CSV)" holds student names and IDs, so keep it private and delete it when done (my reasoning).

### What the screen does NOT catch
- **The same child under a different ID.** Only the name warning **[FIX]** hints at it, and it does not block ([Audit row `ed688fdb5`]; [name-warning note]).
- A wrong ID that is still a valid, unused number, or a wrong class chosen (my reasoning).
- **A wrong row already created:** the pages' way back is `purge-students.mjs --district <first> --students-file <file>`, run by your agent ([Demo:200]). The app also has **Permanently delete** on the student's row, where you type `DELETE <id>` (`src/SignInAccess.jsx:544, 709`). That second route is my reading of the code. "Edit district ID" does **not** change the number the student signs in with (`functions/shared/studentDistrictId.mjs:1-20`).

---

## 3. Will the days be enough?

| | Earliest | Comfortable |
|---|---|---|
| Days from the start (after R1) to Mon 4 Jan | 12 (24 Dec to 4 Jan) | 8 (26 Dec to 4 Jan, without 31 Dec and 1 Jan) |
| Days with Paste a list (from R2) | 11 | 5 (29, 30 Dec; 2, 3, 4 Jan) |

My arithmetic. Release days are busy, so count them as half.

| Class | Students | Pastes (students ÷ 200, round up) | Minutes per paste (prepare, preview, run, check) | Total minutes |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| **Sum** | | | | |

**Not known:** how many students ("hundreds", [Demo:462]); how many classes; how long a row takes. No page measured it, and each row makes the server read the whole roster, so it may slow as the roster grows ([Paste design:101-102]). **Time your first paste and fill the table from it.** If it will not fit, tell the integrator that day.

---

## 4. Two cautions for the later rules release

The "rules" are the database's own locks. The new two-district rules are held as draft #880 ([Lead 00:10, 22 Dec]). They are not part of R1 to R3 unless #880 is merged.

1. **A small cost even while off:** once released, every request does **one extra billed read** of the on/off flag ([Lead:220]).
2. **Read the flag before releasing.** If it already says `true`, the district check is **enforced the moment the rules are released**, not when anyone runs the tool ([Lead:220]; [Jan:49]).

**Where they bite:** at the first release that carries these rules, planned for the evening of Monday 11 January ([Cal:82]). Rules go out with **whatever release comes next after they are merged** ([Steps:23]). So after the merge (planned Sunday 10, [Cal:81]), no other release should run first (my reasoning).

---

## 5. Q107: the weekly Path grades job

1. The job that sends weekly Path grades runs Mondays at 07:00 Chicago time ([Demo:208]).
2. On **Sunday 10 January 2027** the integrator asks you, by number, to run it once by hand against the **made-up class**. Say yes or no then.
3. On **Monday 11 January**, **before school**, read what the 07:00 run did.

Your yes to this plan was "Yes to Q111, Q112, Q113, Q107 and Q108" ([Dec:485]); the run itself is still asked on the day ([Lead:243]). If anything looks wrong on either day, tell the integrator before school starts.

---

## 6. If something goes wrong

| Step | The way back | Source |
|---|---|---|
| Backup | Changes nothing live | [Break:56] |
| Rehearsal | Copy only | [Cal:62] |
| Purge | Restore **both** the database export and the student sign-in accounts file (two commands, on your explicit yes). Without the second, Google-linked students come back on new accounts that deactivating does not reach. The real import of accounts is not proven | [Run:25-59] |
| District record | Delete the two records in the console | [Steps:261-266] |
| R1 | A release with the switches off; labels already written stay and are ignored. Then redo the labelling before R2 | [Steps:272-279], [Lead:290] |
| Settings copy, labelling | Delete the copies (never `policy`); `undo-district-backfill.mjs`, its own yes, only with labelling switched off | [Steps:281-288] |
| A mistaken student | See section 2 | |
| R2 | A release with them off. Records stay labelled | [Steps:290-297] |
| R3 | A release with it off | [Jan:44] |
| Account labelling | **None.** The labels stay; turning R2 off stops new ones | [Jan:45] |
| Nine-group labelling | `undo-district-backfill.mjs` | [Jan:46] |
| Any release, site broken | Roll back **only on your new yes, only if broken for users**; the release report names the steps | [Rel2:198-203] |

Dates that slip:
- **Purge later than Wed 23 Dec:** later than Mon 28 Dec, R1 to R3 move after the last class on Fri 8 Jan ([Demo:460]). Re-rostering would then not be done by 5 January, and the choice is yours: keep the fall's students into January, or start classes without rosters ([Demo:462]).
- **A release fault during 5 to 8 January:** the freeze page says have the previous commit's rollback ready ([Demo:308]). Call the integrator first.

---

## 7. Out-of-date rows on two older pages (listed, not edited)

### `2026-12-19-critical-path-to-the-demo-district.md`
| Row | Now | Recorded in |
|---|---|---|
| Live `33782fbd1`; `main` `a53a3ab0d` | Live `e281c2f33c48`; `main` `fadc4f06e` | [Lead 09:45, 21 Dec]; [Lead 00:10, 22 Dec] |
| Training about 28 Dec, demo about 25 Jan | Earliest 24 Dec and 15 Jan | [Dec:493], [Cal:131-151] |
| Every release waits 45 minutes | Said to be about half now; no page measures it | [Cal:39] |
| R1 is #830 | #830 closed; R1 is draft #869 | [Dec, Q97 entry] |
| Step 2, deactivation "not built" | Merged (#835) and live | [Cal section 5], [Lead 09:45] |
| Step 5, re-roster "after step 9" | May start after R1 and the record | [Lead:290] |
| Steps 9, 10, 12 "not cut" | Drafts #870, #871, #872 | [Dec, Q97 entry] |
| Step 10, indexes created by the next release | Likely created by the first release; their state is not recorded | [Cal:226-230] |
| Step 14, promotion "not cut" | Draft #880 | [Lead 00:10] |
| Step 16, guard "not on `main`" | Merged (#833) | `main` `c8ea21e04` |
| Steps 15, 16 "not cut" | Patches exist in lanes, not pull requests | [Lead 16:55 and 18:12, 21 Dec] |
| Step 19, people writer "no pull request" | On `main` (#838) | `main` `3b76ee2a7` |
| Company account "not yet answered" | Answered (Q103) | [Dec:493] |
| "Held or open" #824 to #831 | All merged except #830 | [Rel2:73] |
| Closing dates (rules week of 12 Jan, R5 19 Jan, R7 about 25 Jan) | Rules 11 Jan, R5 12 Jan, R7 14 Jan (earliest) | [Cal:131-151] |

### `2026-12-17-owner-steps-to-two-districts.md`
| Row | Now | Recorded in |
|---|---|---|
| Header: `main` `62d65bd54`, production `7a5d4732a` | See above | [Lead] |
| Step 2, VERIFY tool "not built" | `scripts/report-unverified-teacher-sign-ins.mjs` is on `main`; I did not check it is that tool | `main` |
| Step 7, #808 and #809 open | Merged | `main` `ab041bd72` |
| Step 9, first release to do | Done 18 Dec; a second on 21 Dec | [Lead 09:45] |
| Step 14, training from 28 Dec | Earliest 24 Dec | [Cal:64] |
| Steps 16, 18, 20, 25 "not cut" | Drafts #869 to #872 | [Dec, Q97 entry] |
| Step 19, after step 18; no paste switch | Start after R1; switch built, not merged | [Lead:290, 214] |
| Step 27, promotion "not cut" | Draft #880 | [Lead 00:10] |
| Step 28, `scopeJobWalks` | After a real school day (Q101); earliest 9 Jan | [Dec:497], [Cal:80] |
| Step 29, 19 Jan | 12 Jan (earliest) | [Cal:83] |
| Step 31, 25 Jan; writer "being re-cut" | 15 Jan; on `main` (#838) | [Cal:86] |
| Section 7, company account unanswered | Answered (Q103) | [Dec:493] |

---

## 8. What I could not settle (questions for the integrator)

1. Have the backup, the restore proof and the rehearsal (steps 1 and 2) been run? If not, what are the new dates?
2. The owner's operator prompt covers steps 10 to 12 and stops before the live purge ([Lead:379]). Where are the written steps for the live purge and for the R1, R2 and R3 releases? [Rel2] is for the second release only.
3. **Line 3 before R2.** [OQ:36] and [Cal:162] want lines 3, 12, 14 and 16 READY. [Break:99] says line 3 still names the nine groups after R2, and they cannot be labelled until R3. Which holds? As written, R2 could stall.
4. Is the calendar to be updated for re-rostering after R1? It still says after R2.
5. If the paste fixes are not audited and merged by R2, does R2 wait, or does the screen go out later (which day, given one release a day and the freeze)?
6. The name warning is a separate patch; its note says you have not been asked about it. Is it in?
7. The paste lane's "eight notes for the owner" are only in its session ([Lead:222]). They are not on this page. Please send them.
8. Does "no student signs in before R2" also cover the made-up training students from 24 December?
9. Labelling pace: go-ahead G3 says one collection a day ([Dec:58-61]); [Demo] says an hour or two ([Cal:247-250]). At one a day, R2 waits.
10. The January order releases the draft rules file ([Jan:49]); #880 removes that file (audit row `b7446438e`). Who rewrites the 11 January steps?
11. Q107: where is the command for the by-hand run? In the comfortable schedule R6 goes on 13 January ([Cal:119]), after both Q107 dates. Do they move?
12. May a rollback release run during the freeze?
13. R1 carries everything merged since the live code, including changed rules (#862), and the rebuilt Path course release if #879 has merged. Is publishing the Path release needed? It is a separate yes ([Dec, Q119/Q120 entry]).

---

## Source keys

| Key | Page (in `docs/` on `claude/district-platform-phase2` unless said) |
|---|---|
| [Cal] | `plans/2026-12-21-break-calendar.md` |
| [Lead] | `handoffs/district-platform-lead.md` (times are its State sections) |
| [Dec] / [OQ] | `commercial/owner-decisions.md` / `commercial/open-questions.md` |
| [Steps] | `plans/2026-12-17-owner-steps-to-two-districts.md` |
| [Jan] | `plans/2026-12-14-january-switch-order.md` |
| [Break] / [Run] | `plans/2026-12-12-fresh-start-break-plan.md` / `plans/2026-12-12-fresh-start-runbook-DRAFT.md` |
| [Demo] | `plans/2026-12-17-demo-district-before-january.md` |
| [Rel2] | `plans/2026-12-19-second-release-operator-plan.md` |
| [Paste design] | `plans/2026-12-17-pasted-list-rostering-design.md` (its header rule is replaced by [FIX]) |
| Paste code and notes | `claude/lane-pasted-list-switch-on` at `ebd0b8641`; notes in `plans/switch-ledger/notes/` |
| Audit rows | `handoffs/lanes/audit-four.md` on `claude/lane-audit-four` |
| Code line numbers | this branch, except `SignInAccess.jsx:332` and the pasted-list files (the paste lane) |
