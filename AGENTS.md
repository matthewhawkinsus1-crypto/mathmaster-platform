# Working in this repository

MathMaster is a live platform with real student data. Assignments, grades,
attempt history and Google Classroom grade columns are all production state.
Prefer being slow and correct.

## Run the suite this way

```
npm run test:platform
```

Same tests, same exit code as `node --test tests/platform/*.test.mjs` — but when
something fails it tells you **what kind** of failure it is and what to do. Use
it instead of the raw command; CI does.

## The failure that will most likely stop you

**Across PRs #152 and #155–#166, 26 of 27 failures in this suite were not
regressions.** They were assertions pinned to a *representation* — the text of a
file, a value a normaliser rewrites, a frozen object shape — that a correct
refactor had moved. Exactly one was a real bug.

That base rate is the trap. A red suite looks identical either way, so reverting
your change until the assertion matches *looks* like the careful option. It is
usually wrong, and it can be actively harmful: on PR #165 the pinned expression
had itself become the double-draw bug the test existed to prevent.

Three shapes account for nearly all of it:

| Shape | Example | Fix |
| --- | --- | --- |
| Source text | component split, button renamed, expression rewritten | assert the capability, not the wording |
| Canonicalised value | `graphConstruction` → `functionGraph` via `normalizeWorkflow` | assert what survives normalisation — an id, a role |
| Frozen object shape | `deepEqual` on a record that gained a field | add the field, with a comment saying why |
| Forbidden word in a **comment** | `doesNotMatch(source, /evidence/)` fires on a comment explaining the safety boundary | assert against `executableSource(source)` — **do not delete the comment** |
| Versioned constant | `repairVersion: 1` in a fixture named *"when build is current"* | import the constant; use `CURRENT - 1` for a deliberately stale value |

About a quarter of `tests/platform` reads component source as **text**. Nothing
here renders React — node cannot import `.jsx` — so this is the only way to
assert a screen is wired to its logic. It is worth keeping, and it is why these
tests are fragile.

When one fails, do not revert the code to make the regex match. Run this:

1. **Find the behaviour the assertion protects** — it is in the comment above
   it, not in the regex. `showFigure={focusMode || …}` is not a behaviour;
   "stacked steps about the same graph draw it once" is.
2. **Check whether that behaviour still holds**, by reading or running the new
   code.
3. **Intact** → rewrite the assertion against the behaviour (match the
   capability, bind it to the region that does the work), then **mutate the code
   to break the behaviour and confirm the new assertion fails**.
   **Genuinely lost** → fix the code.

Restoring the old text can ship a bug: in PR #165 the pinned expression had
become the double-draw defect the test existed to prevent.

Full decision procedure, worked examples, and helpers:
**`docs/handoffs/SOURCE_CONTRACT_PLAYBOOK.md`**
Helpers: `tests/platform/helpers/sourceContract.mjs`

## Verify with the gate CI runs

```
npm run test:platform       # every tests/platform/*.test.mjs (CI: four shards)
npm run test:rules          # Firestore emulator
npm run lint
npm run build
npm run build:firebase
```

`node scripts/run-ci-plan-locally.mjs --base origin/main --list` shows every job CI would run for your
diff, and without `--list` runs their steps here (docs/ci.md, "Run the plan on your machine"): run it
before you push, so no job is found red only in CI. A step it prints as NOT RUN HERE (the operator load guard
follows it into its children) is yours to run directly, as the line says; until you do, it exits 1.

CI globs `tests/platform/*.test.mjs` and `tests/tools/*.test.mjs` only. A test
written anywhere else never runs — check your new file is inside one of them.
(`npm run test:authoring-v5` is a hand-picked subset of `test:platform`.)

## How CI is wired

- **One entry point, one required check.** `.github/workflows/ci.yml` runs on
  every pull request and every push to main. It calls the other workflows and
  ends in **CI gate**, the only check branch protection requires: red anywhere
  is red there. Nothing else triggers on `pull_request` or `push`, except
  `ci-queue.yml` on a push to main: it runs no test, and only cancels the
  runs closed pull requests left behind (`docs/ci.md`, "Clear the queue").
