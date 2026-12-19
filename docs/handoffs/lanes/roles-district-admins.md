STATE: finished

# Lane: roles and district administrators: status

## For whoever picks this up (2026-12-19)

**Where things stand:** the lane's work is finished and audited. Nothing is half done, and nothing is owed by this lane.

**What exists:**
- 17 patches in `slice-patches/main-94ba51c2b/` on branch `claude/lane-roles-district-admins`. Each is a `git am` patch.
- Apply them in the order below on main `94ba51c2bb2878c8cb334caba9683cdfa6aa94b8` (tree `8e9dcd636705d80a115e21d2fc42d3bc9e57b354`). Each step reproduces the tree shown.
- The full story is in `slice-patches/README.md`, in its last section: what changed, the gate, and the merge notes.
- Every new behaviour sits behind a switch that is off. With the switches off, the built app is byte-for-byte main's (780 files).

**Audit verdict, for all 17 patches:**
- CONFIRMED by audit two on 2026-12-19, with nothing owed.
- Earlier audits stand behind them:
  - the first audit passed W2 and S;
  - audit three confirmed the school administrators' design page;
  - audit two had passed the previous cut "take with changes", and the two changes are in B6 and SA2.

**Base for every row:** main `94ba51c2b`, the patches applied in order.

| Patch | What it does | Commit | Tree | sha256 of the patch file |
|---|---|---|---|---|
| A2a | three gates by named list; the platform audit log | `fd7f60dab` | `a5d395c89d436f9555dd13b690a5f6679838841d` | `ef1d04f3f379535dd4ddd9c6a3c6363038cdc1eba2840c2d345898b6ae6d6891` |
| B1 | the "district administrator of this record" question | `3b61ac060` | `2d425ae9905736cdcc17e0de2f02c6d3712a7695` | `4943b79fd532c4068fecbaef1eed05029965794c2dfef95b547b4266b4520f19` |
| B2 | gradingFunctions address checks | `a423ee576` | `50fb42fb22f012da6e99bd54c914d1ef5f1518f6` | `471a5076c5144670e6d52772deed5f3fc5a56a5771c5ae6977d2cd1116098695` |
| B3 | accountsFunctions address checks | `43a24cb44` | `4973d47d71a87a082d5b3d4d7ddf6fdbfd485cd4` | `811815f3d99e2c7a85eedc130c5dca90ac421a03ec0ca24aab37dd496d547b05` |
| B4 | authoringFunctions address checks | `4180f7553` | `1810f7eddd3f441c5cb71a6719a0fd1f9501afcc` | `2d04ce24a2258d958bbbd04621fa7d38dc87c06e479e9ce357f762bd563f2709` |
| B5 | liveChallengeFunctions address checks | `03da24616` | `7a2a448cbb32367d298d49e5c926577690a58d2e` | `7063564f05304ebda36247bc3ba1142b3cd383081f036fe379404fd62b37f639` |
| B6 | the remaining address checks, and the messaging-settings guard | `e2ae17dc5` | `104b5216bbb32e9729022f313b1b948f66344457` | `c03c492c87f8680a2a17f9a2028f352919c09fd2de1600259428312dc49163e3` |
| B7 | setTeacherAccess and setAssignmentRepairer limits | `9eac30504` | `8a2d6317358c1d307fff16355f3d229c0d954a94` | `834bff2afd4b704eeeff918126609ca795333fe09781896a90141e2810f8fb5e` |
| C1 | nine district callables refuse another district | `289275eb3` | `7e0ecb04e2b9f4b12685ffed151fd93e4e356f3b` | `c91b463c34e92d878212ff9fcebc18a584784e5b2f5df781b9b44f581096b14c` |
| C2 | listAdminAuditLog also shows the platform log | `06a75e5b2` | `493ddd77395d901f015a3949b322f32ea6ae20ac` | `e3ff9e7a21bdd0a3fcb67d1d0a92be290d6ce57099cfe9974a243e41b6dd6df3` |
| C3 | district administrator in the callable isolation table | `66f2b6ec5` | `79200b28a9037130daf6f208511048c589151029` | `14ea549ce339c840e14de18e9478543a80f90219a33ac4b4f98041f178ff0cd8` |
| N1 | district administrator reads own district audit lines (adds a Firestore index) | `024955e47` | `7f3a7942b872d99e30e08fe4e2b88823448ab0fb` | `9f0cd55ac086ade054c492e4c1972e08c8385e06b3cba63c4e42e3ac7df770a1` |
| W2 | district administrator lists own district staff | `94802054d` | `cff025eaccc707a9cad127cf62e6f1b11d121598` | `bdb73492f5c434cd618430d1e9ba877bcc9b4a2d400f9c0ce7dc29a5031fedf0` |
| S | district administrators' screens and the platform screen (browser) | `18d346a53` | `7b7c2ce15ba2b955eac92d6709699fdf26304bb4` | `aa31b8d1f3fabbefdfe2f4b3c14fd4a333ca17c2ccefadd1791842013586b777` |
| SA1 | school records in use: listDistrictSchools, class school, three scripts | `17ebd92ca` | `f8435940c136194dcdb755dfd9e764652008b6ba` | `1fb9cd9ef27ccba21ac4a8b652b8d9afd498e5c01683380bf6a09659317b42a9` |
| SA2 | school administrator role (schoolStaff), readiness lines 17 and 18 | `627edc6ba` | `43d8ab268c21a49173e75ae7c571c08f5a27c619` | `189ba749a1ea007a4d9edc5ff8241d5abe115eb2ed75b80c85291ebc12de5062` |
| SA3 | school administrators' screens (browser) | `ee087db63` | `95211186407105ce92bf89d1c5d5edde28421336` | `5184b89ac4a410387f442bfb1e14a84e7745862c0b82dd57e417857565dc758b` |

