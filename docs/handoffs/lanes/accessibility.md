# Lane: accessibility

Branch `claude/lane-accessibility`, cut from `claude/district-platform-phase2`.
This file is kept current after every step, so the branch reports for itself.

## What was found on arrival (read this first)

The brief said nothing was written and nothing was measured. That is not the
state of the repository. Before this lane started there were already:

- a CI ratchet, `npm run certify:accessibility`, that holds about 85 student and
  teacher scenes at their axe-core baseline on every pull request
  (`tests/browser/accessibilityCertification.mjs`, `scripts/accessibility-baseline.json`);
- a keyboard sweep of 54 question types, a contrast review in light and dark,
  forced-colours, 200% text and target-size runs (`docs/accessibility/KEYBOARD_SWEEP.md`,
  `.github/workflows/accessibility-certification.yml`);
- a detailed draft report, `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`
  (2026-10-25, student screens, written for engineers).

So this lane measures what that work did not (the sign-in screen, the new
teacher view, both themes under axe, every question type under axe) and writes
the two documents a district's buyer can read.

## Done

- **Step 1, the sweep.** `tests/browser/accessibility/sweep.mjs` (+ `scenes.mjs`,
  `checks.mjs`, `rules.mjs`, `report.mjs`, `servers.mjs`, `README.md`). Opens
  every screen for the synthetic student and teacher (classic and new view), in
  light and dark, at 1366×768 and 390×844; runs axe-core, a Tab walk and a
  structure read; writes `findings.json` and `report.md`. Hand-run, not in CI.
- **Step 2, keyboard and screen-reader checks.**
  `tests/browser/accessibility/keyboardAndReaderChecks.mjs`: nine scripted tasks
  with real key presses (sign in, skip link, page navigation, answer a
  question, dialogs, math, graphs, timers, the math keypad).

## In progress

- The first full sweep (the "before" numbers).

## Next

- Step 3: `docs/accessibility/2026-12-accessibility-audit.md`.
- Step 4: `docs/accessibility/accessibility-conformance-report-draft.md`.
- Step 5: invisible fixes, each with a test; the sweep again.
- Then: a `tests/platform` contract that keeps the fixes fixed.

## How to verify

```
node tests/browser/accessibility/sweep.mjs --core            # main screens
node tests/browser/accessibility/sweep.mjs                   # everything, ~45 min
node tests/browser/accessibility/keyboardAndReaderChecks.mjs
npm run lint
```

Reports land in `tests/browser/artifacts/accessibility-sweep/` (git-ignored).

## Needs the owner

- (filled in as findings arrive)

## For the lead session: the first-load budget already fails on the base branch

Measured on 2026-12-10 after `npm run build` (not `build:firebase`), with no
change to `src/`:

| Path | Bytes at `57734fe4` (the base) | Ceiling (baseline + 8192) | Room |
| --- | --- | --- | --- |
| signIn | 136,823 | 142,995 | 6,172 |
| studentHome | 705,740 | 709,627 | 3,887 |
| teacherHome | 828,730 | 828,676 | **-54 (over)** |

`node scripts/check-first-load-budget.mjs` exits 1 on `claude/district-platform-phase2`
at `57734fe4` itself. The build writes the commit id into several first-load
files, so the total moves by a few bytes from commit to commit with no source
change (at this lane's first commit it was 2 bytes over, not 54). So the gate
cannot pass on this branch whatever this lane does, and it is not this lane's
to fix: the baseline must not be raised, and making room is the lead's item 13.

What this lane does instead: every fix is measured before and after with the
commit id pinned (`VITE_MATHMASTER_GIT_SHA=57734fe4525f npm run build`), and a
fix that adds a byte to teacherHome is not made but listed.