- **Areas.** `full-platform-suite.yml` runs on every pull request. Each other
  workflow runs only when the pull request changes a file in its area,
  `scripts/lib/ciAreas.mjs` (GitHub's `paths` rules: in order, the last match
  wins). A push to main, or any change to CI itself, runs everything. To see
  what a branch would run: `node scripts/ci-changed-areas.mjs --base origin/main`
  (add `--draft` for a draft).
- **Open a pull request as a draft, and mark it ready when it is finished.** A
  draft runs the fast tier (13 jobs, no browser workflow) and its CI gate is
  always red ("Draft: checks run when this is marked Ready for review"; the
  fast tier's results are listed below that); "Ready for review" runs the
  browser workflows of the areas it changed; the label `full-ci` runs
  everything. Two pull requests at a time run browser workflows, so main's run
  is not left waiting for runners. What runs when, how to run everything and
  how to clear the queue: **`docs/ci.md`**.
- **Adding a browser driver or a workflow:** put its files in the right area,
  and a new workflow in `ci.yml` (with its lane, copied from a neighbour) and
  the gate's `needs` (`tests/platform/ciWorkflow.test.mjs` and
  `ciPlan.test.mjs` fail until all are true). A driver that loads a lesson by
  name adds it to `DRIVER_LESSONS`.
- **A long job is split, never trimmed.** A job past about ten minutes holds
  every run up: split it into jobs side by side that run each step exactly as
  before (the Firestore certifications are four jobs, each forced-colours walk
  one job per viewport; `docs/ci.md`, "The longest jobs are split"). Inside a
  called workflow a new job needs its `only` condition and, in the suite, a
  place in `SUITE_LIGHT_JOBS` or the left-out list in `ciPlan.test.mjs`; a
  suite moved between jobs stays in `ciFirestoreSplit.test.mjs`'s list.
- **Setup is shared.** Every job uses `.github/actions/setup` (Node, `npm ci`
  and, with `browser: "true"`, Playwright from a cache). Never call
  `actions/setup-node` or `playwright install --with-deps` in a workflow.
- **A step that runs after a failure uses `if: ${{ !cancelled() }}`,** not
  `always()`: a new push cancels the pull request's run, and the new run waits
  until the old one stops. Only uploads keep `always()`.
- **Nightly runs** (`schedule:`) stay in their own workflows, and
  `nightly-failure-issue.yml` opens an issue when one fails or times out.

## Assertions must be able to fail

A contract that asserts a **name** appears somewhere in a large file usually
passes for an unrelated reason, while the behaviour it stands for can be
deleted. Anchor to a statement, a return, or a `region(...)` slice. If you add
or change an assertion, break the behaviour once and confirm it goes red.

## What the gate is weak on

- **A call with no import.** `App.jsx` is `.jsx`: no test imports it, and the
  build does not resolve free identifiers. Lint does: `no-undef` covers `src/**`
  (since 2026-10-18), so `npm run lint` fails on a wired-in module with no
  import. Run it; before then this was a runtime `ReferenceError` that passed
  every check.
- **Firestore rules for a new collection.** Rules are only covered by
  `npm run test:rules` against the emulator. A new collection needs cases there,
  and its deploy needs `firestore:rules`, not hosting alone.

## Where the backend's functions are

`functions/index.js` sets the global options and loads one module per domain
beside it (`gradingFunctions.js`, `classroomFunctions.js`,
`liveChallengeFunctions.js`, ...). `functionsCommon.js` holds the helpers two
domains use. The code was moved from `index.js` statement for statement in
November 2026, so a comment that says "functions/index.js" may mean one of
these modules.

- **A new function** goes in its domain's module, as `exports.NAME = ...`. A
  helper two domains need goes in `functionsCommon.js` and its export list. A
  domain module never loads another domain module
  (`tests/platform/functionsDomainModules.test.mjs`).
- **A test that reads the backend as text** reads all of it through
  `tests/platform/helpers/functionsBackendSource.mjs`, and one function of it
  with `topLevelDeclaration(source, 'exports.NAME')`. Do not slice from one
  function's first line to its neighbour's: they need not stay neighbours.
