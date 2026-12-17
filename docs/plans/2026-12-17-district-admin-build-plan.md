# District administrators: the build plan, for the owner's review

**Date:** 2026-12-17. **Lane:** roles and district administrators (`claude/lane-roles-district-admins`).
**Status:** a plan for review. **Nothing in it is built.** Step 0 was already built (see section 2), so this lane wrote no code at all.
**Builds on, and does not reopen:**
- the roles design, `2026-12-10-roles-and-staff-access-design.md` (steps 0 to 6; decisions R1 to R6);
- the staff-entry design, `2026-12-11-staff-and-agent-entry-design.md` (the owner's ten decisions of 2026-12-11);
- the claims design, `2026-12-10-district-claims-design.md`;
- the schools design, `2026-12-10-schools-as-records-design.md` (S1 to S7);
- the January order, `2026-12-14-january-switch-order.md`;
- the owner's answers Q1, Q4, Q6, Q40 and decision 13 (`docs/commercial/owner-decisions.md`);
- his restroom-pass decisions of 2026-12-16.

**The owner's rules for every slice below:**
- Every slice sits behind a switch that is off.
- No slice adds anything to the first load.
- Each slice goes to `main` as its own pull request, only on the owner's yes.
- Rules changes are drafts until the owner deploys the rules.
- **Every new server function is named in this page before it is built.** A function not on these lists is not built.

---

## 1. Today, measured again (step A)

The roles design counted the code at `303c6ee5` on 2026-12-10. This lane counted it again at the spine's `eec5641e`, two ways:
- **Method 1, text:** whole words in tracked `.js`, `.mjs`, `.cjs` and `.jsx` files under `functions/` and `src/`, with comment lines removed and definitions excluded.
- **Method 2, a syntax tree** of every file, parsed with the parser the build already uses. It counts call expressions by name, and identifiers, with a shorthand `{ name }` counted once.

The two methods agree on every row. To keep the comparison fair, the **same script was run on `303c6ee5`**: the "then" column is that script's count, not the design's figure.

| What | 303c6ee5 (12-10) | eec5641e (today) | What changed |
| --- | ---: | ---: | --- |
| `requireRootAdmin(request)`, the server's administrator gate | 31 calls, 6 files | **34 calls, 7 files** | +`createPilot`, +`storePilotWeeks` (new file: `pilotReportFunctions.js`), +`withdrawQuestionFromPathBank` (the owner's approval of 2026-12-11) |
| `isRootAdminEmail(…)`, "is this the administrator" inside other functions | 56 calls, 18 files | **57 calls, 18 files** | one more check |
| `isRootAdmin(…)` / `authorizeRootAdmin(…)` (the pure predicates) | 2 / 2 | **3 / 3** | the pilot report's "is this the administrator, without refusing" |
| `.rootAdmin` claim read on the server | 13 reads, 6 files | **14 reads, 7 files** | one more file |
| `ROOT_ADMIN_EMAIL`, the address written in code | 16 uses, 8 files | **17 uses, 9 files** | +`pilotReportFunctions.js` |
| the browser's administrator flag and its relatives (`isRootAdmin`, `rootAdmin…`) | 129 names, 32 files | **129 names, 32 files** | unchanged |
| `rootAdmin()` in `firestore.rules` | 97 | **97** | unchanged; the district draft `firestore.rules.district-draft` has 98 |
| administration tabs (`TEACHER_ADMIN_TABS`) | classes, accounts, ai, coverage, reset | **the same** | unchanged |

**The design's own figures differ from the "then" column on three rows.** The design gave 20 uses of `ROOT_ADMIN_EMAIL`, 15 server claim reads and 121 browser names. These are differences of method, not of code: the deltas above compare like with like. Every other "then" figure equals the design's.

