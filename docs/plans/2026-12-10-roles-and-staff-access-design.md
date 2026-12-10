# Roles, and how platform staff enter a district (priorities item 17)

**Date:** 2026-12-10
**Status:** design, **decided by the lead, 2026-12-10**: the order (0) to (6) and the six decisions below. Nothing here is built. **Nothing changes for the current district's one administrator until the company-owned account exists** (decision log section 7, page item 13).
**Decided already, not reopened here:** the owner's answers of 2026-12-10: the platform's master account becomes company-owned with a hardware key before any second district (Q1); no standing staff access: a logged, time-limited entry into one district, visible to that district's admin, and a district may require its approval for each entry (`staffAccess.mode`: `audited` or `approvalRequired`, in the district's record) (Q4); several admins per district, who may appoint others in their own district, no campus admin in version 1 (Q6); the platform edits connectors, capabilities and switches, a district's admin edits its policy settings and nothing else (D7). From the rules work: no identity in the rules reads every district; the administrator is checked like anyone else, with the entered district on the sign-in.
**Reads with:** `functions/shared/rolePolicy.mjs`, `functions/functionsCommon.js` (`requireRootAdmin`), the claims design (`2026-12-10-district-claims-design.md`, `signInClaims`), the rules change worklist (`2026-12-10-rules-change-worklist.md`), the privacy lane's sorted permissions (`2026-12-10-rules-permissions-sorted.md`), the server-enforcement design and `functions/lib/districtRequest.js` (the request context), `functions/shared/districtRecord.mjs` (`staffAccess`).

## Decided by the lead, 2026-12-10

| # | Decision | Reason | The option not taken, and its cost |
| --- | --- | --- | --- |
| R1 | **Option B: a short-lived sign-in for the tab that asked**, carrying `district`, `districtEntryUntil` and `districtAdmin`, **not** `platformAdmin`; the expiry read in the rules' `callerDistrict()` and the server's `callerDistrictId`, so an entry ends by itself. **The rules draft on `claude/lane-rules-matrix` must then read the expiry inside `callerDistrict()` (one line), and its 25 administrator-only district checks fall away.** The lead tells that lane when this is built, not before | One district, one tab; the account's own labels never carry a district | A: every session of the account enters, and `resolveSignedInRole` must know about entries. C: the rules cannot read it without a lookup per request |
| R2 | **An entry's length (2 hours) and an approval's window (1 hour) are platform settings.** A district may later set **shorter** ones in its record, never longer | The platform guarantees an upper bound; a district can only tighten it | Per district from the start: a district could lengthen staff access |
| R3 | **`setFamilyMessagingMode` and `setTeamsNoticeSwitch` are the platform's tier**, done inside an entry | Switches are the platform's (D7) | The district admin's: a district could start sending through an outside system without the platform |
| R4 | **`permanentlyDeleteStudent` stays as today through this work.** Whether a second admin must approve a permanent deletion is the owner's (a rule about deleting a student's records) | | |
| R5 | **Step 0 adds the two switch callables to `ADMIN_ONLY_OPERATIONS`, with a test that every callable that calls `requireRootAdmin` is on the list**, found by reading the code, so the list cannot fall behind again | Today two such callables are missing from it | |
| R6 | **`staffEntries` is a district's collection**: stamped, server-only, in that district's export, deleted with it. The record of who entered a district belongs to that district; the platform's own trace is the server log | The district is the party with the right to see who entered | The platform's: a district's export would not say who entered it |

## The question

Today one account administers everything: the platform (releases, the question bank, health, the pre-production reset) and the one district (its teachers, rosters, accounts and audit log). It is a district's own Google account, recognised by one email written in the code. With a second district that is wrong twice: a customer's IT department controls the platform's master key, and one account sees every district's students all the time. How do roles split into the platform's administrators and each district's admins, and how does a platform administrator enter one district, for a while, with that district able to see it?

## 1. Today (measured at `303c6ee5`, the spine on 2026-12-10, two ways)

**How it was counted.** Method 1, text: whole words in tracked `.js`/`.mjs`/`.cjs`/`.jsx` under `functions/` and `src/`, comment lines removed, calls counted as `name(` with definitions excluded. Method 2, a syntax tree of every file: call expressions by callee name, and identifiers and property names. **They agree** on every row below; where a first text count differed it is explained.

**Where the administrator is recognised.**