- **A change meant to move code and change no function** proves it with
  `node scripts/functions-manifest.mjs --compare main`.

## Scaffolding must not merge

One-shot `.github/workflows/*.yml` patch runners that hold `contents: write` and
push to their own branch have reached three PRs. Delete them before the PR is
ready.

## The switch ledger

Every hunk under `functions/` and `src/` that a branch adds beyond `main` has a
box ("off means off": `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`).
`npm run ledger:switches` checks it, in every lane's gate and in the "Switch
ledger" CI job (every pull request, and every push to `main`).

- A lane that changes `functions/` or `src/` boxes its own hunks:
  `npm run ledger:switches -- --write-pending`, then give each new entry a box
  in its file under `docs/plans/switch-ledger/<source file>.json` (one per
  source file), say why in the lane's own notes
  (`docs/plans/switch-ledger/notes/<lane>.md`), run the command again, and
  commit the records and the notes. That is all a slice carries: records and
  notes. There is no `--write` step and no generated table to commit.
- The answer for a branch (how many hunks in each box, and per file) is
  printed by the command and written to the CI job's summary. No tracked file
  holds it: it describes a branch against its merge base.
- Only a branch's own entries count. An entry whose line is byte for byte in
  the same record file at the merge base is the base's: it boxes nothing on
  the branch, it is never "gone", and the command lists it ("ON THE BASE") so
  it can be moved. An entry the branch adds or changes is its own, and a gone
  one fails until `--write-pending --prune`.
- So pull requests with records no longer conflict with each other, except
  when two box hunks of the same source file on neighbouring lines of its
  record: keep both entries. Two lanes boxing the same hunk: keep one entry.
