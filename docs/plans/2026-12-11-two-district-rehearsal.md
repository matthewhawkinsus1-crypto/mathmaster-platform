# A dress rehearsal of two districts, in the emulators

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-11
**What this is:** every piece of the district work was built on its own, behind switches that are off. This rehearsal runs them together, in the order the runbooks give, on a practice copy of the database and the sign-in service on one machine (the Firestore and Auth emulators). Nothing touched a real project. Nothing in the program, the rules, the tools or the switches was changed to make it pass.
**How to run it:** `npm run test:two-district-rehearsal:emulator` (about one minute). The file is `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`. It is not part of the required checks: CI runs every `*.test.mjs` under `tests/integration` (`tests/platform/integrationSuiteCoverage.test.mjs`), so this file is named differently and run only by its own npm script. Whether it should join CI is the lead's call.
**Reads with:** `2026-12-10-district-go-ahead-runbooks.md` (the two runbooks), the backfill, sign-in claims, server enforcement and rules enforcement designs of 2026-12-10, and the rules lane's `2026-12-10-callable-isolation-today.md` (on `claude/lane-rules-matrix`, not merged).

## How the rehearsal was set up

- **District A** is the district the platform has today, under its real id. It starts the way production is now: a teacher, a class, three students with grades, an assignment, a student's sign-in entry, and records under the students (answers, attempt signals). No record says which district it belongs to.
- **District B** is made up, as a second customer would be: a teacher, a class, two students.
- **People sign in for real**: each has an account in the practice sign-in service, signs in the way the app does, and asks the server for their role. Every request goes to the real server code, the way a browser sends it.
- **Switches** were turned on only through the doors built for tests: a test switch inside the test, and the tools' own "practice only" settings, which they refuse to honour anywhere but the emulators.
- **Each step is checked by the test.** Where something does not work, the test records what actually happens. When a gap below is closed, the line that records it fails, and is changed with this page.

## Every step

"Pass" means the step did what the runbook or design says. "Gap" means it did not, or there is nothing to do it with; the number points to the list below.

