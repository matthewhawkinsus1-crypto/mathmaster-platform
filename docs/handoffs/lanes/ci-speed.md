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

## State (2026-12-19, 19:45 UTC)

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
- **In flight**: each Firestore group run once on the final commit for its real duration. A first try on the old
  base failed two suites for a reason of this machine only (the worktree's node_modules was a symlink, and the
  repository's guard refuses Google modules loaded from outside the repository: "REFUSED ... loads
  @firebase/rules-unit-testing (../../home/user/...)"); rerun with real installs.
- **Not gated**: nothing of this lane has run in GitHub's CI. The browser walks were not run here (25 minutes of
  Chromium); `VIEWPORT` was exercised by unit (viewportsToWalk) and by the plan listing only.
- **Owed**: the patch and its row; the report is `ci-speed-report.md` beside this file. The VPAT
  (`docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`) still says the walk runs in "job `browser-readability` (the Lab
  in a step of its own)": now jobs `forced-colours` and `forced-colours-lab`. Left for the accessibility lane.
