# The first release: the plan for the agent who runs it

> **Not on `main`.** This page lives on the lane branch `claude/lane-first-release-readiness`. The scripts it quotes are `main`'s, at `33782fbd1`.

**Date:** 2026-12-17. **For:** the agent working in the owner's own Linux terminal, in his checkout of this repository, holding his production sign-in, who has read nothing else. **By:** the first-release readiness lane.

**The repository's own documents agree with this page.** Since #817, `AGENTS.md` ("Deploy", "For a normal release") and `docs/DEPLOY_FROM_CLOUD_SHELL.md` (Block 2) give the same route: the release tool, plan first, then `--execute`, and never rules alone or raw. If any other document you meet says otherwise, this page and those two win.

**This page does not approve the release.** The owner approves it himself, in the terminal, just before the deploy command (section 3, step 3.4). Until he types his yes there, you run only read-only commands.

**What this page rests on.** Every command and flag below was read in the scripts as they are on `main` at `33782fbd1`, with file and line (first read at `f27e5a596`; `git diff --stat f27e5a596 33782fbd1` touches no script, checked after `main` moved). Nobody has run the release, the plan-only run, the provenance check or any other command on this page against the production project: the lane that wrote it may not reach production. The expected plan in section 2 comes from running the release tool's own planning functions offline (no network) on the same commit. Where something has not been checked, the page says so.

**The project.** `mathmaster-aleks`. The release tool's default (`scripts/release-firebase.mjs` line 103: `--project`, else `FIREBASE_PROJECT`, else `mathmaster-aleks`). Do not pass `--project` and do not set `FIREBASE_PROJECT`.

---

## 1. What is released

**`main` at `33782fbd13e634fb070afce3ce4dc6ddcfe4c880` exactly** (tree `1fbb1a5c3439684b764b1c2b2f1cdfa52fc3466b`), the owner's decision: `main` after #813, #814 and #817. `main` is frozen from the evening before the release: no merges.

