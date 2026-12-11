# A dress rehearsal of two districts, in the emulators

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
| 3a | Write district B's record | `scripts/write-district-record.mjs --district <B>` | **Refused: "No district profile".** The script builds a record only from the district list kept in the program's code. Written instead through the library the script uses, given a profile made for B. The reader then listed both as active. | Gap 4 |
| 3b | (Consequence of 3a) | Backfill and claims tools, for A | Both refuse for A as soon as B has a record: "Other districts have records". | Gap 8 |
| 3c | Add B's teacher, class and a student the way an administrator does today | `setTeacherAccess`, `saveClass`, `createStudentAccount`, called by the administrator | All four new records (staff, class, student, student alias) **landed in district A.** The administrator's sign-in carries district A, and every server write is stamped with the caller's own district. | Gap 6 |
| 3d | B's teacher and students sign in, every switch of the chain on | Real sign-in: email, and ID and PIN | **All refused**: "This account is not assigned to a district." The server knows a district only from the list in the program's code, and B is not on it. **Before refusing the PIN sign-in, the server wrote the student's alias record stamped district A, and made a sign-in account with no claims.** | Gaps 5, 15 |
| 3e | B's teacher signs in with the label switch off, stamping on | Real sign-in | Signed in, but **the sign-in rewrote the teacher's own staff record from district B to district A.** | Gap 7 |
| 4a | Both present: the server, for B's teacher (with a session carrying B, which the server cannot issue today, so set by hand) | `listClasses`, `setStudentName`, `resolveSignedInRole` | `listClasses` gave B's teacher both of A's classes. `setStudentName` on an A student was refused (teacher of record). Every call that stamps refused B's session ("not assigned to a district"). Control: A's teacher sees A's classes. | Measured; see "What keeps B out of A" |
| 4b | Both present: the browser, under today's rules | Direct reads from B's teacher's and B's student's browsers | Refused: an A student's grades (to both), A's district record. **Read: an A class and an A assignment, by either.** Controls: A's teacher reads A's student; B's student reads their own. | Measured; see below |
| 4c | Mark B "suspended" | Reader, and a call by B's teacher | The reader says "not allowed: suspended". **B's teacher is still served**: nothing asks the reader. | Gap 12 |
| 4d | A B teacher gives a B student a reward, written by a shared store that is handed no caller | `awardRewardGrant`; the request's district (piece 2) through the test switch | Today: the reward is stamped district A. With the request's district on: refused, "not assigned to a district", because B is not known yet (piece 5). Control: A's reward is stamped A. | Gap 5 (until piece 5) |
| 5a | Undo B: delete its two records | By hand (the runbook's undo for a record) | The reader lists A only; A's tools no longer refuse. **But B's teacher, class and students are still there, and A's backfill stops at B's first class.** | Gap 9 |
| 5a2 | End B with the real tools | B's record marked ended with `mark-district-ended.mjs` (dry run, then with its fingerprint); `export-district-data.mjs --execute`, `verify-district-export.mjs`, `purge-district-data.mjs` and `purge-district-accounts.mjs` (dry runs), `purge-district-data.mjs --execute`; then B's record deleted | **The first export was "not complete"**: 3 of A's records had no district (two PIN credentials and an alias, in collections step 2c did not backfill), and A's backfill refuses while B's record exists. The way out: B's record deleted, A's backfill run (the credentials run stopped at B's credential, and reached A's two only because their ids sort first), B's record written again. Then the export, check, dry runs and purge ran clean: 7 of B's records deleted, none saying B left. **Left behind:** the alias wrongly stamped A (step 3d), and B's 5 sign-in accounts (the accounts purge has no practice path). A's backfill then completed. | Gaps 16, 18, 15 (17 built) |
| 5b | Undo the label: switch off | Test switch; a teacher and a PIN student sign in again | Labels already given stay on teacher accounts and on open sessions, as the design says. **But a PIN student who signs in again loses the label**, from the account and the new session: the server sets the account's claims again, without it. Nothing removes labels on purpose. | Gap 11 |
| 5c | Undo the backfill: "delete the field from the records a report lists" | The backfill report | **The report lists no records**, only counts. A backfilled stamp and a stamp the server wrote look the same. The undo as written cannot be done. | Gap 10 |
| 5d | Undo stamping: switch off (the runbook: release the previous build) | Test switch | A new class carries no district; earlier stamps stay. | Pass |
| 5e | Undo A's record: delete it | By hand | The reader finds none; the teacher signs in and sees the same classes as on day one; the backfill refuses ("no record"). | Pass |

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

**7. A sign-in can move a record from one district to another.** With stamping on and the label off, B's teacher signed in and the server rewrote their own staff record from district B to district A (step 3e). The stamp refuses a record whose fields being written name another district. It does not look at the record already stored, and a merge then replaces the stored value.
- Today's district: no. With one district every caller resolves to it and every stored record can only hold it, at every step.
- Smallest change: `stampDistrict` in `functions/shared/districtTenancy.mjs` takes the stored record when the writer has it (`stamp(ref, record, { stored })`) and refuses when the stored district differs. Each writer that sets with a merge passes the snapshot it has already read (`resolveSignedInRole`'s staff record, `saveClass`'s class and its members). A text test beside `tests/platform/districtStamping.test.mjs` fails on any `stamp(...)` inside a set with `{ merge: true }` that passes no stored record. Server enforcement would also refuse this write later, but it would be the only protection.
- Proof: rehearsal step 3e turned round: the sign-in is refused, or the staff record still says B.
- Built now? **Yes.** The stamp does nothing while stamping is off; once it is on, the new refusal cannot fire with one district, because every stored record and every caller says the same district.

**5. The server knows a district only from the list in the program's code** (`functions/shared/districtProfileData.mjs`), not from its record. A sign-in or a roster record naming B is refused at sign-in (label switch on) and at every call that stamps: "This account is not assigned to a district" (steps 3d and 4a).
- Today's district: no, as long as no record of it names another district. One path to that exists: today's rules let a browser write `district` on records whose rules do not list their keys (the last case of `tests/rules/districtStampRules.test.mjs`). A student record carrying a wrong district would, once the label is on, make that student's sign-in fail. Follows from the code; not run.
- Smallest change: the owner's choice between (a) each new district is a code change to `districtProfileData.mjs` and a release, or (b) `callerDistrictId` and `accountDistrictId` (`districtTenancy.mjs`) accept a district the reader (`functions/lib/districtRecords.js`, `listActiveDistrictIds`) lists as active, with the profile built from its record (`profileOverridesFromRecord`). (b) makes the shared module depend on the database; the tenancy design's section 8 already plans it.
- Proof: rehearsal step 3d turned round: B's teacher and student sign in and their sessions carry district B.
- Built now? **Yes, behind a switch.** (a) A profile entry for a new district changes nothing for the current one. (b) Reading records adds a database read to the sign-in path, so it must sit behind a new switch, off, until it is measured.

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

**8. "Finish A completely, then add B" is not written anywhere.** Once B has a record, the backfill and the label tools refuse for A (backfill decision B4, step 3b). The backfill's last part (nine collections the browser rewrites whole) waits for the browser to carry its district.
- Today's district: no harm. But writing any second record (even a test district) in production before A is finished would stop A's backfill and label pass.
- Smallest change: a runbook line, and the record script refusing a second district while `backfill-district.mjs --count` finds a record of the current district without one (`scripts/write-district-record.mjs`, before the write).
- Proof: a rehearsal step that writes B's record before A's backfill is done and expects the refusal.
- Built now? **Yes.** A runbook line, and a refusal in a script nothing runs.
- Proposal for the export lane (exact change; the lead hands it over): `scripts/backfill-district.mjs` gains a read-only `--count-all --project <id> --district <id> --out <file>`: `countCollection` (`scripts/lib/districtBackfill.mjs`) over every collection of `backfillPlan()`, written as a completeness report: per collection, records, none and another-district, plus a fingerprint and the time. `writeDistrictRecord` (`scripts/lib/districtRecordWriter.mjs`), on `--execute` for a district when ANY other district's record exists or the current district's does, refuses unless given `--completeness <file>`. That file must be a report for the current district, under an hour old, with 0 records without a district in every collection, the nine the browser rewrites whole included. Proof: a rehearsal step that writes B's record before A is complete and is refused, then after the backfill and is accepted.

**9. Deleting a district's record does not undo adding the district.** After B's record was deleted, B's people and class remained, and A's backfill stopped at B's first class (step 5a).
- Today's district: no.
- Smallest change: the runbook's undo for a new district is the purge (`scripts/purge-district-data.mjs` and `purge-district-accounts.mjs`, dry run then run), then the record. The record's undo line ("delete the two records") holds only while the district has no other records.
- Proof: rehearsal step 5a with the purge tool in place of the hand deletion; A's backfill then completes.
- Built now? **Yes.** A runbook change only.
- Proposal for the export lane (exact change; the lead hands it over): no tool change is needed now that gap 17 is built. The order is runbook H: mark ended (`mark-district-ended.mjs`), export, check, purge the data, purge the accounts, then delete the two records by hand. `purge-district-data.mjs` could end its certificate with that last step written out (`scripts/lib/districtPurge.mjs`, the certificate text). The record's own undo line in the approved runbook (step 12) should read "only while the district has no other records"; that change is the lead's.

**10. The backfill's undo cannot be done as written.** The design says to delete the field "from the records a report lists". The report lists counts, not records, and a stamp the backfill wrote looks the same as one the server wrote (step 5c).
- Today's district: only if a backfill must be undone. Until enforcement nothing reads the field, so leaving it is harmless. Needed before the first backfill run.
- Smallest change: `backfillCollection` in `scripts/lib/districtBackfill.mjs` writes each stamped path to the journal and a list file beside the report (paths only, as `couldNotBeStamped` already does), and an undo mode that removes the field only where it still says this district and the record is unchanged since (the same `lastUpdateTime` condition).
- Proof: rehearsal step 5c turned round, and a platform test of the undo on the fake database.
- Built now? **Yes.** The backfill tool has never been run for real; the change is in the script.
- Proposal for the export lane (exact change; the lead hands it over): in `backfillCollection` (`scripts/lib/districtBackfill.mjs`), `stampOne` keeps, for each record it stamps, its path and the write time the update returned (`WriteResult.writeTime`). They are appended after each batch to `backfill-stamped.ndjson` beside the journal; the report names that file and its line count, and a resumed run appends. `scripts/backfill-district.mjs` gains `--undo <a finished run's directory>` (dry run by default; `--execute` with the same confirmations as a backfill). For each listed record still saying the district, it deletes the field on condition that `lastUpdateTime` equals the listed write time. A record changed since is counted and left, and the undo report lists it. Proof: rehearsal step 5c turned round (a backfill, then its undo, and every listed record back as before with nothing else touched), and a platform test on the fake database.

**12. A suspended or ended district is still served** (step 4c). The reader answers correctly; nothing calls it; its switch `refuseInactiveDistrict` is off and lives in `districtRecords.js`, not with the tenancy switches.
- Today's district: no while the switch is off. Once wired, deleting A's record (the record's runbook undo) would refuse every sign-in of A. That undo line must change on the same day.
- Smallest change: `resolveSignedInRole` and `mintSignInToken` ask `districtAllowsSignIn(callerDistrict)` behind the switch, moved into `DISTRICT_TENANCY`. This is the lead's next step 5.
- Proof: rehearsal step 4c turned round: B's teacher is refused while B is suspended.
- Built now? **Yes, behind `refuseInactiveDistrict`, off.** With it off, sign-in is exactly as today. The day it is turned on, runbook step 12's undo line must change with it.

**13. The count of sign-ins without a district has no tool.** The label design says enforcement waits until that count is zero for a school day. The count was to come from the server guard's summary line, but the guard is never installed and writes no line. (Read in the code, not run.)
- Today's district: no.
- Smallest change: `withCallerDistrict` in `functions/lib/districtRequest.js` logs one line per request whose sign-in has no label (function name only, no ids), behind a switch.
- Proof: a platform test that a wrapped callable called with no label logs one line, and none with a label.
- Built now? **Yes, behind a switch, off.** Off, nothing is logged. On, the server's log grows by one line per request without a label, which is not visible to anyone using the platform.

**15. A sign-in that is refused can still write first, in the wrong district.** B's student signed in with ID and PIN. Before refusing ("not assigned to a district"), the server wrote the student's alias record, stamped district A, and made a sign-in account with no claims (step 3d). The purge of B then could not find the alias, because it says A (step 5a2).
- Today's district: no. With one district nobody is refused this way.
- Smallest change: in `studentSignIn` (`functions/accountsFunctions.js`), work out the account's label (`signInClaimsFor(claims, record)`) as soon as the roster record is read, before the alias, the credential or the account is written.
- Proof: rehearsal step 3d turned round: after the refused sign-in, nothing new is in the database or the sign-in service.
- Built now? **Yes.** Moving the district check ahead of the writes changes nothing while the label switch is off, because the check passes every account.

**16. A district cannot be exported, and so not ended, until every record in the database carries a district.** B's first export was "not complete" because three of A's records had none. A's backfill refuses while B's record exists, and stops at any record of B. The way out (B's record deleted, A backfilled, B's record written again) reached A's records only because their ids sort before B's (step 5a2). With other ids, the two tools would lock each other out.
- Today's district: no harm, but it confirms gap 8 from the other side. A second district must not be added until the current one's backfill is complete in every collection, including the nine the browser rewrites whole.
- Smallest change: the order in the runbooks (draft constraint 4). Then either: the export treats a record with no district as the current district's once the current district's backfill is certified complete; or the backfill skips, rather than stops at, records of another district that has a record (`scripts/lib/districtExport.mjs`, `scripts/lib/districtBackfill.mjs`).
- Proof: rehearsal step 5a2 without the way out: B is exported and purged with its record in place.
- Built now? **Yes.** These are scripts nothing runs, plus a runbook order.
- Proposal for the export lane (exact change; the lead hands it over): (1) prevention: gap 8's completeness report makes the deadlock impossible for the current district. (2) Recovery, for the case the rehearsal hit: `districtRecordReasons` (`scripts/lib/districtBackfill.mjs`) accepts other districts' records when each is valid, and `stampOne` then counts a record that says one of THOSE districts as `otherDistrict` and goes on, in place of stopping. It still stops at a record that names a district with no record. The export (`scripts/lib/districtExport.mjs`) is unchanged: it is right to call itself incomplete while records without a district exist. Proof: rehearsal step 5a2 without the way out: A's backfill runs with B's record in place, then B is exported and purged.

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

**18. The sign-in accounts purge has no practice path.** `scripts/purge-district-accounts.mjs --execute` opens only the live services, so the rehearsal could run its dry run but not the deletion. B's 5 sign-in accounts were left (step 5a2).
- Today's district: no.
- Smallest change: the emulator branch the claims tool already has (`openAccountsAndDatabase` in `scripts/lib/districtDataCli.mjs`), used by the accounts purge, with the storage step skipped or pointed at the storage emulator.
- Proof: rehearsal step 5a2 runs the accounts purge, and no account of B is left.
- Proposal for the export lane (exact change; the lead hands it over): `openAdminServices` (`scripts/lib/districtDataCli.mjs`) gets the branch `openAccountsAndDatabase` already has: with `FIREBASE_AUTH_EMULATOR_HOST`, `FIRESTORE_EMULATOR_HOST` and `FIREBASE_STORAGE_EMULATOR_HOST` all set, and a `demo-` project, it opens the three without credentials and says so. Otherwise nothing changes. `tests/integration/districtExportPurge/firebase.json` adds the Auth and Storage emulators, so its suite can run the accounts purge end to end.

## For the owner (one line each, not decided here)

- Who the platform administrator is, and whether that account belongs to a district: the label tool today makes it district A's (gap 6). Recommendation: decide before the label pass runs, since the pass writes it.
- How staff reach a second district (gap 6): the owner's decision 40 says only through a deliberate, audited path. Recommendation: build that path before the second district, not after.

## What the rehearsal did not change

No file under `functions/`, `src/`, `scripts/`, `firestore.rules`, and no switch default. No test hook had to be added: the tools' emulator-only settings and the test switch were enough.