**The administrator-only callables: 31 then, 38 now** (the R5 test's pinned list).
- **34 in `functions/`:** the design's 31, plus `createPilot`, `storePilotWeeks` and `withdrawQuestionFromPathBank`.
- **4 in the Path release codebase** (`functions-path-admin`), which the design did not count: `getCoursePathReleaseStatusV2`, `publishCoursePathReleaseV2`, `resumeCoursePathReleaseV2`, `getCoursePathReleaseJobV2`.

Sorted by whose they are, the new ones add to the design's table in section 1:

| The platform's own | A district's |
| --- | --- |
| +`withdrawQuestionFromPathBank` (the shared question bank)<br>+ the 4 Path release callables | +`createPilot`, +`storePilotWeeks`: the pilot report covers a district's data. **The owner decided "root administrator only, for now"** (2026-12-13), so they stay with platform staff, used inside an entry. Whether a district administrator gets them is still his open question; this plan does not decide it. |

So the platform's own tier is now 13 (the design's 8, plus 5), and a district's is 25 (the design's 23, plus 2). 13 plus 25 is the 38. Of a district's 25:
- **11 are the district administrator's own** (the design's section 6: the ten "yes", and `permanentlyDeleteStudent` as today);
- **14 stay with platform staff, done inside an entry:**
  - the two switch callables (R3);
  - the six migrations and storage switches;
  - the two support tools;
  - the two parts of the pre-production reset;
  - the pilot report's two callables.

**Other things that changed since 12-10, and matter here:**
- **School records exist, switched off.**
  - `functions/shared/schools.mjs` and `functions/lib/schoolStore.js`, behind `SCHOOL_SWITCHES.records` (off).
  - Rules: `match /schools/{schoolId} { allow read, write: if false; }`, in both rules files.
  - No caller yet, and no class or teacher carries a school.
- **The owner decided the staff-entry design (2026-12-11).** It adds to `enterDistrict`:
  - a ticket;
  - "read only" unless "change" is asked for;
  - the owner's yes for named staff;
  - break-glass;
  - "the platform account can never be a teacher anywhere";
  - a health report open to staff without entering (shelf 1).
- **Q40 (owner, 2026-12-10):** once the district checks are on, the administrator account sees only the district named on its own sign-in.
- **The district on every sign-in** (`signInClaims`, switch `issueDistrictClaim`) is built, and goes on at G 26 of the break plan. `resolveSignedInRole` now also reads the administrator's own staff record (KG13).
- **Still true:**
  - Nothing in the code knows a "district administrator" or a "school administrator".
  - A staff record (`teacherDirectory/{email}`) has `accessLevel` (`teacher` or `rootAdmin`), `active`, `assignmentRepairer`, `uid` and `district`, and no `roles`.
  - `setTeacherAccess` and `saveClass` put a new teacher or class in the administrator's own district (KG15 (3)).

## 2. Step 0 (decision R5): already built, so not built again

**R5 asked for two things. Both are on `main` since #777** (`15e6927c`) and on the spine:
- the two switch callables, `setFamilyMessagingMode` and `setTeamsNoticeSwitch`, in `ADMIN_ONLY_OPERATIONS`;
- a test that every callable calling `requireRootAdmin` is on the list, found by reading the code.

**How the test works.** The test is "every root-admin callable in the server is declared administrative", in `tests/platform/rolePolicy.test.mjs`.
1. It lists every callable from the deploy inventory, which loads the real entry point. It does not search the text.
2. It reads each callable's own declaration, with comments stripped. A callable counts as guarded if it awaits `requireRootAdmin(request)` anywhere in it.
3. It pins the list exactly: the guarded callables of both codebases equal `ADMIN_ONLY_OPERATIONS` plus `PILOT_REPORT_ADMIN_OPERATIONS`. That is 34 plus 4, and 2 in the pilot list.

**Checked by this lane on the spine's `eec5641e`,** in a scratch worktree, with nothing committed. The file passes 16 of 16. Each of these five breaks makes it fail:

| # | Break | Result |
| --- | --- | --- |
| M1 | `setTeamsNoticeSwitch` taken off the list | fails: "setTeamsNoticeSwitch is root-admin guarded … but missing" |
| M2 | `setFamilyMessagingMode` taken off the list | fails, the same message |
| M3 | a new callable that awaits `requireRootAdmin`, not listed | fails: "mutationAdminOp is root-admin guarded … but missing" |
| M4 | the gate removed from `setTeamsNoticeSwitch` | fails: the pinned list no longer matches |
| M5 | `await` dropped from `setFamilyMessagingMode`'s gate | fails: the pinned list no longer matches |

**Not built: the rest of the design's step 0.** That is the allow-list beside the constant, and the pure predicates `isPlatformAdmin` and `isDistrictAdmin`. This lane's brief was R5 only. They go into step 1 below, where they are first used.

**What the test does not cover.** It holds the administrator-ONLY callables. It does not see the 57 `isRootAdminEmail` checks: these are "the record's owner, or the administrator" branches inside teacher functions. Step 2 moves those, and gives them a test of their own.

