# Lane: setting up a new district on screen (piece 1 of Q684): status

**Branch:** `claude/lane-new-district-setup`. **Base:** `9c9f13f819e7` (tree `3e6118ccb1e2`). **Reports to:** the lanes lead.

## Now (29 December 2026)

| Piece | State |
| --- | --- |
| A. Design: `docs/plans/2026-12-29-new-district-setup.md` | Pushed, for audit one |
| B1. `DISTRICT-ADMIN-SCREENS`, off | Cut. `slice-patches/new-district-setup/README.md` |
| B2. `DISTRICT-SETUP-SCREENS`, off, on B1 | Cut, the same page |
| Whole unit suite on the end tree `f4d96fc65f9c` | Running |
| Second form, after the integrator's two walk patches | Cut, the same page. Its whole unit suite follows the first form's |
| `WORKFLOW-district-setup.patch` | Cut, for the integrator to place |
| Audit | Neither patch is audited yet |

## Found first

The district administrator's role was designed, approved by the owner (18 December, with W2), built and audited on `claude/lane-roles-district-admins` (status there: `docs/handoffs/lanes/roles-district-admins.md` at `d93cbe90e`), and never merged. This lane uses it.

## Asked for, not written here

X1, X2 and X3 in section 7 of the design: `functions/`, one rules block, one index, one script.

## Verdicts

None yet.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Administration, Accounts, after two or more actions | Corner notices of earlier actions stay stacked over the list, an old refusal above a later success | yes, small | administrator | `src/ui/Toast.jsx` (today's behaviour; not this lane's to change) | the made-up district of `districtSetupJourneys.mjs` |
