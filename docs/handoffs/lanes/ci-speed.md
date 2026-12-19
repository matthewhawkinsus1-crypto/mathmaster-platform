# Lane: CI speed

Branch `claude/lane-ci-speed`. Delivers a patch (`slice-patches/CI-SPLIT.patch`), not a branch to merge.

## Plan (2026-12-19)

The floor of a full run is two jobs of about 30 minutes each. Measured step by step on main's run of e27bcdda3
(run 50515556893, jobs API):

- **Full Platform Test Suite / Firestore rules and emulator certifications, 30.1 min**: 32 `npm run` steps one after
  another. The big ones: callable isolation 7.3, the rules 4.4, the student purge 4.0, student deletion 1.8,
  Graph the Line 1.7, callable boundaries 1.4, district jobs 1.2, two-district rehearsal 1.1; 24 more under a minute.
- **Theme Readability Certification / browser-readability, 31.6 min**: light and dark 4.5, colour alone 0.9, the
  forced-colours walk of the certified scenes 12.8, the Math Tools Lab and new teacher view walk 12.1.

**1. Firestore.** Four jobs in `full-platform-suite.yml`, each about 5 to 9 minutes of suites, every step as it is
today (same command, same `timeout-minutes`, `if: ${{ !cancelled() }}` after the first). Each job is its own runner,
and inside a job the suites run one after another, each in its own `firebase emulators:exec`, so no two emulators are
ever up at once on one machine (the port test in `integrationSuiteCoverage.test.mjs` still holds every configuration
apart). All four stay out of `SUITE_LIGHT_JOBS`, exactly as the one job is today, and every one honours `only`.

**2. browser-readability.** Split by what it runs and by viewport (the walk reads every screen at `desktop` 1366x768
and `phone` 390x844, a fresh browser context per screen per viewport): one job for light and dark plus colour alone,
and the two forced-colours walks each at one viewport per job (a `VIEWPORT` variable the walk reads; empty is both, as
now). Every reading still happens once; the self-test runs before each walk.

**How nothing is lost.**
- A new test pins the before-list of all 32 `npm run` steps of the old job and holds the four new jobs to it: every one
  present, exactly once, nothing else (mutation: drop one, go red). `integrationSuiteCoverage` stays green and goes
  red when a suite is run by no workflow (mutation checked).
- Gate: the new jobs are jobs of workflows `ci.yml` already calls and the gate already needs (`full-platform-suite`,
  `theme-certification`); a failed job fails its call, the call fails the gate. `ciPlan.test.mjs` fails on a suite job
  that is in neither `SUITE_LIGHT_JOBS` nor the left-out list, or that does not honour `only`.
- A test that the union of the walk jobs' viewports is every viewport, for both screen sets.
- Local: lint, ci* tests, integrationSuiteCoverage, ciPlan, `ci-changed-areas`, `run-ci-plan-locally.mjs --list`,
  and each emulator group run once here for its real duration.

**3. Report only**: the next three longest jobs, the jobs under 3 minutes that could be merged, and a shared build
artifact, with numbers from real runs.

## The patch

