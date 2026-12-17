# The demo district before January

**Date:** 2026-12-17. **For:** the owner. **By:** the demo-district-early lane, for the lead. **Status:** a plan, documents only. Nothing here has been run, built or released. Every step on production is the owner's, on his yes at the time.

**What it answers.** The owner, 2026-12-17: *"We are attempting to get everything up earlier so we are attempting to get the test/demo district up asap ... before January ... what is the timeline for this scenario and would it be safe to do so?"*

**Read for it** (spine `10af540b7`, `main` `dc69e97c5`): the break plan, its corrections and findings (KG numbers); the January switch order; the demo district design and its next steps; the go-ahead runbooks; `functions/shared/districtTenancy.mjs`; `scripts/district-readiness.mjs` and `scripts/lib/districtReadiness.mjs`; `scripts/lib/districtRecordWriter.mjs`; the creation functions in `functions/accountsFunctions.js` and `functions/classroomFunctions.js`; the two rehearsal suites; owner decisions 13, 40, 62, 68, 70, 71 and 72; the roles lane's plan (`037d27de9`) and the owner's-steps page (`f4ba6ffe7`).

---

## One page: the answer

**Can it be done before January?** Technically yes, just. Earliest **Monday 28 December**. Realistically **Friday 2 January**, and only if nothing has to be done twice. Everything hangs on one chain that has not started: the backup, proving it, rehearsing the purge on a copy, and the production purge on your yes. If any of it slips, the demo moves into the week of 5 January, and that week real classes are also running.

**Is it safe?** For a demo of **made-up people only**, yes, provided the order below is kept exactly. Three things must not be skipped to save time:
1. **Enforcement before the demo record.** The two-district security rules are turned on before the demo district's record is written (the F1 gap). This is an order, not a wait, so the empty platform does not remove it.
2. **The one-hour wait for sign-ins to refresh.** It sits between giving accounts their district label and the next backfill. Google sets this wait, not us.
3. **Nothing real in the demo district.** No real student, no real family contact, and no real student id, until a district has its own administrator. Today the one root administrator account is the only way to manage any district.

**What you give up by going early.** The January plan put about three weeks of real classes between the switches, so each one could be watched before the next went on. Going early, the first real classes on 5 January meet **every switch at once**. What stands in for those weeks:
- the demo district, used as the proving ground during the break;
- the readiness report before every step;
- one more rehearsal section, proposed below, run in the exact compressed order.

**What is not built that this needs.** Training teachers **cannot create classes themselves**. Creating a class and creating a student are root-administrator-only, and the root administrator puts everything into the first district (section 2). So the smallest demo needs **one new operator script**. It writes the demo district's training teachers, classes and spare student rows, carrying the demo district, the way a rostering connector would. It is not a server function, but it does need the audit.

**How much of your own time.** About **8 working days**:
- 6 releases;
- 2 rules deploys;
- about a dozen tool runs;
- every merge on your yes.

None of these releases or rules deploys has been done in production yet: no document records a `release-firebase --execute` or a rules deploy by you in December.

**What you must decide now** (section 5, each with a recommended default):
- the demo district's id and names;
- the domain and seats for training accounts;
- who gets them;
- whether the company-account precondition applies to a demo of made-up people. We recommend: not to the demo, yes to any real second district;
- the date.

---

## 1. The compressed order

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

| # | What | Who | Why it is needed | State today |
|---|---|---|---|---|
| 0a | **Slice N** on `main`: the browser carries its district, and its lists ask by district. The two switches ship off | Merge | January steps 2 and 5. `src/platform/district/browserCarriesDistrict.js` is not on `main` | Being cut on `claude/lane-slice-n` |
| 0b | **Slice X** on `main`: the two composite indexes in `firestore.indexes.json` | Merge | January step 5: "a list whose index is missing or still building fails" | Being cut by the rules lane |
| 0c | The spine's readiness and anchor fixes this order relies on, on `main`: `jobWalksReadiness` refusing `scopeJobWalks` without `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim`; the record writer's D2 refusal; C1 (a record under a student's row follows that row's classes) | Merge | Without them, readiness does not refuse the wrong order (January step 4a: "until it lands, check both by hand") | On the spine, **not on `main`** (checked: `git show origin/main:` of both files has neither) |
| 0d | **The demo people writer** (section 2, item 1) | A lane, then the audit, then a merge | Nothing else can put a teacher, class or student into the demo district | Not built |
| 0e | **Slice P stays unreleased** until C4 is fixed. Slice P is the weekly My Path goal; C4 of the real-shape sweep is that `recordWeeklyPathClassWeekGoals` stamps every class's goal as the first district's | Nobody | January step 8 ("deployed before the second district's record exists") | P is not on `main`. Nothing to do, unless P is released |