---

## 3. The slices, steps 1 to 6

Each slice is one pull request, cut alone on `main` and gated in its own worktree (lint, the switch ledger, the whole platform suite, the callable-boundary emulator suite, and the functions manifest). Its own new tests are mutation-checked. **What today's district would notice is "nothing" for every slice until step 5, and step 5 is the owner's own account.**

### Step 1: the allow-list, the predicates and the two new sign-in labels (switch `issueRoleClaims`, off)

**What it does.**
- `ROOT_ADMIN_EMAIL` gains a list beside it, `PLATFORM_ADMIN_EMAILS`. It is in `rolePolicy.mjs` and in its CommonJS copy, which an existing test holds equal. On the day it ships the list holds today's one address, so nothing changes. It is code, not an environment variable, for the module's own reason: unsetting a variable must never strand the platform.
- Pure predicates join `rolePolicy.mjs`:
  - `isPlatformAdmin(auth)`: the claim and an address on the list;
  - `isDistrictAdmin(auth, district)`: the claim, and the sign-in's district equal to the one asked about;
  - `staffRolesOf(record)`: the `roles` list a staff record carries, read strictly.
- `signInClaims` gains two labels. **With the switch off, it returns the very object it was given, as today.** With it on:
  - `platformAdmin: true` for an address on the list;
  - `districtAdmin: true` for an account whose own staff record lists `districtAdmin` in its `roles`.

  `admin` and `rootAdmin` are kept unchanged, beside the new labels (the design's "through the transition"). Both new labels come from the server's records, never from the browser.

**Files.**
- `functions/shared/rolePolicy.mjs` and `functions/shared/rolePolicyIdentity.cjs`: the list and the predicates.
- `functions/shared/roleSwitches.mjs` (new, server only): `ROLE_SWITCHES = { issueRoleClaims: false, districtAdminGates: false, districtEntry: false, schoolAdmins: false }`. Each later step turns on only its own switch.
- `functions/shared/districtTenancy.mjs`: `signInClaims` reads the switch.
- The ledger records, and a switch-ledger row for each switch.

**Tests.**
- `rolePolicy.test.mjs`, extended with negative cases for each predicate:
  - a teacher holding a forged `districtAdmin` claim and no staff role;
  - a district administrator asking about another district;
  - a platform address with no claim;
  - a claim with no platform address.
- `adminAuthority.test.mjs`: the two copies of the list stay equal.
- `districtSignInClaims.test.mjs`: off gives the same object, byte for byte, for every sign-in path; on gives the labels from the record only; cleared claims stay empty.
- A test that no file in `src/` imports `roleSwitches.mjs` (first load).

**What today's district notices:** nothing. The switch is off. With it on, the current administrator's account carries two more labels that nothing reads yet.

**New server functions: none.**

### Step 2: the server's gates accept a district administrator (switch `districtAdminGates`, off)

**What it does.**
- `requireRootAdmin` is split into three gates, each used by name:
  - **`requirePlatformAdmin`**, for the 13 platform callables, from a sign-in in no district;
  - **`requireDistrictAdmin`**, for the district administrator's 11;
  - **`requireEnteredPlatformAdmin`**, for the 14 a district's data needs but only platform staff do. Inside an entry the sign-in carries `districtAdmin` and not `platformAdmin` (R1), so this gate reads the entry's own labels (`districtEntryUntil` not passed) and an address on the platform list.
- **With the switch off, all three decide exactly as `requireRootAdmin` does today,** with the same messages.
- With it on:
  - `requireDistrictAdmin` lets in a district administrator **of the district the request is in** (`callerDistrictId`). It refuses one of another district, and refuses a sign-in with no district.
  - Until step 3 is on, `requireEnteredPlatformAdmin` also accepts today's administrator, so nothing is stranded between the steps.
- The 57 `isRootAdminEmail` checks become `isDistrictAdminOf(auth, recordDistrict)`, in the 18 files counted in section 1. Off, each still answers "is this the administrator".
- **`setTeacherAccess` learns `roles: ['districtAdmin']`**, for appointing a district administrator (Q6). It is refused while the switch is off. It refuses to remove a district's last administrator, and writes each change to the district's `adminAuditLog`.
- The pilot report's two callables stay platform-only (the owner's 2026-12-13 decision).
- `permanentlyDeleteStudent` keeps today's dry run and confirmation (R4).

