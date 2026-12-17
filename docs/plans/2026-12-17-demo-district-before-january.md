# The demo district before January

**Date:** 2026-12-17. **For:** the owner. **By:** the demo-district-early lane, for the lead. **Status:** a plan, documents only. Nothing here has been run, built or released. Every step on production is the owner's, on his yes at the time.

**What it answers.** The owner, 2026-12-17: *"We are attempting to get everything up earlier so we are attempting to get the test/demo district up asap ... before January ... what is the timeline for this scenario and would it be safe to do so?"*

**Read for it** (spine `10af540b7`, `main` `dc69e97c5`): the break plan, its corrections and findings (KG numbers); the January switch order; the demo district design and its next steps; the go-ahead runbooks; `functions/shared/districtTenancy.mjs`; `scripts/district-readiness.mjs` and `scripts/lib/districtReadiness.mjs`; `scripts/lib/districtRecordWriter.mjs`; the creation functions in `functions/accountsFunctions.js` and `functions/classroomFunctions.js`; the two rehearsal suites; owner decisions 13, 40, 62, 68, 70, 71 and 72; the roles lane's plan (`037d27de9`) and the owner's-steps page (`f4ba6ffe7`).

---

## One page: the answer, as three paths

**Revised 2026-12-17** after the audit's adversarial read (`docs/plans/2026-12-17-demo-district-early-adversarial-read.md` on `claude/lane-rostering-designs`, `9fe0ab982`). The audit's verdict: **safe with these changes; the order is right.** Each of its findings (D1 to D9) was checked in the code before being taken. Where this page changed because of one, the finding is named.

**The three paths at a glance** (in plain words; counts are of your own work)

| | **Path 1: the demo inside the first district** | **Path 2: a separate demo district before January** | **Path 3: Path 1 now, the separate district in January (recommended)** |
|---|---|---|---|
| **What you get** | Training classes of made-up students inside the real district. Teachers practise teaching, grading and Live Challenge; trainees practise being students. Not a second district | A real second district of made-up people, separate from the real one, before school returns | Path 1's training from late December. Then the real separate demo district in January, after the switches have met a week of real classes |
| **Earliest date** | Tue 22 December | Thu 31 December | Training Tue 22 December; separate district about Mon 25 January |
| **Realistic date** | **Mon 28 December** | **The week of 12 January** (so not before January) | **Mon 28 December** for training; about **Mon 25 January** for the separate district (`claimRequired` gets two or three school days first; Mon 18 January is a holiday) |
| **Your days in December** | About 4: one release, the backup and its proof, the purge rehearsal and the purge, then half a day of setup. Plus re-rostering | About 10: Path 1's first four, then six more of switches, rules and the demo itself. Plus re-rostering | About 7: Path 1's, plus about three of early switches. Plus re-rostering |
| **Releases / rules changes / tool runs in December** | 1 release (which carries the rules already merged) / 1 / about 8 (export, import, purge plan, run and check on the copy and on production) | 8 releases / 2 (the merged rules, then the two-district rules and their switch) / about 35 (record, settings copy, backfills one collection at a time, labels, readiness before each step, the switch tool, the demo record, the people writer) | 4 releases / 1 / about 20. In January: 4 more releases, the two-district rules and their switch, the demo record and the people writer |
| **The main risk** | Small. Made-up students sit inside the real district until removed. Training teachers' assignments stay behind. It proves nothing about two districts | Every safety switch meets real classes for the first time in the same week, after a December with no slack. Eleven pieces of work that are not yours must be finished first, and none has started | A switch put on in the break that misbehaves when classes return. Only the switches that refuse nobody are put on early, and each goes back with a release |

**The same in every path:** the backup, proving it, the production purge, and **re-rostering** the first district by hand. **The purge has not started and is not approved to run: it is planned, and runs only on your own yes after you have seen the dry-run counts.** Every path's date assumes that yes by the day in section 4 ("The latest day for your purge yes"). It is what is most likely to slip any path.

