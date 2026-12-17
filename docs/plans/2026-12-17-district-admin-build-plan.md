# District administrators: the build plan, for the owner's review

**Date:** 2026-12-17, revised the same day after the audit's read. **Lane:** roles and district administrators (`claude/lane-roles-district-admins`).
**Status:** a plan for review. **Nothing in it is built.** Step 0 was already built (section 2), so this lane wrote no code.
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

## Changed after the audit's read

The audit read the first version (`265552dae`): `docs/plans/2026-12-17-district-admin-plan-adversarial-read.md` on `claude/lane-rostering-designs` at `d9e68b078`. **Each finding was checked against the code on the spine by this lane before it was taken.** The code is the same at `eec5641e` and `c2bac2b9e` for every file below.

| Finding | Checked against the code | What changed in this page |
| --- | --- | --- |
| **A1.** Only part of the wait is forced: step 3 can follow the second district | **Agreed.** Q4 forbids standing access; it does not require entries to exist. "No staff enter the second district through the app" meets it. | **O1 rewritten as a real choice, A or B, with dates** (section 6). Recommended: A. |
| **A2.** The rules are in no slice | **Confirmed.** `rootAdmin()` is `teacher() && admin && rootAdmin` (`firestore.rules.district-draft:33-37`; the same in `firestore.rules`). Step 5 withdrew both labels and taught the rules nothing. | **New slice R** (section 3), with its isolation-table rows, deployed by the owner **before step 5**: in the best case, in the same deploy as January step 6. |
| **A3.** Step 5 has no safe order | **Agreed.** | Step 5 is now numbered sub-steps, each with its check and its way back. |
| **B1.** "A sign-in in no district" does not exist on the server | **Confirmed, with one correction.** `callerDistrictId` (`functions/shared/districtTenancy.mjs:259-270`) reads no label as the current district until `claimRequired`, and refuses after. The request wrapper itself never refuses anyone (`withCallerDistrict` catches and runs the handler with `unknownDistrict`). But from then on, everything that stamps or asks for the district refuses (`requestDistrict`, line 445). All 10 platform callables in `functions/` are wrapped. | **The no-district set is named** (section 3, step 2), with its test. `isDistrictAdmin` compares the label itself, never `callerDistrictId`. **Found by this lane, not by the audit:** 5 of the platform callables write their audit line to `adminAuditLog`, which is a *district's* collection (`refreshBuiltInCoursePathBank`, `refreshReleasedAsvabPathBank`, `refreshReleasedCcmrPathBanks`, `withdrawQuestionFromPathBank`, `managePlatformHealthReporting`). With no district, that write is refused. Step 2 gives the platform its own server-only log, `platformAuditLog`. |
| **B2.** Direct label reads that step 2 did not move | **Confirmed.** All of them were found with the syntax tree (section 1). There are 14 reads of `.rootAdmin` and 3 of `.admin` on the server. All but one sit beside an address check: `functions/lib/fullAssignmentRepair.js:27` (`repairAuthority`) asks for the labels alone. | All of them are listed by name. The company account never gets `admin`, `rootAdmin` or the teacher role. Step 2's test pins every label read, not only one function's calls. **Found by this lane:** `isAuthorizedTeacher` (`accountsFunctions.js:77`) treats the administrator's address as a teacher. So the platform list must never feed `isRootAdminEmail`, or the company account would become a teacher. |
| **B3.** The 13, 11 and 14 are counted, not named | **Agreed.** | Named in section 1. `listAdminAuditLog`'s callers are stated. The read-only list is printed (section 3, step 3). |
| **B4.** Whose address the entered gate reads | **Agreed.** | The gate reads the staff member from the entry's record, named by an id on the sign-in, and checks the record is open. |
| **B5.** Read-only is held in the server, and in rules that are not deployed | **Agreed.** | Step 3's switch may not go on before slice R and the entry lines are deployed. The entry's sign-in is tested against the deployed rules file: every write refused. |
| **B6.** The fallback's end | **Agreed.** | The fallback ends when `districtEntry` goes on, and the state in between is tested. |
| **C1.** An expired entry becomes the current district's administrator | **Confirmed** from `callerDistrictId`. | An expired entry is **refused outright**, by the wrapper before any gate, and by the rules' district-administrator check. It is never read as "no district". |
| **C2.** Which account the entry is | **Confirmed.** `mintSignInToken(uid, claims)` signs in as `uid`. Labels the token does not mention stay on the account (`functionsCommon.js:599-603`), and revoking works per account. | **Each entry is minted for an account of its own** (`entry-<entryId>`). It has no address and no role but the entry's. Ending it revokes only it. |
| **C3.** "That tab only" cannot be promised | **Agreed.** | Said plainly. The limits that hold are on the label (one district, one expiry, one record). One open entry per staff member at a time. |
| **C4.** "End this entry" is not immediate | **Confirmed.** A token already issued lasts up to an hour. | The wrapper reads the entry record on each call made inside an entry, so an end refuses at once on the server. For the rules, the plan says how fast an end takes effect, and the owner chooses (O8). |
| **C5.** A log line for an entry that did not happen | **Agreed.** | Two lines are written: "asked to enter", then "entered" once the sign-in is issued. |
| **D1.** What a school administrator who teaches no class gets as a teacher | **Confirmed. The list is not empty** (section 5). | Listed. It goes into O5, with a sign-in role of their own that the rules grant nothing to. |
| **D2.** Check the staff record's own district | **Agreed.** | Added to `requireSchoolAdmin`. |
| **D3.** Closed schools in `listDistrictSchools` | **Agreed.** | Closed schools are returned to administrators only. |
| **D4.** Under `'all'`, passes no school administrator sees | **Agreed.** | Said in section 5, in words for the restroom lane to repeat. |

