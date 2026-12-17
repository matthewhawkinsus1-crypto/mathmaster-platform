# The district-administrator build plan: an adversarial read (2026-12-17)

The audit lane's read of `docs/plans/2026-12-17-district-admin-build-plan.md` on `claude/lane-roles-district-admins` at `265552dae` (a plan, no code), asked by the lead with four questions. The code it rests on was read on the spine at `c2bac2b9e`. Nothing was built or run: these are findings for the lane, not a verdict.

## In short

1. **The wait for steps 1 to 5 is only partly forced.** Steps 1, 2 and 4 and the move of the master key are forced by the owner's Q1. Step 3 (entering a district, the two-to-three-week piece) is forced by nothing he decided: "no standing access" is also met by no access. It is forced only if staff must work inside the second district through the app in its first weeks. That is a choice to put to him, with its costs (A1).
2. **One thing on the critical path is missing from the slices: the rules.** The owner's account loses `rootAdmin` at step 5, and the 97 rules lines that grant his screens their reads ask for `rootAdmin()`. Nothing in steps 1 to 5 teaches the rules `districtAdmin`, and a rules change is his own deploy (A2).
3. **A sign-in "in no district" does not exist on the server in January.** Before `claimRequired` it is read as the current district; after it (January step 7, before the second district) the request wrapper refuses it, `enterDistrict` and the 13 platform callables included (B1).
4. **An expired entry becomes a district administrator of the current district** as the plan words it (C1), and an entry on the staff member's own account inherits that account's standing labels (C2).

## 1. Must a second district wait for steps 1 to 5?

**A1. Partly. What each decision forces, read against the code:**

| The owner's decision | What it forces | Why |
| --- | --- | --- |
| Q1: the master account is company-owned, with a hardware key, before any second district | Step 4; the list of step 1; the gate split of step 2; the owner's address leaving the platform list | `requireRootAdmin` passes one written address. To take the master key off a customer's account without taking his district's tools from him, the 38 callables must first be sorted into "the platform's" and "a district's", which is step 2 |
| Q4: no standing staff access; an entry is logged, time-limited and visible to the district's administrator | **Nothing, if no member of staff enters.** | It forbids a standing account. It does not require that an entry exists. Until step 3 ships, "staff do not enter the second district through the app at all; support is by operator script with a ticket and a receipt" meets it to the letter |
| Q40: the administrator sees only the district on its own sign-in | Nothing in this plan | It is delivered by January's steps 6 and 7 (the enforced rules, `claimRequired`), both before step 8 |

So the piece that can follow the second district is **step 3**, and with it the platform's own screen of step 5. What that costs, for the owner to weigh (the plan's O1 should offer it rather than say "the other way is a standing account"):

- For the second district, the 14 callables that "stay with platform staff, inside an entry" cannot be run until entries exist. Two of them are operational, not one-time: `setFamilyMessagingMode` and `setTeamsNoticeSwitch`. Say who turns those for a district before step 3.
- The plan has the second district's first administrator "appointed by the company account inside an entry". Without entries that is an operator script with a dry run, as the plan already does for the owner's own `roles` at step 5.
- The district's "list of entries" screen has nothing to show, since there are none.

What cannot follow, and the plan is right about: the second district's own administrator needs steps 1 and 2, the label on their sign-in, **and** the browser and rules reading it (A2), or they are an administrator with no screen.

