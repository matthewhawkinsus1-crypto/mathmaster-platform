# CI speed: what to do after the split (report, nothing built)

Numbers from GitHub's jobs API (REST) for two real runs:

- **PR #842**, head a56db5c76, run 50509107394: 73 jobs ran, 735 runner minutes, 51.3 minutes from the first job
  queued to the last done; median queue wait 15.3 minutes, 46 jobs waited over 10.
- **main**, e27bcdda3, run 50515556893: 89 jobs ran (92 listed, 3 skipped), 819 runner minutes, 57.2 minutes wall;
  median queue wait 17.0 minutes, 58 jobs waited over 10.

"Setup" below is GitHub's "Set up job" plus checkout plus `.github/actions/setup` plus `npm --prefix functions ci`
where a job has it, as the step timings give them.

## 1. The next three longest jobs: is a split cheap?

| Job | PR #842 | main | What it is | Split |
| --- | ---: | ---: | --- | --- |
| Student Runtime Browser Gates / student-runtime-3 | 22.0 | 19.6 | 15 independent driver steps: the longest 4.5 (unfinished entry), 2.8 (Chromebook swap), 2.4, 1.9, 1.9, 1.9, 1.8, 1.6, the rest under 1 | **Cheap.** Move about half the steps (by time) to a new `student-runtime-4`, the way runtime-1..3 already are: two jobs of about 11. Each step is its own driver (`node tests/browser/<driver>.mjs`) against the one harness server the job starts first: the new job copies that start step. About 1 runner minute of setup more. |
| Accessibility Certification / browser-accessibility-math-tools-lab | 19.8 | 19.8 | Three steps: certify the Lab 5.8, contrast over gradients 6.5, contrast on a dark device 6.5 | **Cheap.** Three jobs, one step each, about 7 minutes each (or two: 5.8 + 6.5 and 6.5). Each step reads its own baseline; the job's harness start is copied. About 2 runner minutes more. |
| Accessibility Certification / browser-large-text | 19.6 | 19.2 | One step: `studentShellLargeText.mjs --check=text` (the student's screens), 18.7 | **Cheap.** The same driver already takes `--shard=N/M`: the teacher's run is `browser-teacher-large-text` as a matrix of three (`--check=text,targetsize --teacher --shard=${{ matrix.shard }}/3`). The same matrix of 2 or 3 here. Its artifact name needs the shard, as the teacher's has. |

After these, the floor of a full run would be the platform test shards 3 and 4 (18.4 and 17.8 on main, 18.8 and
16.7 on #842) and pass3-student-screens-2 (19.5 on #842). `test:platform` is sharded by node across four runners
(`--test-shard=N/4`, by file name, not by time): going to six shards is the matrix list and the `/4` in its `--test-shard` (no test pins the count); its runner cost is about 1.3 minutes of setup per shard (it runs `npm --prefix functions ci`).

## 2. Jobs under 3 minutes that could be merged

| | PR #842 | main |
| --- | ---: | ---: |
| Jobs under 3 minutes | 12 | 22 |
| Their runner minutes | 19.1 | 36.6 |
| Of which setup | 7.6 | 14.1 |

Without `Changed areas` and `CI gate` (which must stay their own jobs): 10 on #842, 20 on main. They are:

- **Universal Work View Stage 4 Certification / certify (×8 devices)** (corrected 2026-12-19: eight, not nine): 1.2 to 2.7 minutes each, about 0.7 to 1.0 of
  it setup. One job looping over the eight devices would be about 11 minutes and free seven runner slots; or three
  jobs of three devices (about 5 minutes each) to free six slots and stay under the 10-minute bar. The gain is
  about 6 runner minutes and, more usefully, six to eight fewer jobs in a queue whose median wait is 15 to 17 minutes.
- **Student and Teacher Journeys**: question-editor 2.3 to 2.9, radical-server-grading 2.3 to 2.5, submit-and-finish
  2.0 to 2.2, teams-family-emails 1.7 to 2.1, accommodation-review 1.1: five jobs, about 10 minutes together. One
  job of about 7 to 8 minutes (each starts its own harness) frees four slots. This workflow can be called in part
  (`only`, `AREA_PARTS` names its `every-question-renders` job): the merged job needs its own `only` condition,
  and none of the five may be a part a lessons change runs alone (today none is).
- **Student Pass 3 Emulator Journeys**: pass3-test-cycle-lifecycle 2.7 to 2.8, pass3-systems-rush-screens 1.8: one
  job of about 4 frees one slot.
- **Student Runtime Browser Gates / radical-workshop** 2.4 to 2.6: could join a runtime job that is short.
- **Switch ledger** 0.6, **answer-acceptance** 0.4 to 0.5, **Algebra certify-candidate** 0.4, **Path Tool
  secured-tool-browser-contract** 1.3: tiny, but the ledger needs the whole history (`fetch-depth: 0`) and the
  other two are separate workflows with their own areas (a draft runs them); merging them changes the plan's
  wiring, not just the YAML. Not worth it for about 2 runner minutes.

Merging Work View's nine and the journeys' five would take about 12 jobs out of a full run (99 after the split
down to about 87) for about 10 runner minutes saved. The real win is the queue: with about 20 jobs at a time,
every slot freed moves a long job forward.

## 3. Would a shared build artifact cut per-job setup?

Mostly **no**, by these numbers:

- Setup is already small: 52.8 of #842's 735 runner minutes (7%), 58.9 of main's 819; per job 0.3 to 1.2 minutes.
  `.github/actions/setup` restores `node_modules` from a cache keyed on the lockfile and Playwright from a cache;
  there is no `npm ci` from the network on a warm cache.
- The browser jobs do not build: they start Vite dev servers (`npx vite ...`) on the sources. A built `dist/` would
  serve none of them without changing every harness to serve a build, which changes what is tested.
- What could be shared: `npm --prefix functions ci` (about 0.1 to 0.4 minutes in the suite jobs), as a cached
  `functions/node_modules` like the root one. Worth a few runner minutes a run, not wall time.
- The one build that runs is `audits-and-builds` (5.4 minutes, its builds about half of it), and nothing else
  consumes its output.

What costs time is the queue, not setup: on #842 the median job waited 15.3 minutes for a runner, and the run's
wall time (51 minutes) is the longest job plus that wait. After the split the longest job is about 22 (student-runtime-3);
splitting the three above brings it to about 19 (platform shards 3 and 4), and fewer short jobs shortens the wait.

## 4. Where a pull request's runner minutes go, and three cuts that run nothing less (2026-12-19, measured)

The integrator's answer on merging short jobs (A to C above): not built. #845's run (CI-SPLIT + CI-SPLIT-2, head
14e242957, run 50537713013) was 94 jobs, all green, the longest 22.2 minutes, but 50 minutes of wall time against 51:
791 runner minutes through about 20 runners cannot finish much under 40. So what helps now is fewer runner minutes,
and merging short jobs saves about 1%.

### Runner minutes by workflow, setup against tests

"runner" is GitHub's own time around the steps; "setup action" is `.github/actions/setup` (or the step some workflows
name "Install application dependencies and Chromium"); "servers" the `Start …` steps; "tests" everything else.
From the jobs API.

#845 (14e242957):

| Workflow | jobs | total | runner | checkout | setup action | functions ci | servers | uploads | tests | setup share |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Accessibility Certification (WCAG 2.1 AA) | 20 | 249.6 | 1.5 | 3.2 | 13.3 | 0.0 | 0.6 | 0.5 | 230.5 | 7% |
| Student and Teacher Journeys | 21 | 171.4 | 1.4 | 3.0 | 14.4 | 0.0 | 0.4 | 0.0 | 152.1 | 11% |
| Student Runtime Browser Gates | 11 | 116.8 | 0.7 | 1.5 | 6.5 | 0.0 | 0.2 | 0.1 | 107.9 | 8% |
| Full Platform Test Suite | 12 | 93.0 | 0.9 | 1.9 | 1.6 | 0.8 | 0.0 | 0.0 | 87.9 | 5% |
| Theme Readability Certification | 5 | 35.2 | 0.4 | 0.7 | 3.2 | 0.0 | 0.2 | 0.1 | 30.7 | 13% |
| Student Pass 3 Emulator Journeys | 6 | 34.7 | 0.5 | 0.9 | 4.2 | 0.3 | 0.0 | 0.0 | 28.9 | 17% |
| Work View Browser Matrix | 2 | 26.7 | 0.1 | 0.2 | 1.3 | 0.0 | 0.1 | 0.0 | 25.0 | 6% |
| Universal Work View Stage 4 Certification | 8 | 16.1 | 0.6 | 1.1 | 5.2 | 0.0 | 0.1 | 0.3 | 8.8 | 44% |
| Interactive Capability Certification | 1 | 15.3 | 0.1 | 0.1 | 0.7 | 0.1 | 0.0 | 0.0 | 14.4 | 6% |
| Question Family Special Cases (Browser) | 1 | 13.9 | 0.0 | 0.1 | 0.5 | 0.0 | 0.0 | 0.0 | 13.3 | 4% |
| Systems Substitution Browser Certification | 1 | 9.7 | 0.1 | 0.1 | 0.6 | 0.0 | 0.0 | 0.0 | 9.0 | 8% |
| Live Challenge Option B | 1 | 5.8 | 0.0 | 0.1 | 0.4 | 0.0 | 0.0 | 0.0 | 5.2 | 10% |
| Path Tool Browser Contract | 1 | 1.8 | 0.1 | 0.2 | 0.8 | 0.0 | 0.0 | 0.0 | 0.7 | 59% |
| Changed areas | 1 | 0.4 | 0.1 | 0.2 | 0.0 | 0.0 | 0.0 | 0.0 | 0.1 | 83% |
| Correct Answer Acceptance Audit | 1 | 0.3 | 0.0 | 0.1 | 0.1 | 0.1 | 0.0 | 0.0 | 0.0 | 100% |
| Algebra I Fidelity V2 Certification | 1 | 0.3 | 0.0 | 0.1 | 0.0 | 0.0 | 0.0 | 0.0 | 0.1 | 67% |
| CI gate | 1 | 0.1 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 100% |
| **All** | 94 | 791.1 | 6.5 | 13.6 | 52.5 | 1.2 | 1.8 | 1.0 | 714.5 | 10% |

#842 (a56db5c76), for comparison: 73 jobs, 735.4 runner minutes, setup 8% (runner 5.6, checkout 10.3, setup action 40.9, functions ci 1.1, servers 1.3, uploads 0.7, tests 675.5).

Setup is about 10% (75 of 791 minutes); 90% is the tests themselves. Starting servers costs nothing measurable (they
start in the background and are polled). No job builds the app twice: the two `vite build`s of a run are both in
audits-and-builds. The Full Platform Test Suite took fewer runner minutes on #845 (93.0, 12 jobs) than on #842 (113.3,
9 jobs): the four Firestore jobs each took less than a quarter of the one.