- When a pull request has reached `main`, its records stay live on `main`
  (listed as the base's, failing nothing) until a documents-only commit moves
  them to `docs/plans/switch-ledger/on-main/pr<N>.json` as history, with the
  new file's sha256 added to `ON_MAIN_SHA256` in
  `tests/platform/switchLedger.test.mjs`. Several merged pull requests can be
  moved in one commit. History is never edited: if a merge changes an
  `on-main/` file, restore it from the commit that added it.

## District records

- Adding a feature to `DISTRICT_FEATURES` must not invalidate a stored
  district record. A record that does not store a feature reads it as off
  and stays valid; readiness notes it ("features not stored, read as off") so the
  record can be rewritten when convenient. An unknown feature key, or a
  stored value that is not true or false, is still invalid. The tests that
  hold it: `tests/platform/districtRecord.test.mjs` ("a feature a record does
  not store reads as off…"), `tests/platform/districtRecords.test.mjs` and the
  district-readiness emulator suite.
- A new feature must never be required by an existing setting. A record
  written before the feature existed reads it as off, so a setting it already
  stores that needed the new feature would make that record invalid. (Today
  only `disciplineTracker` is needed by a setting, `disciplineForm`, and both
  were there from the first record.)
- Readiness carries a feature the record does not store as `info` on line 1
  (and on that record's line 2), never as a line of its own: the rules-flag
  tool that comes with the two-district rules (pull request M) reads exactly
  one line 1.

## Deploy

**Only a clean checkout of current main that has passed CI is deployed.**
Every deploy path (`release-firebase.mjs`, the Hosting wrapper, every
`scripts/deploy-*.sh` and `npm run deploy:*`) first runs
`scripts/check-deploy-provenance.mjs`, which refuses a checkout behind main, a
dirty tree, and a commit whose CI run on main did not pass (`ci.yml`'s run for
its push to main; a pull request's **CI gate** does not count). Main's CI
runs every workflow, about 45 minutes after a merge (the release-tier
capability certification is the longest): deploy after it is green. Its report
names the override (`MATHMASTER_DEPLOY_ALLOW_UNVERIFIED_CI=1`) for a
deliberate hotfix, and an override is printed, never silent.

Firebase Hosting is the only web host. Vercel is retired: `vercel.json` makes
it skip every build.

**Never deploy Hosting with a raw `firebase deploy --only hosting...` command.**
Cloud Shell repeatedly hits Firebase Hosting upload timeouts when the CLI uses its
normal high upload fan-out. Always use MathMaster's resilient Hosting wrapper,
which deliberately lowers upload concurrency and retries transient network
failures.

For a normal release, use the release tool and nothing else ("One command for
a whole release" below):

```bash
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
```

**Never deploy Firestore rules alone or by a raw `firebase deploy --only
firestore:rules`.** Rules go out inside a release, after the functions, through
the tool. These still deploy rules (and some indexes) by the raw command and are
not release routes: `npm run deploy:path-admin`, `npm run deploy:persistence`,
`npm run deploy:response-inspector`, `npm run deploy:question-family-recovery`
and `scripts/deploy-v5-preproduction.sh`.

Rules for every agent/operator:

- **Do not** put `hosting` in the same raw Firebase CLI command as functions or rules.
- Prefer exact function names instead of redeploying the entire function fleet
  (the release tool picks them from the diff).
- Use `npm run deploy:hosting` for every production Hosting release.
- Default Hosting upload concurrency is intentionally low for Cloud Shell.
- If Hosting times out, rerun only `npm run deploy:hosting`; do not rebuild or
  redeploy successful functions/rules just because the Hosting upload failed.
- A Hosting upload timeout is a transport failure, not evidence that the web build
  is bad. Check the build result separately before changing application code.

The wrapper is `scripts/deploy-hosting-resilient.sh`.

### A callable that answers "internal" in production but works in the emulator

Check its Cloud Run invoker binding before you touch the code. The Firebase CLI
grants a callable `allUsers → roles/run.invoker` only when it **creates** it.
An update never grants it again. `setGlobalOptions({ invoker: "public" })` does
not reach `onCall` functions at all. So a grant that failed once (IAM
throttling during a fleet deploy) survives every redeploy. The browser then gets
a 403 with no CORS headers, and the client reports bare `internal`.
`node scripts/verify-callable-access.mjs --fix` checks every callable and
repairs this. Every functions release runs it before rules and Hosting.

### One command for a whole release

```bash
node scripts/release-firebase.mjs            # the plan: what changed since the live build, and every command
node scripts/release-firebase.mjs --execute  # deploy it (asks for the project id)
```

It diffs against the gitSha of the live `mathmaster-build.json` (or
`--since <ref>`), deploys only the targets that diff needs, in the order
indexes → functions (exact names, groups of 8, paced, retried, split to isolate
a broken one) → path-admin → rules → Hosting via the wrapper, stops before rules
and Hosting if a function did not ship, and writes `release-reports/*.json` with
the retry command and rollback steps. The report is written before the first
step and after every step, so a run cut off part-way leaves the command that
finishes it (`resumeCommand`); each rollback step is runnable as written, or
says it is not available (a functions rollback past the grades split, #561).
The two Classroom grade triggers and the Response Inspector ship right after the
Live Challenge heartbeat, before the functions that write what they read; if
one of them does not deploy, no later function group does
(`DEPLOY_EARLY_FUNCTIONS`). Function names come from the real entry
point (`scripts/lib/functionsInventory.mjs`), not a grep of `index.js` — the grep
missed eight. Planning logic: `scripts/lib/releasePlan.mjs`,
`scripts/lib/releaseExecutor.mjs` (tested in `tests/platform/releasePlan.test.mjs`).

Deployed Functions record their commit. The first predeploy step of both
codebases (`scripts/write-functions-provenance.mjs`) writes a gitignored
`deploy-provenance.json` that every function turns into Cloud labels
(`mm-git-sha`, `mm-tree`) and that the public, read-only callable
`platformBuildInfo` returns. Any release that deploys default-codebase functions
redeploys `platformBuildInfo` and then a verify step calls it: if it does not
report HEAD, path-admin, rules and Hosting are held back exactly as for a failed
function. `node scripts/release-firebase.mjs --whats-live` shows which commit
Hosting and the Functions are running. Predeploy steps must not rewrite tracked
files when nothing changed — a dirty tree stops the Hosting step
(`tests/platform/pathReleaseIdempotentBuild.test.mjs`). Details:
`docs/DEPLOY_FROM_CLOUD_SHELL.md`, "Which commit is live".
