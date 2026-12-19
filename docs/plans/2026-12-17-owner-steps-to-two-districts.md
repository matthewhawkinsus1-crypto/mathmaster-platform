# What only the owner can do, in order, to get from today to two districts (Path 3)

**Date:** Thursday 2026-12-17, refreshed after the owner's choices of the day. **For:** the owner. **Status:** a reading guide, not a go-ahead. Nothing here has been run, and this page changes no code, rule or workflow. Every step that touches production is the owner's own yes at the time.

**The facts this page is true for** (each read from the repository or the decisions page on 2026-12-17):
- `main` is `62d65bd54`. #804 to #807 are merged. #808 (the pasted-list screen, switched off) and #809 (the calculator tests) are open, with the owner's yes to merge each when its checks are green [Decisions, entries of 2026-12-17: "The owner's yes to merge #808 and #809"].
- **Production runs `7a5d4732a` (Release 12, #778), Hosting and functions.** That is the owner's own word, from his check at about 13:21 UTC. `main` is 103 commits ahead of it, none deployed [Decisions, "The join fix and slice A1 opened as #806 and #807 on the owner's words"]. Nothing since has been deployed.
- **Option A** is chosen for the real second district [Decisions, "Option A is chosen for the real second district"].
- **Path 3** is the plan for the demo: training inside the first district from Monday 28 December; the separate demo district about Monday 25 January [Decisions, "#805 merged on the owner's words", item (1)]. The decisions page records this as the lead's reading of his "Go with your recommendations", "a planning choice he can change".
- **The purge has not started and is not approved to run** [Decisions, "The purge is to be planned, not run"]. The latest day for his yes, for Path 3's training date, is Wednesday 23 December [Demo page, section 4, "The latest day for your purge yes"].
- The restroom pass design is approved and is being built. It is not on the road to two districts [Decisions, "The restroom pass design is approved by the owner"].

## How to read this page

- **Plain words.**
  - A **release** is the owner's deploy from Cloud Shell: `node scripts/release-firebase.mjs` (it prints the plan), then the same with `--execute` (it deploys) [AGENTS, "One command for a whole release"].
  - A **switch** is one line of code that is off today. Turning it on is a merge, then a release [Demo page, section 1, "How to read the table"].
  - The **rules** are the Firestore security rules. A merge changes nothing in production; the rules take effect only when the owner deploys them [PR plan, "For the owner"].
  - **Readiness** is a report run from a clean checkout of the commit just released: `node scripts/district-readiness.mjs --district <district> --project <project>` [January order, "How to read this page"].
  - A **backfill** adds the district label to records saved before labelling began [Labelling page, "What this is"].
- **Each step says:** *when* (a date, or "not before" and "not after"); *changes production?*; *can it be undone?*; *built?*; then what it is, what must be true first, what he does, and how he knows it worked. A step is marked **done** only where a document says he did it.
- **A step that is "not built"** names what is missing. The list is in section 4.
- **Rules ride the next release after they merge.** Slice R, A2a's rules block and the restroom pass blocks each reach production in the next release of anything, whichever comes first, not only at step 27. So at every release step: **read the plan; it lists `firestore:rules` if `main`'s rules changed** [lead's ruling and first audit, 2026-12-17; AGENTS, "One command for a whole release"].
- **Quotes.** Commands are copied as the named document gives them. Where no document gives one, the step says **not written down yet** and section 5 lists it.
- **Source key.** AGENTS = `AGENTS.md`. Break plan = `docs/plans/2026-12-12-fresh-start-break-plan.md`. January order = `docs/plans/2026-12-14-january-switch-order.md`. Go-ahead runbooks = `docs/plans/2026-12-10-district-go-ahead-runbooks.md`. DRAFT runbooks = `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`. Purge runbook = `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md`. PR plan = `docs/plans/2026-12-14-spine-to-main-pull-requests.md`. Decisions = `docs/commercial/owner-decisions.md`. Demo page = `docs/plans/2026-12-17-demo-district-before-january.md`. Path 3 runbook = `docs/plans/2026-12-17-path-3-training-step-runbook.md` on `claude/lane-demo-district-early` at `736c66182`. Live-build study = `docs/plans/2026-12-17-live-build-against-main-rules.md` on `claude/lane-rules-matrix` at `967d3ef52`. Promotion trial = `docs/plans/2026-12-17-rules-promotion-trial-cut.md` on `claude/lane-rules-matrix`. Rules deploy page = `docs/plans/2026-12-17-two-district-rules-deploy-and-what-is-live.md`. Roles plan = `docs/plans/2026-12-17-district-admin-build-plan.md` on `claude/lane-roles-district-admins`. Roles design = `docs/plans/2026-12-10-roles-and-staff-access-design.md`. Shared banks = `docs/plans/2026-12-13-shared-banks.md`. Deploy guide = `docs/DEPLOY_FROM_CLOUD_SHELL.md`. Labelling page = `docs/plans/2026-12-14-labelling-old-records-owner-page.md`. Address page = `docs/plans/2026-12-12-platform-address.md`. Handoff = `docs/handoffs/district-platform-lead.md`. December-steps rehearsal = `docs/plans/2026-12-19-december-steps-rehearsal.md`.

---

## 1. Can be done today, and nothing waits on engineering

All of these only read, or only name someone, unless the line says otherwise.

1. **Read the console's rules history** (the live-build study's step A). Read-only. Step 1 below.
2. **Check for password-sign-in teachers with an unverified address** (step B): wait for the read-only VERIFY tool. The only way written down today puts every password hash on his computer (step 2).
3. **Count `examQuestionBank`** in the console. Step 3.
4. **Read `platformFlags` → `assignmentReadScope` → `studentListScoped`.** Step 4.
5. **Name the person who may run a deletion, and the second person who reads the dry run.** Step 5.
6. **Agree the made-up student id block, and who gets the training accounts and on which domain.** Step 6. These are choices, and they change nothing in production.
7. **Add `app.mathmasterlearning.org` to the two sign-in consoles** (step 8). This one **changes production**: a mis-saved referrer restriction on the browser key stops every sign-in.
8. **The questionnaire looks** (database location, backups) and the other items in section 6.

Everything after these waits on the first release (step 9) or on the owner's yes at the time.

---

## 2. The road at a glance

| # | Step | When | Changes production? | Built? |
|---|---|---|---|---|
| 1 | Rules history in the console (check A) | today; before step 9 | no | yes |
| 2 | Unverified password teachers (check B) | today; before step 9 | no (the export writes a local file) | the read-only tool is **not built** |
| 3 | Count `examQuestionBank` | today; before step 9 | no | yes |
| 4 | Read the `studentListScoped` flag | today; before step 9 | no | yes |
| 5 | Name the deletion person | today; before step 13 | no | n/a |
| 6 | Id block, training accounts, who gets them | today; before 28 Dec | no | n/a |
| 7 | Merge #808 and #809 | his yes **already given**; the lead picks the moment | no | open |
| 8 | Add the new address in two consoles | today or the break | **yes** (console settings) | yes |
| 9 | **The first release, carrying the merged rules and the two indexes** | after steps 1 to 4 and CI green; outside class hours; not after step 14 | **yes** | yes |
| 10 | Backup (break A) | after step 9 | no | yes (console) |
| 11 | Restore test (break B) | after step 10 | no | yes |
| 12 | Purge rehearsal on the scratch copy (break C) | after step 11 | no (scratch only) | yes |
| 13 | **The production purge** (break D) | his yes **no later than Wed 23 Dec** for Path 3's date | **yes, no undo but the export** | yes; one open item |
| 14 | Training inside the first district | from **Mon 28 Dec**; removed before about 25 Jan | **yes** (made-up people in the first district) | yes (existing screens) |
| 15 | The first district's record (break F 21) | after steps 9 and 13; from about 28 Dec | **yes** | yes |
| 16 | R1: stamping release | after step 15; before 5 Jan | **yes** | switch change **not cut** |
| 17 | Settings copy and teacher-content backfill | after step 16 | **yes** | yes |
| 18 | R2: the sign-in label and one district per request | after step 17; line 14 READY first; before 5 Jan | **yes** | switch change **not cut** |
| 19 | **Re-roster the first district** | after step 18; **before Tue 5 Jan** | **yes** | by hand; the pasted-list screen is **not yet on** |
| 20 | R3: the browser carries its district | after step 19; before 5 Jan | **yes** | switch change **not cut** |
| 21 | Give existing accounts the label | after step 20 | **yes, no undo** | yes |
| 22 | One hour later: backfill the nine collections | at least an hour after step 21 | **yes** | yes |
| 23 | Tell teachers to reload | by Mon 4 Jan | no | n/a |
| 24 | No switch changes while classes are in session | **Tue 5 to Fri 8 Jan** | n/a | n/a |
| 25 | R4: the lists ask by district | **after the last class on Fri 8 Jan** (or Sat 9) | **yes** | switch change **not cut** |
| 26 | The company account and hardware key | **by about 12 Jan** | no (the account); the allow-list change is code | the code change is **not built** |
| 27 | The promotion slice, then the rules deploy and the flag | week of **12 Jan** | **yes** (two separate production changes) | the promotion slice is **not cut** |
| 28 | `scopeJobWalks` | midweek, week of 12 Jan | **yes** | switch change **not cut** |
| 29 | `claimRequired` | **Tue 19 Jan** (Mon 18 is a holiday) | **yes** | switch change **not cut** |
| 30 | Option A step 5: his own account becomes a district administrator | week of 19 Jan | **yes** | slices **not built** |
| 31 | The separate demo district | about **Mon 25 Jan** | **yes** | the people writer is **being re-cut** |
| 32 | The real second district | the week of **26 Jan**, with no slack | **yes** | several parts **not built** |
| 33 | Lawyer, agreement, insurance quote | before the real second district signs | no | n/a |
| 34 | Staff entry through the app (step 3 of the roles plan) | February | **yes** | **not built**; new server functions need his yes |

---

## 3. The steps

### Step 1. Read the console's rules history — *today; before step 9*

- **Changes production?** No. Reading only.
- **Can it be undone?** Nothing to undo. **Do not press Publish** in that editor: it replaces the live rules with whatever is in the box, with no checks [Live-build study, step A; Rules deploy page, Part 2].
- **Built?** Yes, it is the console.
- **What and why.** Production's Hosting and functions are `7a5d4732a`, by his own check. The rules are not covered by that check, and the repository cannot say which rules are live [Live-build study, "Step A"; Rules deploy page, Part 2, "What the repository cannot tell you today"].
- **What he does.** [Live-build study, step A]:
  1. Firebase console, the production project.
  2. **Firestore Database**, then the **Rules** tab.
  3. In the history beside the editor, the top entry is what is live. Read its date.
  4. In the live text, search for `function callerDistrict`: expected present (it came with #777, 12 December). Search for `function verifiedEmail`: expected absent (it came with #779).
- **How he knows it worked.** [Live-build study, step A]: a date of 12 December or later, `callerDistrict` present and `verifiedEmail` absent means the live rules are `7a5d4732a`'s and the study stands. If `callerDistrict` is absent, the first release also carries #777's rules and the rules lane measures from the commit the date points to. If `verifiedEmail` is present, newer rules are already live; compare the live text with `main`'s.
- **To be exact.** Copy the live text to a file outside the repository and `diff` it with `git show 7a5d4732a:firestore.rules` [Live-build study, step A].

### Step 2. Password-sign-in teachers with an unverified address — *today; before step 9*

- **Changes production?** No, not by reading. The one written way writes a local file.
- **Built?** The read-only tool is **not built**. It is the `VERIFY.patch` slice, being built; it would also count live sign-ins already carrying an administrator label [Handoff, "State, 14:40 UTC on 2026-12-17"; Live-build study, "Step B", "Proposed, not written"].
- **What and why.** Under `main`'s rules (#779) a teacher sign-in whose email is not verified sees empty rosters and permission errors. A Google sign-in is always verified. For a password account given a teacher role earlier and never verified, the code does not prove it [Live-build study, "Step B"].
- **What he does.** **The recommendation (the lead's, 2026-12-17): wait for the read-only VERIFY tool.** It prints only a count, and with a flag the addresses, and it is a small slice of its own [Live-build study, "Step B", "Proposed, not written"]. The console cannot show it.
  - **A named alternative, not recommended: `firebase auth:export <file>.json --project <project-id>`.** Say it plainly: **this puts every account's password hash, and every account's details, in a file on his own computer.** It reads production only. If he uses it: write it outside the repository, look for entries whose provider is `password` and whose `emailVerified` is `false` (a teacher role is in the custom claims in the same file), and delete the file afterwards [Live-build study, "Step B"].
- **Also, before the first release that carries slice R:** a read-only look for any live sign-in already carrying `districtAdmin`; the VERIFY tool is to count them [Handoff, "State, 14:40 UTC"; first audit, 2026-12-17].
- **If any is found, before step 9.** Best: that teacher signs in with Google using the same address. Or the address is marked verified through the Admin SDK, which **is a production write** and his decision. Or, for an account nobody uses, nothing [Live-build study, "Step B"].
- **How he knows it worked.** He has a count, or none found.

### Step 3. Count `examQuestionBank` — *today; before step 9*

- **Changes production?** No.
- **What and why.** Any teacher could read and rewrite exam answer keys there until the rules fix is deployed [Shared banks, "For the owner"].
- **What he does.** [Shared banks, "One look for you in production"]: "Open the collection `examQuestionBank` and count its documents. If there are any, note the newest by its timestamp field and whether it has `examTypes` and `responseFields` (an answer key)."
- **How he knows it worked.** He has a number, and if above zero, the newest timestamp and whether an answer key is there. "Nothing in the app has read or written it, so anything there was written straight from a browser under the old rule" [Shared banks].

### Step 4. Read the `studentListScoped` flag — *today; before step 9, and in any case before the lists ask by district (step 25)*

- **Changes production?** Reading, no. The remedy, if needed, **yes**.
- **What and why.** If it is off, "any signed-in student can still list every assignment" [Decisions, "What item 10's answer means"].
- **What he does.** "Firestore Database → Data → the collection `platformFlags` → the document `assignmentReadScope` → the field `studentListScoped`. Write down whether it says `true`, `false`, or is not there" [Decisions, "Still with you", item 10].
- **If it is false or missing.** Either the platform administrator switches it on from inside MathMaster ("Class-scoped assignment lists → Turn on", after a full school day with the new release; `setAssignmentReadScope`), or the student's list is changed to ask by district [Decisions, same; Deploy guide, the release block that ends "Open tabs from the previous release still list every assignment"].
- **Can it be undone?** The switch goes off from the same card, at once, with no deploy [Deploy guide, same block, "Rollback"].

### Step 5. Name the person who may run a deletion — *today; before step 13*

- **Changes production?** No. A name.
- **What and why.** "You, or one person you name, with a second person reading the trial run first. The tool records the name" [Decisions, question 4, answer]. The purge is the next deletion.
- **What he does.** Tell the lead the name, and the second reader. Where it is written: **not written down yet.**

### Step 6. The id block, and who gets training accounts — *today; before Mon 28 Dec*

- **Changes production?** No. Decisions.
- **What he decides** [Demo page, section 5; Path 3 runbook, "Before you start", B1 to B4]:
  - **B1.** The made-up student id block, agreed "with whoever issues the first district's student ids", for example 900000000 to 900009999. A made-up id a real student later needs would be refused at re-rostering.
  - **B2.** The training teachers' Google accounts exist on a domain he controls and are named for this step only (the page's own default: a subdomain of his such as `demo.mathmasterlearning.org`, one seat per training teacher). **These addresses are never reused for the separate demo district:** one account belongs to one district.
  - **B4.** A short private list of who gets a training account and which made-up id each trainee "as a student" is handed. No PIN is ever on it (decision 71).
  - **Later (Path 3):** the separate demo district's id and names. The recommended defaults are `mathmaster-demo` and "MathMaster Demo District" [Demo page, section 5, item 1].
- **Built?** Not asked of anyone to build.

### Step 7. Merge #808 and #809 — *his yes is given; the lead picks the moment*

- **Done:** "Merge 808 and 809 when green and you find optimal" (15:43 UTC today). #808 is the pasted-list screen, root administrator only, switch `PASTED_LIST_ROSTERING` off as shipped; #809 is tests only [Decisions, "The owner's yes to merge #808 and #809"].
- **Changes production?** No. Nothing is deployed by a merge.
- **What it means for the road.** After #808 merges, the pasted-list screen reaches production only at a release, and **works only when its own switch is turned on**, which is a separate yes. Until then re-rostering (step 19) is by hand [Demo page, section 1, row 9a].
- **A known limit, told to him:** `createStudentAccount` checks a taken ID by a read and then a batch write with no transaction. Closing that is a server change brought to him separately [Decisions, "The pasted-list screen opened as #808"].

### Step 8. Add the new address in two consoles — *today or in the break*

- **Changes production?** **Yes.** Two console settings. A mis-saved referrer restriction on the browser key stops every sign-in. Add the address; do not remove or retype the entries already there.
- **Can it be undone?** "the console additions stay and harm nothing" [Break plan, step 20]. How to remove them: **not written down yet.**
- **Built?** Console only.
- **What he does.** [Address page, "The owner's steps", 3 and 4]:
  - "**Firebase console → Authentication → Settings → Authorized domains:** add `app.mathmasterlearning.org`".
  - "**Google Cloud console → APIs & Services → Credentials → the browser key** in `src/firebaseApp.js`: if it has website (HTTP referrer) restrictions, add `app.mathmasterlearning.org/*`".
- **Decision 66 decided the whole address move for the winter break. Its steps ARE written, in the address page's "Phase 2: the owner's checklist" (B1 to B6, R1 to R3, A1 to A6), on the working branch; an earlier version of this page wrongly said they were not (it was written against an older copy of that page).** [Decisions, question 66: "Over the winter break: the new address is the main one, Google sign-in points at it, the server writes new links to it, the extensions are republished, and the old address keeps working."] **The phase 2 code is on the working branch (commit `db5de2a20`) and not on `main`**; the move needs it merged first, his yes, and no pull request for it is in the PR plan. The lead ordered an owner-ordered page, `docs/plans/2026-12-17-address-move-steps.md` (a draft, for the audit), which sequences those steps with who, when, production and undo. The two console additions above are the address page's B1 and B3. The rest is B2, B4, B5, B6 (republish the extensions, after the `.com` removal is released, decision 64), then R1 to R3 and A1 to A6. The release order there (Hosting first) is not used: `AGENTS.md`'s order stands (section 7, item 1). **A hard rule: the phase 2 code's pull request merges the day before its own release and not before step 9's release is out**, or step 9 carries the move by accident.

### Step 9. The first release — *after steps 1 to 4 and a green CI run; outside class hours; **done by about Mon 21 Dec**; not after step 14*

- **Changes production?** **Yes.** It replaces the live functions, the live rules and the web build, and creates two indexes.
- **Can it be undone?** The release writes "`release-reports/*.json` with the retry command and rollback steps ... each rollback step is runnable as written, or says it is not available (a functions rollback past the grades split, #561)" [AGENTS, "One command for a whole release"]. Hosting can go back alone: the rules and functions need not follow it [Live-build study, "The release's own minutes, and a rollback"]. Indexes stay; an added index changes no query [Live-build study, "What changed in the rules between the two commits"].
- **Built?** Yes. The tool is on `main`. The rules lane's study says "At the first release there is nothing to hold and no order to change", under two checks (steps 1 and 2) [Live-build study, "For the owner, in plain words"].
- **What it carries, from production's `7a5d4732a` to `main`:**
  - **Rules (five pull requests, one file):** #777's `districts` rule (already in production's commit), #779 (an unverified email decides nothing), #782 (no browser writes the shared question banks; the exam bank is closed to browsers), #784 (a browser writes `district` only as its own), #796 (a browser cannot write when a student joined a class) [Rules deploy page, Part 4; Live-build study, "What changed in the rules between the two commits"]. **Why each matters:** #779 closes a hole where an unverified email changed to a teacher's address would be treated as that teacher; #782 is "the widest exposure on the list" (any teacher could rewrite every student's Path questions); #784 "must be in force before any record is stamped" [PR plan, "What `main` should get first", 1, 3 and 4].
  - **Functions:** one added, `stampCreatedAskTeacherQuestion`, which "returns at once while its switches are off"; 267 become 268 [Live-build study, "The server functions"]. It costs "a billed call per new question" and does nothing until stamping is on [PR plan, "J"].
  - **Visible to teachers:** O (#795) fills the Student Matrix and Item Analysis from today's lessons [PR plan, "O"]. #806 (the Live Challenge join fix) too [Decisions, "#806 merged"].
  - **Indexes:** the two district list indexes (with slice N); "the first release after this merge creates two composite indexes in production" [Decisions, "#805 merged on the owner's words"].
  - **Switches:** all off as shipped. `PASTED_LIST_ROSTERING` and `ROLE_SWITCHES.issueRoleClaims` ship off [Decisions, #807 and #808 entries].
- **True first:**
  - Steps 1 to 4 done, and the readings acceptable. The rules lane found "no" for a live tab, with those checks [Live-build study].
  - "Only a clean checkout of current main that has passed CI is deployed" [AGENTS, "Deploy"]. `main`'s CI "takes about 45 minutes" after each merge [Demo page, section 1, "How to read the table"]. After #808 and #809 merge, wait for the run.
  - `node scripts/check-deploy-provenance.mjs` first.
  - **Outside class hours.** "18 December may still be a school day" [Demo page, section 1, day 1, step 2].
  - **The rules go in this release, in the tool's order, never alone:** indexes, functions, path-admin, rules, Hosting [AGENTS, "One command for a whole release"]. Never by the raw `firebase deploy ... --only firestore:rules`; `firebase.json` has no Firestore predeploy, so the raw command checks nothing [lead's ruling, 2026-12-17; Rules deploy page, "Step 6a"].
  - Time: a change to `functions/shared/districtTenancy.mjs` redeploys most functions: "about 81 minutes for all 267" [Demo page, section 1, "How to read the table"].
- **Why Mon 21 Dec.** Steps 10 to 12 take about three working days before his yes can be asked on Wed 23 Dec, and they run from this release's commit (the lead's ruling, 2026-12-17; first audit). Read the plan: it lists rules if `main`'s rules changed.
- **What he does.**
  ```
  node scripts/check-deploy-provenance.mjs
  node scripts/release-firebase.mjs            # the plan: what changed since the live build, and every command
  node scripts/release-firebase.mjs --execute  # deploy it (asks for the project id)
  ```
  [AGENTS, "One command for a whole release"; Demo page, day 1]. Read the plan before `--execute`. The Hosting step: "If Hosting times out, rerun only `npm run deploy:hosting`" [AGENTS, "Deploy"].
- **How he knows it worked.**
  - The tool's own finish line, `Release complete: firestore:indexes, functions, access:functions, functions:path-admin, firestore:rules, hosting.`, then `Functions verified: platformBuildInfo serves <commit>.` and `Browser access verified: ...`, and exit code 0 [`scripts/release-firebase.mjs`, its last lines; readiness page, section 5]. (The line `=== MathMaster production deploy completed ===` belongs to `scripts/deploy-v5-preproduction.sh`, which is not the release route; the release tool never prints it.) `node scripts/release-firebase.mjs --whats-live` names the commit Hosting and the Functions run [Deploy guide, "Which commit is live"].
  - A teacher and a student each sign in and everything is as it was [Go-ahead runbooks, "Step 12", "Check it worked"].
  - The console's rules history shows a new version at the deploy's time. Two tells in the live text: `classJoinedAtAbsentOnClientCreate` came with #796, `browserDistrictKeyAllowed` with #784 [Rules deploy page, Part 2].
  - Both new indexes show Enabled in the console, or the `gcloud firestore indexes composite list` command of the Deploy guide shows them READY [Deploy guide, the student-assignment-overrides release; January order, step 5]. Whether READY and Enabled are the same word in that output: **not written down yet.**
- **After it.** Teachers reload once. A tab still running the old build is refused only when it duplicates an assignment that carries a district, which happens only after stamping (step 16): "stamping is not turned on in the same release that first carries these rules" [Live-build study, "After stamping"]. Step 16 is a later release.

### Step 10. Back up — *after step 9; the purge chain's day 1* (break A)

**The purge chain (steps 10 to 13) runs from a clean checkout of exactly the released commit**, not from a `main` that has moved since [first audit, 2026-12-17; AGENTS, "Deploy"; Purge runbook, "The checkout"].

- **Changes production?** No. The export reads.
- **Built?** The console and `gcloud`.
- **What he does.** [Break plan, steps 1 to 3]: export the fall's usage numbers you want (counts only; **the command is not written down yet**); a full managed export of the database to a storage bucket, `gcloud firestore export gs://<bucket>/<folder> --project <live-project-id>`, and write down the operation name and the `gs://` path [Purge runbook, "1. The managed export"]; and the sign-in accounts, which that export does not hold [Purge runbook, 1b]: `firebase auth:export` into a private directory, then keep only the student accounts (a one-line `node` filter prints how many, and that none has a password), store that file beside the export, and delete both local files.
- **Why the accounts.** The purge deletes every student's sign-in account. Restoring the database alone brings back the ID-and-PIN students, whose accounts are made again at their next sign-in. It does not bring back the Google-linked students: they get a new account, and deactivating such a student then disables nothing (rehearsed on the emulators, December-steps rehearsal, 6.2). With the student-accounts file, the way back restores them with their old ids.
- **How he knows it worked.** "the export finished without errors and the bucket holds it" [Break plan, step 3]; and the student-accounts file is in the bucket, with the count the filter printed written in the ticket.
- **Keep both** until 30 June 2027: the export [Break plan, "Decided by the owner on 2026-12-12"], and the student-accounts file beside it, student accounts only; the full accounts file is deleted right after the filter [Decisions, "I accept all 3"; Purge runbook, 1b]. Put a dated reminder where he will see it; deleting them is his step.

### Step 11. Prove the backup — *after step 10* (break B)

- **Changes production?** No.
- **What he does.** Create the scratch project, in six steps [Purge runbook, 2a]: choose an id that is never added to `.firebaserc`; read the live database's location and the export bucket's; `firebase projects:create`, then link billing; turn on Firestore and sign-in and create the database in the same location; copy the export into a bucket of the scratch project (so the live bucket's permissions are never changed). Never deploy to it: at step 12 it must have no functions. Then import from the copy: `gcloud firestore import gs://<scratch-bucket>/<folder> --project <scratch-project-id>` [Purge runbook, 2b].
- **Before step 12** [Purge runbook, 2a, "Checks before 4b"]: the build-info address of the scratch project gives Google's `404 Page not found` (a `curl`, read only), and readiness on the copy prints its report (line 6: `no accounts yet`).
- **How he knows it worked.** "record counts in the scratch copy match production, collection by collection". The comparison command: `--count-all` on each project and a `diff` of their `records` lines, which prints nothing when they match [Purge runbook, section 2; rehearsed on the emulators, December-steps rehearsal, 2.2]. It does not count the settings, the question banks, subcollections or sign-in accounts. The managed export holds no sign-in accounts, so the scratch copy has none [Break plan, step 6]. "An export nobody has restored is not a backup. Do not go on until this passes" [Break plan, step 7].

### Step 12. Rehearse the purge on the scratch copy — *after step 11* (break C)

- **Changes production?** No. Scratch only. **Built?** Yes, the tool is on `main`; proven only in emulators so far [Purge runbook, header].
- **What he does.** From the purge runbook, section 4: 4a the plan (deletes nothing):
  ```
  node scripts/purge-students.mjs --project <scratch-project-id> --confirm-project <scratch-project-id> \
    --checkout-vouched-by <live-project-id> \
    --district <district> --assume-current-district --delete-kept-records --out <new-dir-scratch>
  ```
  4b the run (add `--execute --plan <sha256 from 4a> --dry-run-sha256 <dry-run sha256 from 4a> --i-understand-this-deletes --operator "<you>" --operator-email <your email> --managed-export "<the operation name from step 1>" --kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"`; if it stops, "run the same command again WITH `--resume` added"); 4b2 the check (`--verify --plan ... --dry-run-sha256 ...`, without `--delete-kept-records`). Break step 11 also runs the dry runs of the district record writer, readiness and the backfill on the scratch copy.
- **How he knows it worked.** `--verify` ends `PASS: the plan's purge is complete.` [Purge runbook, 4b2].

### Step 13. The production purge — *his explicit yes no later than **Wed 23 Dec** for Path 3's date* (break D)

- **Changes production?** **Yes.** It deletes the fall's student records, "contact logs, family messages and discipline incidents" included [Break plan, "Decided by the owner on 2026-12-12"].
- **Can it be undone?** **Only by restoring the export of step 10.** "After this step that is the only way back, which is why B and C come first" [Break plan, step 16]. The way back is two imports: the database export, and the student-accounts file. Without the second, the Google-linked students come back on new accounts that deactivation does not reach [Purge runbook, 1b].
- **When.** "The production purge has not started and is not approved to run" [Decisions, 03:49 UTC entry]. The latest day for his yes, with the backup proven and the copy rehearsed before he is asked: **Wed 23 Dec** for Path 3's training date; **Mon 28 Dec** for the break switches. "In every path, the hard limit is re-rostering": every real student must be created again before classes on Tue 5 Jan, by hand, and "the real number is not known here (hundreds of students)" [Demo page, section 4]. A yes that comes later means the fall's students stay into January or classes start without rosters. That choice is his.
- **True first.** Steps 5, 10 (the student-accounts file included), 11 and 12. The scratch counts are the comparison. "The deletion learning the outside-ids lookup" is still open; it matters only once something writes an outside id, and that switch is off and not in this order [Break plan, step 12; Demo page, section 1, day 3 row].
- **What he does.** [Purge runbook, 4d to 4f]: 4d, the plan on the live project, without `--checkout-vouched-by`; compare its counts with 4a's. **4e: the owner's explicit yes, given on 4d's counts.** 4f: the run, then `--verify`, every line PASS. Then `node scripts/backfill-district.mjs --count-all --project <project> --district <id> --out <file>` shows every student collection at 0 [Break plan, step 15].
- **How he knows it worked.** `--verify` PASS; "The audit log holds one `student_permanently_deleted` entry per student" [Break plan, step 15].
- **Then, right away: delete the scratch project** (`gcloud projects delete <scratch-project-id>`), which also deletes its copy of the export [Decisions, "I accept all 3"; Purge runbook, 2a, item 6]. Its records were the fall's students; the export and the student-accounts file (step 10) are the way back.
- **An observation, not read by the audit.** "Path 1 need not wait for the purge at all": the training classes can be set up before it, and the purge removes the made-up students too, to be created again [Demo page, section 4, last bullet].

### Step 14. Training inside the first district — *from Mon 28 Dec; the training people removed before the separate demo district's record is written (about 25 Jan)*

- **Changes production?** **Yes.** It writes made-up teachers, classes and students into the first district's real records, through the product's own screens.
- **Can it be undone?** Yes, in the removal steps below (R1 to R4), with leftovers accepted: the training teachers' assignments, answer keys and settings, their inactive staff records, and the audit entries for classes and teachers [Path 3 runbook, "What stays after removal"].
- **Built?** Yes: the existing screens. No new tool, switch or rules change. The demo people writer is **not** used here: it refuses every district but the separate demo district [Path 3 runbook, opening]. (It is built and has been read by the audit, "TAKE WITH CHANGES", and is being re-cut; the lead, 2026-12-17.) **The Path 3 runbook is getting four additions** (the lead, 2026-12-17); this page follows the runbook as it was at `736c66182` and will be refreshed when they land.
- **True first.** Step 6. "The purge question is settled" (step 13 run, or he accepts that the training students sit beside the fall's until it does) [Path 3 runbook, B3].
- **The plain warning.** "A training teacher inside the first district can read every real teacher's assignments and answer keys, as any teacher can today. So **training accounts go only to the district's own staff**, never to a prospect or a visitor" [Path 3 runbook, opening].
- **What he does, as the administrator** [Path 3 runbook, "The steps"]:
  - T1 **Sign-in access → "Teacher accounts" → "Grant teacher access"** for each training address (`setTeacherAccess`).
  - T2 **Classes → "Create class"** (`saveClass`); the name begins "TRAINING — ".
  - T3 **Sign-in access → "Create student account"** (`createStudentAccount`), ids from the agreed block, made-up names, the training class, no PIN.
  - T4 the pasted-list screen, once it is on (see step 7).
  - T5 the training teacher issues the class code (`issueClassJoinCode`). T6 a trainee signs in with the made-up id, the class code and a PIN they choose. T7 Live Challenge works today with every switch off.
- **Never** [Path 3 runbook, "Never, in a training class"]: no real student or id; no family contact; no discipline record; no Google Classroom link; no account for anyone outside the district's staff.
- **Where the made-up people show up, said plainly** [Path 3 runbook]: the administrator's lists and counts, the Classes list, the audit log, the readiness and backfill counts, any teacher's view of all assignments, and a whole-district purge.
- **Removal, in order** [Path 3 runbook, "Removing them, step by step"]:
  - **R1** `node scripts/purge-students.mjs --project <project> --confirm-project <project> --district <first district> --class <training class id> --delete-kept-records --out <new directory>` (the plan), read the counts, then the same with `--execute --plan <sha256> --i-understand-this-deletes --operator "<your full name>" --operator-email <your email> --managed-export "<the export's name>" --kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"`, then `--verify --plan <sha256>`. While the first district's rows carry no district, add `--assume-current-district`; "That flag is refused once any second district has a record (#800), so **remove the training students before the separate demo district's record is written**".
  - **R2** Classes → the class → "Delete" (`setClassStatus` with `delete`). Refused while any student remains.
  - **R3** Sign-in access → Teacher accounts → revoke access (`setTeacherAccess` with `active: false`).
  - **R4** the lists show no made-up student and no "TRAINING — " class; `--verify` shows PASS.
- **How he knows it worked.** Trainees sign in and Live Challenge runs.

### Step 15. The first district's record — *after steps 9 and 13; from about Mon 28 Dec* (break F 21)

- **Changes production?** **Yes.** Two records: `districts/tx-desoto` and `districts/tx-desoto/settings/policy`. "No student or teacher data" [Go-ahead runbooks, "Step 12"].
- **Can it be undone?** "Delete the two records in the console. Nothing depends on them yet."
- **Built?** Yes, on `main`.
- **True first.** The rules deployed (step 9) and a clean checkout of that `main`. A second person reads the dry run [Go-ahead runbooks, "Step 12", "Before"].
- **What he does.** [Go-ahead runbooks, "Step 12"]: dry run `node scripts/write-district-record.mjs --project <the live project id, typed out>`, keep the fingerprint; check the path is `districts/tx-desoto`, `"status": "active"`, `"purgeAfterEndDays": 30`, `"staffAccess": { "mode": "audited" }`. Then:
  ```
  node scripts/write-district-record.mjs --execute --project <the live project id> --confirm-project <the same id, typed again> \
    --plan <the fingerprint from the dry run> --operator "<your full name>" --out <a new directory outside the repository>
  ```
  "**Before anything else it prints its backend on the error stream: `Backend: the LIVE project <id> (Firestore), with your own Google credentials.` If it says EMULATORS, or names another project, stop.**"
- **How he knows it worked.** It prints `"outcome": "written"`; the console shows the two records matching the dry run; a teacher and a student sign in as before.

### Step 16. R1: the stamping release — *after step 15; before Tue 5 Jan* (break F 22)

- **Changes production?** **Yes.** Turns on `stampNewWrites`, `dualWriteDistrictSettings` and the creation-stamp trigger [Demo page, section 1, step 7].
- **Built?** The tool and the trigger are. **The switch-on pull request (R1) is not cut** [Demo page, section 1, "0f–0l"].
- **Can it be undone?** "A release with them off. Stamps already written stay and are ignored" [Go-ahead runbooks, "Step 11", "Undo"].
- **True first.** Step 15. D's rules in force (step 9). The lead's one-line change merged on his yes, `stampNewWrites: true` in `functions/shared/districtTenancy.mjs` [Go-ahead runbooks, "Step 11"].
- **What he does.** A release (the commands of step 9). Read the plan: it lists rules if `main`'s rules changed.
- **How he knows it worked.** `node scripts/district-readiness.mjs --district <district> --project <live-project-id> --expect stampNewWrites=true --expect dualWriteDistrictSettings=true`: line 4 READY once the settings are copied (step 17) [Purge runbook, "5b3"]. Its two line-5 switch lines read READY only from the release's own checkout; from any other they read `NOT READY 5. switch stampNewWrites (this checkout): off in this checkout's code, expected on.` [December-steps rehearsal, 2.5]. With classes back, a new record has `district: "tx-desoto"`; the runbook's "after a school hour" look is the first school day's confirmation [Go-ahead runbooks, "Step 11"; Break plan, step 24].

### Step 17. Settings copy and teacher-content backfill — *after step 16* (break F 22a and F 23)

- **Changes production?** **Yes**, each run its own yes.
- **Can it be undone?** The copy: "Delete the ten copies in the console (never `policy`)". The backfill: `scripts/undo-district-backfill.mjs`, its own go-ahead, only with stamping off [Go-ahead runbooks, "Settings copy"; Labelling page, "Undoing a run"].
- **What he does.**
  - The settings copy, "Not asked for yet ... until the owner says yes to this step by itself" [Go-ahead runbooks, "Settings copy"]: dry run `node scripts/copy-district-settings.mjs --project <the live project id, typed out> --district tx-desoto`, then `--execute --project ... --confirm-project ... --district tx-desoto --plan <the fingerprint> --operator "<your full name>" --out <a new directory outside the repository>`.
  - The backfill, one collection per run [Labelling page]: `node scripts/backfill-district.mjs` (the plan); `... --count --project <the live project id> --collection <name> --district tx-desoto`; then `... --execute --project <the live project id> --confirm-project <the same id> --district tx-desoto --collection <name> --operator "<your full name>" --out <a new folder> --i-understand-this-writes`; at the end `--count-all`. Not the nine collections the browser rewrites whole (step 22). `assignments` and `grades` last, outside class hours.
- **How he knows it worked.** `COMPLETE: <name>`; the dry run says `0 carry none`; at the end "`COMPLETE: no record without a district in any collection`". On an empty platform only teacher content is left to label [Demo page, section 1, day 4 row], and two more: the audit log (`adminAuditLog`, the purge's own entries among them) and, from `main` at `33782fbd1`, the roster's connection probe in `grades`. Each is backfilled like the rest; the rehearsal labelled 20 collections to reach `COMPLETE` [December-steps rehearsal, 2.5]. Until R1 (step 16) is released, every backfill `--execute` refuses, and the undo refuses while stamping is on.

### Step 18. R2: the sign-in label and one district per request — *after step 17; before Tue 5 Jan; the made-up class overnight* (break G 26 to 27)

- **Changes production?** **Yes.** Turns on `issueDistrictClaim` and `requestDistrictFromAccount` [Break plan, step 26].
- **Built?** The tools are. **The switch-on pull request (R2) is not cut.**
- **Can it be undone?** "A release with them off. Records stay stamped" [Demo page, section 1, day 5 row]. "Turning the label off does not take labels away" [DRAFT runbooks, "Runbook B", "Undo"].
- **True first.** Readiness with `--expect requestDistrictFromAccount=true` reads **line 14 READY**; otherwise a class, class code or staff record with no district would drop a class from its teacher's list or refuse a teacher [Break plan, step 26]. The release carries K2 (#791). He decides first who the platform administrator is: "the label gives that account the current district" [DRAFT runbooks, "Runbook B"].
- **What he does.** A release (read the plan: it lists rules if `main`'s rules changed). Then, as a teacher, with a made-up class: "sign in by PIN and by Google, assign, answer, grade, push a grade to a test Classroom course, let the scheduled jobs run for a day" [Break plan, step 27].
- **How he knows it worked.** Readiness is clean, with two exceptions: line 3 still names the nine collections; line 6 names staff accounts that have not signed in since this step, cleared at step 21 [Break plan, step 29].

### Step 19. Re-roster the first district — *after step 18; **before Tue 5 Jan***

- **Changes production?** **Yes.** Every real student is created again.
- **Can it be undone?** `purge-students.mjs --district <first> --students-file <file>` for a mistaken row [Demo page, section 1, step 9a].
- **Built?** By hand today: "Days, by hand: no bulk tool exists (the roster import is not built)". The pasted-list screen (#808) ships off and works only after a switch is turned on, his yes by name [Demo page, step 9a; Decisions, #808 entry].
- **What he does.** Sign-in access → "Create student account" (`createStudentAccount`), one student at a time, after step 18 so each row is stamped at creation and each first sign-in carries the label. Then a made-up class of a real class's size signs in first [Demo page, step 9a].
- **How he knows it worked.** Readiness line 3 READY for `grades` and `studentAliases`; the made-up class's sign-ins all served.

### Step 20. R3: the browser carries its district — *after step 19; before Tue 5 Jan* (January step 2)

- **Changes production?** **Yes.** `BROWSER_CARRIES_DISTRICT` on.
- **Built?** Slice N is on `main` (#805), both switches off. **The switch-on pull request (R3) is not cut.** The two indexes ride in step 9's release and must show Enabled by step 25 [Demo page, step 10].
- **Can it be undone?** "A release with it off" [January order, step 2].
- **True first.** Step 18 live, "so new sign-ins carry the label" [January order, step 2].
- **How he knows it worked.** "A teacher creates an assignment and saves a preference. In the console, both records have `district`. This holds only for a teacher who has signed in since" step 18 [January order, step 2].

### Step 21. Give existing accounts the label — *after step 20, the same day* (January step 3)

- **Changes production?** **Yes: it writes to every sign-in account, and there is no undo** [January order, step 3].
- **Can it be undone?** No: "The labels stay, and turning G 26 off stops new ones". The DRAFT says "NO TOOL YET (gap 11)" [DRAFT runbooks, "Runbook C", "Undo"].
- **What he does.** [DRAFT runbooks, "Runbook C"]: `node scripts/backfill-district-claims.mjs --project <the live project id> --district tx-desoto`, read the counts ("If 'anotherDistrict' is not 0, stop"), then `... --execute --project <the live project id> --confirm-project <the same id> --district tx-desoto --operator "<your full name>" --out <a new directory> --i-understand-this-writes`.
- **How he knows it worked.** Readiness with `--expect issueDistrictClaim=true`: line 6 READY (not rehearsed) [January order, step 3].

### Step 22. One hour later: backfill the nine collections — *at least an hour after step 21* (January step 4)

- **Changes production?** **Yes**, one collection a run.
- **Can it be undone?** `scripts/undo-district-backfill.mjs` [January order, step 4].
- **Why the hour.** "Tokens refresh within the hour (KG22). Too early, and a teacher's next save drops the district" [Demo page, step 12]. It does not fall away on an empty platform.
- **What he does.** The backfill of step 17, each collection with `--browser-carries-district` added [Labelling page, step 3].
- **How he knows it worked.** "Readiness line 3 READY for every collection" [January order, step 4].

### Step 23. Tell teachers to reload — *by Mon 4 Jan*

- **Changes production?** No. **Why.** "A tab open from before R3 writes without its district"; after the rules and the lists ask by district, the rules refuse both. What a teacher sees then is **not written down yet**; the lead should check it before the message [Demo page, "Tell teachers to reload on 5 January (D2)"; Live-build study, "After stamping"].

### Step 24. No switch changes while classes are in session — *Tue 5 to Fri 8 Jan*

- **The rule:** "no switch changes while classes are in session, Tuesday 5 to Friday 8 January" [Demo page, section 4, "Why Path 2's realistic date"; section 5, item 7]. Watch sign-in, Classroom pushes, the TEAMS extension and the jobs [January order, step 1].

### Step 25. R4: the lists ask by district — *after the last class on Fri 8 Jan (or Sat 9)* (January step 5)

- **Changes production?** **Yes.** `QUERIES_ASK_BY_DISTRICT` on.
- **Built?** Slice N is. **The switch-on pull request (R4) is not cut.**
- **Can it be undone?** "A release with it off" [January order, step 5].
- **True first.** [January order, step 5]: line 3 READY for `assignments`, `classes`, `grades` and `studentAssignmentOverrides`; both indexes **Enabled** (step 9); "the owner's wording for a student's 'could not load' screen in this release" (**not written down yet**); step 4's flag true, or the student list changed to ask by district.
- **After it, until enforcement:** readiness line 3 is read every school day, and any count above zero is backfilled that day [Demo page, Path 3 table].
- **How he knows it worked.** "A teacher, the administrator and a student each see the same classes and assignments as the day before" [January order, step 5]. Read the release plan first: it lists rules if `main`'s rules changed.

### Step 26. The company account and hardware key — *by about 12 January (the plan says "about"; 12 January 2027 is a Tuesday)*

- **Changes production?** No, the account. Adding its address to the platform list is a one-line code slice, A5 [Roles plan, "Step 4"; Option A work list, "The items"].
- **Built?** The account is his alone. A5, the one-line slice, is **not built**; it waits for the account.
- **What and why.** Option A asks him to create "the company account and its hardware key, by about 12 January" [Roles plan, section 6, Option A]. "No second district should start" without it, for a real district [Decisions, question 13]. For the **demo** district the demo page's recommendation is that it does not apply: "A demo of made-up people has no customer, signs nothing and holds no student records. **This is your call.**" The two conditions it names are "nothing in (c)'s list ever enters it" and "it never becomes a real district's home". (c)'s list of what must never go into the demo district: a real student or id; a real family contact; a trainee's personal email; any real school's roster or grades; a Classroom course link. Question 13 "applies unchanged to the first real second district" [Demo page, section 3 (c) and (d)]. **The owner has not answered this**; it is his decision 5 in the demo page's section 5.
- **What he does.** "Creating the company account with a hardware key (Q1, step 4), and choosing its domain" [Roles design, "What stays the owner's"]. The clicks, and a way back: **not written down yet.**
- **How he knows it worked.** It signs in and runs one platform task (coverage) and sees no district's records [Roles plan, "Step 5", 5b].

### Step 27. The two-district rules and the flag — *the week of 12 January (the sources give no day; Monday is the 11th)*

Three parts. Each is a separate yes.

- **27a. The promotion slice: his yes to cut, open and merge.** **Not cut.** It makes `firestore.rules` carry the draft's text and deletes the draft file. Merging "deploys nothing", but "from that merge on, **any** rules deploy from `main` carries the two-district rules" [Rules deploy page, "The promotion slice"]. The cut is planned for about **Mon 11 January**, "the day before its own release" [Promotion trial, header]. Two findings wait for the roles lane: on `main` + A1 + R one of N's rules tests fails before any promotion, and slice R is being re-cut on today's `main` [Promotion trial, "R and N together"; Handoff, "State, 14:40 UTC"].
- **27b. The rules deploy, flag off.** **Changes production? Yes** (replaces the live rules). Through the release tool, never alone, outside class hours, after the provenance check [Rules deploy page, "Step 6a"]. **Read the flag first:** "releasing the draft rules while the flag is already true starts enforcement at that release" [January order, step 6]. The deploy adds "one more billed document read for each request to a district's records"; "it has not been measured" [Rules deploy page, "What the deploy costs"]. **Check:** the console shows a new version; the live text contains `function districtEnforced`. **Undo:** the release report's rollback steps.
- **27c. The flag.** **Changes production? Yes**, at once, for everyone signed in. **Undo:** `node scripts/set-district-rules-flag.mjs --turn-back --receipt <the run's receipt> --project <project-id>` (dry run, then `--execute` with the same words); "Keep the receipt" [Rules deploy page, Part 3]. The steps: the readiness report under 30 minutes old (`node scripts/district-readiness.mjs --district <id> --project <the live project id> --expect issueDistrictClaim=true --json > <report.json>`); read line 6's counts; the dry run `node scripts/set-district-rules-flag.mjs --project <the live project id> --district <id> --readiness <report.json>`; then `--execute --confirm-project <the same id> --plan <the fingerprint> --operator "<your full name>" --out <a new directory> --i-understand-this-writes` [DRAFT runbooks, "Runbook F"]. **At least an hour after step 21** [Demo page, step 15]. **Check:** readiness with `--expect enforced=true`, line 7 READY; a teacher creates an assignment, saves a preference and sees their lists; a student saves a draft [January order, step 6].
- **True first for 27b and 27c:** step 25 live; "Without it, under these rules, teachers' lists show nothing" [January order, step 6].

### Step 28. `scopeJobWalks` — *midweek, week of 12 Jan, after line 11 reads READY over real school days* (January step 4a)

- **Changes production?** **Yes.** **Built?** The switch is; **the switch-on pull request (R6) is not cut.** Readiness refusing the wrong order lives on the spine only and is not on `main` [Demo page, "0c"]; until then check both switches by hand [January order, step 4a].
- **Can it be undone?** "A release with it off".
- **True first.** Steps 20, 21 and 22 done; line 11 at zero after real school days; the code forces no order between this and step 27 [January order, "Order of step 4a and step 6"]. `publishWeeklyPathGrades` first runs scoped on Monday 18 January, a holiday [Demo page, Path 3 table].
- **How he knows it worked.** "Readiness with `--expect scopeJobWalks=true` (not rehearsed). The next day: work open at a section's close was submitted, presence expired, old spotlight frames removed" [January order, step 4a].

### Step 29. `claimRequired` — *Tue 19 Jan* (January step 7)

- **Changes production?** **Yes.** **Built?** The switch is; **R5 is not cut.**
- **True first.** Line 13 READY, and staff records without a district at zero: "with `claimRequired` on, a staff record that names no district means its teacher cannot sign in" [January order, step 7 and "Staff records before step 7"]. "It gets two or three school days with real sign-ins before a second district exists" [Demo page, Path 3 table].
- **How he knows it worked.** "The administrator, a returning teacher, a new teacher, a PIN student and a new Google student each sign in."
- **Can it be undone?** "A release with it off".

### Step 30. Option A, step 5: his own account becomes a district administrator — *week of 19 Jan*

- **Changes production?** **Yes.** **Built?** **No.** This is A3 (the browser change), with A1 and A2 released with their switches on and slice R deployed [Roles plan, "Step 5"; Option A work list, "The items"].
- **His go-ahead.** "Gives the go-ahead for step 5" [Roles plan, section 6, Option A].
- **What changes for him.** His own account loses the `ai`, `coverage` and `reset` tabs and `diagnosePathSkill`, until staff entry exists in February. "This is the first visible change, and it is his account" [Roles plan, "Step 5"; Decisions, option A entry].
- **Sub-steps, each with its check and way back:** 5a his staff record gains `roles: ['districtAdmin']` (an operator script; undo removes the role); 5b the company account runs one platform task; 5c a release withdraws the old address's `admin` and `rootAdmin` (way back: a release putting both lines back) [Roles plan, "Step 5"].

### Step 31. The separate demo district — *about Mon 25 Jan*

- **Changes production?** **Yes.** **Built?** The record tool is. **The demo people writer is built and was read by the audit, "TAKE WITH CHANGES", and is being re-cut** (demo district only, audited guards); its first run against production is his separate yes [Handoff, "State, 14:40 UTC"; Decisions, "More work started on the owner's words"].
- **True first.** The first district's training people removed (step 14, R1 to R4). Enforcement on (step 27): count again with `node scripts/backfill-district.mjs --count-all ...`, then readiness for the first district with `--expect enforced=true` reads line 7 READY, "then" `node scripts/write-district-record.mjs --profile <demo file> --execute ... --completeness <file>`, status active, every feature off [Demo page, step 18]. `knownDistrictsFromRecords` on; `refuseInactiveDistrict` "on your yes" [Demo page, step 17]. After this, a backfill typed with `--district` is refused.
- **What he decides.** The demo district's id, names, domain and seats, and who signs in (step 6) [Demo page, section 5].
- **Can it be undone?** `purge-students.mjs --district <demo>` for the students; staff records and classes by the end mark, export and data purge, written and rehearsed before the writer is first run [Demo page, step 19].

### Step 32. The real second district — *the week of 26 January (the sources give no day; Monday is the 25th), "no slack"*

- **Changes production?** **Yes.** **Built?** Several parts are not.
- **Before it** [Roles plan, Option A]: the company account (step 26); A1, A2 and A3, and slice R; two operator scripts, A4 (appoint a district's first administrator; turn a district's two messaging switches); **no new server function**; his yes to each slice and to the first administrator's name. "Until step 3, no member of staff enters the second district through the app": support is by ticket and script. "A week's slip anywhere moves the district into early February" [Decisions, option A entry].
- **The roster.** No tool writes a second district's roster, and the administrator's own tools put a new teacher and class in the first district. "NO TOOL YET (gap 6)" [January order, step 8 (d); DRAFT runbooks, "Runbook G", step 4]. The pasted-list screen calls `createStudentAccount` in the caller's district (step 7), so it is not that tool.
- **The record.** From a profile file: the fresh completeness count, then `node scripts/write-district-record.mjs --profile <the profile file> --project <the live project id>` and `--execute ... --completeness <the file>` [DRAFT runbooks, "Runbook G"]. The January order's step 8 preconditions apply, including `classes` and `teacherDirectory` at zero and `recordWeeklyPathClassWeekGoals` stamping from the class's district (slice P1, not on `main`) [January order, step 8].
- **How he knows it worked.** "Readiness for the second district: lines 1, 2 and 8 READY (not rehearsed). In the browser, neither district sees the other's" [January order, step 8].

### Step 33. Lawyer, agreement, insurance quote — *before the real second district signs*

- **Changes production?** No. The documents give no commands.
- **Sources.** "Nothing here should go to a district before a lawyer has read it" (questions 20 to 24, 31); the standard agreement "Blocks: signing with a second district"; Google Cloud's terms "under the company account"; "get a cyber insurance quote before a second district"; "no start date earlier than the day separation is switched on and tested" [Decisions, "The conclusions first"; questions 21, 23, 24, 14].

### Step 34. Staff entry through the app — *February; new server functions need his yes*

- **Built?** No. "F1 to F5 come with step 3, after" the second district. Each new server function "is shown to him as a named list before it is built" [Roles plan, Option A; Decisions, option A entry]. He answers O2 for the eight functions.

---

## 4. Not yet built, and what each waits for

| What | State on 2026-12-17 | Source |
|---|---|---|
| **R1 to R7**, the switch-on pull requests (stamping; label and request district; browser; lists; claim required; scoped jobs; known districts) | None cut | Demo page, section 1, "0f–0l" |
| **Slice R** (the rules learn the district administrator) | Goes back for a re-cut on today's `main`; the audit's CONFIRMED stands for the old base only | Handoff, "State, 14:40 UTC" |
| **A2** the three gates (cut as A2a, A2b); **A3** the browser change (step 30); **A4** the two operator scripts (step 32); **A5** the company address onto the platform list (step 26) | A1 is merged (#807). A2 to A5 are not built; A2a's first cut was "TAKE WITH CHANGES". Dates: all five gated and read by about 5 January; R on `main` by about 8 January; A1 to A3 released the week of 19 January | Option A work list (`docs/plans/2026-12-17-district-admin-option-a-work-list.md` on `claude/lane-roles-district-admins`), "The items" and "Dates"; Handoff, "State, 14:40 UTC" |
| **The promotion slice** (`firestore.rules` takes the draft's text) | Not cut. Planned about Mon 11 Jan | Promotion trial; Rules deploy page |
| **The VERIFY tool** (read-only: password teachers with an unverified address; counts administrator labels) | Being built (`VERIFY.patch`) | Handoff, "State, 14:40 UTC" |
| **The demo people writer** and its first run | Built and read by the audit (TAKE WITH CHANGES); being re-cut. Its first run is his separate yes | The lead, 2026-12-17; Decisions |
| **A per-teacher content removal** (the training teachers' assignments and answer keys stay after removal) | Not built | Path 3 runbook, "What stays after removal" |
| **Slice P / P1** (the weekly Path goal) | P is not on `main` and stays unreleased until C4 is fixed. P1 not on `main` | Demo page, "0e"; January order, step 8 |
| **The roster import for a second district** | No tool | January order, step 8 (d) |
| **Operator scripts** (appoint a first administrator; messaging switches) | Not built | Roles plan, Option A |
| **The rehearsal section in this order** | Not written | Demo page, "0m" |
| **A way to read which rules are live** | A proposed read-only tool, not built | Rules deploy page, Part 2 |

---

## 5. Not written down yet

1. Where the deletion person's name is written (step 5).
2. The command to export "the fall's usage numbers" (step 10). (The sign-in accounts, the scratch project and the comparison command are now written: Purge runbook 1b, 2a and 2.)
3. Whether READY and Enabled are the same word in the index listing; a way back for the two indexes (step 9).
4. How to see that GitHub secret scanning is on, and how to turn it off (section 6).
5. The clicks to look up teachers with automatic publishing ON (section 6).
6. What a teacher sees on a stale tab after the rules and the lists change, before the reload message (step 23).
7. The owner's wording for a student's "could not load" screen (step 25).
8. (Withdrawn: B1 to B6, R1 to R3 and A1 to A6 are written, in the address page's "Phase 2: the owner's checklist" on the working branch; see step 8. Still not written: how to remove the additions, and the pull request that puts the phase 2 code on `main`.)
9. How to remove the two address additions (step 8).
10. An undo for the claims backfill: "NO TOOL YET (gap 11)" (step 21).
11. How to create the company-owned account, domain and hardware key, and a way back (step 26).
12. A tool to import a second district's roster: "NO TOOL YET (gap 6)" (step 32).
13. A written rollback for the first release's rules alone (step 9). The release report lists rollback steps.
14. The lawyer, quote and other conversations (step 33; section 6).

---

## 6. Other items of the owner's that are not on the road to two districts

Same source for all: Decisions, "Still with you", unless named.

| Item | When | What is written down |
|---|---|---|
| GitHub secret scanning and push protection (item 12) | today | "Settings → Code security ... enable **Secret scanning** and **Push protection**. Tell the lead when it is on." Changes a repository setting, not production data |
| Which teachers have automatic Classroom publishing ON (item 11) | before slice P is ever released; P is not on this road | The clicks: not written down yet |
| Database and file location (item 5); backups (item 4) | today | Item 4's path: "Google Cloud console, Firestore, 'Disaster recovery'". Decision 64 records point-in-time recovery on, 7 days, scheduled backups off; question 17's answer says daily backups for 14 days. One question for him: turn on daily backups, or keep "7 days" in what a district is told? |
| Both AI accounts on paid terms (item 6); ClassLink, Clever and Edlink conversations (item 7); screen-reader reviewer (item 8) | any time | Not written down beyond the item |
| Modelling-lab counts (question 74 (c)) | any time | "counts in the Firebase console's Firestore query builder (the 'Count' result)": `modelingLabDefinitions`, and `modelingLabSubmissions` where `result` exists [`docs/plans/2026-12-13-modeling-lab-evaluation-lost.md`, section 2] |
| Read-only mastery measurement | any time | `node scripts/report-mastery-readers-v5.mjs --project <project-id> --class <classId>`, then without `--class` [`docs/plans/2026-12-15-mastery-readers-measurement-runbook.md`]; the script is not on `main` |
| Republish the three extensions; who holds the `.com` | after the `.com` removal is released | [Decisions, question 64; Address page, "The owner's steps"] |
| The restroom pass | not on this road | Design approved 2026-12-17; his five conditions stand [Decisions, "The restroom pass design is approved"] |
| Done: contact address; point-in-time recovery on; what is live; option A | done | [Decisions, question 16; question 64; "The join fix and slice A1 opened"; "Option A is chosen"] |

---

## 7. For the lead to settle

1. **The address move.** Settled 2026-12-17: the release is in `AGENTS.md`'s order (Hosting last), with no posting or Classroom connecting while it runs; the phase 2 code (`db5de2a20`, spine only, behind no switch) is the move itself and its pull request merges the day before its own release, **not before the first release (step 9) is out**. Open: has he already republished the extensions (a question to him). See the address-move steps page.
2. **The company account and the demo district.** Option A needs the company account "by about 12 January". The demo page recommends that question 13 does not apply to the demo district, on two conditions (step 26), and calls it his call. He has not answered. Not decided here.
3. (Settled 2026-12-17: A2 to A5 are the option A work list's own names; section 4.)
4. **The first release's timing.** The demo page says day 1, "18 December may still be a school day"; the break plan has no rules-deploy step; the rules lane's study says nothing needs holding. The page puts it outside class hours and not after step 14 (training). The lead may want a fixed date.
5. **Step 2** now recommends the VERIFY tool and names `firebase auth:export` as the alternative only (the lead's ruling, 2026-12-17).
