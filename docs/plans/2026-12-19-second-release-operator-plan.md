# The second release: the plan for the agent who runs it

> **Not on `main`.** This page lives on the lane branch `claude/lane-second-release-plan` and is copied to the spine by the lead. The scripts it quotes are `main`'s at `e281c2f33` (refreshed 2026-12-20 for `e281c2f33`, after #849, and earlier that day for `48dc73cc1`; corrected and refreshed for `51c80e807` on 2026-12-19; written at `a53a3ab0d`). No release script has changed since the live commit `33782fbd1` (`git diff --name-only 33782fbd1 e281c2f33 -- scripts` lists 27 files: the district messaging, readiness, record-writer and purge tools, the demo people writer, the local CI runner and its CI helpers (`ciAreas.mjs`, `ciGuardedSteps.mjs`, `ciLocal*.mjs`, `run-ci-plan-locally.mjs`), `districtDataMapNotes.mjs`, `rulesPermissions.mjs`, `testsAffected.mjs`, `tests-affected.mjs`, and #849's two lesson builders `scripts/content/algebra1M4ExponentsRadicals/l1Exponents.mjs` and `scripts/content/algebra2HonorsRadicals/l2RadicalOperations.mjs`; `scripts/release-firebase.mjs`, `scripts/lib/releasePlan.mjs` and `scripts/lib/releaseExecutor.mjs` import none of them, and no predeploy script is among them). So every line number the first plan quoted still holds.

**Date:** 2026-12-19. **For:** the agent in the owner's own Linux terminal, in his checkout, holding his production sign-in, who has read nothing else. **Built on:** `docs/plans/2026-12-17-first-release-operator-plan.md` ("the first plan") and its rehearsal, `docs/plans/2026-12-18-release-rehearsal.md`. Where this page says "as in the first plan, section N", read that section. Its words already include the rehearsal's nine fixes, and they apply here unchanged.

**This page does not approve the release.** The owner approves it himself, in the terminal, at the STOP in section 4. Until then you run only read-only commands. **The project** is `mathmaster-aleks`, the tool's default (`scripts/release-firebase.mjs` line 103). Never pass `--project`, never set `FIREBASE_PROJECT`, and never set any `MATHMASTER_DEPLOY_ALLOW_*` variable.

---

## 1. What is released: `main` on the day, not a fixed commit

