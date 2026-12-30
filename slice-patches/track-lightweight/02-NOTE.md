# 02: the harnesses built as production join their first load too (tests only)

`02-harness-builds-join-TESTS-ONLY.patch`, sha256 `2368440f565006feaa95474f35b1d01e36bff19e5d66f2e01ee0d8c3810df528`. On top of `01c` + `01b` (tree `d311dd4e0283`); end tree **`0506440c165d112e6f2fc3e7b641cabeff528721`**. Claimed by the lanes lead, 30 December 2026, from audit three's suggestion.

No file of the app and no `vite.config.js`: the three numbers stay 133,888 / 629,887 / 759,119.

| File | Change |
|---|---|
| `tests/browser/harnessProduction.config.mjs` | the join's plugin and its groups |
| `tests/browser/teacherWorkflow/vite.production.config.mjs` | the same, all but the file `start` (below) |
| `tests/platform/firstLoadChunks.test.mjs` (new in `01c`) | "vite.config.js asks for the join" now asks all three configurations, and that each one's groups are the plan its own plugin made. Seven ways of undoing the change: each goes red |

## No CI job opens the joined files, with this patch either

- `harnessProduction.config.mjs` is used by one CI command: `mathFontsProduction.mjs`, in `student-runtime-4`. It builds a page of math fields, which does not hold the app. Its build is byte for byte the same with the patch and without.
- `teacherWorkflow/vite.production.config.mjs` builds the real app, and **no CI job uses it**. Its drivers are started by hand: `teacherCodeRecovery`, `actionCenterReopenJourneys` (both run in CI on the dev server), `studentRuntimePerformance`, `sessionReadsProbe`, `gradeExportPerfProbe`.

## Offered to the integrator: the workflow change that makes CI open them

`02w-ci-opens-joined-files-WORKFLOW-for-INTEGRATOR.patch`, sha256 `c2d626d6b960e22635c2e30a84c7365f8ee035c01a7e9ef8b4620b8b9bdec11a`. On top of 02, end tree `e1a57bea4b4650b45056f337e15cfc92002ae4ee`; on top of 02 and 03, `7b1d801d26710a13decc5b8db031c802f2b13c4a`. Not applied on this line. **It replaces two earlier versions (`992bb75e969d`, `e9ab573e2ebf`), which must not be used.**

- `student-teacher-journeys.yml`: one new job, `joined-first-load`. It builds the teacher harness as production is built, serves it, and runs `actionCenterReopenJourneys` (a teacher, 1440 and 390) and `dividingPolynomialsPhoneJourneys` (a student, `?questions=dividing`) on it.
- `scripts/lib/ciAreas.mjs`: that workflow also starts when `scripts/lib/firstLoadChunks.mjs`, `scripts/lib/modulePreload.mjs` or `scripts/serve-static-spa.mjs` changes. Audit three found that a change to the join alone did not start it.

On the rig: 2 of 2 commands pass, 24 and 101 seconds; with everything joined, as in the first cut below, the student's goes red. Every platform and tools test file that names a workflow or the CI plan: 788 tests, 0 fail. The whole suite with it, on top of 02 and 03: 25,339 tests, 25,337 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165; lint, the Firebase build and the first-load budget exit 0. GitHub itself has not run it. **Audit three: TAKE** on this version, 30 December 2026.

The earlier versions put the steps in the job `district-id`, whose five journeys `districtIdJourneyPictures.test.mjs` pins: three platform tests went red.

## One file is left as it was, and why

The first cut joined everything. The teacher's screens passed; **a student's page with `?questions=` stayed blank, with no error.** This harness puts a stand-in in the place of Firestore, and the stand-in waits, as it loads, for the lesson the page asks for. Joined into `start`, that lesson imported the file that was waiting for it, so neither ended. So this harness leaves `start` split and joins the other nine files.

**The app cannot meet this.** It takes a module that waits as it loads (a top-level `await`). Read by parser: none in `src/` and `functions/shared/` (2,445 files), and none in the 649 files of the app's own build (`d311dd4e0283`), packages included. Should the app ever gain one, the build would not warn: `filesImportingEachOther` follows imports made at once, not ones waited for.

## Run by hand on the harness built as production

Mended rig `8590bdb9345e`, sealed, in CI's fonts.

| Driver | Joined | Not joined |
|---|---|---|
| `teacherCodeRecovery` | 71 checks pass | passes |
| `actionCenterReopenJourneys`, 1440 and 390 | passes | passes |
| `studentRuntimePerformance`, counts, Chromebook and phone | the whole flow is finished; 10 findings over its budgets | the same 10, with the same figures |
| `teacherCodeRecovery`, scene C1, **with `homeSteady` missing** | **red**: Home never draws, the page says "MathMaster was just updated" | |

The ten findings are the base's own (a Submit draws the question 5 or 6 times, budget 4; opening Step Algebra parses 287 times, budget 100). CI does not run that driver. `sessionReadsProbe` and `gradeExportPerfProbe` were not run.

## Suite and CI job

`student-runtime-4` on `0506440c165d`: 9 of 9 commands pass. The whole suite on it: 25,337 tests, 25,335 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165; lint, the Firebase build and the first-load budget exit 0.

## Audit three: TAKE, 30 December 2026

On `0506440c165d`. It saw the blank page with everything joined and none with this form, and found no top-level `await` in `src/`, `functions/shared/` or any built app file, so its TAKE on 01 stands. Its suggestion, not a condition and not done: a short platform test that keeps it so.