**A2. HIGH. The rules are on the critical path and are in no slice.** `rootAdmin()` in the rules is `teacher() && admin && rootAdmin` (`firestore.rules.district-draft:33-37`, the same in `firestore.rules`), on 97 lines. Step 5 withdraws `admin` and `rootAdmin` from the owner's account and gives it `districtAdmin`; step 5's files are browser files only; the rules change is named only at step 6, as a removal. Between them the owner's account, and the second district's administrator from the first day, read nothing the administration screens read directly. A slice is missing: the rules accept `districtAdmin` wherever they accept `rootAdmin()`, in the caller's own district, as a draft, **deployed by the owner before step 5's withdrawal**. It needs its rows in the isolation tables (a district administrator of B against A's records: every cell refused). Section 6's sizes do not include it.

**A3. LOW. Step 5's "then" has no order that is safe to stop in.** Three changes to the owner's account (the role added, the address off the list, the old labels withdrawn) are listed as one "then". If the second happens and the first did not take, nobody is the current district's administrator. State the order, the check after each (sign in, open one class, run one district callable), and the way back.

## 2. The third gate and the 14 callables

**B1. HIGH. "A sign-in in no district" (step 2, `requirePlatformAdmin`) is not something the server has.** `callerDistrictId` reads a sign-in with no district as the current district until `claimRequired`, and refuses it once `claimRequired` is on (`functions/shared/districtTenancy.mjs:259-270`). The six of the 34 callables I opened are each wrapped in `withCallerDistrict` (`rebuildPathCoverage`, `getPathRuntimeStatus`, `managePlatformHealthReporting`, `diagnosePathSkill`, `assignmentAiSelfTest`, `listAdminAuditLog`; I did not open the other 28), and the wrapper decides the district before the handler runs. `claimRequired` goes on at January's step 7, before the second district. So in the state the plan is written for:

- the company account, which by decision carries no district, is refused by the wrapper on the 13 platform callables and on `enterDistrict` itself: it can never enter;
- and until step 7 it is not "in no district" at all: it is in the current district, so any check written as "the sign-in's district equals the one asked" passes for the current district.

The plan needs a named set of callables that run with no district (the wrapper has one such list today, `FIRST_SIGN_IN_CALLABLES`, `functions/lib/districtRequest.js:119`), with the test that nothing in it reads or writes a district's records; and `isDistrictAdmin` must compare the label on the sign-in itself, never `callerDistrictId`.

**B2. HIGH. The plan converts the 57 address checks and leaves the direct label reads.** Section 1 counts 14 server reads of `.rootAdmin` in 7 files; step 2 moves only the `isRootAdminEmail` calls. Most label reads sit beside an address check and move with it, but not all: `functions/lib/fullAssignmentRepair.js:27` answers "administrator" for `token.rootAdmin === true && token.admin === true` and asks no address. Step 1 keeps `admin` and `rootAdmin` "unchanged, beside the new labels" for an address on the list, so the company account carries them outside any entry, and that branch is reachable across districts with no entry and no log line. Two changes: the company account is never given `admin`, `rootAdmin` or the teacher role (the owner's own decision, "the platform account can never be a teacher anywhere", then also keeps it out of every `rootAdmin()` rule, which needs `teacher()`); and step 2's new test pins every read of the label by the syntax tree, not only the calls of one function.

**B3. MEDIUM. The three lists are counted, not named.** Section 1 gives 13, 11 and 14 by kind ("the six migrations and storage switches", "the two support tools"). The owner's rule on the page is that every function is named, and step 2's test will pin three lists by name. Print them. From `ADMIN_ONLY_OPERATIONS` the sums work (34 + 4 = 38), but "the two support tools" cannot be told from the page: `diagnosePathSkill` and `listAdminAuditLog`, or `getPathRuntimeStatus`? `listAdminAuditLog` matters most: it reads a district's audit log, and whether a district administrator, staff inside an entry, or both may call it is not said.

**B4. MEDIUM. Whose address does `requireEnteredPlatformAdmin` read?** It asks for "the entry's own labels and an address on the platform list". If the entry signs in under its own account (C2 recommends it), that sign-in has no address. The gate should read the staff member from the entry's record, named by an id on the sign-in, and check that record is open (which also closes C4).

**B5. MEDIUM. Read-only is refused in two places, and one of them is not deployed.** The wrapper refuses every callable not on a read-only list (not printed: it is a list of names, and belongs on the page); the browser's own writes are refused only by the draft rules. Until the owner deploys those, a "read-only" entry can write whatever the deployed rules let that sign-in write. Either step 3's switch may not go on before that deploy (say so in step 5's order), or the entry's sign-in is given no label the deployed rules grant anything to, and that is tested against the deployed file.

**B6. LOW.** "Until step 3 is on, `requireEnteredPlatformAdmin` also accepts today's administrator." After step 5 "today's administrator" no longer exists as an address on the list. Say that this fallback ends when `districtEntry` goes on, not at step 5, and test the state in between.

## 3. The entry sign-in (R1)

**C1. HIGH. An expired entry is read as "no district", and "no district" is the current district.** Step 3: "the server's `callerDistrictId` reads an expired entry as 'no district'". Before `claimRequired`, no district means the current district, and the expired sign-in still carries `districtAdmin: true`. So an entry into district B that has run out is, on the server, a district administrator of the current district, for as long as its session lasts. An expired entry must be **refused**, by the wrapper, before any gate, whatever the switches; the rules' line likewise (a refusal, not an empty district that later lines treat as "unstamped").

**C2. HIGH. Which account is the entry?** `mintSignInToken(uid, claims)` signs in as `uid`; labels in the token win over the account's "for as long as that session lasts" (`functions/functionsCommon.js:599-603`), but labels the token does not mention stay. If the entry is minted for the staff member's own account, the session carries that account's standing labels (`platformAdmin`, and `admin` and `rootAdmin` while step 1 keeps them) beside `districtAdmin`, which is exactly what R1 says it does not. And "revokes the tab's sessions" revokes by account: it ends the staff member's platform sign-in in every tab too. Mint each entry for an account of its own (an id made from the entry's id, no address, no role but the entry's), so the labels are only the entry's, the end revokes only the entry, and one sign-in can never carry two districts.

**C3. MEDIUM. "For that tab only" is not something a sign-in can promise.** The browser keeps one sign-in for all tabs of a profile by default; kept per tab, it is copied when a tab is duplicated. Use an in-memory sign-in in a second app instance, and say plainly that the limits that hold are the ones on the label (one district, one expiry, one entry record), not the tab. Say also whether a staff member may hold two open entries at once (two districts, in two windows). One at a time is the simple rule, and `enterDistrict` can refuse a second.

**C4. MEDIUM. Ending early does not end it.** Revoking stops the session being renewed; the token already issued is good for up to an hour, and a callable does not check for revocation. So "the district's 'end this entry' stops it at once" is, as written, "within the hour". Since the gate must read the entry's record anyway (B4), have the wrapper refuse an entry whose record is ended: one read per call, in entries only.

**C5. LOW.** The audit line is written before the sign-in is returned, which is the right order; if minting then fails, the district's log says someone entered who did not. Write "asked to enter", then "entered" once the sign-in is issued, or one line whose wording is true either way.

## 4. The school administrator

Read for whether it widens what anyone reads today.

- **It does not, through the records.** `teacherDirectory` is server-only in the rules (`firestore.rules:2680`), so `roles` and `schoolAdminOf` are read by no browser; `schools` is server-only; `schoolAdminOf` kept apart from a teacher's `schools` is right, for the reason given.
- **D1. MEDIUM. It does, through the sign-in, for a school administrator who is not a teacher.** "They are otherwise a teacher" gives a principal or an assistant principal the teacher sign-in. Whatever the rules and callables grant to any active teacher of the district, with no class of their own, that person now has: list it (the rules that ask only `teacher()` or `authorizedTeacher()`, and the callables that ask only for a teacher) and put the list in O5, because the owner's answer there ("not in version 1") is about classes, rosters and grades, and this is the same question by another door. If the list is not empty, a school administrator who teaches no class needs a sign-in role of their own that the rules grant nothing to.
- **D2. LOW.** `requireSchoolAdmin` passes "a school administrator whose staff record lists that school, and the school is in the caller's district". Check the staff record's own district as well as the school's: a staff record is keyed by address, and the same address could hold a record under two districts once districts are separate.
- **D3. LOW.** `listDistrictSchools` is open to "a teacher or administrator of that district". It returns names only; say that it returns closed schools to administrators alone, if that matters to a district.
- **D4. LOW.** "A pass started before its class had a school is in no school's view." Then the school switch's `'all'` case produces passes no school administrator can ever see, only the district's counts. That is consistent; the restroom lane should say it to the owner in the same words.

## Claims checked

Right: the split of `ADMIN_ONLY_OPERATIONS` (34 in `functions/`, the pilot report's two apart); `rootAdmin()` needing the teacher role; the staff record and `schools` being server-only; `mintSignInToken` as the one place a sign-in token is made; the January order (rules at step 6, `claimRequired` at step 7, the second district at step 8). The section 1 counts were not re-measured.