### The owner's days

| Day | Step | Who | What must be true first (cited) | How it is checked | Way back | How long, honestly |
|---|---|---|---|---|---|---|
| 1 | **1. What is live.** `node scripts/release-firebase.mjs --whats-live` | You | Nothing | It names the commit Hosting and the Functions run | Reads only | Minutes. **Forced:** the repository does not record what is live (`docs/reviews/2026-11-release-readiness.md:5`; the owner's-steps page, step 7: "Which rules are live now: not written down yet") |
| 1 | **2. The rules already merged** (#779, B #782, D #784, #796), then the first release, plan first | You, a rules deploy and a release | D "must be in force before any record is stamped (break step F)" (spine-to-main page, row D) | The release's own verify step (`platformBuildInfo` reports the commit). Sign in as a teacher and as a student | Deploy the previous rules file. Release the previous commit (the release report's rollback steps) | 2 to 3 hours. **Forced** (CI, then the deploy) |
| 1–2 | **3. Back up and prove it** (break plan A and B, steps 1–7) | You | Nothing | Counts in the scratch copy match production, collection by collection (step 6) | Changes nothing | Export and import: hours. **Forced** (Google's managed export) |
| 2 | **4. Rehearse the purge on the scratch copy** (break plan C, steps 8–11) | Tool | Step 3 | `--verify --plan <sha>` shows four lines PASS (step 10) | Scratch only | Half a day |
| 3 | **5. The production purge** (break plan D, steps 12–16). **Your explicit yes after the dry-run counts** (decision 68) | Tool | Steps 3 and 4. "The deletion learning the outside-ids lookup" is still open (break plan step 12). It matters only once something writes an outside id, and that switch is off and not in this order | Step 15: the completeness count at 0 for every student collection; `--verify` PASS | Restore from the export (step 16). **The only way back** | Half a day to a day |
| 4 | **6. The first district's record** (F 21): `node scripts/write-district-record.mjs`, dry run, then `--execute` | Tool | Rule D deployed (step 2) | The tool's receipt; readiness line 1 READY | The record changes nothing a district sees: "nothing reads it yet" (the tool's header) | Minutes |
| 4 | **7. Release R1: stamping** (F 22): `stampNewWrites`, `dualWriteDistrictSettings`, the creation-stamp trigger | Merge, then release | Step 6 | Readiness with `--expect dualWriteDistrictSettings=true` | A release with them off | 2 to 3 hours. **Forced** |
| 4 | **8. Copy the settings** (F 22a), **backfill teacher content** (F 23) | Tool | Step 7 live. The copy refuses until the record is the only one and active (KG9) | Readiness lines 3 and 4 READY, except the nine collections the browser rewrites whole (F 24) | `scripts/undo-district-backfill.mjs` | An hour or two. On an empty platform, only teacher content is left to label |
| 5 | **9. Release R2: the sign-in label and one district per request** (G 26): `issueDistrictClaim`, `requestDistrictFromAccount` | Merge, then release | **Before it:** readiness with `--expect requestDistrictFromAccount=true` reads line 14 READY (classes, class codes and staff records all carry a district; `scripts/lib/districtReadiness.mjs`, line 14). K2 is in the release (the January page) | G 27: a made-up class in the **first** district, end to end: PIN and Google sign-in, assign, answer, grade, a push to a test Classroom course | A release with them off. Records stay stamped, and nothing is harmed by it | 2 to 3 hours, then **overnight**: "let the scheduled jobs run for a day" (G 27). **Forced** by the jobs' own schedules |
| 6 | **10. Release R3: the browser carries its district** (January step 2) and **deploy the two indexes** | Merge, then release | R2 live, so new sign-ins carry the label | A teacher's new assignment and saved preference both carry `district` in the console | A release with it off | 2 to 3 hours. The indexes go now so they finish building before step 13 |
| 6 | **11. Give existing accounts the label** (January step 3): `node scripts/backfill-district-claims.mjs`, dry run, then `--execute` | Tool | R3 released. The tool refuses while `issueDistrictClaim` is off | Readiness with `--expect issueDistrictClaim=true`: line 6 READY (not rehearsed) | No undo tool. The labels stay | Minutes. Few accounts after the purge |
| 6 | **12. Wait one hour, then backfill the nine** (January step 4): `backfill-district.mjs --execute ... --browser-carries-district`, one collection a run | Tool | **One hour after step 11.** "Tokens refresh within the hour" (KG22). Too early, and a teacher's next save drops the district | Readiness line 3 READY for every collection | `scripts/undo-district-backfill.mjs` | **1 hour, forced by Google's sign-in tokens.** Does NOT fall away |
| 6 | **13. Release R4: the lists ask by district** (January step 5) | Merge, then release | Steps 11 and 12. Line 3 READY for `assignments`, `classes`, `grades` and `studentAssignmentOverrides`. Both indexes READY in `gcloud firestore indexes composite list`. Your wording for a student's "could not load" screen | A teacher, the administrator and a student each see the same classes and assignments as before | A release with it off | Hosting only, so shorter. **Index build: forced by Google** (minutes on small collections, but read READY, do not guess) |
| 6–7 | **14. A made-up class session in the first district** (replaces the "whole school day" of January step 4a) | You, with test accounts | Steps 10 to 13 live | Presence, a draft and a spotlight frame are written and carry the district. Next day: readiness line 11 at zero, and readiness with `--expect scopeJobWalks=true` | Nothing to undo | A class period, then **overnight**: line 11 counts a record "past its job's period" (`districtReadiness.mjs`, line 11), so it means nothing until that period has passed |
| 7 | **15. The two-district rules, then the flag** (January step 6). Deploy `firestore.rules.district-draft` and confirm it is what is deployed. Then `node scripts/set-district-rules-flag.mjs --project <project> --district <district> --readiness <report.json>`, dry run, then `--execute` | You (rules deploy), then Tool | Step 13 live, or under these rules teachers' lists show nothing. The tool refuses unless readiness lines 1, 3 and 6 are READY, from a report under 30 minutes old. **Read the flag first:** deploying the draft while the flag is already true starts enforcement at the deploy | Readiness with `--expect enforced=true`: line 7 READY (not rehearsed). A teacher creates an assignment, saves a preference and sees their lists. A student saves a draft | `set-district-rules-flag.mjs --turn-back --receipt <receipt>` turns the flag back at once. Then, if needed, redeploy the previous rules | Half a day. **How the draft file is deployed is not written down step by step:** the tool's own header says only "Deploy those first, and confirm them" (`scripts/set-district-rules-flag.mjs:33-34`). The lead should write that line before day 7 |
| 8 | **16. Release R5: the claim required and the jobs walk their own district** (January steps 7 and 4a): `claimRequired`, `scopeJobWalks` | Merge, then release | `claimRequired`: line 13 READY, and staff records without a district at zero (the January page, "Staff records before step 7"). `scopeJobWalks`: lines 9 and 11 READY, `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim` on (`jobWalksReadiness`) | The administrator, a returning teacher, a new teacher, a PIN student and a new Google student each sign in. Next day: work open at a section's close was submitted | A release with them off | 2 to 3 hours. Two switches in one release is **not rehearsed** in this pairing: see 3(f) |
| 8 | **17. Release R6: districts known from their records** (January step 8a): `knownDistrictsFromRecords` | Merge, then release | R5 live. With only the first district's record active, line 9 holds | Readiness for the first district is unchanged | A release with it off: the server then refuses the second district again | 2 to 3 hours |
| 8 | **18. The demo record.** Count again (`node scripts/backfill-district.mjs --count-all ...`): nothing without a district. Readiness for the first district with `--expect enforced=true`: line 7 READY. **Then** `node scripts/write-district-record.mjs --profile <demo file> --execute ... --completeness <file>`, status active, every feature off | Tool | **Enforcement is on** (the F1 gap). The writer refuses a second record unless a completeness report under 30 minutes old says nothing is left (KG15 (1)). It refuses an active second district while `stampNewWrites` is on and `requestDistrictFromAccount` off (D2). From now on, a backfill typed with `--district` is refused | Readiness for the demo district: lines 1, 2 and 8 READY (not rehearsed) | `mark-district-ended.mjs`, then its undo, or the record's own statuses. A record that is not active is refused sign-in | An hour. **The records are cached for about a minute per server** (`functions/lib/districtRecords.js`) |
| 8 | **19. The demo people** (the new script, section 2): training teachers' staff records, the demo classes, spare student rows with no credential | Tool (once built and audited) | Step 18 | Each training teacher signs in with Google and sees only their demo class. They issue a class code (`issueClassJoinCode` needs only a teacher). A trainee signs in as a spare student with the id and the code, and chooses a PIN | `purge-students.mjs --district <demo>` for the students. Staff records: not written down yet (section 2) | An hour |
| 8 | **20. Live Challenge in the demo district.** A training teacher hosts a game; trainees join as students | You and a trainee | Steps 16 to 19. The per-minute job runs for every active district only with `knownDistrictsFromRecords` on (the design, section 5, items 1 to 3) | Rounds close by themselves. In the console, the game's records carry the demo district, and the first district's open game is untouched | End the game | A game's length |

**The demo is open at the end of day 8.**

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

**Recommendation:** build only item 1 before the demo opens. Items 2 to 6 later, in that order. Items 7 and 8 belong to a real second district, not to the demo.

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

**Recommendation:** keep 5–9 January as a week in which no further switch changes. Have the previous commit's rollback ready to run.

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
| A district record | Its statuses, and `mark-district-ended.mjs` with its undo |
| The purge | **Only the export** |

**Guards:**
- do day 1 (the first release and rules deploy) before the purge, so the first-ever release is done while nothing else is changing;
- start every release with the plan, without `--execute`;
- run `--whats-live` first.

### (f) What the rehearsals do not prove in this order

1. **Enforcement before the second record.** The break rehearsal writes B's record before the flag tool runs (see (b)).
2. **The pairings of switches in one release:** `claimRequired` with `scopeJobWalks` (R5). The rehearsal's late-January set adds `knownDistrictsFromRecords` to five others. Our R5 and R6 sets are not the rehearsal's sets.
3. **`QUERIES_ASK_BY_DISTRICT` before enforcement, as releases.** RL4 turns it on and off after the flag. The order of steps 13 then 15 is not run as such.
4. **A trainee teacher of the second district issuing their own class code.** In the break rehearsal the administrator issues B's code (line 1573).
5. **A trainee choosing a PIN** on a spare row written by the new script.
6. **Live Challenge in the second district under the enforced draft rules with the lists asking by district.** RL1 runs under the 1568 set, before the flag tool.
7. **Line 11 after a deliberate made-up session** (step 14). The rehearsal stands "a day" in with back-dated records and reads readiness once.
8. **The demo people writer** itself: not built.
9. **Neither suite uses the demo seeder.**

**Proposed to the lead for the rehearsal lane:** one section, "The demo district before January". It starts right after the break rehearsal's purge and runs this page's steps 6 to 20 in order, with the switch sets exactly as released (R1 to R6). In particular:
- the flag tool **before** the demo record, and that order asserted;
- the demo people written by the new script's library;
- the demo teacher issuing their own code, and a spare-row student choosing a PIN;
- a whole Live Challenge game in the demo district under the draft rules, with `QUERIES_ASK_BY_DISTRICT` on;
- the first district's records byte for byte unchanged;
- line 11 judged after a session written by the app's own writers.

This lane does not write it. The exact steps are below.

#### The proposed rehearsal section, step by step (for the lead to hand to the rehearsal lane)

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
| 4 | R2: R1 + `{ issueDistrictClaim, requestDistrictFromAccount }`. A made-up class in the first district: administrator-made class, teacher-issued code, a PIN student and a Google student, an assignment answered and graded, one pass of every scheduled job | All served. Every new record carries the first district |
| 5 | R3: R2 with `BROWSER_CARRIES_DISTRICT` on. A teacher tab opened **before** R2 saves a preference; then the claims tool (dry run, `--execute`); then the token refresh (`getIdTokenResult(true)`, standing in for the hour); then the nine-collection backfill with `--browser-carries-district` | Before the refresh, the save drops the district (KG22, pinned). After it, readiness line 3 READY for every collection, and line 6 READY with `--expect issueDistrictClaim=true` |
| 6 | R4: R3 with `QUERIES_ASK_BY_DISTRICT` on, **still under the deployed rules** (not the draft) | A teacher, the administrator and a student each see the same classes and assignments as at step 4 |
| 7 | The made-up class runs a session with the app's own writers: presence, a draft, a spotlight frame. Then the dates are moved back past each job's period (as the suite already stands in for a day) | Each of the three records carries the district. Readiness line 11 READY with `--expect scopeJobWalks=true` |
| 8 | Load `firestore.rules.district-draft`. Then `set-district-rules-flag.mjs` with a fresh readiness report: dry run, then `--execute` | Readiness with `--expect enforced=true`: line 7 READY. The teacher creates an assignment, saves a preference and sees their lists. The student saves a draft |
| 9 | R5: R4 + `{ claimRequired, scopeJobWalks }` in **one** set | The administrator, a returning teacher, a new teacher, a PIN student and a new Google student each sign in. One pass of every scheduled job: the made-up class's open work at a section's close is submitted |
| 10 | R6: R5 + `{ knownDistrictsFromRecords }` | First-district readiness unchanged. Line 9 READY |
| 11 | **The F1 order, asserted.** The demo record is attempted **before** step 8 in a branch of the suite, or in a separate test: it must be refused by the record writer **or** by the people writer's guard 12. Then, after step 10: `backfill-district.mjs --count-all`, then `write-district-record.mjs --profile <demo file> --execute ... --completeness <file>`, active, every feature off, with `identity.allowedEmailDomains` holding the demo domain | Refused before enforcement; written after. Demo readiness: lines 1, 2 and 8 READY |
| 12 | The demo people, written by the people writer's library (once built): two training teachers, two classes, ten spare students | Every record carries the demo district. The first district is unchanged |
| 13 | A training teacher signs in. `listClasses`. They issue their own class code | Only their demo class is listed. The code is issued, carrying the demo district |
| 14 | A spare student signs in with the id and the code, choosing a PIN | Served. The token carries the demo district. The credential is a salted hash |
| 15 | The training teacher creates an assignment from the browser. The spare student answers it | Both records carry the demo district, written under the enforced draft rules with the lists asking by district |
| 16 | A whole Live Challenge game in the demo district (launch, join, three rounds, finish, recap) **while a first-district game is open**. One pass of the per-minute job with R6's set | The demo game's rounds close. Its records carry the demo district. The first district's game and records are unchanged |
| 17 | Cross-district checks: a first-district student is refused the demo game's invite. The first-district teacher's lists show nothing of the demo. The demo teacher's lists show nothing of the first district | All refused or absent |
| 18 | The undo: `purge-students.mjs --district <demo>` (plan, `--execute`, `--verify`); then the demo record ended, exported, its data purged, and the end mark undone | `--verify` all PASS. No demo record but the district record. The first district unchanged against step 1's copy |
| 19 | Each way back once: the flag tool's `--turn-back`; R6 to R1 each switched off in reverse | The first district's made-up class still works at each step |

---

## 4. The calendar

**Assumptions:**
- About **8 working days of yours**:
  - releases R1 to R6;
  - 2 rules deploys (the merged rules on day 1, the draft on day 7);
  - the backup and its proof;
  - the scratch and production purges;
  - about a dozen tool runs;
  - one made-up class session.
- At most two releases a day; each is 2 to 3 hours of your time.
- Slices N, X and the spine fixes (0a to 0c) merged by Friday 18 December. The earlier lane sessions are out of usage until Saturday 19 December (the handoff page).
- The demo people writer built, audited and merged by Wednesday 23 December.

**Earliest: Monday 28 December.**
- You work every day except 25 December, starting Friday 18 December.
- Days 1 to 5 (rules, backup, purge, stamping, the label) run 18 to 22 December.
- Day 6 (browser, claims, lists) is on 23 December, and day 7 (the rules and the flag) on 24 December.
- Days 6 to 7 overlap the writer's audit. Day 8 (R5, R6, the demo record and people, the game) waits for the writer.
- With every step passing the first time: 26 to 28 December.

**Realistic: Friday 2 January.**
- Weekdays only, and not 24, 25, 31 December or 1 January.
- Working days are 18, 21, 22, 23, 28, 29, 30 December and 2 January: eight days.
- No step needs doing twice.
- If one release fails or a readiness line needs another backfill, the demo slips into the week of **5 January**. Then the last switches and the demo meet the first real classes in the same week. If that happens, we recommend holding R5 and R6 and the demo until the end of that week.

**The single thing most likely to slip it:** the purge chain (steps 3 to 5): the export, proving it, the scratch rehearsal, then your yes on the counts. It has not started, and every later step waits on it, because decision 68 has separation finished on an empty platform. The demo people writer and its audit are second.

---

## 5. What you must decide now

| # | Decision | Recommended default |
|---|---|---|
| 1 | The demo district's id and names | `mathmaster-demo`, "MathMaster Demo District" (the harness's stand-ins) |
| 2 | The domain and seats for training accounts | A subdomain of yours, `demo.mathmasterlearning.org`, with Google seats (Workspace or Cloud Identity) you control. One per training teacher. Trainees "as students" need no seat: they use a spare id and a PIN |
| 3 | Who gets them | The teachers you name for training, a short list you keep privately (the design, section 3), plus your own test accounts. Nobody outside staff until a demo for a prospect |
| 4 | Does the company-account precondition (question 13) apply to a demo of made-up people? | **No, for the demo** on the conditions of 3(d). **Yes** for any real second district |
| 5 | The date | Aim for **2 January**. Allow the week of 5 January, with no switch changes during 5–9 January once real classes start |
| 6 | (Follows from 1 to 5) The demo people writer may be built and audited | Yes: no new server function |
