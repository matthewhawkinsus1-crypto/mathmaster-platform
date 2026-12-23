# NEW-COURSES-BROWSER-CHECKS: delivery note

The five Geometry and Precalculus browser checks now run in CI, with the switches on. **Nothing in the app changes:** no file under `src/` or `functions/` is touched.

- **Base:** `287457dfddf9ec8dd1def296ba44226c212f185b`, tree `1e8f26185474f48da7503582c79f5d6574fde407`: BLANK-SUBMIT-NEW-COURSES, then `GEOMETRY-C2-DRAWING-LOOKS.patch` (it brings `diagramLooks.mjs`; no conflict).
- **Patch:** `slice-patches/NEW-COURSES-BROWSER-CHECKS.patch` (1 commit). `git am` on the base gives the same tree.
- **Head commit:** `3a96ad6f07a9e7ec8a688700562289cba2798150`; **tree:** `350b374a9b8e7d90c4462c6fb26403f0fa2c7bce`.
- **sha256:** `064eaaf7f5fdd572b70a34e488258972f85f47bb2e9b8de2a95654dc7beb80fd`.

## What it costs

| | |
|---|---|
| Runner minutes when it runs | **about 14**: two jobs side by side, about 7 minutes each |
| How that was reached | each check timed here on a quiet 4-core machine: 89 + 117 + 138 s in one job, 100 + 244 s in the other (344 s each), plus about a minute of set-up a job (docs/ci.md's figure). It has not run on GitHub yet |
| How often | on a ready pull request whose files are in its area: **18 of main's last 300 changes**. Never on a draft. Always on the push to main |
| What was left out to keep it there | `src/QuestionEngine.jsx` and `vite.config.js`: with them, 44 of 300. A fault that comes only from those shows on main, not on the pull request |

Two jobs, not one, because of docs/ci.md's own rule: a job over about ten minutes is split.

## What changes

1. `.github/workflows/new-courses-browser.yml`, called from `ci.yml` and waited on by the CI gate; its area is in `scripts/lib/ciAreas.mjs`; `docs/ci.md` has a section and the new totals (106 jobs, about 849 minutes).
2. `tests/platform/newCoursesBrowserCi.test.mjs`: every driver that names the switches-on server is run exactly once, on that server. A sixth driver added later and left out of CI is red.
3. `diagramLooks.mjs` reads see-through paint (your note on GEOMETRY-C2): a line drawn at 30% or a label at 40% is judged as it looks.

## What ran

| Check | Result |
|---|---|
| The five drivers, on this tree | pass |
| Planted faults | 7 of 7 red: a driver dropped, the ordinary server, a tool's path dropped, a driver's own path dropped, the gate not waiting, see-through lines, see-through labels. The old `diagramLooks.mjs` had reported neither see-through fault after 100 seconds, when it was stopped |
| Off build | all 783 files of `dist/` byte for byte the same (all but Vite's own manifest) |
| Full platform suite | 22,282 tests, 22,280 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |

## Not checked

- The workflow has not run on GitHub: nothing here opens a pull request. The first one that changes a file under `.github/` runs everything, this included.
