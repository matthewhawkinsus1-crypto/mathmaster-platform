# Setting up a new district on screen: the two patches

Design: `docs/plans/2026-12-29-new-district-setup.md`. Base: `9c9f13f819e7` (tree `3e6118ccb1e2`). Website and tests only. **Both switches are off. HELD: not audited, and every word a person reads is the owner's to approve.**

| # | Patch | Switch | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `DISTRICT-ADMIN-SCREENS.patch` | `DISTRICT_ADMIN_SCREENS` | `db7ed2da01e9d49b54ff1b7586d461c7f3a9ad8c6158c46d8ea93e09cd38c08c` | `f932237e881053c28d8dbba4a037e009c3af6694` |
| 2 | `DISTRICT-SETUP-SCREENS.patch`, on 1 | `DISTRICT_SETUP_SCREENS` | `37cbf9ea2402219eed9f83670738f36e139bcf3b172a4128f2af84b27848f718` | `f6737fba4cec51958dd7ea64be896a605e826f03` |

`git apply --index`, in this order. Both also apply on `main` `5196b9014aee`; nothing was run there.

## What each does when on

1. The two tabs the owner approved on 18 December, brought from the audited patch S. **Left out:** S's screen for the company's own account, because what that account may see is the owner's open question. **Changed from S:** "Every change is checked by the server, which acts on your own district only." became "You can change people of your own district only."
2. An administrator adds teachers, classes and students of their own district, with "Set up your district" above. Home sends an administrator with no class to Administration.

## What was run, on the end tree

| Check | Result |
| --- | --- |
| Off: every built file, by content, against the base | 830 files, 0 differ |
| First load, off | unchanged |
| First load, both on (gzip, names held still) | sign-in +16, student +25, teacher +185 bytes. The owner accepted up to 285 for the December screens; part 2 is inside that |
| Switch ledger from the base, one step | exit 0: 78 hunks, all box (b) |
| `districtSetupJourneys.mjs` (new), both on: an empty made-up district, from the first teacher to the first student; desktop, Chromebook, phone | exit 0 |
| `districtAdminScreens.mjs` (from S), off and on; laptop, phone | exit 0 |
| 12 of CI's drivers that open the changed screens | each exit 0 |
| Lint, `functions-manifest --compare`, and nine of CI's plain checks | each exit 0 |
| 13 deliberate breaks | each turns a new test red |
| Whole unit suite | see the lane's status file |

Browsers ran in the shared sealed rig, "proved", in CI's fonts.

## What this does NOT prove

- **The server.** It refuses every one of these additions today. In the browser check, three answers are stand-ins written from the design (`fakeDistrictSetup.js`). The emulator suites under the district rules can show it only once X1 and X2 of the design exist.
- **CI's other browser jobs.** The planner names 76 because `App.jsx` changed. They were not run: with the switches off, no built file differs.
- **The two new browser checks are in no CI job.** That needs `.github/`, which is the integrator's.

## Tests whose expectation changed

- `pastedRosterSwitch`: who may create a student now includes a district administrator while the setup switch is on. Old: `adminMode && isRootAdmin`. New: the same when off.
- `administrationPlainWords`: finds the same sentence in its new place, and holds the district's sentence to the same words.
- The rest are pins on moved text, listed in `docs/plans/switch-ledger/notes/new-district-setup.md`.

## Meets

- `STUDENT-ID-KEEPS-WHAT-WAS-TYPED` (new-district walk): does not apply on these two, in `SignInAccess.jsx` and its ledger file. One of them is cut again.
- `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS`: applies. But it gives the button on the classic Home to the root administrator only. On top of part 2 it must also give it to a district administrator, or their button goes.

## Pictures

`pictures/`: Home, the list, a refusal, a class made, a student made, Home after. Chromebook and phone. All people are made up.
