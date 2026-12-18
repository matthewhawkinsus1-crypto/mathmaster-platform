# The first release: what it carries, how it runs, and how to check it

> **Not all of this is on `main`.** This page lives on the lane branch `claude/lane-first-release-readiness`. It describes `main` and the pull requests and lane work named below. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-17, about 21:30 UTC. **For:** the owner, through the lead, after an audit read. **By:** the first-release readiness lane. **Status:** a design and checks page. Nothing was deployed, nothing was run against any Firebase project, nothing was written to production. Every check below was run in a local checkout, with no project.

**Compared:** what is live, `7a5d4732a` (Release 12, #778; Hosting and functions, by the owner's word on 2026-12-17), with `origin/main` at `92258ee18` (#812 merged at 19:34 UTC), **then refreshed on `f27e5a596`** (#813 and #814) **and on the release candidate `33782fbd1`** (`33782fbd13e634fb070afce3ce4dc6ddcfe4c880`, tree `1fbb1a5c3439684b764b1c2b2f1cdfa52fc3466b`; #817, the documents fix, merged at 01:31 UTC on 2026-12-18). What each refresh changed is in "Refreshed on `f27e5a596`" and "Refreshed on `33782fbd1`" below; every other check named with `92258ee18` was run there, and the refresh says which of them `#813` and `#814` could change. Where #811, #813 and #814 matter, they were also merged together onto `92258ee18` in a scratch checkout (no conflict) and checked there; that trial is called "main + 811/813/814" below.

**Source key.** AGENTS = `AGENTS.md`. Steps page = `docs/plans/2026-12-17-owner-steps-to-two-districts.md`. Decisions = `docs/commercial/owner-decisions.md`. Handoff = `docs/handoffs/district-platform-lead.md`. Live-build study = `docs/plans/2026-12-17-live-build-against-main-rules.md` on `claude/lane-rules-matrix`. Switches page = `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. Deploy guide = `docs/DEPLOY_FROM_CLOUD_SHELL.md`.

---

> **Agreed plan** (the owner's answers to section 6, relayed by the lead on 2026-12-17 and recorded on the decisions page):
> 1. **The release is `main` after #813 and #814**, and after #817 (the documents fix, merged on the owner's "Merge 817 now"): **`33782fbd1`**. **`main` is frozen from the evening before** the release.
> 2. **Slice R (#811) is out** of the first release.
> 3. **#814 is in** (merged).
> 4. **FAULT5 and NOCALC are out.**
> 5. **The documents are corrected now** (done: #817) **; the scripts after the release** (section 2).
> 6. **If the release stops part-way, run the printed `Finish with:` command**; no rollback unless the site is broken for users.

## For the owner, in plain words

**What the release carries.** 36 merged pull requests (#779 to #814, less #811, and #817), not only #798 to #817: everything merged since Release 12 is in it, because none of it has been deployed. In release terms that is five parts, in this order: **two new indexes, all 268 server functions (one of them new), the four Path admin functions, new security rules, and a new web build.** The rules change comes from four pull requests (#779, #782, #784, #796); #777's rules were already live.

**What a teacher or student notices, with every district switch off.** Almost nothing, and nothing new to learn:
- **Teachers** see TEKS & Mastery's Student Matrix and Item Analysis filled from today's lessons (#795, your decision 69).
- **Students** see the graphing calculator take the keyboard focus when it opens (#810), and a refused Live Challenge join waits a moment before it tries again (#806).
- **Only when something goes wrong:** a failing My Path week freeze is tried once, not on every redraw (#786); one bad assignment no longer stops the Classroom grade jobs for the others (#788); a student who keeps trying to link a Google account to an ID that is already linked is locked out of linking for 10 minutes after 8 tries, with today's message (#792); two people creating the same student ID at the same moment no longer both succeed (#812).
- **A password-sign-in teacher whose address was never verified** loses access to teacher records under the new rules (#779). Your step B (the Steps page, step 2) is the check for that; #813 is the tool that counts them.

**Every district switch is off on `main`,** and so is every other switch that was added since Release 12. Checked in the code and by 244 tests (section 3).

**The order is safe.** The release tool deploys indexes, then functions, then the Path admin functions, then rules, then Hosting, and stops before rules and Hosting if any function did not ship or does not prove it serves the new commit. This matches the lead's rulings: rules ride inside a release, in AGENTS order; Hosting is never first. Since #817, `AGENTS.md` and the Deploy guide's Block 2 name the release tool as the only release route, and quote its real finish lines. **What still disagrees with the rulings is in scripts, not documents** (section 2): the report's printed rules rollback, five scripts that deploy rules raw, and the `--continue-after-function-failure` flag. None of them is in the release tool's path. **Use only `node scripts/release-firebase.mjs` for this release.**

**A browser tab left open from before the release** keeps working with the new functions and the new rules: no server function changed what it accepts, and the answers differ only in two edge cases (a second `createStudentAccount` racing for the same ID is refused; the Google-link lock can come sooner for a student retrying an already-linked ID) (section 3). It shows the "new version" notice and should be reloaded.

**What it takes.** About 81 minutes of function deploys (the tool's own estimate for 36 groups), plus the indexes, Path admin, rules, the web build and its upload. Plan for two hours, outside class hours, in `tmux`.

**Six questions are yours** (section 6). The first is the one that sets the rest: **which commit is released, and when `main` stops moving before it.**

---

## The rules change, measured

The repository keeps a table of what the rules allow, measured in the Firestore emulator for every kind of sign-in, collection and action: `tests/rules/districtIsolationMatrix.expected.json`. It exists at both `7a5d4732a` and `92258ee18`, so the two can be compared cell by cell (compared here, 2026-12-17).

- **91 cells change. Every one goes from allowed to refused. None is widened.** (87 "allowed" and 4 "allowed without the record" become "refused".)
- **Today's sign-ins lose 24 cells, all in two collections:** writing the Path question bank (`pathQuestionBank` create, update, delete) and everything in the exam question bank (`examQuestionBank` get, list, create, update, delete), each for teacher, administrator and root administrator. Reading the Path question bank stays allowed.
- **The other 67** are writes by a sign-in carrying another district's key. No sign-in carries a district key today.
- **Not in the table:** #779 (an unverified email decides nothing). The table's test sign-ins all have verified emails. Step B is the check for that change.

**How we know the live build never uses what it loses.** Every place the live build's browser code names either collection was listed with `git grep "pathQuestionBank\|examQuestionBank" 7a5d4732a -- src` (and the same on `main`, with the same result):
- `src/platform/path/pathBankSimulationService.js:20` **reads** `pathQuestionBank` (`getDocs`). Reading stays allowed.
- `src/components/admin/PreproductionReset.jsx:58, 60` names both only as **labels** on the reset screen. The reset itself is a server call (`teacherAdmin.resetPreproductionTestData`, line 121); the server is not bound by these rules.
- The other matches are comments and a sentence on a screen (`PathCoverageAudit.jsx:430`, `SimulatedStudentExperience.jsx:54`, `pathBankSnapshotCache.js:5`). Seeding the bank goes through server calls (`seedPathQuestionBank`, `initializeStarterPathQuestionBank` in `pathCoverageService.js`).
- No browser code builds either name from pieces: the only other `QuestionBank` names in `src/` are function names (`buildSimulationQuestionBank…` in `src/platform/simulation/teacherPathRuntime.js`), not collection names, and every `collection(db, <name>)` that uses a variable uses a named constant for a different collection.

Not checked: someone writing to either collection from the Firebase console or another tool with a browser sign-in. The console is not bound by these rules either.

## 1. What changed between `7a5d4732a` and `main`

`git diff --name-only 7a5d4732a..92258ee18` lists 671 files. The release tool sorts them into targets with `classifyChangedFiles` (`scripts/lib/releasePlan.mjs`). I ran the tool's own planning functions offline on that diff (the same `classifyChangedFiles`, `selectFunctionsForChange` and `buildReleasePlan` the script calls, with `--since 7a5d4732a` fixed and no network; the script itself was not run, because its plan mode reads the live site first). Result:

| Release part | Why it is in | What changes at deploy |
| --- | --- | --- |
| **Firestore indexes** (`firestore:indexes`) | `firestore.indexes.json` (#805) | Two composite indexes are added, none removed: `assignments` (`assignedClassIds` array-contains, `district` ascending) and `studentAssignmentOverrides` (`classId`, `district`). **Nothing uses them with the switches off:** every server query that asks by `district` runs only when `scopeJobWalks` or `requestDistrictFromAccount` is on, and the browser's only when `QUERIES_ASK_BY_DISTRICT` is on (`git grep "where(['\"]district"` in `functions/` and `src/`, 20 places, each behind one of those). The deploy returns when the build is requested, not when the index is ready (`scripts/deploy-persistence.sh`, its own comment); nothing in this release waits on them. |
| **Server functions, default codebase** (`functions`) | 35 files under `functions/` and the default codebase's four predeploy scripts | **All 268 are redeployed.** `node scripts/functions-manifest.mjs --compare 7a5d4732a`: 267 at `7a5d4732a`, 268 on `main`; **added: `stampCreatedAskTeacherQuestion`; removed: none; changed definition: none** (trigger, region, memory, schedule and the rest identical). Why all 268 anyway: (a) the four scripts in the default codebase's predeploy (`write-functions-provenance.mjs`, `build-ccmr-v2-1-production-release.mjs`, `sync-functions-weekly-planner.mjs`, `sync-functions-teams-sync.mjs`, as listed in `firebase.json`) each gained one line, the operator load guard's import (#783), and the planner deploys every function when a predeploy script changes; (b) without that rule, 266 of 268 still load changed code (`functions/lib/districtRequest.js`, `auth.js`, `functionsCommon.js` and others). So a code change reaches every function even where its definition is the same, and every one is a redeploy. |
| **Path admin functions** (`functions:path-admin`) | the vendored `functions/shared/` files and two build scripts | `node scripts/functions-manifest.mjs --dir functions-path-admin --compare 7a5d4732a`: 4 and 4, **every definition identical** (`getCoursePathReleaseJobV2`, `getCoursePathReleaseStatusV2`, `publishCoursePathReleaseV2`, `resumeCoursePathReleaseV2`). Their vendored copy of `functions/shared/` changes. The two build scripts changed by the load-guard import line only. |
| **Firestore rules** (`firestore:rules`) | `firestore.rules` (#779, #782, #784, #796) | 146 lines added, 83 removed. Below. |
| **Realtime Database rules** (`database`) | not in this release | `database.rules.json` did not change. |
| **Hosting** (the web build) | 44 files: `src/`, `functions/shared/` (the browser imports it), `package.json`, `scripts/build-firebase-hosting.mjs` | A new browser bundle. `npm run build`, `npm run build:firebase` and `node scripts/check-first-load-budget.mjs` all pass on `92258ee18` ("First-load budget: within baseline"); the built `dist/mathmaster-build.json` names `92258ee18b9d`, clean. |
| Deployed by nothing | `firestore.rules.district-draft` (#803), `scripts/build-ccmr-fidelity-v2.mjs` | The plan prints these under "NOTE: not mapped to a target". Expected: the draft rules are deployed by nothing until the promotion slice. |

### The rules: what changes at deploy, and for whom

From `git diff 7a5d4732a..92258ee18 -- firestore.rules`, read in full. These agree with the Live-build study (whose "174 lines added" includes the 28 lines of the index file; the rules file alone is 146).

| Pull request | The change | Who it reaches at deploy |
| --- | --- | --- |
| #779 | `verifiedEmail()`: the 45 rule comparisons that matched a record to a teacher by `request.auth.token.email` now read the address only when `email_verified` is not `false` | **A signed-in teacher whose token says `email_verified: false`.** Every teacher-by-address rule refuses them (roster, presence, support notes, contact logs, ask-teacher answers, spotlight, Live Challenge rooms and reports, class rewards, grade transfer). Google sign-ins are always verified. Students sign in by PIN and are matched by `studentId`, not address. The Live-build study measured that such an account is already sent to the linking screen at sign-in today; your step B decides whether any exists. |
| #782 | `pathQuestionBank`: read by teachers, written by no browser. `examQuestionBank`: no browser reads or writes, root administrator included | Nobody, in practice. The live build only reads `pathQuestionBank` (`src/platform/path/pathBankSimulationService.js:20`, `getDocs`) and names `examQuestionBank` only as a label in the preproduction reset screen (`git grep` at `7a5d4732a`, checked here). |
| #784 | `browserDistrictKeyAllowed()` on 18 create and update statements: a browser may write a `district` key only as its own claim | Nobody today: no sign-in carries a district claim (`issueDistrictClaim` off) and no record carries a district (`stampNewWrites` off), and a write with no `district` key is decided exactly as before. Later, after stamping: a tab still on the live build that uses Duplicate on a labelled assignment is refused (Live-build study, "After stamping"). |
| #796 | `classJoinedAt` unchanged on a roster row update, absent on a browser create | Nobody: no code on `main` writes the field (`git grep classJoinedAt -- functions src` finds nothing at `92258ee18`, checked here) and the live build never names it. |

**Cell by cell:** see "The rules change, measured" above.

If **#811** merges first, the release also carries slice R: `districtAdmin()`, `platformAdmin()` and the `adminHere()` / `adminOfParent()` helpers, each `rootAdmin() ||` the new check. It reaches nobody while no sign-in carries `districtAdmin` or `platformAdmin` (both labels are issued only behind `ROLE_SWITCHES.issueRoleClaims`, off, and `platformAdmin()` compares the address with an empty list in the rules). The Steps page, step 2, says the read-only VERIFY tool (#813) would also count live sign-ins already carrying an administrator label; that count should be 0 before any release that carries R.

### Every merged pull request, one line each

"Seen with switches off" answers: does a student or teacher see anything different after the release, with every district switch as shipped? "Nothing" means the switch ledger boxes the code (b) or (c), or the change is outside the product. Box (a) is an approved change and (d) a fix, both acting with the switches off (the switch ledger under `docs/plans/`, and each pull request's own description).

| PR | What it is | Part of the release | Seen with switches off |
| --- | --- | --- | --- |
| #779 | Rules: an unverified email decides nothing | rules | Only by a teacher token with `email_verified: false` (above) |
| #780 | Four date-pinned tests no longer depend on the calendar | none (tests) | Nothing |
| #781 | Switch ledger: one record per source file | none (scripts, documents) | Nothing |
| #782 | Rules: no browser writes the shared question bank; the exam bank closed | rules | Nothing (no live screen writes either) |
| #783 | Operator scripts: one load guard on every tool | none in itself; its one-line change to the default codebase's four predeploy scripts makes the plan redeploy every function | Nothing |
| #784 | Rules: a browser writes `district` only as its own; Duplicate drops the source's `district` | rules, Hosting | Nothing (no record carries a district) |
| #785 | Four small server fixes (read-scope audit in one transaction; Honors repair names a verified email; roster messages name no value; the admin list leaves the browser bundle) | functions, Hosting | Nothing (#785's own description; box d and c) |
| #786 | My Path: a failing week freeze is tried once, not on every redraw | Hosting | Only when a freeze fails: the page stops calling it in a loop |
| #787 | District records: a feature a record does not store reads as off | functions, Path admin, Hosting (shared file) | Nothing (district records are read by nothing with the switches off) |
| #788 | Classroom checkpoint jobs: one refused assignment no longer stops the pass | functions | Only when an assignment is refused: the others' grades still reach Google Classroom; the run fails at the end naming it |
| #789 | Student deletion that can resume; the scoped student purge tool | functions (`permanentlyDeleteStudent`, presence archive), scripts | The root administrator's "permanently delete" works as before, now resumable; the presence archive writes nothing for a row marked for deletion. Teachers and students: nothing |
| #790 | Switch ledger: printed, not tracked | none | Nothing |
| #791 | District wiring part 1: jobs by district, each record's own district, readiness tools | functions, Path admin, Hosting (shared files), scripts | Nothing (a district list that cannot be read is now logged before the run fails, box d) |
| #792 | Sign-ins, the class list and Live Challenge per district | functions | `linkGoogleAccount`: a refused link leaves no alias, and an already-linked ID counts toward the lock (8 tries, 10 minutes, today's words) (Switches page; `docs/plans/2026-12-14-switches-off-audit.md`). The rest is behind `requestDistrictFromAccount` |
| #793 | Documents | none | Nothing |
| #794 | My Path freeze driver (test fix) | none | Nothing |
| #795 | TEKS & Mastery fills from today's lessons (decision 69) | Hosting | **Teachers: yes.** Student Matrix, Item Analysis and the JSON export are built from the screen's own copy of the assignments (box a) |
| #796 | Rules: a browser cannot write when a student joined a class | rules | Nothing |
| #797 | CI runs the two-district rehearsal | none | Nothing |
| #798 | One creation stamp, for ask-teacher questions | functions (**the one new function**) | Nothing: `stampCreatedAskTeacherQuestion` returns `{ outcome: "off" }` at once unless `requestDistrictFromAccount` and `stampNewWrites` are on (`functions/lib/creationStamp.js:85`). Cost: one billed run per new ask-teacher question. It is the same kind of trigger (Firestore, v2) as ones already live |
| #799 | Sign-in does not stamp a staff record from a district decided by its absence | functions | Nothing |
| #800 | Student purge: the assume-current-district flag is checked | none (scripts) | Nothing |
| #801 | CI-reading coverage test | none | Nothing |
| #802 | Rehearsal section 6 | none | Nothing |
| #803 | The two-district rules draft and the flag tool | none (`firestore.rules.district-draft` is deployed by nothing) | Nothing |
| #804 | Graph Feature Rush driver | none (tests, CI) | Nothing |
| #805 | Slice N: the browser carries its district | indexes, Hosting | Nothing (`BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` off; the build folds them to today's code) |
| #806 | Live Challenge: a refused join waits before it retries (up to 8 s) | Hosting | **Students, when a join fails:** retries pause 1, 2, 4, 8 s instead of firing at once; the failure sentence clears when the join succeeds |
| #807 | District administrators A1: role labels at sign-in | functions | Nothing (`ROLE_SWITCHES.issueRoleClaims` off). The root administrator's own staff record is now read at sign-in: one more read, same answer |
| #808 | Pasted-list rostering | Hosting | Nothing (`PASTED_LIST_ROSTERING` off: the button is not drawn) |
| #809 | Calculator test drivers wait for focus | none (tests) | Nothing |
| #810 | Graphing calculator takes the focus when it opens | Hosting | **Students: yes.** A new row takes the keyboard focus as it appears, so typing works at once |
| #812 | `createStudentAccount`: two calls for one ID cannot both create the account | functions | Only in a race: the second call gets "That student ID already exists…" |
| #813 | Read-only report of password-sign-in teachers with an unverified address (the step B tool) | none (an operator script, its tests and one `package.json` line; the line puts Hosting in the plan, which is there anyway) | Nothing |
| #817 | The release documents name one route: `AGENTS.md`'s normal release and the Deploy guide's Block 2 run the release tool; a test pins both (RELEASEDOCS) | none (documents and a test) | Nothing |
| #814 | Only an answer builds a mastery evidence event; a step or an authorized replacement builds none | functions (`functions/shared/submissionIngestion.mjs`), Path admin's vendored copy, Hosting rebuild | Nothing on any screen at once. From the release on, mastery is built from answers only: a step or replacement no longer takes an answer's place (the owner's decision: no repair of mastery already stored) |

---

## 2. How the release runs, step by step

Read from `scripts/release-firebase.mjs`, `scripts/lib/releasePlan.mjs`, `scripts/lib/releaseExecutor.mjs`, `scripts/deploy-hosting-resilient.sh` and AGENTS "Deploy", all as on `92258ee18` (the script is byte-identical on this branch). The plan in the "Steps" column is the one the offline run produced for `92258ee18`; with #811, #813 and #814 merged it is the same (checked on the trial).

| # | Step | Safeguards | If it fails, what is left half-done | The way back |
| --- | --- | --- | --- | --- |
| 0 | **Plan only:** `node scripts/release-firebase.mjs`. Reads `https://mathmaster-aleks.web.app/mathmaster-build.json` for the live commit, diffs, prints the plan | Deploys nothing. Refuses if the live commit cannot be read or is not in the checkout | Nothing | n/a |
| 1 | **`--execute`:** asks you to type the project id | Wrong answer: nothing deployed | Nothing | n/a |
| 2 | **Gate: provenance** (`scripts/check-deploy-provenance.mjs`): HEAD contains `origin/main`, the tree is clean, and `ci.yml`'s run for this commit's push to `main` passed | Refuses (exit 5) otherwise. The override `MATHMASTER_DEPLOY_ALLOW_UNVERIFIED_CI=1` is for a hotfix only | Nothing | n/a |
| 3 | **Gate: discovery** (`scripts/verify-functions-discovery.mjs` with all 268 names): the codebase loads from its real entry point | Refuses otherwise. Passed here on `92258ee18` (268 discovered) | Nothing | n/a |
| 4 | The report `release-reports/release-<time>-<sha>.json` is written, then rewritten after every step, with `resumeCommand` | The tool asks `platformBuildInfo` which commit the functions serve now, for the rollback line | Nothing | n/a |
| 5 | **Indexes:** `npx firebase deploy --only firestore:indexes --non-interactive` | Up to 3 tries for a retryable failure. A failed index step **ends the release** | The two indexes may be requested; nothing else changed | None needed: an index nothing queries costs nothing (the report's own rollback line) |
| 6 | **Functions group 1, alone:** `calibrateLiveChallengeClock` | Per group: up to 3 tries with growing waits for quota, a cancelled build, a discovery timeout or the network; then the group is split in half down to single functions, so one broken function is named and the rest still ship | One function on new code, the rest old. Release continues to the next group; it stops at step 9 | The printed retry command, or the functions rollback below |
| 7 | **Group 2, "early":** `inspectStudentResponse`, `syncGradeToClassroom`, `syncSectionGradeToClassroom` | Same, and **if one of these does not deploy, every later function group is held** | Two of 268 groups new, the rest old | Same |
| 8 | **Groups 3 to 35:** the other 263 functions in groups of 8, alphabetical, 45 s apart; `platformBuildInfo` is last in group 35. `stampCreatedAskTeacherQuestion` is in group 31 (it is created, not updated) | Same | A mix of old and new functions. **Safe for users**: no callable changed what it takes or answers (section 3) | Same |
| 9 | **Verify:** calls `platformBuildInfo`; it must report this checkout's full commit | 3 tries. A failed function, a wrong commit or no answer **stops the release before Path admin, rules and Hosting** | All default functions new (or some failed); Path admin, rules and Hosting old | Printed `Finish with:` command (redeploys the failed ones and `platformBuildInfo`, then `--only path-admin,rules,hosting`) |
| 10 | **Browser access:** every callable's Cloud Run service must let `allUsers` invoke it; the tool grants it where missing (`scripts/verify-callable-access.mjs` logic, via `gcloud`) | A callable still unreachable, or `gcloud` unable to check, **stops the release the same way** | As step 9, plus IAM bindings added (that is the fix, not harm) | `node scripts/verify-callable-access.mjs --fix --codebase default`, then the held targets |
| 11 | **Group 36, alone:** `closeOverdueLiveChallengeRounds` (the scheduled Live Challenge sweep) | Deployed only if every function shipped and steps 9 and 10 passed; otherwise held, **even with `--continue-after-function-failure`** | The old sweep keeps running beside new callables | Retry command names it |
| 12 | **Path admin:** `npx firebase deploy --only functions:path-admin --force`, with its predeploy (provenance file, `build-course-path-release-v2.mjs`, `sync-path-admin-runtime.mjs`; all three exit 0 here and leave the tree clean) | Up to 3 tries. A failure **ends the release before rules and Hosting** | New default functions; old Path admin, rules and Hosting | Retry `--only path-admin,rules,hosting`; or the report's Path admin rollback (`git checkout <base>`, then `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only path-admin`) |
| 13 | **Rules:** `npx firebase deploy --only firestore:rules` | Up to 3 tries. A failure **ends the release before Hosting** | New functions, old rules, old Hosting: exactly the state every open tab is in after a normal release, which section 3 shows is fine | Retry `--only rules,hosting` |
| 14 | **Hosting:** `npm run deploy:hosting` (`scripts/deploy-hosting-resilient.sh`): provenance again, `npm run build:firebase`, upload at concurrency 4, transport retries, then reads the live `mathmaster-build.json` until it names the built commit | AGENTS: "If Hosting times out, rerun only `npm run deploy:hosting`" | New functions and rules, old web build: the "old tab" state again, fine | Rerun `npm run deploy:hosting`. To go back: Firebase console → Hosting → Release history → the release built from `7a5d4732a` (the report prints this) |
| 15 | **Live-site check:** `node scripts/check-live-site.mjs --project … --expect-sha <HEAD>` loads the page signed out in headless Chromium | Needs Playwright with a browser; without one it reports **skipped** and says to check by hand. Whether Cloud Shell has one: **not checked** | n/a | A failed check prints the Hosting rollback |

The script exits 0 only when every step passed and the live-site check did not fail. Its last lines on success are `Release complete: firestore:indexes, functions, access:functions, functions:path-admin, firestore:rules, hosting.`, `Functions verified: platformBuildInfo serves <sha>.`, `Browser access verified: …` and `Live site started cleanly.`

**The functions rollback**, as the report will print it: the functions served `7a5d4732a` before; the grades split (#561, `97d61e261`) is inside `7a5d4732a` (GitHub compare: `7a5d4732a` is 1,497 commits ahead of it), so the rollback is **available**: `git checkout 7a5d4732a`, then `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only functions`. `stampCreatedAskTeacherQuestion` keeps running after a rollback (inert while the switches are off) unless deleted with `npx firebase functions:delete stampCreatedAskTeacherQuestion`.

### Where the script and the rulings disagree

The lead's rulings (Handoff, 2026-12-17; Steps page, step 9 and section 7): the rules go out inside a full release through the release tool, in the AGENTS order, after the provenance check, outside class hours, never alone and never by the raw command; the address page's Hosting-first order is not used.

**Where they agree:** the script's order is indexes → functions → Path admin → rules → (Realtime Database rules) → Hosting (`ORDER` in `releasePlan.mjs`); Hosting is never first and never in a raw command (`deployCommandFor` refuses one); rules and Hosting are held when a function fails or is unproven; every run passes the provenance gate. The one addition to AGENTS's list is the Realtime Database rules step, between rules and Hosting; it is not in this release.

**Where something in the repository disagrees** (2 and 3 were closed by #817 on 2026-12-18; they stay listed, marked closed, so the record reads):

1. **The report's rules rollback is the raw command, alone.** `rollbackSteps().rules` prints: `git checkout <base> -- firestore.rules && npx firebase deploy --only firestore:rules --project …`, then "roll Hosting back too". That is the raw rules deploy the lead ruled out, run from a tree it has just made dirty, with no provenance check (`firebase.json` has no Firestore predeploy). It is in the report every release writes.
2. **Closed by #817.** Before it, **AGENTS "Deploy", "For a normal release",** showed `firebase deploy --project mathmaster-aleks --only firestore:rules[,functions:<exact-name>,...]` as the release command. On `33782fbd1` that block runs `node scripts/release-firebase.mjs` and says never to deploy rules alone or raw.
3. **Closed by #817 (the documents); the script remains (see 4).** Before it, **the Deploy guide's Block 2** called `bash scripts/deploy-v5-preproduction.sh` "the preferred deployment" for a full release. That helper deploys functions with `deploy-functions-in-groups.sh` (no first, early or last groups), then the raw rules command, then Hosting; it deploys **no indexes and no Path admin functions**, and does not verify `platformBuildInfo` or browser access. The guide's own text describes the helper's order two ways: `docs/DEPLOY_FROM_CLOUD_SHELL.md` line 56 says rules and Hosting, then functions; the helper itself deploys functions first, then rules (`scripts/deploy-v5-preproduction.sh` lines 74 to 78). The Steps page, step 9, quoted that helper's finish line; it now quotes the release tool's. On `33782fbd1` Block 2 runs the release tool and says why the helper is not a release route.
4. **Other commands that deploy rules raw:** `npm run deploy:path-admin` (Path admin with `firestore:rules`, then Hosting, with no default functions first), `npm run deploy:persistence` (`scripts/deploy-persistence.sh`: rules and indexes by the raw command first, lines 68 to 97, then the persistence functions by name), `scripts/deploy-question-family-recovery.sh`, `scripts/deploy-response-inspector.sh` and `scripts/deploy-v5-preproduction.sh`. None is used by the release tool; any of them run during this release window would deploy the new rules outside the ruled order.
5. **`--continue-after-function-failure`** exists and deploys rules and Hosting past a function that did not ship. Nothing rules on it; this page assumes it is never used.

Of these, 1, 4 and 5 remain, all in scripts; none is in the release tool's own path. They wait for after the release (the owner's answer 5).

### What is fixed, and what is proposed

**Fixed in documents: merged as #817** (`33782fbd1`, 2026-12-18 01:31 UTC; `main`'s tree is the audited patch tree `1fbb1a5c3`). It was `slice-patches/RELEASEDOCS.patch` on this branch. Disagreements 2 and 3: AGENTS's "For a normal release" block now runs the release tool and says never to deploy rules alone or raw; the Deploy guide's Block 2 runs the release tool (install, plan, `--execute`, in `tmux`), says why `deploy-v5-preproduction.sh` is not a release route, and quotes the tool's real finish lines. A new test, `tests/platform/releaseDocsRoute.test.mjs`, pins all of that, and also fails if a script that deploys rules or indexes raw is not named in AGENTS as not a release route. The Steps page's step 9 (not on `main`) now quotes the tool's finish line, on this branch only.

The patch: base `f27e5a596b76f9d25d32e1751a20c610b0ee1a0b` (`origin/main`, the release candidate), commit `90e01ca4582f804c1186bf9491dcb48300dc15a2`, tree `1fbb1a5c3439684b764b1c2b2f1cdfa52fc3466b`, file sha256 `14e159336afc0ec8223e26029e839bde9b0da0e9087cc5a38d83011ac5273f48`. (Cuts before it: `44082b17` on `92258ee18`; `67bb70a3` and `1248199f` on `f27e5a596`. `1248199f` corrected the live-site line; this cut corrects the first finish line, which names `access:functions` too, audit three's finding: `scripts/release-firebase.mjs` line 452 drops only the verify step from the targets it prints, and `scripts/lib/releasePlan.mjs` line 370 adds the access step to every functions release. The test now builds that line from `buildReleasePlan` itself.) Three files: `AGENTS.md`, `docs/DEPLOY_FROM_CLOUD_SHELL.md`, `tests/platform/releaseDocsRoute.test.mjs`. Gates on `90e01ca4`: `npm run lint` exit 0 (warnings only); `npm run ledger:switches`: every hunk has a box, nothing under `functions/` or `src/` changes; the test 5 of 5, 4 of 5 with the old finish line put back (and on `1248199f`: 0 of 4 with both documents put back, 3 of 4 with the live-site line changed); the whole platform suite (`tests/platform/*.test.mjs`, 2,315 files, four parallel shards with `node --test`): **21,302 tests, 21,299 passed, 0 failed, 3 skipped** (the same three skips already in the code).

**The rules way back (disagreement 1).** The tool has one, though its report does not print it. From a checkout of the earlier commit:

```
git checkout 7a5d4732a
MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only rules,hosting
```

Why this should work: `--only` takes `rules` and `hosting` "regardless of the diff" (`scripts/release-firebase.mjs` lines 21 to 23); the tool runs them in its own order, rules then Hosting through the wrapper, with the provenance gate (behind `main` allowed by the same variable the report already uses for its functions and Path admin rollbacks); and `7a5d4732a`'s release tool is `main`'s apart from one line, the load-guard import (`git diff 7a5d4732a 92258ee18 -- scripts/release-firebase.mjs scripts/lib/releasePlan.mjs scripts/lib/releaseExecutor.mjs`). The plan step needs the newer commit in the clone (it diffs from the live build), which a normal clone has. **Not exercised:** it cannot be run here, and the provenance gate needs `7a5d4732a`'s CI run on `main` to have passed (not checked). It rolls back the web build with the rules, which the report itself asks for ("only together with Hosting").

**Gap, and the smallest safe fix (proposed, not built):** change the one string `rollbackSteps().rules` in `scripts/lib/releasePlan.mjs` to print the two lines above (with the report's own base commit) instead of the raw command, and pin it in `tests/platform/releasePlan.test.mjs`. It changes no deploy, only what the report prints. It waits for the lead's word because it changes an operator tool.

**The scripts that deploy rules or indexes raw (disagreement 4).** Each still runs the provenance check first. What each deploys, read from the files on `main`:

| Script | What it deploys, in order | Proposal |
| --- | --- | --- |
| `npm run deploy:path-admin` (`package.json`) | Path release build and sync, then `firebase deploy --only functions:path-admin,firestore:rules` in one raw command, then Hosting | **Refuse**, pointing at `node scripts/release-firebase.mjs --only path-admin` (the tool's own Path admin route) |
| `npm run deploy:persistence` (`scripts/deploy-persistence.sh`) | Build; rules and indexes raw (line 97); stops until the indexes read ENABLED (`scripts/check-persistence-indexes.mjs`); the persistence functions by exact name (line 151); the callable access check; Hosting | **Refuse.** It is the PR #247 release's helper. One thing it does that the tool does not: wait for indexes to be ENABLED before the functions that need them. Name that as a tool gap if a later release needs it |
| `npm run deploy:response-inspector` (`scripts/deploy-response-inspector.sh`) | Rules raw (line 39); the response-inspector functions by name; Hosting | **Refuse** (a one-release helper; the tool deploys the same with `--functions`) |
| `npm run deploy:question-family-recovery` (`scripts/deploy-question-family-recovery.sh`) | Rules raw first (line 50); that release's functions by name; the callable access check; Hosting | **Refuse** (same) |
| `scripts/deploy-v5-preproduction.sh` | `OPENAI_API_KEY` secret check; `npm ci`; the V5 gates; build; every function in groups (`deploy-functions-in-groups.sh`); rules raw (line 78); Hosting; HTTP 200 | **Refuse**, keeping the secret check as a read-only line (Block 2 now gives it). `tests/platform/v5PreproductionDeployHelper.test.mjs` pins this script's steps and would change with it |

The other choice for each is to leave it running with a loud warning and a typed confirmation. **Recommendation: refuse all five,** each with one plain message: "This is not a release route. Use node scripts/release-firebase.mjs (Deploy guide, Block 2)." Every target they deploy, the tool deploys too, in the ruled order. A warning still lets the raw rules command run during a release window. None of these script changes is built; they wait for the lead's word.

**`--continue-after-function-failure` (disagreement 5).** What it leaves half-done: the functions that failed stay on their old code (or, if new, do not exist); rules, Path admin and Hosting go out anyway; the scheduled Live Challenge sweep (`closeOverdueLiveChallengeRounds`) is still held, because the "after the checks" rule ignores the flag (`scripts/lib/releaseExecutor.mjs`, lines 31 to 34 and 125 to 129); and the run ends "Release INCOMPLETE" with a non-zero exit, because `ok` is false while any function failed or was held (line 266). The new web build then talks to old code in the failed functions: in this release harmless (section 3), but in a release that adds a callable or a field, a screen breaks. **Proposed guard (not built):** the flag must name the functions it accepts, `--continue-after-function-failure=<name,name>`; the tool refuses unless that list is exactly the functions that failed, refuses outright if `platformBuildInfo` did not verify or browser access failed, and records the accepted names in the report. It waits for the lead's word.

---

## 3. The switches on `main`, and what an open tab meets

### Every switch, as shipped on `92258ee18`

Read from the code, and imported where the module loads in node (`DISTRICT_TENANCY` and `ROLE_SWITCHES` printed by node, not read by eye). `tests/platform/switchLedger.test.mjs` fails if a switch exists in `functions/` or `src/` without a row in the Switches page's table, so that table is the complete list; it was checked against the code here.

| Switch | File | On `main` | Changed since `7a5d4732a`? | Test that holds it |
| --- | --- | --- | --- | --- |
| `DISTRICT_TENANCY.stampNewWrites`, `.issueDistrictClaim`, `.claimRequired`, `.requestDistrictFromAccount`, `.knownDistrictsFromRecords`, `.refuseInactiveDistrict`, `.readDistrictSettings`, `.dualWriteDistrictSettings`, `.scopeJobWalks` | `functions/shared/districtTenancy.mjs:55` | all `false` | no (no true/false line changed) | `districtStamping`, `districtSignInClaims`, `districtRequestDistrict`, `districtKnownFromRecords`, `sharedSettingsStep3`, `districtJobWalksSwitch`, `districtRecords` |
| `OUTSIDE_ID_SWITCHES.lookup` | `functions/lib/outsideIdStore.js:57` | `false` | no | `outsideIdStore` |
| `PATH_ACTIVE_TIME_SWITCHES.record` | `functions/lib/pathActiveTime.js` | `false` | no | `pathActiveTime` |
| `SCHOOL_SWITCHES.records` | `functions/lib/schoolStore.js:47` | `false` | no | `schoolStore` |
| `ROLE_SWITCHES.issueRoleClaims` | `functions/shared/platformRoles.mjs:36` (new file, #807) | `false`; `PLATFORM_ADMIN_EMAILS` is `[]` | new, off | `platformRoles` |
| `BROWSER_CARRIES_DISTRICT`, `QUERIES_ASK_BY_DISTRICT` | `src/platform/district/browserCarriesDistrict.js:43, 67` (#805) | `false` | new, off | `browserCarriesDistrict` |
| `PASTED_LIST_ROSTERING` | `src/platform/admin/pastedRosterSwitch.js:10` (#808) | `false` | new, off | `pastedRosterSwitch` |
| `SEAL_TEACHER_TOKENS` | `functions/lib/classroom.js:73` | `false` | no | `teacherTokenSealing` |
| `YEAR_AVERAGE_ROUNDED`, `FAMILY_MESSAGE_CREATOR_READY` | `functions/shared/teamsLongGame.mjs`, `src/platform/teacher/nextView/familiesModel.js` | `false` | no | Switches page |
| `MY_TEAMS_GRADES_WIRED` | `src/services/myTeamsGradesService.js` | `true` | no (on in the live build too) | Switches page |
| The district features (`gradebookSync`, `studentGradebookView`, `attendanceMirror`, `failureNotices`, `familyMessaging`, `disciplineTracker`, `lmsSync`, `aiAssist`) for today's district | `src/platform/district/districtProfile.js:23`, `districtLaterScreens.js:27`, `functions/shared/districtProfileData.mjs` | `true` for today's district | no | `districtFeatureGate`, `districtLmsGate`, `districtLaterScreens` |

"Changed since" was checked two ways: the top-level `const NAME = true|false;` lines in `functions/` and `src/` at both commits differ only by the three new browser switches, all false; and `git diff 7a5d4732a..92258ee18` changes no `: true` or `: false` line in any of the switch files above.

**Run here:** those 19 test files plus `releasePlan.test.mjs`, on `92258ee18`: **244 passed, 0 failed.** Among them "the switch is off as shipped" in each switch's own file.

**Not code switches, and not checked:** settings documents in production that the server reads at run time (`assignmentReadScope`, `crashReporting`, `assignmentOverrideStorage`, `liveChallengeServerSweep`, `liveChallengeEvidence`). Their values live in Firestore, which this page cannot read; none of the files that define them changed since `7a5d4732a`. And **NOCALC**, which you decided ships on, is not built (section 4).

### A tab left open from before the release

**Old tab (the `7a5d4732a` browser) with the new functions.** Checked:
- The browser on `main` names exactly the same 240 of the 268 function names as the live build (each name searched as a string in `src/` at both commits), so no tab, old or new, calls a function the other does not.
- The default functions whose own code changed, as the release tool's import graph names them, and what changed for a caller with the switches off:

| Callable | What changed | Old tab |
| --- | --- | --- |
| `createLiveChallenge` | Four district refusals, each behind `inAnotherDistrictFor`, inert while `requestDistrictFromAccount` is off (#792) | Same request, same answer |
| `linkGoogleAccount` | Alias written only after the proofs; already-linked counted toward the lock (#792) | Same request, same words; the lock can come sooner for a student retrying an already-linked ID |
| `listClasses` | Reads one district's classes only with `requestDistrictFromAccount` on; off, every class as before (#792) | Same |
| `resolveSignedInRole` | Role labels behind `issueRoleClaims` (off); root administrator's staff record read (#807) | Same answer |
| `createStudentAccount` | The sign-in key is created, not merged; a racing second call gets `already-exists` (#812) | Same request; the old screen shows the message as it shows any refusal |
| `permanentlyDeleteStudent` | One resumable runner, optional `dryRun` and `deleteKeptRecords` (#789) | The old screen sends `{ studentId, confirmation }`, still accepted, and shows its own success sentence (`src/SignInAccess.jsx` at `7a5d4732a`) |
| `setAssignmentReadScope` | Audit entries in the same transaction (#785) | Same answers |
| `authorHonorsAssignmentWithGemini` | Names the teacher by verified address on its usage rows (#785) | Same |
| `queueClassroomGradeCheckpoints`, `queueClassroomSectionGradeCheckpoints` | Scheduled; one refused assignment set aside (#788) | Not called by a browser |
| with #814: the grading functions that load `functions/shared/submissionIngestion.mjs` (`functions/gradingFunctions.js`) | Only an answer builds a mastery evidence event | Not changed for the caller; what is stored changes |

**Old tab with the new rules:** the Live-build study found nothing the live build does that `main`'s rules refuse, apart from the unverified-address teacher (step B) and, later, Duplicate on a labelled assignment after stamping. Its rules comparison was at `95d3880e8`; `git diff 95d3880e8 92258ee18 -- firestore.rules` is empty (checked here).

**Old tab once Hosting has changed:** the live build already carries the "new version" notice (`src/components/common/BuildFreshnessNotice.jsx`) and reloads when a lazy part of the old build is gone (`chunkLoadRecovery.js`). A tool the old tab has not opened yet may trigger that reload. Teachers should reload once; the Steps page already says so.

**New tab with the old functions:** the order prevents it (functions before Hosting, and Hosting held when a function is unproven). It could happen only by the flag in disagreement 5, a functions rollback without a Hosting rollback, or Hosting deployed by hand first. Even then, the new browser calls no function name and sends no field the old functions lack: the only new browser call site, the pasted-list screen, calls `createStudentAccount` with `{ studentId, firstName, lastName, classId }` and is not drawn while its switch is off.

**A Live Challenge game running at the moment of release:** no generator version changed between `7a5d4732a` and `92258ee18` (no `*_VERSION =` line changed under `functions/shared/`), so a room started before the release is still graded after it. Each Live Challenge function restarts once as it redeploys. FAULT5 would change this (section 4).

---

## Refreshed on `f27e5a596`

`main` moved from `92258ee18` to `f27e5a596` with #813 (`9b9c31c97`) and #814. Re-run here on `f27e5a596`:

- `git diff --stat 92258ee18 f27e5a596`: 16 files. **No change** to `firestore.rules`, `firestore.indexes.json`, `database.rules.json` or `firebase.json`. `git diff 7a5d4732a f27e5a596 -- firestore.rules` is still 146 lines added and 83 removed, so the rules section and "The rules change, measured" stand as written (the matrix file did not change either).
- `node scripts/functions-manifest.mjs --compare 7a5d4732a`: still 267 → 268, **added `stampCreatedAskTeacherQuestion`, nothing removed, no definition changed**. Path admin: 4 and 4, every definition identical.
- Under `functions/` and `src/`, one file changed: `functions/shared/submissionIngestion.mjs` (#814). It is loaded lazily by `functions/gradingFunctions.js` and reaches two callables, `ingestStudentSubmissions` (line 1054) and `applyWorkspaceDraftRecovery` (line 3506). **Neither changes what it accepts or answers:** only whether a step or a replacement stores a mastery evidence event. The browser does not import the file (`git grep "shared/submissionIngestion" -- src` finds one comment, `src/platform/performance/durableActionOutbox.js:913`). Hosting is rebuilt anyway, because the browser imports other `functions/shared/` files.
- So the plan is the same five targets and all 268 functions (the predeploy scripts are still the reason), and **sections 1 to 3 do not change** apart from the two new rows in the pull-request list and the #814 row in the old-tab table. No switch file changed (`git diff 92258ee18 f27e5a596 -- functions/shared/districtTenancy.mjs functions/shared/platformRoles.mjs src/platform/district` is empty); #813 adds no switch.
- `git diff --name-only 7a5d4732a f27e5a596`: 684 files (671 before).

## Refreshed on `33782fbd1`

`main` moved from `f27e5a596` to `33782fbd1` with #817 only (`git log --first-parent f27e5a596..33782fbd1`). Re-run here on `33782fbd1`:

- `git diff --stat f27e5a596 33782fbd1`: three files, `AGENTS.md`, `docs/DEPLOY_FROM_CLOUD_SHELL.md` and `tests/platform/releaseDocsRoute.test.mjs`. **Nothing under `scripts/`, `functions/`, `functions-path-admin/`, `src/`, and no rules, index or `firebase.json` change.** So every script line quoted on this page and on the operator plan is unchanged (checked by this diff, after the move, not assumed).
- The release tool's planning functions, offline, `7a5d4732a..33782fbd1`: 686 changed files (684 before, plus the Deploy guide and the new test; `AGENTS.md` had already changed since `7a5d4732a`), the same five targets, all 268 functions for the same three reasons, the same two NOTE files, and **the same 42 steps** (compared line by line with the `f27e5a596` plan).
- `node scripts/functions-manifest.mjs --compare 7a5d4732a`: 267 → 268, added `stampCreatedAskTeacherQuestion`, nothing else.
- **CI:** `main`'s CI on `f27e5a596` finished all green, read by the lead at 23:06 UTC on 2026-12-17 (89 passed, 3 skipped, none failed). `main`'s CI on `33782fbd1` (run `50201896526`) finished all green, read by the lead at 02:49 UTC on 2026-12-18 (89 passed, 3 skipped, none failed); this lane read the run's conclusion, `success`, through GitHub's API.

## 4. In flight: in or out of the first release

A rule that decides most of this: **whatever is on `main` when the release runs is in it.** The tool deploys from the checkout's diff against the live build, and the provenance gate requires the checkout to contain `origin/main`.

| Item | What it is | Release part | In or out, and why (recommendation; the decision is yours) |
| --- | --- | --- | --- |
| **#811** slice R (open, green) | The rules admit a district administrator, own district only | rules | The lead's ruling: it merges the day before a planned release. **Recommend out of the first release:** nothing needs it before the owner's own account becomes a district administrator (Steps page, step 30: week of 19 Jan); it is inert until a label exists; the first release already carries four rules pull requests, and a smaller first rules change is easier to read if something goes wrong. If you want it in: merge it the day before, wait for `main`'s CI, and run the #813 count for administrator labels first. |
| **#813** sign-in report tool (**merged**, `9b9c31c97`) | A read-only operator script | none (scripts; its `package.json` line puts Hosting in the plan, which is there anyway) | **In, harmless either way.** It is the tool for step B. Running it against production is a separate yes. |
| **#814** mastery fix (**merged**, `f27e5a596`; you want it released before the fresh start) | Only an answer builds a mastery evidence event | functions (the ingestion path), Path admin and Hosting rebuild (a `functions/shared/` file) | **In**, if it is on `main` with green CI by the release day. It changes what is stored from the release onward, not any screen's request. Mastery built after the release counts answers only. |
| **Address move** (`db5de2a20`, on the working branch only) | The platform's own address becomes the main one | Hosting, functions, `firebase.json` | **Out** (the lead's ruling, and the Steps page's hard rule: its pull request merges the day before its own release and not before the first release is out). Checked: not on `main`; `main` still has `CANONICAL_STUDENT_APP_BASE_URL = "https://mathmaster-aleks.web.app"` and `authDomain: 'mathmaster-aleks.firebaseapp.com'`. |
| **FAULT5** (`slice-patches/systems-rush-cannot-determine-off-graph.patch` on `claude/lane-challenge-solver-faults`, base `62d65bd54`) | Systems Rush's "Can't Be Determined" only for lines that meet off the graph; `SYSTEMS_GENERATOR_VERSION` 1 → 2 | functions, Hosting | **Recommend out of the first release.** Not opened, not on today's `main`, no yes to open (only FAULT1 has one). If it ships, any Systems Rush room created before the deploy stops at its next call with "This Systems Rush was created before an update. Ask your teacher to start a new game." (`functions/liveChallengeFunctions.js:4444` on `main`, the check it would trip). Release outside class hours limits that, but no tool lists live rooms. |
| **NOCALC** | Grades 6 and 7 get no calculator unless the student has the accommodation; ships switched **on** by your decision | Hosting (the calculator policy is in `src/`) | **Recommend out of the first release.** Not built: no patch or branch for it was found on any lane branch on 2026-12-17. Once built it changes what every grade 6 or 7 class sees on the day it is released, so it needs its own audit and a word to those teachers first. |
| **FAULT1** (your yes to open once confirmed) and the other fault fixes | Solver Race grading and related | functions, Hosting | Not asked of this page; named so the rule above is clear: if it is merged before the release, it is in. |

---

## 5. Checklists

Every line is something you can see. Commands are run in Cloud Shell, in the clone you release from. A line marked **gap** is a check that does not exist as a tool; it is not invented here.

### Before the release

1. **The commit is chosen.** `git fetch origin && git log --oneline -1 origin/main` names the commit you agreed to release, and the pull requests in it are the list you agreed (question 1).
2. **`main`'s CI passed on that commit.** The commit has a green tick at github.com/matthewhawkinsus1-crypto/mathmaster-platform/commits/main. (On 2026-12-17 at 21:05 UTC the run on `92258ee18` was still queued: 19 of 91 jobs done. Each later merge starts a new run.) The provenance gate refuses anyway if it has not.
3. **Steps 1 to 4 of the Steps page are done** (that page puts all four before step 9). Step 1: the console's rules history shows a date of 12 December or later, `function callerDistrict` present and `function verifiedEmail` absent (Live-build study, step A). Step 3: the `examQuestionBank` count is known (#782 closes that collection to every browser). Step 4: the `studentListScoped` flag is read.
4. **Step 2 (step B) is done or knowingly skipped:** the count of password-sign-in teachers with an unverified address, by #813's tool once merged and once you say yes to running it. If #811 is in the release, the same tool's count of sign-ins already carrying an administrator label is 0.
5. **Outside class hours,** and no Live Challenge game is running. **Gap:** no tool lists live games; ask, or look in the console.
6. **The clone is clean and current:** `git checkout main && git pull --ff-only origin main && git status` says "nothing to commit, working tree clean", and `git log --oneline -1` is the commit of line 1.
7. **Dependencies are installed** for all three codebases: `npm ci`, `npm ci --prefix functions`, `npm ci --prefix functions-path-admin`. The plan loads the default functions locally, and the Firebase CLI loads each codebase locally to find its functions (why `verify-functions-discovery.mjs` exists). **Gap:** the Steps page's step 9 does not say this; `deploy-v5-preproduction.sh` installs the first two only.
8. **Signed in:** `firebase login` (Deploy guide, Block 1) and `gcloud` authenticated in the same shell. The access step (step 10 in section 2) uses `gcloud`; if it cannot check, the release stops before Path admin, rules and Hosting.
9. **What is live now:** `node scripts/release-firebase.mjs --whats-live` shows Hosting `7a5d4732a…` and Functions `7a5d4732a…` (`platformBuildInfo` exists in `7a5d4732a`), and the labels list.
10. **The plan matches this page:** `node scripts/release-firebase.mjs` shows: live build `7a5d4732a`; targets `firestore:indexes`, `functions`, `functions:path-admin`, `firestore:rules`, `hosting`; "Functions: all 268" with the default codebase's predeploy scripts as the reason; the NOTE naming `firestore.rules.district-draft` and `scripts/build-ccmr-fidelity-v2.mjs`; 36 function groups, about 81 minutes; "First, each alone: calibrateLiveChallengeClock"; the early group of three; "After both checks … closeOverdueLiveChallengeRounds". Anything else: stop and ask.
11. **In `tmux`** (or `screen`), so a dropped Cloud Shell does not stop it. The report's `resumeCommand` finishes a cut-off run.

### Running it

`node scripts/release-firebase.mjs --execute`, type the project id, and do not pass `--continue-after-function-failure`. If it stops, run the `Finish with:` command it prints and nothing else; if Hosting alone failed, `npm run deploy:hosting`.

### After the release

1. **The script's last lines:** `Release complete: firestore:indexes, functions, access:functions, functions:path-admin, firestore:rules, hosting.`, `Functions verified: platformBuildInfo serves <first 12 of the commit>.`, `Browser access verified: …`, and exit code 0 (`echo $?`).
2. **The report:** the newest `release-reports/*.json` has `"ok": true`, `"failedFunctions": []`, `"heldFunctions": []`, `"verification": { "status": "passed" … }`, `"access": { "status": "passed" … }`.
3. **The wrapper's line** during Hosting: `=== Firebase Hosting deploy completed and verified ===` (`scripts/deploy-hosting-resilient.sh` line 123).
4. **What is live:** `node scripts/release-firebase.mjs --whats-live` shows Hosting `= local HEAD`, Functions `= local HEAD` with "clean tree", and the Labels line (`gcloud functions list: N function(s) by mm-git-sha`) shows every function at HEAD. The exact Labels output after a full release was not seen here.
5. **Production contains `main`:** `npm run verify:deployed-build` exits 0.
6. **The live site starts:** the script's `Live site started cleanly.` (`scripts/release-firebase.mjs` line 577; the child check's own line, with the address, is captured, not printed); if it says skipped (no Playwright in Cloud Shell), run `node scripts/check-live-site.mjs --project mathmaster-aleks --expect-sha <commit>` where Playwright is installed. **Gap:** whether Cloud Shell has it is not known.
7. **The rules:** the console's rules history has a new version at the release time, and the live text contains `function verifiedEmail`, `function browserDistrictKeyAllowed` and `classJoinedAtAbsentOnClientCreate` (and `function districtAdmin` if #811 was in).
8. **The indexes:** `gcloud firestore indexes composite list --project mathmaster-aleks --format="table(collectionGroup,state)"` lists the two new ones (`assignments`, `studentAssignmentOverrides` with `district`) as READY. They may take a while; nothing in this release needs them. **Gap** (the Steps page's): whether READY there and Enabled in the console are the same.
9. **By hand, signed in:** a teacher signs in with Google and sees their classes; opens TEKS & Mastery; a student signs in by PIN, opens an assignment, answers and submits; the graphing calculator takes typing at once; a test Live Challenge is created and joined. **Gap:** no tool signs in to production and checks these; `check-live-site.mjs` is signed out only.
10. **Browser access, read-only:** `node scripts/verify-callable-access.mjs` (no `--fix`) reports every callable reachable.
11. **The first hour:** error counts in the Cloud console's Functions logs are no higher than on a normal evening. **Gap:** no tool in the repository reads or compares them.

---

## 6. Questions for you

**Answered** (the Agreed plan box at the top). The questions as they were put, with options and a recommendation:

1. **Which commit is released, and when does `main` stop moving before it?** Every merge starts a new CI run on `main`, and the provenance gate needs it green.
   - (a) Release `main` as it is after #813 and #814 merge, with a freeze from the evening before: no other merge until the release is done.
   - (b) Release whatever `main` is on the day.
   - **Recommendation: (a),** so the plan you read on the day is the one this page checked.
2. **Slice R (#811): in the first release or a later one?**
   - (a) Merge the day before the first release; it ships with it.
   - (b) Merge the day before a later release (for example the stamping release, Steps page step 16).
   - **Recommendation: (b).** Reasons in section 4.
3. **#814 (mastery fix): wait for it, or release without it?**
   - (a) The first release waits until #814 is merged and green.
   - (b) Release on Monday whatever happens; #814 goes in the next release, still before the purge.
   - **Recommendation: (a),** if it is green by the release day: you want it before the fresh start, and one release is simpler than two.
4. **FAULT5 and NOCALC: in the first release?**
   - (a) Both out; each comes in its own later release with its own yes.
   - (b) Either in, if built, audited and merged in time.
   - **Recommendation: (a).** FAULT5 ends any Systems Rush room created before it; NOCALC is not built and changes grade 6 and 7 classes on the day.
5. **The deploy paths that disagree with the ruling** (section 2; answered: documents now, done as #817): the report's raw rules rollback, AGENTS's "For a normal release" block, the Deploy guide's Block 2, and the scripts that deploy rules raw.
   - (a) A documents-and-scripts slice before the first release: the report's rules rollback becomes a release of the earlier commit through the tool; AGENTS and the Deploy guide point only at `release-firebase.mjs`; the Steps page's finish line is corrected.
   - (b) Leave them; release with this page's commands only, and fix them after.
   - **Recommendation: (b) for the code before Monday** (changing the release script days before the release adds risk), **with the Steps page's finish line corrected now** (a document only). The lead may order the slice for after.
6. **If the release stops part-way, what do you do?**
   - (a) Always run the printed `Finish with:` command; never roll back unless the site is broken for users.
   - (b) Roll back at once to `7a5d4732a`.
   - **Recommendation: (a).** A partial release leaves functions new and the rules and web build old, which section 3 shows is safe; a functions rollback is a second full fleet deploy of about 80 minutes.

---

## 7. What was checked here, and what was not

**Run here, in local checkouts, against no project:**
- `node scripts/functions-manifest.mjs --compare 7a5d4732a` (default: one added, exit 1 as the tool does whenever sets differ) and `--dir functions-path-admin --compare 7a5d4732a` (identical, exit 0), on `92258ee18`.
- The release tool's planning functions on the diff `7a5d4732a..92258ee18` and on the trial "main + 811/813/814", offline (the function list fed in from the manifest, since the operator load guard refuses the inventory loader outside the release script).
- `node scripts/verify-functions-discovery.mjs` (268 discovered); every predeploy command of both codebases (exit 0, tree clean after).
- `npm run lint` (0, warnings only), `npm run build` (0), `node scripts/check-first-load-budget.mjs` (within baseline), `npm run build:firebase` (0, tree clean).
- 20 test files (19 switch files and `releasePlan.test.mjs`): 244 of 244.
- `npm run test:rules` on `92258ee18` in the emulator: **389 passed, 0 failed.** (Not run on the trial with #811.)
- Trial merge of #811, #813 and #814 onto `92258ee18`: no conflict.
- `git diff`, `git grep` and `gh api` reads named in the text.

**Not checked:**
- `node scripts/release-firebase.mjs` itself, in any mode, and `--whats-live`: both read the live project or site, which this lane must not touch.
- `node scripts/check-deploy-provenance.mjs`: it ran and refused with HTTP 401 from GitHub's CI API through this container's proxy. The repository is public and the same check is in `7a5d4732a`, so it is not expected to refuse in Cloud Shell for that reason; `main`'s CI state was read with `gh api` instead.
- Anything in production: which rules are live (step A), the settings documents, live Live Challenge rooms, IAM bindings, whether the Cloud Shell has Playwright, `gcloud`, or the three `node_modules`.
- The Firebase CLI's behaviour with `--non-interactive` on an index that exists in production but not in the file (the step passes no `--force` for indexes, so the CLI should not delete one; not tried).
- The platform suite as a whole and the other emulator suites on `92258ee18` (`main`'s own CI runs them; its run was queued at the time of writing).
- No browser was driven against the new build.