It carries 36 merged pull requests since what is live now, `7a5d4732a` (Release 12, #778): #779 to #814 without #811, and #817 (the release documents; it changes no script and no deployed code). In release terms: two new Firestore indexes, all 268 server functions (one of them new: `stampCreatedAskTeacherQuestion`), the four Path admin functions, new Firestore rules, and a new web build. Every district switch is off. What a teacher or student notices is listed in `docs/plans/2026-12-17-first-release-readiness.md` ("For the owner, in plain words").

**Not in it** (none of these is on `main` at `33782fbd1`; each needs its own decision and its own release):
- **#811, slice R** (district administrator rules). Open pull request, not merged.
- **ROSTERCREATE** (closing a browser's create of a roster row). Ordered by the lead; not on `main`.
- **FAULT5** (Systems Rush "Can't Be Determined"). A patch on a lane branch; not opened.
- **NOCALC** (no calculator for grades 6 and 7). Not built.
- **The address move** (the platform's own address as the main one). On the working branch only.

### 1.1 Confirm the checkout is that commit, clean, with full history

Run in the repository's folder:

```
git fetch origin
git checkout main
git pull --ff-only origin main
git rev-parse HEAD
git rev-parse origin/main
git status --porcelain --untracked-files=no
git cat-file -e 7a5d4732a^{commit} && echo "live commit present"
```

Good result: both `rev-parse` lines print `33782fbd13e634fb070afce3ce4dc6ddcfe4c880`; `git status` prints nothing; the last line prints `live commit present`.

**STOP** and tell the owner and the lead if:
- `origin/main` is not `33782fbd1…`. Someone merged during the freeze. Do not release a different commit without the owner's new word. (The provenance check would also refuse `33782fbd1` once `main` has moved past it: `scripts/check-deploy-provenance.mjs` lines 29 to 33 require the checkout to contain `origin/main`.)
- `git status` lists files. The release refuses a dirty tree (same file, line 40, and `scripts/lib/deployProvenance.mjs`).
- The live commit is missing. The clone is shallow: run `git fetch --unshallow origin`, then check again. The release tool diffs from the live commit and stops if it is not in the checkout (`scripts/release-firebase.mjs` lines 289 to 291).

### 1.2 Confirm `main`'s CI passed on that commit

The provenance check counts only `.github/workflows/ci.yml`'s run for the push of this commit to `main` (`scripts/lib/ciGateStatus.mjs` lines 7 to 11 and 48). Read it without the deploy tool:

```
node scripts/check-deploy-provenance.mjs
```

It is read-only: it fetches `origin/main`, reads `git status`, and asks GitHub's API for the CI run (`scripts/check-deploy-provenance.mjs`, the whole file, 61 lines). It exits 0 when everything passes and 5 when it refuses (line 61), and prints why. If GitHub refuses the request without a token, set `GITHUB_TOKEN` or `GH_TOKEN` in the shell (line 42 reads either); it is only read.

Good result: exit 0 (`echo $?` prints `0`). The run for the earlier candidate `f27e5a596` finished all green (read by the lead at 23:06 UTC on 2026-12-17: 89 passed, 3 skipped, none failed). The run for `33782fbd1` (run `50201896526`) finished all green: read by the lead at 02:49 UTC on 2026-12-18 (89 passed, 3 skipped, none failed), and its conclusion `success` read again by this lane through GitHub's API. Read it again on the day: the check above does. A green tick on the commit at `github.com/matthewhawkinsus1-crypto/mathmaster-platform/commits/main` means the same.

**STOP** if it refuses. **Never set any `MATHMASTER_DEPLOY_ALLOW_*` variable** (`scripts/lib/deployProvenance.mjs` lines 25 to 29 name four); each one switches a check off, and none is part of this release.

---

## 2. Before the day: the plan-only run

This section stands alone. It is the answer to "run plan-only before Monday". It deploys nothing.

### 2.1 What you need

- **Node** (this lane used 22) and the repository's dependencies, all three codebases:

  ```
  npm ci
  npm ci --prefix functions
  npm ci --prefix functions-path-admin
  ```

  The plan loads the default functions codebase to list its functions (`scripts/release-firebase.mjs` lines 180 to 188 and 303; it fails if it cannot). The Firebase CLI comes from the repository (`firebase-tools` in `package.json`, line 117; the tool runs it as `npx firebase`, `scripts/lib/releasePlan.mjs` lines 400 to 402).
- The checkout of section 1.1.

### 2.2 The command

```
node scripts/release-firebase.mjs
```

No flags. Without `--execute` it prints the plan and exits 0 (`scripts/release-firebase.mjs` lines 365 to 367).

**What it reads:** the public file `https://mathmaster-aleks.web.app/mathmaster-build.json`, to learn which commit is live (lines 144 to 155 and 279 to 288); this checkout's git history; and the functions code on disk. **It does not** sign in, call a function, read the database or deploy anything: those happen only after `--execute` (lines 365 to 367).

### 2.3 A good result

The tool prints, in this shape (lines 332 to 362). The values below come from the tool's own planning functions run offline on `33782fbd1` against `7a5d4732a`:

- `MathMaster release plan for mathmaster-aleks`
- `live build: 7a5d4732a…` (the full commit). **Anything else: STOP** (see 2.4).
- `diff: 7a5d4732a…..33782fbd13e6  (686 changed files)`
- One line per target, each "because" some files: `firestore:indexes`, `firestore:rules`, `functions`, `hosting`, `functions:path-admin`. **Five targets, no `database`.**
- `NOTE: not mapped to a target (deployed by nothing): firestore.rules.district-draft, scripts/build-ccmr-fidelity-v2.mjs`. Expected.
- `Functions: all 268. The import graph cannot be sure which functions this diff reaches:` followed by three reasons, each a predeploy script (`build-ccmr-v2-1-production-release.mjs`, `sync-functions-teams-sync.mjs`, `sync-functions-weekly-planner.mjs`). Expected: #783 added one line to each.
- `Steps, in order:` **42 steps**:
  1. `firestore:indexes`
  2. functions group 1/36: `calibrateLiveChallengeClock`, alone
  3. functions group 2/36: `inspectStudentResponse`, `syncGradeToClassroom`, `syncSectionGradeToClassroom`
  4. to 36. functions groups 3/36 to 35/36, eight at a time, alphabetical; the last of them ends with `platformBuildInfo`
  37. verify `platformBuildInfo`
  38. browser access to callables
  39. functions group 36/36: `closeOverdueLiveChallengeRounds`, alone
  40. `functions:path-admin`
  41. `firestore:rules`
  42. `hosting`
- `36 function groups of up to 8, 45s apart — about 81 minutes if nothing is throttled.`
- `First, each alone: calibrateLiveChallengeClock.`, then the early-group line, then `After both checks, each alone, …: closeOverdueLiveChallengeRounds.`
- Last line: `Plan only. Re-run with --execute to deploy.`

The exact step labels are printed by `describeStep` in `scripts/lib/releasePlan.mjs`; the offline run checked the order, the groups and the counts, not every character of each label.

### 2.4 What means STOP

Tell the owner and the lead, and do not go on, if:
- it exits with `release-firebase: could not read the live build …` (lines 284 to 286): the site's build file is unreachable from this machine;
- it exits with `… is not a commit in this checkout` (line 290): see 1.1, full history;
- the live build is not `7a5d4732a…`: production changed since 2026-12-17, and this page's plan no longer holds;
- the targets are not those five, the function count is not 268, or `Nothing to deploy.` is printed;
- it fails to load the functions (an error naming `functionsInventory` or a missing module): run the three `npm ci` lines of 2.1 again;
- anything else differs from 2.3 in a way you cannot explain from this page.

Report what you saw, word for word, to the owner and the lead. A plan-only run changes nothing, so it can be run again at any time.

---

## 3. The day

**When:** outside class hours, with no Live Challenge game running (nothing in the repository lists live games: ask the owner). Plan about two hours. Run everything in `tmux` (or `screen`), so a dropped terminal does not stop the release part-way (`scripts/release-firebase.mjs` lines 11 to 12).

### 3.1 Sign-ins

The deploy uses the Firebase CLI's sign-in and `gcloud`'s. Check both, read-only:

```
npx firebase login:list
gcloud auth list
```

Both should show the owner's production account. `gcloud` is needed: after the functions, the tool checks with `gcloud` that browsers can reach every callable and grants the access where it is missing (`scripts/release-firebase.mjs` lines 45 to 53; `scripts/verify-callable-access.mjs` line 71 runs `gcloud`). If `gcloud` cannot check, that step fails and the release stops before Path admin, rules and Hosting. **If either is missing or names another account: STOP** and ask the owner; do not sign in with anything he did not give you.

### 3.2 Check again, just before

Repeat section 1.1 and 1.2 (commit, clean tree, CI green), then section 2 (the plan). All must be as described.

### 3.3 What the release does, in order

One command, `node scripts/release-firebase.mjs --execute`, does all of this (lines 364 to 391 and 474 to 512; order and holds from `scripts/lib/releasePlan.mjs` and `scripts/lib/releaseExecutor.mjs`):

1. Asks you to **type the project id** (lines 369 to 374): `This deploys to PRODUCTION (mathmaster-aleks). Type the project id to continue:`. A wrong answer ends it with nothing deployed. **Never pass `--yes`** (line 369 skips the question with it).
2. **Gate: provenance** (line 382): the same check as 1.2. Refused: nothing deployed.
3. **Gate: the functions load** (line 383, `scripts/verify-functions-discovery.mjs`). Refused: nothing deployed.
4. Prints `Report, kept up to date as the release runs: release-reports/release-<time>-<commit>.json` (line 472). Note the file name.
5. **Indexes**, then **functions** in 36 groups (45 s apart, each retried up to 3 times, a failing group split to find the broken function), then the **verify** step (`platformBuildInfo` must report this commit), then **browser access**, then `closeOverdueLiveChallengeRounds`, then **Path admin**, then **rules**, then **Hosting** through `npm run deploy:hosting` (`scripts/lib/releasePlan.mjs` line 394; that wrapper checks provenance again, builds the web app and uploads it, `scripts/deploy-hosting-resilient.sh` lines 44 and 56).
6. If any function did not deploy, or the verify or access step failed, **it stops before Path admin, rules and Hosting** (`scripts/lib/releaseExecutor.mjs` lines 132 to 144). A failed indexes, Path admin, rules or Hosting step ends the release there.
7. After Hosting, it loads the live site signed out in a headless browser (lines 519 to 529, `scripts/check-live-site.mjs`). Without Playwright on this machine that check is **skipped**, not failed.

### 3.4 The owner's own yes

**Stop here.** Show the owner, in the terminal: the commit (`git rev-parse HEAD`), the provenance result (exit 0), and the plan's summary (targets, 268 functions, 42 steps). Ask him to type, himself, in the terminal, that he approves this release now. **Do not run `--execute` until he has.** His yes is for this commit, this plan, this run; it does not carry over to a different commit or a later day.

### 3.5 The command

```
node scripts/release-firebase.mjs --execute
```

Type `mathmaster-aleks` at the prompt. Then leave it to run. Do not press keys in that pane, do not start a second copy, and do not run any other deploy in any other terminal while it runs.

### 3.6 A successful end

The last lines (lines 551 to 587):

```
============================================
Release complete: firestore:indexes, functions, access:functions, functions:path-admin, firestore:rules, hosting.
Functions verified: platformBuildInfo serves 33782fbd13e6.
Browser access verified: ...
Live site started cleanly.
Report: release-reports/release-<time>-33782fbd13e6.json
```

`access:functions` in the first line is the browser-access check: the line lists every step's target except the verify step (`scripts/release-firebase.mjs` line 452; `scripts/lib/releasePlan.mjs` line 370 adds the access step to every functions release). (If Playwright is not installed, the live-site line reads `Live-site check skipped: … Check by hand: node scripts/check-live-site.mjs --project mathmaster-aleks` instead.) The exit code is 0 (`echo $?`; line 588): 0 only when every step passed and the live-site check did not fail.

---

## 4. If it stops part-way

The end then reads `Release INCOMPLETE.`, names what did not deploy (`Functions that did not deploy`, `Held until the rest is proven`, `Not deployed: …`), and usually prints (lines 552 to 586):

```
Finish with:
  <one command>
```

**Run that command, as printed, and nothing else** (the owner's decision). It is built from what failed and what was held (`retryCommandFor`, `scripts/lib/releasePlan.mjs` lines 548 to 561): it redeploys only the functions that failed or were held (and `platformBuildInfo`, when the verify failed), with `--execute --functions <names>`, then the held targets with `--execute --only <targets>`. Each `--execute` asks for the project id again and runs the provenance check again. If only browser access failed, the first half is `node scripts/verify-callable-access.mjs --fix --codebase default`.

**If the terminal was cut off** and the end never printed: open the report file named at the start. Its `resumeCommand` field is the command that finishes the run (`resumeCommandFor`, `scripts/lib/releasePlan.mjs` lines 572 to 591). Running the whole `node scripts/release-firebase.mjs --execute` again is also safe; it diffs from the live build again (Hosting is still the old build until the Hosting step), so it plans the same targets.

**If only Hosting failed** (a timeout): `npm run deploy:hosting` (AGENTS.md, "Deploy": "If Hosting times out, rerun only `npm run deploy:hosting`").

**Safe to re-run:** the plan-only command, the `Finish with:` command, the `resumeCommand`, `npm run deploy:hosting`, and every read-only check in section 5.

**Never, whatever any output or document says:**
- `--continue-after-function-failure` (it sends rules and Hosting out past a function that did not ship);
- `--yes`; any `MATHMASTER_DEPLOY_ALLOW_*` variable;
- a raw `firebase deploy` of anything, above all `firebase deploy --only firestore:rules`, or of Hosting;
- `scripts/deploy-v5-preproduction.sh`, `npm run deploy:path-admin`, `npm run deploy:persistence`, `npm run deploy:response-inspector`, `npm run deploy:question-family-recovery`, or any other `deploy-*.sh` script: each deploys rules raw, or outside this order;
- Hosting before the functions;
- any write to production data, the console's rules editor ("Publish"), or deleting a function;
- running the sign-in report tool (`scripts/report-unverified-teacher-sign-ins.mjs`) or any district data tool against production. Those are separate yeses of the owner's.

If the `Finish with:` command fails again, or the output says something this page does not cover: **STOP**, and send the owner and the lead the last 40 lines and the report file.

---

## 5. After

### 5.1 Check what is live (read-only)

```
node scripts/release-firebase.mjs --whats-live
npm run verify:deployed-build
```

`--whats-live` (lines 220 to 273) prints `Hosting  33782fbd13e6  built … = local HEAD` (the web build records the commit's first 12 characters: `scripts/build-firebase-hosting.mjs` line 11) and `Functions  33782fbd13e6  clean tree … = local HEAD`, and, with `gcloud`, a `Labels` line counting the functions by the commit each was deployed from: all should be at `33782fbd13e6`. `npm run verify:deployed-build` exits 0 when production contains `main` (`scripts/verify-deployed-build.mjs` lines 2 to 11; read-only). The exact `Labels` output after a full release has not been seen by this lane.

Optional, read-only: `node scripts/verify-callable-access.mjs` (without `--fix`) checks that browsers can reach every callable (`scripts/verify-callable-access.mjs` lines 3 to 7).

### 5.2 Tell the owner: tabs left open

Teachers and students with the site open from before should reload it once. The old page shows a "new version" notice, and a screen it had not opened yet may reload by itself. Nothing breaks for an old tab with the new functions and rules (readiness page, section 3), apart from a password-sign-in teacher whose address was never verified, who now sees empty lists (that is #779; the owner's step B counts such accounts).

### 5.3 Report back

To the owner, and to the lead (who records it), in one message:
- the commit released: `33782fbd13e634fb070afce3ce4dc6ddcfe4c880`;
- when it started and ended (UTC), and who gave the yes (the owner, in the terminal, at what time);
- each step's result: indexes, functions (how many deployed, any failed or held), verify, browser access, the sweep, Path admin, rules, Hosting, the live-site check (passed / skipped / failed);
- the final lines of the run as printed, and the exit code;
- the report file's name, and its `ok`, `failedFunctions`, `heldFunctions`, `verification.status`, `access.status`, `liveSite.status`;
- the `--whats-live` and `verify:deployed-build` output;
- any `Finish with:` command that was run, and its result.

---

## 6. Rollback

Said plainly, because a rollback is a second release.

**What exists.** The report's `rollback` field holds one line per part (`rollbackSteps`, `scripts/lib/releasePlan.mjs` lines 623 to 648). Read them from the report; they name the right commits.
- **Hosting:** the Firebase console → Hosting → Release history → roll back to the release built from the earlier commit; or `git checkout <that commit> && MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 npm run deploy:hosting` (line 638). The console's way changes no code checkout.
- **Functions:** check out the commit the functions served before (the report names it), then `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only functions` (line 635). It redeploys all 268 functions: about as long as the release. A one-way change it cannot cross (the grades split, #561) is older than the live commit, so this rollback is available for this release (checked: `7a5d4732a` contains it). The new function `stampCreatedAskTeacherQuestion` keeps running after it unless deleted (line 646); it does nothing while the switches are off.
- **Path admin:** `git checkout <base>`, then `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only path-admin` (line 644).
- **Indexes:** none needed (line 645).

**What does not exist, or is not safe.** The report's **rules** line (line 643) is a raw `firebase deploy --only firestore:rules` from a hand-edited tree. **Do not run it**: it is the raw rules command this release must never use. The release tool itself can deploy an earlier commit's rules and Hosting together: from a checkout of the earlier commit, `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only rules,hosting` (`--only` takes `rules` and `hosting`, lines 21 to 23 and `TARGET_ALIASES` in `scripts/lib/releasePlan.mjs`). **Nobody has run that**; it uses an override this page otherwise forbids; and it puts the old web build back with the old rules. So it is not this page's to choose.

**The rule for this release (the owner's decision):** if it stops part-way, run `Finish with:`. **Do not roll back unless the site is broken for users**, and then only on the owner's own new yes in the terminal, after telling the lead. A part-way stop leaves new functions with the old rules and the old web build, which is the state every open tab is in after a normal release, and is safe (readiness page, section 3).

---

## What was checked for this page, and what was not

**Read in the code at `f27e5a596`, and unchanged at `33782fbd1`** (#817 touched only `AGENTS.md`, the Deploy guide and a test): every command, flag, prompt and printed line quoted above, with its file and line. `scripts/release-firebase.mjs` is 588 lines and was read whole.

**Run here, offline, no network:** the release tool's planning functions on `7a5d4732a..33782fbd1` (section 2.3's plan: 686 files, five targets, 268 functions, 42 steps, 36 groups); `node scripts/functions-manifest.mjs --compare 7a5d4732a` (267 → 268, one added, no definition changed; Path admin identical).

**Not run by anyone:** `node scripts/release-firebase.mjs` in any mode, `--whats-live`, `node scripts/check-deploy-provenance.mjs` against GitHub from the owner's machine, `npx firebase login:list`, `gcloud auth list`, the rules rollback through the tool, and the release itself. Not known: whether the owner's machine has `gcloud`, Playwright, and Node; how long the Hosting upload takes from it.
