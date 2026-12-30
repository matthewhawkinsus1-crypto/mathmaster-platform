# Lane: setting up a new district on screen (piece 1 of Q684): status

**Branch:** `claude/lane-new-district-setup`. **Base:** `9c9f13f819e7` (tree `3e6118ccb1e2`). **Reports to:** the lanes lead.

## Now (29 December 2026)

| Piece | State |
| --- | --- |
| A. Design: `docs/plans/2026-12-29-new-district-setup.md` | Pushed, for audit one |
| B1. `DISTRICT-ADMIN-SCREENS`, off | Cut. `slice-patches/new-district-setup/README.md` |
| B2. `DISTRICT-SETUP-SCREENS`, off, on B1 | Cut, the same page |
| Whole unit suite, on the second form's end tree `c2584f456f22` | **Right.** `tests/platform`: 25,075 tests, 25,073 passed, 0 failed, 2 skipped (they need an emulator; not this lane's file). `tests/tools`: 2,165 passed, 0 failed. Not run on the first form |
| CI's browser jobs on that tree | 23 of the 76 the planner names: 19 passed, 4 red. Two are the rig's known local row, one is another patch's (`real-rules-browser`), one is unexplained, seen once (`private-controls`; it passes on the new base alone and on the re-cut). Each named in the README |
| **Re-cut on the new base `c7d76ab2144f` (Q691)** | Cut. Whole suite right (25,338 of 25,340, 2 skipped; tools 2,165), both browser checks right (102 and 44). Audit: TAKE. The seven CI browser jobs nearest its files: all pass. `slice-patches/new-district-setup/on-c7d76ab21/`, and the README's section on it |
| `REAL-RULES-STUDENT-ID-BOX`, tests only, on the bare new base | `5b8824ff74ac`: the job exit 1 without it, exit 0 with it; two breaks of the form each red. Audit: TAKE |
| Second form, after the integrator's two walk patches | Cut, the same page. This is the one that would land |
| `WORKFLOW-district-setup.patch` | Cut, for the integrator to place |
| Audit | Below |

## Found first

The district administrator's role was designed, approved by the owner (18 December, with W2), built and audited on `claude/lane-roles-district-admins` (status there: `docs/handoffs/lanes/roles-district-admins.md` at `d93cbe90e`), and never merged. This lane uses it.

## Asked for, not written here

X1 to X4 in section 7 of the design: `functions/`, one rules block, one index, one script.

## Verdicts

- **Audit one, 29 December, on `7cb10a73e`:** patch 1 (`9d58940b0fe1`) TAKE, switched off. Patch 2 (`b5d0bd5fa85d`) NOT YET, two mends: nothing called empty after a failed load; no "No class" for this administrator. The design NOT YET, corrections.
- **Answered the same day:** patch 2 cut again (`7f1a3a746bc7`; second form `292d255af56c`), and the design corrected, with the owner's Q686. Then cut once more (`292d255af56c`), below.
- **Audit one, 29 December, on `f01ed4a6ed02`:** the second form (`024a29f2ff43`, `292d255af56c`, end tree `c2584f456f22`) **TAKE, switched off**, both in one pull request, after the two walk patches are on `main`. Run by it there: ledger 0; 830 built files, 0 differ; 1,745 near tests; 17 plain checks; both browser checks. The first form: patch 1 stands, patch 2 read right, no tests run. The design **TAKE**, for the owner to read; its one point on X3 is made.

- **Audit one, 29 December, on `7eff40d79`:** `REAL-RULES-STUDENT-ID-BOX` (`5b8824ff74ac`) **TAKE**. The cut on the new base (`93b6c87aa15c`, `512f8d9f4431`, end tree `7c67c007133d`) **TAKE, switched off**, one pull request. For the next cut, before the switch goes on: the setup list's sentence on class codes (`src/platform/roles/districtSetup.js:28`) must be chosen by whether set-up codes are on for the district, with a test for each. The owner's yes to both sentences is ND6 (lanes lead's board). Written, with its test, for the last cut; not in the audited one.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Administration, Accounts, after two or more actions | Corner notices of earlier actions stay stacked over the list, an old refusal above a later success | yes, small | administrator | `src/ui/Toast.jsx` (today's behaviour; not this lane's to change) | the made-up district of `districtSetupJourneys.mjs` |
