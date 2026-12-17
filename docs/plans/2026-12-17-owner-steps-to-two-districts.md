# What only the owner can do, in order, to get from today to two districts

**Date:** 2026-12-17. **For:** the owner. **Status:** a reading guide, not a go-ahead. Nothing here has been run, and this page changes no code, rule or workflow. Every step that touches production is the owner's own yes at the time.
**Written from:** `main` at `dc69e97c5` (read from the repository on 2026-12-17), which also holds #802 (S6) and #803 (M: the draft rules, the flag tool and the January page). `main`'s CI run on `119759fe8` finished green; its run on `dc69e97c5` was still pending when this page was refreshed (read from GitHub). A deploy waits for a green run on the commit deployed [AGENTS, "Deploy"].
**Dates may move.** The owner has three paths before him for the demo district and has not chosen; the January page's dates may move with his choice (`docs/plans/2026-12-17-demo-district-before-january.md`).
**Second pass, 2026-12-17:** the lead ruled the points in section 5 and this page applies them. The pages that were wrong (the PR plan, the break plan, the January page) were edited, each edit saying what changed and that the lead ruled it. Where the owner's decisions page speaks, it wins over any plan page, the later decision over the earlier.

## How to read this page

- **Plain words.**
  - A **release** is the owner's deploy from Cloud Shell: `node scripts/release-firebase.mjs` (it prints the plan), then the same with `--execute` (it deploys) [AGENTS, "One command for a whole release"].
  - A **switch** is one line of code that is off today. Turning it on is a release [January order, "How to read this page"].
  - The **rules** are the Firestore security rules. A merge changes nothing in production; the rules take effect only when the owner deploys them [PR plan, "For the owner"].
  - **Readiness** is a report the owner runs from a clean checkout of the commit just released: `node scripts/district-readiness.mjs --district <district> --project <project>` [January order, "How to read this page"].
  - A **backfill** adds the district label to records saved before labelling began [Labelling page, "What this is"].
- **Marks.** Each step carries one of four marks: *can be done today*, *before the break*, *January, week of ...*, *before a second district*. "Before the break" means: on the break plan's own days, 19 December to 4 January [Break plan, title]. The break plan's steps are done inside that window.
- **Quotes.** Commands are copied as the named document gives them. Where no document gives one, the step says **not written down yet** and the item is listed in section 4.
- **Source key.** AGENTS = `AGENTS.md`. Break plan = `docs/plans/2026-12-12-fresh-start-break-plan.md`. January order = `docs/plans/2026-12-14-january-switch-order.md`. Go-ahead runbooks = `docs/plans/2026-12-10-district-go-ahead-runbooks.md`. DRAFT runbooks = `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`. Purge runbook = `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md`. PR plan = `docs/plans/2026-12-14-spine-to-main-pull-requests.md`. Decisions = `docs/commercial/owner-decisions.md`. Shared banks = `docs/plans/2026-12-13-shared-banks.md`. Roles design = `docs/plans/2026-12-10-roles-and-staff-access-design.md`. Handoff = `docs/handoffs/district-platform-lead.md`. Deploy guide = `docs/DEPLOY_FROM_CLOUD_SHELL.md`. Labelling page = `docs/plans/2026-12-14-labelling-old-records-owner-page.md`. Address page = `docs/plans/2026-12-12-platform-address.md`.
- **A caution that applies to every release step.** The January order says every switch flip is its own release [PR plan, "What should wait", last bullet]. For each, the lead prepares a one-line code change and the owner says yes to its merge [Go-ahead runbooks, "Step 11"]. None of those changes is a lettered pull request in the PR plan yet (section 4).

---

## 1. Can be done today, and nothing waits on engineering

Each of these is the owner's own hands or yes. **Which of them change production:** item 5 changes production consoles (a mis-saved referrer restriction on the browser key stops every sign-in); item 2's remedy, if it is needed, switches a production setting on; item 7 writes nothing today, because it is the plan only (running it with `--execute` is production, and is not for today). Items 1, 2 (the look), 3, 6 and 9 only read or name someone. Item 4 is a repository setting.

1. **Count `examQuestionBank`** in the Firebase console [Shared banks, "For the owner"]. Step 1 below.
2. **Read `platformFlags` → `assignmentReadScope` → `studentListScoped`** and write down true, false or missing [Decisions, "Still with you", item 10]. Step 2.
3. **Name the person who may run a deletion**, and the second person who reads the trial run [Decisions, "Still with you", item 1; question 4]. Step 3.
4. **Turn on GitHub secret scanning and push protection** [Decisions, "Still with you", item 12]. Step 4.
5. **Add `app.mathmasterlearning.org` to the sign-in allowed domains and to the browser key's website list** [Address page, "The owner's steps", 3 and 4]. Step 5.
6. **Look up which teachers have automatic Classroom publishing ON** [Decisions, "Still with you", item 11]. Step 6.
7. **Run the plan-only release** (`node scripts/release-firebase.mjs`, no `--execute`) to read what the merged fixes, and the merged rules, would ship [PR plan, "H"]. Step 8. The plan writes nothing. The rules are **not** deployed alone and not today: they ride in the first release, outside class hours (step 7).
8. **Two console looks for the questionnaires:** where the database and stored files are located (item 5), and what backups are on (item 4) [Decisions, "Still with you"]. Section 6.
9. **The three read-only modelling-lab counts** [Decisions, question 74 (c); Modeling lab page, section 2]. Section 6.

---

## 2. The road at a glance

| # | Step | Mark | Owner's part |
|---|---|---|---|
| 1 | Count `examQuestionBank` | can be done today | console look |
| 2 | Read the `studentListScoped` flag | can be done today | console look |
| 3 | Name the deletion person and the second reader | can be done today | a name |
| 4 | GitHub secret scanning on | can be done today | a repository setting |
| 5 | Add the new address in two consoles | can be done today | console |
| 6 | Look up teachers with automatic publishing ON | can be done today | console look |
| 7 | **The rules, inside the first release** (not alone, not today) | before the break | his release (step 8) |
| 8 | First release after the merges, plan first, carrying the rules | can be done today (plan only) / before the break (deploy) | his release |
| 9 | Backup, then prove it by restoring (break A, B) | before the break | console / `gcloud` |
| 10 | Rehearse the purge on the scratch copy (break C) | before the break | tool runs |
| 11 | **The purge on production** (break D) | before the break | his explicit yes |
| 12 | The address move (break E) | before the break | consoles, extensions, a release |
| 13 | Write the district's record (break F 21) | before the break | tool run |
| 14 | Release with stamping on (break F 22) | before the break | his release |
| 15 | Copy the shared settings (break F 22a) | before the break | tool run, own yes |
| 16 | Backfill teacher content, one collection a run (break F 23) | before the break | tool runs, each its own yes |
| 17 | Release the sign-in label and one-district-per-request (break G 26 to 30) | before the break | his release |
| 18 | The browser carries its district (January 2) | January, before 12 Jan | his release |
| 19 | Give existing accounts the label (January 3) | January, before 12 Jan | tool run: **a production change** — writes a label onto every sign-in account; no undo |
| 20 | Backfill the nine collections the browser rewrites whole (January 4) | January, before 12 Jan | tool runs |
| 21 | Scheduled jobs walk their own district (January 4a) | January, week of 12 Jan at the earliest | his release |
| 22 | Deploy the two indexes and wait for them | January, before step 23 | his deploy |
| 23 | The browser's lists ask by district (January 5) | January, before 12 Jan | his release and wording |
| 24 | **The two-district rules and the flag** (January 6) | January, week of 12 Jan | his deploy, tool run |
| 25 | Sign-in requires the label (January 7) | January, week of 19 Jan | his release |
| 26 | A second district can sign in (January 8) | January, late | releases, tool runs |
| 27 | The company-owned master account and hardware key | before a second district | his hands |
| 28 | Lawyer, agreement, insurance quote | before a second district | his hands |

Merges still to come, each its own yes, are in section 3.

---

## 3. The steps, one by one

### Step 1. Count `examQuestionBank` — *can be done today*

- **What it is.** A read-only look at one collection in the Firebase console.
- **Why it matters.** Any teacher could read and rewrite exam answer keys there until the rules fix is deployed [Shared banks, "For the owner", "The problem"].
- **True first.** Nothing.
- **What he does.** [Shared banks, "One look for you in production"]:
  - "Open the collection `examQuestionBank` and count its documents."
  - "If there are any, note the newest by its timestamp field and whether it has `examTypes` and `responseFields` (an answer key)."
  - The document names "Firebase console, Firestore" and no further clicks.