**Files.**
- `functions/functionsCommon.js`: the two gates, in place of one.
- The six modules that call the gate: `accountsFunctions.js`, `mathPathFunctions.js`, `authoringFunctions.js`, `platformFunctions.js`, `disciplineFunctions.js`, `parentNoticeFunctions.js`. `pilotReportFunctions.js` keeps the platform gate.
- The 18 files with an email check.
- `functions/shared/rolePolicy.mjs`: `ADMIN_ONLY_OPERATIONS` is split into three lists, `PLATFORM_OPERATIONS`, `DISTRICT_ADMIN_OPERATIONS` and `ENTERED_PLATFORM_OPERATIONS`. `requiresRootAdmin` reads all of them, so today's tests keep their meaning.

**Tests.**
- The R5 test is extended: every callable awaiting one of the three gates is on the matching list, and no name is on two lists.
- A new test: every `isRootAdminEmail` call site is gone or moved, found by the syntax tree, with its count pinned.
- `rolePolicy` negative cases: a district administrator cannot do a platform thing, and cannot act on another district.
- The callable-boundary emulator suite, run with the switch both off and on.
- `wrappedFunctionsProof`'s list of administrator callers gains the district administrator.

**What today's district notices:** nothing. Off, every gate answers as today. On, the only account with `districtAdmin` is one that step 5 makes.

**New server functions: none.** One existing function changes: `setTeacherAccess`.

### Step 3: entering a district (switch `districtEntry`, off; rules lines as a draft)

**What it does.** This builds the roles design's section 3 (option B, R1, R2, R6) with the owner's 2026-12-11 decisions.
- A platform administrator asks to enter one district, giving:
  - a ticket;
  - a reason the district will read;
  - read-only, or change.
- **Under `audited`:** the server writes, in this order:
  - one line in that district's `adminAuditLog`;
  - one `staffEntries` record, which is the district's own collection, stamped and server-only;
  - then it answers with a short-lived sign-in for that tab only. It carries `district`, `districtEntryUntil` (2 hours at most, a platform setting; a district may set less) and `districtAdmin`, and not `platformAdmin`.
- **Under `approvalRequired`:** it answers "waiting". A district administrator says yes or no, and a yes is good for one entry within the hour.
- **The entry ends by itself:**
  - the server's `callerDistrictId` reads an expired entry as "no district";
  - the rules draft's `callerDistrict()` gets the same one line.
- **Read-only (decision 2)** is a label on the entry's sign-in:
  - the request wrapper (`withCallerDistrict`) refuses every callable not on a read-only list;
  - the rules draft refuses writes from such a sign-in in its district check.
- Ending early: leaving, or the district's "end this entry". Either revokes the tab's sessions and writes the end.
- Break-glass and the owner's yes for named staff **follow later** (section 4). Until named staff exist, the only platform administrator is the company account.

**Files.**
- `functions/districtEntryFunctions.js` (new domain module), and `functions/index.js` to load it.
- `functions/lib/districtRequest.js` and `functions/shared/districtTenancy.mjs`: the expiry, and the read-only refusal.
- `functionsCommon.js`: the entry's sign-in, through the existing `mintSignInToken`, so the test that nothing else mints still holds.
- Rules draft only:
  - `firestore.rules.district-draft`: `callerDistrict()`'s expiry line; the read-only line; `staffEntries` server-only.
  - `firestore.rules`: `staffEntries` server-only, `if false`.
- The tenancy inventory: `staffEntries: 'district'`, with its data-map note.
- The export and purge lists.

**Tests.**
- A new emulator suite, `test:district-entry:emulator`, covering:
  - an entry's sign-in reaches only its district;
  - it is refused after its time;
  - read-only refuses a write through the server and through the rules;
  - `approvalRequired` waits, then one yes means one entry;
  - the end revokes;
  - every entry writes its audit line before its sign-in is returned;
  - off: every new function refuses, and nothing is written.
- The rules emulator: `staffEntries` is refused to everyone.
- The isolation tables are regenerated, adding only refused cells.

**What today's district notices:** nothing. The functions refuse while the switch is off, and nobody can enter until the company account exists (step 4).