| # | Step | Done with | What was seen | Result |
|---|---|---|---|---|
| 1 | "Today": district A with no district field anywhere | Records written directly; a teacher, a student (email) and a student (ID and PIN) sign in | 17 records, none with a district. Sign-ins carry a role and no district, the PIN session included. | Pass |
| 2a | Runbook step 12: write district A's record | `scripts/write-district-record.mjs`, plain, then `--execute --project <practice project>` | Plain run printed the two records and wrote nothing. `--execute` wrote exactly what was printed (status active, 30-day wait, staff access audited). A second run said "unchanged". The teacher's class list did not change. | Pass |
| 2b | Runbook step 11: turn on stamping for new records | Test switch `stampNewWrites` | A class the administrator made carries district A. **Also:** the teacher's existing staff record was stamped at their next sign-in, because the server rewrites it with a "merge" at every sign-in. Records nobody wrote stayed as they were. | Pass, with gap 3 |
| 2b2 | Stamping on, one district: what each kind of write does to a record that already exists | `saveClass` (a "set with merge" on the class and on each of its students), `setStudentName` (an "update"), each on a record with no district and on one that already has it | Set with merge, no district before: **the record gains the district** (the class and its student). Update, no district before: **left without one**; the change itself is made. On records that already carry the district, both kinds keep it and nothing is refused. | Pass, with gap 3 |
| 2c | Backfill old records, one collection at a time | `scripts/backfill-district.mjs` plain (the plan), then `--count`, then `--execute`, for classes, studentDirectory, teacherDirectory, assignments, grades | The plan listed the collections in order (`assignments` and `grades` after the rest, the nine the browser rewrites whole last) and opened no database. With stamping off the tool refused before opening the database. `--count` said 4 grades records, 3 with no district (the fourth was stamped in step 2b2). Each run stamped what had no district and counted what already had one. Every old record gained the district and nothing else. Records under the students were not touched. A second run changed nothing. | Pass |
| 2d | Turn on the sign-in label, and give it to accounts that do not sign in again | Test switch `issueDistrictClaim`; `scripts/backfill-district-claims.mjs`, plain, then `--execute` | A teacher signing in again received district A. The tool gave it to the 2 accounts that had not (the student, the administrator) and left the teacher, who already had it. The student's open session, and the PIN student's open session from step 1, showed district A at their next refresh, without signing in again. | Pass |
| 2d2 | A student signs in with ID and PIN, label on | `studentSignIn`, then the token it answers with | The token the server minted carries district A, and so do the account and the session. The one record the sign-in wrote (the student's alias) carries district A. | Pass |
| 2e | Read the district's record through the reader | `functions/lib/districtRecords.js` | Read back as written; listed as the one active district; "may sign in". | Pass |
| 3a | Write district B's record | `scripts/write-district-record.mjs --district <B>`; then the library, with and without the current district's completeness report | The script refuses a district not in the program's list ("No district profile"; gap 4). Through the library: **refused while A is not complete** (two of A's collections had records without a district), written once A is backfilled and counted complete (gap 8, closed by the connectors lane, `7d8752a3`). The reader then lists both as active. | Gap 4; gap 8 closed |
| 3b | (Consequence of 3a) | Backfill and claims tools, for A | A's typed backfill (`--district`) is **refused** once B has a record, naming `--district-from-anchors`: with two districts, a typed district would stamp B's unstamped records too (the lead's decision, 2026-12-13; the export lane). The pass over accounts still refuses: "Other districts have records". | Gap 16: the backfill runs from anchors |
| 3b2 | The readiness report for A and for B (read only) | `scripts/district-readiness.mjs` (the connectors lane's); a second run through its library with `knownDistrictsFromRecords` on | A: ready. B: not ready on line 8 alone, "known to the server". With `knownDistrictsFromRecords` on: B ready, line 8 ready. Neither run writes anything. Since release R1 the checkout stamps new records, so with two active districts and `scopeJobWalks` off both A and B are also not ready on line 9, the scheduled jobs (the R6 rule: no second active district while stamping is on and `scopeJobWalks` is off). The test pins that text; every other line of A's is as before. | Pass |
| 3c | Add B's teacher, class and a student the way an administrator does today | `setTeacherAccess`, `saveClass`, `createStudentAccount`, called by the administrator | All four new records (staff, class, student, student alias) **landed in district A.** The administrator's sign-in carries district A, and every server write is stamped with the caller's own district. | Gap 6 |
| 3d | B's teacher and students sign in, every switch of the chain on | Real sign-in: email, and ID and PIN | **All refused**: "This account is not assigned to a district." The server knows a district only from the list in the program's code, and B is not on it. **Before refusing the PIN sign-in, the server wrote the student's alias record stamped district A, and made a sign-in account with no claims.** | Gaps 5, 15 |
| 3e | B's teacher signs in with the label switch off, stamping on | Real sign-in | Before piece 4: signed in, and **the sign-in rewrote the teacher's own staff record from district B to district A.** Now: the sign-in is refused ("That record belongs to another district.") and the record still says B. | Gap 7 closed |
| 4a | Both present: the server, for B's teacher (with a session carrying B, which the server cannot issue today, so set by hand) | `listClasses`, `setStudentName`, `resolveSignedInRole` | `listClasses` gave B's teacher both of A's classes. `setStudentName` on an A student was refused (teacher of record). Every call that stamps refused B's session ("not assigned to a district"). Control: A's teacher sees A's classes. | Measured; see "What keeps B out of A" |
| 4b | Both present: the browser, under the rules with their switch on (step 3a) and off | Direct reads from B's teacher's and B's student's browsers | Refused: an A student's grades (to both), A's district record. **Switch on: an A class and an A assignment refused too, to both. Switch off: read** (measured 27 December, with the promoted rules). Controls: A's teacher reads A's student; B's student reads their own. | Measured; see below |
| 4c | Mark B "suspended" | Reader, and a call by B's teacher; `refuseInactiveDistrict` through the test switch | The reader says "not allowed: suspended". Switch off: **B's teacher is still served**. Switch on: B's teacher and B's PIN student are refused at sign-in, with no claims set, and B's teacher's session that carries B is refused before the handler, with "Your district cannot use MathMaster right now." A's teacher and PIN student are served, with A on the token. | Pass (behind the switch) |
| 4d | A B teacher gives a B student a reward, written by a shared store that is handed no caller | `awardRewardGrant`; the request's district (piece 2) and B known from its record (piece 5), through the test switch | Today: the reward is stamped district A. With the request's district on: refused, "not assigned to a district", because B is not known. With `knownDistrictsFromRecords` on as well: written, and stamped B. Control: A's reward is stamped A each time. | Pass (behind the switch) |
| 4e | Stamping on: an A request over a record stored as B's (piece 4b) | `applyStudentAttendanceExtension` (the administrator), `saveClassRewardCatalog` (A's teacher), `setMyCcmrPlan` (A's student), each over its record seeded as B's; then the same records as A's; then a PIN setup (`studentSignIn` with a class code) over a credential seeded as B's | The writers that hand in the record they read are refused, "That record belongs to another district.", and nothing is written (not even the extension's grant: the transaction is refused whole). A Class Points award was tried first and refused even without its hand-in: its account write carries the stored account's district forward, which the stamp already refuses. Over A's records each is written and stamped A. The PIN setup is refused the same way and the B credential is unchanged (since 2026-12-29: it now reads the credential in the transaction that writes it; before, the B credential was rewritten as A). Over the same credential as A's the student is set up | Pass (piece 4b) |
| 5a | Undo B: delete its two records | By hand (the runbook's undo for a record) | The reader lists A only; A's tools no longer refuse. **But B's teacher, class and students are still there, and A's backfill stops at B's first class.** | Gap 9 |
| 5a2 | B's record again, to end it | The library, with the completeness report; `scripts/mark-district-ended.mjs` | Refused without the completeness report (gap 8); written with it, A having been complete since 3a. Marked ended with the tool (gap 17). | Pass |
| 5a3 | B's export with one stray record of A | `export-district-data.mjs` | "Not complete": one record without a district refuses it. The stray record removed. | Pass (measured) |
| 5a4 | End B with the real tools | `export-district-data.mjs --execute`, `verify-district-export.mjs`, both purge dry runs, `purge-district-data.mjs --execute`, then `purge-district-accounts.mjs --execute` twice (the list, then `--plan <its sha256>`), with the storage emulator; then B's record deleted | 8 of B's records deleted (7, and since piece 5 the reward 4d stamps B); none saying B left. Left behind: the alias wrongly stamped A at 3d (gap 15; closed behind the switch since piece 3). **The accounts purge proves none of B's 5 sign-in accounts, so it deletes none:** B's staff record, written by hand (gap 6), has no `uid`; an account with an email is never a provable student account; the PIN student's account, whose sign-ins were refused, has no claims naming the student (listed unproven, with 4a's session account). Nothing else is deleted, and the planning run deletes nothing. A's backfill then completed. | Pass; the accounts left are gap 18's remainder |
| 5b | Undo the label: switch off | Test switch; a teacher and a PIN student sign in again | Labels already given stay on teacher accounts and on open sessions, as the design says. **But a PIN student who signs in again loses the label**, from the account and the new session: the server sets the account's claims again, without it. Nothing removes labels on purpose. | Gap 11 |
| 5c | Undo stamping: switch off (the runbook: release the previous build) | Test switch | A new class carries no district; earlier stamps stay. | Pass |
| 5d | Undo the backfill, after stamping is off (its runbook's order) | `scripts/undo-district-backfill.mjs`, dry run then `--execute`, from the classes run of step 2c | The class the backfill stamped lost the field and nothing else; the class the server stamped when it was made kept it; nothing else in the database moved. | Pass (gap 10 closed) |
| 5e | Undo A's record: delete it | By hand | The reader finds none; the teacher signs in and sees the same classes as on day one; the backfill refuses ("no record"). | Pass |
| 6 | The fresh start's student purge, on A after every undo (runbook step 4; `scripts/purge-students.mjs`) | The real tool, with the real batch deletion | The plan deletes nothing. Carried out with `--delete-kept-records` and the batch confirmation (the owner's decision of 2026-12-12), all 4 roster rows are gone with what is under them. The class and the teacher's directory entry are as they were, and so is the assignment, less the purged students' own entries (an extension), which the rule takes out of a shared record. The teacher signs in and still has the class. | Pass |

## What keeps B out of A, as measured with both present

Nothing here reads the district yet for a decision: server enforcement and the rules switch are not built into the spine (the rules draft is on the rules lane's branch). What keeps B out of A today is each check that was already there for one district.

**Holds today:**
- A student's grades: refused to another district's teacher (teacher-of-record rule) and student (own record only), in the browser and through `setStudentName`.
- A district's own record: no browser reads it.
- Every server call that stamps refuses a session naming a district the server does not know. That refusal is a side effect (gap 5), not enforcement.

**Does not hold today:**
- `listClasses` hands every district's classes to any teacher (the rules lane's baseline has it in its highest class, with six more callables).
- In the browser, any signed-in person reads any class and any assignment.
- The rules lane's callable baseline (242 callables, on `claude/lane-rules-matrix`) and the rules isolation matrix (159 paths) are the full measurement. This rehearsal repeats a few of their cells with the whole chain switched on and finds them the same: turning on the stamp, the backfill and the label changes none of them.

## Gaps

The numbers are kept from the first version of this page; 15 to 18 were found when the PIN sign-in and the ending of a district were added. They are listed by **when each must be closed**. For each:
- **Built now?** whether it can be closed now, with no visible change and nothing touching production, behind today's switches (for the gaps that must be closed before a second district).
- **Today's district:** whether it can hurt the one district that exists, with the switches as they are now, and at each runbook step (record written, stamping on, backfill, label).
- **Smallest change:** a proposal only. Nothing here was changed.
- **Proof:** the test that would show it closed.

### Before stamping is turned on for the current district

**3. Runbook step 11 says "existing records are not touched. Updates to existing records are not touched." For a set with merge, that is false today.** Measured (step 2b2): with one district and stamping on, a "set with merge" on an existing record with no district adds the district to it. A plain update leaves it without one. On a record that already carries the district, both keep it. Writers that set with merge: the teacher's own staff record at every sign-in (`resolveSignedInRole`), every student of a class whose period or teacher changes (`saveClass`), and any other writer that sets with a merge.
- Today's district: no harm at any step. It is the same value, nothing reads it, and no rule refuses a stamped record (`tests/rules/districtStampRules.test.mjs`). But the runbook's check ("a record created before has none") will find old records in `teacherDirectory`, `classes` and `grades` that have one, and a reader of the runbook would take that for a fault.
- Smallest change: the runbook's sentence, in `docs/plans/2026-12-10-district-go-ahead-runbooks.md`, step 11 "What it is" and "Check it worked": "an existing record the server saves with a merge gains the district; plain updates do not". No code change.
- Proof: rehearsal step 2b2 already holds the behaviour; the page is the change.
- Done by the lead on 2026-12-11 (commit 69079531b on the spine).

### Before a second district exists

These cannot hurt the current district at any runbook step, unless a line below says otherwise. They block, or make unsafe, the day a second district is added.

**7. Closed (piece 4 of the callers' district design): a sign-in can no longer move a record from one district to another.** With stamping on and the label off, B's teacher signed in and the server rewrote their own staff record from B to A (step 3e). Now the stamp is handed the stored record by every merge writer that holds it (107 of 157; the 50 that hold none are listed), and refuses one that names another district. Step 3e now sees the sign-in refused and the record still B. Left for the lead: the 30 district records written with a merge by writers that hold none, and the stamped sets without a merge.

**5. The server knows a district only from the list in the program's code** (`functions/shared/districtProfileData.mjs`), not from its record. A sign-in or a roster record naming B is refused at sign-in (label switch on) and at every call that stamps: "This account is not assigned to a district" (steps 3d and 4a).
- Today's district: no, as long as no record of it names another district. One path to that exists: today's rules let a browser write `district` on records whose rules do not list their keys (the last case of `tests/rules/districtStampRules.test.mjs`). A student record carrying a wrong district would, once the label is on, make that student's sign-in fail. Follows from the code; not run.
- Smallest change: the owner's choice between (a) each new district is a code change to `districtProfileData.mjs` and a release, or (b) `callerDistrictId` and `accountDistrictId` (`districtTenancy.mjs`) accept a district the reader (`functions/lib/districtRecords.js`, `listActiveDistrictIds`) lists as active, with the profile built from its record (`profileOverridesFromRecord`). (b) makes the shared module depend on the database; the tenancy design's section 8 already plans it.
- Proof: rehearsal step 3d turned round: B's teacher and student sign in and their sessions carry district B.
- Built now? **Yes, (b), behind `knownDistrictsFromRecords`, off** (piece 5 of the callers' district design). With it on, a district whose record is active and valid is known; the current district keeps its checked-in profile. Step 4d proves it for a write; 3d's sign-in with B known is not yet rehearsed.

**4. The record script cannot make a record for a new district.** `scripts/write-district-record.mjs` builds the record only from the district list in the code and refuses any other id (step 3a).
- Today's district: no.
- Smallest change: follows gap 5. Under (a), nothing. Under (b), the script takes `--profile <file>` (the district's settings as a file), checked by `districtRecordProblems` before anything is written.
- Proof: rehearsal step 3a turned round: the script writes B's record.
- Built now? **Yes.** It is a script; nothing runs it.

**6. There is no way to create a record for another district through the server.** Every server write is stamped with the caller's own district. The administrator's sign-in carries district A, so `setTeacherAccess`, `saveClass` and `createStudentAccount` put B's teacher, class and student in district A (step 3c).
- Today's district: no. At the label step the administrator is given district A, as the owner's decision 40 expects.
- Smallest change: an explicit target district on those three administrator tools (`functions/accountsFunctions.js`), checked against the reader (active), written to the audit log, and used for the stamp in place of the caller's (`districtStampFor` in `functions/lib/districtStamp.js` given a district instead of the caller's sign-in). This is the "deliberate, audited path" of decision 40, and its shape is the roles design's.
- Proof: rehearsal step 3c turned round: each record lands in B.
- Built now? **Yes.** A new optional argument; leaving it out keeps today's behaviour exactly. The administrator's screens need not change until the argument is used.

**8. Closed (the connectors lane, `7d8752a3`): a second district's record is written only once the current district is complete.** `backfill-district.mjs --count-all` writes a completeness report, and `write-district-record.mjs --execute` refuses a second district's record without a fresh, unedited, COMPLETE one. Steps 3a and 5a2 run it. Runbooks A and G carry the order.

**9. Addressed in draft runbook H (the connectors lane's wording): the undo of a new district is ending it, not deleting its record.** Order: mark ended, wait out the retention period, export and check, purge the data, purge the accounts, then delete the two records by hand. The approved runbook's step 12 undo line should read "only while the district has no other records"; that change is the lead's.

**10. Closed: the backfill's undo** (the connectors lane, `dd506e8e`; on this branch from the spine at `e8a51b19`). Each run writes the list of what it stamped, with each write's time, and `scripts/undo-district-backfill.mjs` takes the field off exactly those records that have not been saved since. Rehearsal step 5d runs it. The finding was: the report listed counts, not records, and a backfilled stamp looked the same as a server's.

**12. A suspended or ended district is still served** (step 4c). The reader answers correctly; nothing calls it; its switch `refuseInactiveDistrict` is off, and since piece 5 it is in `DISTRICT_TENANCY` with the other switches. With `knownDistrictsFromRecords` on, a district from a record that is not active is no longer known. The checked-in district is still served whatever its record says.
- Today's district: no while the switch is off. Once wired, deleting A's record (the record's runbook undo) would refuse every sign-in of A. That undo line must change on the same day.
- Built (the lead, 2026-12-11), behind `refuseInactiveDistrict`, off:
  - **At sign-in:** `signInClaimsFor` (`functions/lib/districtClaims.js`), which both `assignClaims` and `mintSignInToken` use, asks before any claim is set or token minted. It asks about the district the account's own record names, else the label, else the current district.
  - **At the wrapper:** `withCallerDistrict` asks about the request's district, or the district a label names when the platform does not know it, before the handler runs.
  - **What it refuses:** only a district whose record says "being set up", "suspended" or "ended". No record, or a record that is not valid, is not refused by this switch.
  - **When a read fails:** the last answer is kept. An instance that never had one allows.
  - **The refusal names no status.**
  - Off: nothing is read, and the records reader is not loaded (`tests/platform/districtInactiveRefusal.test.mjs`).
- Proof: rehearsal step 4c turned round: B's teacher and PIN student are refused at sign-in and at the wrapper while B is suspended; A is untouched.
- Turning it on is a separate step, the owner's go-ahead. Its runbook step requires the readiness report's record line READY for the current district in the same release. Runbook step 12's undo line ("delete the two records") stays safe: a district with no record is not refused by this switch.
- The server keeps a district's record a minute per instance, so a suspension takes effect within a minute.

**13. The count of sign-ins without a district has no tool.** The label design says enforcement waits until that count is zero for a school day. The count was to come from the server guard's summary line, but the guard is never installed and writes no line. (Read in the code, not run.)
- Today's district: no.
- Smallest change: `withCallerDistrict` in `functions/lib/districtRequest.js` logs one line per request whose sign-in has no label (function name only, no ids), behind a switch.
- Proof: a platform test that a wrapped callable called with no label logs one line, and none with a label.
- Built now? **Yes, behind a switch, off.** Off, nothing is logged. On, the server's log grows by one line per request without a label, which is not visible to anyone using the platform.

**15. A sign-in that is refused can still write first, in the wrong district.** B's student signed in with ID and PIN. Before refusing ("not assigned to a district"), the server wrote the student's alias record, stamped district A, and made a sign-in account with no claims (step 3d). The purge of B then could not find the alias, because it says A (step 5a2).
- **Closed behind `requestDistrictFromAccount`** (piece 3 of the callers' district design): with the switch on, the PIN sign-in reads the roster record first and refuses an unknown district before writing anything; rehearsal step 3d checks it.
- Today's district: no. With one district nobody is refused this way.
- Smallest change: in `studentSignIn` (`functions/accountsFunctions.js`), work out the account's label (`signInClaimsFor(claims, record)`) as soon as the roster record is read, before the alias, the credential or the account is written.
- Proof: rehearsal step 3d turned round: after the refused sign-in, nothing new is in the database or the sign-in service.
- Built now? **Yes.** Moving the district check ahead of the writes changes nothing while the label switch is off, because the check passes every account.

**16. Closed (the connectors lane, `3208da79`), then changed (the export lane, from-anchors): the backfill and the export no longer lock each other out; with a second district's record present, the typed backfill refuses and names `--district-from-anchors`, which finds each record's district from its class, teacher or student.** A second district's sound record no longer stops the current district's backfill: that district's records are counted and left, and only a record naming a district with no record stops it. The export is unchanged: it is right to call itself incomplete while any record has no district (step 5a3).

**17. Built: a tool marks a district ended, and undoes a mistaken mark** (`scripts/mark-district-ended.mjs`, `scripts/lib/districtEndMark.mjs`). It was found because no tool did this: the purge refuses unless the record says "ended" with the day it ended, and the record script never changes a record. The tool changes those two fields and nothing else. It needs the project, the district, the operator, a new directory for the receipt, "I understand this writes" and the plan fingerprint its dry run printed. The undo takes the mark's receipt and works only while the record is still what the mark made it. Its own suite: `npm run test:district-end-mark:emulator` (port 8196, in `full-platform-suite.yml` beside the backfill's), and `tests/platform/districtEndMark.test.mjs`. The rehearsal's step 5a2 now marks B ended with it.

**1. No runbook after the first two steps.** The steps with a tool or a design and **no runbook** (no dry run to read, no check that it worked, no undo for the person running it):
1. the backfill, collection by collection: the small collections, then `assignments` and `grades`, then the nine the browser rewrites whole;
2. turning on the sign-in label (`issueDistrictClaim`);
3. the pass over existing accounts (`scripts/backfill-district-claims.mjs`);
4. wiring the reader into sign-in (`refuseInactiveDistrict`, gap 12);
5. installing the server guard in counting mode, and reading the count of sign-ins without a district (gap 13);
6. the rules switch (the draft on the rules lane's branch) and server enforcement;
7. adding a second district: its profile or record, its people and classes (gaps 4 to 6 and 8);
8. ending a district: export, purge of data and accounts, deleting the record (gap 9).
- Today's district: no harm. Each step is unsafe to run without its runbook, and each runbook is needed before its own step: 1 to 3 before the backfill and the label for the current district, the rest before a second district.
- Smallest change: one runbook per step, in the form of the first two.
- Proof: none in code; the lead's review.
- Built now? **Yes.** These are documents: drafts are in `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`.

### Tidy

**2. Two documents give the first two steps in different orders.** The runbooks and the lead's handoff say: the record first, then stamping. The backfill design's "order of a real backfill" says stamping first, then the record. Either order works; the rehearsal did the record first.
- Today's district: no.
- Smallest change: steps 1 and 2 of "The order of a real backfill" in `2026-12-10-district-backfill-design.md` swapped to match the runbooks.
- Proof: none in code.

**11. The label's undo is uneven, and nothing removes a label on purpose.** The claims design says labels already written stay and are ignored. Measured (step 5b): teachers' and open sessions' labels stay, but **a PIN student who signs in again with the switch off loses the label**. The server sets the account's claims again, without it, and mints a token without it. After an undo, some accounts have the label and some do not. The label is also not ignored: while stamping is on, the server reads it to decide a new record's district, whatever the label switch says.
- Today's district: no harm. Every label says the current district, and a missing one is read as the current district.
- Smallest change: the claims design's undo sentence, and the draft Runbook B. A `--remove` mode on the claims tool only if a full undo is ever wanted.
- Proof: rehearsal step 5b already holds the behaviour.
- What the undo runbook should therefore say (put in draft runbook B): "Turning the label off does not take labels away. Teachers, and students who do not sign in again, keep theirs. A student who signs in with ID and PIN loses theirs at that sign-in. Until the switch is on again, some accounts carry the label and some do not. Nothing reads it for a decision until enforcement, and a missing label is read as the current district, so nobody sees a difference. Do not turn on enforcement, the rules switch or `claimRequired` while the label is off. To return to one state, turn the switch on again and rerun runbook C."

**14. Closed: the PIN sign-in is now rehearsed** (steps 1, 2d, 2d2, 3d, 5b). Its findings are gaps 11 and 15.

**18. The sign-in accounts purge runs in the rehearsal (step 5a4), and deletes none of B's 5 accounts.** Its practice path in the emulators is the connectors lane's (`bb1fd875`); its two runs (the list, then the list's sha256) are rehearsed with the storage emulator. It deletes only what B's export proves is B's, and here it proves nothing, for three reasons that are the rehearsal's and gap 6's, not the tool's: B's staff record was written by hand without the teacher's `uid`; an account with an email is never a provable student account (B's email student); and B's PIN student's account has no claims naming the student, because its sign-ins were refused. Once a server path makes another district's people (gap 6), the rehearsal should make B's people that way and see the purge delete them. Open, behind gap 6.

## For the owner (one line each, not decided here)

- Who the platform administrator is, and whether that account belongs to a district: the label tool today makes it district A's (gap 6). Recommendation: decide before the label pass runs, since the pass writes it.
- How staff reach a second district (gap 6): the owner's decision 40 says only through a deliberate, audited path. Recommendation: build that path before the second district, not after.

## What the rehearsal did not change

No file under `functions/`, `src/`, `scripts/`, `firestore.rules`, and no switch default. No test hook had to be added: the tools' emulator-only settings and the test switch were enough.