- **How he knows it worked.** He has a number. If it is more than zero he also has the newest timestamp and whether an answer key is there. "Nothing in the app has read or written it, so anything there was written straight from a browser under the old rule" [Shared banks].
- **Way back.** None needed: it only reads.

### Step 2. Read the `studentListScoped` flag — *can be done today*

- **What it is.** A read-only look at one setting.
- **Why it matters.** If it is off, "any signed-in student can still list every assignment", which has to be fixed before the database starts checking districts [Decisions, "What item 10's answer means"].
- **True first.** Nothing.
- **What he does.** "Firestore Database → Data → the collection `platformFlags` → the document `assignmentReadScope` → the field `studentListScoped`. Write down whether it says `true`, `false`, or is not there" [Decisions, "Still with you", item 10].
- **How he knows it worked.** He has written down true, false or missing. If true, "the district work needs nothing more here". If false or missing, either the platform administrator switches it on from inside MathMaster (`setAssignmentReadScope`), or the student's assignment list is changed to ask by district [Decisions, "What item 10's answer means"]. The Deploy guide says to wait a full school day after a release, then use "Class-scoped assignment lists → Turn on" [Deploy guide, the release block that ends "Open tabs from the previous release still list every assignment"].
- **Way back.** Reading changes nothing. **The remedy, if the flag is off, changes production** (the switch is turned on from inside MathMaster, or the student list is changed). The switch, if used, goes off from the same card: "Turn off ... It takes effect at once and needs no deploy" [Deploy guide, same block, "Rollback"].

### Step 3. Name the person who may run a deletion — *can be done today*

- **What it is.** A name, plus the name of a second person who reads each trial run first.
- **Why it matters.** A deletion cannot be undone [Decisions, question 4]. It is needed before the purge (steps 10 and 11) and before any district's contract ends [Decisions, question 4: "needed before any district's contract ends"].
- **True first.** Nothing.
- **What he does.** "You, or one person you name, with a second person reading the trial run first. The tool records the name" [Decisions, question 4, answer]. Tell the lead the name. Where the name is written down: **not written down yet.**
- **How he knows it worked.** Not written down yet. The tools take `--operator "<your full name>"` and record it [Go-ahead runbooks, "Step 12", "The run"].
- **Way back.** Not written down yet.

### Step 4. Turn on GitHub secret scanning — *can be done today*

- **What it is.** Two repository settings.
- **Why it matters.** It "warns when a password or key is written into the code, and blocks the push", and a security questionnaire asks [Decisions, question 32].
- **True first.** Nothing.
- **What he does.** "in the repository's **Settings → Code security** (older name 'Code security and analysis'), enable **Secret scanning** and **Push protection**. Tell the lead when it is on" [Decisions, "Still with you", item 12].
- **How he knows it worked.** The lead is told. Until he says it is on, the security answers keep it as planned [Decisions, question 32, answer]. How to see it is on: **not written down yet.**
- **Way back.** Not written down yet.

### Step 5. Add the new address in two consoles — *can be done today*

- **What it is.** Two settings that only the owner can change. **This changes production**, and a mis-saved referrer restriction on the browser key stops every sign-in. Add the address; do not remove or retype the entries already there.
- **Why it matters.** Without them, "Google sign-in by pop-up fails on the new address" and "nothing works on the new address" [Address page, "The owner's steps", 3 and 4].
- **True first.** Nothing. Both only add an address.
- **What he does.** [Address page, "The owner's steps"]:
  - "**Firebase console → Authentication → Settings → Authorized domains:** add `app.mathmasterlearning.org`".
  - "**Google Cloud console → APIs & Services → Credentials → the browser key** in `src/firebaseApp.js`: if it has website (HTTP referrer) restrictions, add `app.mathmasterlearning.org/*`".
  - The rest of the address move is step 12.
- **How he knows it worked.** Break plan step 19 says to check "sign-in on the new address, an old Classroom link landing on the same assignment, the extensions finding the tab" [Break plan, step 19].
- **Way back.** "the console additions stay and harm nothing" [Break plan, step 20].

### Step 6. Look up which teachers have automatic Classroom publishing ON — *can be done today*

- **What it is.** A read-only look. It "can be someone else with console access" [Decisions, "Still with you", item 11].
- **Why it matters.** "Those classes start receiving Classroom grades the Monday after the release" of the weekly Path fix, and a student who never opened My Path then gets a 0 in Google Classroom [Decisions, item 11; PR plan, "P"]. It must be done before that release.
- **True first.** Nothing.
- **What he does.** The look-up. The exact console clicks: **not written down yet.**
- **How he knows it worked.** He has a list of teachers and classes. What he does with it: it is his item 11 in the PR plan's table for P: "Your yes to the two lines; your item 11" [PR plan, "For the owner", row P].
- **Way back.** None needed: it only reads.

### Step 7. The rules go out inside the first release, not alone — *before the break (not today)*

**Lead-ruled, corrected after the audit (2026-12-17).** The first version of this page had the owner deploy the rules by themselves, today, with a raw `firebase deploy --only firestore:rules`. That is withdrawn. It would put the rules out days before the functions and Hosting, the reverse of the order in `AGENTS.md`. `firebase.json` has no predeploy step for Firestore, so the raw command checks nothing about the checkout. And today is a school day. The rules now ride in step 8's release.

