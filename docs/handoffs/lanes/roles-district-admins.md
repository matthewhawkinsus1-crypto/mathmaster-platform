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

## R re-cut (on the corrected A1, `main` `a35d81551`): every changed test line, for the audit

Each change either adds the new person or drops a label that meant nothing before. **No existing expectation is loosened or removed.**

| File:line (before) | Before | After | Why |
| --- | --- | --- | --- |
| `tests/rules/helpers/districtIsolationMatrix.mjs:59` | the matrix's `administrator` claims carry `districtAdmin: true` (both columns) | no `districtAdmin` (today's `admin` claim without `rootAdmin`) | The label meant nothing before R. Removed, so this person's cells stay byte-identical. The label is now the new person's. |
| same file, new | (none) | a new person, `districtAdministrator`: `{ role: teacher, districtAdmin: true }`, plus each column's district | the person R lets in |
| same file `:163`, and `districtIsolationSeeds.mjs:107,192,225,237,281,289,362` | list queries chosen for `['teacher', 'administrator']` | `[..., 'districtAdministrator']` | The new person asks the same queries as the administrator, so the two compare cell for cell. |
| `tests/rules/districtIsolationHandChecks.test.mjs:53,67` | hand-check `administrator` sign-ins carry `districtAdmin: true` | dropped, matching the matrix's administrator | every expectation in the file stays as written |
| `tests/rules/districtIsolationMatrix.test.mjs:63` | `* 25` | `* 30` | six people times five operations (comment) |
| same file `:98,100` | `assignments` and `modelingLabDefinitions` create: `['teacher', 'administrator', 'rootAdministrator']` | adds `districtAdministrator` | the new person creates these as the teacher it also is, exactly as the administrator does |
| same file `:120` | `assert.deepEqual(disagree.sort(), expected)` | the same assertion, on everything but the new person's own-district cells. Those are pinned by shape (A open, B refused), by count (96), and as "never beyond the root administrator" | the one person for whom the district decides with the switch off |
| same file, new test | (none) | in both tables, the new person's district-B cells equal the administrator's cell for cell, and are never more open than the teacher's; the open ones are counted (110 today, 70 enforced) | the district-B gate, as ruled |
| `tests/rules/districtIsolationMatrixEnforced.test.mjs:171` | `deepEqual(moved, keys)` | `deepEqual(moved.sort(), keys.sort())` | the same set, compared in any order |
| same file, `DISTRICT_A_MOVES` | 1 entry | plus 18, each named: the new person's 17 lists (open only when the list asks by district), and its `grades create` refused like the administrator's | the new person's moves, one by one |
| `tests/rules/districtListQueries.test.mjs:242` | kinds `['administrator', 'student', 'teacher']` | adds `districtAdministrator` | a fourth person with a different person of district B; the real assertion is untouched |
| `tests/rules/sharedBankRules.test.mjs:36` | readers `teacher`, `administrator`, `rootAdministrator` | adds `districtAdministrator` | It reads the shared bank by the teacher role. The bank is the platform's, so R gives it `platformAdminHere()`, never `adminHere()`. |
| same file, new test | (none) | the new person reads and writes both banks exactly as a teacher does, today and in the draft with the switch off and on | as ruled |
| six platform tests: `attemptSignalsNeverGrade:227`, `caseReviewRulesParity:40`, `ccmrPlanServerWiring:74`, `gradeDocumentAuthority:74`, `liveSpotlight:164`, `supportEvidenceRulesParity:81` | the rule's text pinned as `rootAdmin() \|\| …` | the administrator branch as `adminHere()` or `adminOfParent(grades/$(studentId))` | The rule's other branches are unchanged. Mutation-checked (a student branch added: red). |

**For the owner, in plain words:** the new district-administrator person can reach some district-B records: 110 cells under today's rules, 70 under the two-district rules. Every one of these is reach the existing administrator and the teacher already have today, through the teacher role, and R adds nothing in district B. The two-district rules and the rules lane close that reach.

## A2a (step 2, part A), on A1 and R's re-cuts

`slice-patches/A2a.patch`: base R's re-cut on main `9efb578e2` (main `62d65bd54` plus R, re-cut for slice N's finding), commit `33d10c847`, tree `dc7727eb5`. It carries the audit's five changes (row `aef00da43`), and is gated as in the patch README. Replaces `78f324da0`, `313574a72` and `da159a926`.

**Before `districtAdminGates` may go on**, both must be true:
- each of the eleven district callables refuses another district's record (a test holds this);
- `platformAuditLog` has a reader (slice A3).