**New server functions (for the owner's yes):**

| # | Name | One line |
| --- | --- | --- |
| F1 | `enterDistrict` | A platform administrator asks to enter one district, with a ticket, a reason, and read-only or change. It writes the district's log line and entry record, then returns a sign-in for that tab (or "waiting" if the district requires approval). |
| F2 | `decideDistrictEntry` | A district administrator says yes or no to a waiting request into their own district; written to their log. |
| F3 | `endDistrictEntry` | Ends an open entry early: the person inside leaves, or the district's administrator ends it. It revokes that sign-in and writes the end. |
| F4 | `listDistrictEntries` | A district administrator lists every entry into their own district: who, when, ticket, reason, read-only or change, until when, who approved, how it ended. It also tells the screen whether one is open now. |
| F5 | `listOpenStaffEntries` | A platform administrator lists the entries open now, in every district. It reads each district's `staffEntries` on the server and returns no student data. |

### Step 4: the company account (the owner's hands)

**What it does.** The owner creates the company account, on the company's own web address, with a hardware key (Q1; decision-page item 2). The lead then adds its address to `PLATFORM_ADMIN_EMAILS` in a one-line slice.

**Files:** the list in its two copies.

**Tests:** the two-copy test.

**What today's district notices:** nothing.

**New server functions: none.**

### Step 5: the switch-over (the owner's go-ahead)

**What it does.**
- `issueRoleClaims`, `districtAdminGates` and `districtEntry` go on, each its own release, in that order.
- The company account enters the current district once and does one support task end to end.
- **Then:**
  - today's account becomes a district administrator of its district (`roles: ['districtAdmin']` on its staff record);
  - today's address leaves the platform list;
  - its `admin` and `rootAdmin` are withdrawn.

**The administration screens split:**
- `classes` and `accounts` stay with the district administrator;
- `ai`, `coverage`, `reset` and Platform Health move to the platform's own screen, loaded only when opened;
- the district administrator's screen gains the list of entries and the notice while one is open.

The 32 browser files that use the administrator flag as "sees every class" read `districtAdmin` instead. They are pinned by source-reading tests, so each is moved by the playbook (`docs/handoffs/SOURCE_CONTRACT_PLAYBOOK.md`).

**Files.**
- The browser:
  - `src/auth/AuthProvider.jsx`, which reads the new label;
  - the 32 files;
  - `src/app/routes/appUrl.js`, the tabs;
  - one new screen module for the list of entries, loaded on demand.
- One record change by an operator script with a dry run: the staff record's `roles`.

**Tests.**
- The source contracts of the 32 files, rewritten against what each does.
- First-load measured after `npm run build`: no growth.
- A check that a district administrator never sees the platform tabs.

**What today's district notices:** the owner's own account loses the `ai`, `coverage` and `reset` tabs, which move to the company account. Everything of his district stays. **This is the first visible change, and it is his account.**

**New server functions: none** (F4 serves the list).

### Step 6: the old labels go (after one release cycle)

**What it does.**
- `rootAdmin()` and `admin` leave the rules and the code;
- `ROOT_ADMIN_EMAIL` and `requireRootAdmin` are deleted;
- the four switches of `ROLE_SWITCHES` are removed, with their ledger rows.

**Files:** the rules (a rules deploy, the owner's), and every file in section 1's table.

**Tests:** the R5 test reads the two new gates only. A test holds that `rootAdmin` appears nowhere in code.

**What today's district notices:** nothing.

**New server functions: none.**

---

## 4. Optional slices (each also behind an off switch)

**New server functions in these slices (for a later yes; not needed before a second district):**

| # | Name | One line |
| --- | --- | --- |
| F6 | `districtHealthReport` | Shelf 1 of the 2026-12-11 design: a read-only report on one district for platform staff, without entering. It shows the record, the switches, the Classroom link, errors by function, the release, and counts only. Every call is logged. |
| F7 | `approveStaffEntry` | The owner says yes to a named staff member's entry (decision 3), once named staff exist besides the company account. |

**Break-glass (decision 4)** is a flag on `enterDistrict` (F1), not a function of its own. While it is not built, `enterDistrict` refuses break-glass, which matters only for a district that chooses `approvalRequired`.

---

## 5. School administrators and the class's school

**Why.** The owner's restroom-pass decision of 2026-12-16 says "school administrators see their school". The roles design said "no campus admin in version 1", and the schools design's S7 said "not yet". **This reopens both, for the restroom pass only.** The restroom design's open questions N2 and N3 ask exactly this (`docs/plans/2026-12-16-restroom-pass-district-design.md` on `claude/lane-restroom-pass`, sections 6.3 and 7.2).

**The smallest addition that meets the decision** (switch `ROLE_SWITCHES.schoolAdmins`, off):

1. **A school administrator lives on the staff record.** In `teacherDirectory/{email}` it is:
   - the role: `roles: ['schoolAdmin']`;
   - **a field of its own for the schools:** `schoolAdminOf: ['sch-…']`.

   The restroom design proposed a `schools` list. But the schools design already gives `schools` to a teacher, meaning "the campuses I teach at" (S4). One list must not carry both meanings, or appointing a school administrator would also change where they teach.

   **Never a sign-in label:** S7 keeps the school out of the sign-in, and a school role changes more often than a district. The server reads the staff record when a school view is asked for. The rules gain nothing, because school views are callables.

2. **One gate, `requireSchoolAdmin(request, school)`.** It passes:
   - a school administrator whose staff record lists that school, and the school is in the caller's district;
   - or a district administrator of that district;
   - or a platform administrator inside an entry.

   A pure predicate, `isSchoolAdminOf(staffRecord, school)`, sits in `rolePolicy.mjs` with negative tests:
   - another school;
   - a record of another district;
   - a forged list on a record the caller does not own.

3. **Who appoints one:** a district administrator of that district, through `setTeacherAccess` (`roles` and `schoolAdminOf`), written to the district's log. It is refused while the switch is off. A school administrator cannot appoint another.

4. **A school administrator sees only what a feature grants by name.** In version 1 that is the restroom pass's school view and its sharing (`listSchoolRestroomPasses`, `shareRestroomPassClass`, on that lane's list). They are otherwise a teacher. **No other screen or rule reads the role.** So the campus admin the schools design warned about is not built: no school filters in rules, no school picker outside the class form.

**How a class gets its school.**
- **The field is `classes/{id}.school`** (S2 and S4), the school's id. `saveClass` sets it, behind `SCHOOL_SWITCHES.records`:
  - when the teacher of record teaches at one school, it is filled in;
  - when they teach at several, the person saving chooses;
  - when the teacher has no schools, it is left empty.

  The school must be an active school of the class's own district.
- **Existing classes get theirs in one pass** (S6, option b): the backfill tool's shape, dry run first, one collection per run, on the owner's go-ahead. The school comes from a list a person confirms (each teacher's school), never guessed. A class whose teacher teaches at two campuses is listed for a person. A student's `school` is copied from their class by `membershipFieldsFor` in a later pass, and the restroom pass does not need it.
- **The district's list of schools:**
  - **for the current district:** written by an operator script from the owner's list of campuses (S5);
  - **for a district administrator in the screen:** read through one new callable, because the rules keep `schools` server-only.

**How the restroom pass reads it** (its design, section 6.3):
- **Per-school switch:** a pass may start in a class when
  - the district's `settings.restroomPass.schoolsOn` is `'all'`,
  - or the class's `school` is in that list.

  A class with no school yet is on only under `'all'` (the restroom design's own rule).
- **The school view:** `listSchoolRestroomPasses({ school })` calls `requireSchoolAdmin(request, school)`. It then reads the passes by `district` and the school the pass was stamped with when it started (copied from the class). **A pass started before its class had a school is in no school's view.** It still shows in the teacher's view and in the district counts. The restroom lane names this field `schoolId`; this plan recommends `school`, to pair with `district` as S2 decided. That rename is the restroom lane's to make.
- **The district administrator's counts** need `districtAdmin` (steps 1 and 2) and no school role.

**Files:**
- `rolePolicy.mjs`: `isSchoolAdminOf`;
- `functionsCommon.js`: `requireSchoolAdmin`;
- `accountsFunctions.js`: `setTeacherAccess`, and `saveClass` with `school`;
- `functions/shared/classModel.mjs`: the `school` field, checked;
- `schoolStore.js`: its first caller;
- `scripts/`: the schools list writer and the class-school pass, each dry-run first.

**Tests:**
- negative cases for the predicate;
- `saveClass` refuses a school of another district or a closed one, and off writes no `school`;
- `setTeacherAccess` with the switch off refuses `schoolAdmin`;
- the class-school pass's dry run lists two-campus teachers and writes nothing;
- `listDistrictSchools` returns only the caller's district.

**What today's district notices:** nothing. Every part is off, and classes without a school behave as today.

**New server functions (for the owner's yes):**

| # | Name | One line |
| --- | --- | --- |
| F8 | `listDistrictSchools` | Lists the schools of the caller's own district (id, name, short name, open or closed). It feeds the class form's school choice and the screen that appoints a school administrator. A teacher or administrator of that district only. |

Changed, not new: `setTeacherAccess` (`schoolAdmin` and `schoolAdminOf`), and `saveClass` (`school`). Creating a school stays an operator script for now. If the owner later wants district administrators to add schools themselves, that is a new function (`createSchool`) with its own yes.

---

## 6. Before a second district signs in (January step 8), and what can follow

**Must exist before step 8.** The owner's own decisions require these: Q1 says "before any second district signs"; Q4 says no standing access; Q40 says the administrator sees one district.
- **Steps 1, 2 and 3: built, and their switches on.** Without step 2:
  - the second district has nobody who may run its own accounts and classes;
  - the one administrator's tools put every new teacher and class in the first district (KG15 (3)).

  Without step 3, staff can reach the second district only through a standing account, and Q4 forbids that.
- **Step 4: the company account exists** (the owner's hands).
- **Step 5: the switch-over is done,** so that no customer's account holds the platform's master key (Q1). It also gives the district administrator its entries list and notice ("visible to that district's admin", Q4).
- The second district's **first district administrator** is named by the owner and appointed by the company account inside an entry.

**Can follow the second district:**
- step 6 (removing the old labels);
- F6, the health report;
- F7 and break-glass. Break-glass is needed first by any district that chooses `approvalRequired`: until it is built, such a district is set to `audited`, or signs knowing there is no emergency entry yet.
- school administrators and the class's school (section 5), needed when the restroom pass's school views ship;
- the second approval for a permanent deletion (R4, the owner's).

**Size, from the designs:**
- step 1: about 2 days;
- step 2: about 4 days;
- step 3 with read-only: about 2 to 3 weeks;
- step 5's screens: a week or more, slow because of source-reading tests;
- section 5: about a week, plus the class-school pass.

**This is more than the weeks between now and late January.** The owner should know that the second district's date depends on it (question O1).

---

## 7. Questions only the owner can answer

Each has a recommended default. Nothing is built on a default without his yes.

| # | Question, in plain words | Recommended default |
| --- | --- | --- |
| O1 | A second district needs steps 1 to 5 first: its own administrator, a logged entry for staff, and your company account in place of today's. That is several weeks. Do you accept that the second district's first sign-in waits for them? | Yes. The other way is a standing platform-wide account, which you ruled out (Q4). |
| O2 | Do you approve the eight new server functions F1 to F8, named in sections 3 to 5? F1 to F5 are needed before a second district; F6 to F8 come later. | Yes to F1 to F5 now. F6, F7 and F8 each when their slice comes. |
| O3 | Do you approve a "school administrator" role, reopening "no campus admin in version 1" for the restroom pass's school views only? | Yes, and limited to features that name it. In version 1, a school administrator is otherwise a teacher. |
| O4 | Who may appoint a school administrator? | A district administrator of that district (and platform staff inside an entry). Never another school administrator. |
| O5 | Should a school administrator also see their school's classes, rosters and grades, like a district administrator for one school? | Not in version 1. Each feature that wants it asks you by name. |
| O6 | Which campuses does the current district have in MathMaster, and which school does each teacher teach at? Existing classes get their school from that list, in one pass you approve. | You give the list of campuses. Each teacher's school is confirmed by you or the district, never guessed. |
| O7 | A class with no school yet, under a per-school setting: on or off? | Off, unless the district chose "all schools". |
| O8 | Should a staff entry be "read-only unless change is asked for" (your 2026-12-11 decision 2) from the first day entries exist, even though it adds about a week to step 3? | Yes. It cannot easily be added after staff have entered districts with write access. |
| O9 | Who is the second district's first administrator, and does the current district need a second administrator named on the switch-over day? | The second district names its own first administrator. The current district starts with your account alone and appoints others itself (Q6). |

**Already yours, and not reopened here:**
- creating the company account (Q1);
- the claims switch;
- the go-ahead for step 5;
- a second approval for a permanent deletion (R4);
- who besides platform staff may see the pilot report's class-by-class version.

---

## 8. What this lane changed

- This page.
- The lane's status file, `docs/handoffs/lanes/roles-district-admins.md`.
- **No code, test, rules, index or build change.** Step 0 was already built, and its test was mutation-checked without committing anything.