---

## 1. Today, measured again

The roles design counted the code at `303c6ee5` on 2026-12-10. This lane counted it again at the spine's `eec5641e`, two ways:
- **Method 1, text:** whole words in tracked `.js`, `.mjs`, `.cjs` and `.jsx` files under `functions/` and `src/`, with comment lines removed and definitions excluded.
- **Method 2, a syntax tree** of every file, parsed with the parser the build already uses. It counts calls by name, and identifiers, with a shorthand `{ name }` counted once.

The two methods agree on every row. **The same script was run on `303c6ee5`,** so the "then" column is that script's count.

| What | 303c6ee5 (12-10) | eec5641e (today) | What changed |
| --- | ---: | ---: | --- |
| `requireRootAdmin(request)`, the server's administrator gate | 31 calls, 6 files | **34 calls, 7 files** | +`createPilot`, +`storePilotWeeks` (`pilotReportFunctions.js`), +`withdrawQuestionFromPathBank` |
| `isRootAdminEmail(…)` | 56 calls, 18 files | **57 calls, 18 files** (52 on the server, 5 in the browser) | one more check |
| `isRootAdmin(…)` / `authorizeRootAdmin(…)` | 2 / 2 | **3 / 3** | the pilot report |
| `.rootAdmin` label read on the server | 13 reads, 6 files | **14 reads, 7 files** | one more file |
| `ROOT_ADMIN_EMAIL` | 16 uses, 8 files | **17 uses, 9 files** | +`pilotReportFunctions.js` |
| the browser's administrator flag and its relatives | 129 names, 32 files | **129 names, 32 files** | unchanged |
| `rootAdmin()` in `firestore.rules` | 97 | **97** (98 in the district draft) | unchanged |

The design's own figures differ from the "then" column on three rows: 20 uses of the address, 15 label reads, 121 browser names. These are differences of method, not of code.

### The 38 administrator-only callables, by name

These are the 34 in `functions/` and the 4 in `functions-path-admin`. They are the R5 test's pinned list.

**The platform's own (13):**
- `seedPathQuestionBank`
- `initializeStarterPathQuestionBank`
- `refreshBuiltInCoursePathBank`
- `refreshReleasedAsvabPathBank`
- `refreshReleasedCcmrPathBanks`
- `rebuildPathCoverage`
- `getPathRuntimeStatus`
- `withdrawQuestionFromPathBank`
- `managePlatformHealthReporting`
- `getCoursePathReleaseStatusV2`
- `publishCoursePathReleaseV2`
- `resumeCoursePathReleaseV2`
- `getCoursePathReleaseJobV2`