### The setup action, step by step (every job's log of #845, timestamps)

| What | Runner minutes | Jobs | Each |
| --- | ---: | ---: | ---: |
| `npm install --no-save playwright@1.55.0` (browser jobs) | 26.1 | 78 | 20.1 s |
| checkout (`fetch-depth: 1`, a 348 MB tree) | 14.3 | 94 | 9.1 s |
| cache restores (node_modules, Playwright's system packages, browsers) | 11.2 | 248 restores | 2.7 s |
| install-chromium.sh (from the caches) | 7.1 | 78 | 5.5 s |
| setup-node, with its npm-cache restore | 6.1 | 92 | 4.0 s |
| the rest (version probe, keys, lockfile check) | 1.2 | | |

Every cache hits (node_modules, the npm cache, the system packages, the browsers): nothing is missing a cache.

### The three cuts, none of which runs anything less

1. **Playwright in the cached node_modules: about 25 runner minutes a full run (3%).** Playwright is not in
   package.json on purpose (`.github/actions/setup/action.yml`; `tests/platform/ciLockfileInstall.test.mjs` proves
   nothing else moves), so all 78 browser jobs install it on top of the restored node_modules: 20 s each, 26.1
   minutes. Either cache node_modules for browser jobs under a second key that includes `playwright@1.55.0`, saved
   after the install and checked by the same lockfile check (package.json unchanged), or add it to devDependencies
   (a decision for the owner, which the action's comment says was made the other way). Either leaves a restore of
   about 3 s.
2. **A checkout without `docs/` and `drafts/` for jobs that read neither: about 6 runner minutes (under 1%), with a
   proof owed.** Every job downloads the whole 348 MB tree; `docs/` is 166 MB and `drafts/` 29 MB. A sparse checkout
   (`sparse-checkout` with those two left out) roughly halves what most jobs fetch. Each job's files must be shown not
   to read them, the way ciPlan.test.mjs shows it for the emulator jobs and lessons. The platform tests and the
   switch ledger read docs/ and keep the whole tree.
3. **No npm-cache restore when node_modules is restored: about 5 runner minutes (under 1%).** setup-node's
   `cache: npm` restores `~/.npm` in all 92 jobs (4.0 s each), but that cache is read only by `npm ci`, which runs
   only when the node_modules cache misses (it did not miss once in #845). Restore `~/.npm` only on a miss: the same
   installs, without the read.

Together about 35 to 37 runner minutes of 791 (4 to 5%): about two minutes of wall time at 20 runners. Beyond
these, setup has little left to give. The rest is in the drivers: Accessibility Certification's 230 minutes of tests
across 20 jobs, the journeys' 152, the runtime gates' 108. A real cut means making drivers faster (fewer page loads
per scene, waits on conditions instead of timers), driver by driver, measured on its own job. That is not this lane's
brief without a new one.

Measured, not built. Tools: `gh api …/actions/runs/{id}/jobs` and `…/actions/jobs/{id}/logs` (REST).
