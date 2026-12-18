# The first release, rehearsed against a stand-in project

**Date:** Friday 2026-12-18. **By:** the first-release readiness lane. **For:** the lead, the audit, and the agent who will run the release. **Status:** a record of a local rehearsal. Nothing was deployed anywhere, and nothing reached Firebase or Google Cloud.

**In one paragraph.** The release tool on `main` at `33782fbd1` was run from start to finish against a made-up project id, `demo-mm-rehearsal`: first the plan, then `--execute` from the project-id prompt to the last line, then `--whats-live`, then the rules-and-Hosting rollback from a checkout of `7a5d4732a`. Both runs ended with exit 0, and the release's last lines are exactly the ones the operator plan quotes. The rehearsal found nine places where the operator plan's words differed from what the tool printed, or left out something the operator will see. All nine are fixed on the plan page (`docs/plans/2026-12-17-first-release-operator-plan.md`). It also found two misleading lines in the tool's own output. They are recorded below and not changed, because scripts are out of this lane's scope until after the release.

---

## 1. How it was done

**Why not the emulator.** The Firestore emulator cannot receive a deploy: there is no `firebase deploy` to an emulator. So the rehearsal used a project id that is not production and put a stand-in in front of everything that would reach Google. The rules themselves are tested by the rules suite (389 of 389 passed on `92258ee18`; `firestore.rules` is the same at `33782fbd1`). It was not run again here.

**What was real.** These ran unchanged, as they will on the day:
- `scripts/release-firebase.mjs` and its planning and executing code, at `33782fbd1`, in a clean checkout of that commit;
- the real 45-second pauses between groups, and the real retry and hold logic (no step failed, so no retry ran);
- the provenance gate: real `git`, and GitHub's real CI answer for `33782fbd1` (run `50201896526`, `success`);
- the functions discovery gate (268 functions);
- the four predeploy steps of the default codebase and the three of Path admin, run at each deploy as the Firebase CLI runs them (the checkout stayed clean throughout);
- the Hosting wrapper `scripts/deploy-hosting-resilient.sh`, including its own provenance check and the real web build (`npm run build:firebase`);
- the live-site check, `scripts/check-live-site.mjs`, in real headless Chromium, with the built site served from the checkout's `dist/` folder and every other request refused;
- the report file under `release-reports/`.

**What was a stand-in.** Each answered for `demo-mm-rehearsal` only and refused any other project id, which was checked before the run:
- the Firebase CLI (`npx firebase` resolved to the stand-in). It logged each command, ran the predeploy steps, and said "Deploy complete";
- `gcloud`. It listed the 268 functions and answered each callable's access policy. One callable, `advanceLiveChallenge`, was left without browser access on purpose, to see the grant path;
- the public build file `https://<project>.web.app/mathmaster-build.json` (it started at `7a5d4732a017` and changed when the stand-in "deployed" Hosting), and `platformBuildInfo` (it answered with the commit the functions predeploy step recorded);
- GitHub's API, reached through `gh api`, because plain requests from this container are not signed in. The answer is GitHub's own.

**What the call log shows.** Every call went to the stand-in project or to GitHub's CI listing. There was no refused call and no call to any other host.

---

## 2. What was run, and what it printed

### 2.1 The plan only

`node scripts/release-firebase.mjs --project demo-mm-rehearsal`, exit 0. It printed 686 changed files, five targets, all 268 functions with the three predeploy reasons, 42 steps in 36 function groups, `about 81 minutes`, and `Plan only. Re-run with --execute to deploy.` This matches the plan page's section 2.3 in every count, order and group.

### 2.2 The release

`echo demo-mm-rehearsal | node scripts/release-firebase.mjs --execute --project demo-mm-rehearsal`. It started at 12:05:19 UTC and finished at 12:33:45 UTC: 28 minutes, of which 26 are the 35 pauses. The stand-ins deploy at once, so the real run adds each deploy's own time to that.

The first attempt stopped at the provenance gate, as it should. GitHub's API answered 401 without a sign-in (difference 1 below). The second attempt, with GitHub's answer reaching the gate, ran to the end:

```
[release] verify platformBuildInfo: serving 33782fbd13e6.
[release]   Granting allUsers roles/run.invoker on Cloud Run service advancelivechallenge (advanceLiveChallenge)
[release] browser access to callables: 242 callable(s), granted browser access to advanceLiveChallenge.
...
=== Firebase Hosting deploy completed and verified ===

============================================
Release complete: firestore:indexes, functions, access:functions, functions:path-admin, firestore:rules, hosting.
Functions verified: platformBuildInfo serves 33782fbd13e6.
Browser access verified: 242 callable(s), granted browser access to advanceLiveChallenge.
Live site started cleanly.
Report: release-reports/release-2026-12-18T12-05-23-768Z-33782fbd13e6.json
exit 0
```

The report had `ok: true`, `verification.status: passed`, `access.status: passed`, `liveSite.status: passed`, no failed or held function, and no retry command. The stand-in Firebase CLI was called 39 times: indexes, 36 function groups, Path admin, rules. Hosting went through the wrapper as one more call.

### 2.3 What is live

`node scripts/release-firebase.mjs --whats-live --project demo-mm-rehearsal`, exit 0:

```
What is live on demo-mm-rehearsal
  local HEAD  33782fbd13e6 (clean)
  Hosting     33782fbd13e6  built <time>  = local HEAD
  Functions   33782fbd13e6  clean tree, stamped <time>  (platformBuildInfo, us-central1)  = local HEAD
  Labels      gcloud functions list: 268 function(s) by mm-git-sha
```

