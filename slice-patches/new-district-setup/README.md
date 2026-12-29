# Setting up a new district on screen: the two patches

Design: `docs/plans/2026-12-29-new-district-setup.md`. Base: `9c9f13f819e7` (tree `3e6118ccb1e2`). Website and tests only. **Both switches are off. HELD: not audited, and every word a person reads is the owner's to approve.**

| # | Patch | Switch | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `DISTRICT-ADMIN-SCREENS.patch` | `DISTRICT_ADMIN_SCREENS` | `9d58940b0fe1717e2f6fe403ece82b537ef7896df959f2dfbc943e0c02ed171f` | `8928132ad85465c1e602a417cb81abdb2832a867` |
| 2 | `DISTRICT-SETUP-SCREENS.patch`, on 1 | `DISTRICT_SETUP_SCREENS` | `b5d0bd5fa85d66a0ed3636fc3be96a342a08fe36ca7779ba5531cb21e6f71d01` | `f4d96fc65f9ce27a8880065aa1d5f03f2965fa5b` |

`git apply --index`, in this order. Both also apply on `main` `5196b9014aee`; nothing was run there.

## What each does when on

1. The two tabs the owner approved on 18 December, brought from the audited patch S. **Left out:** S's screen for the company's own account, because what that account may see is the owner's open question. **Changed from S:** "Every change is checked by the server, which acts on your own district only." became "You can change people of your own district only." **OWNER-GATED (question 5):** "Permanently delete" is not on this screen, though the approved page shows it; a no puts it back.
2. An administrator adds teachers, classes and students of their own district, with "Set up your district" above. Home sends an administrator with no class to Administration.

## What was run, on the end tree

| Check | Result |
| --- | --- |
| Off: every built file, by content, against the base | 830 files, 0 differ |
| First load, off | unchanged |
| First load, both on (gzip, names held still) | sign-in +16, student +25, teacher +185 bytes. The owner accepted up to 285 for the December screens; part 2 is inside that |
| Switch ledger from the base, one step | exit 0: 76 hunks, all box (b) |
| `districtSetupJourneys.mjs` (new), both on: an empty made-up district, from the first teacher to the first student; desktop, Chromebook, phone | exit 0 |
| `districtAdminScreens.mjs` (from S), off and on; laptop, phone | exit 0 |
| 12 of CI's drivers that open the changed screens | each exit 0 |
| Lint, `functions-manifest --compare`, and nine of CI's plain checks | each exit 0 |
| 13 deliberate breaks | each turned a new test red (run on the cut before the last: this one takes one button away and adds its test) |
| Whole unit suite | see the lane's status file |

Browsers ran in the shared sealed rig, "proved", in CI's fonts.

## What this does NOT prove

- **The server.** It refuses every one of these additions today. In the browser check, three answers are stand-ins written from the design (`fakeDistrictSetup.js`). The emulator suites under the district rules can show it only once X1 and X2 of the design exist.
- **CI's other browser jobs.** The planner names 76 because `App.jsx` changed. They were not run: with the switches off, no built file differs.
- **The two new browser checks are in no CI job** until the WORKFLOW patch below is placed.

## Tests whose expectation changed

- `pastedRosterSwitch`: who may create a student now includes a district administrator while the setup switch is on. Old: `adminMode && isRootAdmin`. New: the same when off.
- `administrationPlainWords`: finds the same sentence in its new place, and holds the district's sentence to the same words.
- The rest are pins on moved text, listed in `docs/plans/switch-ledger/notes/new-district-setup.md`.

## The second form: after the integrator's two patches

By the lanes lead's ruling of 29 December, `STUDENT-ID-KEEPS-WHAT-WAS-TYPED` lands first. This form sits on it and on `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS` (both in `slice-patches/new-district-walk/` on `claude/lane-demo-school-administrator`). In this order, on `9c9f13f819e7`:

| # | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `STUDENT-ID-KEEPS-WHAT-WAS-TYPED.patch` | `469040f67cf862e1eddc4621b0366e5014ad69a42c3b8e96f4f6b35c031dbd62` | `31290373edf807a35fe7d761cbf19e8e3bdeb934` |
| 2 | `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS.patch` | `6d972fd0b1a9dd5da24e81f3fb6afc19d95fa2e68df1a7d2f9981e1adb48c1d3` | `436be588657bdeebc91a9356744d5f75758d0800` |
| 3 | `DISTRICT-ADMIN-SCREENS-2.patch` | `024a29f2ff4386269ca05cb0c8a7d78691181cc5cee393e7dcf56cfdbfbe73ad` | `c570b98cf924084185764a7e81be254b210593b0` |
| 4 | `DISTRICT-SETUP-SCREENS-2.patch` | `4eb51c65b2904ff47895f6550f73d0e543a389144346b77ef3b2a7e5de00701e` | `913c9c0274a113f9d4aba0182298c36d0e2f2ef5` |

3 and 4 are in `after-the-walk-patches/`.

**Whoever joins them needs this line.** Patch 2 gives the classic Home's "Open Administration" to the root administrator only. In `TeacherWorkspace.jsx` it must read `(globalThis.__DISTRICT_ADMIN_SCREENS__ ? (rootAdminUiEligible || user.districtAdmin === true) : rootAdminUiEligible)`, or a district administrator loses the button. Patch 3 has it. Taking the line out was tried: `newTeacherViewFirstHour` and `districtAdminScreens` go red, and `districtSetupJourneys` goes red at all three sizes.

**Run on this form's end tree:** off, 830 built files, 0 differ from the two walk patches alone; ledger from those two, exit 0, 77 hunks, all (b); lint 0; 83 near tests; `districtSetupJourneys` (75 checks), `districtAdminScreens` (44), `districtIdJourneys`, `homeBeforeFirstClass`, `accountsTabNamed` and `adminAnswerInSight`, each exit 0. `districtIdJourneys` failed once while the unit suite ran beside it, on a page still opening; alone it passed, on this form and on the two walk patches alone. Whole unit suite: see the status file.

## WORKFLOW: `WORKFLOW-district-setup.patch`, for the integrator to place

Apart from the rest, because it changes `.github/workflows/student-teacher-journeys.yml` and `scripts/lib/ciAreas.mjs`. It adds the two browser checks as two steps at the end of the job `district-id` (five steps, limit 20 minutes; about a minute each here), and the first check's file to that workflow's area. sha256 `d958ee393c126fb605a4fddba4f556fd58a0221a4543c2edd26d944f231b73ea`. It applies on either form: tree `fe9dd97b851876a5c6b6bac75d1029d0f5d6fff0` on the first, `59ce450a1c33aeec43b10c60add106ae03f9f1f3` on the second. The 547 tests of the files that read the workflows pass with it (on the first form).

## Pictures

`pictures/`: Home, the list, a refusal, a class made, a student made, Home after. Chromebook and phone. All people are made up.
