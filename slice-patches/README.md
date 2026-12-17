# Slice patches of the roles lane (main-alone sets), for the lead

Each patch is `git format-patch --binary` of one slice against the base named. Apply it with `git am` on a checkout of that base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine. Remove it once the slices are open.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| A1 | `dc69e97c5` | `83443d80630587aedff4f6e5d9f32a4ccf3f708e` | `a586b557b526dbd88bdfba98580372aae50a9c50` | `6d320def6ad2a95bcea88e1d7dad686a863d0f62472a0903d8f616979484de65` | One commit: step 1 of the district-admin plan, behind `ROLE_SWITCHES.issueRoleClaims` (off). Its ledger records and the lane's notes file are in the same commit. |
| R | `83443d806` (A1's slice head, on `dc69e97c5`) | `6cf9901b64c656127161f8e271a53f2e7306c1f3` | `5889702797e748bd2e8db44158c213a00182baf9` | `be5f9aea80d9f8d38c7c3a1d4f6f3dd2318904928e67fd51f5bb703a55bd0119` | One commit: slice R, the rules learn the district administrator, in both rules files. Apply A1.patch first, then this one. |

## A1: what was run on the slice alone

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

## R: what was run on the slice alone (A1 then R, on `dc69e97c5`)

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
