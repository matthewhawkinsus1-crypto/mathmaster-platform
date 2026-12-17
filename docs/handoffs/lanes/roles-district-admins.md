# Lane: roles and district administrators: status

**Branch:** `claude/lane-roles-district-admins`, from the spine `claude/district-platform-phase2` at `eec5641e7`.
**Brief:** from the lead, 2026-12-17. Do A (measure again), B (step 0 only), C (the build plan), D (this file). Then wait. **Step 1 is not started**, and starts only on the lead's word after the owner's review.

## State, 2026-12-17

| Item | State |
| --- | --- |
| A. Section 1 measured again | **Done.** In the plan, section 1. Two methods (text, and the syntax tree), run on both `303c6ee5` and `eec5641e`. They agree. `requireRootAdmin` is now 34 calls in 7 files (was 31 in 6); `isRootAdminEmail` 57 calls in 18 files (was 56); `ROOT_ADMIN_EMAIL` in 9 files (was 8). The rules and the browser are unchanged. Administrator-only callables: 38 (34 in `functions/`, 4 in `functions-path-admin`). |
| B. Step 0 (R5) | **Nothing to build: it is on `main` since #777** (`15e6927c`). The two switch callables are on `ADMIN_ONLY_OPERATIONS`, and `rolePolicy.test.mjs` ("every root-admin callable in the server is declared administrative") finds them by reading the code and pins the list. Mutation-checked on `eec5641e` in a scratch worktree, nothing committed: 16 of 16 pass, and five breaks (M1 to M5, plan section 2) each fail it. **No gated code head: this lane committed no code.** The rest of the design's step 0 (the allow-list, `isPlatformAdmin`, `isDistrictAdmin`) moves into step 1. |
| C. The build plan | **Pushed, then revised after the audit's read:** `docs/plans/2026-12-17-district-admin-build-plan.md`. It covers steps 1 to 6 as slices behind off switches (`ROLE_SWITCHES`), school administrators and the class's school, and what must exist before January step 8. New server functions F1 to F8, and the owner's questions O1 to O9. |
| D. This file | This. |

## For the lead

- **Documents only.** This lane's commits touch only the two pages above, so lint, the ledger and the suites see no change from the spine. Nothing is in `functions/`, `src/`, the rules or `tests/`.
- **Two findings that touch other lanes:**
  1. The restroom lane proposes a `schools` list on the staff record for school administrators. The schools design (S4) already gives `schools` to a teacher, meaning "where I teach". The plan proposes a separate `schoolAdminOf`.
  2. The restroom lane's pass records name the school `schoolId`; S2 decided `school`. The plan recommends `school`. Both changes are the restroom lane's to make.
- **One correction to the 12-10 design, carried in the plan.** Inside an entry the sign-in has no `platformAdmin` (R1). So the 14 district-data callables that only platform staff do (the migrations, the support tools, the reset, the two switch callables, the pilot report) need a third gate, `requireEnteredPlatformAdmin`. The design spoke of only two kinds of gate.
- **Open with the owner:** O1 to O9 in the plan, section 7. The function list F1 to F8 is in sections 3 to 5.

## Revision after the audit's read (2026-12-17, same day)

- The audit's read is `docs/plans/2026-12-17-district-admin-plan-adversarial-read.md` on `claude/lane-rostering-designs` at `d9e68b078`. Each finding was checked against the code, and the plan has a "Changed after the audit's read" table at the top.
- **All findings taken, with one correction to B1:** the request wrapper never refuses anyone itself. A sign-in with no label runs with `unknownDistrict` once `claimRequired` is on, and everything that stamps or asks for the district then refuses.
- **Found by this lane:**
  - Five platform callables write to `adminAuditLog`, a district's collection. The plan adds `platformAuditLog`.
  - `isAuthorizedTeacher` makes the administrator's address a teacher, so the platform list must never feed `isRootAdminEmail`.
- **O1 is now a choice:** A (the second district late January, staff entry in February; no new server function before the second district) or B (everything first, mid to late February). Recommended: A.
- **New slice R:** the rules learn `districtAdmin`, deployed before step 5.

## Option A (the owner's choice, 2026-12-17, about 04:02 UTC): building

**The work list:** `docs/plans/2026-12-17-district-admin-option-a-work-list.md`. The order is A1, R, then A2, A3 and A4, then A5.

| Item | State | Gated head |
| --- | --- | --- |
| A1 (step 1) | **Gated.** Lane branch: `d294f0309` (tree `3db29f6b6`). Slice on `main`: `slice-patches/A1.patch` (README). On the lane: lint 0, ledger 0, the manifest identical (272), `test:platform` 21,410 of 21,412 (2 skipped, 0 failed), callable boundaries 73 of 73. On `main` alone: the same, with 21,181 of 21,183 and 268 functions. Ten mutations, each red. | lane `d294f0309`; main slice `83443d806` |
| R (rules) | **Gated.** On `main`: `slice-patches/R.patch` on A1 (README: what was run, mutations). On the lane: test:rules 412/412, test:platform 21,415/21,417 (2 skipped), both rehearsals green. Seven owner-tied creates and a roster row's creator keep rootAdmin() alone (the rules lane's 2026-12-13 rule). | lane `532f91c87`; main slice `6cf9901b6` |
| A2 (step 2) | Next. Split into A2a (gates, named lists, no-district set, `platformAuditLog`) and A2b (the 52 address checks, `repairAuthority`, `setTeacherAccess` roles) | not yet |

**One deviation from the plan, reported to the lead:** `PLATFORM_ADMIN_EMAILS` ships **empty**, not holding today's address. Today's account teaches and carries a district, and the platform account may have neither (decision 5). Today's account keeps `admin`/`rootAdmin` until step 5c, and the company address is added at A5.

## 2026-12-17, after the lead's stop

- **A1 re-cut on `main` `a35d81551`,** with the audit's changes: commit `143c2d19a`, tree `606ef1bf4`, `slice-patches/A1.patch`. Gated as listed in the patch README.
- **R:** the first cut is superseded (it changed an existing person's cells). It is being re-cut on the corrected A1, with a new "districtAdministrator" person in the matrix.
- **A2a:** on hold. It is committed only on local branches, not pushed.
- **For step 3, from the audit:** every entry sign-in must carry `districtEntryUntil`. One without it never expires, so step 3's tests must hold that every minted entry has it.
- **A4 script 2** is on paper in the work list.

## Not done, on purpose

- No step 1 to 6 code. No new function, no rules draft, no new test.
