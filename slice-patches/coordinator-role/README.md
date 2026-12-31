# The coordinator's role (track 2 of twenty), off

## THE CUT TO USE: `on-d2941fbe7e47/`

Cut again on the integrator's posted end, tree `d2941fbe7e47` (commit `6899d1248` of `claude/lane-after-release-set`, then files 34 to 61 of `slice-patches/launch-trial-other-side/` as at `0efb9ca4b`). Ledger: `node scripts/switch-ledger.mjs --base 23f5bdcca`.

| Patch | sha256 | Tree after |
|---|---|---|
| `01-THE-ROLE-AS-RULES` | `4f23ef395543` | `432fa0334435` |
| `02-A-SIGN-IN-HELD-TO-A-SHORT-LIST` | `44cd0db079d8` (same bytes) | `65252f45a2c6` |
| `05-GIVING-THE-ROLE` | `9e83616fd1ff` | on 02: `1166082309ce` |
| `06-THE-ADMINISTRATORS-BOX` | `69cbb606e8b1` | on 05: `b0313bd8b32b` |
| `03-THE-HOOK` | `d51ac31927b0` | on 02: `46323561170a`. **HELD by the integrator, do not apply:** it is cut again later on a newer `main` |

05 goes on with or without 03 (with 03 under it, the tree after is `9113d4a022cd`). 03's ledger record is joined for one step from `main`: `--base 23f5bdcca` is 0; from its own parent alone it is not. 04, the sign-in, is not here: it waits for the integrator on `functions/accountsFunctions.js` and is not cut on this base yet.

## One landing, measured as ONE commit on tree `d2941fbe7e47`

`git apply --index` of the files in the order named, one commit, then `node scripts/switch-ledger.mjs --base <base>`:

| Files in the one commit | Tree | `--base 23f5bdcca`: the line and these land on `main` together | `--base` the commit of tree `d2941fbe7e47`: the line landed first |
|---|---|---|---|
| 01 02 05 06 | `b0313bd8b32b` | 0 | 0 |
| 01 02 03 05 06 | `4db7df4c4855` | 0 | **1** |
| 01 02 03 05 06 and `03b` | `441ae736f927` | **1** | 0 |

`03b-RECORDS-IF-THE-BASE-LANDED-FIRST` (`e15fa5e3a47b`) changes one ledger record file and nothing else. Put it on **only** if the line is on `main` before 03 is. 03 is held and is to be cut again, so both ways may be out of date by then.

One new server function, `setCoordinator` (05), refused while the switch is off. It writes `teacherDirectory`, `adminAuditLog` and the person's sign-in accounts. No trigger, no rule, no file under `src/`.

**What 05 moves in lists and counts every lane shares (joins):**

| File | Moves |
|---|---|
| `functions/index.js` | one line more: loads the new file |
| `functions/shared/rolePolicy.mjs` | the administrator's own functions: `setCoordinator` added |
| `tests/platform/rolePolicy.test.mjs` | 35 to 36 |
| `tests/platform/districtRequestCoverage.test.mjs` | functions and wrapped, 262 to 263; one name |
| `tests/platform/districtSignInClaims.test.mjs` | calls that write labels, 11 to 12; those that clear them, 2 to 3 |
| `tests/platform/districtStamping.test.mjs`, `districtStampStoredUnmerged.test.mjs`, `callableIsolationCoverage.test.mjs`, `districtRequest.test.mjs`, `tenancy/tenancyInventory.mjs` | one entry more in each; no count |
| `tests/integration/callableIsolation/` | one case; the switch stood in as on in the runner; one row in each of the two expected files, measured |
| `docs/plans/2026-12-11-touched-before-refusing.md` | functions 178 to 179; refused calls 745 to 751 (572 to 577 for who the caller is, 173 to 174 by relationship); one row |

## 06: the administrator's box "Coordinators", off

In Administration's Sign-in Access, under the teachers, for today's administrator only: who is a coordinator, giving the role, taking it away. Behind `COORDINATOR_SCREENS` (`src/platform/admin/coordinatorSwitch.js`, a build constant), off: the built site is the base's byte for byte. Pictures with both switches on, on the sealed rig, made-up people: [1366 by 768](../pictures/coordinators-box-1366.png), [390 by 844](../pictures/coordinators-box-390.png).