| Patch | Base (main) | Commit | Tree | sha256 of the file | What ran |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/CI-SPLIT.patch` (3 commits, `git am`) | 7001f5fb67957d7c49933f4de5b4ab28eb000763 (#843) | bb36df83c7f46deaea3236c535b1ecc7231f5153 | fb9ffb0b1cf4f69e673ec3cac5425b6ef25ca576 | de6855588b3131d4d831c16cc8c91d824d8ea29ebf4600ecb3c27cecd70e4405 | see below |

`git am` of the file onto 7001f5fb6 gives that tree (checked). 9 files, +463 −134.

What ran, on the final commit, here:

- `npm run lint`: 0 errors. Tool tests (`tests/tools/*.test.mjs`): 2025 pass, 0 fail. Every platform test that reads
  a workflow, docs/ci.md, AGENTS.md or the walk (47 files) plus integrationSuiteCoverage: 706 pass, 0 fail. The full
  `npm run test:platform` was NOT run here (about an hour on this machine; CI runs it).
- `node scripts/ci-changed-areas.mjs --base origin/main` (ready and `--draft`) and
  `node scripts/run-ci-plan-locally.mjs --base origin/main --list`: the four Firestore jobs, browser-readability and
  the two walks' matrices (desktop, phone) are listed.
- Before/after of every `npm run` step of full-platform-suite.yml (main at 7001f5fb6 against the patch): 46 and 46,
  the same set; the 32 moved steps byte-identical but for the `if: ${{ !cancelled() }}` of the three that are now the
  first step of their job (the old first step, `test:rules`, had none either).
- Mutations, each seen red (listed under State) and then restored.
- **Each Firestore group once, one emulator at a time** (this machine is slower than CI: the 32 suites in a row are
  about 43 minutes here against 30.1 on CI, a factor of about 1.44):

  | Job | Suites | Here (wall, with setup) | CI estimate (÷1.44) | CI, by main's step times |
  | --- | ---: | ---: | ---: | ---: |
  | firestore-certifications-rules | 12 | about 10.7 min | about 7.4 | 8.0 |
  | firestore-certifications-isolation | 1 | 11.3 min | about 7.8 | 7.3 |
  | firestore-certifications-districts | 5 | about 10.0 min | about 6.9 | 7.0 |
  | firestore-certifications-classes | 14 | 12.6 min | about 8.8 | 7.6 |

  Through `run-ci-plan-locally.mjs`, four suites failed: `test:rules` and the two-district rehearsal were REFUSED
  by the operator load guard, and my-path-journey (one assertion) and line-graph-launch failed. **Each passed when
  run as GitHub's step runs it** (`npm run <script>`, `CI=true`): rules 277 s, rehearsal 69 s, my-path 39 s, line
  graph 113 s. The refusals are the local runner's own: it imports `scripts/lib/operatorLoadGuard.mjs` (its line
  34), and the guard puts itself into every child's `NODE_OPTIONS`; the same unchanged rehearsal run with that
  `NODE_OPTIONS` by hand is refused the same way (reproduced). So the runner cannot run these emulator steps on main
  either; that is #836's, not this patch's (a finding for its owner). The two assertion failures went away run
  alone; they ran inside the guarded runner and after its refusals, and were not chased further.
- **Not run here**: the browser walks (about 25 minutes of Chromium); `VIEWPORT` is held by the unit test of
  `viewportsToWalk` and by the workflow tests. Nothing of this lane has run in GitHub's CI.

## The second patch (the integrator's follow-ups, 2026-12-19)

| Patch | Base | Commit | Tree | sha256 of the file | What ran |
| --- | --- | --- | --- | --- | --- |
| ~~`slice-patches/CI-SPLIT-2.patch` (1 commit)~~ superseded below | bb36df83c7f46deaea3236c535b1ecc7231f5153 | a5e636f6bf95a699c029dcb2fda4c9eb9762614b | dd91faf5a1b96f36a510f5f1da05f12bdcdd2f9a | 50f627dcf7a99ece08f76085596c1a60403f30ee0d1d4d671a04663541f4aa21 | (the first issue) |
| **`slice-patches/CI-SPLIT-2.patch` (2 commits, re-issued with the audit's two wording fixes)** | bb36df83c7f46deaea3236c535b1ecc7231f5153 (CI-SPLIT's commit) | 9bc933ad5cf0da488919c9bedb9bdbcc44f761d6 | 5bd4f8fec6162576bac18f943187d135c99231f3 | 1f6f360992722034d0300166b24acd9f1ed07dcf9ef02d68d4062b3e2f5477ec | every platform test that reads a document (131 files) plus forcedColors (the VPAT test) and ciFirestoreSplit: 1649 pass; `git am` onto bb36df8 gives the tree |

- **(1) Done.** Every document and test that names `browser-readability` was read. Only the VPAT's forced-colours row
  named a job that no longer runs what it said: it names `forced-colours` and `forced-colours-lab` now. The VPAT's
  1.4.1 row (colour alone in `browser-readability`) is still right; the quirks audit and STUDENT_PUSH_D_PATH name it for
  past runs of the dark-mode check, which is still in that job; the accessibility lane's note says "the forced-colours
  step", still true. The walk's header comment is corrected too. New test in forcedColors.test.mjs: the VPAT's row
  names exactly the jobs that run the walk, and every theme job the VPAT names exists; red on the old row and on a
  misspelt job.
- **Audit (2026-12-19): CI-SPLIT a TAKE; CI-SPLIT-2 TAKE WITH CHANGES**, made as its second commit: the VPAT's forced-colours row says the Lab's tools are walked "in a job of their own", and `docs/plans/2026-12-11-my-path-journey.md` names `firestore-certifications-classes`. `docs/handoffs/lanes/rules-matrix.md` (dated history) left as it is, on the audit's word.
- **(2) Blocked, not done.** (The integrator, 2026-12-19: the guard stays exactly as it is; instead CI-SPLIT-2b, below.) The fix needs a change to `scripts/lib/operatorLoadGuard.mjs`: an entry that runs CI's
  own `run:` steps (`run-ci-plan-locally.mjs`) would not pass the guard on to them, as GitHub's runner never had it
  (the runner itself stays guarded, and a `scripts/` entry a step starts installs the guard for itself). This
  session's auto mode refused that edit as weakening a safety control, so it is the owner's call. No other way round
  was tried (not the runner's environment, not renaming tests into the guard's test exemption). A test that is red on
  today's main was written and seen red (a step loading `firebase/app` from a file under tests/ and from `node -e` is
  REFUSED through the runner) and then taken out with the blocked change. What the owner would approve: in
  `operatorLoadGuard.mjs`, a new frozen list `RUNS_WORKFLOW_STEPS = ['scripts/run-ci-plan-locally.mjs']`; for that
  entry, instead of wrapping child_process, remove `--import=<guard>` from `process.env.NODE_OPTIONS` and delete
  `MATHMASTER_OPERATOR_LOAD_GUARD`; the pinned-lists test in operatorLoadGuard.test.mjs gains the sixth list; the
  new runner test above.

## CI-SPLIT-2b and CI-SPLIT-3 (2026-12-19)

| Patch | Base | Commit | Tree | sha256 of the file | What ran |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/CI-SPLIT-2b.patch` (1 commit) | 9bc933ad5cf0da488919c9bedb9bdbcc44f761d6 (CI-SPLIT-2's head) | 23a845f33d3dc852d531bb0ac2e463f7e281923c | afec84b1206d89e83a49d0e3d07ba82e64ff9ae2 | 493f8a9765ba9be6e7bdedab9c40ccf2f771edaf66d41ecd84b0ee465fe39bfa | below |
| `slice-patches/CI-SPLIT-3.patch` (1 commit) | 23a845f33d3dc852d531bb0ac2e463f7e281923c (CI-SPLIT-2b) | e353cd30b04b813132f36ced70883998cd5257eb | e30e5b28e2c0cfa3f0fadf38c32676a794b70778 | d6971944dea719a62e7503e93725e678df38dffa2f44549990589a46a7c96dab | below |

`git am` of each onto its base gives its tree (checked); neither names a model.

**CI-SPLIT-2b** (the integrator's design; `scripts/lib/operatorLoadGuard.mjs` unchanged, byte for byte): before it
starts a step, the runner asks the guard's own exported `staticGraphRefusal` about each file the step's node processes
run (through `npm run` into package.json and `firebase emulators:exec` into its command; `scripts/` entries and
`*.test.mjs` under `node --test`, judged alike in CI, are left alone). A step it would refuse is not started and
prints `NOT RUN HERE (the operator load guard follows this runner into its children): run \`npm run <script>\`
directly.`; the summary counts it as not run, never passed; exit 1 unless `--allow-not-run`. No cleaning of the child
environment, no renamed tests. On main's scripts that is exactly `test:rules` and the two-district rehearsal.
Ran: the new runner tests (27 pass; the two new ones red on the runner before it); 2 mutations red (exit 0 without
the flag; a not-run job counted as passed); the guard's own tests 31 pass; lint 0 errors; 440 tests that read
docs/ci.md, AGENTS.md or the runner pass. Live: `--only firestore-certifications-rules` printed the line for
`test:rules`, did not start it, ran the other 11 suites (all passed), summary "0 passed, 0 failed, 1 with steps not
run here", exit 1. Limit, in docs/ci.md: a refusal its static imports do not show is started and fails (red).

**CI-SPLIT-3**: student-runtime-3 → -3 and -4 (nine drivers each, about 8.6 and 9.9 by main's step times); the Lab
job → a job per step (`-contrast`, `-contrast-dark`); browser-large-text → three shards (`--shard`). New
`ciLongJobSplits.test.mjs` pins each old job's steps by name and command (every one exactly once, after its servers,
`!cancelled()` where not first, every shard); accessibilityCiShards and pass3BrowserDriversInCi follow the jobs.
Mutations red: a driver dropped, a driver in both jobs, runtime-4 without its server, a shard dropped, `--shard`
dropped, a Lab job dropped, accessibility or student-runtime dropped from the gate. Ran: lint 0 errors; 931 platform
tests that read workflows or these docs; tool tests 2027 pass. Run here through the runner: the three large-text
shards, all checks passed (20.3 min for the three in a row here; shard 3 holds 25 of the 42 scenes, so it is
likely the longest), and student-runtime-4, every driver passed (10.5 min here). Playwright here is 1.63.0, CI's
1.55.0. Not run: student-runtime-3's half and the Lab's three jobs (their steps unchanged).

## CI-SPLIT-2b and CI-SPLIT-3, re-issued with the audit's changes (2026-12-19, evening)

Audit: CI-SPLIT-3 a TAKE; CI-SPLIT-2b TAKE WITH CHANGES. #845 (CI-SPLIT + CI-SPLIT-2) is on its first run; 2b and 3
open as a second pull request after #845 merges, re-cut on the main of that time when the integrator says.
**These rows supersede the two above for 2b and 3.**

| Patch | Base | Commit | Tree | sha256 of the file | What ran |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/CI-SPLIT-2b.patch` (2 commits) | 9bc933ad5cf0da488919c9bedb9bdbcc44f761d6 (CI-SPLIT-2) | f9a25b589fb49f1d7b8dc6843ea049671e9ee9cf | 24f97150777e8d35bdde0ab90af47940f18dbf88 | a075029cc041867b8429fb02253d2bafc78253325f7acc14cb504a9fea823b04 | runner tests 28 pass; 56 tests that read docs/ci.md or the runner; lint 0 errors |
| `slice-patches/CI-SPLIT-3.patch` (2 commits) | f9a25b589fb49f1d7b8dc6843ea049671e9ee9cf (CI-SPLIT-2b) | 08ff046a351ab952e92b627277a52f041ab806e8 | de072a115c9ef907100ec5c74229a376a7d91819 | 4d0c96b2f34b6a97016962a0b6342949f384cb0c096ae85ccaaa3dce6f33d7c7 | 931 platform tests that read workflows or these docs, integrationSuiteCoverage; tool tests 2028 pass; lint 0 errors |

`git am` of each onto its base gives its tree (checked); neither names a model.

- 2b, (1): a test with a step not run here and a step that fails (`exit 3`), with and without `--allow-not-run`:
  exit 1 both times. The audit's mutation (`--allow-not-run` exits 0 whatever failed) turns it red; the code already
  exited 1.
- 2b, (2): the summary counted only passed jobs "with steps not run here". It counts every such job now, and says so:
  "0 job run(s) passed, 1 failed; 1 with steps not run here (failed or not)". Tested; the old count turns it red.
  docs/ci.md says what the flag excuses (those steps, nothing else).
- 3, (3): `tests/platform/mathToolsLabFindings.test.mjs`'s header: an axe finding fails
  `browser-accessibility-math-tools-lab`, a contrast-review finding `-contrast` (light) or `-contrast-dark` (dark),
  both where it was found in both themes. (`mathToolsLabWorkViewFindings.test.mjs` names
  `browser-accessibility-math-tools-lab (the scenes)`, still the job that certifies them: left as it is.)

## Proposal, not built: merging short jobs (for the integrator's answer)

Costs from GitHub's jobs API, PR #842 (run 50509107394) and main e27bcdda3 (run 50515556893), in minutes: **queue**
(created to started), **setup** (Set up job + checkout + the setup action), **run** (the job's whole time, setup
included). The report said nine Work View devices: there are eight (corrected in ci-speed-report.md).

**A. Universal Work View Stage 4 Certification: 8 jobs → 2** (`certify-1`: chromebook, laptop, tablet-portrait,
tablet-landscape; `certify-2`: iphone-portrait, iphone-landscape, android-narrow, android-landscape). Not run on #842
(no change in its area).

| Job (main) | queue | setup | run |
| --- | ---: | ---: | ---: |
| certify (chromebook) | 20.2 | 0.88 | 2.7 |
| certify (laptop) | 2.1 | 0.70 | 2.0 |
| certify (tablet-portrait) | 6.8 | 1.05 | 2.6 |
| certify (tablet-landscape) | 32.6 | 0.77 | 2.3 |
| certify (iphone-portrait) | 15.3 | 0.82 | 1.2 |
| certify (iphone-landscape) | 27.0 | 0.75 | 2.3 |
| certify (android-narrow) | 5.3 | 1.03 | 1.4 |
| certify (android-landscape) | 20.1 | 0.83 | 2.3 |

Runs 16.8 runner minutes, 6.8 of them setup. Merged: about 7.5 and 5 minutes of certification plus one setup each
(about 8.5 and 6), so 6 fewer jobs and about 5 runner minutes less. How: one step per device
(`WORK_VIEW_CERTIFICATION_DEVICE` takes one id; empty would be all, in one step), each after the first
`if: ${{ !cancelled() }}`, the chromebook-only terminal-state step kept after chromebook's, one upload per device.
**What is lost:** a failing device is a step name, not a job name ("certify (tablet-landscape)" becomes a red step in
`certify-1`); a re-run of a failed device re-runs its three neighbours (about 4.5 minutes more); `fail-fast: false`
no longer applies between devices in one job (the `!cancelled()` steps do the same). **Kept:** each device's
artifact, under its own name, because each device keeps its own upload step (`if: always()`).

**B. Student and Teacher Journeys: 4 jobs → 1** (`teacher-harness-short`: question-editor, radical-server-grading,
submit-and-finish, teams-family-emails).

| Job | #842 queue / setup / run | main queue / setup / run |
| --- | --- | --- |
| question-editor | 23.9 / 0.85 / 2.9 | 18.1 / 0.68 / 2.3 |
| radical-server-grading | 29.4 / 0.95 / 2.5 | 35.2 / 0.78 / 2.3 |
| submit-and-finish | 27.1 / 0.67 / 2.2 | 33.5 / 0.57 / 2.0 |
| teams-family-emails | 17.9 / 0.95 / 2.1 | 34.3 / 0.62 / 1.7 |

About 9.7 / 8.3 runner minutes, 3.4 / 2.7 of them setup. Merged: about 6.5 to 7 minutes, 3 fewer jobs, about 2.5 to
3 runner minutes less. The first three start the same teacher harness (5188); teams-family-emails starts the plain
server on 5199, no clash. **What is lost:** four failure names become step names in one job; a re-run re-runs all four
drivers (about 6 minutes instead of 2); the job's timeout covers four drivers (each step keeps its own limit). **To
watch:** the drivers would share one harness server. Its services are in-memory fakes in the page, and each driver
opens its own browser context (radicalServerGrading and submitAndFinish load with `reset=1`; the two question-editor
drivers open fresh contexts), so no state should cross, but that is read from the code, not run. **Kept:** the
teams-family-emails screenshots, their upload step moved with them, same name. Wiring: the workflow honours `only`,
so the new job needs its own `only` condition; `AREA_PARTS` names only every-question-renders, so no part changes;
pass3BrowserDriversInCi pins radical-server-grading's job (it follows). accommodation-review (1.1 run; queue 29.0 /
34.9) is left out: it needs `npm --prefix functions ci` and its own emulator, a different setup.

**C. Student Pass 3 Emulator Journeys: 2 jobs → 1** (pass3-test-cycle-lifecycle and pass3-systems-rush-screens).

| Job | #842 queue / setup / run | main queue / setup / run |
| --- | --- | --- |
| pass3-test-cycle-lifecycle | 11.3 / 0.78 / 2.8 | 19.2 / 0.83 / 2.7 |
| pass3-systems-rush-screens | 0.0 / 0.82 / 1.8 | 3.9 / 0.85 / 1.8 |

Merged: about 3.8 minutes, 1 fewer job, about 0.8 runner minutes less. Each driver starts its own servers (Test
Cycle: Vite 5196, bridge 5297, emulator 8182; Systems Rush: its own Vite), one after the other, so no clash.
**What is lost:** a failure name and a retry unit (a re-run of either re-runs both, under 4 minutes). The lifecycle
driver needs `npm --prefix functions ci`, which the rush driver would now wait behind (seconds).

**Not proposed:** radical-workshop (2.4 / 2.6; its own artifact) would lengthen student-runtime-3 or -4 past the
split's point; switch ledger, answer-acceptance, Algebra certify-candidate and the path-tool contract are separate
workflows, areas or the fast tier, so a merge would change the plan's wiring, not just the YAML.

**Together:** A + B + C take 10 jobs out of a full run (104 after CI-SPLIT-3, to 94) for about 8 to 9 runner
minutes. The point is the queue: these jobs waited 2 to 35 minutes for a runner on main, and every slot freed moves a
long job forward. Each merge would carry a pinning test like ciLongJobSplits (every old step once, by name and
command), and the same proofs as the splits.

## CI-SPLIT-B: 2b and 3 as one series on main after #845 (2026-12-19, 21:50 UTC)

#845 (CI-SPLIT + CI-SPLIT-2) merged at 21:47 UTC: main fb879ab893bfe871c5006405d9b5b05aeb579481, tree 5bd4f8fec,
the same tree as CI-SPLIT-2's head. The four audited commits (2b's two, then 3's two) cherry-picked onto it without
a change, and the result has the audited tree.

| Patch | Base (main) | Commit | Tree | sha256 of the file | What ran |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/CI-SPLIT-B.patch` (4 commits: 2b, 2b's audit fix, 3, 3's audit fix) | fb879ab893bfe871c5006405d9b5b05aeb579481 (#845) | 6d1f8567ec759cc65f9fcf3a66b3350b81ae4188 | de072a115c9ef907100ec5c74229a376a7d91819 (the same as the audited 2b + 3) | 345b16b0c3920b2a84f018766040e264eebec5998ab9139b86a83ddb6ed4c2ac | lint 0 errors; 931 platform tests that read workflows, these docs or the runner, and integrationSuiteCoverage; tool tests 2028 pass (1 skipped); `ci-changed-areas --base fb879ab`; `run-ci-plan-locally --list` (97 jobs); `git am` onto fb879ab gives the tree |

13 files, +462 −30. It supersedes CI-SPLIT-2b.patch and CI-SPLIT-3.patch, which stay on the branch as the audited
record. No model name in it; each commit ends with its Claude-Session line.

The integrator's rulings: the merges A to C and the three setup cuts are not to be built.

## State (2026-12-19, 20:26 UTC)

- **Plan accepted** by the integrator (19:34). Base moved to main **7001f5fb6** (#843) on its word; the suite's
  workflow and package.json are byte-identical there and at 10052c787, so the 32-suite before-list is the same.
- **Built**, as a local slice on 7001f5fb6 (not pushed as a branch: delivered as `slice-patches/CI-SPLIT.patch`):
  four Firestore jobs, browser-readability split into three jobs with the two walks a matrix over the viewports,
  `VIEWPORT` in the walk, `ciFirestoreSplit.test.mjs`, forcedColors tests, docs/ci.md and AGENTS.md.
- **Verified here**: lint (0 errors), ci* + integrationSuiteCoverage + forcedColors tests (102 pass), every `npm run`
  step before and after compared (46 and 46; the 32 moved ones identical but the `if` of each job's first step),
  `ci-changed-areas` ready and draft, `run-ci-plan-locally --list` (the new jobs and the matrix expand).
  Mutation-checked, each red: a suite dropped (ciFirestoreSplit and integrationSuiteCoverage), a suite run twice,
  a `!cancelled()` dropped, a job that ignores `only`, a whole job dropped, a walk losing a viewport, the walk
  ignoring `VIEWPORT` (in the workflow and in the code), a walk job losing its self-test,
  `theme-certification` or `full-platform-suite` dropped from the gate's needs.
- **In flight**: nothing. CI-SPLIT and CI-SPLIT-2 merged in #845 (main fb879ab); CI-SPLIT-B issued for the next pull request. Idle.
- **Not gated**: nothing of this lane has run in GitHub's CI. The browser walks were not run here (25 minutes of
  Chromium); `VIEWPORT` was exercised by unit (viewportsToWalk) and by the plan listing only.
- **Last gated head**: fb879ab (#845, merged 21:47 UTC on the owner's yes: its run 94 jobs green). CI-SPLIT-B not yet run on GitHub.
- **Owed**: GitHub's run of the patch once the integrator opens it; the report is `ci-speed-report.md` beside this file. The VPAT
  (`docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`) still says the walk runs in "job `browser-readability` (the Lab
  in a step of its own)": now jobs `forced-colours` and `forced-colours-lab`. Left for the accessibility lane.
