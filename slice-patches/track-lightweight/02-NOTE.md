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

`02w-ci-opens-joined-files-WORKFLOW-for-INTEGRATOR.patch`, sha256 `e9ab573e2ebfbcfdea68f4b4150ddafdbbd468335f82c0a19118a0328c97d866`, on top of 02; end tree `edf5a8c4193a9792d2b0629b8c0ea7ec7f79ff6a`. Not applied on this line. Three steps at the end of `district-id` in `student-teacher-journeys.yml`: build the teacher harness as production is built and serve it, then `actionCenterReopenJourneys` (teacher, 1440 and 390) and `dividingPolynomialsPhoneJourneys` (a student, `?questions=dividing`) on it.

Run on the rig, the whole job each time: with 02 as it is, 7 of 7 commands pass, the two new ones in 22 and 96 seconds; with everything joined, as in the first cut below, the student's command goes red and the other six pass. The job has 20 minutes and took about seven here. `ciWorkflow`, `ciPlan`, `pass3BrowserDriversInCi` and `workflowTestRunsAreGuarded`: 172 tests, 0 fail. GitHub itself has not run it.

It also adds three files to the area of `student-teacher-journeys` in `scripts/lib/ciAreas.mjs`: `scripts/lib/firstLoadChunks.mjs`, `scripts/lib/modulePreload.mjs` and `scripts/serve-static-spa.mjs`. Audit three found that without them a pull request that changes only the join would not have started the job that guards it. Added after the rig's run above; the workflow file is the same as in that run.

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

`student-runtime-4` on `0506440c165d`: 9 of 9 commands pass. The whole suite on it: RUNNING, no result yet.

## Audit three: TAKE, 30 December 2026

On `0506440c165d`. It saw the blank page with everything joined and none with this form, and found no top-level `await` in `src/`, `functions/shared/` or any built app file, so its TAKE on 01 stands. Its suggestion, not a condition and not done: a short platform test that keeps it so.
