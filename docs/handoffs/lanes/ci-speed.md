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

## State

- Last gated head: none yet (nothing of this lane has run in GitHub's CI).
- In flight: building the split.
- Owed: the patch and its row, the report.