**The district administrator's own (11):**
- `createStudentAccount`
- `setStudentClass`
- `setStudentAccountStatus`
- `combineStudentAccounts`
- `permanentlyDeleteStudent` (today's dry run and confirmation, R4)
- `assignStudentToTeacher`
- `setTeacherAccess`
- `setAssignmentRepairerAccess`
- `saveClass`
- `setClassStatus`
- `listAdminAuditLog`

**A district's data, done only by platform staff inside an entry (14):**
- the two switch callables (R3): `setFamilyMessagingMode`, `setTeamsNoticeSwitch`;
- the migrations and storage switches: `migrateClassesFromPeriods`, `backfillRecordAuthorization`, `migrateAssignmentPrivacy`, `migrateStudentAssignmentOverrides`, `setAssignmentOverrideStorage`, `setAssignmentReadScope`;
- the support tools: `diagnosePathSkill`, `assignmentAiSelfTest`;
- the pre-production reset: `resetPreproductionTestData`, `lockPreproductionResetForProduction`;
- the pilot report: `createPilot`, `storePilotWeeks`. The owner decided "root administrator only, for now" (2026-12-13); whether a district administrator gets them is his open question.

**Who may call `listAdminAuditLog`:** a district administrator, for their own district's log; and platform staff inside an entry, who hold the district-administrator label for that district only. A platform administrator outside an entry may not: the log is the district's.

### Every place the server reads the administrator's labels directly (B2)

Found with the syntax tree: every `.admin` or `.rootAdmin` property read, and every destructuring of those names, under `functions/` and `functions-path-admin/`.

| File:line | Function | Reads | Moves with |
| --- | --- | --- | --- |
| `accountsFunctions.js:369-370` | `resolveSignedInRole` | `token.admin`, `token.rootAdmin` | Step 1 (it compares the labels it would write) |
| `accountsFunctions.js:575` | `requireStudentsTeacherForAccount` | `.rootAdmin` + address | Step 2 |
| `accountsFunctions.js:765` | `listSignInAccess` | `.rootAdmin` + address | Step 2 |
| `accountsFunctions.js:3321` | `setStudentSisId` | `.rootAdmin` + address | Step 2 |
| `accountsFunctions.js:3405` | `setStudentName` | `.rootAdmin` + address | Step 2 |
| `disciplineFunctions.js:64` | `disciplineClassAuthority` | `.rootAdmin` + address | Step 2 |
| `disciplineFunctions.js:250` | `listDisciplineIncidents` | `.rootAdmin` + address | Step 2 |
| `disciplineFunctions.js:287` | `loadStudentConductEvidence` | `.rootAdmin` + address | Step 2 |
| `disciplineFunctions.js:548` | `familyMessageOutbox` | `.rootAdmin` + address | Step 2 |
| `gradingFunctions.js:3716` | `gradeTransferClassAuthority` | `.rootAdmin` + address | Step 2 |
| `parentNoticeFunctions.js:88` | `prepareTeamsNotices` | `.rootAdmin` + address | Step 2 |
| `testCycleFunctions.js:196` | `createSecureExamSession` | `.rootAdmin` + address | Step 2 |
| **`lib/fullAssignmentRepair.js:27`** | **`repairAuthority`** | **`token.rootAdmin` and `token.admin`, no address** | Step 2, on its own: it becomes "a district administrator of the assignment's district" |
| `shared/rolePolicy.mjs:55-56` | `isRootAdmin` | both labels + address | Step 6 (deleted) |

### Every address check (`isRootAdminEmail`), by function (52 on the server)

These move in step 2. **Most check the address alone, with no label.** That is why the platform list must never feed this function.
- `accountsFunctions.js`: `isAuthorizedTeacher` (the address is always a teacher), `resolveSignedInRole`, `requireStudentsTeacherForAccount`, `issueClassJoinCode`, `listClassJoinCodes`, `listSignInAccess` (2), `setStudentAssignmentControls`, `setTeacherAccess`, `setAssignmentRepairerAccess`, `preproductionStudentAuthUsers`, `beginPermanentDeletion`, `setStudentSisId`, `setStudentName`;
- `authoringFunctions.js`: `requireContentUpgradeOwner`, `commitAssignmentContentUpgrade`, `commitRecoveryContentUpgrade`, `requireTeacherQuestionRepairAuthority`, `commitTeacherQuestionRepair`;
- `classroomFunctions.js`: `saveClassroomCourseMapping`;
- `disciplineFunctions.js`: `disciplineClassAuthority`, `listDisciplineIncidents`, `loadStudentConductEvidence`, `familyMessageOutbox`;
- `functionsCommon.js`: `assertTeacherMayManageAssignment`, `requireClassTeacher`;
- `gradingFunctions.js`: `resolveHeldSectionRecovery` (2), `inspectStudentResponse` (2), `loadStudentCaseEvidence`, `overrideStudentResponseGrade` (2), `overrideStudentAssignmentGrade` (2), `applyStudentAttendanceExtension`, `gradeTransferClassAuthority`;
- `lib/classRewardStore.js`: `teacherFromRequest`;
- `lib/classroomMappingOwnership.js`: `mappingStillOwned`;
- `liveChallengeFunctions.js`: `requireOwnedChallenge`, `createLiveChallenge` (2), `requireOwnedDryRun`, `recordLiveChallengeHostHeard`;
- `mathPathFunctions.js`: `setStudentPathIntervention`;
- `parentNoticeFunctions.js`: `prepareTeamsNotices`;
- `rewardsFunctions.js`: `awardClassPoints`, `reverseClassPointAward`, `rewardTeacher`;
- `testCycleFunctions.js`: `createSecureExamSession`, `teacherOwnedClassIds`, `assertTestCycleCandidateAllowed`.

**In the browser (5),** moved with step 5's screens: `src/App.jsx` (`App`), `src/app/teacher/TeacherWorkspace.jsx`, `src/app/teacher/useTeacherBrowserHistory.js`, `src/components/liveChallenge/LiveChallengeTeacher.jsx`, `src/platform/teacher/testCycleTeacherTools.js`.

### Other things that changed since 12-10, and matter here

- **School records exist, switched off.**
  - `functions/shared/schools.mjs` and `functions/lib/schoolStore.js`, behind `SCHOOL_SWITCHES.records` (off).
  - Rules: `schools` is server-only (`if false`).
  - No caller yet, and no class or teacher carries a school.
- **The owner decided the staff-entry design (2026-12-11):**
  - ticket;
  - read-only unless "change" is asked for;
  - the owner's yes for named staff;
  - break-glass;
  - "the platform account can never be a teacher anywhere";
  - a health report without entering.
- **Q40:** once the district checks are on, the administrator account sees only the district named on its own sign-in.
- **The district label** is built (`signInClaims`, switch `issueDistrictClaim`) and goes on at G 26. `resolveSignedInRole` reads the administrator's own staff record (KG13).
- **Still true:**
  - Nothing in the code knows a district or school administrator.
  - A staff record (`teacherDirectory/{email}`, server-only in the rules) has `accessLevel`, `active`, `assignmentRepairer`, `uid` and `district`, and no `roles`.
  - `setTeacherAccess` and `saveClass` put a new teacher or class in the administrator's own district (KG15 (3)).

## 2. Step 0 (decision R5): already built, so not built again

**R5 asked for two things. Both have been on `main` since #777** (`15e6927c`), and are on the spine:
- the two switch callables in `ADMIN_ONLY_OPERATIONS`;
- the test "every root-admin callable in the server is declared administrative" (`tests/platform/rolePolicy.test.mjs`).

**How the test works.**
1. It lists every callable from the deploy inventory, which loads the real entry point.
2. It reads each callable's own declaration, with comments stripped.
3. It pins the list exactly: 34 plus 4, and 2 in the pilot report's list.

**Checked on the spine's `eec5641e`** in a scratch worktree, with nothing committed. The file passes 16 of 16. Each of these five breaks makes it fail:
- M1: `setTeamsNoticeSwitch` taken off the list;
- M2: `setFamilyMessagingMode` taken off the list;
- M3: a new callable that awaits `requireRootAdmin`, not listed;
- M4: the gate removed from `setTeamsNoticeSwitch`;
- M5: `await` dropped from `setFamilyMessagingMode`'s gate.

The rest of the design's step 0 (the allow-list, the predicates) moves into step 1.

---

## 3. The slices

Each slice is one pull request, cut alone on `main` and gated in its own worktree: lint, the switch ledger, the whole platform suite, the callable-boundary emulator suite, and the functions manifest. Its new tests are mutation-checked. Switches live in one new server-only module, `functions/shared/roleSwitches.mjs`: `ROLE_SWITCHES = { issueRoleClaims, districtAdminGates, districtEntry, schoolAdmins }`, all `false`. A test holds that no file in `src/` imports it.

### Step 1: the platform list, the predicates and the two new labels (`issueRoleClaims`, off)

**What it does.**
- **`PLATFORM_ADMIN_EMAILS`, a list of its own,** in `rolePolicy.mjs` and its CommonJS copy, held equal by the existing test.
  - **It never feeds `isRootAdminEmail`.** That function keeps meaning "today's one address" until step 6, because `isAuthorizedTeacher` makes that address a teacher.
  - On the day it ships the list holds today's address only.
- **Pure predicates:**
  - `isPlatformAdmin(auth)`: the `platformAdmin` label, a verified address on the list, and **no `district` label**. It does not ask for the teacher role, because the company account has none.
  - `isDistrictAdmin(auth, district)`: the `districtAdmin` label, **and the sign-in's own `district` label equal to `district`**. It never uses `callerDistrictId`, which reads "no label" as the current district. A sign-in with no label is never a district administrator.
  - `isEntry(auth)`, `entryExpired(auth, now)`: an entry's labels (step 3).
  - `staffRolesOf(record)`: the `roles` list a staff record carries, read strictly.
- **`signInClaims`, with the switch on:**
  - `platformAdmin: true` for an address on the list. That account is given **no** `role`, `admin`, `rootAdmin` or `district` (the owner's decision 5 of 2026-12-11). Because `rootAdmin()` in the rules requires the teacher role, the company account also matches none of the 97 rules lines.
  - `districtAdmin: true` for an account whose own staff record lists `districtAdmin`, and only when that record's district is also being issued (`issueDistrictClaim` on, G 26).
  - Today's account keeps `admin` and `rootAdmin` beside the new labels until step 5.
- **Off:** the very object given, as today.

**Files:**
- `functions/shared/rolePolicy.mjs`, `functions/shared/rolePolicyIdentity.cjs`;
- `functions/shared/roleSwitches.mjs` (new);
- `functions/shared/districtTenancy.mjs` (`signInClaims`);
- `functions/accountsFunctions.js` (`resolveSignedInRole`: an account on the platform list is not looked up as a teacher, and gets no teacher role);
- the ledger records.

**Tests:**
- `rolePolicy.test.mjs` negative cases:
  - a forged `districtAdmin` with no district label;
  - one district's administrator asked about another;
  - the platform list without the label;
  - the label without the list;
  - a platform sign-in that carries a district.
- `adminAuthority.test.mjs`: the two copies equal, and the platform list not read by `isRootAdminEmail`.
- `districtSignInClaims.test.mjs`: off is byte for byte; on, the company account gets no role and no district.

**What today's district notices:** nothing.

**New server functions: none.**

### Step 2: the gates, the no-district set and the platform's own log (`districtAdminGates`, off)

**What it does.**
- **Three gates in place of `requireRootAdmin`**, each for the list named in section 1:
  - `requirePlatformAdmin`, for the platform's 13;
  - `requireDistrictAdmin`, for the district administrator's 11, by `isDistrictAdmin` on the request's own label;
  - `requireEnteredPlatformAdmin`, for the 14. It reads the entry record named on the sign-in (`entryId`), checks the record is open and unexpired, and checks the staff member it names is on the platform list (B4).
- **Off,** all three decide exactly as `requireRootAdmin` does today, with the same messages.
- **On, before `districtEntry` is on,** `requireEnteredPlatformAdmin` also accepts today's administrator. That fallback ends when `districtEntry` goes on, not at step 5 (B6).
- **The no-district set (B1).** The callables that run for a sign-in carrying no district:
  - the platform's 13;
  - `platformBuildInfo`;
  - `enterDistrict` and `listOpenStaffEntries` (step 3);
  - `districtHealthReport` if built (F6).

  A test holds two things:
  - the set is exactly this list;
  - with `claimRequired` on, each one, called by a sign-in with no district, reads and writes only collections the tenancy inventory calls the platform's.

  The four in `functions-path-admin` are not wrapped at all (checked: no `withCallerDistrict` there); the same test reads them.
- **The platform's own log, `platformAuditLog`:** a platform collection, server-only, not stamped. The five platform callables that write today's `adminAuditLog` write here instead, once the switch is on:
  - `refreshBuiltInCoursePathBank`
  - `refreshReleasedAsvabPathBank`
  - `refreshReleasedCcmrPathBanks`
  - `withdrawQuestionFromPathBank`
  - `managePlatformHealthReporting`

  Without it they would be refused for want of a district.
- **The 52 address checks and `repairAuthority` (section 1)** become "a district administrator of this record's district". Off, each still answers as today.
- **Callables that call `requireTeacher` and then allow the record's teacher or the administrator** gain the district administrator: `requireTeacher`'s branch becomes "a teacher, or a district administrator".
- **`setTeacherAccess` learns `roles: ['districtAdmin']`** (Q6). It refuses to remove a district's last administrator, refuses an address on the platform list (decision 5), writes each change to the district's log, and is refused while off.

**Files:**
- `functions/functionsCommon.js` (the gates);
- the 7 modules with the gate;
- the 13 server files with an address check (the browser's 5 move with step 5);
- `functions/lib/fullAssignmentRepair.js`;
- `functions/shared/rolePolicy.mjs` (three lists by name);
- the tenancy inventory (`platformAuditLog: 'platform'`);
- `firestore.rules` and the draft (`platformAuditLog` server-only).

**Tests:**
- The R5 test: each gate's callables equal its named list.
- A syntax-tree test pinning **every** read of `admin`/`rootAdmin` labels and every `isRootAdminEmail` call to the exceptions named, so a new one fails.
- The no-district test above.
- The callable-boundary emulator suite, off and on.
- `wrappedFunctionsProof` gains the district administrator.
- Negative cases: a district administrator cannot do a platform thing, cannot act on another district, and is refused with no district label.

**What today's district notices:** nothing.

**New server functions: none.** Changed: `setTeacherAccess`.

### Slice R: the rules learn the district administrator (a draft; the owner's deploy, before step 5)

**What it does.** In `firestore.rules.district-draft`, and in `firestore.rules` if the owner deploys it before January step 6:
- **`districtAdmin()`:**
  - the `districtAdmin` label;
  - a non-empty district label;
  - for an entry, its expiry not passed, so an expired entry is refused here, not read as "no district" (C1).
- **Every one of the 97 `rootAdmin()` lines** gains `|| (districtAdmin() && <the record's district> == callerDistrict())`.
  - The district comparison is written into that branch itself. It does not depend on the enforcement flag, so with the flag off a district administrator still sees only their own district's records.
  - A record with no district is refused to a district administrator. So the current district's backfill (January step 4, line 3 READY) comes before step 5.
- **`platformAdmin()`:** the label, and the verified address in a list written in the rules. A test holds that list equal to the code's. It replaces `rootAdmin()` on the lines for the platform's own collections (the question bank, coverage, releases, health).
- **`staffEntries` and `platformAuditLog`:** server-only.

**Files:**
- `firestore.rules.district-draft`;
- `firestore.rules`;
- `tests/platform/districtRulesDraft.manifest.json`;
- `tests/rules/` (new cases);
- both isolation tables, regenerated.

**Tests:**
- Rules emulator cases:
  - A's district administrator reads and writes what the administrator did, in A only;
  - B's district administrator against A's records: **every cell refused**;
  - a district administrator with no district label: refused;
  - an expired entry: refused;
  - the company account: only the platform's collections.
- The isolation tables gain rows for "district administrator of A" and "of B", adding no granted cell across districts.

**What today's district notices:** nothing. Nobody holds `districtAdmin` until step 5.

**When it is deployed:** best in the owner's deploy at January step 6 (week of 12 January), so one deploy carries both. Otherwise a second rules deploy before step 5.

**New server functions: none.**

### Step 3: entering a district (`districtEntry`, off)

**What it does.**
- **A platform administrator asks to enter one district,** with:
  - a ticket;
  - a reason the district will read;
  - read-only, or change.
- **One open entry per staff member at a time.** A second is refused.
- **Under `audited`:**
  1. The server writes "asked to enter" to the district's `adminAuditLog`, and an open `staffEntries` record (the district's, server-only, R6).
  2. It mints a sign-in **for an account of the entry's own**, `entry-<entryId>`, with no address and no role. Its labels are only:
     - `district`;
     - `districtAdmin`;
     - `entryId`;
     - `districtEntryUntil` (2 hours at most, a platform setting; a district may set less);
     - `entryReadOnly`.
  3. It writes "entered" (C5).

  The staff member's own account and its labels are never part of the entry (C2).
- **Under `approvalRequired`:** "waiting". A district administrator says yes or no, and a yes is good for one entry within the hour.
- **Where it opens:** in a second copy of the app in a new window, holding its sign-in in memory only. Closing the window ends the session there. **What can be promised is the label's limits** (one district, one expiry, one record), **not "one tab"**: whoever holds that window holds the entry (C3).
- **Refused outright, before any gate:**
  - **an expired entry,** by the wrapper whatever the switches, and by `districtAdmin()` in the rules (C1);
  - **an ended entry, at once on the server.** The wrapper reads the entry record on every call made inside an entry: one read per call, and only inside entries (C4).
  - **In the rules,** an ended entry is refused either at once, if `districtAdmin()` reads the entry record for entry sign-ins (one extra document read per rule check, inside entries only), or **within the hour**, when the revoked sign-in can no longer renew. The owner chooses (O8); the default is at once.
- **Read-only (decision 2):**
  - the wrapper refuses every callable not on the read-only list below;
  - the rules refuse every write by a sign-in with `entryReadOnly`.

  **The switch may not go on before slice R and these lines are deployed** (B5). Step 3's tests also run the entry sign-in against the **deployed** rules file, with every write refused.
- **The entry account is deleted** when its entry ends, or at the staff member's next `enterDistrict`. No sweep function is needed.
- **Not yet:** break-glass and the owner's yes for named staff (section 4).

**The read-only list (version 1).** These are callables a support task reads with. In each, the function's own body writes nothing, checked by reading the code. **Step 3's test proves each writes nothing in the emulator:** a callable that writes is taken off the list. Every other callable is refused in a read-only entry.
- **Accounts and classes:** `listClasses`, `listClassJoinCodes`, `listSignInAccess`, `listAdminAuditLog`, `listDistrictEntries`;
- **Google Classroom:** `getClassroomConnectionStatus`, `getGoogleClassroomDiagnostics`, `listClassroomCourseMappings`, `inspectClassroomPublication`, `listPublishedAssignments`, `listClassroomGradeSyncs`;
- **Grades and Teams:** `inspectStudentResponse`, `loadStudentCaseEvidence`, `getStudentPersistenceRecoveryReport`, `listGradeTransferState`, `getTeamsSyncMirror`, `getTeamsSyncState`, `getClassTeamsOutlook`, `getStudentTeamsGrades`;
- **Discipline and notices:** `listDisciplineIncidents`, `loadStudentConductEvidence`, `getDisciplineSettings`, `listTeamsNotices`;
- **Math Path, rewards and tests:** `getTeacherWeeklyPathCompletions`, `getWeeklyPathClassroomSync`, `getLatePassClassSummary`, `getStudentRewards`, `getStudentTestCycle`, `getTestCycleOperation`;
- **The platform:** `platformBuildInfo`.

**Left off on purpose:**
- those whose own body writes: `getAssignmentEvidenceSummary`, `listClassroomStudents`, `listClassroomRosterLinks`, `getAssignmentByLaunchId`, `diagnosePathSkill`, `listStudentSecureExamSessions`, `getStudentSecureExamReview`, `listProctorExamSessions`, `listTeacherTestCycleRecords`, `getTeacherTestCyclePlans`;
- those that need a teacher's own Google sign-in: `listGoogleCourses`, `getGoogleAuthUrl`;
- `resolveSignedInRole`, which writes labels. The entry copy of the app does not call it.

**Files:**
- `functions/districtEntryFunctions.js` (new domain module), and `functions/index.js`;
- `functions/lib/districtRequest.js` (expiry, end, read-only);
- `functionsCommon.js` (the entry sign-in through `mintSignInToken`);
- the rules (the read-only lines; `districtAdmin()` reading the entry);
- the tenancy inventory (`staffEntries: 'district'`), the export and purge lists;
- one browser module, loaded on demand, for the entry window.

**Tests:**
- `test:district-entry:emulator`:
  - one district only;
  - expired is refused, not the current district;
  - ended is refused on the next call;
  - read-only is refused through the server and through **both** rules files;
  - the staff member's own sessions are untouched by the end;
  - a second open entry is refused;
  - the two log lines, in order;
  - off: every new function refuses and nothing is written.

**What today's district notices:** nothing.

**New server functions (for the owner's yes):**

| # | Name | One line |
| --- | --- | --- |
| F1 | `enterDistrict` | A platform administrator asks to enter one district, with a ticket, a reason, and read-only or change. It writes "asked", the entry record, then "entered", and returns a sign-in for an account of the entry's own (or "waiting" if the district requires approval). |
| F2 | `decideDistrictEntry` | A district administrator says yes or no to a waiting request into their own district; written to their log. |
| F3 | `endDistrictEntry` | Ends an open entry early (the person inside, or the district's administrator). It marks the record ended, revokes and deletes the entry's account, and writes the end. |
| F4 | `listDistrictEntries` | A district administrator lists every entry into their own district (who, when, ticket, reason, read-only or change, until when, who approved, how it ended), and whether one is open now. |
| F5 | `listOpenStaffEntries` | A platform administrator lists the entries open now, in every district. No student data. |

### Step 4: the company account (the owner's hands)

**What it does.** The owner creates the company account, on the company's own web address, with a hardware key (Q1). A one-line slice adds its address to `PLATFORM_ADMIN_EMAILS`, and to the rules' copy if slice R is deployed.

**New server functions: none.**

### Step 5: the switch-over, in an order that is safe to stop in (the owner's go-ahead)

**Before it:**
- January step 4 (the backfill, line 3 READY);
- slice R deployed;
- steps 1 and 2 released with their switches on;
- the browser change below released.

**The browser change (its own slice, before 5a):**
- the screens read `districtAdmin` beside `isRootAdmin`, so either works;
- the platform's tabs (`coverage`, Platform Health) appear for `platformAdmin`, loaded only when opened;
- the 32 files move by the playbook;
- the first load is measured: no growth.

| Sub-step | What | Check after it | Way back |
| --- | --- | --- | --- |
| 5a | The owner's staff record gains `roles: ['districtAdmin']`. It is done by the operator script `scripts/set-district-admin.mjs` (A4 script 1; design `docs/plans/2026-12-17-a4-script-1-design.md` on the demo-district lane), with a dry run, a receipt and a line in the district's log. The script refuses today's root administrator's address by default. This one step passes that refusal in the one named way: `--add --email <the root administrator's address> --appoint-the-root-administrator --confirm-root-administrator <the same address, typed out>`. The flag works only with `--add`; the confirmation must equal both `--email` and `ROOT_ADMIN_EMAIL`; the dry run and the receipt say in capitals that the flag was used. | The owner signs out and in. Their sign-in carries `districtAdmin` and `district`, they open one class, and `listAdminAuditLog` answers | The script's undo (`--remove`) takes the role away. It rewrites the account's stored labels and revokes its refresh tokens, as `setTeacherAccess` does through `assignClaims`. Even so, a sign-in token issued before the removal is honoured by the rules for up to an hour; nothing the script does shortens that |
| 5b | The company account signs in and runs one platform task (coverage) | It sees the platform tabs and no district's records | Nothing to undo |
| 5c | A release: today's address leaves `PLATFORM_ADMIN_EMAILS`, and `resolveSignedInRole` stops issuing it `admin`/`rootAdmin` | The owner signs in: classes and accounts work through `districtAdmin`; the `ai`, `coverage` and `reset` tabs are gone; one district callable runs | A release putting both lines back |

**What he gives up until step 3 is on:** the `ai` and `reset` tabs (`assignmentAiSelfTest`, the pre-production reset) and `diagnosePathSkill`. These are a district's data, done only by staff inside an entry, so nobody can use them in the app until then.

**What today's district notices:** the owner's own account loses those tabs. **This is the first visible change, and it is his account.**

**New server functions: none.**

### Step 6: the old labels go (after one release cycle)

**What it does.**
- `rootAdmin()` and `admin` leave the rules and the code;
- `ROOT_ADMIN_EMAIL`, `isRootAdminEmail` and `requireRootAdmin` are deleted;
- the fallback is removed;
- the switches are removed, with their ledger rows.

**New server functions: none.**

---

## 4. Optional slices

| # | Name | One line |
| --- | --- | --- |
| F6 | `districtHealthReport` | A read-only report on one district for platform staff, without entering: the record, the switches, the Classroom link, errors by function, the release, counts only. Every call goes to `platformAuditLog`. |
| F7 | `approveStaffEntry` | The owner says yes to a named staff member's entry (decision 3), once there are staff besides the company account. |

**Break-glass (decision 4)** is a flag on `enterDistrict`, not a function. Until it is built, `enterDistrict` refuses it, which matters only for a district that chooses `approvalRequired`.

---

## 5. School administrators and the class's school

**Why.** The owner decided on 2026-12-16 that "school administrators see their school". This reopens the roles design's "no campus admin in version 1" and the schools design's S7, **for the restroom pass only**. It answers the restroom design's N2 and N3 (`docs/plans/2026-12-16-restroom-pass-district-design.md` on `claude/lane-restroom-pass`, sections 6.3 and 7.2).

**The smallest addition** (`ROLE_SWITCHES.schoolAdmins`, off):

1. **On the staff record:**
   - `roles: ['schoolAdmin']`;
   - **its own field for the schools, `schoolAdminOf: ['sch-…']`.** The schools design already gives a teacher's `schools` the meaning "where I teach" (S4).

   The staff record is server-only in the rules (`firestore.rules`, `teacherDirectory`). The school is **never a sign-in label** (S7).
2. **One gate, `requireSchoolAdmin(request, school)`.** It passes:
   - a school administrator whose staff record lists that school, **when the staff record's own district and the school's district both equal the sign-in's district label** (D2);
   - or a district administrator of that district;
   - or staff inside an entry into it.
3. **Who appoints one:** a district administrator of that district, through `setTeacherAccess`, written to the district's log. A school administrator cannot appoint another.
4. **A school administrator sees only what a feature grants by name:** in version 1, the restroom pass's school view and its sharing. **No rule reads the role.**

**What a school administrator who teaches no class would get from the teacher sign-in (D1).** If they sign in as a teacher, they get everything the rules and callables grant to *any* teacher, with no class of their own. Read from the deployed `firestore.rules` (in the district draft, the same within their district):

| Rule (line) | What any teacher gets |
| --- | --- |
| `assignments` get and list (2046, 2052) | **every assignment of every teacher** |
| `assignmentKeys` read (2121) | **every assignment's answer key** |
| `pathQuestionBank` read (2493) | the shared question bank |
| `modelingLabDefinitions` read and create (2549-2550) | every modelling lab's definition |
| `assignments`, `gradeTransferSnapshots`, `teacherPreferences` create or update (own records only) | making assignments and their own records |
| `grades` create (944) | creating a student roster row, within that rule's limits |

The records named by `authorizedTeacherEmails` (supports, scratchpads, mastery and so on) need the person's own address on the record, so a non-teacher would not be on them. **On the server, 106 callables accept any teacher at the door.** Each then checks the class or the record, but a few, like creating a live challenge or an assignment, need nothing more than the role.

**So the default proposed in O5:** a school administrator who teaches no class signs in with a role of their own, `schoolStaff`.
- The rules grant `schoolStaff` nothing.
- `requireTeacher` refuses it.
- Only the school views accept it.

`resolveSignedInRole` gives it to a staff record whose `roles` hold `schoolAdmin` and not `teacher`. A school administrator who also teaches keeps the teacher sign-in, and with it only what every teacher already has.

**How a class gets its school.** The field is `classes/{id}.school` (S2, S4). `saveClass` sets it, behind `SCHOOL_SWITCHES.records`:
- filled in when the teacher of record teaches at one school;
- chosen when they teach at several;
- empty when the teacher has none.

The school must be active and of the class's district.

**Existing classes** get theirs in one pass on the owner's yes, from a list a person confirms. A teacher at two campuses is listed for a person, never guessed.

**Where the list of schools comes from:**
- **for the current district,** an operator script, from the owner's list of campuses (S5);
- **in the screen,** `listDistrictSchools` (F8). It returns closed schools to administrators only (D3).

**How the restroom pass reads it** (its 6.3):
- **A class's pass is on when** the district's `settings.restroomPass.schoolsOn` is `'all'`, or the class's `school` is in that list.
- **A class with no school** is on only under `'all'`.
- **The school view** (`listSchoolRestroomPasses`) calls `requireSchoolAdmin`, then reads passes by district and by the school stamped on the pass when it started. **Words for the restroom lane to repeat to the owner (D4):** "With 'all schools' on, a pass started in a class that has no school yet is seen by its teacher and counted for the district, but no school administrator ever sees it."
- **Field names:** the lane calls the pass's field `schoolId`; this plan recommends `school`, as S2 decided.

**Files:**
- `rolePolicy.mjs` (`isSchoolAdminOf`);
- `functionsCommon.js` (`requireSchoolAdmin`);
- `accountsFunctions.js` (`setTeacherAccess`, `saveClass`, `resolveSignedInRole`'s `schoolStaff`);
- `functions/shared/classModel.mjs` (the `school` field);
- `schoolStore.js` (its first caller);
- the rules (nothing for `schoolStaff`, held by a test);
- two operator scripts, dry run first.

**Tests:**
- predicate negatives (another school; a record of another district; the school of another district);
- `schoolStaff` refused by every rule and by `requireTeacher`;
- `saveClass` refuses a closed school or another district's school;
- off writes no `school`;
- the class pass's dry run lists two-campus teachers and writes nothing.

**New server functions (for the owner's yes):**

| # | Name | One line |
| --- | --- | --- |
| F8 | `listDistrictSchools` | The schools of the caller's own district (id, name, short name; closed ones to administrators only), for the class form and for appointing a school administrator. |

Changed, not new: `setTeacherAccess`, `saveClass`, `resolveSignedInRole`. Creating a school stays an operator script.

---

## 6. Before a second district signs in (January step 8): two options

**Both options build:**
- steps 1 and 2;
- slice R;
- step 4 (the owner's hands);
- step 5 (the master key off his account: Q1, "before any second district").

**They differ only in step 3 (staff entering a district).** Neither builds school administrators before the second district: those wait for the restroom pass's school views.

### Option A (recommended): the second district first, staff entry after

- **Built before the second district:**
  - steps 1 and 2;
  - slice R;
  - step 5's browser change;
  - two small **operator scripts** (not server functions), each with a dry run, a receipt and a line in that district's own log:
    - one appoints a district's first administrator;
    - one turns `setFamilyMessagingMode` and `setTeamsNoticeSwitch` for a district.
- **No new server function before the second district.** F1 to F5 come with step 3, after.
- **Until step 3, no member of staff enters the second district through the app.** That meets Q4 to the letter.
  - Support is by ticket.
  - A fix is an operator script run from the company account, with its receipt.
  - The console route is logged by Google's data-access logs (decision 9).
- **Who turns the second district's messaging switches:** platform staff (the owner, from the company account), with the script, on the district's written request. Both are off for a new district anyway.
- **What the owner does himself:**
  - creates the company account and its hardware key, by **about 12 January**;
  - deploys the rules at January step 6 (slice R inside it);
  - says yes to each slice's pull request and merge;
  - gives the go-ahead for step 5;
  - names the second district's first administrator.
- **The calendar, honestly:**

  | When | What |
  | --- | --- |
  | 18 Dec to about 5 Jan | Steps 1 and 2, slice R |
  | By about 8 Jan | Slice R in the draft |
  | Week of 12 Jan | Rules deployed at January step 6; company account created |
  | By about 15 Jan | The browser change |
  | Week of 19 Jan | Step 5, after January step 4's backfill |
  | Week of 26 Jan | The second district (January step 8) |
  | February | Step 3 (2 to 3 weeks) |

  **There is no slack.** A week's slip in any of these moves the second district into early February. The pace is set mostly by reviews and the owner's yeses over the holidays, not by building.
- **The risk:**
  - Support for the second district is slower for its first weeks: by ticket and script, not by looking.
  - An urgent problem there means a script or the console, not the app.
  - The owner's own `ai` and `reset` tabs, and `diagnosePathSkill`, are unavailable from step 5 until step 3.

### Option B: everything first

- **Built before the second district:** all of option A, plus step 3 (F1 to F5, read-only entries, the entry rules lines, the district's list of entries) and its own rules deploy.
- **What the owner does himself:** the same as A, plus a second rules deploy (or one later deploy carrying both), and his yes to F1 to F5 now.
- **The calendar, honestly:** step 3 is 2 to 3 weeks, and its rules must be deployed before its switch goes on. **The second district would sign in in mid to late February at the earliest.**
- **The risk:**
  - The first customer waits about a month longer.
  - More new code goes live in the same weeks as January's switches.
  - Staff can look inside the second district from day one, logged and visible to it.

**Recommendation: A.** It keeps every decision the owner made (Q1, Q4, Q40) and the late-January date, with no new server function before then. What it gives up is staff looking inside the new district through the app for its first few weeks, and a new district needs that least.

---

## 7. Questions only the owner can answer

Each has a recommended default. Nothing is built on a default without his yes.

| # | Question, in plain words | Recommended default |
| --- | --- | --- |
| O1 | **A or B (section 6)?** A: the second district signs in late January, and staff cannot look inside it through the app until February; support there is by ticket and script. B: staff entry is built first, and the second district waits until mid to late February. | **A.** |
| O2 | Approve the eight new server functions F1 to F8 (sections 3 to 5)? | Under A: F1 to F5 for February; F6, F7 and F8 each when their slice comes. Under B: F1 to F5 now. |
| O3 | A "school administrator" role, reopening "no campus admin in version 1", for the restroom pass's school views only? | Yes, and limited to features that name it. |
| O4 | Who may appoint a school administrator? | A district administrator of that district (and staff inside an entry). Never another school administrator. |
| O5 | What may a school administrator see beyond the pass's school view? **A school administrator who teaches no class would, as a "teacher", see every assignment and every answer key in the district, the question bank, and the modelling labs, and could make assignments** (the list in section 5). | They see their school's classes, rosters and grades: **not in version 1.** One who teaches no class signs in as `schoolStaff`, which the rules and teacher tools grant nothing; one who teaches keeps only what every teacher has. |
| O6 | Which campuses does the current district have in MathMaster, and which school does each teacher teach at? | His list of campuses; each teacher's school confirmed by him or the district, never guessed; one pass on his yes. |
| O7 | A class with no school yet, under a per-school setting: on or off? | Off, unless the district chose "all schools". |
| O8 | When a district administrator ends a staff entry, how fast must it stop? At once on the server either way. In the browser's direct reads: at once (one extra record read on each check, only inside entries) or within the hour (no extra read)? Also: read-only from the first day (decision 2, about a week of step 3)? | At once; and read-only from the first day. |
| O9 | Who is the second district's first administrator? | The district names them, and platform staff appoint them by script (A) or inside an entry (B). The current district starts with his account alone and appoints others itself (Q6). |

**Already his, not reopened:**
- creating the company account (Q1);
- the claims switch;
- the go-ahead for step 5;
- a second approval for a permanent deletion (R4);
- who else may see the pilot report's class-by-class version.

---

## 8. What this lane changed

- This page, and the lane's status file.
- **No code, test, rules, index or build change.**
- The counts, label reads, address checks, the read-only candidates and the rules list in section 5 were found by scripts run in a scratch directory, not committed.