| What | Count (both methods) | Files |
| --- | ---: | --- |
| `ROOT_ADMIN_EMAIL`, the administrator's address written in code | 20 uses | 8: `shared/rolePolicy.mjs` (the definition), `shared/rolePolicyIdentity.cjs` (its CommonJS twin), `lib/auth.js`, `functionsCommon.js`, `accountsFunctions.js`, `mathPathFunctions.js`, `lib/retroactiveAccommodation.js`, and one browser file, `src/components/teacher/PathCoverageAudit.jsx` |
| `requireRootAdmin(request)`, the server's gate | 31 calls | 6 (the text's first count, 38 lines in 7 files, included the definition, the export list and imports) |
| `isRootAdminEmail(…)`, "is this caller the administrator" inside other functions | 56 calls | 18 |
| `isRootAdmin(…)` / `authorizeRootAdmin(…)` (the pure predicates) | 2 / 2 | 1 / 2 |
| the `rootAdmin` claim read on the server (`.rootAdmin`) | 15 | 7 |
| the browser's administrator flag (`isRootAdmin`, from the claims in `src/auth/AuthProvider.jsx`) and its relatives | 121 names in code | 32 browser files (text: 124; the three more are the string value `'rootAdmin'`, an access level, which the tree counts as a string) |
| `rootAdmin()` in `firestore.rules` | 97 uses | the rules' helper (`firestore.rules:17`): role `teacher`, claims `admin` and `rootAdmin`. **No email check in the rules**: the server's predicate checks the email; the rules trust the claims the server issued |

The claims are issued in one place: `resolveSignedInRole` gives the administrator's email `{ role: "teacher", admin: true, rootAdmin: true }` (`accountsFunctions.js`), and the teacher directory lists that account with `accessLevel: "rootAdmin"`.