**What is owed next, and by whom:**
- **The integrator (lead):** open the stacked pull requests from these patches, one commit per patch, no squash:
  1. A2a;
  2. B1–B7;
  3. C1–C3;
  4. N1 + W2;
  5. S;
  6. SA1–SA3.
- **Whoever opens them:** if main moves before then, re-apply the patches with `git am --3way`. The resolutions seen so far were only:
  - ledger files (merge them three ways: main's records plus this lane's);
  - rows on `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` (keep both);
  - export or test lines added by both sides (keep both).
  Then re-run the gate described in the README.
- **The owner, before turning anything on:**
  - **First-load cost:** `DISTRICT_ADMIN_SCREENS` on adds about 0.25 KB to the teacher's first load (254 bytes gzip on this base; the owner accepted up to 285).
  - **Turn-on order:** do not name a school administrator who teaches no class before `SCHOOL_ADMIN_SCREENS` is on.
  - **Index first:** N1's Firestore index must be built before `districtAdminGates` goes on.
  - **Readiness:** readiness lines 17 (school administrators) and 18 (district administrators) must read READY first.
- **Nobody else** is waiting on this lane.

---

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

## Ready for the hour R merges (2026-12-18): the chain on main `33782fbd1` + #811 `a7e73bb72`, merged locally, never pushed

- **The merge:** #811's head `a7e73bb72`, merged into main `33782fbd1` in a scratch worktree, gives tree `545261061`. That is exactly the audited R (`bad077635`) plus main's changes, checked with `git merge-tree` against R's audited base `f27e5a596`.
- **Applying the chain:** the 14 patch files, in order, with plain `git am`. Every one applies clean. In the table:
  - the "audited tree plus main's delta" column checks each tree against `git merge-tree --merge-base=<audited parent> <audited commit> <new parent>`;
  - the "own diff" column compares each patch's own diff with its audited diff, leaving out the `index` lines.
- **Nothing needs re-cutting.**

| Patch | Applies | Tree on main + R | Audited tree | Audited tree plus main's delta only | Own diff |
|---|---|---|---|---|---|
| A2a | clean | `e9df71d5e` | `66cb1e8ce` | yes | same |
| B1 | clean | `fc2c8cb61` | `096c8515b` | yes | same |
| B2 | clean | `ec5bf503c` | `95776a7a7` | yes | same |
| B3 | clean | `a69896fc8` | `2cc12804e` | yes | same |
| B4 | clean | `264935e4a` | `42d4d808f` | yes | same |
| B5 | clean | `650f517dc` | `cec9bb083` | yes | same |
| B6 | clean | `8c0a85d3a` | `2a6e0d261` | yes | same |
| B7 | clean | `3ef2880e1` | `4e939632c` | yes | same |
| C1 | clean | `362b16abe` | `09bc63ce9` | yes | same |
| C2 | clean | `dd37bf3f5` | `8fc5fc5b5` | yes | same |
| C3 | clean | `457fb0ea9` | `16836bf2f` | yes | same |
| N1 | clean | `d9c523d7e` | `3156b110a` | yes | same |
| W2 | clean | `3b6ab7078` | `7789348ff` | yes | same |
| S | clean | `206a4d3b5` | `8b286e307` | yes | same |