**Live now** (the owner's report of 2026-12-18): Hosting and Functions both at `33782fbd13e6`, with 272 functions (268 default plus 4 Path admin). **This release** is `origin/main` as it stands once the owner stops merging. `main` was `a53a3ab0d` when this page was written, `51c80e807` when it was corrected and refreshed on 2026-12-19, `48dc73cc1` (#848 merged; thirty-one pull requests since live) when it was refreshed early on 2026-12-20, and **`e281c2f33`** (#849, the question fixes, merged 05:22 UTC; **thirty-two** pull requests since live, #811 to #849 less those never merged, such as #830) when it was refreshed again that morning. The commit is named on the day by:

```
git fetch origin && git checkout main && git pull --ff-only origin main
git rev-parse HEAD; git rev-parse origin/main
git status --porcelain --untracked-files=no
git cat-file -e 33782fbd1^{commit} && echo "live commit present"
git log --first-parent --reverse --format='%h %s' 33782fbd1..HEAD
```

Good result: both `rev-parse` lines print the same 40 characters (that is **the release commit**). `git status` prints nothing. You see `live commit present`. The last command lists one `Merge pull request #N …` line per merged pull request. If the owner or the lead gave you a commit, it must be this one. **STOP** on any difference, a dirty tree or a missing live commit. For a missing live commit, run `git fetch --unshallow origin` once, as in the first plan, 1.1.

### 1.1 The R1 refusal: #830 must not be in this release

#830 (R1, district stamping) is a draft on HOLD. Released, it writes a `district` field on live records. Run both checks:

```
node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');console.log('stampNewWrites='+t.stampNewWrites+' dualWriteDistrictSettings='+t.dualWriteDistrictSettings);process.exit(t.stampNewWrites===false&&t.dualWriteDistrictSettings===false?0:9)"; echo "exit $?"
git log --format='%s' 33782fbd1..HEAD | grep -c '#830'
```

Good: `stampNewWrites=false dualWriteDistrictSettings=false`, `exit 0`, and then `0`. **If either switch is `true`, the exit is not 0, or the count is not 0: STOP.** Do not release, whatever anyone says, and tell the owner and the lead. Rehearsed: on `a53a3ab0d` it gave `false false`, `exit 0`. On #830's head `d17e41243` it gave `stampNewWrites=true dualWriteDistrictSettings=true`, `exit 9`. The switches are lines 55 and 99 of that file.

### 1.2 What each merged pull request changes, for a teacher or a student

| PR | What changes | Ships |
|---|---|---|
| #815 | Solver Race: a correct solve counts even when the other side is left as unsimplified arithmetic (`x = (20-5)/3`). | on |
| #811 | Firestore rules let in a *district administrator* on their own district's records only. No account is one today, so nobody sees a difference. | in effect off |
| #816 | An operator command-line tool for a district's two messaging switches. Nothing changes on the site. The tool is never run by this release. | not run |
| #818 | A dead duplicate of one server helper is removed. Nothing changes. | — |
| #819 | **Grade 6 and Grade 7 classes get no calculator** on assignments, My Math Path, practice, course tests and STAAR mode, unless the student has a calculator accommodation. Teachers see one line saying so in the assignment pre-flight. | **on** |
| #820 | A local command for the people who check changes. Nothing changes on the site. | — |
| #821 | Late Pass: a class setting "Uses on one assignment", 1 or 2. **The default is 1, today's rule.** Nothing changes until a teacher picks 2. | default off |
| #822 | Math fields: typing `xx` no longer becomes ×, and typing `+-` no longer becomes ±. Both signs stay on the on-screen keys. | on |
| #823 | Each start-up records which stage it reached, on the device only. "Copy details" includes the last two starts. | on, invisible |
| #824 | Solver Race never deals the same equation twice in a row. | on |
| #825 | Solver Race accepts an inequality answer only in solved form, with the variable alone on one side. | on |
| #829 | Google Classroom weekly topics are named for the school week ("Week of Nov 16 – 20"), for teachers who chose weekly topics. | on |
| #831 | Look-alike characters graded as the plain character, behind `FOLD_LOOK_ALIKE_CHARACTERS`, which is **off**. Nothing changes. | **off** |
| #826 | Live Challenge step algebra submits by itself once the variable is isolated. | on |
| #827 | Step solver: a click that is not a drag is no longer counted as a wrong answer. | on |
| #828 | Systems Rush offers "Can't Be Determined" only when the lines meet off the graph. | on |
| #832 | Late Pass: "I am done with this Late Pass" (`finishLatePass`, a new function), behind `LATE_PASS_FINISH`, which is **off**. Nothing changes. | **off** |
| #833 | The readiness report refuses `scopeJobWalks` until what it depends on is on. No switch changes value. | report only |
| #834 | Test only: the "every formula is typeset" check waits for drawn frames. | — |
| #835 | Deactivating a student: the class screen names accounts it could not turn off, and a deactivated student is refused on every sign-in path (no switch). | **on** |
| #836 | A local runner for the CI plan. Nothing changes on the site. | — |
| #837 | Limits on folding look-alike characters, behind `FOLD_LOOK_ALIKE_CHARACTERS` (**off**). | **off** |
| #838 | The demo district's people writer and truthful purge dry runs (operator scripts, not run by a release). | not run |
| #839 | An account with no district is refused first in three functions, behind `requestDistrictFromAccount` (**off**). | **off** |
| #842 | Secure Test item analysis for a teacher (`getTestItemAnalysis`, a new function, and a new screen), behind the district switch `recommendations`, which is **off** for every district. Nothing changes. | **off** |
| #844 | Firestore rules: a browser cannot change or remove a roster record's district. No roster record has one today, so nothing is refused. | in effect off |
| #843 | Every attempt's answer kept in a new collection, with two new functions (`setStudentDataCaptureSwitch`, and `reduceStudentAnswerHistory`, which runs every night) and a rules block that refuses every browser. Behind district stamping (**off**) and its own switch document (**not set**). Nothing changes. | **off** |
| #845 | CI only: two long checks run as parallel jobs. Nothing changes on the site. | — |
| #846 | CI only: three more long checks run as parallel jobs. Nothing changes on the site. | — |
| #847 | The switch ledger's records filed as history (documents only). Nothing changes on the site. | — |
| #848 | A typed answer that ends in a stray backslash is "not finished" however it is spaced (closes #841). No answer accepted today is refused, and none wrong today becomes right. | on |
| #849 | Question fixes (content only): five prompts name their letter, and five expression questions are reworked. Six of them are My Math Path questions, in a **new My Math Path release** that students get only **after the root administrator publishes it** (section 5.1). The other four are in lesson files that no release step deploys. | **after the publish** |

#815 to #823 were merged at `a53a3ab0d`; **#824 to #849 are all merged now, except #830 and #840, which must not be** (refreshed 2026-12-20: `main` is `e281c2f33`; #842 to #849 are item analysis (#842, off), answer history (#843, off), a roster rules check (#844, nothing to refuse today), CI and documents (#845 to #847), the typed-entry fix (#848, on) and the question fixes (#849, after the publish), as the next-release page lists). Report to the owner exactly which rows are in the release (the `git log` list above). The full account for `e281c2f33` is `docs/plans/2026-12-19-what-the-next-release-carries.md`.

---

## 2. What the release deploys, and why

**Rules and indexes** (`git diff --numstat 33782fbd1 HEAD -- firestore.rules firestore.indexes.json database.rules.json firebase.json`; first run on `a53a3ab0d`, now on `e281c2f33`):
- `firestore.rules`: **changed**. On `e281c2f33` (the same file as `48dc73cc1`; #849 does not touch it), 163 lines added and 89 removed, from three pull requests (`git log --first-parent --oneline 33782fbd1..HEAD -- firestore.rules`): #811 (district administrators, commit `9efb578e2`; 146 added, 89 removed), #844 (a roster record's district cannot be changed from a browser; 5 added) and #843 (a block that refuses every browser request to the new answer history; 12 added). The tool deploys it as `firestore:rules`, after the functions and Path admin and before Hosting. `firestore.rules.district-draft` changed too, but nothing deploys it. The plan prints it under `NOTE: not mapped`, which is expected.
- `firestore.indexes.json`: **identical**, so there is no `firestore:indexes` step. `database.rules.json`: **identical**, so there is no `database` step. `firebase.json`: **identical**.
- **Storage rules:** the repository has none. There is no `storage.rules`, `firebase.json` has no `storage` key, and the tool has no storage target (`RELEASE_TARGETS`, `scripts/lib/releasePlan.mjs` lines 57 to 64). Nothing is deployed for storage.
- Of #824 to #849, only #843 and #844 touch any of these files, and only `firestore.rules`. #833, #843, #845, #846 and #849 touch files under `scripts/` (`districtReadiness.mjs`, `districtDataMapNotes.mjs`, `ciAreas.mjs`, `ciGuardedSteps.mjs`, `ciLocalRun.mjs`, `run-ci-plan-locally.mjs`, and #849's two lesson builders under `scripts/content/`), which no release script imports. If the day's diff (the same command; on `e281c2f33` it prints `firestore.rules` and nothing else) shows anything but `firestore.rules`: **STOP**.

**Functions.** On `e281c2f33` (the same 272 definitions as `48dc73cc1`; #849 changes none), `node scripts/functions-manifest.mjs --compare 33782fbd1` should print `functions: 268 function(s) at 33782fbd1, 272 in this checkout.`, then four lines, `added    finishLatePass`, `added    getTestItemAnalysis`, `added    reduceStudentAnswerHistory`, `added    setStudentDataCaptureSwitch`, and `The definitions differ.` (exit 1). (Refreshed 2026-12-20 for `e281c2f33`, from the script's own definitions printed in an export of each commit and compared, not from `--compare` itself. On `51c80e807` it printed `269` and the one `added    finishLatePass` line; on `a53a3ab0d`, `268 … 268` and `Every function's definition is identical.`) The same with `--dir functions-path-admin` gives `4 function(s) … 4 …` and `identical`: the four Path admin **definitions** are unchanged. Its **content** is not: #849 changed `functions-path-admin/release/coursePathReleaseV2.manifest.json`, so the Path admin step deploys a new My Math Path release (2.2, and section 5.1). So, on `e281c2f33`, **four functions are added (`finishLatePass`, #832; `getTestItemAnalysis`, #842; `setStudentDataCaptureSwitch` and `reduceStudentAnswerHistory`, #843; each behind a switch that is off) and none is removed or changed in its definition** (trigger, region, memory and so on); on the day the compare must print exactly those four `added` lines, and the Path admin compare must say `identical`, exit 0. Anything else: **STOP**. What else changed is the code many functions load.

**Why all the functions this time** (refreshed 2026-12-20 for `e281c2f33`). The tool follows each function's imports and deploys only the functions that reach a changed file, plus `platformBuildInfo` unless it is already listed; but when it cannot tell, it deploys every function (`selectFunctions`, `scripts/release-firebase.mjs` lines 124 to 142 and 312 to 314). #849 changed three question files, `functions/seeds/pathQuestionBank/{algebra1,grade7,grade8}_pathQuestionBank_seed.json`, which no function imports: the functions code opens them by name. So on `e281c2f33` the plan says `Functions: all 272`, with those three files as its three reasons. This is expected and safe (every function is deployed as this commit has it). No predeploy script changed. (On `48dc73cc1`, before #849, it was 270 of 272, because #833 and #818 changed files almost every function loads; in the first release it was all 268, because three predeploy scripts had changed.) Path admin deploys whole (4 functions), because `functions/shared/` is copied into it, and this time it also carries the new My Math Path release. Hosting deploys because `src/` and `functions/shared/` changed.

### 2.1 What the plan-only run must print: "if X is merged, expect Y"

These counts are from the tool itself, run plan-only (section 8) on `a53a3ab0d` and on local merges of the open pull requests' current heads onto it, and on `51c80e807`. The `e281c2f33` and `48dc73cc1` rows are from the tool's own planning code, run without the tool (section 8); that method gives exactly the `51c80e807` row (re-run 2026-12-20: still exactly). Every row has the **same four targets**: `firestore:rules`, `functions`, `hosting`, `functions:path-admin`, and no indexes.

| `main` contains, beyond #815–#823 | changed files | `Functions: N of 268` | deployed (N + `platformBuildInfo`) | groups | steps | "about … minutes" | `First, each alone:` line |
|---|---|---|---|---|---|---|---|
| **`e281c2f33` (all of #824 to #849 merged but #830 and #840; refreshed 2026-12-20; the line reads `Functions: all 272. The import graph cannot be sure which functions this diff reaches:`)** | 376 | all 272 | 272 (`platformBuildInfo` is in the 272) | 37 | 42 | 83 | `calibrateLiveChallengeClock` |
| *the rows below are stale for today's `main`; kept as the record* | | | | | | | |
| `48dc73cc1` (#824 to #848; `270 of 272`) | 351 | 270 | 270 | 37 | 42 | 83 | `calibrateLiveChallengeClock` |
| `51c80e807` (#824 to #839; refreshed 2026-12-19; `267 of 269`) | 258 | 267 | 267 | 36 | 41 | 81 | `calibrateLiveChallengeClock` |
| *the rows below were computed on `a53a3ab0d` and its local merges; the rehearsal's record* | | | | | | | |
| nothing more (`a53a3ab0d`) | 126 | 107 | 108 | 15 | 20 | 34 | none |
| #824 (with or without #825) | 131 | 129 | 130 | 19 | 24 | 43 | `calibrateLiveChallengeClock` |
| #824, #825, #829 | 146 | 143 | 144 | 21 | 26 | 47 | `calibrateLiveChallengeClock` |
| #824, #825, #829, #831 | 150 | 145 | 146 | 21 | 26 | 47 | `calibrateLiveChallengeClock` |
| all of the above and #826–#828 | 176 | 145 | 146 | 21 | 26 | 47 | `calibrateLiveChallengeClock` |
| #829 (no #824) | 141 | 121 | 122 | 17 | 22 | 38 | none |
| #829 and #831 (no #824) | 145 | 123 | 124 | 17 | 22 | 38 | none |

**When the day's set is not a row, or a pull request was re-cut, compute it this way** (it reproduces every row above, from `buildReleasePlan`, `scripts/lib/releasePlan.mjs` lines 343 to 360, and `scripts/release-firebase.mjs` line 352):
- changed files = `git diff --name-only 33782fbd1..HEAD | wc -l`. It must equal the plan's `(… changed files)`.
- D = N + 1, where N is the `Functions: N of 268` line and the 1 is `platformBuildInfo`, which is not in the list. **(Corrected 2026-12-19: when `platformBuildInfo` is in the list, D = N. On `48dc73cc1`, D = N = 270, and groups = 1 + 1 + ceil((270 − 1 − 3 − 1) ÷ 8) + 1 = 37, steps 42. On `e281c2f33` the line is `Functions: all 272`, so D = 272, and groups = 1 + 1 + ceil((272 − 1 − 3 − 1) ÷ 8) + 1 = 37, steps 42.)**
- F = 1 if `calibrateLiveChallengeClock` is listed, else 0. E = 3 when `inspectStudentResponse`, `syncGradeToClassroom` and `syncSectionGradeToClassroom` are all listed (they are in every row). L = 1 if `closeOverdueLiveChallengeRounds` is listed (also in every row).
- groups = F + 1 (the early group) + ceil((D − F − E − L) ÷ 8) + L.
- steps = groups + 5. The 5 are: verify `platformBuildInfo`, browser access, `functions:path-admin`, `firestore:rules` and `hosting`. Add 1 more if indexes appear, but they must not.
- minutes = groups × 135 ÷ 60, rounded.

**What would be wrong (STOP):** a `Functions: all 272` line whose reasons are anything but exactly the three `seeds/pathQuestionBank/…_pathQuestionBank_seed.json` lines (algebra1, grade7, grade8), each saying "is a data file no function loads by import, and the functions code reads files by name (its name is in functionsCommon.js)". On `e281c2f33` those three reasons are expected (refreshed 2026-12-20; before #849 any `all` was a STOP); a reason such as `the import graph could not be built` is not, and neither is a changed predeploy script. Also STOP on: a `firestore:indexes` or `database` line; a target missing; `Nothing to deploy.`; a file count that differs from `git diff … | wc -l`; groups or steps that differ from the formula; or a `live build:` other than `33782fbd13e6`.

### 2.2 New with #842 to #849: what to expect, and what not to touch

- **A new nightly job, `reduceStudentAnswerHistory`.** It is deployed with the others, in one of the function groups. It runs every night at 04:23 Chicago time (`schedule: "23 4 * * *"`, `timeZone: "America/Chicago"`, `functions/platformFunctions.js` lines 129 to 134), and nobody can call it from outside (`invoker: "private"`). **Until a school year has ended it does nothing:** the only year it knows is 2026-27, ending 2027-05-21 (`functions/shared/studentAnswerHistory.mjs` lines 347 to 349), and with no ended year it returns before it reads a single record, and writes nothing (`functions/lib/studentAnswerHistoryStore.js` lines 279 to 281). Live already runs 14 scheduled functions; this is the 15th. Do nothing about it.
- **Do not write the switch document `platformFlags/studentDataCapture`, and do not call `setStudentDataCaptureSwitch`.** That is the answer history's own switch. It is a later decision, the owner's, and it needs district stamping first.
- **Do not turn on the district switch `recommendations`** (Test item analysis, #842) for any district. It is off for every district as shipped.
- **One thing to publish after the deploy: the new My Math Path release (#849).** `git diff --name-only 33782fbd1 e281c2f33 -- functions-path-admin` prints `functions-path-admin/release/coursePathReleaseV2.manifest.json`: the release id goes from `course-path-v2-b38a3afd85b50fc7` (live) to `course-path-v2-9b384eb9b572eec5`, with six of its 1,161 question families changed and none added or removed. The deploy carries it to the server (the Path admin step, and the matching id in Hosting), but **students keep the old questions until the root administrator publishes it**, after the release is verified: section 5.1. **You, the agent, do not publish it**; it is a write to production data, and it is the owner's click in the browser.
- **Do not press the old "Refresh course Path bank" button** (Administration → Path content coverage, under "Deprecated: one-shot course refresh"). It rewrites every course question from the deployed files; the publish in section 5.1 is the way.
- **#849's four lesson questions are not deployed by anything.** The plan's `NOTE` line names their four files under `teacher-import-jsons/`. That is expected.
- **Not in this release**, though someone may expect them: the answer-checker fixes, the solver no-shake change, the Solver Race fixes and goal setting.

---

## 3. The read-only stage

Run everything in `tmux`. Install as in the first plan, 2.1 (`npm ci`, then `npm ci --prefix functions`, then `npm ci --prefix functions-path-admin`). Then, in order:

1. Section 1 (the commit), section 1.1 (R1) and section 2 (the diff and the two manifest compares; read 2.2).
2. `node scripts/check-deploy-provenance.mjs`, then `echo $?`. Good: `0`, and the output ends `Contains main: yes`, `CI gate:      passed`, `Provenance OK — this build contains every commit on origin/main and passed CI.` **If it says `CI gate: UNKNOWN` with HTTP 401**, CI could not be *read*. Run `export GH_TOKEN="$(gh auth token)"` and try again, and ignore the override it suggests (first plan, 1.2). Any other refusal: **STOP**. Only `ci.yml`'s run for the push of this commit to `main` counts, and it takes about 45 minutes after a merge. When this page was written, `main`'s run for `3a99478de` had **failed** and the run for `a53a3ab0d` was queued. (Refreshed 2026-12-20 for `e281c2f33`: `main`'s own checks on `e281c2f33` must be green before the release. **Result, read at 06:08 UTC on 2026-12-20: green. 104 check runs: 101 passed, 3 skipped, none failed; the `ci.yml` push run concluded success at 05:54 UTC.** `48dc73cc1`'s green run does not count for `e281c2f33`. Issue #841, the nightly grader fuzz finding, is closed by #848's merge at 04:06 UTC. If `main` moves again, the new commit needs its own green run; the gate refuses a commit whose own run has not passed.)
3. `npx firebase login:list` and `gcloud auth list`. Both must show the owner's production account, as in the first plan, 3.1.
4. `node scripts/release-firebase.mjs` (no flags; it deploys nothing, lines 364 to 367). Compare it with section 2.1. The shape is the first plan's section 2.3, with these differences:
   - `live build: 33782fbd13e6 (built <time>)`
   - `diff:       33782fbd13e6..<first 12 of HEAD>  (<files> changed files)`
   - four "because" lines
   - the `NOTE: not mapped to a target (deployed by nothing):` line naming `firestore.rules.district-draft` and, on `e281c2f33`, #849's four lesson files under `teacher-import-jsons/`
   - on `e281c2f33`: `Functions: all 272. The import graph cannot be sure which functions this diff reaches:`, then three `  - seeds/pathQuestionBank/<algebra1|grade7|grade8>_pathQuestionBank_seed.json is a data file no function loads by import, …` lines (2.1 says which reasons are expected), then `(no function: shared/studentAccountMerge.mjs: only comments or formatting changed)` and `(no function: shared/courseCalculatorRule.mjs: no function loads it)`. (On `48dc73cc1` it was `Functions: 270 of 272, each for what it loads …` with one line per function.)
   - `Steps, in order:`, beginning `functions group 1/<groups>`, or, with #824, `calibrateLiveChallengeClock` alone first
   - `platformBuildInfo ships in the last group before the checks; the verify step then requires it to report <HEAD12> …`
   - the `Then, before the functions that write what they read:` line, the `After both checks, each alone, …: closeOverdueLiveChallengeRounds.` line, and `Plan only. Re-run with --execute to deploy.`

## 4. STOP: the owner's own yes

Show the owner, in the terminal: the release commit, the merged list (section 1.2, each row in or out), the R1 result, the provenance exit 0, and the plan's summary (four targets, D functions, groups, steps). Ask him to type, himself, that he approves this release of this commit now. **Do not run `--execute` until he has.** His yes is for this commit and this run only.

## 5. The execute stage, and the verify stage

```
node scripts/release-firebase.mjs --execute
```

It prints the plan again, then asks `This deploys to PRODUCTION (mathmaster-aleks). Type the project id to continue:`. Read the plan again, then type `mathmaster-aleks`. **Never pass `--yes`.** After that come the provenance gate, then the functions-load gate (`272 functions discovered …`, then D `present:` lines), the report file name, the function groups with 45-second pauses, the verify step (`serving <HEAD12>`), browser access (`245 callable(s)`: every callable is checked, whether or not this release deployed it; one it did not deploy that a browser still cannot reach prints `not in this release, still unreachable: …` and does not stop the release, `scripts/release-firebase.mjs` lines 478 to 491), `closeOverdueLiveChallengeRounds`, Path admin, rules, and Hosting through `npm run deploy:hosting`. Progress lines, holds and the success block are as in the first plan, 3.3 and 3.6, with this commit's id and the targets `functions, access:functions, functions:path-admin, firestore:rules, hosting` (no `firestore:indexes`). Exit 0. Do not touch that pane while it runs.

**If it stops part-way:** run the printed `Finish with:` command, as printed, and nothing else. If the terminal was cut off, use the report's `resumeCommand`. If only Hosting failed, run `npm run deploy:hosting`. Everything on the first plan's "Never" list (section 4) still holds. If it fails a second time: **STOP**, and send the last 40 lines and the report file.

**Verify** (read-only):

```
node scripts/release-firebase.mjs --whats-live
npm run verify:deployed-build
```

Good: `Hosting <HEAD12> … = local HEAD`; `Functions <HEAD12>  clean tree … (platformBuildInfo, us-central1)  = local HEAD`; and `verify:deployed-build` exits 0. **`Labels`, on `e281c2f33`:** every function was deployed (`Functions: all 272`), so `Labels` should show **one** row: `<HEAD12>` with 276 functions (the 272 default ones plus 4 Path admin) `= local HEAD`, and **no** `33782fbd13e6` row. That is derived from the plan's rule (`summarizeFunctionLabels`), not seen. (Had the release been partial, as at `48dc73cc1` with D = 270, there would be two rows: `<HEAD12>` with D + 4 = 274 and `33782fbd13e6` with 272 − D = 2.) Any `33782fbd13e6` row on `e281c2f33`, any other row, or a total other than 276 (the live 272, plus the four new functions): **STOP** and report.

**The live-site check.** Last time it was skipped: the owner's machine has no Playwright, and the repository does not install it. If the end says `Live-site check skipped`, ask the owner to open `https://mathmaster-aleks.web.app` in a private window and confirm that the sign-in screen appears. Installing Playwright on his machine is his choice, so do not install it. Report the check as passed, skipped (and checked by hand) or failed.

**Report back** to the owner and the lead, as in the first plan, 5.3: the commit, the merged list, the R1 result, start and end times in UTC, who gave the yes, each step's result, the final lines, the exit code, the report file's `ok` / `failedFunctions` / `heldFunctions` / `verification.status` / `access.status` / `liveSite.status`, and the `--whats-live` and `verify:deployed-build` output. **End the report with one line telling the owner that section 5.1, publishing the new My Math Path release, is his to do now.**

### 5.1 After the verify: the owner publishes the new My Math Path release

New with #849. **This step is the owner's, in his browser, signed in as the root administrator** (the account named in `functions-path-admin/lib/authorization.js`; the server refuses anyone else: `requireRootAdmin`, `functions-path-admin/index.js` line 103). The terminal agent does not do it and does not call any function for it. Do it only after section 5 ended in exit 0 and the verify was good.

**Why.** The deploy put the new My Math Path release, `course-path-v2-9b384eb9b572eec5`, on the server (the Path admin step) and in the site (Hosting). It did **not** give it to students: My Math Path issues every question from the question bank in the database (`functions/mathPathFunctions.js` line 2574), and only the publish writes to it. Until the publish, students get the old release, `course-path-v2-b38a3afd85b50fc7`, exactly as today. Nothing is broken in the meantime, so **leaving the publish for a day is safe**: students only see the old wording of six questions a day longer.

1. Open `https://mathmaster-aleks.web.app`, reload the page fully (so the browser has the new site, not a cached one), sign in as the root administrator, and go to **Administration → Path content coverage**. Find the box **"Course Path release"**.
2. **What you should see before the click** (read from the code, not seen):
   - the status line **"Activation required"**;
   - **Deployed (certified):** `course-path-v2-9b384eb9b572eec5` · hash `9b384eb9b572` · 1161 questions;
   - **Active in production:** `course-path-v2-b38a3afd85b50fc7` · active · hash `b38a3afd85b5` (that production serves this release today is what the live build carries; **not verified** in the database);
   - **This browser bundle:** `course-path-v2-9b384eb9b572eec5` · built 2026-12-20T01:57:57.089Z.
3. Click **"Publish certified course Path release"** once. The box walks through "Comparing with production", "Staging", "Activating", "Rebuilding coverage", "Verifying", "Complete". It writes only what changed. If production is serving `course-path-v2-b38a3afd85b50fc7`, expect **"Release complete."** with `0 added · 6 changed · 1155 unchanged · 0 superseded`, and "Coverage rebuilt for algebra1, grade7, grade8 · unchanged: algebra2, grade6" (derived from the two releases' files, not seen). How long it takes was **not timed**.
4. **What you should see after:** the status line **"Production is current"**, and **Active in production:** `course-path-v2-9b384eb9b572eec5` · active · hash `9b384eb9b572`, the same id as **Deployed**, and the line "Production is current. Republishing this release would write no question documents." The Publish button is then greyed out.

**A student in the middle of a question is not affected.** Each question, when it is issued, is stored with its own grading on the student's session (`privateGrading`, `functions/mathPathFunctions.js` line 2913), and an answer is graded from that stored copy (line 3025), not from the bank. So a question issued before the publish is graded as it was issued; only the next question comes from the new release. While the six changed questions are being written (one batch of six), a question issued in those seconds may already be the new version; that is fine, for the same reason.

**If the ids do not match:**
- **"Deployment mismatch"** ("Hosting and path-admin were deployed from different builds"), and the Publish button is greyed out. First reload the page fully: an old open tab still holds the old site. If it stays: **do not publish**. Check `node scripts/release-firebase.mjs --whats-live`: Hosting and Functions must both show the release commit. Report to the lead.
- **Deployed** is not `course-path-v2-9b384eb9b572eec5`, or the status is **"No certified release is deployed"**: the Path admin step did not deploy this commit. **Do not publish**; report the box's three lines and the release report's Path admin step.
- **Active in production** before the click is neither `course-path-v2-b38a3afd85b50fc7` nor `course-path-v2-9b384eb9b572eec5` (for example `none`): **do not publish**; report it. Production is serving something this page does not expect.
- **"Release failed"** or **"Resume release"**: the box shows a red message with a code and what to do next. If it says "Recoverable.", press **"Resume release"** once (the same engine; it continues where it stopped). If it fails again, or says "Not recoverable without a rebuild.", stop and report the message and code word for word. What students get after a failure depends on where it stopped: before "Staging" wrote the six questions, nothing has changed for them; once that one batch is written, they already get the new versions of those six, and the later steps only record the new release as the active one and rebuild coverage (`functions-path-admin/lib/releaseService.js`; not tried).
- **Do not** press the old **"Refresh course Path bank"** button (under "Deprecated: one-shot course refresh") instead.

## 6. Rollback: only on the owner's new yes

**Do not roll back unless the site is broken for users**, and then only on the owner's own new yes in the terminal, after telling the lead. A part-way stop is finished with `Finish with:`, not rolled back. The report's `rollback` field names the steps (`scripts/lib/releasePlan.mjs` lines 623 to 648). For this release:
- **Functions:** `git checkout 33782fbd13e634fb070afce3ce4dc6ddcfe4c880`, then `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only functions`. On `e281c2f33` every function was deployed, so the report does **not** offer the `--functions <names>` form (it does so only for a partial release: `rollbackSteps`, `scripts/lib/releasePlan.mjs` line 634). No one-way change is crossed (the grades split, #561, is older than `33782fbd1`). Four functions were added (`finishLatePass`, `getTestItemAnalysis`, `setStudentDataCaptureSwitch`, `reduceStudentAnswerHistory`, each off). The tool's own rollback text says an added function "keeps running after a functions rollback" (line 646); that was not tried.
- **Path admin:** the same checkout, then `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only path-admin`. This puts the old My Math Path release (`course-path-v2-b38a3afd85b50fc7`) back on the server, but **not** back in front of students: if section 5.1 was already done, they keep the new questions until the root administrator publishes again from the Course Path release box (the code treats that as a rollback of the release; read from the code, not tried). Roll Path admin and Hosting back together, or the box says "Deployment mismatch".
- **Rules and Hosting together:** from that checkout, `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only rules,hosting`. It prints `OVERRIDDEN: …` and then a wrong `Provenance OK …` line; believe the `OVERRIDDEN` line (first plan, section 6). Rehearsed on 2026-12-18 from `7a5d4732a`, **not** from `33782fbd1`. Hosting alone can also be rolled back in the Firebase console (Hosting → Release history).
- **Never** run the report's raw `rules` line (`npx firebase deploy --only firestore:rules …`).

Each of these is an override the release itself forbids. That is why each one is the owner's to choose.

---

## 7. What the first release taught

1. **The live-site check was skipped** (no Playwright on the owner's machine). The site was not looked at in a browser. Section 5 now asks for the private-window look by hand.
2. **37 "Unhandled error cleaning up build images" warnings.** They come from the Firebase CLI. After each functions deploy, the CLI tries to delete the container images that the build left in Artifact Registry (`gcf-artifacts`, us-central1). When that delete fails, it prints one warning (`node_modules/firebase-tools/lib/deploy/functions/containerCleaner.js` line 71, firebase-tools 13.35.1). 37 = 36 function groups + 1 Path admin, so there was one warning per functions deploy command. It is only a warning: the deploys had already succeeded, and the release verified them. Its only cost is old images kept in storage, which may add a small monthly bill. **Expect one per functions command this time: groups + 1 (38 for `e281c2f33`'s 37 groups, as for `48dc73cc1`).** Do nothing about them during the release.
3. **Hosting builds twice. This is normal.** The wrapper builds the exact commit and checks the build (`scripts/deploy-hosting-resilient.sh` lines 51 to 71). Then `firebase deploy --only hosting` runs `firebase.json`'s Hosting predeploy, `npm run build:firebase` (lines 95 to 97), again on the same commit, before uploading.

**What the second release taught (done 2026-12-21, `e281c2f33c48`, exit 0):**

1. **Move the two gitignored `deploy-provenance.json` files aside before section 2.** `functions/deploy-provenance.json` and `functions-path-admin/deploy-provenance.json` are written at deploy time and stay in the checkout. Left from the last release, they made the functions compare print every function as "changed" (272 lines, labels `mm-git-sha` and `mm-tree` only) and the agent rightly stopped. Moved into the release notes folder, both compares ran clean. They now record `e281c2f33c48` and must be moved aside the same way before the next compare.
2. **The live-site check was skipped again** (no Playwright on the owner's machine); the private-window look by hand stands in for it.
3. **Live now:** Hosting and Functions at `e281c2f33c48`, 276 functions (272 default plus 4 Path admin), one label row.

**A separate owner decision, not part of the release and not in the prompt below:** a cleanup policy for those images. The command is `npx firebase functions:artifacts:setpolicy --project mathmaster-aleks --location us-central1 --days 1`. It asks `Do you want to continue?`. Its effect: Artifact Registry deletes every container image in `projects/mathmaster-aleks/locations/us-central1/repositories/gcf-artifacts` once it is older than 1 day (`--days` changes that; `--none` opts out and stops the CLI suggesting it). It needs `artifactregistry.repositories.update` and `artifactregistry.versions.delete`. It deploys no code and touches no data. **Not checked by this lane:** what Google does with the image of a function that is still running once that image is deleted. Read Google's page on cleanup policies before saying yes. It is a production change, so it is the owner's own yes, on its own day.

---

## 8. What was rehearsed, and what was not

**Rehearsed here on 2026-12-19, nothing sent to Firebase or Google Cloud:**
- *(Corrected 2026-12-19: everything in this section was on `a53a3ab0d` and its local merges, so its numbers are not today's. The same plan-only method on `51c80e807`, with the one build read answered by a stand-in that refused every other address, gave the `51c80e807` row of section 2.1 above.)*
- *(Refreshed 2026-12-20: for `48dc73cc1` and then `e281c2f33` the release tool was **not** run. Its own planning code was: `classifyChangedFiles`, `buildReleasePlan` and `functionSelectionLines` (`scripts/lib/releasePlan.mjs`) and `selectFunctionsForChange` (`scripts/lib/functionsImportGraph.mjs`), called as `scripts/release-firebase.mjs` lines 293 to 341 call them, with `33782fbd1` as the live build and no network, in a clean export of each commit. It gave the first two rows of section 2.1, and on `51c80e807` exactly that commit's row. The publish of section 5.1 was not tried anywhere; it is read from the code.)*
- `node scripts/release-firebase.mjs --project demo-mm-rehearsal` on a clean checkout of `a53a3ab0d`, exit 0, with a stand-in for the one network read plan mode makes (`https://demo-mm-rehearsal.web.app/mathmaster-build.json`, answering `33782fbd13e6`, and refusing any other address; the call log showed that one call only). It printed exactly the first row of section 2.1: 126 files, the four targets and the `NOTE`, `Functions: 107 of 268`, 20 steps, `15 function groups of up to 8, 45s apart — about 34 minutes if nothing is throttled.`, and `Plan only. Re-run with --execute to deploy.`
- The same run on five local merges of the open pull requests' current heads (never pushed), which gave the other rows.
- The R1 check, both ways (section 1.1), and both manifest compares.
- `node scripts/check-deploy-provenance.mjs`, which gave `Contains main: yes` and `CI gate: UNKNOWN` (HTTP 401: this container has no GitHub token for it), exit 5, as the first rehearsal found.

**Not rehearsed this time:** `--execute`, `--whats-live` and the rollback. The tool and its scripts are byte for byte those rehearsed end to end on 2026-12-18. The two-row `Labels` output is read from the code (`summarizeFunctionLabels`), not seen. Not run by anyone: anything against production, the owner's sign-ins, the real Firebase CLI, the cleanup policy.

---

## 9. The prompt for the owner's terminal agent

> `<SPINE>` is the spine commit (`claude/district-platform-phase2`) that the lead names on the day, in the message that hands this prompt to the owner. A commit cannot carry its own id, so this page never holds it.

```
You are releasing MathMaster's `main` to production, the second release, in this checkout.
Read the plan first, without changing this checkout:
  git fetch origin claude/district-platform-phase2
  git show <SPINE>:docs/plans/2026-12-19-second-release-operator-plan.md
and, where it points to them, at the same commit:
  docs/plans/2026-12-17-first-release-operator-plan.md
Follow it exactly. The rules:
- Release `main` only: origin/main as section 1 names it. No other branch or commit.
- Read-only until I type my yes in this terminal (section 4). Before it, run only
  the commands of sections 1 to 3.
- STOP and tell me, word for word, at every STOP in the plan. Above all: if
  stampNewWrites or dualWriteDistrictSettings is true, or #830 is in the log
  (section 1.1), do not release.
- Only through scripts/release-firebase.mjs. Never --project, never --yes, never
  --continue-after-function-failure, never any MATHMASTER_DEPLOY_ALLOW_* variable,
  never a raw `firebase deploy`, and never the image cleanup policy.
- No commit, no push, no edit of any tracked file, no write to production data.
- No rollback unless I tell you to, in this terminal, after the plan's section 6.
- Do not publish the My Math Path release yourself. That is my step in the
  browser (section 5.1); tell me when it is due.
- At the end, give me section 5's report.
```
