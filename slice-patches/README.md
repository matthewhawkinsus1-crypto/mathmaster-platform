# Slice patches of the roles lane (main-alone sets), for the lead

Each patch is `git format-patch --binary` of one slice against the base named. Apply it with `git am` on a checkout of that base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine. Remove it once the slices are open.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| A1 | `a35d81551` | `143c2d19a4a7b65a8835fcd9e0a9f345bd73f315` | `606ef1bf4fe2f500797ea9f376ae7762dd02a5c2` | `1ecfc90a31d7bf9fe14c4d30e8bd7c3226009fc7ea9ee83859f88183c7d38e60` | One commit: step 1, behind `ROLE_SWITCHES.issueRoleClaims` (off). **Re-cut on `a35d81551` with the audit's changes (row `e2128ea72`).** Replaces the first cut (base `dc69e97c5`, commit `83443d806`). |
| R | `143c2d19a` (A1's re-cut head, on `a35d81551`) | `059ec8d546f17f2c57ef59670337566daebd1273` | `78f05c5068c22283a75c12745133a8e6a4594106` | `e69b50df285a3983a365fcb7ae6ea9c4680ec615d550f4ea461087129c6b0f6e` | One commit: slice R, re-cut on the corrected A1, with the tables' people restructured. Apply A1.patch first. Replaces the first R (`6cf9901b6`). |
| A2a | `059ec8d54` (R's re-cut head) | `da159a926788bfa44477a3209fc892e8ef88e70c` | `b204fe0d33483c1d5aacd9a477278ffe52e3fe69` | `be0369dd9a317beb5d5f4494154b851b80baab85f7506fecd52ab973485d6021` | One commit: step 2 part A, behind `ROLE_SWITCHES.districtAdminGates` (off). Apply A1.patch, R.patch, then this one. |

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