**The lane branch, brought up (2026-12-17):**
- it merges the spine `a7558edd7` (which holds main `62d65bd54`) at `b0c47863c`;
- its tree is the spine's, with R's re-cut and A2a applied as on main, and this lane's pages;
- on the spine only:
  - the pilot report's two callables await `requireEnteredPlatformAdmin`;
  - the lab test counts the district administrator as a teacher;
  - the B-gate count is 106 (the spine's stricter lab rule);
- the spine's copy of N's `browserCarriesDistrictRules.test.mjs` carries R's exception (the audit's carry-forward);
- generated files regenerated. No existing cell of either table changed;
- the ledger's records for A2a's hunks are carried by key (`d5ad64538`).

**The gate:**
- lint 0; ledger 0; the manifest identical;
- `test:rules` 417 of 417;
- `test:platform` 21,455 tests, 21,453 passed, 0 failed, 2 skipped;
- callable boundaries 73 of 73;
- the two-district rehearsal 28 of 28;
- the break rehearsal 31 of 31.

**A2b (2026-12-17), in seven patches B1 to B7, on main `f27e5a596` + R + A2a:**
- the patches are in `slice-patches/A2b/`, with the README section "A2b, cut in seven patches";
- B1 to B6 extend 42 of the 55 address checks of today's administrator by module;
- B7 confines the two staff callables;
- no new server function, and no change to any callable's input;
- the tip `a55c6f4de` is gated.

The switch `districtAdminGates` stays off. Nine of the eleven district callables still do not refuse another district's record, and `platformAuditLog` has no reader yet (A3).

**DEADFN, not to be lost:** the faults lane's DEADFN deletes the dead first `requireClassTeacher` in `functionsCommon.js`. B1's inventory test (`districtAdminOfRecord.test.mjs`) counts its call. Whichever of DEADFN and B1 lands second changes that entry from `requireClassTeacher: [KEPT.shadowed, EXTENDED]` to `[EXTENDED]`, and the total from 55 to 54.

**A3:** the plan is `docs/plans/2026-12-17-district-admin-a3-plan.md`, with a named list N1 (an index) and N2 (a rule) for the owner. C1 (the nine's refusals) and C2 (the platform log's reader) are built and gated on the A2b tip (`slice-patches/A3/`). C3, a district administrator in the callable isolation table, is gated too (`slice-patches/A3/C3.patch`). Next: the browser screens. Nothing opens before R is on main.

**2026-12-18, later:**
- **The first audit:** A3 is passed. C1's re-cut and C3 are confirmed (rows at `c7ccfbbed`), so nothing is owed on the chain.
- **N1 is built and gated green.** The owner approved it. The patch is `slice-patches/A3/N1.patch`, on C3; it is with the first audit. N2 is not built.
- **The screens design page** (`docs/design/district-admin-2026-12/design.md`) is CONFIRMED by audit three (row `f1d59da83`). It names the changed answers W1–W7. The owner approved the page with W2 later the same day ("approve design with W2"); the lead added W2's fifth field (`accessLevel` "districtAdmin"), confirmed by audit three (row `2e79376c7`). W2 and the screens are being built as patches on N1.
- **N1 is passed by the first audit** (row `f299b5282`; six mutations, all red). For the switch-on page:
  - the index ships with the next release after the merge, whatever the switch says;
  - the index must be finished building before `districtAdminGates` goes on.
- **W2 is passed by the first audit** (row `cf189dd6e`; nothing owed). The patch is `slice-patches/A3/W2.patch`, on N1. With `districtAdminGates` on, a district administrator gets their own district's staff list, read only. Each row has exactly five fields: email, active, assignmentRepairer, accessLevel and hasSignedIn. When a teacher last signed in is left out (the first audit's row `93a2727bc`). Off, and for today's administrator, the answer is today's byte for byte.
- **S, the screens, is passed by the first audit** (row `751f9856f`; nothing owed). The patch is `slice-patches/A3/S.patch`, on W2. It sits behind `DISTRICT_ADMIN_SCREENS`, which is off.
  - Off, all 779 built files are today's.
  - On, the first load stays within the baseline.
  - With the switch on, a district administrator sees Classes and Accounts, and the platform's sign-in sees Coverage and Platform health.
  - Left out, not on the approved page: join codes, Unlink Google and per-class rosters.
  - Pictures: `docs/design/district-admin-2026-12/built/`.
- **Not done:** N2 (a rule, on the owner's named list) is not built. Nothing opens before R is on main.
