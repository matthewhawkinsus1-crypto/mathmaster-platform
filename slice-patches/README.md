# Slice patches of the roles lane (main-alone sets), for the lead

Each patch is `git format-patch --binary` of one slice against the base named. Apply it with `git am` on a checkout of that base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine. Remove it once the slices are open.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| A1 | `a35d81551` | `143c2d19a4a7b65a8835fcd9e0a9f345bd73f315` | `606ef1bf4fe2f500797ea9f376ae7762dd02a5c2` | `1ecfc90a31d7bf9fe14c4d30e8bd7c3226009fc7ea9ee83859f88183c7d38e60` | One commit: step 1, behind `ROLE_SWITCHES.issueRoleClaims` (off). **Re-cut on `a35d81551` with the audit's changes (row `e2128ea72`).** Replaces the first cut (base `dc69e97c5`, commit `83443d806`). |
| R | `62d65bd54` (main, with A1, slice N and the join fix) | `9efb578e24e2258d0ff7709823f8dc153f095228` | `6f5a02fe848dacc32c0a953c0205c32a739bc23e` | `d3e32959cfb66363cbf43e83e8bf73aa5ed8fa8ba0ff11013a53aec4d2ac163e` | One commit: slice R, **re-cut on main `62d65bd54` for slice N's finding** (the lead, 2026-12-17 14:17 UTC). The confirmed R (`6873c3dcb`, row `72957adda`) plus three test files; no rules line changes. Replaces `6873c3dcb`. A1 is on main: apply this one alone. |
| A2a | `9efb578e2` (R's re-cut on main `62d65bd54`) | `33d10c8476215271a35d9b13fa988a8db3820160` | `dc7727eb5aefb72e8151f704acb96021544a9536` | `dee4a13d4d1bcd785e6743c9d593b9826021feb55713cfb158e24ba1b8e807d0` | One commit: step 2 part A, behind `ROLE_SWITCHES.districtAdminGates` (off), with the audit's five changes (row `aef00da43`), **re-based on R's re-cut on main**. Apply R.patch, then this one, on `62d65bd54`. Replaces `78f324da0` (on `6873c3dcb`), `313574a72` and `da159a926`. |

## A1 re-cut on `a35d81551` (the audit's take, row `e2128ea72`): the delta from the first cut

- `functions/shared/platformRoles.mjs` (`signInRoleClaims`): `districtAdmin` is given only when the staff record names its OWN district, a non-empty text. Before, a record naming none got the label with the current district, guessed.
- `functions/lib/districtRequest.js` (`refuseInactiveSignIn`): the skip of a platform administrator's claims happens only with `issueRoleClaims` on, as in `signInClaims`.
- `tests/platform/platformRoles.test.mjs`:
  - a record naming no district (undefined, null, empty, a number) gets no label;
  - `resolveSignedInRole` with such a record gives the teacher and the district, and no label;
  - off, the platform claims are not skipped;
  - the import test also forbids `src/` from importing `districtTenancy.mjs`.
- The ledger's two changed boxes, and the notes.

**Run on `a35d81551` plus the slice:**
- lint 0; ledger 0;
- the manifest identical;
- `platformRoles` and `districtSignInClaims`, 23 of 23;
- `test:platform` whole: 21,189 tests, 21,187 passed, 0 failed, 2 skipped;
- callable boundaries 73 of 73.

**New mutations, each red:**
- M11: the label given for a record naming no district;
- M12: the platform skip not gated on the switch;
- M13: a `src/` file importing `districtTenancy.mjs`.

## A1: what was run on the first cut

On `dc69e97c5` plus the slice, in its own worktree:
- `npm ci`, at the root and in `functions/`;
- `npm run lint`: exit 0;
- `npm run ledger:switches`: exit 0. Every hunk has a box: 11 hunks, 8 of them (b) and 3 (c);
- `node scripts/functions-manifest.mjs --compare origin/main`: 268 functions, every definition identical;
- `npm run test:platform`, whole: 21,183 tests, 21,181 passed, 0 failed, 2 skipped (the same 2 as without the slice);
- `npm run test:callable-boundaries:emulator`: 73 of 73.

**Mutation checks.** Run on the lane's copy of the same change, against `platformRoles.test.mjs` and `districtSignInClaims.test.mjs`. Each one is red:
- M1: role labels applied with the switch off;
- M2: `districtAdmin` given without the district label;
- M3: no district label read as the current district;
- M4: a platform administrator's claims given a district;
- M5: a platform sign-in checked for a district's standing;
- M6: `isRootAdminEmail` reading the platform list;
- M7: the platform account given the teacher role;
- M8: a removed role's label not taken away;
- M9: an account's old `districtAdmin` carried over;
- M10: a platform administrator accepted with a district label.

## R, second re-cut: the delta from `059ec8d54` (tests and comments only; no rules line changes)

1. **The six text pins** now each name the one helper that guards their block, found by running each pin against each helper: `adminOfParent(grades/$(studentId))` for `attemptSignals` and `sisGradebookSnapshots` (subcollections), and `adminHere()` for `studentCcmrPlans`, `grades` update, `studentWorkspaceDrafts` read and the support-profile update. Mutation P1 (the wrong helper on one pinned rule): red.
2. **The enforced test's order check is restored** (`deepEqual(moved, keys)`). `DISTRICT_A_MOVES` is written in the table's own order, with the new person's entries in their places. Mutation P2 (two moves swapped): red.
3. **Five rules tests** whose person carries `admin`, `districtAdmin` and a district now say they mean a district administrator, with expectations unchanged:
   - `districtListQueries` (twice, variables renamed);
   - `districtRecordRules`;
   - `outsideIdsRules`;
   - `schoolsRules`.
4. **One comment in both rules files:** `districtAdmin()` does not ask for the teacher role, because an entry's sign-in has none and the label is only the server's.

**Run:**
- the tables, compared without writing (absent, on, off): byte-identical to the first re-cut's;
- lint 0; ledger 0;
- the changed tests 65 of 65;
- `test:rules` 377 of 377;
- the manifest and the permissions page regenerated (line numbers only).

## R re-cut: what was run (A1 then R, on `a35d81551`)

**The tables:**
- In both tables, **zero cells of the five existing people change**. The diff is added rows only: one new person, `districtAdministrator`, 810 rows per table, plus the header listing the people.
- The new person opens 96 district-A cells (113 with the switch on), and is never refused where the administrator is allowed.
- Its district-B cells equal the administrator's, cell for cell, and are never more open than the teacher's. The open ones (110 today, 70 enforced) are the teacher role's reach.
- The flag-off run matches today's table.

**The gate:**
- lint 0, ledger 0, the manifest identical;
- `test:rules` 377 of 377;
- `test:platform` 21,194 tests, 21,192 passed, 0 failed, 2 skipped;
- callable boundaries 73 of 73;
- two-district rehearsal 28 of 28.

**Mutations, each red:** RE1 to RE5 in the emulator, and RM1 to RM6 on the text tests.

**Every changed test line** is listed in the lane's status file, as a table.

## R (first cut, superseded): what was run on the slice alone (A1 then R, on `dc69e97c5`)

- **The change:** 96 `rootAdmin()` uses in each rules file became `adminHere()` (58), `adminOfParent(<parent record>)` (26, beneath a record) or `platformAdminHere()` (5, on the platform's collections). Seven owner-tied creates and a roster row's creator keep `rootAdmin()` alone, as named exceptions: a district administrator must not inherit them (`tests/rules/districtListQueries.test.mjs`).
- `npm run lint`: 0.
- `npm run ledger:switches`: 0. Nothing under `functions/` or `src/` changes.
- **The functions manifest:** identical.
- **The isolation tables,** regenerated in the emulator with the flag absent, on and off (off matches today's):
  - only the administrator's district-A cells change, refused to allowed: 96 today, 113 with the flag on;
  - no district-B cell changes;
  - the 17 extra cells with the flag on are the administrator's lists, which ask by district then.
- **The permissions sorter** learns the two labels. All 256 classifications are unchanged.
- **The rules suite** (`npm run test:rules`): 375 of 375.
- `npm run test:platform`, whole: 21,186 passed, 0 failed, 2 skipped.
- **Callable boundaries:** 73 of 73.
- **Re-anchored tests:** six text-pinned platform tests now accept the administrator's branch in either form. Each was mutation-checked (RM6: a student branch added; red).
- **Changed rules tests, each with its reason in a comment:**
  - the hand checks (four administrator cases, now "own district only");
  - the flag-off matrix test (the administrator's 96 own-district cells pinned, of one shape, and never beyond the root administrator);
  - the enforced matrix test (17 named list moves).
- **Mutations, each red:**
  - RE1: the record's district not checked;
  - RE2: an expired entry let in;
  - RE3: the parent's district not checked;
  - RE4: a write may move a record's district;
  - RE5: an owner-tied create inherited by a district administrator;
  - RM1 to RM5 on the text test: one rule back to the administrator alone; a district administrator on a platform collection; the wrong parent; an address in the rules not in the code's list; the no-district-label check removed.

**On the lane branch** (the spine's rules files), the same script gives the same counts. The tables change in the same shape. One more spine-only test, `browserCarriesDistrictRules`, names the one browser write a district administrator gains (`pathHistory`, own district only).

The lane's gate:
- lint 0, ledger 0, manifest identical;
- `test:rules` 412 of 412;
- `test:platform` 21,415 passed, 0 failed, 2 skipped;
- two-district rehearsal 28 of 28;
- break rehearsal 31 of 31.

**What R means for the order:**
- A district administrator's lists work only once the browser asks by district (January step 5), and records must carry a district (January step 4). Step 5 comes after both.
- R reaches production in the owner's January step 6 deploy if it is on `main` before the promotion slice is cut.

## R on main `62d65bd54`: slice N's finding, decided and re-cut

**What was red.** On main `62d65bd54` plus the confirmed R, `test:rules` passed 396 of 397. The one red was slice N's `browserCarriesDistrictRules.test.mjs` ("switch off, as today"): `pathHistory (districtAdministrator): todayCreate refused, ownCreate allowed`. Nothing else was red.

**Which it is: (a), R's intent. Measured, not argued.** The question was whether the new person's refusal ever takes away something its teacher role gives. To answer it, the same sign-in without its `districtAdmin` label (its "teacher twin": same uid, same district, role teacher) was measured in the emulator and compared cell by cell:
- **Both isolation tables, regenerated with the twin in the person's place.** Not one cell where the twin is more open than the district administrator, in either table. The district administrator gains 96 cells in today's table and 113 in the enforced one, all in its own district (district A). No other person's cell differs.
- **The browser's unstamped creates of N's 17 collections**, under the draft with the switch off, the draft with it on, and the rules in force today: 51 rows. Not one where the twin writes and the district administrator is refused. The one difference anywhere is `pathHistory`: the district administrator creates a record carrying its own district (`adminHere()`, its administrator's reach) and is refused one carrying none. The twin is refused both, because it teaches no student there.

So the refusal is R's design: an administrator's reach exists only on a record of its own district. Today's browser writes nothing for this person. Nothing a teacher could do is taken away.

**The re-cut (tests only; no rules line changes):**
1. `browserCarriesDistrictRules.test.mjs`: one named exception, for the district administrator only, where its own-district create is allowed, its create with no district is refused, **and** its teacher twin is refused that same create. Every other person's row is held exactly as before. A new test pins the excepted rows (`pathHistory` only). It also requires, before any refused row is skipped, that wherever the twin creates its own district's record, the district administrator does too.
2. The two `districtAdminRules` tests read whichever rules files exist, and tell the district file by what it says (it reads the rules' district switch), not by its name. They held unchanged on a trial promotion (the draft copied over `firestore.rules` and the draft removed): 5 of 5 and 6 of 6.

**The gate on `62d65bd54` plus R:**
- lint 0; ledger 0; the manifest identical;
- `test:rules` 398 of 398;
- `test:platform` 21,231 tests, 21,229 passed, 0 failed, 2 skipped;
- callable boundaries 73 of 73;
- the two-district rehearsal 28 of 28.

Main has no break rehearsal; it is on the spine only.

**Mutations, each red:**
- NX1, a district administrator let in on a record with no district: red at "the district administrator's exception is its administrator's reach alone";
- NX2b, the label taking away a teacher's create (`assignments`): red at the same test, by the check made before a refused row is skipped. The first form of that test missed this: N's measurement skips a person who cannot create at all. Hence the check.

## A2a re-based on R's re-cut (main `62d65bd54`)

- **What changed:** `78f324da0`'s change applied to `9efb578e2`, with no change to code or tests. Two things were redone for the new base:
  - The switch page's table: the one conflict, rows only. The two rows of `ROLE_SWITCHES` come first, then slice N's two.
  - The ledger, re-boxed for the new base (A1 is now on main, so A2a's hunks split differently). The four new hunks: the switch line and the lists, (b); the import list and the lazy loader, (c).
- **The gate on `62d65bd54` + R + A2a:**
  - lint 0; ledger 0; the manifest identical;
  - `test:rules` 399 of 399;
  - `test:platform` 21,241 tests, 21,239 passed, 0 failed, 2 skipped;
  - callable boundaries 73 of 73;
  - the two-district rehearsal 28 of 28.
- **Mutations, re-run on this tree, each red:** MX1 (at the by-name pin), MX2 (at the switch-off test), MX3 (at the precondition test).
- **Applying the patches:** `git am` of R.patch and then A2a.patch on `62d65bd54` gives the tree above.

## A2b, cut in seven patches B1 to B7, on main `f27e5a596` (the lead's four conditions and rulings, 2026-12-17)

The patches are in `slice-patches/A2b/`: `R.patch`, `A2a.patch`, then `B1.patch` to `B7.patch`.

**The base: main `f27e5a596`** (#810, #812, #813 and #814 in; R is not in the first release, so these open after R merges). The patches are applied in order with `git am`, R first; the last gives tree `daf312b1f`. Each patch passed lint, the ledger, the manifest and its own tests, including `switchLedger.test.mjs`, on every commit. Every re-base onto `f27e5a596` was clean, so the whole gate (below) ran on the tip. On the way through `92258ee18`, the accounts ledger record conflicted at A2a, B3 and B7, because #812 also adds to it. Both sides' entries are kept, sorted by key.

| Patch | Base | Commit | Tree | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| R | `f27e5a596` | `bad07763542478839b64fa17f1458cdd529a4b87` | `5525c0b1264dd31c3d688bdfdf84dca32ecfb772` | `1bd3f057333ee8afafb416d23a14fb7810e9fdfcb0a9d52193502545ae5d0b44` | slice R, cherry-picked (no conflict) |
| A2a | `bad077635` | `c58be033259480b3e6fce88acddb0ceeb79de71b` | `66cb1e8ce349d739d47fb2fbef1b96a58b2a752d` | `45cb1e6e9ee8b74c4a95e174bc0cca09c6a755e05e51ebc9376ead7fdfad7e93` | A2a, cherry-picked |
| B1 | `c58be0332` | `0fdbb5f8e305fff8cdc3fdfdbc1d20b0f92c2cd4` | `151aa56f85ae9ecf412af667a2b2e8013a6d50de` | `756443b1fe439fe7b4f84119eb3254316d6854a3442e06b1b9bde5ef74d0849d` | the question (`lib/districtAdminOfRecord.js`), `functionsCommon.js`'s 2 sites, the inventory and old-and-new table tests, the harness |
| B2 | `0fdbb5f8e` | `7e27eb19d9e0f6dc52603891e732ef33d53922fc` | `69003460268fbda46208e7ecb057b7bac9be5693` | `2b7fdbe0830e5c06a9f70a5f1e1e122945e970a8e7a29bc2c0b600d677b1bc28` | `gradingFunctions.js`, 11 sites; the question exported |
| B3 | `7e27eb19d` | `4f195cdfdb50183561430fdb958729782321f99a` | `8b879de49417620cf86e69cb93330350bcb76b9c` | `5bc767b7fa01304244466095972ac60d2e577e3c80d8be89897c9f77c55fda4c` | `accountsFunctions.js`, 9 sites in 7 functions, and the override store; condition 2's pin  |
| B4 | `4f195cdfd` | `45e88b81cd633f605dd8ca0348499d751f816583` | `f244998e71de931ca0781ecb08541aa6c9d8bfaf` | `1953055ac0a1bbe3adeef9edc55d24369f06d0bd914b4528dc588b0bcf86e588` | `authoringFunctions.js`, 5 sites; `repairAuthority` |
| B5 | `45e88b81c` | `e0b723c00269c8574a2aa73d0f9bfa6e9da331c8` | `f6821d3aad9263156e18873a4b76372316cea506` | `cce8e008da7ffca1fb7e585bf289aa84f6f139fed859be176edfe830d8e94117` | `liveChallengeFunctions.js`, 4 sites |
| B6 | `e0b723c00` | `ca36a9a749d62f33bc4845a1c6fd9c2d83dba642` | `b001e3b1211679691ef7816e1de7addc7e2d974c` | `87c9642aaa1297e71efe9cff579a1e33400568db778661e3b745726e0dd40446` | discipline, test cycles, My Path, Class Points, rewards, class rewards, retroactive accommodation: 17 sites |
| B7 | `ca36a9a74` | `a55c6f4de1574533cc24533958a7d761b55f2260` | `daf312b1f23c1c97b103e3fab996f111dfe2c8ab` | `df8efee64fe31e1cbb9c57feab52ecf880404a47c6fb3a9c7c207b0d3e3bb065` | `setTeacherAccess` and `setAssignmentRepairerAccess`: a district administrator only on an existing staff record of their own district holding no `districtAdmin`; the stamping reminder test  |

**Your four conditions:**
1. **`setTeacherAccess` and `['districtAdmin']`.** No `roles` input anywhere (your ruling): a district administrator grants or removes no role, and appointing stays with A4 script 1. B7, your ruling (2), confines both staff callables. A district administrator changes only an existing staff record of their own district holding no `districtAdmin`, and adds no new staff record while `DISTRICT_TENANCY.stampNewWrites` is off. A reminder test fails the day it goes on.
2. **No extended site acts on today's administrator's account or another district administrator's.**
   - The seven extended accounts functions act on a student (its grade record), a class, or a join code. None writes a staff record or changes a sign-in account.
   - The staff list in `listSignInAccess` stays today's administrator's alone.
   - `districtAdminOfRecord.test.mjs` ("condition 2") pins this.
   - Per accounts site:
     - `requireStudentsTeacherForAccount`: a student's grade record (resetting or unlinking a student's sign-in);
     - `issueClassJoinCode`: the class;
     - `listClassJoinCodes`: classes and their codes;
     - `listSignInAccess`: students (by their class's own district) and classes, read only;
     - `setStudentAssignmentControls`: the class, through the override store;
     - `setStudentSisId` and `setStudentName`: the student's class.

   `setTeacherAccess` and `setAssignmentRepairerAccess` (B7) refuse a district administrator:
   - another district's staff record, or one with no district;
   - one holding `districtAdmin` (their own included);
   - a new one;
   - the root address (refused for everyone, as today).

   `districtAdminStaffRecords.test.mjs` pins each refusal, switch off and on.
3. **By module, each gated, each with an old-and-new table test.** `districtAdminAddressChecks.test.mjs` evaluates each extended site's old expression (main's) and its new one, in one scope, over one table: every kind of caller × a record of the request's own district, another's, none, empty × the caller owning it or not.
   - Off: equal for every input.
   - On: the new one only lets in more, and differs only for a district administrator on a record of their own district. A record-free site, about the request's own district's settings or classes, differs only for a district administrator.

   **No helper signature changed** (email to auth): every site already had the request in scope, so there is no separate signature patch.
4. **No new or renamed server function, and no change to any callable's accepted input.** The one new file is a library module, `functions/lib/districtAdminOfRecord.js`, with one helper, `districtAdminOfRecordFor(request)`.

**The 55 address checks of today's administrator on the server.** They are the plan's 52 `isRootAdminEmail` calls (not 51: the plan's 52 do not count the definition) and 3 direct comparisons with `ROOT_ADMIN_EMAIL` that the plan's count missed. 42 are extended and 13 kept. `districtAdminOfRecord.test.mjs` pins every row:

| # | File | Function | What it became |
| ---: | --- | --- | --- |
| 1 | `accountsFunctions.js` | `isAuthorizedTeacher` | kept: who an account is, not authority over a district's record |
| 2 | `accountsFunctions.js` | `resolveSignedInRole` | kept: who an account is, not authority over a district's record |
| 3 | `accountsFunctions.js` | `requireStudentsTeacherForAccount` | extended (B3) |
| 4 | `accountsFunctions.js` | `issueClassJoinCode` | extended (B3) |
| 5 | `accountsFunctions.js` | `listClassJoinCodes` | extended (B3) |
| 6 | `accountsFunctions.js` | `listSignInAccess` | extended (B3) |
| 7 | `accountsFunctions.js` | `listSignInAccess` | kept: who an account is, not authority over a district's record |
| 8 | `accountsFunctions.js` | `setStudentAssignmentControls` | extended (B3) |
| 9 | `accountsFunctions.js` | `setTeacherAccess` | kept: protects today's administrator's own account from being changed or removed |
| 10 | `accountsFunctions.js` | `setAssignmentRepairerAccess` | kept: protects today's administrator's own account from being changed or removed |
| 11 | `accountsFunctions.js` | `preproductionStudentAuthUsers` | kept: protects today's administrator's own account from being changed or removed |
| 12 | `accountsFunctions.js` | `beginPermanentDeletion` | kept: protects today's administrator's own account from being changed or removed |
| 13 | `accountsFunctions.js` | `setStudentSisId` | extended (B3) |
| 14 | `accountsFunctions.js` | `setStudentName` | extended (B3) |
| 15 | `authoringFunctions.js` | `requireContentUpgradeOwner` | extended (B4) |
| 16 | `authoringFunctions.js` | `commitAssignmentContentUpgrade` | extended (B4) |
| 17 | `authoringFunctions.js` | `commitRecoveryContentUpgrade` | extended (B4) |
| 18 | `authoringFunctions.js` | `requireTeacherQuestionRepairAuthority` | extended (B4) |
| 19 | `authoringFunctions.js` | `commitTeacherQuestionRepair` | extended (B4) |
| 20 | `classroomFunctions.js` | `saveClassroomCourseMapping` | kept: a Classroom mapping is its poster's own, and mappingStillOwned asks the mapping's saved teacher, not the caller |
| 21 | `disciplineFunctions.js` | `disciplineClassAuthority` | extended (B6) |
| 22 | `disciplineFunctions.js` | `listDisciplineIncidents` | extended (B6) |
| 23 | `disciplineFunctions.js` | `loadStudentConductEvidence` | extended (B6) |
| 24 | `disciplineFunctions.js` | `familyMessageOutbox` | extended (B6) |
| 25 | `functionsCommon.js` | `assertTeacherMayManageAssignment` | extended (B1) |
| 26 | `functionsCommon.js` | `requireClassTeacher` | kept: dead code, shadowed by the later requireClassTeacher in the same module (a finding, reported) |
| 27 | `functionsCommon.js` | `requireClassTeacher` | extended (B1) |
| 28 | `gradingFunctions.js` | `resolveHeldSectionRecovery` | extended (B2) |
| 29 | `gradingFunctions.js` | `resolveHeldSectionRecovery` | extended (B2) |
| 30 | `gradingFunctions.js` | `inspectStudentResponse` | extended (B2) |
| 31 | `gradingFunctions.js` | `inspectStudentResponse` | extended (B2) |
| 32 | `gradingFunctions.js` | `loadStudentCaseEvidence` | extended (B2) |
| 33 | `gradingFunctions.js` | `overrideStudentResponseGrade` | extended (B2) |
| 34 | `gradingFunctions.js` | `overrideStudentResponseGrade` | extended (B2) |
| 35 | `gradingFunctions.js` | `overrideStudentAssignmentGrade` | extended (B2) |
| 36 | `gradingFunctions.js` | `overrideStudentAssignmentGrade` | extended (B2) |
| 37 | `gradingFunctions.js` | `applyStudentAttendanceExtension` | extended (B2) |
| 38 | `gradingFunctions.js` | `gradeTransferClassAuthority` | extended (B2) |
| 39 | `lib/classRewardStore.js` | `teacherFromRequest` | extended by its two callers (B6) |
| 40 | `lib/classroomMappingOwnership.js` | `mappingStillOwned` | kept: a Classroom mapping is its poster's own, and mappingStillOwned asks the mapping's saved teacher, not the caller |
| 41 | `lib/retroactiveAccommodation.js` | `createRetroactiveAccommodationService` | extended (B6) |
| 42 | `liveChallengeFunctions.js` | `requireOwnedChallenge` | extended (B5) |
| 43 | `liveChallengeFunctions.js` | `createLiveChallenge` | extended (B5) |
| 44 | `liveChallengeFunctions.js` | `createLiveChallenge` | kept: the platform's own (a preview, a switch, a secure bank), not a district's |
| 45 | `liveChallengeFunctions.js` | `requireOwnedDryRun` | extended (B5) |
| 46 | `liveChallengeFunctions.js` | `recordLiveChallengeHostHeard` | extended (B5) |
| 47 | `mathPathFunctions.js` | `getTeacherWeeklyPathCompletions` | extended (B6) |
| 48 | `mathPathFunctions.js` | `setStudentPathIntervention` | extended (B6) |
| 49 | `parentNoticeFunctions.js` | `prepareTeamsNotices` | kept: the platform's own (a preview, a switch, a secure bank), not a district's |
| 50 | `rewardsFunctions.js` | `awardClassPoints` | extended (B6) |
| 51 | `rewardsFunctions.js` | `reverseClassPointAward` | extended (B6) |
| 52 | `rewardsFunctions.js` | `rewardTeacher` | extended (B6) |
| 53 | `testCycleFunctions.js` | `createSecureExamSession` | extended (B6) |
| 54 | `testCycleFunctions.js` | `teacherOwnedClassIds` | extended (B6) |
| 55 | `testCycleFunctions.js` | `assertTestCycleCandidateAllowed` | kept: the platform's own (a preview, a switch, a secure bank), not a district's |

**Findings:**
- `functionsCommon.js` defines `requireClassTeacher` twice; the first is dead. The faults lane's DEADFN removes it. B1 does not touch it, but B1's inventory test counts its call (`requireClassTeacher: [KEPT.shadowed, EXTENDED]`, total 55). Whichever of B1 and DEADFN lands second changes that line to `[EXTENDED]`, and the total to 54.
- Three address checks compare with `ROOT_ADMIN_EMAIL` directly: `getTeacherWeeklyPathCompletions`, the retroactive accommodation service, and the live `requireClassTeacher`. The plan's count missed them; they are now pinned.

**Mutations, each red on the tip `a55c6f4de`:** (on B1, before the re-bases, also: a later site asking before its patch.)
- the question:
  - ignoring the switch;
  - accepting a record with no district;
- the sites:
  - `requireClassTeacher` dropping the question;
  - a grading site losing it;
  - an authoring re-check's expression changed;
  - the reward store ignoring the answer;
  - `teacherOwnedClassIds`' district branch taken by everyone;
  - an extended accounts site touching a sign-in account (condition 2);
  - a Live Challenge site asking about a different record;
- B7:
  - the refusal never asked;
  - a peer district administrator's record allowed;
  - a new staff record allowed;
  - another district's record allowed;
  - the repairer callable no longer asking.

**The gate:**
- **On every commit** (R, A2a, B1 to B7): lint 0, ledger 0, the manifest identical, and the patch's own tests (`switchLedger.test.mjs` included), all passing.
- **On the tip `a55c6f4de`:**
  - `test:platform` 21,328 tests, 21,326 passed, 0 failed, 2 skipped;
  - `test:rules` 399 of 399;
  - callable boundaries 80 of 80;
  - the two-district rehearsal 28 of 28.

  Main has no break rehearsal.

**Found on the way, in this container only:** two platform suites run at once from worktrees that share one `node_modules` can hang. They share vite's cache, and `myTeamsGradeRender.test.mjs` waited 40 minutes. Run one at a time, or with separate installs. The gate runners' own sessions are not affected.

## A2a with the audit's changes (row `aef00da43`): the delta from `313574a72`

1. **Each list pinned by name.** `districtAdminGates.test.mjs` ("each of the three lists, pinned by name") names every callable of the three lists, and of the no-district set, in order. The counts and spot checks it replaces stayed green when the audit moved a migration callable into the district list and `setClassStatus` out, list and source together.
2. **The switch-off test with an address on the platform list.** The platform caller's address stands on the list in "off: every gate decides exactly as requireRootAdmin". With the list empty, as shipped, a platform gate that ignored the switch refused them anyway, so the test proved nothing about the switch.
3. **The district callables are not yet confined.** None of the eleven refuses another district's record today: `listAdminAuditLog` reads the whole log, and `setStudentAccountStatus` takes any student id.
   - The comment in `platformRoles.mjs` that said `listAdminAuditLog` "reads that district's log only" is corrected.
   - The switch's comment and the ledger note say the switch stays off until each of the eleven refuses.
   - `callableIsolationCoverage.test.mjs` ("the district administrators' gates stay off ...") fails if the switch is on while any of the eleven lacks a district administrator's refused row in the callable isolation table. Today it reports all eleven. Its check is also run on made-up input.
4. **The four path-admin callables.** The platform list's comment says they still call their own `requireRootAdmin` (`functions-path-admin/lib/authorization.js`).
5. **The owner's note.** On the switch page (`what-changes-with-every-switch-off.md`) and in the ledger note: with the switch on, the platform's five logged actions go to `platformAuditLog`, which nothing reads yet, so today's administrator would stop seeing them on the audit screen. Slice A3 (the browser's administrator screens) adds the reader, with a rules draft letting the platform's administrator read that collection. It needs no new server function.

**The gate, on the final tree:**
- lint 0; ledger 0 (the module's one record re-keyed, since its text changed); the manifest identical;
- `test:rules` 378 of 378 (the tables unchanged);
- `test:platform` 21,204 tests, 21,202 passed, 0 failed, 2 skipped;
- callable boundaries 73 of 73.

**The audit's two green mutations, now red:**
- MX1, a migration callable moved into the district list and `setClassStatus` out, list and source together: red at "each of the three lists, pinned by name";
- MX2, the platform gate ignoring the switch: red at "off: every gate decides exactly as requireRootAdmin".

**And:** MX3, `districtAdminGates` turned on, is red at the new precondition test (and at "off as shipped").

## A2a on R's second re-cut: what was run

- A2a's commit, cherry-picked from `da159a926` with no change but the generated permissions page (line numbers);
- the tables, compared without writing: unchanged;
- lint 0; ledger 0;
- `test:rules` 378 of 378;
- `test:platform` 21,201 tests, 21,199 passed, 0 failed, 2 skipped;
- callable boundaries 73 of 73.

The mutations MA1 to MA7 (below) are the same code's.

## A2a: what was run (A1, R, A2a on `a35d81551`)

**What it is:**
- **Three gates.** The 34 administrator-only callables of `functions/` each await their named list's gate:
  - `requirePlatformAdmin`: 9 here, plus the 4 of `functions-path-admin`, which keep their own gate;
  - `requireDistrictAdmin`: 11;
  - `requireEnteredPlatformAdmin`: 12 here, and 14 where the pilot report is.

  **Off:** each gate is `requireRootAdmin` exactly. **On:** a platform administrator, or a district administrator of the request's own known district (read through `requestDistrict`), passes its own gate; today's administrator passes all three.
- **The no-district set** (the platform's 9 here, and `platformBuildInfo`).
- **The platform's own log and stamp.** `platformAuditLog` is a platform collection, server only, refused to everyone in the rules and the tables. Five platform callables log through `writePlatformAudit`, and five stamp their platform records through `platformRecordStampFor`. Off, both are `writeAdminAudit` and `districtStampFor` exactly. On, the platform's stamp asks for no district and refuses a district's place.
- No new server function.

**The gate:**
- lint 0; ledger 0 (52 hunks boxed; notes in `docs/plans/switch-ledger/notes/roles-district-admins.md`); the manifest identical;
- `test:rules` 378 of 378;
- `test:platform` 21,201 tests, 21,199 passed, 0 failed, 2 skipped;
- callable boundaries 73 of 73.

**The tables:** the new collection's rows only, all refused. No other cell changes.

**Mutations, each red:**
- MA1: the district gate open with the switch off;
- MA2: a label the server does not know trusted;
- MA3: the platform gate letting a district administrator in;
- MA4: a callable awaiting another list's gate;
- MA5: the platform's action written to a district's log;
- MA6: a platform callable asking the district stamp;
- MA7: the platform stamp writing a district's record.

**Changed test assertions:** nine text pins of `requireRootAdmin(request)` now name the callable's own gate. The stamping test and the stamp-stripping helper also recognise the platform stamp as stamp wiring. Both are listed in the notes file.

**Found on the way, and fixed in A2a:** with `claimRequired` on (January step 7), every platform callable that stamps or logs asked for a district the company account does not have, so it would have been refused.

## A3, patches C1 and C2, on the A2b tip `a55c6f4de` (the plan: `docs/plans/2026-12-17-district-admin-a3-plan.md`)

Apply them in order with `git am` after B7. The last gives tree `0a90dd9a9`.

| Patch | Base | Commit | Tree | sha256 | Contains |
|---|---|---|---|---|---|
| C1 | `a55c6f4de` | `e0e7f30b21ee5d9a5fff37fb363022e808a9b198` | `a0a840be6c558f7aeafd4395711ba0299c81cd03` | `c90ad64376eac549d885a1d25966e6fbe8fe32ea3995b793ce733cb4f6f01ed7` | the nine district callables refuse a district administrator another district's students, classes and staff; no new student, class or log read yet |
| C2 | `e0e7f30b2` | `9dc1f0747db88a918e909145e00c001d8566f4c8` | `0a90dd9a9284e58b42aa00cd7c339a7475ceadb8` | `2b48090829b08d8909f3872b57cab69cfb195ce33028bbaba31786d018c088e3` | `listAdminAuditLog` shows today's administrator `platformAuditLog` too, with the switch on |

**The gate:**
- C1 on its own commit: lint, ledger and manifest 0; its own tests 42 of 42.
- On C2: `test:platform` 21,334 tests, 21,332 passed, 0 failed, 2 skipped; rules 399 of 399; callable boundaries 80 of 80; the two-district rehearsal 28 of 28.

**Mutations, each red:**
- C1:
  - the refusal never asked;
  - another district's record accepted;
  - `combineStudentAccounts` no longer asking;
  - new records and the log allowed;
  - `setClassStatus` asking only after its own read.
- C2:
  - the platform log read with the switch off;
  - platform lines left unmarked;
  - lines neither merged by time nor limited.

**No new server function, rule or index, and no callable's input changed.** The named list N1 (an index) and N2 (a rule) waits for the owner.

## The first audit's changes to A2b (row `496fa8c4f`), and the chain re-cut from them

- **B1:** `districtAdminAddressChecks.test.mjs` matches each site's new expression inside its own function: from its definition to the next top-level one. For `requireClassTeacher`, defined twice, that is the later definition, the one every caller gets. The audit's green mutation (one of three identical grading lines changed to `districtAdminOf.isDistrictAdmin`) is now red.
- **B6:** a new test runs `teacherOwnedClassIds` from its own source:
  - today's administrator gets null (every class), switch off or on;
  - a district administrator, switch off, gets their own classes as any teacher; switch on, their own district's classes, and only those.

  The audit's green mutation (null for a district administrator) is now red.
- **B2 to B5, B7, C1 and C2** are re-picked on them, unchanged. R and A2a are as before.

**Applying them:** in `slice-patches/A2b/` and `slice-patches/A3/`, in order R, A2a, B1 to B7, C1, C2, with `git am` on `f27e5a596`. The last gives tree `8a6ce937e`.

| Patch | Base | Commit | Tree | sha256 |
|---|---|---|---|---|
| B1 | `c58be0332` | `97f642d609004ca6b7be48c03bcf3250fe9c58e2` | `096c8515b96650b1e3a865cb57eaf0266efcc5a1` | `51e6545128682efdd8d8b19bd1ecb94bde9455731f585d3e17cfe76509116714` |
| B2 | `97f642d60` | `7ef4dda49047e7cc60f3876538d71b90c8759c0d` | `95776a7a768c2de13d0b942d0984926d6c0a9e00` | `e41724c5678467d82c47ad247a2cd1b6ce8d2a0535e25ede7a07868cdcac7273` |
| B3 | `7ef4dda49` | `eb897115e9bbc715c1e50c50687183e08a0bb0d0` | `2cc12804e46d286f626cbdf9f7b3c2ce6228e507` | `61fba6fb0e7bce9401a502ab90635fa57c98456abcc50589f81240a2d9c84ec4` |
| B4 | `eb897115e` | `85115415d4a38089bc61063a76ee8ed35b119a26` | `42d4d808f086f9b1bc34c71a95794c0dc7658a02` | `4af5f940aad3bead3fd3ad1bc120bb45b85725d5d86493479163bdba58b5afa6` |
| B5 | `85115415d` | `810bd309040c1c0ca79681b8ccf7fa81a4fdb4b2` | `cec9bb08381121e3f7deba5e21c033b983aae204` | `408a7f8cc343e79eba66e775ab7243c2ab368a8efc32039701be3ba7bf54314c` |
| B6 | `810bd3090` | `cbbe4fd97ebf3b90da2b3cc76ee97bdae3ec1fac` | `2a6e0d261abd0b5e623f0f02d4c5ecde98caf432` | `3624a2f0b05ab29432d91e58b34cd3140c5fef15a39899ee8ffa134c7db9e545` |
| B7 | `cbbe4fd97` | `5ea35673af7f24b89dc11a697bbb4be56240e0d1` | `4e939632c9ffc5d6d5c0558b85f13db9ee3118b6` | `57732a104989f44d5da3de9f1436014a888f080bb3a3550fcffeb22349bfddd0` |
| C1 | `5ea35673a` | `734166af898950b9235dfcce296b03da4df26126` | `6087d1bdbe8e53d7bea22d5ac0fc0c05971c40b0` | `dd525df1102961614e1a9ab4997cca7f2d4c44e22239aa93c4d5d30f7e079031` |
| C2 | `734166af8` | `d339926f208c159170b962c4d790aea778316ee9` | `8a6ce937e546bd963a6b360d75878baf1764ec86` | `5967f110664d3d5d52fc1c70e1f70fa30479b49e55361122996ddec660e4b7b5` |

**The gate:**
- every commit: lint, ledger and manifest 0, and its own tests;
- on C2: `test:platform` 21,335 tests, 21,333 passed, 0 failed, 2 skipped; rules 399 of 399; callable boundaries 80 of 80; the two-district rehearsal 28 of 28.

**Notes from the audit, kept for the switch-on review:**
- (a) `districtAdminGates` must not go on for a district that still reads the shared settings document. `listDisciplineIncidents` and the outbox status show "their district's" messaging settings without a record.
- (b) Where the audience check is skipped (`inspectStudentResponse`, the overrides), it is skipped by the student's district alone. The assignment's district is not asked. No read it opens was found.

## A3, patch C3: a district administrator in the callable isolation table

Base: C2 `d339926f2`. Commit `29ba7774bb6c38cb1880123d3614f807b388d160`, tree `4bf1edbc581634f1fef2f86b1d969bc7770a9e4c`, sha256 `ec7796d1b67fbf1311d2e642676ad1b8545795aa494477f04f149d8b86298f4e`. It is test machinery only. The notes file's "C3" section says what the table shows.

**The gate on C3:**
- `test:platform` 21,335 tests, 21,333 passed, 0 failed, 2 skipped;
- `test:callable-isolation:emulator` 5 of 5: the checked-in table matches a fresh measurement;
- rules 399 of 399;
- callable boundaries 80 of 80;
- the two-district rehearsal 28 of 28.

## A3 re-cut: C1 with the first audit's change (row `a14cf4126`), with C2 and C3 re-picked on it

- **C1:** `saveClass` also asks about the teacher it names. A district administrator cannot hand a class to another district's teacher, nor to an address with no staff record. This is pinned in `districtAdminDistrictCallables.test.mjs`, and the mutation (the check removed) is red.
- **C2 and C3:** unchanged, re-picked.

**Applying them:** in `slice-patches/A2b/` and `slice-patches/A3/`, in order R, A2a, B1 to B7, then C1 to C3, with `git am` on `f27e5a596`. The last gives tree `16836bf2f`. The same chain also applies clean on main `33782fbd1` (tree `457fb0ea9`).

| Patch | Base | Commit | Tree | sha256 |
|---|---|---|---|---|
| C1 | `5ea35673a` | `0e23c5f851d254d1d0697f3d9a73af0ecb819528` | `09bc63ce9d6c2b6bbe4d2cdaaf432dba96974b07` | `35b28e60111ebbe331441ab2eef9eb08e798962773b187c9c049866553044cc1` |
| C2 | `0e23c5f85` | `9d3923097d817d4ee1fe8a3755615819505b3916` | `8fc5fc5b5a1e524b30e82e9a7be43c9c65a0d32f` | `434562d4f6e92ef497a311fb412e8af21c4823faa13425268aef6a6e65575489` |
| C3 | `9d3923097` | `3c59c94bab08ecfe877ab942c6b7011baddda889` | `16836bf2faada2ba5f528481a93dcb0138e9f2d9` | `3e6709cb87e784e8bd06b2502918f5de600ece456745ca3a6d6498ffe0fa4fba` |

**The gate on C3:**
- `test:platform` 21,335 tests, 21,333 passed, 0 failed, 2 skipped;
- `test:callable-isolation:emulator` 5 of 5;
- rules 399 of 399;
- callable boundaries 80 of 80;
- the two-district rehearsal 28 of 28.

## A3, patch N1: a district administrator reads their own district's audit lines (the owner approved N1, 2026-12-18)

Base: C3 `3c59c94ba`. Commit `0e2e25b2200bfddc3141089319ccaa07a863aae3`, tree `3156b110ad2b771ff7ddc1e4314da809e5b13526`, sha256 `862ab034999c197bb63ac39764c76c8ace9577fc52acf2f6f2e83116111ced7b`. Apply after C3 with `git am`; checked by reapplying it on C3 to the same tree.

- **What it does:** with `districtAdminGates` on, `listAdminAuditLog` gives a district administrator only the `adminAuditLog` lines carrying their own district, newest first, and never `platformAuditLog`. Off, a district administrator does not pass the gate and today's administrator's query is exactly today's. C1's refusal "read the audit log" is gone.
- **The index:** `firestore.indexes.json` gains `adminAuditLog (district ascending, createdAt descending)`. It takes effect only when deployed in a release.
- **Tests:** `platformAuditLogReader.test.mjs` (off; on, with another district's line and a line with no district; the index declared). `districtAdminDistrictCallables.test.mjs` pins the filter in place of the refusal. With the filter removed, the "on" test fails.
- **The callable isolation table:** the district administrator's `listAdminAuditLog` cell becomes `accepted`, reaching nothing of district A. The test world has no audit lines, so that cell proves little; the reader test is the proof.
- **No new server function, rule or callable input.** N2 is not built. The line above ("N1 ... waits for the owner") is superseded.

**The gate on N1:**
- `test:platform` 21,338 tests, 21,336 passed, 0 failed, 2 skipped;
- `test:callable-isolation:emulator` 5 of 5;
- rules 399 of 399;
- callable boundaries 80 of 80;
- the two-district rehearsal 28 of 28;
- lint, the switch ledger and `functions-manifest --compare` pass.

## A3, patch W2: a district administrator's own district's staff (the owner approved the screens design with W2, 2026-12-18)

Base: N1 `0e2e25b22`. Commit `ea036aa070e729c4d6ec49728e2dbcef6e22f906`, tree `7789348ff94c9e91c0ad776f79edf0340aa83644`, sha256 `d6787a0c1388bc0d4ae1c28106b1d7192e8bae24d53b8e72b710bf30e9a0cab9`. Re-cut after the first audit's row 93a2727bc (the earlier cut was `3323ba676`). Apply after N1 with `git am`; checked by reapplying it on N1 to the same tree.

- **What it does:** with `districtAdminGates` on, `listSignInAccess`'s staff list (`teachers`) also goes to a district administrator, read only. It holds the staff records stamped with their own district: never another district's, never one with no district or an empty one, never today's administrator's own row.
- **Exactly five fields per row:** `email`, `active`, `assignmentRepairer`, `accessLevel` and `hasSignedIn`. Never when they last signed in (`lastSignInAt` is left out: the first audit's row 93a2727bc and the lead's ruling). The test pins the exact key set. In a district administrator's list, `accessLevel` says `"districtAdmin"` for a district administrator, otherwise `"teacher"`: the lead's ruling, since the approved d2 picture shows that badge.
- **Off, and for today's administrator:** the answer is today's byte for byte. Today's administrator's rows are pinned exactly, key order included.
- **Tests:**
  - `districtAdminStaffList.test.mjs`: off; on; and every seeded staff record tried alone, so no other district's row and no `rootAdmin` row ever reaches a district administrator. A staff record with no district, or an empty one, is left out (audit three's question).
  - Five mutations are red: the district filter dropped; today's administrator's row allowed; the label given in today's administrator's rows; the label dropped; the last sign-in time put back.
  - `districtAdminOfRecord.test.mjs`: the exclusion of today's administrator's row is the 56th named address check (KEPT.protect), and condition 2 pins the exact W2 filter.
- **The callable isolation table:** no cell changes. Run with the district filter removed, it reports district A reached (`readA` and `dependsOnA` true for the district administrator's `listSignInAccess`).
- **No new server function, rule, index or callable input.**

**The gate on W2:**
- `test:platform` 21,341 tests, 21,339 passed, 0 failed, 2 skipped;
- `test:callable-isolation:emulator` 5 of 5;
- rules 399 of 399;
- callable boundaries 80 of 80;
- the two-district rehearsal 28 of 28;
- lint, the switch ledger and `functions-manifest --compare` pass.

## A3, patch S: the district administrators' screens and the platform's own screen (the owner approved the screens design, 2026-12-18)

Base: W2 `ea036aa07`. Commit `37057584d293530196be71eabcc5be6e4997f552`, tree `8b286e307690faddef44bb9814ddf60b213ce3a1`, sha256 `4e942066ef82d89c6569f711614c834460b7c2b49a8550cab96d1733e2470177`. Apply after W2 with `git am`; checked by reapplying it on W2 to the same tree.

- **What it does:** a new browser switch, `DISTRICT_ADMIN_SCREENS` (`src/platform/roles/districtAdminScreens.js`), is off as shipped and built in as a constant. When it is on:
  - A district administrator keeps their teacher screens. They gain Administration, with two tabs: their district's **Classes** and **Accounts**.
  - The platform's own sign-in gets a screen of its own, with **Coverage** and **Platform health**. It sees no district's students, classes or grades.
  - Today's administrator is unchanged and keeps the five tabs.
- **Left out, because the approved page does not show them** (the lead confirmed): for a district administrator, class join codes and "Unlink Google", and per-class rosters in Classes.
- **Off is today, byte for byte:** with the switch off, every built file is identical to W2's build. That is 779 files, compared by sha256.
- **Nothing added to the first load.** `check:first-load` passes with the switch off and with it on. With the switch on, the first load grows by 0.2 KB gzip for the student and 0.2 KB for the teacher (133.6 / 690.2 / 802.3 KB against 133.6 / 690.0 / 802.1). The platform's screen is a chunk of its own (`PlatformShell`), loaded only when the platform signs in.
- **Tests:**
  - `districtAdminScreens.test.mjs` checks that:
    - the switch is off;
    - the build defines it;
    - only the named files ask it;
    - the platform's screen is reached only through an `import(`;
    - the district view has no root tabs.
  - `tests/browser/districtAdminScreens.mjs` runs the real app in the teacher harness:
    - with the switch off and with it on;
    - at 1366x768 and at 390x844;
    - 54 checks, on the school clock, keeping a phone a touch phone through its pictures.
  - The harness gains `?districtAdmin=1` and `?as=platform`.
- **Pins that moved with the code** (each still asserts the same thing): appShellSplit, firstLoadTeacherHome, firstLoadTeacherHeadroom, firstLoadTeacherWorkspace, phase8DemoAdminPractice, teacherLargeTextAndTargets, teacherMainLandmark, districtSettings, studentAccountMergeUiWiring, teacherHomeStudentIdentity, teacherIdentityArchitecture, unverifiedTeacherSignInsReport and adminTabList. adminTabList now counts the five sections in the administrator's own list. The list is in `docs/plans/switch-ledger/notes/roles-district-admins.md`.
- **No new server function, rule, index or callable input.** The screens call only W1 to W7.
- **Pictures** at laptop and phone widths: `docs/design/district-admin-2026-12/built/`.

**The gate on S** (on `37057584d`):
- `test:platform` 21,346 tests, 21,344 passed, 0 failed, 2 skipped;
- the browser scene: 54 of 54;
- the off build is identical to W2's (779 files); `check:first-load` passes with the switch off and on;
- lint, the switch ledger and `functions-manifest --compare` pass;
- rules 399 of 399, callable boundaries 80 of 80, callable isolation 5 of 5, and the two-district rehearsal 28 of 28. These ran on the first cut, `589559c1e`. The re-cut changed only test and note files, none of them read by those suites.

## The chain on main `0e2ed7cd5` (#821 to #825 merged): A2a to S re-cut, with the header fix, and the school administrators' patches SA1 to SA3

**Base:** main `0e2ed7cd52d1f534ad5f91dc0218500cdf1b3b8d`, tree `5fb0fcad860fba7c855944ff844b2407f2a3b083`.

**The patches** are the seventeen files in `slice-patches/main-0e2ed7cd5/`, applied in the order below with `git am`. I checked them by re-applying all seventeen on the base: every step gave the tree in the table.

| Patch | Commit | Tree | sha256 |
|---|---|---|---|
| A2a | `f8f074158` | `4f0322eb29b27bdb952ebbe01d1f0206445373d3` | `8b890b2e4a6c708d85ce130ebea76ba008da4c368420a77fa64c5c135d8ca472` |
| B1 | `ef8d8980f` | `1e07c1cb33b52715d6a4362a7517faa03ff486c7` | `e1825e680d6ef13e19e52f815db1c26ba8e1ef476090dc889ab1cd8bd7151df1` |
| B2 | `5ab1e0692` | `f238a64af702ac30486b3d4ee3f0bcd5367c21e6` | `0c880a263acf3269cf573d690a27b851cdeab9e6481541e2aaed5f5bb7fbef28` |
| B3 | `16c270c66` | `8fa504628d357b3661cbb8745dd17e2138996455` | `127d24d4db1db22c8006eb2fd3bed66fef097112baf8bcbf5e2dda5f0cbe81ca` |
| B4 | `1e9dee468` | `990579fcfbdcb91a83aebb42f7b65379e0852265` | `5d8661d9da71f11c7344eeff3693880db788861f970a51c4103dc361b790313e` |
| B5 | `e5acf593f` | `69e2076781c92b2d41bc003dbed4018304e87527` | `a4ca48857a64d00e904510919ec771dd3dfa015af993747a7aea6f1014f40a5b` |
| B6 | `2fafdc2c1` | `8bf6186a4f7d95a71d357b3b9f20d2a5dc2619e1` | `47e398fff61130a672fac9cfaf60cddaa59c54a5212bac5afd773845acaa2d46` |
| B7 | `bc23a4677` | `eca63c92805a65a7003e0265436f69f55f7f6dd0` | `9f2e44ee8c097560bfd914d45988e7dced6a73d779b99afe387066aad1473e56` |
| C1 | `5fd39a134` | `486c6148a76d092e7dbe20e8189c066d96523522` | `8c5aa1554372641a72c9e5e3df9e090b34634036930e33b72af2fc2970b68b88` |
| C2 | `88c2c64b5` | `14c9ddcf5eca95ffb398ffad87344639f8d85ac6` | `8aa0ddea3261775e57e4feaaf528372789591fc482611ead64fe87e3f04a72af` |
| C3 | `94714ef81` | `d7160dcef896d005d41edd295c0db74816967929` | `be2590851e3dc0aa994de54afa2769c3a5039d2d0b912a2ff2355a782fdce017` |
| N1 | `49c3587ba` | `b5d7c586c091998c47f83339f45a50f5fc55b13f` | `e0466ddc01b3d24644e12780086d68680aa1b0bafdb6f86d94d12d12199307a1` |
| W2 | `d50e237a8` | `fd9d07cb5223d29c5cbc885dba84cdbdbfcacdee` | `ee31280b3ef03a85efeacb2ec2a05ef1bed8805a9676d5ee99d2548d697622ec` |
| S | `e19ee9b68` | `60c262e9d56aeafb2ed60b364d1c035240fd50dd` | `a6d3e30ff19e3d8603b2e4622bbf0e0e94a14d258fbc14eaf156372028c98661` |
| SA1 | `646f1eb9d` | `424748f8092635bf2b329d559b5a4fcdf4adaf43` | `4d970edf28818d5347005d59272182889457968f5081b2e409c2a19e6f7cc657` |
| SA2 | `28b7040fe` | `899958200cb98825492899d340a7d2b45dca9401` | `0cb01647cc19d23d796ca538c54c56573f466188d7dd38a86b854ffd705c653f` |
| SA3 | `5597d8781` | `e713ea0def6bd516d0b3b3877d19aeecff354a49` | `866e29433bd8063f7def595a36d76ccaf2bb9dfc187f4d88615a1560f1ef5998` |

### What changed against the audited patches

**A2a to W2:** the same as on `3a99478de` (the earlier section: the #818 count edits in B1 and W2, ledger placement in A2a and B6).

**S, the merge with #823:** two ledger files conflicted, `src/App.jsx.json` and `src/auth/AuthProvider.jsx.json`. I merged them three ways: main's records plus this lane's additions. The code applied cleanly.

**S, the header fix (the lead's ruling, 2026-12-19).** `audit:theme-colors` failed on S. Its new district header and the platform's screen each wrote today's administrator's dark header again (`#202124`, `#fff`). The fix leaves the check's baseline untouched:
- **How:** the district administrator's page and the platform's page are drawn *through* today's administrator page (`renderAdministration`). Its one dark header is written once, as today. Each word, tab row and panel that differs is folded on the switch where it is drawn, so off each fold is today's code. `PlatformShell.jsx` is a seven-line wrapper that writes no colour.
- **Why not a shared constant:** pulling today's header style into a constant changes today's built `administrationView` chunk by 28 bytes. The off build would then no longer be identical.
- **Pictures:** all 10 pictures of the district scene are pixel-identical before and after the fix, on this base too.
- **Off build:** identical by sha256.
- **The two numbers:**
  - First load with `DISTRICT_ADMIN_SCREENS` on, on the base where the fix was made (`3a99478de`): 235 bytes of code, 259 measured (gzip, teacher Home). The extra 26 bytes are the platform screen's import list now naming the `administrationView` chunk. The lead took this on 2026-12-19.
  - On this base the same patch measures 269 bytes of code and 285 measured. App.jsx grows by the same raw bytes as before (+275 against +274), but by 144 gzip against 120: #823's start-up code sits beside it and changes how it compresses.
  - Off, both are zero.
- **Three pins were re-pinned, not loosened:**
  - `districtAdminScreens.test.mjs`: the switch is read 15 times in `administrationView.jsx`, one per fold. The structure test now pins:
    - the one header;
    - the district's and the platform's tab rows and panels, each only with the switch on;
    - that neither the district administrator nor the platform is offered "Open Demo Experience" (today's header has it);
    - that `PlatformShell.jsx` writes no style.
  - `teacherMainLandmark.test.mjs`: five main landmarks, not four. The platform's is the new one.
- **Mutations, each red:**
  - the district is shown the demo: 2 tests fail;
  - the platform is shown the workspace switch: 2 fail;
  - the platform gets the district's panel: 1 fails;
  - the district's panel shows Platform health: 1 fails.
  - The control, a change with no effect, fails none.
- **Ledger:** seven re-keyed records in `administrationView.jsx.json` and `PlatformShell.jsx.json`, box (b), saying so.

**SA1 and SA2** are unchanged from the cut on `3a99478de`. That cut had four pins of untouched tests caught by the full platform run; they were fixed then:
- `districtSignInClaims`: 12 sign-in claim writers;
- `functionsDomainModules`: `requireSchoolAdmin` is not exported until a domain module takes it;
- `appShellSplit`: `SchoolStaffShell` is matched exactly;
- `unverifiedTeacherSignInsReport`: the region starts at the switch-folded line.

**SA3:**
- The same ledger merge with #823 as S.
- Its header is the theme's primary colour with the text the theme puts on it (`--mm-primary`, `--mm-on-primary`; the lead's ruling). Before, it was `var(--mm-primary-strong, #174ea6)`: that token does not exist, so the header was always the light theme's blue, even in dark mode. The light tints of its label and address, and the white Log Out, now take the same text colour.
- New pictures at laptop and phone widths: `docs/design/school-admin-2026-12/built/`.
- With `SCHOOL_ADMIN_SCREENS` on, the first load grows by 6 / 194 / 200 bytes gzip (sign-in / student / teacher), under 0.2 KB.

### The gate on `0e2ed7cd5`

- **Every commit:** lint, the switch ledger, `functions-manifest --compare`, and the test files the commit touches. All 17 commits pass.
- **Off build:** identical by sha256, 779 files, at S against main and at SA3 against S.
- **`check:first-load`:** passes off and on, at S and at SA3.
- **The browser scenes:** the district scene 54 of 54, the school scene 22 of 22.
- **`test:platform`, 0 failed and 2 skipped at each:**
  - S: 21,425 passed;
  - SA1: 21,439;
  - SA2: 21,450;
  - SA3: 21,455.
- **The emulator suites, at S and at SA3:**
  - rules: 399 at S, 402 at SA3, all passing;
  - callable boundaries: 80 of 80;
  - callable isolation: 5 of 5;
  - the two-district rehearsal: 28 of 28.
- **CI's "Tool tests, audits, builds and lint" job, every step, at S and at SA3:** 0 failures, `audit:theme-colors` included. The switch-ledger job passes as well.
- **Theme-certification, once, at SA3:** every step passes but one. The forced-colours self-test misses its planted `math-fixed-colour` (light) defect. It fails the same way on main's own tree, in 2 of 2 runs (reported to the lead), so it is not from this chain.
- **The CI browser and emulator journeys:** not run locally, by the lead's ruling. With every switch off the built files are byte-identical, and the only CI browser files the chain changes are the teacher harness's two fakes. Those changes only add new query switches; with none in the URL they behave as before.

### Merge order: which open pull requests these patches meet

I checked by `git am --3way` of all seventeen on main plus each pull request, and by the ledger check:

| Pull request | Result |
|---|---|
| main `6371bbbff` (#829, #831) | All 17 apply unchanged; the ledger is clean. The one shared file, the switch-off page, merges cleanly. |
| main `1a5ef9f30` (#827, #828) | All 17 apply unchanged; the ledger is clean. |
| #826 | All 17 apply cleanly. |
| #832 (finishLatePass) | **Conflicts at B6** in `docs/plans/switch-ledger/functions/rewardsFunctions.js.json`; the three-way ledger merge settles it. After both land, the callable isolation table (`callableIsolation.expected.json`, `touchedBeforeRefusing.expected.json`) and the function-count pins (`districtRequestCoverage`, `tenancyInventory`) must be regenerated or re-pinned, as each adds a callable. |
| #833 (the job-walks guard) | **Conflicts at SA2** in `tests/platform/districtReadiness.test.mjs`. Both change the readiness facts: #833 adds the browser switch, SA2 adds line 14. It is a hand merge of the test's expected facts. |

## The final cut on main `94ba51c2b` (#832 and #833 merged): audit two's two changes, readiness lines 17 and 18

**Base:** main `94ba51c2bb2878c8cb334caba9683cdfa6aa94b8`, tree `8e9dcd636705d80a115e21d2fc42d3bc9e57b354`.

**The patches:** the seventeen files in `slice-patches/main-94ba51c2b/`, applied in order with `git am`. Re-applied on the base, every step gives the tree in the table.

**The delta:** what changed against the cut audit two took (main `0e2ed7cd5`, `slice-patches/main-0e2ed7cd5/`; audit two's verdict "take with changes") is in `slice-patches/main-94ba51c2b/RANGE-DIFF-from-main-0e2ed7cd5.txt` (`git range-diff`).

| Patch | Commit | Tree | sha256 |
|---|---|---|---|
| A2a | `fd7f60dab` | `a5d395c89d436f9555dd13b690a5f6679838841d` | `ef1d04f3f379535dd4ddd9c6a3c6363038cdc1eba2840c2d345898b6ae6d6891` |
| B1 | `3b61ac060` | `2d425ae9905736cdcc17e0de2f02c6d3712a7695` | `4943b79fd532c4068fecbaef1eed05029965794c2dfef95b547b4266b4520f19` |
| B2 | `a423ee576` | `50fb42fb22f012da6e99bd54c914d1ef5f1518f6` | `471a5076c5144670e6d52772deed5f3fc5a56a5771c5ae6977d2cd1116098695` |
| B3 | `43a24cb44` | `4973d47d71a87a082d5b3d4d7ddf6fdbfd485cd4` | `811815f3d99e2c7a85eedc130c5dca90ac421a03ec0ca24aab37dd496d547b05` |
| B4 | `4180f7553` | `1810f7eddd3f441c5cb71a6719a0fd1f9501afcc` | `2d04ce24a2258d958bbbd04621fa7d38dc87c06e479e9ce357f762bd563f2709` |
| B5 | `03da24616` | `7a2a448cbb32367d298d49e5c926577690a58d2e` | `7063564f05304ebda36247bc3ba1142b3cd383081f036fe379404fd62b37f639` |
| B6 | `e2ae17dc5` | `104b5216bbb32e9729022f313b1b948f66344457` | `c03c492c87f8680a2a17f9a2028f352919c09fd2de1600259428312dc49163e3` |
| B7 | `9eac30504` | `8a2d6317358c1d307fff16355f3d229c0d954a94` | `834bff2afd4b704eeeff918126609ca795333fe09781896a90141e2810f8fb5e` |
| C1 | `289275eb3` | `7e0ecb04e2b9f4b12685ffed151fd93e4e356f3b` | `c91b463c34e92d878212ff9fcebc18a584784e5b2f5df781b9b44f581096b14c` |
| C2 | `06a75e5b2` | `493ddd77395d901f015a3949b322f32ea6ae20ac` | `e3ff9e7a21bdd0a3fcb67d1d0a92be290d6ce57099cfe9974a243e41b6dd6df3` |
| C3 | `66f2b6ec5` | `79200b28a9037130daf6f208511048c589151029` | `14ea549ce339c840e14de18e9478543a80f90219a33ac4b4f98041f178ff0cd8` |
| N1 | `024955e47` | `7f3a7942b872d99e30e08fe4e2b88823448ab0fb` | `9f0cd55ac086ade054c492e4c1972e08c8385e06b3cba63c4e42e3ac7df770a1` |
| W2 | `94802054d` | `cff025eaccc707a9cad127cf62e6f1b11d121598` | `bdb73492f5c434cd618430d1e9ba877bcc9b4a2d400f9c0ce7dc29a5031fedf0` |
| S | `18d346a53` | `7b7c2ce15ba2b955eac92d6709699fdf26304bb4` | `aa31b8d1f3fabbefdfe2f4b3c14fd4a333ca17c2ccefadd1791842013586b777` |
| SA1 | `17ebd92ca` | `f8435940c136194dcdb755dfd9e764652008b6ba` | `1fb9cd9ef27ccba21ac4a8b652b8d9afd498e5c01683380bf6a09659317b42a9` |
| SA2 | `627edc6ba` | `43d8ab268c21a49173e75ae7c571c08f5a27c619` | `189ba749a1ea007a4d9edc5ff8241d5abe115eb2ed75b80c85291ebc12de5062` |
| SA3 | `ee087db63` | `95211186407105ce92bf89d1c5d5edde28421336` | `5184b89ac4a410387f442bfb1e14a84e7745862c0b82dd57e417857565dc758b` |

### What changed, patch by patch

**Unchanged** (`=` in the range-diff): A2a, B1, B2, B3, B4, B5, C1, C3, N1 and W2.

**B6: audit two's item (1)** (the lead's ruling, 2026-12-19). With `districtAdminGates` on, a district administrator was shown the family-messaging settings' whole test list of students' SIS IDs. With `readDistrictSettings` off, that list is the one shared document, every district's students in it.
- **The rule:** `districtAdminGatesReadiness({ switches })` in `functions/shared/platformRoles.mjs`, a pure answer in the shape of #833's `jobWalksReadiness`.
- **The guard:** `districtAdminSeesDistrictSettings(request)` in `functions/lib/districtAdminOfRecord.js`, exported through `functionsCommon.js`. It fails closed: a district administrator is shown their own roster's list, as a teacher is, until `readDistrictSettings` is on.
- **The two sites:** `listDisciplineIncidents` (its messaging settings) and `familyMessageOutbox` ("status") ask the guard. B6's comment states the precondition.
- **Tests:**
  - new: a fail-closed test, in which both sites decide exactly as today for every caller and record with the gates on and the settings shared; and the rule's own test;
  - three pins re-pinned to the guarded call: `districtAdminAddressChecks`, `disciplineCallables` and `districtAdminOfRecord`;
  - mutations, each red: the guard removed (1 test fails), the rule always ready (2), the guard ignoring the tenancy switch (1), the outbox site unguarded (2).
- **Ledger:** re-boxed (b), with the note.
- **#833's pattern:** #833 adds no runtime refusal. Its rule is a pure readiness answer. This patch matches that shape for the rule and adds the code guard the lead asked for. Of the lead's two options, the one taken is "the extension is not applied". A switch read that refuses would turn every district-administrator behaviour off, far beyond the leak.

**B7 and C2:** the merge with #832 only, plus the ledger:
- B7: ledger records;
- C2: `functionsCommon.js`'s export list keeps both lines (`PLATFORM_AUDIT_COLLECTION` and B6's `districtAdminSeesDistrictSettings`).

**S:** the switch-off page row merged with #832's (both kept); notes and ledger.

**SA1:** `districtRequestCoverage`'s callable count is 244, not 243: #832's `finishLatePass` and SA1's `listDistrictSchools`. The isolation table regenerates with 0 differences.

**SA2:**
- **Audit two's item (2):** a staff record with no district is refused with `issueDistrictClaim` off too. That case is now tested; the mutation that removes the record's own district check fails 1.
- **Readiness line 18, "district administrators":** `ROLE_SWITCHES.districtAdminGates` waits for `readDistrictSettings`, from the same rule. READY with it on; NOT READY once the switch is on in the checkout; else NOTED. Its test fails without the line.
- **Readiness lines renumbered**, as agreed with the readiness lane and ruled by the lead:

  | Line | Meaning | Owner |
  |---|---|---|
  | 14 | anchors | spine |
  | 15 | restroom pass | spine |
  | 16 | roster in a class without a district | readiness lane |
  | **17** | school administrators (was 14) | this chain |
  | **18** | district administrators | this chain |

  The renumbering reaches the code, the tests, the ledger notes, `schoolStaffRules.test.mjs`'s comment and the switch-off page.
- **The merge with #833:** `districtReadiness.test.mjs` keeps both new tests, #833's "9." and this chain's.

**SA3:** a notes section on audit two's changes; the switch-off page and ledger.

### The gate on `94ba51c2b`

- **Every commit:** lint, the switch ledger, `functions-manifest --compare` and the touched tests. All 17 pass.
- **Off build:** identical by sha256, 780 files, at S against main and at SA3 against S.
- **`check:first-load`:** passes off and on.
- **First load with the switch on** (bytes gzip, sign-in / student Home / teacher Home, by the repository's own `criticalPaths` and `measurePaths`):
  - `DISTRICT_ADMIN_SCREENS`: +46 / +228 / +254. That is under the 285 the owner accepted.
  - `SCHOOL_ADMIN_SCREENS`: +12 / +130 / +130.
- **The scenes:** 54 of 54 and 22 of 22.
  - The 10 district pictures are pixel-identical to before the header fix.
  - The 4 school pictures are identical to those already in `docs/design/school-admin-2026-12/built/`.
- **`test:platform`, 0 failed and 2 skipped at each:** S 21,484 passed; SA1 21,498; SA2 21,510; SA3 21,515.
- **The emulator suites at S and SA3:** rules 399 / 402, callable boundaries 80, isolation 5, the two-district rehearsal 28.
- **CI's "Tool tests, audits, builds and lint" job, every step, at S and SA3:** 0 failures, `audit:theme-colors` included. The ledger job passes as well.
- **Theme-certification at SA3:** every step passes but the forced-colours self-test's planted `math-fixed-colour` (light), which fails the same way on main.
