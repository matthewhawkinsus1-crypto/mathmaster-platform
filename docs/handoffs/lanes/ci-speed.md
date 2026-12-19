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
- **In flight**: nothing. The patch is ready (above).
- **Not gated**: nothing of this lane has run in GitHub's CI. The browser walks were not run here (25 minutes of
  Chromium); `VIEWPORT` was exercised by unit (viewportsToWalk) and by the plan listing only.
- **Last gated head**: none (no GitHub run).
- **Owed**: GitHub's run of the patch once the integrator opens it; the report is `ci-speed-report.md` beside this file. The VPAT
  (`docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`) still says the walk runs in "job `browser-readability` (the Lab
  in a step of its own)": now jobs `forced-colours` and `forced-colours-lab`. Left for the accessibility lane.
