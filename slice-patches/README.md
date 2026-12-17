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