The `Labels` rows are not shown: the `gcloud` stand-in does not change labels, so its rows say nothing about a real release.

### 2.4 The rules-and-Hosting rollback

From a clean checkout of `7a5d4732a017` (its release tool differs from `33782fbd1`'s by one import line, and its dependencies are the same):
- the plan, `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --only rules,hosting --project demo-mm-rehearsal`, exit 0. It still lists all five targets as changed, but its steps are `1. firestore:rules` and `2. hosting` only;
- the run, the same with `--execute`, exit 0. The rules deployed were `7a5d4732a`'s (the same sha256 as `git show 7a5d4732a:firestore.rules`); the old web build was built and verified; the old build started cleanly in the browser. It ended `Release complete: firestore:rules, hosting.` and `Live site started cleanly.` It printed no functions line: the functions stay at the new commit.

The report's own `rollback.rules` line, the raw `npx firebase deploy --only firestore:rules`, was read and **not** run, as the plan page says.

---

## 3. Where the plan page's words differed from the tool, and what changed

| # | Plan section | The plan said | The tool printed or did | Fixed on the plan page |
|---|---|---|---|---|
| 1 | 1.2 | If GitHub refuses without a token, set `GITHUB_TOKEN` or `GH_TOKEN` | `CI gate: UNKNOWN`, `REFUSED: Could not read this commit's CI result (GitHub answered HTTP 401 …)`, `Only for a deliberate hotfix, override with: MATHMASTER_DEPLOY_ALLOW_UNVERIFIED_CI=1`, then `Deploy refused: this commit has not passed CI.`, exit 5. That last line is wrong in this case: CI passed, but the check could not read it | 1.2 now quotes the good output, explains the 401 case, gives `export GH_TOKEN="$(gh auth token)"`, and says to ignore the suggested override |
| 2 | 2.3 | `live build: 7a5d4732a…` "(the full commit)" | `live build: 7a5d4732a017 (built <time>)`: 12 characters, because the live build file holds 12 | Corrected, with the 12-character value to expect |
| 3 | 2.3 | `diff: 7a5d4732a…..33782fbd13e6  (686 changed files)` | `diff:       7a5d4732a017..33782fbd13e6  (686 changed files)` | Corrected |
| 4 | 2.3 | Three reasons after `Functions: all 268.` | Then five more lines, `(no function: …)`, naming changed files that reach no function | Added, as expected |
| 5 | 2.3 | (not mentioned) | `platformBuildInfo ships in the last group before the checks; the verify step then requires it to report 33782fbd13e6 before anything after it deploys.` | Added |
| 6 | 3.3, step 1 | The run asks for the project id | It first prints the whole plan again, then asks | Added: read the plan again before typing |
| 7 | 3.3, steps 2 and 3 | "Refused: nothing deployed" | The gates' headings and texts, and on refusal `release-firebase: … failed; nothing was deployed.` with exit 2 | Added the exact texts |
| 8 | 3.3 and 3.6 | (no lines while it runs); `Browser access verified: ...` | The progress lines (`[release] …: attempt 1/3`, the pauses, the verify and access lines, the Hosting wrapper's block); `Browser access verified: 242 callable(s).`, with `, granted browser access to <names>` when it grants any | A "What you see while it runs" list; the access line written out |
| 9 | 6 | The rules-and-Hosting rollback through the tool: "Nobody has run that" | It runs, and works, but its provenance output says `OVERRIDDEN: … would remove 125 merged commit(s)` and then `Provenance OK — this build contains every commit on origin/main and passed CI.`, which is false under the override | Section 6 now says what it printed, warns that the `Provenance OK` line is wrong there, and keeps the decision with the owner |

Also brought in line with the rehearsal: the `--whats-live` output in 5.1 (now quoted whole), the rollback lines' commits in 6, and the closing "What was checked" list. Nothing else on the plan page needed changing. The commands, the order, the counts, the prompt, the final block and the exit code were all as written.

---

## 4. The tool's own wording: two lines that mislead, left for after the release

Neither changes what is deployed. Both are in `scripts/lib/deployProvenance.mjs`, around lines 140 to 148. They are proposed here for after the release, together with the lane's earlier script proposals (`docs/handoffs/lanes/first-release-readiness.md`):

1. When the only problem is that CI could not be read (`CI gate: UNKNOWN`), the last line says `Deploy refused: this commit has not passed CI. Wait for its CI gate, or fix main.` It should say the CI result could not be read, and how to give the check a token.
2. When an override let a check through, the last line still says `Provenance OK — this build contains every commit on origin/main …`. It should say the override was used, and what it let through.

One more, smaller: under `--only`, the plan still prints every changed target's "because" line, although only the named targets are deployed. The `Steps` list is right. A line saying `--only` limits the steps would help the reader.

---

## 5. What this rehearsal does not show

- How the real Firebase CLI behaves: upload times, quota limits, a failed or partly failed function group, a retry, or the group splitting that finds a broken function. No step failed here.
- Real Cloud Run access policies. The access step's logic ran, against the stand-in's answers.
- The real `Labels` rows of `--whats-live`.
- Anything about the owner's machine: whether it has `gcloud`, Playwright, a GitHub token, and the sign-ins.
- How long the real release takes. The tool's own estimate is about 81 minutes.
