# Option A: the ordered work list

**Date:** 2026-12-17. **Lane:** roles and district administrators.
**The owner's choice:** "I choose option A" (2026-12-17, about 04:02 UTC, recorded on the decisions page).
**The plan it builds:** `docs/plans/2026-12-17-district-admin-build-plan.md` (section 3 for each item, section 6 for option A).
**Read for the dates:** on the spine at `ef9292cfa`,
- `2026-12-17-owner-steps-to-two-districts.md`;
- `2026-12-17-demo-district-before-january.md`;
- `2026-12-17-two-district-rules-deploy-and-what-is-live.md`;
- `2026-12-17-rules-promotion-slice-proposal.md`.

**Binding on every item:**
- No new server function. If one turns out to be needed, the lane stops and names it to the lead first.
- Every `functions/` and `src/` hunk is boxed in the switch ledger, behind a switch that is off.
- Nothing is added to the first load.
- Gates run in a separate worktree.
- One gated head per item, for the audit.
- Each item is built on this lane's branch and also cut alone on `main` (`dc69e97c5`) as `slice-patches/<X>.patch`, with its base, commit, tree and sha256.

## The items, in order

| # | Item | Files | Switch (off as shipped) | Tests | Slice patch on `main` | Depends on | Parallel with |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **A1** | **Step 1.** `PLATFORM_ADMIN_EMAILS` (never read by `isRootAdminEmail`), the predicates `isPlatformAdmin`, `isDistrictAdmin` (the label, never `callerDistrictId`) and `staffRolesOf`. `signInClaims` issues `platformAdmin` (and for that account no role, admin, rootAdmin or district) and `districtAdmin` (from the staff record's `roles`, only with the district label). `resolveSignedInRole` does not make a platform-list account a teacher. | `functions/shared/rolePolicy.mjs`, `rolePolicyIdentity.cjs`, `functions/shared/roleSwitches.mjs` (new, server-only), `functions/shared/districtTenancy.mjs`, `functions/accountsFunctions.js` (`resolveSignedInRole`), the ledger records and notes | `ROLE_SWITCHES.issueRoleClaims` | `rolePolicy.test.mjs` (negative cases), `adminAuthority.test.mjs` (two copies equal; `isRootAdminEmail` never reads the list), `districtSignInClaims.test.mjs` (off: the same object; on: the labels from the record only), a new test that `src/` never imports `roleSwitches.mjs`, the switch-ledger rows | **Yes**, `A1.patch` on `dc69e97c5` | nothing | R |
| **R** | **Slice R: the rules learn the district administrator.** `districtAdmin()` (label, non-empty district, entry not expired) on each of the 97 `rootAdmin()` lines, with the record's district compared inside that branch whatever the flag says. `platformAdmin()` (label plus a written address list, held equal to the code's) on the platform's own collections. | `firestore.rules` **and** `firestore.rules.district-draft` (both, while two exist: the promotion proposal, section 3), `tests/platform/districtRulesDraft.manifest.json`, `tests/rules/` new cases, both isolation tables, the permissions table | none: inert until someone holds the label, which nobody does before step 5 | Rules emulator: A's district administrator in A only; **B's district administrator against A's records, every cell refused**; no district label refused; expired entry refused; the company account sees only the platform's collections. Isolation tables regenerated three ways (absent, off, on), with no granted cell across districts | **Yes**, `R.patch` on `dc69e97c5` | the label names fixed by A1 (they are written in the plan, so R can be built at the same time) | A1, then A2, A3 |
| **A2** | **Step 2.** Three gates in place of `requireRootAdmin` (named lists of 13, 11 and 14); the no-district set and its test; `platformAuditLog` (platform, server-only, its block in both rules files) for the five platform callables that log today; the 52 address checks and `repairAuthority` as "a district administrator of this record's district"; `requireTeacher`'s "or the administrator" branches gain the district administrator; `setTeacherAccess` learns `roles: ['districtAdmin']`. Off: every gate decides as today, with today's messages. | `functions/functionsCommon.js`, the 7 modules with the gate, the 13 server files with an address check, `functions/lib/fullAssignmentRepair.js`, `functions/shared/rolePolicy.mjs`, the tenancy inventory, both rules files (one server-only block) | `ROLE_SWITCHES.districtAdminGates` | the R5 test extended to three lists; a syntax-tree test pinning every label read and address call; the no-district test; `wrappedFunctionsProof`; negative cases; `test:callable-boundaries:emulator` off and on | **Yes**, `A2.patch` stacked on `A1.patch`. It may be split, if the audit prefers, into A2a (gates, lists, no-district set, the platform log) and A2b (the 52 checks, `repairAuthority`, `setTeacherAccess`) | A1 | R, A3, A4 |
| **A3** | **Step 5's browser change.** The screens read `districtAdmin` beside `isRootAdmin`; the platform's tabs (`coverage`, Platform Health) show for `platformAdmin`, loaded on demand; the 5 browser address checks; the 32 files by the playbook. | `src/auth/AuthProvider.jsx`, `src/app/routes/appUrl.js`, the 32 files of section 1, one lazily loaded module | a browser constant, `ROLE_SCREENS.readDistrictAdmin` (off: the screens read exactly today's flag) | source contracts rewritten against behaviour and mutation-checked; first load measured after `npm run build`, with no growth; a district administrator never sees the platform's tabs | **Yes**, `A3.patch` stacked on `A1.patch` | A1 (label names) | R, A2, A4 |
| **A4** | **The two operator scripts** (not server functions). (1) `scripts/set-district-admin.mjs`: adds or removes `districtAdmin` in a staff record's `roles`. It refuses an address on the platform list, refuses to remove a district's last administrator, and writes a line in that district's `adminAuditLog`. (2) `scripts/set-district-messaging-switches.mjs`: turns `setFamilyMessagingMode` and `setTeamsNoticeSwitch` for one district through the same library calls the two callables make (`familyOutbox.saveMessagingSettings`, `noticeOutbox.setTeamsNoticeSwitch`), with a line in that district's log. Both: dry run by default, a plan fingerprint, `--execute` with the project typed back, a receipt, opened only through `scripts/lib/districtDataCli.mjs`. | `scripts/` (2 new), `scripts/lib/` helpers, `tests/tools/` or `tests/platform/` | each refuses while its switch is off (`issueRoleClaims` for (1); (2) has no switch of its own, as it changes nothing the callables could not) | dry run writes nothing; refusals (platform address, the last administrator, another district, a missing fingerprint); the receipt; an emulator run of both | **Yes**, `A4.patch` stacked on `A1.patch` | A1 (`staffRolesOf`, `ROLE_SWITCHES`) | R, A2, A3 |
| A5 | Step 4's one line: the company address on `PLATFORM_ADMIN_EMAILS`, and on the rules' copy | the list's two copies, the rules' list | none | the copies-equal tests | Yes, when the owner has the account | the owner's account (by about 12 January), A1, R | — |

## Where slice R goes, given the promotion slice

- **R goes to `main` in both rules files** (`firestore.rules` and `firestore.rules.district-draft`), by the promotion proposal's own rule: "while two files exist, a change goes into both in one pull request".
- **R should be on `main` before the promotion slice is cut,** so the promotion copies a draft that already has it. The promotion merges on Monday 11 January, the day before its own flag-off deploy, so R then reaches production in the owner's January step 6 deploy, with no deploy of its own.
- **If the promotion is cut first,** whichever of the two reaches `main` later is re-cut on the earlier one (the proposal's section 1a), and R then changes one file.
- **Either way, R must be live before step 5** (the week of 19 January). R is inert until someone holds `districtAdmin`, so its earlier arrival in `firestore.rules` changes no decision.

## The other dependencies

- **January steps:** A2's no-district set matters once `claimRequired` is on (January step 7, the week of 19 January). Step 5 needs January step 4 (line 3 READY), because R refuses a district administrator any record without a district.
- **Slice N:** no item depends on it. A3 must not collide with N's browser files. If both touch a file, the later one is re-cut.
- **The promotion slice:** R, as above.

## Dates (option A)

| When | What |
| --- | --- |
| 17 to 23 December | A1 and R built; then A2, A3 and A4 at the same time |
| By about 5 January | All five gated and read by the audit |
| By about 8 January | R on `main` (the owner's yes to open and merge), before the promotion slice is cut or re-cut |
| Week of 12 January | The rules deploy (January step 6) carries R; the company account (A5) |
| Week of 19 January | A1, A2 and A3 released with their switches on, then step 5 (5a to 5c) |
| Week of 26 January | The second district |

**There is no slack.** The holidays slow the owner's yeses, not the building.

## Started

**A1 first** (it depends on nothing). R comes next, in parallel where the session allows.

---

## The audit's rulings on this list (lead, 2026-12-17), and how each is met

1. **Today's administrator is never refused after R.** Every helper is `rootAdmin() || <the new check>`:
   - `adminHere() = rootAdmin() || districtAdminOfThisRecord()`;
   - `adminOfParent(p) = rootAdmin() || (districtAdmin() && get(p).data.get('district', '') == callerDistrict())`;
   - `platformAdminHere() = rootAdmin() || platformAdmin()`.

   Removing `rootAdmin()` is step 6, after step 5. Seven owner-tied creates and a roster row's creator keep `rootAdmin()` alone (the rules lane's rule of 2026-12-13).
2. **R only adds rows to the isolation tables.** The matrix's existing "administrator" person keeps today's claims, with no `districtAdmin` label: it carried the label before the label meant anything. A new person, "districtAdministrator" (the label, plus each column's district), carries the cells that open. Its district-B cells are all refused. The gate: the three tables differ from `main`'s by added rows only.
3. **R rides the next release of anything once it is on `main`,** because the release tool deploys `firestore.rules` whenever it changed. So R merges the day before a planned release. That is best the day before the promotion slice's own deploy (Monday 11 January), or as part of the promotion.
4. **Counts.**
   - `rootAdmin()` appears on 97 lines of `firestore.rules` and 98 of the draft, counting each definition. 96 and 97 of them are uses.
   - `districtAdmin()` checks the label first, so a sign-in without it never reaches the parent read in `adminOfParent`.
5. **Script 2 is drawn on paper below,** before it is built.
6. **The order, and files shared with others.**
   - A2a is **stacked on R**, not given its rules block in R. A2a's `platformAuditLog` rules block, its isolation-table rows and its permissions row are all regenerated from one rules text, so one order avoids two slices regenerating the same tables.
   - **A3 shares two files with slice N** (#805): `src/App.jsx` and `src/platform/teacher/teacherClassControls.js`. Whichever reaches `main` second is re-cut on the first.
   - **A5** changes the rules' platform list:
     - if the owner's account exists by about 8 January, A5 merges before the January step 6 deploy and rides it;
     - otherwise it is a second rules deploy, outside class hours, before step 5.
7. **A2 is split** into A2a (gates, lists, no-district set, the platform's log and stamp) and A2b (the 52 address checks, `repairAuthority`, `setTeacherAccess`).

**From the audit's read of A1 (row `e2128ea72`):** a staff entry's sign-in must ALWAYS carry `districtEntryUntil`. An entry sign-in without it never expires, so step 3's tests must hold that every minted entry has it.

## A4 script 2, on paper (not built): a district's two messaging switches

**Revised after the audit's read (row `76a50a6f6`, TAKE WITH CHANGES):**
- the way back never deletes a copy;
- TEAMS `on` and family `test` count as reaching real families;
- the named district is stamped explicitly;
- the current district is resolved, compared with `--district` and printed.

Still paper only: nothing is built without the lead's go.

**What it is:** `scripts/set-district-messaging-switches.mjs`. It sets, for ONE named district:
- family messaging (`off`, `test` with named test students, or `live`);
- the TEAMS failure-notices switch (`on` or `off`).

It is the platform's tier (R3), run by staff from the company account on the district's written request, while staff cannot enter districts through the app (option A).

**Why the callables' library cannot simply be called from a script.**
- The two callables write through `setSharedSetting`. That asks `requestDistrict()` for the district, and from a script there is no request, so it means the one current district.
- With `dualWriteDistrictSettings` on, every write goes to **both** the district's own copy and the shared document. So writing district B's setting that way would also overwrite the shared document, which district A reads wherever it has no copy of its own.
- And `live` family messaging texts real phones.

**What it does:**

| | |
| --- | --- |
| **Inputs** | `--project`, `--district <id>` (required; never defaulted), `--family-messaging off\|test\|live` with `--test-students <ids>` for `test`, `--teams-notices on\|off`. Dry run by default. |
| **Opens** | Only `scripts/lib/districtDataCli.mjs` `openDatabase`, which checks the project first. |
| **Refuses** | (0) on the current-district path, the district this code resolves as current must equal `--district`, and the plan prints it. Nothing is left to "no request means the current district". (1) the district has no record, its record is invalid, or its status is `ended`. (2) **The callables' own check** (`requireDistrictFeature`), done for the named district from its record: family messaging needs `features.familyMessaging` on, TEAMS notices `features.failureNotices`. (3) **Where it would write:** a district other than the current one is refused unless BOTH `readDistrictSettings` and `dualWriteDistrictSettings` are on in the code it runs from, because only then does that district read its own copy. (4) `test` with a student whose roster record is not of the named district. (5) anything that reaches real families, for a district whose status is `setup`: family messaging `live` or `test` (`test` texts the listed students' real phones), and TEAMS notices `on` (it emails real parents; it has no test mode). (6) Any missing confirmation. |
| **Writes** | **The current district:** exactly what the callable writes today, through the library's own function, for the same result. **Any other district:** ONLY that district's own settings copy, at the path the shared-settings module gives for it. **Never the shared document.** The copy and the audit line are stamped with the **named** district explicitly, never through `districtStampFor()`, which from a script is the current district. The value is built by the library's own validation, split out as a pure function (a small change to `familyMessageOutbox.js` and `teamsNoticeOutbox.js`, box (c), held by their tests), so the script and the callable cannot disagree. Plus one line in that district's `adminAuditLog`, stamped with the named district explicitly, naming the operator. **Note:** `listAdminAuditLog` has no district filter today, so the first district's administrator would see this line until it gains one (A2b, or the server enforcement). |
| **Dry run** | Prints the district, its status and features, the two switches **as this checkout's code has them (not necessarily the deployed code's; it says so)**, the **effective** value the district reads now (its own copy, or the shared document it falls back to when it has none), the value stored now in the district's copy (and the shared document, for information), exactly what would be written and where, and a plan fingerprint. Writes nothing. |
| **Run** | `--execute --confirm-project <id> --plan <fingerprint> --operator "<name>" --out <new folder> --i-understand-this-writes`, plus, for anything that reaches real families (family `live` or `test`, TEAMS notices `on`), `--i-understand-this-reaches-real-families`. A receipt holds what was there before. |
| **Way back** | `--turn-back --receipt <file>` restores the district copy as the receipt says. **It never deletes a district's copy:** with `readDistrictSettings` on, a district with no copy reads the shared document, which may say live. Where there was no copy before, it writes an explicit `off` copy. It refuses if the copy has changed since. |
| **Tests (emulator)** | **The audit's "What its test must hold", verbatim:** (1) a second district's run: every write recorded, and none is the shared document or another district's copy; shared and A's copy byte-identical (they have this); (2) B's copy and log line carry district B; (3) refusal with either settings switch off, each alone; (4) refusal for feature off, and for `setup` with live, test and TEAMS on; (5) the way back never leaves the district reading a more permissive value than before the run; (6) the pure validation gives the callable's value for the same input, bad input included; (7) a dry run writes nothing, the log line included; (8) the current district's run equals the callable's writes with dualWrite off and on. **Also:** each refusal. A second district's run leaves the shared document **byte-identical**, and district A's copy too. Its feature off refuses. The current district's run equals the callable's write. A dry run writes nothing. The way back. |

**New server function: none.**