**Re-rostering the first district is a step in every path** (the audit's D2). The purge removes every fall student. Before 5 January, the administrator must create each student again, one at a time, in **Sign-in access → "Create student account"** (`src/SignInAccess.jsx:303`; the callable `createStudentAccount`). No bulk tool exists: the roster import is not built, and Google Classroom's roster link only attaches students to rows that already exist (`linkClassroomRosterBatch`, `functions/classroomFunctions.js:916`, behind `lmsSync`). For hundreds of students this is **days of the administrator's time**, and it is the one job in every path that no lane can do for you. Every re-rostered student signs in for the first time on 5 January.

**A proposal for you, not built (the audit's smallest remedy):** the administrator's Sign-in access screen takes a pasted list (id, first name, last name, class), shows exactly what it will create, and on your confirmation calls the **existing** `createStudentAccount` once per row, reporting each row's outcome. Every check the callable makes today (a real name, digits only, no id taken, an active class with a teacher) still applies row by row. **No new server function.** It is browser code under the first-load rule, so it would sit in a lazily loaded part of the admin screen.

**Path 3 is recommended**, the lead's proposal, tested in its section below. One point of disagreement with the lead's list of candidates: **the draft rules and the flag should NOT go on in the break.** Their failure is a refused save in a real class. The only reason to hurry them is a separate demo district, which Path 3 puts after the first school week anyway.

**Is it safe?**
- **Path 1** is as safe as today's platform: made-up classes inside the first district, created with the app's own screens.
- **Path 2** is safe for made-up people if the order is kept. But it puts every switch in front of real classes at once, after a calendar that has no slack.
- **Path 3** puts only switches whose failure does not refuse anyone in front of real classes, and keeps the rest to the January pace.

**What you must decide now** (section 5): which path; then, for Path 1 or 3, the training accounts and the made-up id range; for 2 or 3, the demo district's id, names and domain; and whether question 13's company account applies to a demo district of made-up people.

---

## Path 1: the demo inside the first district (the audit's D9)

**In plain words, first:** a training teacher inside the first district can read every real teacher's assignments and answer keys, as any teacher can today (the demo design, section 6, "Today, with every switch off"). So **Path 1 accounts go only to the district's own staff**, never to anyone outside it, such as a prospect or a visitor.

**Why it is allowed.**
- Decision 72: the demo "counts as the first or second district".
- Decision 70: "a made-up school inside the platform, with made-up names (approved)".
- Decision 62 has the demo become "its own district, built on district separation". Path 1 does that later, not now.

### What you do (no new tool, no switch, no rules deploy)

| # | Step | Where, in the app | Notes |
|---|---|---|---|
| P1.1 | The purge chain: back up, prove it, rehearse on a copy, then the production purge, only on your own yes after the dry-run counts, which is not given yet (break plan A to D) | Cloud Shell, the purge tool | First, so the purge's whole-district plan does not include the made-up students |
| P1.2 | **Re-roster the first district** (the box above) | Sign-in access → "Create student account" | Real students, real classes. Not part of the demo |
| P1.3 | Give each training teacher access | Sign-in access → "Teacher accounts" → "Grant teacher access" (`setTeacherAccess`) | Use made-up Google accounts on a domain you control, named for Path 1 only (for example `train-1@…`). **Do not reuse these addresses for a later demo district:** one account belongs to one district, and nothing moves it (`stampDistrict` refuses; the people writer's guard 11) |
| P1.4 | Create one or two training classes, each with a training teacher as its teacher | Classes → "Create class" (`saveClass`, `src/components/admin/ClassesAdmin.jsx:379`). Name each clearly, for example "TRAINING — not a real class" | Class content survives the purge; real teachers' classes are untouched |
| P1.5 | Create spare made-up students in those classes | Sign-in access → "Create student account". Each id from the made-up range (section 5), with made-up names | The callable refuses an id already on the roster, in any form (`accountsFunctions.js:942-960`). Ask whoever issues the first district's student ids to confirm the range is unused |
| P1.6 | The training teacher signs in, issues the class code, publishes an assignment, and hosts Live Challenge | The teacher's own screens | `issueClassJoinCode` needs only a teacher (`accountsFunctions.js:666`). Live Challenge is core, and works today with every switch off |
| P1.7 | A trainee "as a student" signs in with a spare id, the class code, and a PIN they choose | The sign-in page | No list of PINs anywhere (decision 71) |

### What trainees can and cannot do

- **Can:** everything a teacher of a class does: publish, grade, see results, run Live Challenge, spotlight, ask-the-teacher. As students: answer, play, earn rewards.
- **Cannot, and must not:**
  - see real classes. A teacher sees only their own classes through `listClasses`. But today's live rules let any teacher list every assignment and read every answer key (the demo design, section 6, "Today, with every switch off"). After the purge there is no student data to see, but real teachers' assignments and keys are visible to a training teacher, as they are to every teacher today;
  - link Google Classroom: a training class must never be linked to a course;
  - use family texts or the discipline form: there are no families or incidents for made-up students, and nobody should create any.
- **The administrator** sees the training classes beside the real ones. That is today's behaviour.

### Keeping made-up people apart from January's real rosters, and removing them

- **Apart:** made-up students sit only in the training classes. Their ids come from a range no real student has. Each class's teacher is a training account, so no real teacher's roster query (`grades where assignedTeacherEmail ==`) returns them.
- **Removed, students:** `scripts/purge-students.mjs --district <first> --class <training class id>` (the `--class` selector: `scripts/lib/studentPurge.mjs`, `studentsInScope`). Plan, then `--execute --plan <sha> --i-understand-this-deletes`, then `--verify`. This removes each made-up student's row, alias, credential, work, sign-ins and Live Challenge records, by the owner's deletion rule.
  - Before the first district's records carry a district (stamping off), the plan needs `--assume-current-district`. That flag is refused once a second district has a record (#800, D1 on `main`). So remove the made-up students **before** any second district's record exists, or after stamping, without the flag.
  - Like every purge, it asks for `--managed-export`.
  - **Proved?** The `--class` plan is proven in the break rehearsal ("a plan by class killed and resumed"), on a fall-shaped class, not on a training class. It is the same code path.
- **Removed, the class:** once it has no students, Classes → "Delete" (`setClassStatus` with `delete`, `accountsFunctions.js:1191-1215`: refused while any student remains, then the class is deleted and audited).
- **Removed, the training teachers:** Teacher accounts → revoke (`setTeacherAccess` with `active: false`): the account is disabled and its tokens revoked. **The staff record is kept, inactive.** No tool deletes a staff record.
- **NOT removed: what training teachers made.** Their assignments, answer keys and settings stay as teacher content of the first district. No tool removes one teacher's content. `purge-district-data.mjs` removes a whole district only. With the made-up students purged, these records hold no student data.
  - **What is needed** to remove them cleanly: a per-teacher content removal. Not built; it would need the audit.
  - **Or accept them:** they are inert teacher content of an inactive account.
  - **Recommended:** accept them, and keep training assignments few and clearly named.

### What Path 1 does not prove

- **Two districts.** Nothing here exercises stamping, the label, enforcement or a second record.
- **The demo as its own district** (decision 62's end state). That still comes, in January.
- It also adds a small amount of made-up data to the first district, which the backfill later labels as the first district's (correctly: it is the first district's until removed).

### Date, your days, 5 January

- **Date:** the purge chain decides it, and both dates assume your purge yes: on Mon 21 Dec for the earliest, by Wed 23 Dec for the realistic one. Neither yes is given. Earliest **Tuesday 22 December** (export 18 Dec, prove 19, scratch rehearsal 20, purge 21, setup 22), working the weekend. Realistic **Monday 28 December** (18, 21, 22, 23 for the chain, then setup).
- **Your days:**
  - the purge chain, 3 to 4 days;
  - re-rostering, days, whatever path;
  - setup, about half a day.
- **What could go wrong on 5 January:** only what today's code does, with re-rostered students signing in for the first time. Nothing new is switched on.

---

## Path 3: Path 1 now, the separate district after the first school week (recommended)

**The lead's proposal:** Path 1 for training before January. Over the break, on the empty platform, only switches whose failure cannot meet a real class unobserved and that January needs anyway. `claimRequired`, `scopeJobWalks`, `knownDistrictsFromRecords` and the separate demo record wait until the week of 12 January. Meanwhile the people writer is built and audited.

**Tested against the code, candidate by candidate:**

| Candidate | Safe to have on when classes return and re-roster on 5 January? | Why (cited) |
|---|---|---|
| **Day-1 rules deploy** (#779, B, D, #796, as merged) | **Yes, and needed first.** Through the release tool, in its own order (D6) | Rule D "must be in force before any record is stamped" (spine-to-main page, row D). What it refuses (a browser writing the shared question banks; a browser writing another district's value) is meant to be refused. Read the live rules first (D6) |
| **R1: stamping** (`stampNewWrites`, `dualWriteDistrictSettings`, the creation-stamp trigger) | **Yes.** Designed as a break step (break plan F 22) | It adds a field. Every trigger was run on a stamp-only write (`districtTenancy.mjs` header, item 2) |
| **R2: the label and one district per request** (`issueDistrictClaim`, `requestDistrictFromAccount`) | **Yes, with readiness line 14 READY before it.** Designed as a break step (G 26) | With one district, a request's district is the first district's. Its failure mode is a class, code or staff record without a district, refused or dropped from a list, and line 14 is exactly that check. Re-roster **after** R2, so every new row and first sign-in carries the label from its creation |
| **R3: the browser carries its district, plus the two indexes** | **Yes.** It adds a field to what the browser writes, from a token that has one, "never a guess" (`browserCarriesDistrict.js` header) | Nothing refuses a write without it while the rules are not enforced. KG22 (a stale tab drops the field) is mended by the backfill after the hour (January step 4) |
| **R4: the lists ask by district** | **Not in the break. In the first school week, before enforcement**, as January planned (step 5, "before 12 Jan") | Its only purpose is enforcement, and its failure is silent: a record without a district "silently" drops out of a list (`browserCarriesDistrict.js`, the second header). Five browser writes run before the token is read and go without a district (same header). With real classes, readiness line 3 for the four listed collections is the check, and it should be read after a school day, not before one |
| **The draft rules and the flag** | **Not in the break.** I disagree with the lead's list here | Its failure is a refused save during a real class: the first real traffic the draft rules ever see. The flag goes back at once (`--turn-back`), but only once someone notices. Path 3 defers the separate demo district, the only reason to hurry it. Keep January step 6, the week of 12 January |

**So, in the break (after the purge chain and Path 1's setup):** the day-1 rules deploy, R1, the settings copy and backfills, R2 (line 14 READY), re-rostering, then R3 with the indexes, the claims backfill, the hour, and the nine-collection backfill. These are steps 1 to 12 of Path 2's order, without step 13.

**In January:**

| When | What | Notes |
|---|---|---|
| Week of 5 Jan | No switch changes. Watch | The January page's step 1 |
| After the last class on Friday 8 Jan (or Saturday 9), after four school days (5 January is a Tuesday) | R4 (lists by district), with line 3 READY for the four collections | January step 5. **From the day R4 goes on until enforcement, readiness line 3 is read every school day** (E4): with R4 on, a record without a district silently drops out of a list (`browserCarriesDistrict.js`, second header), and the five browser writes that run before the token is read can still make one. Line 3 is the only thing that shows it before a teacher notices a missing assignment; any count above zero is backfilled that day |
| Week of 12 Jan | Draft rules, then the flag | January step 6 |
| Week of 12 Jan, midweek | `scopeJobWalks` alone (after line 11 READY over real school days) | January step 4a. `publishWeeklyPathGrades` (Mondays 07:00 Chicago, `functions/mathPathFunctions.js:1968-1969`) then first runs scoped on Monday 18 January (a holiday; it publishes the week of 12 January), with days of the other jobs scoped behind it (D2) |
| Tuesday 19 Jan (Monday 18 is a holiday) | `claimRequired` | January step 7. It gets two or three school days with real sign-ins before a second district exists (E3) |
| About Monday 25 Jan | `knownDistrictsFromRecords` (and `refuseInactiveDistrict`, D3, on your yes); the demo record after enforcement; the people writer; the demo opens | January step 8, a week early. The people writer is audited by then |

- **Date:** training from **28 December** (Path 1); the separate demo district about **25 January**.
- **Your days in the break:** the purge chain, re-rostering, about 3 days of switches (days 1, 4, 5 and 6 of Path 2's table).
- **What could go wrong on 5 January:**
  - a re-rostered student's first sign-in under the label (R2): the break rehearsal proves this for PIN and Google students (G 27);
  - a stale tab dropping a field (mended by backfill, refuses nothing);
  - the stamp trigger's billed call per new question (slice J).

  None of them refuses a save.
- **What it proves:** January's order at January's pace, with a week of real use before enforcement. Two districts follow about 25 January, with the people writer audited and the rehearsal section run.
- **Where the training teachers go when the demo district opens:** Path 1's training addresses stay in the first district (P1.3). The demo district gets its own, from the demo domain.

---

## Path 2: the separate demo district before January

The rest of this page, sections 1 to 5, is Path 2 as first written, corrected by the audit's findings D1 to D8.
- **Its realistic date is the week of 12 January, not 2 January.** The blocking work (section 1, "Before day 1") is at least eleven pieces, none started.
- **The condition stands** (D2): no switch changes while classes are in session, Tuesday 5 to Friday 8 January; R4 goes on after the last class on Friday 8 (or on Saturday 9). If day 9 is not done by Monday 4 January, R5 to R7 and the demo wait until the week of 12 January.
- **Earliest: Thursday 31 December**, only if every piece is merged by 28 December and every step passes the first time.
- **Your days:** about 9 (the releases now number seven, D8), plus the purge chain and re-rostering.
- **What could go wrong on 5 January:** every switch meets real classes at once (3(a)). Then, on Monday 11 January, `publishWeeklyPathGrades` runs scoped for the first time over a real week (D2).
- **What it proves:** two districts, before January.

---

## 1. Path 2: the compressed order

**How to read the table**

- **Who:**
  - **You**: your own hands, in a console or Cloud Shell.
  - **Merge**: a merge to `main` on your yes.
  - **Release**: `node scripts/release-firebase.mjs` (the plan), then `--execute`.
  - **Tool**: a script run, dry run first.
- **"Readiness"** means `node scripts/district-readiness.mjs --district <district> --project <project>`, run from a clean checkout of the commit just released, with `--expect` for each switch the step turned on (the January page, "How to read this page"). It judges the switches of the checkout it is run from, not what is deployed (KG11).
- **Every switch flip is a merge, then a release.** Only a clean checkout of current `main` that has passed CI can be deployed (AGENTS.md, "Deploy"; `scripts/check-deploy-provenance.mjs`). After each merge, `main`'s CI takes about 45 minutes. A change to `functions/shared/districtTenancy.mjs` is read by nearly every function. Its release will probably redeploy the whole set of functions: about 81 minutes for all 267 (the switch ledger's "Function runtime options" row). The release plan prints the real list before anything is deployed.
- **Two kinds of wait.**
  - **Forced** waits are set by the code or by Google. They stay.
  - **Watching** waits were added in January so real classes could be watched between steps. They fall away on an empty platform with no class in session.

### Before day 1: work that is not yours, but blocks you

At least eleven pieces, none started (D1). **Your days 4 to 8 start when they are merged, not on 18 December.** Days 1 to 3 (the rules, the backup, and the purge, which waits for your yes) do not wait for them.

| # | What | Who | Why it is needed | State today |
|---|---|---|---|---|
| 0a | **Slice N** on `main`: the browser carries its district, and its lists ask by district. The two switches ship off | Merge | January steps 2 and 5. `src/platform/district/browserCarriesDistrict.js` is not on `main` | Being cut on `claude/lane-slice-n` |
| 0b | **The two composite indexes** in `firestore.indexes.json` | Merge (with 0a) | January step 5: "a list whose index is missing or still building fails" | **Slice X no longer exists:** its two indexes are inside slice N (both readers TAKE; awaiting your yes) (E1) |
| 0c | The spine's `jobWalksReadiness` refusing `scopeJobWalks` without `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim`, on `main` | Merge | Without it, readiness does not refuse the wrong order (January step 4a: "until it lands, check both by hand") | On the spine only (the audit counted 0 mentions on `main`). The audit found everything else the order runs already on `main`; my first version also listed D2 and C1 here, and that check was too narrow (D8) |
| 0d | **The demo people writer** (section 2, item 1; design: `2026-12-17-demo-people-writer-design.md`), with its way back written and rehearsed **before** it is run (D7) | A lane, then the audit, then a merge, after your yes to build it | Nothing else can put a teacher, class or student into the demo district | Designed, not built. Day: by 28 Dec at the earliest |
| 0f–0l | **Seven switch-on pull requests, R1 to R7** (D1, D8): R1 `stampNewWrites` + `dualWriteDistrictSettings`; R2 `issueDistrictClaim` + `requestDistrictFromAccount`; R3 `BROWSER_CARRIES_DISTRICT`; R4 `QUERIES_ASK_BY_DISTRICT`; R5 `claimRequired`; R6 `scopeJobWalks`; R7 `knownDistrictsFromRecords` (+ `refuseInactiveDistrict` on your yes, D3). Each changes the tests that pin the switch off by name (`tests/platform/districtStamping.test.mjs:55-62` holds every tenancy switch off; `districtSignInClaims.test.mjs:47` calls the label "the owner's go-ahead, in a change of its own"; `browserCarriesDistrict.test.mjs` and `queriesAskByDistrict.test.mjs` for R3 and R4), the switch ledger's rows, and for R3 and R4 the first-load budget | A lane each (the switches lane), the gate, the audit's read, then a merge on your yes | One per release | **None cut.** Owner: the lead assigns. Day: R1 and R2 by 21 Dec; R3, R4 by 22 Dec; R5 to R7 by 28 Dec |
| 0m | **The rehearsal section in this order** (3(f), the numbered steps): written and green | The rehearsal lane | It is one of the three things that stand in for the January weeks (3(a)); without it, the old rehearsal proves a different order (D5) | Not written. Day: by 28 Dec |
| 0n | **The way to deploy the draft rules file**, written step by step (D6; `scripts/set-district-rules-flag.mjs:33-34` says only "Deploy those first") | The lead | Day 7 | Not written. Day: by 23 Dec |
| 0e | **Slice P stays unreleased** until C4 is fixed. Slice P is the weekly My Path goal; C4 of the real-shape sweep is that `recordWeeklyPathClassWeekGoals` stamps every class's goal as the first district's | Nobody | January step 8 ("deployed before the second district's record exists") | P is not on `main`. Nothing to do, unless P is released |

### The owner's days

| Day | Step | Who | What must be true first (cited) | How it is checked | Way back | How long, honestly |
|---|---|---|---|---|---|---|
| 1 | **1. What is live.** `node scripts/release-firebase.mjs --whats-live`, and **read the deployed rules** in the Firebase console's Firestore rules page, comparing them with `main`'s `firestore.rules` (D6) | You | Nothing | It names the commit Hosting and the Functions run. The rules difference is known and written down before step 2 | Reads only | Minutes. **Forced:** the repository does not record what is live (`docs/reviews/2026-11-release-readiness.md:5`; the owner's-steps page, step 7: "Which rules are live now: not written down yet") |
| 1 | **2. The first release, plan first, with the rules already merged** (#779, B #782, D #784, #796) deployed **by the release tool in its own order** (functions, then path-admin, then rules, then Hosting: AGENTS.md, "One command for a whole release"), not rules first (D6). **Outside class hours:** 18 December may still be a school day | You, a release | D "must be in force before any record is stamped (break step F)" (spine-to-main page, row D) | The release's own verify step (`platformBuildInfo` reports the commit). Sign in as a teacher and as a student | Deploy the previous rules file. Release the previous commit (the release report's rollback steps) | 2 to 3 hours. **Forced** (CI, then the deploy) |
| 1–2 | **3. Back up and prove it** (break plan A and B, steps 1–7) | You | Nothing | Counts in the scratch copy match production, collection by collection (step 6) | Changes nothing | Export and import: hours. **Forced** (Google's managed export) |
| 2 | **4. Rehearse the purge on the scratch copy** (break plan C, steps 8–11) | Tool | Step 3 | `--verify --plan <sha>` shows four lines PASS (step 10) | Scratch only | Half a day |
| 3 | **5. The production purge** (break plan D, steps 12–16). **Your explicit yes after the dry-run counts** (decision 68) | Tool | Steps 3 and 4. "The deletion learning the outside-ids lookup" is still open (break plan step 12). It matters only once something writes an outside id, and that switch is off and not in this order | Step 15: the completeness count at 0 for every student collection; `--verify` PASS | Restore from the export (step 16). **The only way back** | Half a day to a day |
| 4 | **6. The first district's record** (F 21): `node scripts/write-district-record.mjs`, dry run, then `--execute` | Tool | Rule D deployed (step 2) | The tool's receipt; readiness line 1 READY | The record changes nothing a district sees: "nothing reads it yet" (the tool's header) | Minutes |
| 4 | **7. Release R1: stamping** (F 22): `stampNewWrites`, `dualWriteDistrictSettings`, the creation-stamp trigger | Merge, then release | Step 6 | Readiness with `--expect dualWriteDistrictSettings=true` | A release with them off | 2 to 3 hours. **Forced** |
| 4 | **8. Copy the settings** (F 22a), **backfill teacher content** (F 23) | Tool | Step 7 live. The copy refuses until the record is the only one and active (KG9) | Readiness lines 3 and 4 READY, except the nine collections the browser rewrites whole (F 24) | `scripts/undo-district-backfill.mjs` | An hour or two. On an empty platform, only teacher content is left to label |
| 5 | **9. Release R2: the sign-in label and one district per request** (G 26): `issueDistrictClaim`, `requestDistrictFromAccount` | Merge, then release | **Before it:** readiness with `--expect requestDistrictFromAccount=true` reads line 14 READY (classes, class codes and staff records all carry a district; `scripts/lib/districtReadiness.mjs`, line 14). K2 is in the release (the January page) | G 27: a made-up class in the **first** district, end to end: PIN and Google sign-in, assign, answer, grade, a push to a test Classroom course | A release with them off. Records stay stamped, and nothing is harmed by it | 2 to 3 hours, then **overnight**: "let the scheduled jobs run for a day" (G 27). **Forced** by the jobs' own schedules |
| 5 onward | **9a. Re-roster the first district** (D2): every real student, in Sign-in access → "Create student account" (`createStudentAccount`), one at a time. After R2, so each row is stamped at creation and each first sign-in carries the label. Before step 18, which needs "nothing without a district". Then a made-up class of a real class's size signs in first | You (the administrator) | R2 live; line 14 READY | Readiness line 3 READY for `grades` and `studentAliases`; the made-up class's sign-ins all served | `purge-students.mjs --district <first> --students-file <file>` for a mistaken row | **Days**, by hand: no bulk tool exists (the roster import is not built) |
| 6 | **10. Release R3: the browser carries its district** (January step 2) and **deploy the two indexes** | Merge, then release | R2 live, so new sign-ins carry the label | A teacher's new assignment and saved preference both carry `district` in the console | A release with it off | 2 to 3 hours. The indexes go now so they finish building before step 13 |
| 6 | **11. Give existing accounts the label** (January step 3): `node scripts/backfill-district-claims.mjs`, dry run, then `--execute` | Tool | R3 released. The tool refuses while `issueDistrictClaim` is off | Readiness with `--expect issueDistrictClaim=true`: line 6 READY (not rehearsed) | No undo tool. The labels stay | Minutes. Few accounts after the purge |
| 6 | **12. Wait one hour, then backfill the nine** (January step 4): `backfill-district.mjs --execute ... --browser-carries-district`, one collection a run | Tool | **One hour after step 11.** "Tokens refresh within the hour" (KG22). Too early, and a teacher's next save drops the district | Readiness line 3 READY for every collection | `scripts/undo-district-backfill.mjs` | **1 hour, forced by Google's sign-in tokens.** Does NOT fall away |
| 6 | **13. Release R4: the lists ask by district** (January step 5) | Merge, then release | Steps 11 and 12. Line 3 READY for `assignments`, `classes`, `grades` and `studentAssignmentOverrides`. Both indexes READY in `gcloud firestore indexes composite list`. Your wording for a student's "could not load" screen | A teacher, the administrator and a student each see the same classes and assignments as before | A release with it off | Hosting only, so shorter. **Index build: forced by Google** (minutes on small collections, but read READY, do not guess) |
| 6–7 | **14. A made-up class session in the first district** (replaces the "whole school day" of January step 4a) | You, with test accounts | Steps 10 to 13 live | Presence, a draft and a spotlight frame are written and carry the district. Next day: readiness line 11 at zero, and readiness with `--expect scopeJobWalks=true` | Nothing to undo | A class period, then **overnight**: line 11 counts a record "past its job's period" (`districtReadiness.mjs`, line 11), so it means nothing until that period has passed |
| 7 | **15. The two-district rules, then the flag** (January step 6). Deploy `firestore.rules.district-draft` and confirm it is what is deployed. Then `node scripts/set-district-rules-flag.mjs --project <project> --district <district> --readiness <report.json>`, dry run, then `--execute` | You (rules deploy), then Tool | Step 13 live, or under these rules teachers' lists show nothing. The tool refuses unless readiness lines 1, 3 and 6 are READY, from a report under 30 minutes old. **Read the flag first:** deploying the draft while the flag is already true starts enforcement at the deploy. **At least an hour after step 11** (D8): a tab whose sign-in predates the label is refused under the enforced rules | Readiness with `--expect enforced=true`: line 7 READY (not rehearsed). A teacher creates an assignment, saves a preference and sees their lists. A student saves a draft | `set-district-rules-flag.mjs --turn-back --receipt <receipt>` turns the flag back at once. Then, if needed, redeploy the previous rules | Half a day. **How the draft file is deployed is not written down step by step:** the tool's own header says only "Deploy those first, and confirm them" (`scripts/set-district-rules-flag.mjs:33-34`). The lead should write that line before day 7 |
| 8 | **16. Release R5: the claim required** (January step 7): `claimRequired` | Merge, then release | Line 13 READY, and staff records without a district at zero (the January page, "Staff records before step 7") | The administrator, a returning teacher, a new teacher, a PIN student and a new Google student each sign in | A release with it off | 2 to 3 hours |
| 8 | **16a. Release R6: the jobs walk their own district** (January step 4a): `scopeJobWalks`. Split from R5 (D8): different preconditions, different failures | Merge, then release | Lines 9 and 11 READY; `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim` on (`jobWalksReadiness`). **`publishWeeklyPathGrades` runs only on Mondays at 07:00 Chicago** (`functions/mathPathFunctions.js:1968-1969`). 5 January 2027 is a **Tuesday**, so (a correction to the audit's D2) the job's first scoped run is Monday 4 January if R6 is live by then, over a break week with nothing to publish. Its first scoped run over a real school week is **Monday 11 January**. Either it is run once by hand against the made-up class before then, or that run is accepted as first seen on 11 January | Next day: work open at a section's close was submitted; presence expired | A release with it off | 2 to 3 hours |
| 9 | **17. Release R7: districts known from their records** (January step 8a): `knownDistrictsFromRecords`, and, **on your yes**, `refuseInactiveDistrict` (D3; its header asks for the current district's record checked active in the same release: readiness line 1 READY) | Merge, then release | R5 and R6 live. With only the first district's record active, line 9 holds | Readiness for the first district is unchanged | A release with it off: the server then refuses the second district again | 2 to 3 hours |
| 9 | **18. The demo record.** Count again (`node scripts/backfill-district.mjs --count-all ...`): nothing without a district. Readiness for the first district with `--expect enforced=true`: line 7 READY. **Then** `node scripts/write-district-record.mjs --profile <demo file> --execute ... --completeness <file>`, status active, every feature off | Tool | **Enforcement is on** (the F1 gap). **This order is yours to keep:** the record writer does not read the rules' flag, so it would write the record before enforcement too (the audit's R1; a proposed change is in 3(f)). The writer refuses a second record unless a completeness report under 30 minutes old says nothing is left (KG15 (1)). It refuses an active second district while `stampNewWrites` is on and `requestDistrictFromAccount` off (D2). From now on, a backfill typed with `--district` is refused | Readiness for the demo district: lines 1, 2 and 8 READY (not rehearsed) | **Corrected (D3):** ending or suspending the record does **not** stop its people signing in unless `refuseInactiveDistrict` is on. The two-district rehearsal measures it: "a district marked suspended: served today" (`twoDistrictRehearsal.rehearsal.mjs:741-745`). With that switch in R7, `mark-district-ended.mjs` stops sign-in. Without it, the way back is to remove the people: `purge-students.mjs --district <demo>` for students, and for staff records and classes the end mark, export and `purge-district-data.mjs` (the people writer's design, section 3) | An hour. **The records are cached for about a minute per server** (`functions/lib/districtRecords.js`) |
| 9 | **19. The demo people** (the new script, section 2): training teachers' staff records, the demo classes, spare student rows with no credential | Tool (once built and audited) | Step 18 | Each training teacher signs in with Google and sees only their demo class. They issue a class code (`issueClassJoinCode` needs only a teacher). A trainee signs in as a spare student with the id and the code, and chooses a PIN | `purge-students.mjs --district <demo>` for the students; staff records and classes by the end mark, export and data purge (the people writer's design, section 3), written and rehearsed before the writer is first run (D7) | An hour |
| 9 | **20. Live Challenge in the demo district.** A training teacher hosts a game; trainees join as students | You and a trainee | Steps 16 to 19. The per-minute job runs for every active district only with `knownDistrictsFromRecords` on (the design, section 5, items 1 to 3) | Rounds close by themselves. In the console, the game's records carry the demo district, and the first district's open game is untouched | End the game | A game's length |

**The demo is open at the end of day 9.**

**The demo district runs on the first district's settings (D4).** `readDistrictSettings` is off and is in no plan (the January page, "Not in January"). The settings copy refuses while a second record exists (step 8, KG9). So every reader of a shared settings document reads the first district's: the bell schedule (which shapes timers and the exit ticket), the grading switches, the family-messaging mode and the TEAMS notice switch. A training teacher sees the first district's bells. **Changing a setting "for the demo" changes it for the first district.** The demo's features are off, which keeps the outward ones (texts, TEAMS, discipline) quiet.

**After step 18, `purge-students --assume-current-district` is refused** for the first district (#800, D1 on `main`). Nothing in this order needs it then, because every row is stamped. The refusal is by design, not a fault (D8).

**Tell teachers to reload on 5 January (D2).** A tab open from before R3 writes without its district and lists without asking by district; after step 15 the rules refuse both. The app checks the served build (`src/platform/runtime/useBuildFreshness.js`). What a teacher sees then is not written down here: the lead should check it before the message to teachers.

### Which January waits fall away, and which do not

| Wait in the January plan | On an empty platform in the break | Why |
|---|---|---|
| Week of 5 January, "nothing new, watch real classes" | **Falls away.** The made-up class of G 27 (step 9) and the session of step 14 replace it | It existed to watch real use. There is none |
| G 27 "let the scheduled jobs run for a day" | **Stays (one night)** | Some jobs run only on their own schedule |
| One hour between the claims backfill and the nine collections (KG22) | **Stays** | Google sign-in tokens refresh within the hour. A tab opened before the label exists still writes without it |
| Line 11 at zero "for a whole **school** day" (step 4a) | **The school day falls away; one job period stays.** Step 14's made-up session must write presence, drafts and frames first | Those records are written only while classes run (January step 4a). An empty break counts zero and proves nothing, so the records must be made deliberately |
| Index build before step 5 | **Stays** (short) | Google builds indexes. The emulator does not check them (January page, "The indexes before step 5") |
| Week of 12 January (rules) | **Falls away** | A calendar slot, not a rule |
| Week of 19 January (claim required) | **Falls away.** Its precondition, line 13 READY, does not | Same |
| Late January (a second district) | **Falls away.** Its preconditions do not: enforcement before the record (F1), nothing without a district (KG15), D2, `classes` and `teacherDirectory` at zero (D6) | Same |
| ~45 minutes of `main` CI after each merge, before any deploy | **Stays** | `scripts/check-deploy-provenance.mjs` refuses otherwise |
| Readiness and completeness reports under 30 minutes old | **Stays** | The flag tool and the record writer refuse older ones |

---

## 2. What is not built, smallest first

**A correction to the brief.** The brief's smallest version was "training teachers given accounts, they create classes themselves, trainees join by class code". It does not work today:
- `saveClass` begins with `requireRootAdmin` (`functions/accountsFunctions.js:1107-1108`). So do `createStudentAccount` (`:843-844`) and `setTeacherAccess` (`:2074-2075`).
- A student's Google link "may never create the row" (`functions/classroomFunctions.js:334-339`). A student must already be on the roster.
- The root administrator's creations are stamped with the root administrator's district, the first one (KG15 (3); both rehearsals measure it: `twoDistrictRehearsal.rehearsal.mjs` 3c, `breakRehearsal.test.mjs` "late January").

So something must put the demo district's teachers, classes and students in place. Both rehearsals do it by writing them by hand "as a rostering connector would" (the January page, step 8(d)).

**The smallest version that meets decision 72 without the seeder:**
1. The demo record, written from a profile file, with every feature off (step 18). The `--profile` path exists today (gap 4).
2. **The demo people writer**: one operator script, new. It writes, with the operator's own credentials and carrying the demo district:
   - a staff record for each training teacher (`teacherDirectory/{email}`, active);
   - one or two demo classes (`classes/{id}`, with the training teacher as `teacherOfRecord`);
   - a set of spare student rows (`grades/{id}`) in those classes, with **no credential and no PIN** (decision 71).

   **Ids:** only made-up ids, from a range no real roster can use. The demo school uses 910000 and up (`tests/browser/teacherWorkflow/fixture.js`). A roster row's id is the document's key for the whole platform, so a made-up id equal to a real student's would collide.
3. Everything else is the app as it is:
   - the training teacher signs in with Google;
   - they issue the class code themselves (`issueClassJoinCode` needs only a teacher, `accountsFunctions.js:666-667`);
   - they create assignments in the browser and host Live Challenge;
   - a trainee "as a student" is handed one spare id and the code, and chooses their own PIN at first sign-in.

**What that still needs:** the script, the audit, a merge, and the dry-run / `--execute --plan` / receipt shape every operator tool has. **No new server function.** The break rehearsal shows a teacher and a PIN student written this way signing in, carrying the second district (lines 1565–1585 of the suite). What it does not show: a trainee teacher in that district issuing their own code, or a trainee choosing a PIN on a spare row. See 3(f).

**What the smallest version does without:**
- No banner. You tell trainees it is the demo.
- The browser still shows the first district's screens for TEAMS, family texts and discipline. The server refuses the calls behind them. Trainers must say "these are off here".
- No reset. `purge-students.mjs --district <demo>` clears students. Classes and staff records: the full reset of the design, section 2, has never been rehearsed.

| # | Not built | What it would take | New server function? | Audit? |
|---|---|---|---|---|
| 1 | **The demo people writer** (above) | A small script on the existing tool library: dry run, plan fingerprint, `--project` typed twice, operator named, receipt. Days, not weeks | No | **Yes**: an operator tool that writes production data; it grows the guard lists |
| 2 | The `demo: true` field on the district record | One field in `districtRecord.mjs`, "set when written, never changed". Tests for an old record without it (AGENTS.md, "District records") | No | Light |
| 3 | The banner "Demo district: made-up people" | A lazy chunk shown when the record says `demo: true`. Needs 2, and the browser to read the record (4) | No | Any first-load byte is a question to you |
| 4 | The browser reading the district's own switches (tenancy design, 5.1) | The switches come with the caller's district. Today the browser holds a copy of the first district's (`src/platform/district/districtProfile.js`) | Probably an existing callable grows; to be shown to you as a list if not | Yes |
| 5 | The seeder as an operator tool (`scripts/seed-demo-district.mjs`) | Promote the harness seeder (`tests/integration/demoDistrictSeed/`). Needs 6 and the roster import's explicit-district path | No (the design, section 8) | **Yes** |
| 6 | Signing made-up accounts in on a real project | Custom sign-in tokens minted by the operator's credentials, refused outside the demo district | No | **Yes**: it mints sign-ins on production |
| 7 | Creation functions taking the district explicitly (the roster import) | Changes to `saveClass`, `createStudentAccount`, `setTeacherAccess` | Changes existing ones | Yes |
| 8 | A district's own administrator, and appointing a district's first teacher through the app | The roles lane's plan: slice R (97 rules lines), steps 1–3; F1 to F8 are **new** server functions, for your yes. Step 3 alone is 2 to 3 weeks | **Yes**, F1–F8, not before your yes | Yes |
| 9 | The demo reset (design, section 2) | Every tool it calls is built. The sequence has never been rehearsed | No | Rehearsal |

**Recommendation:** build items 1 and 2 before the demo opens. The writer accepts only a record carrying `demo: true` (the audit's W1), so item 2 comes first. Items 2 to 6 later, in that order. Items 7 and 8 belong to a real second district, not to the demo.

---

## 3. Is it safe?

### (a) Every switch on within days, not weeks

**What the staging protected.** Each switch met real classes for about a week before the next one went on:
- KG22 (stale tokens) was found this way: a teacher's tab open across a release;
- J1 (drafts never finalized) was found this way too;
- line 11 needs real presence and drafts to mean anything.

On 5 January, real teachers and **newly re-rostered students** (the purge removes every fall student) meet every switch at once, including `claimRequired`. Every student's first sign-in will go through the KG14 fix points.

**What replaces the staging:**
1. **The rehearsals.** The break rehearsal starts from a purged database and runs every switch in this order (with the exceptions in (f)).
2. **Readiness before every step.** Its refusals are code, not memory.
3. **The made-up classes** of steps 9 and 14, in the first district.
4. **The demo district itself**, used by training teachers through the last days of the break, as the first real users.
5. **Every switch can go off** with a release, and the flag goes back at once with `--turn-back`.

**The honest residue:**
- A fault that only many real people find shows up on 5 January, not before.
- Every way back costs a release of 2 to 3 hours while classes are running.
- Any spell with switches off leaves records without a district, which must be backfilled again before the flag is used again (break plan step 30).

**Recommendation:** No switch changes while classes are in session, Tuesday 5 to Friday 8 January; R4 goes on after the last class on Friday 8 (or on Saturday 9). Have the previous commit's rollback ready to run.

### (b) The F1 gap

The rules do not yet keep `assignedClassIds` within the caller's district, and a create that leaves out `district` is stamped from its anchors (the January page, "The F1 gap"). So no record of a second district is written before enforcement.

**Guard:** step 18 comes after step 15, and readiness with `--expect enforced=true` must read line 7 READY first.

**The empty platform does not remove this.** The first district's teacher content (classes, assignments, answer keys) survives the purge.

**The break rehearsal does not prove this order.** It writes B's record with enforcement **off** and turns the flag on afterwards (`breakRehearsal.test.mjs` around lines 1377, 1535 and 1588–1600). See (f).

### (c) One root administrator for every district

- **What the code allows.** No code knows a district administrator: "Nothing in the code knows a district or school administrator" (the roles plan, line 167). The root administrator is the only account that can create classes or students, and its address counts as a teacher's everywhere (`isAuthorizedTeacher`).
- **What the screens show.** Once the checks are on, its browser sees only the district on its own sign-in (decision 40), which is the first district.
- **Who controls the account.** It sits in the first district's Google Workspace, so that district's IT can reset it (question 13).

**For made-up people this is acceptable.** Nothing in the demo district is anyone's private data.

**What must never go into the demo district until a district has its own administrator and the company account exists:**
- a real student, or a real student id;
- a real family contact (name, phone, email);
- a trainee's personal email. Training teachers use made-up accounts on the demo domain (design, section 3, option a);
- any real school's roster or grades;
- a Classroom course link. The `lmsSync` switch is off, but `linkGoogleAccount` and the two grade-sync triggers sit outside it (design, section 4).

### (d) "No second district without the company-owned master account"

Question 13's answer: "a company-owned account with a hardware key before any second district **signs**". The reason given: one customer's IT department reaching another customer's **student records**.

A demo of made-up people has no customer, signs nothing and holds no student records. **This is your call.**

**Question:** does question 13 apply to the demo district?

**Recommended:** no, for the demo, on two conditions:
- nothing in (c)'s list ever enters it;
- it never becomes a real district's home.

Question 13 applies unchanged to the first real second district. The roles plan has you creating the company account "by about 12 January", which still fits.

### (e) Releases and rules deploys never yet done in production

As far as the documents show, this order has you run, for the first time:
- `release-firebase --execute` for these switches;
- a rules deploy (#779, B, D);
- the draft rules;
- the flag tool.

| What | Way back |
|---|---|
| A release | Release the previous commit. The release report writes the rollback steps and a `resumeCommand` if it is cut off (AGENTS.md, "One command for a whole release"). One exception: a functions rollback past the grades split (#561) is not available, and the report says so |
| A rules deploy | Deploy the previous rules file |
| The flag | `--turn-back --receipt`, at once |
| A backfill | `undo-district-backfill.mjs` |
| The claims backfill | **No undo.** Turning the label off stops new ones |
| A district record | Its statuses, and `mark-district-ended.mjs` with its undo. **These stop sign-in only with `refuseInactiveDistrict` on (D3)**; without it, remove the people instead |
| The purge | **Only the export** |

**Guards:**
- do day 1 (the first release and rules deploy) before the purge, so the first-ever release is done while nothing else is changing;
- start every release with the plan, without `--execute`;
- run `--whats-live` first.

### (f) What the rehearsals do not prove in this order

1. **Enforcement before the second record.** The break rehearsal writes B's record before the flag tool runs (see (b)).
2. **The switch sets as released.** R5 and R6 are now separate releases (D8), but R7's set, and the rehearsal's late-January set (`knownDistrictsFromRecords` added to five others), are not the same sets.
3. **`QUERIES_ASK_BY_DISTRICT` before enforcement, as releases.** RL4 turns it on and off after the flag. The order of steps 13 then 15 is not run as such.
4. **A trainee teacher of the second district issuing their own class code.** In the break rehearsal the administrator issues B's code (line 1573).
5. **A trainee choosing a PIN** on a spare row written by the new script.
6. **Live Challenge in the second district under the enforced draft rules with the lists asking by district.** RL1 runs under the 1568 set, before the flag tool.
7. **Line 11 after a deliberate made-up session** (step 14). The rehearsal stands "a day" in with back-dated records and reads readiness once.
8. **The demo people writer** itself: not built.
9. **Neither suite uses the demo seeder.**
10. **The flag tool succeeding with one district's record** (D5). In the break rehearsal the tool is refused in "the week of 12" and succeeds only late, with two records and two readiness reports. This order has it succeed with one, after the claims backfill.
11. **A real Google sign-in from a second Workspace domain** (D5). Both rehearsals mint sign-ins. The first training teacher's sign-in is the first time a demo-domain account meets `resolveSignedInRole` with `claimRequired` on. Do it with one of your own accounts on the demo domain before inviting anyone.
12. **Ending or suspending the demo district** in this order's switch set (D3, D5).
13. **`publishWeeklyPathGrades` under scoped walks** (D2): it runs only on Mondays.

**Proposed to the lead for the rehearsal lane:** one section, "The demo district before January". It starts right after the break rehearsal's purge and runs this page's steps 6 to 20 in order, with the switch sets exactly as released (R1 to R7). In particular:
- the flag tool **before** the demo record, and that order asserted;
- the demo people written by the new script's library;
- the demo teacher issuing their own code, and a spare-row student choosing a PIN;
- a whole Live Challenge game in the demo district under the draft rules, with `QUERIES_ASK_BY_DISTRICT` on;
- the first district's records byte for byte unchanged;
- line 11 judged after a session written by the app's own writers.

This lane does not write it. The exact steps are below.

#### The proposed rehearsal section, step by step (for the lead to hand to the rehearsal lane)

**Revised after the audit (R1 to R4, `4db9ec13b`).**

**Name:** "The demo district before January".

**Where it starts:** after the break rehearsal's purge and its `--verify` (the database holds the first district's teacher content and the teacher's account, and no student).

**Rules for the section:**
- Each switch set is named whole, as `switches(set)` does.
- Every tool runs as a child process, as the suite's tools do.
- "Unchanged" means the first district's records compared byte for byte with a copy taken at the start.

| # | Step | Expected |
|---|---|---|
| 1 | Take the copy of every first-district record. Load the deployed rules (`firestore.rules`) | The copy is taken. No student in any student collection |
| 2 | `write-district-record.mjs` for the first district: dry run, then `--execute` | Readiness line 1 READY |
| 3 | R1: `{ stampNewWrites, dualWriteDistrictSettings }`. `copy-district-settings.mjs`: dry run, then `--execute`. The typed backfill of each teacher-content collection | Readiness with `--expect dualWriteDistrictSettings=true`: line 4 READY, line 3 READY except the nine collections the browser rewrites whole, line 14 READY |
| 4 | R2: R1 + `{ issueDistrictClaim, requestDistrictFromAccount }`. Then the re-rostering stand-in: the administrator creates a made-up class of thirty students through `createStudentAccount`, and each signs in for the first time. A made-up class in the first district: administrator-made class, teacher-issued code, a PIN student and a Google student, an assignment answered and graded, one pass of every scheduled job | All served. Every new record carries the first district |
| 4a | **The flag tool's refusal in this order (R3):** `set-district-rules-flag.mjs` with a fresh readiness report, dry run | Refused: accounts lack the label (line 6), and line 3 names the nine collections |
| 5 | R3: R2 with `BROWSER_CARRIES_DISTRICT` on. A teacher tab opened **before** R2 saves a preference; then the claims tool (dry run, `--execute`); then the token refresh (`getIdTokenResult(true)`, standing in for the hour); then the nine-collection backfill with `--browser-carries-district` | Before the refresh, the save drops the district (KG22, pinned). After it, readiness line 3 READY for every collection, and line 6 READY with `--expect issueDistrictClaim=true` |
| 6 | R4: R3 with `QUERIES_ASK_BY_DISTRICT` on, **still under the deployed rules** (not the draft) | A teacher, the administrator and a student each see the same classes and assignments as at step 4. **The emulator does not check indexes (R4):** the two composite indexes are proven only in production, at the page's step 13 |
| 7 | The made-up class runs a session with the app's own writers: presence, a draft, a spotlight frame. Then the dates are moved back past each job's period (as the suite already stands in for a day) | Each of the three records carries the district. Readiness with `--expect scopeJobWalks=true` reads **exactly** NOT READY on line 5 ("switch scopeJobWalks (this checkout)", since the checkout's switch is still off) and READY on line 11; the whole expected list is asserted, as G 29 does (R2) |
| 8 | Load `firestore.rules.district-draft`. Then `set-district-rules-flag.mjs` with a fresh readiness report, **with only the first district's record** (D5): dry run, then `--execute` | Readiness with `--expect enforced=true`: line 7 READY. The teacher creates an assignment, saves a preference and sees their lists. The student saves a draft |
| 9 | R5: R4 + `{ claimRequired }`. Then R6: R5 + `{ scopeJobWalks }` | After R5: the administrator, a returning teacher, a new teacher and a PIN student each sign in; a new Google student reaches the link screen (`needsLink: true`, R4). After R6: one pass of every scheduled job, `publishWeeklyPathGrades` included, run by hand: the made-up class's open work at a section's close is submitted |
| 10 | R7: R6 + `{ knownDistrictsFromRecords, refuseInactiveDistrict }` | First-district readiness unchanged. Line 1 and line 9 READY |
| 11 | **The F1 order (R1).** The **people writer** is run before step 8 (in a separate test from the same state): refused by its guard 12. **The district record's own order is procedure today:** the record writer never reads the rules' flag (`scripts/lib/districtRecordWriter.mjs`), so it would write the record before enforcement; the section does not assert otherwise. (A change to make it refuse is listed separately, below, as a proposal for the owner.) Then, after step 10: `backfill-district.mjs --count-all`, then `write-district-record.mjs --profile <demo file> --execute ... --completeness <file>`, active, every feature off, with `identity.allowedEmailDomains` holding the demo domain | Refused before enforcement; written after. Demo readiness: lines 1, 2 and 8 READY |
| 12 | The demo people, written by the people writer's library (once built): two training teachers, two classes, ten spare students | Every record carries the demo district. The first district is unchanged |
| 13 | A training teacher signs in. `listClasses`. They issue their own class code | Only their demo class is listed. The code is issued, carrying the demo district |
| 14 | A spare student signs in with the id and the code, choosing a PIN | Served. The token carries the demo district. The credential is a salted hash |
| 14a | **Re-rostering the first district after the demo exists (R3):** the first district's administrator creates a student whose id is just outside the made-up range, then one inside it | Outside: served, carrying the first district. Inside: refused as already taken (the callable's own words are asserted, so the operator knows how it reads) |
| 15 | The training teacher creates an assignment from the browser. The spare student answers it | Both records carry the demo district, written under the enforced draft rules with the lists asking by district |
| 16 | A whole Live Challenge game in the demo district (launch, join, three rounds, finish, recap) **while a first-district game is open**. One pass of the per-minute job with R7's set | The demo game's rounds close. Its records carry the demo district. The first district's game and records are unchanged |
| 16a | **One pass of every scheduled job with R7's set, after step 15 (R3)** | No first-district pass reads or writes a demo record, and no demo pass a first-district record (compared against copies taken before the pass) |
| 17 | Cross-district checks: a first-district student is refused the demo game's invite. The first-district teacher's lists show nothing of the demo. The demo teacher's lists show nothing of the first district. **The first district's administrator (R3, W4):** class list, accounts and sign-in screens, student search, audit log | All refused or absent, except what the code reads whole: the audit log (`listAdminAuditLog`, `accountsFunctions.js:2303-2309`) shows the people writer's entries, and the suite pins exactly that |
| 18 | The undo: `purge-students.mjs --district <demo>` (plan, `--execute`, `--verify`); then the demo record ended, exported, its data purged, and the end mark undone | `--verify` all PASS. No demo record but the district record, **and the training teachers' sign-in accounts, left on purpose** (R4). The first district unchanged against step 1's copy |
| 18a | The demo record suspended or ended (before step 18's purge, in a copy of the state), **with a training teacher still signed in** (R3) | With R7's set (`refuseInactiveDistrict` on), the teacher's next call and any new sign-in are refused at the wrapper and at sign-in; what an already-open tab can still write under the rules is measured and stated. The first district is served (D3) |
| 19 | Each way back once: the flag tool's `--turn-back`; R7 to R1 each switched off in reverse; then each switched on again | The first district's made-up class still works at each step. **After turning back on (R3):** the count of records written without a district during the spell off is asserted, and the flag tool refuses (line 3) until they are backfilled again |

**A proposed change for the owner, separate from the rehearsal (R1).** Today nothing but the operator keeps a second district's record from being written before enforcement: the F1 gap covers "its district record, classes, staff records or roster", and the record writer does not read the rules' flag. Proposed: **the record writer refuses a second active record while `platformFlags/districtTenancy` is not enforced.** It is a small change to an audited tool, for the owner's yes. This lane does not make it. If it is made, step 11 asserts the record writer's refusal too.

---

## 4. The calendar (revised after the audit)

**All three paths share one first chain:** the day-1 release with the merged rules (outside class hours), the export, proving it, the scratch rehearsal, and the production purge, which has not started and runs only on your yes after the dry-run counts. Earliest finish **Monday 21 December** (working the weekend), realistic **Wednesday 23 December**, each only if your yes comes that day. Re-rostering follows the purge in every path. It takes days of the administrator's time, and that time does not depend on the path.

| | Path 1 | Path 2 | Path 3 |
|---|---|---|---|
| **Date trainees sign in** | Earliest Tue 22 Dec; **realistic Mon 28 Dec** | Earliest **Thu 31 Dec**; **realistic: the week of 12 January** | Training **Mon 28 Dec** (Path 1); the separate demo district about **Mon 25 Jan** |
| **What it assumes** | Your purge yes by Wed 23 Dec, and the chain passing first time; training accounts exist on a domain you control | All eleven blocking pieces (section 1, 0a to 0n) merged by 28 Dec, every step passing first time, you working 28 Dec to 2 Jan, including 31 Dec | Path 1's; the break switches (R1 to R3) on 28 to 30 Dec; the January page's pace after 5 Jan, a week earlier at its end |
| **Your days in the break** | The chain (3 to 4) + setup (half a day) + re-rostering | The chain + about 6 more (days 4 to 9) + re-rostering. Seven releases and the draft rules, all first-time | The chain + about 3 more (days 4 to 6) + re-rostering |
| **Releases you run in the break** | 1 (day 1) | 8 (day 1, R1 to R7) + the draft rules | 4 (day 1, R1 to R3) |
| **The one thing most likely to slip it** | The purge chain | The eleven pieces of blocking work (D1), with the earlier lanes out of usage until 19 Dec | The purge chain |
| **What could go wrong on 5 January** | Only today's code, and first sign-ins of re-rostered students | Every switch at once; on 11 January, `publishWeeklyPathGrades`' first scoped run over a real week; stale tabs refused under enforcement | First sign-ins under the label (rehearsed, G 27); stale tabs dropping a field (mended by backfill; refuses nothing) |

**Why Path 2's realistic date is the week of 12 January.** The condition (D2) is: no switch changes while classes are in session, Tuesday 5 to Friday 8 January; R4 goes on after the last class on Friday 8 (or on Saturday 9). If day 9 (R7, the demo record, the people) is not done by Monday 4 January, the last day before classes,, it waits until the week of 12 January. On the honest count of the blocking work, it is not done by then.

---

**The latest day for your purge yes, without moving each path's realistic date.** It assumes the backup is proven and the copy rehearsed before you are asked, and that the purge runs the day you say yes.
- **Path 1** (training Mon 28 Dec): **Wed 23 Dec.**
- **Path 3** (training Mon 28 Dec; separate district about Mon 25 Jan): **Wed 23 Dec** for the training date. **Mon 28 Dec** for the break switches (R1 to R3, then re-rostering after R2, all before Tue 5 Jan). Later than that, R1 to R3 move after the last class on Fri 8 Jan, and the separate district slips about a week.
- **Path 2** (realistic the week of 12 Jan): **Mon 28 Dec**, for the same reason.
- **In every path, the hard limit is re-rostering:** every real student must be created again before classes on Tue 5 Jan, by hand, one at a time. That takes days, and the real number is not known here (hundreds of students). So the yes must come at least that many working days before Mon 4 Jan. If it comes later, the fall's students stay on the platform into January, or classes start without rosters. That choice is yours, and no path's switches can fix it.
- **Path 1 need not wait for the purge at all** (the lane's observation, added by the lead on 17 Dec; not yet read by the audit). The training classes can be set up before the purge; the purge's whole-district plan then removes the made-up students too, and they are created again afterwards. The cost: for those days the made-up students sit beside the fall's real students, inside training classes no real teacher teaches.

## 5. What you must decide now

| # | Decision | Recommended default |
|---|---|---|
| 0 | **Which path** | **Path 3**: Path 1 for training before January; R1 to R3 in the break; the separate demo district about 25 January |
| 1 | The demo district's id and names (Paths 2 and 3) | `mathmaster-demo`, "MathMaster Demo District" (the harness's stand-ins) |
| 2 | The domain and seats for training accounts | A subdomain of yours, `demo.mathmasterlearning.org`, with Google seats (Workspace or Cloud Identity) you control, one per training teacher. **Path 1's training addresses are never reused for the separate demo district** (one account, one district). Trainees "as students" need no seat: they use a spare id and a PIN |
| 3 | Who gets them | The teachers you name for training, a short list you keep privately (the design, section 3), plus your own test accounts. Nobody outside staff until a demo for a prospect |
| 4 | The made-up student id range (all paths) | A block confirmed unused by whoever issues the first district's student ids. A 9-digit block such as 900000000–900009999 (the people writer's design, section 5) |
| 5 | Does the company-account precondition (question 13) apply to a demo district of made-up people? (Paths 2 and 3) | **No, for the demo** on the conditions of 3(d). **Yes** for any real second district |
| 6 | `refuseInactiveDistrict` in R7, so ending the demo district stops its sign-ins (D3) | Yes, with readiness line 1 READY for the first district in the same release |
| 7 | The date | Path 3: training from 28 December; no switch changes while classes are in session, Tuesday 5 to Friday 8 January; R4 goes on after the last class on Friday 8 (or on Saturday 9); the separate demo district about 25 January |
| 8 | The demo people writer may be built and audited (Paths 2 and 3) | Yes: no new server function |