**The gate on the final tree `206a4d3b5`** (main + R + the chain):
- `test:platform` 21,351 tests, 21,349 passed, 0 failed, 2 skipped;
- rules 399 of 399;
- callable boundaries 80 of 80;
- callable isolation 5 of 5;
- the two-district rehearsal 28 of 28;
- lint, the switch ledger (base `33782fbd1`), `functions-manifest --compare`, the build and `check:first-load` pass. The first load is 133.6 / 690.0 / 802.1 KB, as on main.

**Proposed pull requests (proposed, not built; nothing opens before R is on main).** Each pull request keeps one commit per patch: no squash, so each audited tree stays checkable. They stack in chain order.

| # | Patches | What the owner sees changed | Why on its own |
|---|---|---|---|
| 1 | A2a | The `districtAdminGates` switch (off). The three gates by named list. The platform's own log and its stamp. **The one `firestore.rules` change in the chain:** `platformAuditLog` is closed to every reader and writer, which is what Firestore does already for an unlisted path. | The only rules file. A rules deploy can then be tied to one pull request. |
| 2 | B1–B7 | The address checks in `functions/` (B1 to B6, file by file) that also admit a district administrator of the record's district. **Off, every answer is today's.** B7 limits what a district administrator may change on staff records. | One kind of change, read check by check. Each commit is one file's checks. |
| 3 | C1, C2, C3 | C1: nine callables refuse another district's records. C2: **today's administrator's answer changes with the switch on**, because `listAdminAuditLog` also shows the platform's own log. The title says so. C3 is tests only, the isolation table. | Refusals and the one change for today's administrator, together with the table that measures them. |
| 4 | N1, W2 | Two new reads for a district administrator, both approved by the owner on 2026-12-18: their district's audit lines, and their district's staff (five fields). **N1 adds a Firestore index, and it ships with the release whatever the switch says.** The index must be built before `districtAdminGates` goes on. | The owner's two approvals of the day. The index is named in the title. |
| 5 | S | The browser screens, behind `DISTRICT_ADMIN_SCREENS` (off). Off, the build is byte for byte today's. **No server change.** | Browser only, with its pictures. |

The fewest that stay reviewable is five. Folding 1 into 2 would make four, but it would put the rules file among the address checks. Putting W2 into 5 would hide a server-answer change inside browser code. I do not recommend either.

## 2026-12-19: the chain re-cut on main `0e2ed7cd5`, with the school administrators' SA1 to SA3

- **What is ready:** seventeen patches, A2a to S and SA1 to SA3, in `slice-patches/main-0e2ed7cd5/`. The table of commits, trees and sha256 is in `slice-patches/README.md`, in the section for this main.
- **What is in it:**
  - the school administrators' design, built in the page's order: SA1 school records, SA2 the role, SA3 the screens;
  - the header fix in S: no colour check loosened, and the pictures are unchanged;
  - SA3's header on the theme's colours.
  Every switch is off as shipped. With them off, the build is byte for byte main's.
- **The gate is green:**
  - the platform suite at S, SA1, SA2 and SA3;
  - the emulator suites at S and SA3;
  - CI's tools job at S and SA3;
  - both browser scenes.
  The one red step in theme-certification fails the same way on main.
- **On the newer mains:** the chain also applies unchanged on `6371bbbff` and `1a5ef9f30`.
- **Merge order:**
  - #832 meets B6 in one ledger file. After both land, the isolation table and two count pins need redoing.
  - #833 meets SA2 in `districtReadiness.test.mjs`.
- **Next:** SA1 to SA3 go to the fourth audit lane.
- **The switches to turn on later, in order:** do not name a school administrator who teaches no class before `SCHOOL_ADMIN_SCREENS` is on. With the screens off, such a sign-in is told it "does not have a MathMaster student ID".

## 2026-12-19: the final cut on main `94ba51c2b`

- **What it is:** seventeen patches in `slice-patches/main-94ba51c2b/`, with audit two's two changes folded in (B6 and SA2), readiness lines 17 and 18, and the merges with #832 and #833. Audit two's verdict on the previous cut was "take with changes", and these are those changes. The delta for audit two is the range-diff in the same folder.
- **The gate:** green. The one red theme-certification step fails the same way on main.
- **First load with `DISTRICT_ADMIN_SCREENS` on:** 254 bytes (teacher Home). That is under the 285 the owner accepted.