- **One new server function,** `listCoordinators`: today's administrator only, their own district only, and one record of no open district is left out without failing the list; it writes nothing. Refused while `COORDINATOR_SWITCHES.giveRole` is off. It keeps `listSignInAccess` as it is.
- **Order of the switches:** `giveRole` first (it needs 03, 04 and the database rules' `rulesUntil`), then this one, and only once a coordinator has a page to see: the box says what a coordinator sees.
- With 03 under 05, the tree after 06 is `4db7df4c4855`.
- **It moves the same shared counts again** (joins): functions and wrapped, 263 to 264; the administrator's own, 36 to 37; driven functions 179 to 180, refused calls 751 to 756 (577 to 582 for who the caller is); one name in `tenancyInventory.mjs`; one case and one row in the isolation tables; one import and one constant in `vite.config.js`; one row in the every-switch-off table, after `COORDINATOR_SWITCHES.giveRole`.

The first 06 (`c6109b2e2740`) is withdrawn.

**05 as first cut (`79bdcc80551d`) is withdrawn:** its audit wanted changes, detail with the owner.

# The first cut, on `ad2e1ba37` (kept for reference; do not apply)

Design: `docs/plans/2026-12-29-coordinator-role.md` on `claude/lane-company-sign-in-design`. Cut on `ad2e1ba37` (the tip of `claude/lane-after-release-set`, tree `e0e6a530627c`). Apply in order with `git apply --index`. Hashes: `SHA256SUMS`.

| Patch | Tree after | What it is |
|---|---|---|
| `01-THE-ROLE-AS-RULES` | `1127645667e7` | `functions/shared/coordinatorRole.mjs`: the role and its guards as pure rules. The switch `COORDINATOR_SWITCHES.giveRole` is off. No code loads it. |
| `02-A-SIGN-IN-HELD-TO-A-SHORT-LIST` | `a1bb25f9e97b` | `functions/lib/narrowSignIn.js`: a sign-in that may ask only a short list of functions. No code loads it. The company's visit (track 3) is to be its second kind. |
| `05-GIVING-THE-ROLE` | on 02: `92b355c33f7d` | One new server function, `setCoordinator` (new file `functions/coordinatorFunctions.js`): today's administrator gives or takes the role. Refused while the switch is off. It needs 01 and 02 only. |
| `03-THE-HOOK` | on 02: `84d152cac5a9` | `functions/lib/districtRequest.js`, `withCallerDistrict` only: asks 02 before a function starts. **WAITS for the integrator's go-ahead by file: do not apply before it.** |

05 goes on 02 with or without 03 (with 03 under it, the tree after is `c2fe537b7f5c`). 04, the sign-in, is not here: it changes `functions/accountsFunctions.js`, stands on 03 and 05, and waits for the integrator.

**Replaced:** the 03 first put here, sha256 `bede67e5d090` (tree `3c73d1b543bc`), is withdrawn. The new one differs only by a name used in its test, changed for track 3.

## What 05 moves in lists and counts every lane shares (joins)

| File | Moves |
|---|---|
| `functions/index.js` | one line more: loads the new file |
| `functions/shared/rolePolicy.mjs` | the administrator's own functions: `setCoordinator` added |
| `tests/platform/rolePolicy.test.mjs` | 35 to 36 |
| `tests/platform/districtRequestCoverage.test.mjs` | functions and wrapped, 260 to 261; one name |
| `tests/platform/districtSignInClaims.test.mjs` | calls that write labels, 11 to 12; those that clear them, 2 to 3 |
| `tests/platform/districtStamping.test.mjs`, `districtStampStoredUnmerged.test.mjs`, `callableIsolationCoverage.test.mjs`, `districtRequest.test.mjs`, `tenancy/tenancyInventory.mjs` | one entry more in each; no count |
| `tests/integration/callableIsolation/` | one case; the switch stood in as on in the runner; one row in each of the two expected files, measured, not typed |
| `docs/plans/2026-12-11-touched-before-refusing.md` | functions 177 to 178; refused calls 739 to 745 (571 to 576 for who the caller is, 168 to 169 by relationship); one row |

## On a later tip of the line

Cut and tested on `ad2e1ba37` only. On `73b01bb66e4b`, 01 clashes on one row (the last of the table in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`) and 03 on its record in `docs/plans/switch-ledger/functions/lib/districtRequest.js.json`: both joined by hand. The set was not built or tested there.

One new server function (`setCoordinator`), which writes `teacherDirectory`, `adminAuditLog` and the person's sign-in account; no trigger and no rule. No file under `src/` is changed. What ran, and what did not: `docs/handoffs/lanes/coordinator-reports-design.md`.