**In the rules.** The privacy lane's table: `rootAdmin()` is a branch of **94 permissions** (78 where the only other branch is an owner, 9 administrator-only, 4 that also have a whole-role branch, 3 an absent-record branch). The rules change worklist: of the allow statements that need a district check on the rule itself, **25 need it only because of the administrator's branch** (it sees no record, so it lets another district's administrator in). How the administrator enters a district decides whether those 25 carry the check or the entry does (section 3 answers: the entry does, and the 25 then need none of their own).

**The 31 administrator-only callables, sorted** (by the tenancy inventory's own classification of each function):

| The platform's own (8) | A district's (23) |
| --- | --- |
| the question bank: `seedPathQuestionBank`, `initializeStarterPathQuestionBank`, `refreshBuiltInCoursePathBank`, `refreshReleasedAsvabPathBank`, `refreshReleasedCcmrPathBanks`, `rebuildPathCoverage`, `getPathRuntimeStatus`; health: `managePlatformHealthReporting` | **people and classes:** `createStudentAccount`, `setStudentClass`, `setStudentAccountStatus`, `combineStudentAccounts`, `permanentlyDeleteStudent`, `assignStudentToTeacher`, `setTeacherAccess`, `setAssignmentRepairerAccess`, `saveClass`, `setClassStatus`; **its audit log:** `listAdminAuditLog`; **its switches' modes:** `setFamilyMessagingMode`, `setTeamsNoticeSwitch`; **one-time migrations and switches over its data:** `migrateClassesFromPeriods`, `backfillRecordAuthorization`, `migrateAssignmentPrivacy`, `migrateStudentAssignmentOverrides`, `setAssignmentOverrideStorage`, `setAssignmentReadScope`; **support tools on its data:** `diagnosePathSkill`, `assignmentAiSelfTest`; **the pre-production reset:** `resetPreproductionTestData`, `lockPreproductionResetForProduction` |

`rolePolicy.mjs` lists 29 of them as `ADMIN_ONLY_OPERATIONS`; the other two (`setFamilyMessagingMode`, `setTeamsNoticeSwitch`) call `requireRootAdmin` without being on that list.

**The administration screens** (`/teacher/admin/<tab>`, `TEACHER_ADMIN_TABS` in `src/app/routes/appUrl.js`): `classes` and `accounts` (a district's: `ClassesAdmin.jsx`, `SignInAccess.jsx`, `CombineAccountsDialog.jsx`), `ai` (`AssignmentAiHealth.jsx`), `coverage` (the question bank's coverage) and `reset` (`PreproductionReset.jsx`), plus `PlatformHealth.jsx`. Beyond the admin tabs, the 32 browser files with the administrator flag mostly use it for "sees every class of the school": the roster, the gradebook, Grade Export, the student page, test cycles.

## 2. The claims

| Claim | Who | Meaning | Through the transition |
| --- | --- | --- | --- |
| `platformAdmin: true` | an account on the platform's allow-list | may use the platform's own screens and callables; **sees no district** unless it has entered one (section 3) | new |
| `districtAdmin: true` (with `district`) | a district's admins, from their staff record (`teacherDirectory`, a `roles` list) | everything a district's administration does, in their own district only | new |
| `admin`, `rootAdmin` | the current administrator's account only | today's meaning: everything | **kept** until the last step, so the rules and the browser of the release before keep working; issued to nobody else |
| `district` | everyone who belongs to a district (the claims design) | the district they belong to, or have entered | the claims design, switch off |

- **All of them go through `signInClaims`** (the claims design: the one function every sign-in path's claims pass through). It gains the two new claims, read from the account's own record (the staff record's `roles`) and from the allow-list, never from the browser. Its rule that a sign-in never moves an account between districts stays; entering a district is a separate path (section 3), not a sign-in.
- **The allow-list replaces the constant.** `ROOT_ADMIN_EMAIL` becomes `PLATFORM_ADMIN_EMAILS` in `rolePolicy.mjs` and its CommonJS twin, held equal by the test that already holds the two copies equal (`tests/platform/adminAuthority.test.mjs`). Not an environment variable (the module's own reason: unsetting it would strand the platform). On the day it ships it holds the current address only, so nothing changes; the company account is added when the owner has created it (Q1), and the current address leaves it then (Q1: it becomes an ordinary admin of its own district).
- **The server's predicate keeps its email check**: the claims are necessary and the allow-listed email is sufficient, as `isRootAdmin` says today. `isPlatformAdmin(auth)` and `isDistrictAdmin(auth, district)` sit beside it in `rolePolicy.mjs`.
- **The rules** gain `platformAdmin()` and `districtAdmin()` helpers reading the claims, as `rootAdmin()` does.

## 3. Entering a district

**One callable, `enterDistrict({ district, reason })`.** The only way a platform administrator reaches a district's data.

1. **Checks:** the caller is a platform administrator (claims and the allow-listed email); a hardware-key sign-in is the owner's account setting, not something a callable can check, so it is not claimed here; the district exists and is `active` or `suspended` (support for a district whose contract has ended is the export and purge runbook, not an entry); a reason is given (free text, shown to the district).
2. **`approvalRequired`:** the callable does not enter. It writes a request to the district (a pending entry in its audit log and a notice to its admins) and answers "waiting". A district admin approves or refuses in their own screen (a callable of the district admin's); approval is good for one entry, starting within a set time (an hour), and the administrator calls `enterDistrict` again.
3. **Writes, before anything else:** one line in **that district's** audit log (`adminAuditLog`, stamped with the district): who, when, the reason, until when, and, under `approvalRequired`, which admin approved. And one record of the entry (`staffEntries/{id}`), so who is in which district now can be listed and an entry ended early. **`staffEntries` is the district's collection** (R6): stamped, server-only (`if false`), in the district's export and deleted with it; its inventory note: "Each time platform staff entered this district: who, when, why, until when, and who approved. The platform's own trace is its server log." The platform administrator lists open entries across districts through a platform callable, as the server-only reader of each district's entries.
4. **Answers with a sign-in for this entry** (the mechanism is the choice below): the administrator's claims with `district` set to the entered district and `districtEntryUntil` set to the end (two hours, a platform setting), and without `platformAdmin` (inside a district the administrator is checked like anyone else, as a district admin of that district).
5. **Ends by itself:** after `districtEntryUntil`, the rules and the server both read the sign-in as having **no district** (one line each: the rules' `callerDistrict()` returns empty when the entry has ended; the server's `callerDistrictId` the same). Nothing has to run for it to end. Ending early: "leave district" in the screen, or the district admin's "end this entry", which revokes the administrator's sessions (the existing `revokeRefreshTokens`) and writes the end to the audit log.
6. **A district admin sees:** in their administration screen, a list of entries into their district, from their own audit log: who, when, why, until when, and who approved; and a notice while an entry is open.

**How the entered district reaches the sign-in: three options.**

| | Option | The rules (read only the token) | The server's request context (`districtRequest.js`) | Against |
| --- | --- | --- | --- | --- |
| A | **Re-issue the administrator's account claims** with `district` and `districtEntryUntil`; the browser refreshes its token | Read the claims; `request.time` against `districtEntryUntil` ends it | `withCallerDistrict` reads the claim, as for anyone | The account's claims change, so **every** session of the account (another tab, another device) enters too. `resolveSignedInRole` rewrites a teacher's claims at every start of the app, so it must learn to keep an open entry, which needs the entry record on every app start. |
| B | **A short-lived sign-in for this entry**: the callable mints a custom token for the same account with the entry's claims; the browser signs in with it in that tab (recommended) | Read the claims; the same expiry line | The same: the request carries the claim | A session started from a custom token keeps that token's claims for its life (measured for the claims design in the emulator: "the token wins for as long as that session lasts"), so the expiry must be a claim both sides check, which it is. Ending early needs a session revocation. |
| C | **A session record the request context reads** (`staffEntries/{uid}`) | **The rules cannot read it without a lookup on every request**, against their cap of ten; the rules design says rules read only the token | One read per request to find the district | Every request of the administrator costs a read; the rules side does not work. |

**Recommendation: B.** The entry lives in the one tab that asked for it; the administrator's other sessions stay in no district, which is the safe default (section 4). The account's own claims never carry a district, so `signInClaims` and `resolveSignedInRole` are untouched, and the claims design's rule "a sign-in never moves an account between districts" holds. The rules need one change (the expiry inside `callerDistrict()`), not one per permission: **the 25 statements that needed a district check only because of the administrator's branch need none**, because the administrator is no longer a branch: inside a district they are a district admin like any other, checked by the same district check every other permission gets.

**What happens to the 94 permissions with an administrator branch:** `rootAdmin()` is replaced by `districtAdmin()` where the permission is a district's (an entered administrator holds `districtAdmin` for the entered district only), and by `platformAdmin()` where it is the platform's own. The district check the rules change adds to every district permission then covers the administrator too.

## 4. In no district

A platform administrator's ordinary sign-in carries `platformAdmin` and **no** `district`. It can:

- use the platform's own screens and the 8 platform callables (the question bank, coverage, health, releases, the build information);
- list the districts and their records (the platform's tier of D7: connectors, capabilities, switches), and edit them;
- list open staff entries (each in its district's `staffEntries`, read by the server for the platform screen);
- call `enterDistrict`.

It cannot read or change any district's people, classes, grades or settings: the rules' district check refuses a sign-in with no district everywhere a district is asked for (`callerDistrict()` is empty), and the server's guard refuses a request with no district on a district's records. The pre-production reset and the one-time migrations run inside an entry, because they act on a district's data.

## 5. The order, so nothing changes for the current administrator until the company account exists

| Step | What | Visible | Writes to production | Needs |
| --- | --- | --- | --- | --- |
| 0 | **The smallest first step:** the allow-list beside the constant, holding the one current address; `isPlatformAdmin` and `isDistrictAdmin` as pure predicates with tests; the two-copy test extended; the two switch callables added to `ADMIN_ONLY_OPERATIONS` with a test, found by reading the code, that every callable calling `requireRootAdmin` is on the list (R5) | No | No | The lead |
| 1 | `signInClaims` issues `platformAdmin` (from the allow-list) and `districtAdmin` (from a staff record's `roles`) **beside** `admin`/`rootAdmin`, behind the claims switch | No: the same account, more labels | Account labels, at sign-in, once the switch is on | The owner (the claims switch) |
| 2 | The server's gates accept either: `requireRootAdmin` becomes "platform administrator, or the district's admin for a district operation", each callable named by the table in section 1. For the current administrator every gate answers as today | No | No | The lead; the four shards |
| 3 | `enterDistrict` and its audit line, the entry's expiry in `callerDistrict()` (rules) and `callerDistrictId` (server), the district admin's list of entries. **Not used by anyone yet**: the current administrator still holds `rootAdmin` | No | A rules deploy | The lead |
| 4 | **The owner creates the company account** (Q1) and adds it to the allow-list | No | No | **The owner** |
| 5 | The company account uses the platform screens and enters the current district to support it. The current account becomes `districtAdmin` of its district (Q1); its `admin`/`rootAdmin` are withdrawn | **The current administrator** sees the platform's tabs leave their administration screen (they move to the company account). Everything of their district stays | Account labels | **The owner's go-ahead** |
| 6 | `rootAdmin()` and `admin` leave the rules and the code | No | A rules deploy | The lead, after a release cycle |

Steps 0 to 3 change nothing anyone sees. Step 5 is the first visible change, and it is the owner's own account.

## 6. A district's own admin on day one

**May do** (the 23 district callables, sorted):

| | Callables |
| --- | --- |
| **Yes, in their own district** (Q6) | `createStudentAccount`, `setStudentClass`, `setStudentAccountStatus`, `combineStudentAccounts`, `assignStudentToTeacher`, `saveClass`, `setClassStatus`, `setTeacherAccess` (appointing teachers **and other admins**, each written to the audit log, Q6), `setAssignmentRepairerAccess`, `listAdminAuditLog` (their own district's), and the policy settings of D7 (the settings design: `districts/{id}/settings/policy`) |
| **Yes, as today** (R4) | `permanentlyDeleteStudent`: it destroys a student's history. It keeps today's dry run and confirmation through this work; whether a second admin must approve is the owner's (below) |
| **No: the platform's tier (D7, R3)** | `setFamilyMessagingMode`, `setTeamsNoticeSwitch` (switches over outside systems), the one-time migrations and storage switches (`migrateClassesFromPeriods`, `backfillRecordAuthorization`, `migrateAssignmentPrivacy`, `migrateStudentAssignmentOverrides`, `setAssignmentOverrideStorage`, `setAssignmentReadScope`), the support tools (`diagnosePathSkill`, `assignmentAiSelfTest`), and the pre-production reset: platform staff do these inside an entry |

**Screens that need splitting:**

- **The administration tabs:** `classes` and `accounts` stay for a district admin; `ai`, `coverage` and `reset` move to the platform administrator's own screen (with `PlatformHealth`), which a district admin never sees.
- **`SignInAccess.jsx`** (accounts): its root-administrator-only sections (combine, delete, the teacher list with "Root admin") become district-admin sections; the "Root admin" pill becomes "District admin"; the warning that "the session does not carry the root-admin claim" is reworded for either role.
- **The 32 browser files using the administrator flag** for "sees every class": the flag becomes "sees every class **of their district**", which is `districtAdmin`; an entered platform administrator has it too. A mechanical rename once the claim exists, but these files are pinned by tests that read their text, so it is slow work (the playbook in `docs/handoffs/SOURCE_CONTRACT_PLAYBOOK.md`).
- **New:** the district admin's list of staff entries, and (under `approvalRequired`) its approve/refuse.

## Costs

- **Build:** step 0 a day (extend `adminAuthority.test.mjs`); step 1 two days (the claims switch exists); step 2 about four days (31 gates and 56 email checks, each moved onto a predicate, mostly tests); step 3 about a week (the callable, the approval flow, the rules line with emulator cases, the district admin's list); the screens a week or more, slow because of the source-reading tests.
- **Running:** an entry is one audit write, one record and one token; nothing per request.
- **Risk:** a gate moved wrongly makes a district admin able to do a platform thing. Held by `rolePolicy`'s negative tests (they already prove a teacher cannot do an administrator's thing) extended to "a district admin cannot do a platform thing, and cannot act on another district".

## If this is declined

- **A, re-issued account claims:** every session of the account enters at once, and `resolveSignedInRole` must learn about entries. Workable; broader than the owner's "one district at a time".
- **C, a session record:** the rules cannot use it without a lookup per request. Not recommended.
- **No entry at all (a standing platform-wide administrator):** the owner has decided against it (Q4).

---

## Questions for the lead

**Answered by the lead on 2026-12-10** (see "Decided by the lead" at the top): 1 B; 2 platform settings, a district may only shorten them; 3 the platform's; 4 as today, the second approval is the owner's; 5 yes, with a test; 6 a district's collection.

1. **B, a short-lived sign-in per entry**, with the expiry checked inside `callerDistrict()` and `callerDistrictId`, so the 25 administrator-only district checks are not needed. Agree?
2. **The length of an entry** (two hours suggested) and of an approval's window (an hour): a platform setting, or per district in its record beside `staffAccess.mode`?
3. **`setFamilyMessagingMode` and `setTeamsNoticeSwitch`**: the platform's tier (they turn on sending through an outside system) or the district admin's (the district decides when its families start getting texts)? I recommend the platform's for version 1, as D7 puts switches there.
4. **`permanentlyDeleteStudent` for a district admin:** as today (dry run, confirmation), or a second admin's approval from day one?
5. **The two callables not on `ADMIN_ONLY_OPERATIONS`** (`setFamilyMessagingMode`, `setTeamsNoticeSwitch`) are gated by `requireRootAdmin` all the same. Add them to the list in step 0 so the list is the whole truth?
6. **`staffEntries`** is a new platform collection naming districts and administrators (no student data). Agree it is the platform's in the inventory, with each entry also written to the district's own audit log?

## What stays the owner's

- **Creating the company account with a hardware key** (Q1, step 4), and choosing its domain. Recommendation: before any second district signs, as decided.
- **Step 5**: moving the platform's tabs to the company account and making the current account its district's admin. Recommendation: the day after the company account has entered the current district once and done one support task end to end.
- **The claims switch** (step 1), already the owner's under the claims design.
- **Whether a second admin must approve a permanent deletion of a student** (R4). Recommendation: yes for a district with more than one admin, once district admins exist: it destroys a child's history, and a second pair of eyes costs a minute; a district with one admin keeps today's dry run and confirmation.
- **Who the current district's other admins are**, once district admins exist (Q6 lets the district appoint them; the first is the owner's account).
