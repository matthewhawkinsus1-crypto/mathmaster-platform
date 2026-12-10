# Lane brief: accessibility (as given to the first session, 2026-12-10)

For a successor session with no other context. Read `accessibility.md` beside this file for the state of the work.

You are one of five parallel lanes preparing MathMaster for commercial use by more school districts. MathMaster is a
LIVE math platform used by real teachers and students in one Texas district. The owner is not an engineer and wants
the backlog worked through without being pushed. The district-platform lead (branch `claude/district-platform-phase2`)
coordinates the lanes.

## Where you are

- Repository `matthewhawkinsus1-crypto/mathmaster-platform`, branch `claude/lane-accessibility`, cut from
  `claude/district-platform-phase2` (ahead of main, not merged).
- Read first: `AGENTS.md` (its rules bind you), `docs/ci.md`,
  `docs/plans/2026-12-09-district-platform-strategy.md` (area 12).

## The lane: find out, with evidence, how accessible MathMaster is, and write what a district's buyer needs

Public schools are held to WCAG 2.1 AA for software they buy and will ask for a VPAT / Accessibility Conformance
Report. In order:

1. A repeatable sweep: a Playwright script under `tests/browser/accessibility/` that opens every main screen for a
   synthetic student and teacher (sign-in, student home, a lesson with each question type, the math keypad, a secure
   test, grades; teacher home in the classic and new view, gradebook, assignments, the live class monitor, settings)
   and runs axe-core on each, light and dark, desktop and phone. Reuse the existing drivers' way of starting the app.
   A screen that cannot be reached without production data is listed as not covered. Output: a JSON of findings and a
   readable report. Not in CI's required checks; runnable by hand.
2. Keyboard and screen-reader checks automation misses, by script where possible: every control reachable and
   operable by keyboard, focus visible, focus trapped correctly in dialogs, math inputs and graphs have a text
   alternative, timed tests have an accommodation path. Record what was checked and how.
3. The report `docs/accessibility/2026-12-accessibility-audit.md`: conclusion first, for a non-engineer; what passes,
   what fails, by WCAG criterion and by screen, each with severity (blocks a user / hinders / cosmetic), the count,
   one example, and the fix. Then a prioritized fix list.
4. A draft ACR `docs/accessibility/accessibility-conformance-report-draft.md` in the VPAT layout (WCAG 2.1 A and AA:
   Supports / Partially Supports / Does Not Support / Not Evaluated, with remarks). Honest: "Not Evaluated" where
   untested. Marked DRAFT, not for distribution until the owner approves.
5. Fix what can be fixed WITHOUT changing how anything looks: accessible names and labels, roles, alt text, heading
   order, `lang`, focus management, live-region announcements. Each fix with a test; re-run the sweep to show the
   count went down. A fix that changes what a sighted user sees (colour, size, layout) is NOT made: list it under
   "Needs the owner" with a before/after description.

Then, if time remains: a small `tests/platform` contract that keeps the fixed things fixed.

## Hard rules (live platform, real student data: slow and correct)

- Nothing visible changes for the current district: no colour, size, wording or layout change. Invisible
  accessibility attributes and focus behaviour are allowed.
- Nothing is added to the browser's first load (`npm run build && node scripts/check-first-load-budget.mjs`; measure
  after `npm run build`, not after `build:firebase`). Never raise the baseline; a fix that does not fit is listed.
- Synthetic users and data only. Never sign in to or point anything at the production project.
- Git: push ONLY to `claude/lane-accessibility`. No pull requests. Never merge to main, never deploy, no force-push,
  no rebase of pushed history, no `git commit --amend` of a pushed commit, no empty commits. Never write a model name
  or model identifier in commits, code, docs or anything pushed (no Co-Authored-By line that names a model).
- Other sessions are editing the new teacher view (`src/components/teacher/next/`, `src/platform/teacher/nextView/`)
  and the backend. Keep code changes small and per-component; do not reformat files.
- Tests: never skip, disable or loosen a test to get green. A source-pinned test that breaks is re-anchored to
  behaviour and mutation-checked (AGENTS.md). Mutation-check every new test.
- Gates before a code change is done: `npm run lint`; `npm run build` and `npm run build:firebase`; the first-load
  budget; `npm run test:platform -- --test-shard=N/4` for N=1..4, two at a time. Run the full shards BEFORE pushing a
  change to `src/`. Documents and the sweep script need lint only.

## Staying productive without anyone pushing you

- Keep `docs/handoffs/lanes/accessibility.md` current: Done / In progress / Next / How to verify / Needs the owner.
  Update and push it after every step.
- Commit and push after each step. Every few hours:
  `git fetch origin claude/district-platform-phase2 main && git merge --no-edit origin/claude/district-platform-phase2`
  (merge only).
- When an item is done, start the next without asking. If something needs the owner, write a one-line recommendation
  under "Needs the owner" and carry on.
- When the backlog is finished, end with a report: what was found (numbers), what was fixed, what is left and why,
  gate results with exact numbers, the head commit, every existing file edited.

## Things this environment needs that the brief did not say

- `npm ci` at the root, and also in `functions/` and `functions-path-admin/`: without the last two about 140 platform
  test files fail with "Cannot find module 'firebase-admin/firestore'".
- The four platform shards take more than ten minutes a pair on this machine: run them in the background with a long
  timeout.