- **What it is.** The rules in force (`firestore.rules`), as they stand on `main`, going out with the first release. "A rules deploy sends the whole rules file as it is on `main`. So it carries every merged rules pull request at once" [PR plan, "Safe to merge today"].
- **What one deploy carries today** (`git log origin/main -- firestore.rules`, read 2026-12-17):
  - **#779.** "An unverified email decides nothing in the rules." It "fixes a hole open on `main` today": a teacher sign-in whose email was changed to another teacher's address, unverified, would be treated by the rules as that teacher. "In production, email enumeration protection closes the route (the owner checked on 2026-12-13); #779 makes the rules refuse it on their own" [PR plan, "What `main` should get first", 1].
  - **B (#782).** No browser may write the shared question banks, and the exam bank is closed to browsers. "On `main`, any signed-in teacher may create, change or delete any question in `pathQuestionBank`" and read and rewrite `examQuestionBank`. "This is the widest exposure on the list" [PR plan, same section, 3]. Teachers still read the shared bank; the path simulator's read is kept [Shared banks, "For the owner"].
  - **D (#784).** A browser may write only its own district on 11 kinds of record. It "must be in force before break step F stamps records, and before any of those tools runs against a second district" [PR plan, same section, 4].
  - **The class-joined rules slice (#796).** `classJoinedAt` is kept on every update of `grades/{studentId}` and absent on a browser's create [PR plan, "P", "Paths, rules"]. It "takes effect only when the owner deploys the rules" [Decisions, "#796 merged; #795 to be merged when its checks are green"].
  - **Also on `main`, from #777:** the rules "now name `districts` as server-only" [Go-ahead runbooks, "Step 12", "Before", 1].
  - **Not in this deploy:** M (#803) **is on `main`**: the draft rules, the flag tool and the January page. The draft is not in the deploy because it is a different file (`firestore.rules.district-draft`), and `firebase.json` names `firestore.rules` only [Rules draft page, "Where the draft lives"]. The modelling-lab rules (V) are not on `main`.
- **True first.**
  - Everything step 8 needs. In particular a clean checkout of current `main` whose own CI run is green [AGENTS, "Deploy"]; `dc69e97c5`'s run was pending on 2026-12-17.
  - Run `node scripts/check-deploy-provenance.mjs` first [AGENTS, "Deploy": the script every listed deploy path runs]. Use the release tool; **never the raw `firebase deploy ... --only firestore:rules`**: nothing in `firebase.json` checks it.
  - Outside class hours, not today [Decisions, G7 uses the same rule for the rules' district check; the lead's ruling, 2026-12-17].
  - **The stated check that the live build has no browser write the new rules refuse.** Today's live build is the one Hosting runs now: `node scripts/release-firebase.mjs --whats-live` names its commit [Deploy guide, "Which commit is live"]. The claims to hold against that build:
    - #782: "No browser code writes either collection" (the shared and exam banks); the only browser read is the path simulator's [Shared banks, "For the owner"; "What it is"].
    - #784: "No browser writes `district` on `main`: the code that would does not exist there" [PR plan, "D", "Today's district"].
    - Whether those two claims also hold for the older commit that is live is **not written down yet**: the documents state them for `main`, and what is live is recorded nowhere in the repository.
  - Step 1's console count is the one look the PR plan asks for before the rules go out [PR plan, "For the owner", row B].
  - **Which rules are live now is recorded nowhere in the repository. Only the owner can see it, in the console.**
- **What he does.** Nothing separate: step 8. The break plan's step 20a says the same [Break plan, step 20a, corrected 2026-12-17].
- **How he knows it worked.**
  - A teacher and a student each sign in and everything is as it was [Go-ahead runbooks, "Step 12", "Check it worked", the sign-in sentence]. "Normal sign-ins, the path simulator's read of the shared bank, and every save a browser makes today are decided as before" [PR plan, "Safe to merge today"].
  - A teacher cannot rewrite a shared question from a browser. That is a test result, not a console check [Shared banks, "What it is", "Test"].
- **Way back.** Redeploy the previous rules. The Deploy guide's general rollback is "Redeploy the previous release" [Deploy guide, rollback lines]. The release report lists rollback steps [AGENTS, "One command for a whole release"]. A written rollback for this deploy alone: **not written down yet.**

### Step 8. The first release after the merges, plan first — *can be done today (the plan only); before the break (the deploy, with the rules)*

- **What it is.** A release of the merged server fixes and the web build, with every switch still off.
- **Why it matters.** Fixes E, F and G act with every switch off, on purpose [PR plan, "What 'no change' covers"]:
  - E: "one refused assignment no longer stops the whole Classroom checkpoint pass";
  - F: an assignment's read-scope change and its audit entry are written together, and the Honors repair names its teacher only by a verified email;
  - G: My Path no longer retries a failing week's save on every redraw [PR plan, "What `main` should get first", 5].
  - **Visible to teachers once released:** O (#795) fills the Student Matrix and Item Analysis from today's lessons [PR plan, "O"; Decisions, "#795 ... merged at 15:31 UTC"].
  - **A small cost:** J's trigger "costs a billed call per new question" and does nothing until stamping is on [PR plan, "J", "Today's district"].
- **True first.** A clean checkout of current `main` that has passed CI [AGENTS, "Deploy"]; run `node scripts/check-deploy-provenance.mjs` first. The deploy itself is outside class hours. This release **also carries the rules** (step 7).
- **What he does.** "On the first release after H: start with the plan-only `node scripts/release-firebase.mjs` (no `--execute`), to see the guard let the Firebase CLI through" [PR plan, "H"]. Then, on his yes:
  ```
  node scripts/release-firebase.mjs --execute  # deploy it (asks for the project id)
  ```
  [AGENTS, "One command for a whole release"]. The order it uses is "indexes → functions (exact names, groups of 8, paced, retried, split to isolate a broken one) → path-admin → rules → Hosting via the wrapper" [AGENTS, same section]. If a Hosting upload times out, "rerun only `npm run deploy:hosting`" [AGENTS, "Deploy", rules for every agent/operator].
- **How he knows it worked.**
  - The finish line: `=== MathMaster production deploy completed ===` and `HTTP 200` [Deploy guide, Block 2 finish line].
  - `node scripts/release-firebase.mjs --whats-live` "prints your local HEAD, the Hosting commit, the Functions commit" [Deploy guide, "Which commit is live"].
  - The release calls `platformBuildInfo` and requires it to report HEAD; otherwise path-admin, rules and Hosting are held back [AGENTS, "Deploy"].
- **Way back.** "`release-reports/*.json` with the retry command and rollback steps ... each rollback step is runnable as written, or says it is not available (a functions rollback past the grades split, #561)" [AGENTS, "One command for a whole release"].

### Step 9. Back up, then prove the backup — *before the break (break days 1 and 2)*

- **What it is.** A full managed export of the database, then a restore into a scratch project [Break plan, A and B, steps 1 to 7].
- **Why it matters.** "An export nobody has restored is not a backup. Do not go on until this passes." After the purge, restoring from this export is the only way back [Break plan, steps 7 and 16].
- **True first.** Nothing technical. The owner decided the export is kept until 30 June 2027 [Break plan, "Decided by the owner on 2026-12-12"].
- **What he does.**
  - Step 1 of the break plan: "Export the fall's usage numbers you want for marketing (counts only, no names)." The command: **not written down yet.**
  - The managed export: "Taken in the Google Cloud console, or `gcloud firestore export gs://<bucket>/<folder> --project <live-project-id>`. Write down the operation name it prints, and the `gs://` path" [Purge runbook, "1. The managed export"].
  - The sign-in accounts export [Break plan, step 2: "an export of sign-in accounts"]: **not written down yet.**
  - Creating the scratch project: **not written down yet.**
  - The restore: "`gcloud firestore import gs://<bucket>/<folder> --project <scratch-project-id>`" [Purge runbook, "2. The restore test into a scratch project"].
  - "Put a dated reminder where you will see it; deleting [the export] is your step" [Break plan, "Decided by the owner on 2026-12-12"].
- **How he knows it worked.** "the export finished without errors and the bucket holds it" (step 3), and "record counts in the scratch copy match production, collection by collection" (step 6) [Break plan]. The command that compares counts: **not written down yet.**
- **Way back.** "this step changes nothing" [Break plan, step 4]. The scratch project can be discarded. How: **not written down yet.**

### Step 10. Rehearse the purge on the scratch copy — *before the break (break days 2 and 3)*

- **What it is.** The whole purge run for real against the scratch copy, with every output read before the next step [Break plan, C, steps 8 to 11; Purge runbook, section 4].
- **Why it matters.** The production purge cannot be undone except by restoring the export. The scratch copy is where each tool "touched a real project once before production" [Break plan, step 11].
- **True first.** Step 9 passed. The operator tools' fixes are on `main` (H, I, D1 are merged). The break plan's P1 item still open: "the deletion learning the outside-ids lookup before anything writes one" [Break plan, step 12].
- **What he does.** From the purge runbook (a DRAFT, "Not approved by anyone", "Every command below has run only against the emulators" [Purge runbook, header]):
  - 4a, the plan, deletes nothing:
    ```
    node scripts/purge-students.mjs --project <scratch-project-id> --confirm-project <scratch-project-id> \
      --checkout-vouched-by <live-project-id> \
      --district <district> --assume-current-district --delete-kept-records --out <new-dir-scratch>
    ```
  - 4b, the purge: the same command with `--execute --plan <sha256 from 4a> --dry-run-sha256 <dry-run sha256 from 4a> --i-understand-this-deletes --operator "<you>" --operator-email <your email> --managed-export "<the operation name from step 1>" --kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"`.
  - If it stops, "run the same command again WITH `--resume` added".
  - 4b2, the check, which only reads: the plan command plus `--verify --plan <sha256 from 4a> --dry-run-sha256 <dry-run sha256 from 4a>` and without `--delete-kept-records`. "Every line must say PASS".
  - Break step 11 adds the dry runs of the district record writer, the readiness report and the backfill against the scratch copy (commands in the Purge runbook, 3a to 3c).
  - Where several plans are run, "check each plan right after its own run" [Purge runbook, 4b2].
- **How he knows it worked.** "`PASS: the plan's purge is complete.` (exit 0)" from `--verify`, and no student record is left while classes, answer keys, question banks and settings are unchanged [Purge runbook, 4b2; Break plan, step 10]. The vouch flag (`--checkout-vouched-by`) "is **not rehearsed**: the tool refuses it against the emulators, so only step C, on the real scratch copy, exercises it" [Break plan, after step 16].
- **Way back.** The scratch copy is disposable. Nothing on production changes.

### Step 11. The purge on production — *before the break (break D, his explicit yes)*

- **What it is.** The fall's student records are deleted from production, "contact logs, family messages and discipline incidents" included [Break plan, "Decided by the owner on 2026-12-12"; Decisions, question 68].
- **Why it matters.** It is the fresh start: after it "no student records remain on the platform, and the managed export is the copy" [Break plan, same section]. "Losing the fall's My Path and mastery history is accepted" [Decisions, question 68].
- **True first.**
  - Steps 9 and 10 passed. The scratch run's counts are the comparison [Break plan, step 12].
  - Step 3: the named person and a second reader.
  - "**The production purge happens only on the owner's explicit yes at the time, after he has seen the dry-run counts**" [Decisions, question 68].
  - The outside-ids lookup is still open [Break plan, step 12].
- **What he does.**
  - 4d, the plan on the live project: "As 4a, with `--project <live-project-id> --confirm-project <live-project-id>`, WITHOUT `--checkout-vouched-by` ... and a new `--out`. Compare its counts with 4a's."
  - 4e: "The owner's explicit yes, given on 4d's counts."
  - 4f: "As 4b, with the live project, 4d's `--out` and `--plan`, and without `--checkout-vouched-by`; then 4b2's `--verify` the same way, every line PASS. Keep the receipt" [Purge runbook, 4d to 4f].
  - Then the count: `node scripts/backfill-district.mjs --count-all --project <project> --district <id> --out <file>` shows every student collection at 0 [Break plan, step 15].
- **How he knows it worked.** `--verify` says PASS on all four lines. "The audit log holds one `student_permanently_deleted` entry per student" [Break plan, step 15; Purge runbook, 4b].
- **Way back.** "restore from the export of step 2. After this step that is the only way back, which is why B and C come first" [Break plan, step 16].

### Step 12. The address move — *before the break (break E)*

- **What it is.** The consoles, the republished extensions, and a release, so the platform answers at `app.mathmasterlearning.org` [Break plan, E, steps 17 to 20; Decisions, question 66].
- **Why it matters.** "The new address is the main one, Google sign-in points at it, the server writes new links to it, the extensions are republished, and the old address keeps working" [Decisions, question 66]. The break plan lists it as precondition P4, with P6 to P8 the owner's to confirm [Break plan, "What must be true before it starts"].
- **True first.** Step 5 done. The code for the new address is "held off `main` until his 'before' steps are done" [Decisions, question 66]. Whether it is on `main`: "Not checked here" [Break plan, P4].
- **What he does.**
  - Republish the three extensions: MathMaster 1.2.6, TEAMS Sync 0.8.4, SchoolStatus messages 0.1.4. **Timing follows decision 64, the later words: after the `.com` removal is released** [Decisions, question 64; Break plan, step 17, corrected 2026-12-17]. Also "Find out who holds `mathmasterlearning.com`, and register it if it is free" [Address page, "The owner's steps", 1 and 2].
  - Ask DeSoto to whitelist the new address (P8): "owner is asking" [Break plan, 12 December table, P8]. Add `app.mathmasterlearning.org` to the sign-in service's allowed domains [Decisions, question 64].
  - The other consoles Phase 2 needs: "the Google OAuth client's redirect and origin for the new domain; the consent screen's home page (the steps are in `docs/plans/2026-12-08-retire-aleks-name.md`, section 2)" [Address page, "Phase 2", 2].
  - "Console steps B1 to B6 from [the address page], each with its five-minute test" [Break plan, step 17]. **The break plan's citation points at nothing: the address page has no steps numbered B1 to B6.** The numbered steps are **not written down yet** [Break plan, step 17, corrected 2026-12-17].
  - The release goes in the release tool's order: indexes, functions, path-admin, rules, Hosting [AGENTS, "One command for a whole release"; Break plan, step 18, corrected 2026-12-17].
- **How he knows it worked.** "A1 to A6 from the address page: sign-in on the new address, an old Classroom link landing on the same assignment, the extensions finding the tab" [Break plan, step 19]. The same citation points at nothing: A1 to A6 are not on the address page.
- **Way back.** "release the previous version; the console additions stay and harm nothing" [Break plan, step 20].

### Step 13. Write the district's record — *before the break (break F 21)*

- **What it is.** Two records in the live database: `districts/tx-desoto` and `districts/tx-desoto/settings/policy`. "No student or teacher data" [Go-ahead runbooks, "Step 12", "What it is"].
- **Why it matters.** "The backfill tool and the purge both refuse to act for a district that has no record" [Go-ahead runbooks, "Step 12", "What it unlocks"].
- **True first.** The rules deploy (step 7) and a clean checkout of that `main` [Go-ahead runbooks, "Step 12", "Before"]. For the break, after the purge [Purge runbook, "5a"]. A second person reads the dry run [Go-ahead runbooks, header].
- **What he does.** [Go-ahead runbooks, "Step 12"]:
  - Dry run: `node scripts/write-district-record.mjs --project <the live project id, typed out>`. Keep the printed fingerprint. Check: the path is `districts/tx-desoto`; `"status": "active"`; `"purgeAfterEndDays": 30`; `"staffAccess": { "mode": "audited" }`; no person's name, email or secret appears.
  - The run:
    ```
    node scripts/write-district-record.mjs --execute --project <the live project id> --confirm-project <the same id, typed again> \
      --plan <the fingerprint from the dry run> --operator "<your full name>" --out <a new directory outside the repository>
    ```
  - "**Before anything else it prints its backend on the error stream: `Backend: the LIVE project <id> (Firestore), with your own Google credentials.` If it says EMULATORS, or names another project, stop.**"
- **How he knows it worked.** It prints `"outcome": "written"`. In the Firebase console, "open `districts/tx-desoto` and its `settings/policy`: they match the dry run. Sign in to the platform as a teacher and as a student: everything is as it was."
- **Way back.** "Delete the two records in the console. Nothing depends on them yet."

### Step 14. Release with stamping on — *before the break (break F 22)*

- **What it is.** One release that turns on `stampNewWrites`, `dualWriteDistrictSettings` and the creation-stamp trigger `stampCreatedAskTeacherQuestion` [Break plan, step 22].
- **Why it matters.** Each new record then carries `district: "tx-desoto"`. "With one district this is harmless ... **With two districts it is not harmless**, so that must be closed before a second district's record is ever written" [Go-ahead runbooks, "Step 11", "What it is"].
- **True first.**
  - Step 13 done [Go-ahead runbooks, "Step 11", "It is a code change"].
  - D's rules in force (step 7), "before any assignment is stamped" [PR plan, "D", "Order with stamping"].
  - The lead's one-line change merged on his yes. No lettered pull request names it (section 4). It is "`stampNewWrites: true` in `functions/shared/districtTenancy.mjs`" [Go-ahead runbooks, "Step 11"].
  - The preconditions "are checked again on the day, on the tree that will ship" [same section].
- **What he does.** "An ordinary functions release from main (`node scripts/release-firebase.mjs`, then `--execute`), by whoever releases. No script is run against the database" [Go-ahead runbooks, "Step 11", "The run"].
- **How he knows it worked.** Run readiness from the released checkout: `node scripts/district-readiness.mjs --district <district> --project <live-project-id> --expect stampNewWrites=true --expect dualWriteDistrictSettings=true`. "Line 4 (the settings copy) must read READY; without `--expect dualWriteDistrictSettings=true` it reads NOTED, not READY" [Purge runbook, "5b3"]. During the break readiness is the check, since there are no school hours. The go-ahead runbooks' "after a school hour" look at a new record's `district` field [Go-ahead runbooks, "Step 11", "Check it worked"] is the first school day's confirmation as well [Break plan, step 24, corrected 2026-12-17].
- **Way back.** "Release the previous functions build (the release report gives the command). Stamps already written stay and are ignored" [Go-ahead runbooks, "Step 11", "Undo"].

### Step 15. Copy the shared settings to the district's own place — *before the break (break F 22a), its own yes*

- **What it is.** "Ten small documents, copied once ... The originals are only read: never changed, never deleted" [Go-ahead runbooks, "Settings copy"].
- **Why it matters.** Without it the district's own settings are not in step with the shared ones, and break step 24 cannot read line 4 as READY [Break plan, steps 22a and 24].
- **True first.** "**Not asked for yet, and not to be run until the owner says yes to this step by itself**" [Go-ahead runbooks, "Settings copy"]. Step 13 done; step 14 done: "without the server writing both copies, the next change makes the copy stale" [Break plan, step 22a]. The rules for the district's settings and status documents are deployed [Go-ahead runbooks, "Settings copy", "Before", 2].
- **What he does.**
  - Dry run (reads only): `node scripts/copy-district-settings.mjs --project <the live project id, typed out> --district tx-desoto`. Read it with a second person. "Check: ten lines; every `to` path is under `districts/tx-desoto/`; nothing says `differs`".
  - The run:
    ```
    node scripts/copy-district-settings.mjs --execute --project <the live project id> --confirm-project <the same id, typed again> \
      --district tx-desoto --plan <the fingerprint> --operator "<your full name>" --out <a new directory outside the repository>
    ```
- **How he knows it worked.** "Run the dry run again: all ten say `already equal` (or `no source`)." In the console, `districts/tx-desoto/settings` holds `policy` and the seven; `districts/tx-desoto/status` holds the three.
- **Way back.** "Delete the ten copies in the console (never `policy`). The originals were never touched."

### Step 16. Backfill teacher content, one collection per run — *before the break (break F 23), each run its own yes*

- **What it is.** Adds `district: "tx-desoto"` to records saved before labelling began, one collection per run. "Nothing else on any record changes" [Labelling page, "What this is"].
- **Why it matters.** Separating districts needs every record to carry its district [Decisions, question 11].
- **True first.**
  - Steps 13 and 14 done. "Only one district exists" [Labelling page, "Before the day"].
  - A run folder outside the code folder.
  - Not the nine collections the browser rewrites whole: "Do not run those over the break" [Labelling page, step 3]. They are step 20.
  - Run `assignments` and `grades` last, outside class hours [Labelling page, "Before the day"].
- **What he does.** Per collection [Labelling page, "On the day, for each collection"]:
  1. `node scripts/backfill-district.mjs` (the plan; opens nothing). "If it says OFF, stop."
  2. `node scripts/backfill-district.mjs --count --project <the live project id> --collection <name> --district tx-desoto` (reads only).
  3. The run:
     ```
     node scripts/backfill-district.mjs --execute --project <the live project id> --confirm-project <the same id> \
       --district tx-desoto --collection <name> --operator "<your full name>" --out <a new folder> --i-understand-this-writes
     ```
  4. When all are done: `node scripts/backfill-district.mjs --count-all --project <the live project id> --district tx-desoto --out <a new file>.json`.
  - A run cut off: "run the same command again with `--resume` and the same `--out` folder."
- **How he knows it worked.** `COMPLETE: <name>. seen N, stamped S, ...` and "Run the dry run (step 2) again: it should say `0 carry none`." The final count "should end with `COMPLETE: no record without a district in any collection.`" [Labelling page, steps 3 to 5].
- **Way back.** "Undoing a run needs its own approval" and "only works once labelling of new records has been switched off again". Dry run: `node scripts/undo-district-backfill.mjs --from <the run's folder> --project <the live project id> --district tx-desoto --collection <name>`, then the same with `--execute --confirm-project ... --operator ... --out ... --i-understand-this-writes` [Labelling page, "Undoing a run"].
- **Break check.** After step 16, readiness "shows every record carries the district and none is unknown, except line 3 for the nine of step 23" [Break plan, step 24].

### Step 17. Release the sign-in label and one-district-per-request — *before the break (break G 26 to 30)*

- **What it is.** One release that turns on `issueDistrictClaim` and `requestDistrictFromAccount`, then a made-up class to prove it [Break plan, steps 26 and 27].
- **Why it matters.** Every sign-in carries the person's district. "Nobody is signed out; nothing visible changes" [Decisions, G4].
- **True first.**
  - **Before the release,** readiness with `--expect requestDistrictFromAccount=true` "reads line 14 READY". Otherwise a class, class code or staff record with no district would drop a class from its teacher's list or refuse a teacher [Break plan, step 26; January order, "Already on from the break", G 26].
  - The release carries K2's `functions/shared/assignmentAnchors.mjs`. K2 is merged in #791 [January order, same section; Decisions, "Pull requests #791 and #792 were merged"].
  - "Decide first who the platform administrator is: the label gives that account the current district" [DRAFT runbooks, "Runbook B", "Before you start"].
  - The lead's one-line change merged (section 4).
- **What he does.** A release (`node scripts/release-firebase.mjs`, then `--execute`). Then, as a teacher with a made-up class: "sign in by PIN and by Google, assign, answer, grade, push a grade to a test Classroom course, let the scheduled jobs run for a day" [Break plan, step 27].
- **How he knows it worked.** Readiness is clean, with two exceptions: "Line 3 still names the nine of step 23. Line 6 names staff accounts that have not signed in since step 26; these are cleared in January, step 3. Nothing in the logs is refused that should not be" [Break plan, step 29].
- **Way back.** "each switch off is a release". "Any spell with the switches off leaves records without a district, and they must be backfilled again before the rules' flag" [Break plan, step 30]. "Turning the label off does not take labels away" and "some accounts carry the label and some do not" meanwhile [DRAFT runbooks, "Runbook B", "Undo"]. `scopeJobWalks` is not part of this step: it moved to step 21 [Break plan, step 28].

### Step 18. The browser carries its district — *January, before 12 Jan (January order step 2)*

- **What it is.** A release with `BROWSER_CARRIES_DISTRICT` on [January order, step 2].
- **Why it matters.** Without it, a record the browser rewrites whole loses its stamp at the next save [Go-ahead runbooks, "Step 11", "Known and accepted"].
- **True first.** "G 26 is live, so new sign-ins carry the label" [January order, step 2]. Slice N is on `main` (to come; section 3 merges). The lead's one-line change.
- **What he does.** A release (`node scripts/release-firebase.mjs`, then `--execute`).
- **How he knows it worked.** "A teacher creates an assignment and saves a preference. In the console, both records have `district`. This holds only for a teacher who has signed in since G 26: anyone else's writes carry no district until step 3 (KG22)" [January order, step 2].
- **Way back.** "A release with it off" [January order, step 2].

### Step 19. Give existing accounts the label — *January, before 12 Jan, same day as step 18 (January order step 3)*

- **What it is.** **This changes production: it writes to every sign-in account, and there is no undo.** "Gives every existing account its district label once, a few accounts a second" [Decisions, G5]. Runs `scripts/backfill-district-claims.mjs`, which refuses while `issueDistrictClaim` is off [January order, step 3].
- **Why it matters.** Existing accounts that do not sign in again (Google students, "keep me signed in" PIN students, the administrator) would otherwise never carry the label [DRAFT runbooks, "Runbook C", "What it is"].
- **True first.** Step 18 released [January order, step 3]. The district's record exists and is the only one [DRAFT runbooks, "Runbook C", "Before you start"].
- **What he does.** [DRAFT runbooks, "Runbook C"]:
  ```
  node scripts/backfill-district-claims.mjs --project <the live project id> --district tx-desoto
  ```
  "Read the counts. If 'anotherDistrict' is not 0, stop." Then:
  ```
  node scripts/backfill-district-claims.mjs --execute --project <the live project id> --confirm-project <the same id> \
    --district tx-desoto --operator "<your full name>" --out <a new directory> --i-understand-this-writes
  ```
  "The rehearsal also passed `--pause-ms 0`. On the day, leave it out."
- **How he knows it worked.** "Readiness with `--expect issueDistrictClaim=true`: line 6 READY (not rehearsed)" [January order, step 3]. "The report says COMPLETE" [DRAFT runbooks, "Runbook C", "Check it worked"].
- **Way back.** "No undo tool. The labels stay, and turning G 26 off stops new ones" [January order, step 3]. The DRAFT says "NO TOOL YET (gap 11)" [DRAFT runbooks, "Runbook C", "Undo"].

### Step 20. Backfill the nine collections the browser rewrites whole — *January, before 12 Jan, one hour after step 19 (January order step 4)*

- **What it is.** The backfill of `teacherPreferences` and "anything else line 3 still names", one collection a run, with `--browser-carries-district` [January order, step 4].
- **Why it matters.** Too early, and "a teacher's next save drops the district" [January order, step 4].
- **True first.** "Every open tab's token has refreshed with the label (KG22)" [January order, step 4]. That is at least one hour after step 19.
- **What he does.** The commands of step 16, each collection with `--browser-carries-district` added [Labelling page, step 3].
- **How he knows it worked.** "Readiness line 3 READY for every collection" [January order, step 4].
- **Way back.** "`scripts/undo-district-backfill.mjs`" [January order, step 4].

### Step 21. Scheduled jobs walk their own district — *January, week of 12 Jan at the earliest (January order step 4a)*

- **What it is.** A release with `scopeJobWalks` on [January order, step 4a].
- **Why it matters.** Turned on earlier, "real classes from 5 January would have unstamped second drafts: the finalizer would not submit work at close, presence would not expire, and frames would stay" [Break plan, step 28].
- **True first.** Steps 18, 19 and 20 done. At least one hour after step 19. "Line 11 at zero for a whole **school** day, not a break day". Readiness "will refuse `scopeJobWalks` without them once `jobWalksReadiness` requires them ... that is the report lane's change, pending; until it lands, check both by hand" [January order, step 4a].
- **What he does.** A release.
- **How he knows it worked.** "Readiness with `--expect scopeJobWalks=true` (not rehearsed). The next day: work open at a section's close was submitted, presence expired, old spotlight frames removed" [January order, step 4a].
- **Way back.** "A release with it off" [January order, step 4a].

### Step 22. Deploy the two indexes and wait for them — *January, before step 23*

- **What it is.** Two composite indexes: `assignments` (`assignedClassIds` CONTAINS, `district`) and `studentAssignmentOverrides` (`classId`, `district`) [January order, step 5].
- **Why it matters.** "A list whose index is missing or still building fails" [January order, step 5]. They are "not deployed by CI, and the emulator does not check indexes. The owner deploys them" [January order, "The indexes before step 5"].
- **True first.** The two entries are in `firestore.indexes.json` on the working branch only, not on `main`. No pull request carried them. They are now inside slice **N** (slice X was withdrawn; the lead, 2026-12-17). Precondition: N is on `main`; the first release after N merges creates the two indexes (`release-firebase` plans `firestore:indexes` as step 1 [AGENTS, "One command for a whole release"]); both must show Enabled before step 23 [January order, "The indexes before step 5"]. Until N merges the owner cannot deploy them from `main`.
- **What he does.** Nothing separate. The release creates the indexes: the release tool "deploys only the targets that diff needs, in the order indexes → functions ..." [AGENTS, "One command for a whole release"], and the lead's ruling is that it plans `firestore:indexes` as step 1 of the first release after N merges. **The raw `firebase deploy --only firestore:indexes` command that the first version of this page quoted is removed** (lead-ruled after the audit; the release does it). To read their state afterwards the Deploy guide shows `gcloud firestore indexes composite list --project mathmaster-aleks --format="table(collectionGroup,state)"` [Deploy guide, the student-assignment-overrides release]; the January page says "state READY", the lead says both must show Enabled. Whether READY and Enabled are the same word in that output: **not written down yet.**
- **How he knows it worked.** "state READY in `gcloud firestore indexes composite list`" for both [January order, step 5]. "`firebase deploy --only firestore:indexes` returns before the exemptions finish building" [`docs/reviews/2026-11-release-readiness.md`, "Index step"]: wait for READY.
- **Way back.** Not written down yet.

### Step 23. The browser's lists ask by district — *January, before 12 Jan (January order step 5)*

- **What it is.** A release with `QUERIES_ASK_BY_DISTRICT` on; "the browser switch stays on with it" [January order, step 5].
- **Why it matters.** "Under the rules of the 12th, without it every role-wide list a teacher, administrator or student screen reads is refused" [Break plan, January, "Before 12 January", 4].
- **True first.** [January order, step 5]:
  - Steps 19 and 20 done, "line 3 READY for `assignments`, `classes`, `grades` and `studentAssignmentOverrides`".
  - Step 22: both indexes READY.
  - "the owner's wording for a student's 'could not load' screen in this release". The wording: **not written down yet.**
  - Step 2's flag is true, or the student list is changed to ask by district [Decisions, "What item 10's answer means"].
- **What he does.** A release.
- **How he knows it worked.** "A teacher, the administrator and a student each see the same classes and assignments as the day before" [January order, step 5].
- **Way back.** "A release with it off" [January order, step 5].

### Step 24. The two-district rules and the flag — *January, week of 12 Jan (January order step 6)*

- **What it is.** Release the draft rules (`firestore.rules.district-draft`), then write the flag `platformFlags/districtTenancy` with `scripts/set-district-rules-flag.mjs` [January order, step 6].
- **Why it matters.** "The database itself refuses any request for another district's records. **This is the only step that can lock someone out by mistake**" [Decisions, G7].
- **True first.**
  - Slice M is merged (#803, `dc69e97c5`): the draft rules, `scripts/set-district-rules-flag.mjs` and its library are on `main` [PR plan, "Merged"; Decisions, "#803 (M) was opened"]. The tool needs a commit of `main` that has passed CI.
  - Step 23 live. "Without it, under these rules, teachers' lists show nothing" [January order, step 6].
  - A readiness report for each district with a record, under 30 minutes old: `node scripts/district-readiness.mjs --district <id> --project <the live project id> --expect issueDistrictClaim=true --json > <report.json>` [DRAFT runbooks, "Runbook F", step 2]. Lines 1, 3 and 6 READY. Before the run, read line 6's counts for staff and students [DRAFT runbooks, "Runbook F", step 2].
  - Backfill again after any switch-off spell [January order, step 6].
  - **Warning:** "releasing the draft rules while the flag is already true starts enforcement at that release, not at the tool's run. Read the flag first (readiness line 7, or the tool's dry run)" [January order, step 6].
  - The lead's recommendation to the owner is "yes, only after the labels have been complete for five school days and the rehearsals pass", done "outside school hours" [Decisions, G7].
- **What he does.** [DRAFT runbooks, "Runbook F"; January order, step 6]:
  1. Release the draft rules and confirm they are the rules deployed. How the draft file becomes the deployed rules: **not written down yet.** (`firebase.json` names `firestore.rules` only [Rules draft page, "Where the draft lives"].)
  2. The dry run: `node scripts/set-district-rules-flag.mjs --project <the live project id> --district <id> --readiness <report.json>`. Prints `DRY RUN. Nothing was written.` and a `PLAN FINGERPRINT`.
  3. The write:
     ```
     node scripts/set-district-rules-flag.mjs --project <the live project id> --district <id> --readiness <report.json> \
       --execute --confirm-project <the same id> --plan <the fingerprint> --operator "<your full name>" --out <a new directory> --i-understand-this-writes
     ```
  4. "**One tool at a time.**" Nothing else that writes district records runs meanwhile.
- **How he knows it worked.** "Readiness with `--expect enforced=true`: line 7 READY (not rehearsed). A teacher creates an assignment, saves a preference and sees their lists. A student saves a draft" [January order, step 6]. It prints `TURNED ON: platformFlags/districtTenancy … -> …` and `Receipt: <directory>`. "Keep the receipt: it is the way back" [DRAFT runbooks, "Runbook F"].
- **Way back.** "The same tool with `--turn-back --receipt <the run's receipt>`: the flag goes back to what it was, at once. Then, if needed, release the previous rules" [January order, step 6]. For the turn-back: dry run, then `--execute --confirm-project … --plan … --operator … --out … --i-understand-this-writes` [DRAFT runbooks, "Runbook F", "Way back"].

### Step 25. Sign-in requires the label — *January, week of 19 Jan (January order step 7)*

- **What it is.** A release with `claimRequired` on [January order, step 7].
- **Why it matters.** It makes the label mandatory at sign-in.
- **True first.**
  - "The sign-in fixes (KG13, KG14) are in the release. Readiness line 13 READY: every class and class code has a district" [January order, step 7].
  - The audit's note, still to be carried to the January page: "with `claimRequired` on, a staff record that names no district means its teacher cannot sign in ... Unlabelled staff records must read zero before that switch" [Handoff, "State, 23:50 UTC on 2026-12-16"].
- **What he does.** A release.
- **How he knows it worked.** "Readiness with `--expect claimRequired=true`. The administrator, a returning teacher, a new teacher, a PIN student and a new Google student each sign in" [January order, step 7].
- **Way back.** "A release with it off" [January order, step 7].

### Step 26. A second district can sign in — *January, late; before a second district is real*

- **What it is.** Five parts, in order [January order, step 8]:
  - (a) `knownDistrictsFromRecords` on (a release);
  - (b) backfill, then count, until no record lacks a district;
  - (c) readiness for the first district with `--expect enforced=true` reads line 7 READY; then write the second district's record;
  - (d) import a made-up roster;
  - (e) one test teacher and one test student sign in.
- **Why it matters.** It is the goal: "That is when a second district can safely sign in" [Break plan, "January, with classes running"].
- **True first.** [January order, step 8, "Before it"]:
  - Step 7 done. Steps 2 to 6 live.
  - The second district's record "is refused while any record lacks a district (KG15)".
  - "`classes` and `teacherDirectory` backfilled (typed) to zero, readiness line 14 READY, before the second district's record is written" (D6).
  - The item P1 (`recordWeeklyPathClassWeekGoals` stamps from the class's district) "deployed before the second district's record exists". That function is on the report lane and not on `main` (section 3).
  - D1 is merged (#800).
  - **The company-owned master account with a hardware key exists** (step 27; decisions: no second district without it). The January page now says so in step 8 [January order, step 8, "Before it", added 2026-12-17]. How the district administrators are built is the owner's choice between options A and B in `docs/plans/2026-12-17-district-admin-build-plan.md` on `claude/lane-roles-district-admins` (not read for this page beyond its header); this page does not pre-empt it.
  - The other items in step 28.
- **What he does.**
  - The completeness count, fresh: `node scripts/backfill-district.mjs --count-all --project <the live project id> --district tx-desoto --out <a new file>.json`. "It must end `COMPLETE`" [DRAFT runbooks, "Runbook G", step 1].
  - The second district's record from a profile file: dry run `node scripts/write-district-record.mjs --profile <the profile file> --project <the live project id>`; then, within 30 minutes of the count:
    ```
    node scripts/write-district-record.mjs --profile <the profile file> --execute --project <the live project id> --confirm-project <the same id> \
      --plan <the fingerprint> --completeness <the file from step 1> --operator "<your full name>" --out <a new directory>
    ```
    [DRAFT runbooks, "Runbook G", step 2]. "The record is INERT" until `knownDistrictsFromRecords` is on.
  - From then on a backfill typed with `--district` is refused; "any later backfill uses `--district-from-anchors`" [January order, step 8 (c)].
  - Importing the roster: **NO TOOL YET.** "the roster is written as a connector would write it, carrying the second district" [January order, step 8 (d); DRAFT runbooks, "Runbook G", step 4: "NO TOOL YET (gap 6)"].
- **How he knows it worked.** "Readiness for the second district: lines 1, 2 and 8 READY (not rehearsed). In the browser, neither district sees the other's" [January order, step 8].
- **Way back.** "A release with (a) off: the server then refuses the second district again" [January order, step 8]. Ending a district entirely is Runbook H (`mark-district-ended.mjs`, export, purge), each its own yes [DRAFT runbooks, "Runbook H"].

### Step 27. The company-owned master account and hardware key — *before a second district*

- **What it is.** A company-owned account for the platform's master login, protected by a hardware security key. "The current account becomes an ordinary admin of its own district" [Decisions, question 13].
- **Why it matters.** Today the master account belongs to the current district's Google Workspace, and "its IT staff can reset or suspend it". "With two districts, that would be a way from one customer's IT department into another customer's student records" [Decisions, question 13]. "No: the platform keeps working for one district. No second district should start" [same].
- **True first.**
  - The owner is choosing between options A and B in `docs/plans/2026-12-17-district-admin-build-plan.md` on `claude/lane-roles-district-admins`. That page's header says "Nothing in it is built".
  - Roles design steps 0 to 3 (the allow-list, the entry callable, the rules line). The page says "Nothing here is built" [Roles design, header]. Whether any of it is built: not stated in the documents given to this page.
  - A purchase: "a web address the company owns, an account, a hardware key" [Decisions, question 13, "Cost"].
- **What he does.**
  - "Creating the company account with a hardware key (Q1, step 4), and choosing its domain. Recommendation: before any second district signs" [Roles design, "What stays the owner's"]. The clicks: **not written down yet.**
  - Step 5, his own go-ahead: "moving the platform's tabs to the company account and making the current account its district's admin. Recommendation: the day after the company account has entered the current district once and done one support task end to end" [Roles design, same section]. The current account's `admin` and `rootAdmin` are withdrawn [Roles design, "5. The order", step 5].
  - The allow-list change that adds the company account is a code change ("the company account is added when the owner has created it") [Roles design, section 2].
- **How he knows it worked.** The company account enters the current district once and finishes one support task [Roles design, "What stays the owner's"]. A hardware-key sign-in "is the owner's account setting, not something a callable can check" [Roles design, section 3, point 1].
- **Way back.** Not written down yet. Step 5 is "the first visible change, and it is the owner's own account" [Roles design, after the order table].

### Step 28. Lawyer, the agreement and the insurance quote — *before a second district*

- **What it is.** The owner's own conversations. Sources give no commands.
- **Why it matters.**
  - "Nothing here should go to a district before a lawyer has read it" (questions 20 to 24, 31) [Decisions, "The conclusions first"].
  - The standard agreement: "Blocks: signing with a second district. Needs: a lawyer, then your yes" [Decisions, question 21].
  - Google Cloud's data-processing terms "under the company account" need step 27's account [Decisions, question 23].
  - "get a cyber insurance quote before a second district, and background-check anyone who can enter a district's data" [Decisions, question 24, answer].
  - "no start date earlier than the day separation is switched on and tested" [Decisions, question 14].
- **True first.** For the Google terms: step 27.
- **What he does.** Find a lawyer, get the quote. The documents give no steps: **not written down yet.**
- **How he knows it worked.** Not written down yet.
- **Way back.** Not applicable.

---

## 3. Merges still to come, each its own yes

None of these is merged by this page. "A general 'I accept your recommendations' is not a yes to a merge: ask for each by number" [Handoff, "TAKING OVER AS LEAD", first bullet]. After a merge, nothing is deployed.

| Slice | What it is | Needed for | The owner's yes first |
|---|---|---|---|
| **N** | The browser carries its district and its lists ask by district, and (since 2026-12-17) the two district list indexes [PR plan, "N"] | Steps 18, 22 and 23 | A yes to open: the standing yes covers B to L only [Decisions, "Standing yes to OPEN pull requests B through L"]. A yes to merge. **N is cut and has been read by two readers** (tree `a7e097921` on `dc69e97c5`); it is being re-cut once for small fixes, and awaits the owner's yes to open (the lead, 2026-12-17). |
| ~~X: the two district list indexes~~ | Withdrawn 2026-12-17: the two indexes are inside N | Steps 22 and 23 | See N. |
| **P** (server and browser part; its rules part is #796, merged) | The weekly Path goal is fixed when the week starts (decision 65) [PR plan, "P"] | The `recordWeeklyPathClassWeekGoals` item in step 26 | "Your yes to the two lines; your item 11" [PR plan, "For the owner", row P]. Step 6 first. Also "you deploy the rules" [same]. Visible: a student who never opened My Path gets a 0 in Google Classroom where automatic publishing is on [PR plan, "P"]. |
| **P1** (stamps from the class's district; report lane) | One of the second district's preconditions [PR plan, "Must be fixed before", P1] | Step 26 | "Being placed" [same table]. The lead's own change, with the audit's take. |
| **S** | The break rehearsal as tests [PR plan, "S"] | Proof, not production | His yes. "Last". (S6 is merged.) |
| **The switch-on changes** | One line each: F 22, G 26, January 2, 4a, 5, 7, 8 (a) [Go-ahead runbooks, "Step 11"; January order] | Steps 14, 17, 18, 21, 23, 25, 26 | Each merge, then each release. None has a lettered pull request in the PR plan. |
| **Q** | The pilot report [PR plan, "Q"] | Not needed for two districts | "After January"; "Ships alone" [PR plan, "Q"]. |
| **R** | The demo school and the demo district seeder [PR plan, "R"] | Not needed | "When wanted" [PR plan, "For the owner"]. |
| **V** | Modelling labs keep their scoring targets (decision 74) [PR plan, "V"] | Not needed | "Your yes to the wording" [PR plan, "For the owner", row V]. |
| **KG24** | The typed-answer grading fix | Not needed | "for review only, his decision whether it goes further" [Handoff, "Update, 16:45 UTC"]. |

**Already merged** (not asking him again): #779, A (#780), C (#781), B (#782), D (#784), F (#785), W (#790), H (#783), G (#786), U (#787), E (#788), I (#789), #794, T (#793), K with K2 (#791), L (#792), the class-joined rules (#796), O (#795), #797, J (#798), A2 (#799), D1 (#800), #801, S6 (#802, `883f57fd6`) and M (#803, `dc69e97c5`) [PR plan, "Merged", brought up to date 2026-12-17; `git log origin/main`]. The lead's earlier brief said O was not on `main`; the lead has since confirmed #795 is.

---

## 4. Not written down yet

Every item the page could not quote from a document:

1. The exact console clicks to look up teachers with automatic publishing ON (step 6).
2. Where the deletion person's name is written, and how to see it took (step 3).
3. How to see that GitHub secret scanning is on, and how to turn it off (step 4).
4. (Withdrawn 2026-12-17: the rules go out through the release tool, never by a raw `firebase deploy ... --only firestore:rules`; see step 7.) AGENTS gives the raw `firebase deploy ... --only firestore:rules`, and says the provenance check is run by the listed deploy paths, a list the raw command is not on [AGENTS, "Deploy"].
5. A written rollback for a rules deploy (step 7). Which rules are live now is not a gap in the documents: it is recorded nowhere, and only the owner can see it in the console.
6. The command to export "the fall's usage numbers" (step 9, break step 1).
7. The command to export the sign-in accounts (step 9, break step 2).
8. How to create the scratch project, and the command that compares record counts between it and production (step 9, break steps 5 and 6).
9. Console steps "B1 to B6" and checks "A1 to A6" of the address move. The break plan cites them; the address page has no such numbering; the break plan now says the citation points at nothing (step 12).
10. The Google OAuth client and consent-screen clicks. The address page points to `docs/plans/2026-12-08-retire-aleks-name.md`, section 2, which this page did not read (step 12).
11. The one-line switch changes for break F 22 and G 26 and January 2, 4a, 5, 7 and 8 (a): no lettered pull request carries them (section 3).
12. How the draft rules file becomes the deployed rules (step 24).
13. The `gcloud ... | grep` check for the `assignments` index (step 22). The Deploy guide gives it only for `studentAssignmentOverrides`.
14. A way back for the two indexes (step 22). Slice X was withdrawn; **N carries the indexes**, and N is cut, read and awaiting the owner's yes.
15. The owner's wording for a student's "could not load" screen (step 23).
16. An undo for the claims backfill: "NO TOOL YET (gap 11)" (step 19).
17. A tool to import a made-up roster: "NO TOOL YET (gap 6)" (step 26).
18. How to create the company-owned account, domain and hardware key, and a way back (step 27).
19. The lawyer, the quote and the other conversations (step 28 and section 6).
20. (Was: the check that unlabelled staff records read zero before `claimRequired`. It is now written, in the January page's paragraph "Staff records before step 7": the count must read zero, and readiness line 6 lists them. Step 25 follows it.)

---

## 5. Settled by the lead on 2026-12-17, and what is still open

The first version of this page listed nine disagreements and picked neither side. The lead ruled on them on 2026-12-17. Each ruling is applied; where a page was wrong, the page was edited and the edit says what changed and that the lead ruled it.

| # | The ruling | Where it is applied |
|---|---|---|
| 1 | O (#795) is on `main`. The PR plan's lists and the owner's table are brought up to date from `git log origin/main` and the decisions page, each row with its pull request number and merge commit (through #803). | PR plan, header, "Merged", "Waiting", the owner's table and the lead's table |
| 2 | No pull request carried the two composite indexes. Slice X was cut as an idea and then **withdrawn (lead, 2026-12-17)**: the indexes are inside slice N, and the first release after N merges creates them. Precondition for step 5: N on `main`, both indexes Enabled. | PR plan ("Waiting", the owner's table, "Files no pull request changes"); January page, "The indexes before step 5"; step 22 and section 3 of this page |
| 3 | `AGENTS.md` wins: indexes, functions, path-admin, rules, Hosting. | Break plan, step 18; step 12 of this page |
| 4 | The decisions page wins on the address move (decision 66; decision 64 for the extensions, "once the `.com` removal is released"). The break plan's "B1 to B6" and "A1 to A6" point at nothing; they stay "not written down yet". | Break plan, steps 17 and 19; step 12 and section 4 of this page |
| 5 | (Lead-ruled, corrected after the audit.) The rules go out inside the first release, never as a separate deploy, never by the raw command, never today. The first version said a stand-alone rules deploy before F22. One deploy carries #779, #782, #784, #796's class-joined rules and #777's `districts` rule. Which rules are live now is recorded nowhere; only the owner can see it in the console. | Break plan, new step 20a; step 7 of this page |
| 6 | Backups: three sources side by side, as one question for the owner. Not resolved. | Below |
| 7 | January step 8 gains the precondition that the company-owned master account with a hardware key exists, with a pointer to the district-admin build plan, whose options A and B are the owner's choice. | January page, step 8; steps 26 and 27 of this page |
| 8 | F22's check: readiness during the break (no school hours); the "after a school hour" look is the first school day's confirmation. Both are said. | Break plan, step 24; step 14 of this page |
| 9 | Step 4a against step 6: read from the code. | Below |

**The backups question for the owner (ruling 6, not resolved).** Three documents say different things about backups:
- "Still with you", item 4: "Look up which backups are switched on today (Google Cloud console, Firestore, 'Disaster recovery')" [Decisions, "Still with you"].
- Decision 64 (2026-12-12): "point-in-time recovery is on with 7-day retention (since 2026-12-11); scheduled backups are off. So a district can be told that backup copies of a deleted student's data are gone within 7 days" [Decisions, question 64].
- Question 17's answer (2026-12-10): "daily backups kept 14 days, point-in-time recovery on, 'backups expire within 30 days' in agreements, server logs kept 30 days" [Decisions, question 17].
- The one question: should daily scheduled backups, kept 14 days, be turned on, as question 17's answer says, given decision 64 says scheduled backups are off and the district is to be told "7 days"? The sentence in the agreement depends on the answer.

**Step 4a against step 6 (ruling 9, read from the code).** The code forces no order, so either order works.
- `jobWalksReadiness` (`functions/shared/districtTenancy.mjs`) makes `scopeJobWalks` wait for `stampNewWrites`, `requestDistrictFromAccount`, `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim` all on, and for zero records without a district in each of the 14 walked collections. Readiness line 11 must also be at zero [`scripts/lib/districtReadiness.mjs`, lines 355 to 395].
- The rules flag tool and readiness line 7 name neither `scopeJobWalks` nor job walks (`scripts/lib/districtRulesFlag.mjs`, `scripts/lib/districtReadiness.mjs`).
- The only thing the two share is the same count: zero records without a district in the collections the browser rewrites whole (presence, checkpoints, spotlight frames among them).
- The lead recommends 6 before 4a only if there is a reason outside the code. The January page now says "either order" and why [January order, "Order of step 4a and step 6"].

**What this pass could not settle:**
1. **How the draft rules file becomes the deployed rules** (step 24). M is merged and the tool is on `main`, but the January page still says only "release the draft rules and confirm they are the rules deployed", and the draft file is named by nothing in `firebase.json`.
2. **`main`'s CI on `dc69e97c5` was pending** when this was written. No deploy until it is green [AGENTS, "Deploy"].
3. **The district-admin build plan** is on `claude/lane-roles-district-admins`. Only its header and audit table were read for this page, so its options A and B are named but not described.
4. **`scripts/report-mastery-readers-v5.mjs`** is still not on `main`, so the mastery measurement (section 6) cannot be run from `main` yet.
5. **The switch-on one-line changes** still have no lettered pull request (section 4, item 11).

---

## 6. Other items of the owner's that are not on the road to two districts

Same source for all: Decisions, "Still with you", unless named.

| Item | Mark | What it is, and what is written down |
|---|---|---|
| Where the database and stored files are located (item 5, question 18) | can be done today | "read it in the Firebase console and tell the lead". The clicks: not written down yet. |
| What backups are on today (item 4, question 17) | can be done today | The path given: "Google Cloud console, Firestore, 'Disaster recovery'". See section 5, "The backups question". |
| Confirm both AI accounts are on paid terms that do not train on our content (item 6, question 25) | can be done today | Keep dated copies. When Claude replaces them, check the Anthropic account too. How: not written down yet. |
| Start the ClassLink, Clever and Edlink conversations (item 7, question 26) | can be done today | "build none until a district asks". Not written down yet beyond that. |
| Book the screen-reader reviewer and the report's signer (item 8, question 27) | can be done today | Not written down yet beyond that. |
| A person checks a screen reader before the three hidden-text helpers change (item 14) | can be done today | Source: `docs/accessibility/2026-12-11-hidden-text-placement.md`, "Recommendation". |
| The three modelling-lab counts (question 74 (c)) | can be done today | "counts in the Firebase console's Firestore query builder (the 'Count' result)". Collections: `modelingLabDefinitions` (all documents; those where `evaluation.objectiveExpression == null`) and `modelingLabSubmissions` where `result` exists [Modeling lab page, section 2]. Whether teachers are told is his, after he sees the counts. |
| Read-only mastery measurement (the owner alone) | can be done today, but see note | `node scripts/report-mastery-readers-v5.mjs --project <project-id> --class <classId>` for one class, then without `--class` for the district [Mastery runbook, sections 1 and 2]. The script is still not on `main` (checked in git, 2026-12-17, after #803). |
| Republish the extensions; the `.com` domain | before the break | Step 12 and section 5, ruling 4. |
| A simple way for teachers to report a bad question (item 13) | not urgent | "decide ... nothing is built". |
| The restroom pass design | not on this road | The owner has answered none of its questions yet [Handoff, "State, 00:15 UTC on 2026-12-17"]. |
