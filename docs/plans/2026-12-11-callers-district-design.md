# Which district is this request in? One answer for the server

**Date:** 2026-12-11
**Status:** design, options and a recommendation; nothing built. Written for the lead before any code. It comes from the two-district rehearsal (`2026-12-11-two-district-rehearsal.md`, gaps 4, 5, 6, 7 and 15).
**Reads with:** the claims design and the server enforcement design (2026-12-10); `functions/shared/districtTenancy.mjs`; `functions/lib/districtStamp.js`, `districtRequest.js` and `districtRecords.js`.

## Is the lead's reading right?

The reading: the server answers "which district is this caller in?" from the one built-in profile, so every caller is the current district.

**Right for three of the five gaps, and the root of a fourth. Gap 7 is a second problem.** Read in the code:

- **One function answers, and its default is the current district.** `callerDistrictId(auth)` (`districtTenancy.mjs`) returns the sign-in label when there is one. With no label it returns `resolveDistrictProfile().id`, which is always the one current district. A label is accepted only if the district is in the list in the program's code (`districtProfileData.mjs`). Everything else asks this function: `districtStamper` (through `districtStampFor` in `districtStamp.js`), `requireDistrictFeature`, `familyOutreach` and the request wrapper `withCallerDistrict`.
- **Most writes do not pass the caller at all.** 102 call sites pass `request.auth` to `districtStampFor`, and 92 call it with nothing: helpers inside callables (for example `reauthorizeStudentRecords` in `accountsFunctions.js`), triggers, jobs and the outboxes. Another 21 call `districtStamper()` with nothing, inside the shared stores (`latePassStore`, `rewardActionStore`, `studentAssignmentOverrideStore`, `liveChallengeClassPoints`, `rewardGrantStore`, `latePassBonus`). All of these stamp the current district whoever is calling. A district B teacher with a B label would still write district A records through any of them.
- **Gap 15 (the PIN sign-in).** `studentSignIn` asks `districtStampFor(request.auth)` before anyone is signed in, so it gets the current district. It writes the alias and the credential with that stamp, and only then reads the student's own record through `signInClaimsFor` and refuses. The account's own record is the right source; it is read too late.
- **Gap 6 (the administrator's tools).** `setTeacherAccess`, `saveClass` and `createStudentAccount` stamp with the administrator's own district. There is no way to say "this is for district B".
- **Gap 5.** The list of districts the server knows is the code's list. A district with a record but no entry in the list is refused everywhere.
- **Gap 4** is the record script reading the same list. It follows from gap 5.
- **Gap 7 is different.** Even with the right request district, the stamp checks only the fields being written, not the record already stored, and a merge overwrites. One answer makes gap 7 easy to close (compare the stored district with the request's), but it does not close it alone.

## Options

| | A. Each writer works it out | B. One answer per request, carried with the request (**recommended**) | C. Stamp from the record being written |
|---|---|---|---|
| How | Every one of the ~215 stamp sites is given the right district by hand. | The request wrapper works out the district once, at the start of each request, and keeps it for the whole request. `districtStampFor()` and `districtStamper()` with no argument ask the request now running. | Each write copies the district of the record it touches or its parent. |
| New records | Right if every site is right. | Right, from one place. | No answer for a new top-level record. |
| Cost per request | Varies. | 0 reads with a label. 1 read (the account's own record, cached per sign-in for 60 s) without. | 1 read per write. |
| Fails closed | Only site by site. | In one place. | No. |

**Recommendation: B.** The request wrapper (`districtRequest.js`) already exists and is applied to 116 callables. Its storage (`AsyncLocalStorage` in `districtGuard.js`) already answers "the request now running". Triggers and jobs already have `withRecordDistrict` and `withEachDistrict`. B moves the one decision there and makes everything else ask.

## The one answer

`requestDistrict()`: the district of the request now running, decided once by the wrapper.

1. **A callable with a sign-in label**: the label, if the district is known and active.
2. **A callable signed in with no label**: the account's own record. For a teacher, `teacherDirectory/{email}`. For a student, `grades/{studentId}`. This is the same rule `accountDistrictId` already applies at sign-in.
3. **A callable before sign-in** (`studentSignIn`, `getAssignmentByLaunchId`): whatever the request names, through its own record. For `studentSignIn`, the roster record of the student ID typed, read **before** any write. This closes gap 15.
4. **A trigger**: the record's district (`withRecordDistrict`, as built). **A job**: the district it is running for (`withEachDistrict`).
5. **Staff acting for another district** (gap 6, the owner's decision 40): only through an explicit, audited "entered district" on the request, checked against the district records.
6. **No answer**: the current district while it is the only district (today's behaviour). Once the switch for "no default" is on, **refused**, never guessed.

"Known" (gap 5) becomes: in the code's list, **or** listed by `listActiveDistrictIds()` from the records (one query, cached 60 s per instance).

## What each gap becomes

| Gap | Under B | Rehearsal step that turns from gap to pass |
|---|---|---|
| 5 | A district with an active record is known, and its label is accepted. | 3d: B's teacher and student sign in, and their labels say B. 4a: `resolveSignedInRole` accepts B's session. |
| 4 | The record script takes the district's settings from a file, or from its record. Small, separate. | 3a: the script writes B's record. |
| 15 | The PIN sign-in decides from the roster record before writing. | 3d: B's refused PIN sign-in writes nothing. Once B is known, it signs in and its alias says B. |
| 6 | The administrator's three tools take an entered district; the stamp uses it. | 3c: the teacher, class and student land in B. |
| 7 | The stamp, given the stored record, refuses when its district differs from the request's. Each merge writer passes the snapshot it has already read. | 3e: B's sign-in leaves the staff record at B, or is refused. |
| the 113 stamp sites with no caller | Ask `requestDistrict()`. | A new rehearsal step: a B teacher's write through a shared store (a Late Pass) is stamped B. |

## Cost

- With a label: no read.
- Without one: one read of the account's own record, cached per sign-in for 60 s.
- The known-districts list: one query per instance per minute.
- Once everyone carries a label (runbook C done, and the count from runbook E at zero), the read never happens.

## Switches: byte for byte today until each is turned on

Each switch goes in `DISTRICT_TENANCY` and is off as shipped. Off, every answer is exactly what it is now: the label if known, otherwise the current district.

1. `knownDistrictsFromRecords`: gap 5, the list from records.
2. `requestDistrictFromAccount`: rules 2 and 3, the account's own record when there is no label, and the PIN sign-in deciding before writing.
3. `staffEnteredDistrict`: rule 5, the administrator's entered district.
4. `claimRequired` (exists): rule 6, no default.

Gap 7's stored-record check needs no switch. With one district it can never refuse.

**Tests that hold "off is today":** each switch off, `requestDistrict()` equals `callerDistrictId(auth)` for every kind of caller, and the stamp sites give the same records. The 18-mutation rehearsal already pins today's answers.

## Order, against the draft runbooks A to H

1. Build all of it with every switch off, and the stamp sites asking `requestDistrict()`. Nothing changes.
2. After runbooks A (backfill) and C (pass over accounts), and with the count of runbook E running: turn on `requestDistrictFromAccount`. Every account then has a labelled or stamped record, so the answer is the same district, read differently.
3. Before runbook G (adding a district): turn on `knownDistrictsFromRecords` and `staffEnteredDistrict`, and close gap 7.
4. Before G writes the second district's record: turn on `claimRequired`, once runbook E's count has been zero for a school day.
5. Runbook F (rules and enforcement) reads the same `requestDistrict()`.

## Rule 5, staff entering another district: options only (the lead, 2026-12-11: build nothing yet)

Its shape depends on the owner's decision on staff access (decision 40: only through a deliberate, audited path; `approvalRequired` or `audited` on each district's record).

| | a. A district chosen per request | b. A session entered for a time | c. A separate staff account per district |
|---|---|---|---|
| How | The administrator's tools take `enteredDistrict` on each call. The wrapper checks it against the active records, writes one audit line in that district, and the request is in that district. | A server call "enter district X for N minutes" writes an entry record (and, in `approvalRequired` mode, waits for the district admin's yes). The wrapper reads it once per request, and the request is in X until it ends. | Staff sign in with an account labelled for one district. |
| Audit | One line per call. | One line per entry, plus the guard's counts per request. | The account itself. |
| `approvalRequired` | Hard: an approval per call. | Natural: the approval is for the entry. | Natural: the district creates the account. |
| Cost | No read (the record list is cached). | One read per request, cached. | None. |
| Browser | Every administrator screen sends the district. | One "enter" screen. | A second sign-in. |

**Leaning: b.** It fits both modes of decision 40, keeps one audit record per visit, and the screens change in one place. It is not built until the owner decides staff access.

## Piece 1, built (2026-12-11)

- `requestDistrict(auth)` and `decideRequestDistrict` live in `districtTenancy.mjs`, with the switches `requestDistrictFromAccount` and `knownDistrictsFromRecords`, both off. `staffEnteredDistrict` is not declared: per the lead, nothing is built for rule 5.
- Every wrapper loads the tenancy module and tells it where the request is kept. `withCallerDistrict` makes the one decision, reading the caller's own record only when the switch is on and the sign-in has no label, kept for a minute per sign-in.
- Off, every answer is `callerDistrictId(auth)`, for the nine callers of the wrapped-function proofs, a PIN student, a trigger and a job, inside each wrapper and outside, with no read (`tests/platform/districtRequestDistrict.test.mjs`).
- Outside a wrapped request, with `claimRequired` on, the answer is **refused**. `tests/platform/districtRequestCoverage.test.mjs` prints how many functions are not yet wrapped (138 at this commit) and fails if `claimRequired` is on while any is left.
- The context was checked against the real database library (`tests/integration/districtGuard/requestDistrictContext.test.mjs`). It survives awaits, a transaction's every attempt including a retried one, batched writes, Promise.all, setTimeout, setImmediate, BulkWriter callbacks, an event listener and a nested wrapped call, with two requests at once.
- Where it is lost: work started before the request (a timer set outside any request) runs as no request, with today's answer. No callable is known to do that; the stamp sites will be checked for it in piece 2.
- One thing to watch from piece 2 on: the request is registered in the tenancy module when a wrapper first loads it, which every wrapper now does before its handler runs.

## Piece 2, built (2026-12-11)

- `districtStamper(auth)` asks `requestDistrict(auth)` in place of `callerDistrictId(auth)`. That single change reaches every one of the ~215 stamp sites: the 113 with no caller (92 `districtStampFor()` calls and 21 `districtStamper()` calls in the shared stores), and the 102 that pass `request.auth`. No other site computes a district for a stamp: nothing else calls `stampDistrict` or `callerDistrictId` for a write.
- Off: for the nine callers and a writer with no caller, five places, stamping on and off, inside a wrapped request and outside, the stamp equals `stampDistrict(place, record, callerDistrictId(auth))`, value and refusal. The stamping, trigger, declared-before-use and every wrapped-function proof pass unchanged.
- On: a writer with no caller stamps the trigger's record district, the job's district, or refuses with the request.
- **Found while doing it:** the shared stores call `districtStamper()` themselves, not through `districtStampFor`, so a district refusal from them reached the browser as a bare `INTERNAL`. `withCallerDistrict` now turns the tenancy module's own refusal into the refusal the browser should see (its code and message), and leaves every other error untouched. No such refusal arises with the switches as shipped.
- Rehearsal step 4d. A B teacher gives a B student a Practice Pass through `awardRewardGrant` (whose store is handed no caller). Today it is stamped A. With the request's district on, it is refused ("not assigned to a district") until B is known (piece 5), when it is stamped B.
- Two readers of the caller's district are not stamps and still ask `callerDistrictId`: the feature switches (`districtFeatureGate.mjs`) and family outreach (`familyOutreach.js`). Both are outside the files this piece may change; the lead decides.

### Piece 2, second commit (after the spine at e8a51b19)

- Two switches for the connectors lane's settings move, both off, added as given: `readDistrictSettings` and `dualWriteDistrictSettings`. The frozen switch list in `districtStamping.test.mjs` has them. That lane will call `requestDistrict()` from `functions/lib/sharedSettings.js`; its signature is unchanged (`requestDistrict(auth = null)`).
- After the spine's newly wrapped modules (live challenge and others), 109 functions are not yet under the wrapper (callable 99, event 3, schedule 4, https 3).

## Piece 3, first commit: the feature switches and family outreach ask the same answer (the lead's decision)

- `districtFeatureEnabled` (`districtFeatureGate.mjs`, and through it `requireDistrictFeature`) and family outreach's profile (`familyOutreach.js`, `districtProfile`) ask `requestDistrict(auth)`, as the stamp does. So the feature gate and the stamp can never disagree about whose district it is.
- A known district's profile now comes from one place, `districtProfileOf(id)` in `districtTenancy.mjs`. `callerDistrictId`, `accountDistrictId`, the feature gate and family outreach all use it. Today it is the checked-in list. A test-only stand-in (`standInDistrictProfilesForTest`) adds districts for tests, and nothing in the program can. Piece 5 adds the active records there, behind `knownDistrictsFromRecords`.
- Off: for the nine callers and no caller, inside a wrapped request and outside, every feature's answer and family outreach's profile are what they were (`tests/platform/districtRequestDistrict.test.mjs`).
- Two districts through the stand-in:
  - B's teacher, with a B label, is judged by B's switches: family messaging off, and `assertDistrictFeatureOn` refuses with "This is not turned on for your district." A's teacher is judged by A's.
  - With the request's district on, a B teacher with no label is judged by B through their own record, and gets B's outreach profile (B's own time zone). Outside any request, they get today's answer.
- `familyOutreach.js` exports `districtProfile`, so its tests can reach the function itself.

## Piece 3: the PIN sign-in decides before any write

- With `requestDistrictFromAccount` on, `studentSignIn` first finds the roster record the typed ID names: the alias if there is one, else a case-insensitive match on the roster, else the ID as typed. It reads that record's district and settles the request's district from it, before the throttle count, the credential, the alias or the sign-in account is written.
- A record naming a district the platform does not know is refused there ("not assigned to a district"), having written nothing. With no roster record, there is nothing to decide from, and the sign-in refuses such an ID itself further on, as today.
- Everything the sign-in writes afterwards is stamped with the settled district: the PIN, the alias and the count of wrong PINs. The district guard gained `settleRequestDistrict(district)`: a request that began with no district takes one, once. The two helpers are reached through a small module of their own, `functions/lib/districtSignIn.js`, so the backend's text with the wrapper taken out stays as it was.
- Off: the database and sign-in-service calls, recorded in order for five cases (first time with the class code, again with the PIN, a wrong PIN, not on the roster, not on the roster with the class code), are exactly those recorded from the code before this piece. They are pinned in `tests/platform/studentSignInDistrict.test.mjs`.
- On: the decision's reads come first and write nothing, and then the very calls of before follow. An unknown district is refused with nothing written and no sign-in account touched. Through the stand-in, B's PIN, alias and wrong-PIN count are stamped B.
- The rehearsal's step 3d now checks that with the switch on, B's refused PIN sign-in writes nothing (gap 15, closed behind the switch).
- Cost with the switch on: one alias read and one roster read before the sign-in's own. A student with no alias yet also costs a roster scan, which the sign-in already does once.

## Piece 4: the stamp checks the stored record (gap 7)

- `stampDistrict(place, record, district, { stored })`, and so every `stamp(ref, data, { stored })`, takes the record already stored when the writer holds it: a snapshot, existing or not, or its data. With stamping on, a stored record that names **another** district is refused: "That record belongs to another district." A stored record with no district (every record before the backfill), one of this district, or nothing stored is not refused. With stamping off nothing is checked and the record comes back untouched, so nothing changes today.
- **Every stamped write with a merge was surveyed: 159 in all.**
  - **110 hand in the record they already hold**: 107 at first, and since the lead's answer three more. Two are the writes of a teacher's Classroom connection, which hold its snapshot when they write. The third is the class migration's roster write: its one roster query now also asks for `district`, a field more on the same read. `tests/platform/districtStampStoredMigration.test.mjs` proves it with stamping on: a roster record of another district is refused, and one with no district is moved and stamped. The classes the migration creates are written before the roster, so a refused migration leaves them made. The variable at each site was found by reading the enclosing function, and the insertions were checked to be each stamp call's last argument.
  - **A known limit:** the list's test reads text. It sees that a write hands the stamp a variable, not that the variable holds the record written. That is proven by running the writer where a test can (the class migration). For the two Classroom connection writes, it is checked by reading only; the test file says so beside its reader.
  - **49 hold none and are listed, not given a read** (`tests/platform/districtStampStored.test.mjs`, which fails on any new merge write that does neither). Of the 49, 21 write records under another record (live challenge player rows, summaries and diagnostics, a student's progress records), which the stamp never stamps. The other 28 are district records the writer has not read; whose they are is below.
  - **What the test counts as a merge write:** a `.set(` (a reference's, a transaction's or a batch's), and `setSharedSetting(db, name, value, options)`, which hands its options to a `.set(` inside `functions/shared/sharedSettingsDocs.mjs` where the caller's stamp cannot be seen. A merge is `merge: true` or `mergeFields:`. The shared settings writes with a merge are two, both listed: family messaging's settings (`SETTINGS_PATH[0]`) and the discipline form's status, which the nightly batch writes with no caller and no read. The third shared settings write, the Teams notice switch, has no merge.
- **Whose record each of the 28 is** (each enclosing function read; the list in the test names it as `who`). **The lead's answer (2026-12-11): `bulk` and `named` are what enforcement must cover; `own` and `noCaller` are left alone.**
  - **bulk** (7), must be covered: many people's records in one roster pass, whose ids come from data rather than from the caller, so one pass can reach another district's records. The class migration's new classes, the Classroom roster link batch (roster records 2, and the link records), the live challenge invites, the warm-up credit, and a class's Teams sync record (the scheduled publish writes every linked class; bulk in both lists, the lead, 2026-12-11).
  - **named** (8), must be covered: one record the request names, behind the function's own check. A student's PIN reset, the Google link's alias, a live challenge's experience, the weekly path's Classroom setting, the answer releases, the account-merge record, and the exam sessions (2: a teacher's reset, and the student's own retest, also reachable by a proctor and the automatic finish).
  - **own** (8), left alone, because a caller writing their own record is in their own district: discipline settings (2), outreach settings, the Teams notice default, the outreach guard (2), the Classroom course mapping, a live challenge room the same call made.
  - **noCaller** (5), left alone, because the request is in the district of the record or run that started it: the grade-sync audit (2), the checkpoint state, family messaging's settings, the discipline form's status.
  - **Read earlier, not handed in, and staying listed** (the lead: no new reads, and no snapshot held across awaits just for this): 9 of the 28.
    - Three keep a field or a reference, not the snapshot: the roster link batch's student record, the invite snapshot (its reference only), and the roster link records (query data).
    - Four read the record inside a transaction or a helper and keep no copy: the principal report, the outreach guard (both its writes), the warm-up credit and the answer release.
    - The two grade-sync audits hold one only at some of their callers, and their helper takes none.
- **Rehearsal step 3e turned round:** B's teacher, signing in with no label and stamping on, is refused, and the staff record still says B.
- **A stamped set without a merge** on a record that exists also replaces its stored district: piece 4b, below.

## Piece 4b: the stamped sets without a merge (the lead's decisions, 2026-12-11)

A set without a merge replaces the whole stored record; with stamping on it gives the record the caller's district. The survey read each of the **183** (186 before the spine moved) in its function. Worst path decides: a copy read on only some paths counts as none.

**What was done, in the lead's order:**
1. **One record for the set and the stamp.** Two grading writes (the held-recovery audit, the attendance extension grant) minted a new id twice, so the stamp was told about a record that is never written. Each now mints one reference. Nothing written changes: both records are under a student's grades, which the stamp leaves as they are.
2. **The record's reference, not a collection's name.** 23 stamps on sets without a merge were handed a collection's name (19 in the survey; 4 more use a dotted name such as `COLLECTIONS.GRANTS`). Each is now handed the set's own reference, written out again in the stamp. All are fixed ids, so both name the same record, and other contracts' text stays as it was. Still stamped with a name, outside this order: about 15 merge writes, 2 `.create(` calls, 1 shared-setting write, and 7 `.add(` calls (which can have no reference before the write).
3. **85 hand in the stored record** (`{ stored: name }`). Each name is a whole read of the same record, in the same transaction that writes it, with no write to that record before it in the handler. Four use a one-line lookup in a query already read (a grant chosen from the held passes).
4. **98 are listed**, with why (`tests/platform/districtStampStoredUnmerged.test.mjs`):
   - **New id every time (38):** nothing can be stored there yet.
   - **Not handed in although a copy is read (16), the lead's rule: a stale or masked copy handed in is worse than none, because it looks checked.**
     - Read outside the transaction that writes (11): the student credential at sign-in (handed in since 2026-12-29), the roster record, the override archives, the pre-production reset, the Teams sync targets, and the six content-release manifest writes (the second write in each of the three handlers is also stale).
     - Read with a field mask that leaves out the district (1): the assignment key shadow.
     - Not in scope at the write (3): the Test Cycle record (only its caller holds it), an override absorbed in a chunk (only the planner holds it), a retroactive accommodation event (inside an inner block).
     - The account combine's KEEP records (1): the lookup of the read copy can come back empty for a record that is stored. It is also a record under the KEEP account.
   - **What enforcement must cover:**
     - **District records, nothing held (33)**, by whose: bulk 11, named 11, noCaller 9, own 2. (14 of these are read-but-not-handed ones above; the other 2, the accommodation event and the KEEP records, are under another record.)
     - **Records under another record (27):** these carry no district of their own (the stamp leaves them as they are). The question is the **parent's** district: `grades/{student}` (15), `examSessions/{id}` (4), `liveChallengeRooms/{room}` (4), `liveChallengePrivate/{room}` (1), `teamsSyncClasses/{class}` (3). Does the handler hold the parent? In the same transaction: 20. Read outside it: 3 (a Teams report card, the live standings on one of four paths, a path session's evidence). Only a caller holds it: 2 (Teams mirror and gradebook). Not held: 2 (an exam's evidence events; a live challenge's evidence, which reads the grades but keeps only their ids).

**For the owner's later list (not changed here):**
- The class join code is a short random code, checked for a clash up to five times; the last one generated is written unchecked. A pre-existing quirk.

**Proof.** The two guard tests read text (the known limit of piece 4): `tests/platform/districtStampOneRecord.test.mjs` (no stamp on a minted id; no name where the set has a reference) and `tests/platform/districtStampStoredUnmerged.test.mjs` (every write hands in or is listed, with what it is). Each was broken on purpose and went red: a hand-in dropped, the shorthand `{ stored }`, an unknown `who`, an unlisted write, a reverted reference, a minted id. With stamping off nothing written changes; the wrapped-function proofs and the rehearsal pass unchanged. **Run with stamping on (rehearsal step 4e, the lead's request):** three of the 85, one for each kind of caller (an administrator's attendance extension, a teacher's reward list, a student's CCMR plan), each over its record stored as district B from a district-A request: refused, "That record belongs to another district.", with nothing written (the extension's grant neither); each was broken on purpose (its hand-in removed) and the step went red. Over A's records, written and stamped A. A writer that builds its record from the stored one, as the Class Points award does with the account, carries the stored district forward and is refused by the stamp's own check, hand-in or not; that one proves nothing about the hand-in and is not used. And one of the 16 not handed in, the PIN setup's credential (read outside the transaction that writes): stored as B, it is **not** refused and is rewritten as A. Measured, not only listed.

<details><summary>The 183, each read in its function (line numbers at this commit)</summary>

| Write | Outcome | Record | Id from |
|---|---|---|---|
| accountsFunctions.js:483 | listed, named; read outside the transaction that writes | `studentCredentials/{studentIdKey}` | normalized student id key |
| accountsFunctions.js:696 | new id | `classJoinCodes/{code}` | random join code (generateJoinCode) |
| accountsFunctions.js:942 | listed, named; read outside the transaction that writes | `grades/{studentId}` | requested student id |
| accountsFunctions.js:967 | new id | `adminAuditLog/{auto}` | .doc() auto id |
| accountsFunctions.js:1790 | handed in (`progressSnap`) | `platformMigrations/studentAssignmentOverrides` | constant migration id |
| accountsFunctions.js:1847 | handed in (`progressSnap`) | `platformMigrations/studentAssignmentOverrides` | constant migration id |
| accountsFunctions.js:1890 | handed in (`progressSnap`) | `platformMigrations/studentAssignmentOverrides` | constant migration id |
| accountsFunctions.js:2169 | listed, bulk; read outside the transaction that writes | `assignmentOverrideArchives/{archiveId}` | query result doc id |
| accountsFunctions.js:2427 | listed, noCaller; read outside the transaction that writes | `adminControl/preproductionReset` | constant doc path |
| accountsFunctions.js:2922 | handed in (`playerSnapshot`) | `liveChallengePrivate/{roomId}/players/{studentId}` | roomId + studentId |
| accountsFunctions.js:2932 | handed in (`inviteSnapshot`) | `liveChallengeInvites/{studentId}` | studentId |
| accountsFunctions.js:3083 | new id | `adminAuditLog/{auto}` | .doc() auto id |
| accountsFunctions.js:3163 | new id | `adminAuditLog/{auto}` | .doc() auto id |
| accountsFunctions.js:3553 | new id | `studentAccountMerges/{auto}` | .doc() auto id |
| accountsFunctions.js:3584 | new id | `studentAccountMerges/{mergeId}/parts/{index}` | part index under fresh auto-id merge doc |
| accountsFunctions.js:3611 | under `grades/{keepId}`; parent held: same-transaction; lookup of the read KEEP data can come back empty for a stored record (grouped by assignment); handed in it would look checked. Under the KEEP account. | `grades/{keepId}/{workSubcollection}/{docId}` | retire account doc id copied to keep |
| accountsFunctions.js:3626 | new id | `adminAuditLog/{auto}` | .doc() auto id |
| authoringFunctions.js:382 | new id | `assignmentRepairHistory/{auto}` | .doc() auto id |
| authoringFunctions.js:388 | new id | `assignmentRepairAudits/{auto}` | .doc() auto id |
| authoringFunctions.js:412 | new id | `assignmentPlatformIssues/{auto}` | .doc() auto id |
| authoringFunctions.js:907 | new id | `assignmentVersionEvents/{auto}` | .doc() auto id |
| authoringFunctions.js:1151 | new id | `assignmentVersionEvents/{auto}` | .doc() auto id |
| authoringFunctions.js:1495 | new id | `assignmentVersionEvents/{auto}` | .doc() auto id |
| authoringFunctions.js:1640 | new id | `assignments/{auto}` | .doc() auto id (new release assignment) |
| authoringFunctions.js:1667 | new id | `assignmentRepairAudits/{auto}` | .doc() auto id |
| authoringFunctions.js:1705 | new id | `assignmentPlatformIssues/{auto}` | .doc() auto id |
| authoringFunctions.js:1717 | new id | `assignmentVersionEvents/{auto}` | .doc() auto id |
| authoringFunctions.js:2085 | listed, named | `assignmentDeletionLog/{assignmentId}` | deleted assignment id |
| classroomFunctions.js:405 | new id | `oauthStates/{state}` | crypto.randomBytes(16) hex |
| gradingFunctions.js:367 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/responseInspectionEvidence/{assignmentId}__q{index}` | assignmentId + questionIndex |
| gradingFunctions.js:392 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/evidenceEvents/{eventKey}` | stable hash of student/assignment/question/variant + attempt number |
| gradingFunctions.js:705 | handed in (`receiptSnapshot`) | `studentSubmissionReceipts/{studentId}__{actionId}` | studentId + client actionId |
| gradingFunctions.js:752 | handed in (`receiptSnapshot`) | `studentSubmissionReceipts/{studentId}__{actionId}` | studentId + client actionId |
| gradingFunctions.js:854 | handed in (`receiptSnapshot`) | `studentSubmissionReceipts/{studentId}__{actionId}` | studentId + client actionId |
| gradingFunctions.js:918 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/responseInspectionEvidence/{assignmentId}__q{index}` | assignmentId + questionIndex |
| gradingFunctions.js:941 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/evidenceEvents/{eventKey}` | stable hash of student/assignment/question/variant + attempt number |
| gradingFunctions.js:959 | handed in (`receiptSnapshot`) | `studentSubmissionReceipts/{studentId}__{actionId}` | studentId + client actionId |
| gradingFunctions.js:1342 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/misconceptionEvidence/{eventKey}` | kind/student/assignment/section/opportunity/item/fingerprint key |
| gradingFunctions.js:1542 | new id | `grades/{studentId}/gradeOverrideAudits/{autoId}` | .doc() auto id |
| gradingFunctions.js:2108 | new id | `grades/{studentId}/gradeOverrideAudits/{autoId}` | .doc() auto id |
| gradingFunctions.js:2235 | new id | `grades/{studentId}/gradeOverrideAudits/{autoId}` | .doc() auto id |
| gradingFunctions.js:2249 | new id | `studentSupportEvents/{autoId}` | .doc() auto id |
| gradingFunctions.js:2253 | new id | `studentSupportEvents/{autoId}` | .doc() auto id |
| gradingFunctions.js:2468 | handed in (`overrideSnap`) | `studentAssignmentOverrides/{studentId+assignmentId}` | studentId + assignmentId |
| gradingFunctions.js:2469 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/assignmentOverrideEvents/{assignmentId}__r{revision}` | assignmentId + next revision from stored override |
| gradingFunctions.js:2472 | new id | `grades/{studentId}/attendanceExtensionGrants/{autoId}` | .doc() auto id |
| gradingFunctions.js:2641 | handed in (`previousSnapshot`) | `studentDevicePersistenceReports/{studentId}__{deviceId}` | studentId + deviceId |
| gradingFunctions.js:2930 | listed, named | `studentPersistenceResolutions/{studentId+assignmentId}` | studentId + assignmentId |
| gradingFunctions.js:3841 | handed in (`existing`) | `gradeTransferSnapshots/{transferId}` | client-supplied transferId |
| gradingFunctions.js:4061 | listed, bulk; read outside the transaction that writes | `teamsSyncTargets/{classId}~{hash(classId/key)}` | classId + target key |
| gradingFunctions.js:4152 | under `teamsSyncClasses/{classId}`; parent held: caller-only | `teamsSyncClasses/{classId}/mirror/{classId}~{hash(classId/sectionRef)}` | classId + sectionRef |
| gradingFunctions.js:4174 | under `teamsSyncClasses/{classId}`; parent held: caller-only | `teamsSyncClasses/{classId}/gradebook/{classId}~{hash(classId/sectionRef)}` | classId + sectionRef |
| gradingFunctions.js:4484 | listed, named | `teamsSyncLedger/{classId}~{hash(classId/key)}` | classId + ledger key |
| gradingFunctions.js:4813 | under `teamsSyncClasses/{classId}`; parent held: outside-transaction | `teamsSyncClasses/{classId}/reportCard/{classId}~{hash(classId/sectionRef)}` | classId + sectionRef |
| lib/assignmentKeyShadow.js:164 | listed, noCaller; field-masked read: transaction.getAll(keysRef, { fieldMask: VERSION_FIELDS }) omits district | `assignmentKeys/{assignmentId}` | assignment id |
| lib/auth.js:185 | handed in (`snapshot`) | `authThrottle/{key}` | throttle key (student id) |
| lib/classRewardStore.js:133 | handed in (`catalogSnap`) | `classRewardCatalogs/{classId}` | class id |
| lib/classRewardStore.js:258 | listed, own | `classPointTransactions/{debitId}` | hash of student id + requestId |
| lib/classRewardStore.js:259 | handed in (`accountSnap`) | `classPointAccounts/{studentId_classId}` | student id + class id |
| lib/classRewardStore.js:260 | handed in (`requestSnap`) | `classRewardRequests/{requestDocId}` | hash of student id + requestId |
| lib/classRewardStore.js:327 | handed in (`requestSnap`) | `classRewardRequests/{requestDocId}` | caller-supplied request doc id |
| lib/classRewardStore.js:352 | handed in (`refundSnap`) | `classPointTransactions/{refundId}` | derived from request doc id |
| lib/classRewardStore.js:353 | handed in (`accountSnap`) | `classPointAccounts/{studentId_classId}` | student id + class id |
| lib/classRewardStore.js:357 | handed in (`requestSnap`) | `classRewardRequests/{requestDocId}` | caller-supplied request doc id |
| lib/classroomPushQueue.js:88 | listed, bulk | `classroomPushQueue/{assignment__student__reason[__scope]}` | assignment+student+reason(+teacher) |
| lib/classroomReconcileRuns.js:104 | listed, named | `classroomReconcileRuns/{assignmentId__teacherUid}` | assignment id + teacher uid |
| lib/familyMessageOutbox.js:391 | listed, named | `parentContactLogs/familyMessage_{messageId}` | family message id |
| lib/growthRewards.js:168 | handed in (`existing`) | `classPointTransactions/{awardId}` | award id |
| lib/growthRewards.js:194 | handed in (`existing`) | `rewardGrants/{awardId}` | award id |
| lib/retroactiveAccommodation.js:172 | handed in (`existing`) | `grades/{studentId}/accommodationAdjustments/{syncId}` | digest of student/assignment/event/fingerprint |
| lib/retroactiveAccommodation.js:215 | under `grades/{studentId}`; parent held: same-transaction; snapshot not in scope: `prior` is block-scoped inside `if (eventRef) { const prior = ... }`; handing it needs restructuring | `grades/{studentId}/accommodationAdjustments/{eventId}` | digest of student/assignment/uid/requestId/action |
| lib/teamsNoticeOutbox.js:90 | listed, noCaller | `disciplineStatus/teamsNotices (shared settings doc)` | fixed settings name |
| lib/teamsNoticeOutbox.js:357 | listed, bulk | `parentContactLogs/{contactId}` | teamsNoticeContactId(job id, index) |
| liveChallengeFunctions.js:1026 | new id | `liveChallengeRooms/{auto}` | .doc() auto id |
| liveChallengeFunctions.js:1089 | new id | `liveChallengePrivate/{roomId}` | fresh room auto id (roomRef.id) |
| liveChallengeFunctions.js:1153 | handed in (`pointer`) | `liveChallengeTeacherActive/{teacherEmail}` | teacher email |
| liveChallengeFunctions.js:1173 | new id | `liveChallengePrivate/{roomId}/players/{studentId}` | studentId under fresh room id |
| liveChallengeFunctions.js:1186 | listed, bulk | `liveChallengeInvites/{studentId}` | studentId |
| liveChallengeFunctions.js:1335 | new id | `liveChallengeDryRuns/{auto}` | .doc() auto id |
| liveChallengeFunctions.js:1725 | under `liveChallengePrivate/{roomId}`; parent held: same-transaction | `liveChallengePrivate/{roomId}/rounds/{roundIndex}` | roomId + round index |
| liveChallengeFunctions.js:1754 | under `liveChallengeRooms/{roomId}`; parent held: same-transaction | `liveChallengeRooms/{roomId}/hostRounds/{roundIndex}` | roomId + round index |
| liveChallengeFunctions.js:1758 | under `liveChallengeRooms/{roomId}`; parent held: same-transaction | `liveChallengeRooms/{roomId}/rounds/{roundIndex}` | roomId + round index |
| liveChallengeFunctions.js:1854 | under `liveChallengeRooms/{roomId}`; parent held: outside-transaction | `liveChallengeRooms/{roomId}/standings/current` | roomId + constant doc id |
| liveChallengeFunctions.js:2015 | under `liveChallengeRooms/{roomId}`; parent held: same-transaction | `liveChallengeRooms/{roomId}/solutions/{round}` | roomId + round index |
| liveChallengeFunctions.js:2142 | listed, named | `liveChallengeMatchResults/{roomId}` | roomId |
| liveChallengeFunctions.js:2316 | handed in (`stored`) | `liveChallengeClassMemory/{classId+game}` | classId + game (classMemoryId) |
| liveChallengeFunctions.js:2359 | listed, named | `liveChallengeReports/{roomId}` | roomId |
| liveChallengeFunctions.js:2510 | under `grades/{studentId}`; parent held: no | `grades/{studentId}/evidenceEvents/{opaqueId}` | opaqueId(challengeEvidence, eventKey) |
| liveChallengeFunctions.js:3555 | handed in (`latestSnapshot`) | `liveChallengeRooms/{roomId}/standings/current` | roomId + constant doc id |
| mathPathFunctions.js:339 | listed, bulk | `pathQuestionBank/{recordId}` | question id from seed package |
| mathPathFunctions.js:534 | listed, bulk | `pathCoverage/{courseId}` | courseId |
| mathPathFunctions.js:643 | listed, noCaller; read outside the transaction that writes | `pathContentReleases/current` | constant doc id |
| mathPathFunctions.js:666 | listed, noCaller; read outside the transaction that writes (and stale) | `pathContentReleases/current` | constant doc id |
| mathPathFunctions.js:769 | listed, noCaller; read outside the transaction that writes | `pathContentReleases/current` | constant doc id |
| mathPathFunctions.js:789 | listed, noCaller; read outside the transaction that writes (and stale) | `pathContentReleases/current` | constant doc id |
| mathPathFunctions.js:881 | listed, noCaller; read outside the transaction that writes | `pathContentReleases/current` | constant doc id |
| mathPathFunctions.js:912 | listed, noCaller; read outside the transaction that writes (and stale) | `pathContentReleases/current` | constant doc id |
| mathPathFunctions.js:1354 | handed in (`existing`) | `weeklyPathGoalSnapshots/{studentId}__{weekKey}` | studentId + weekKey |
| mathPathFunctions.js:1474 | handed in (`existing`) | `studentCcmrPlans/{studentId}` | studentId |
| mathPathFunctions.js:2003 | listed, named | `studentPathInterventions/{studentId}` | studentId |
| mathPathFunctions.js:2333 | handed in (`existing`) | `pathSessions/{sessionId}` | session id from lock/weekly query |
| mathPathFunctions.js:2420 | new id | `pathSessions/{auto}` | .doc() auto id |
| mathPathFunctions.js:2421 | handed in (`lock`) | `activePathLocks/{lockId}` | studentId + target + framework + slot + kind |
| mathPathFunctions.js:2512 | handed in (`fresh`) | `pathSessions/{sessionId}` | request sessionId |
| mathPathFunctions.js:3262 | under `grades/{studentId}`; parent held: outside-transaction | `grades/{studentId}/evidenceEvents/{opaqueId}` | opaqueId(ev, sessionId, questionInstanceId, attemptNumber) |
| mathPathFunctions.js:3263 | handed in (`sessionSnapshot`) | `pathSessions/{sessionId}` | request sessionId |
| mathPathFunctions.js:3297 | handed in (`submissionSnapshot`) | `pathSubmissions/{opaqueId}` | opaqueId(submission, sessionId, submissionId) |
| mathPathFunctions.js:3461 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/evidenceEvents/{opaqueId}` | opaqueId(evlab, student, assignment, lab, attempt-N) |
| mathPathFunctions.js:3462 | listed, own | `modelingLabSubmissions/{opaqueId}` | opaqueId(labsub, student, assignment, lab, attempt-N) |
| mathPathFunctions.js:3463 | handed in (`ledgerSnapshot`) | `modelingLabSubmissions/{opaqueId}` | opaqueId(labledger, student, assignment, lab) |
| mathPathFunctions.js:3538 | handed in (`profileSnapshot`) | `studentMasteryProfiles/{studentId}` | studentId |
| mathPathFunctions.js:3561 | handed in (`historySnapshot`) | `studentMasteryHistory/{studentId}` | studentId |
| mathPathFunctions.js:3562 | handed in (`application`) | `masteryEvidenceApplications/{opaqueId}` | opaqueId(mastery, studentId, eventKey) |
| rewardsFunctions.js:169 | new id | `classPointTransactions/{auto}` | .doc() auto id |
| rewardsFunctions.js:170 | handed in (`accountSnap`) | `classPointAccounts/{studentId_classId}` | student id + class id |
| rewardsFunctions.js:171 | handed in (`idempotencySnap`) | `classPointIdempotencyKeys/{key}` | class+student+requestId |
| rewardsFunctions.js:189 | new id | `classes/{classId}/classPointAnnouncements/{auto}` | .doc() auto id |
| rewardsFunctions.js:318 | handed in (`reversalSnap`) | `classPointTransactions/{reversalId}` | derived from original transaction id |
| rewardsFunctions.js:319 | handed in (`accountSnap`) | `classPointAccounts/{studentId_classId}` | student id + class id |
| shared/latePassBonus.mjs:234 | handed in (`ledgerSnap`) | `classPointTransactions/{paymentId}` | campaign+student+grant id |
| shared/latePassStore.mjs:559 | handed in (`passesSnap`) | `rewardGrants/{grantId}` | chosen grant id from query |
| shared/latePassStore.mjs:560 | handed in (`useSnap`) | `latePassUses/{useId}` | student+class+assignment |
| shared/latePassStore.mjs:561 | handed in (`overrideSnap`) | `studentAssignmentOverrides/{studentId_assignmentId}` | student id + assignment id |
| shared/latePassStore.mjs:562 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/assignmentOverrideEvents/{eventId}` | assignment id + revision |
| shared/latePassStore.mjs:568 | handed in (`passesSnap`) | `rewardGrants/{grantId}` | stale grant id from query |
| shared/latePassStore.mjs:676 | handed in (`useSnap`) | `latePassUses/{useId}` | caller-supplied use id |
| shared/latePassStore.mjs:677 | listed, named | `rewardGrants/{restoredId}` | use id + cycle |
| shared/latePassStore.mjs:760 | handed in (`policySnap`) | `latePassClassPolicies/{classId}` | class id |
| shared/latePassStore.mjs:943 | handed in (`unlockSnap`) | `grades/{studentId}/latePassSolutionUnlocks/{assignmentId}` | assignment id |
| shared/liveChallengeClassPoints.mjs:379 | handed in (`existingTx`) | `classPointTransactions/{awardId}` | award id |
| shared/liveChallengeClassPoints.mjs:408 | handed in (`existing`) | `rewardGrants/{awardId}` | award id |
| shared/rewardActionStore.mjs:431 | handed in (`passesSnap`) | `rewardGrants/{grantId}` | chosen grant id from query |
| shared/rewardActionStore.mjs:432 | handed in (`redemptionSnap`) | `classPointRewardRedemptions/{redemptionId}` | student+class+assignment+reward code |
| shared/rewardActionStore.mjs:433 | handed in (`useLockSnap`) | `classPointRewardRedemptions/uselock_{hash}` | hash of student id + class id |
| shared/rewardActionStore.mjs:442 | handed in (`passesSnap`) | `rewardGrants/{grantId}` | stale grant id from query |
| shared/rewardActionStore.mjs:483 | new id | `classPointTransactions/{auto}` | .doc() auto id |
| shared/rewardActionStore.mjs:484 | handed in (`accountSnap`) | `classPointAccounts/{studentId_classId}` | student id + class id |
| shared/rewardActionStore.mjs:485 | handed in (`redemptionSnap`) | `classPointRewardRedemptions/{redemptionId}` | student+class+assignment+reward code |
| shared/rewardActionStore.mjs:486 | handed in (`useLockSnap`) | `classPointRewardRedemptions/uselock_{hash}` | hash of student id + class id |
| shared/rewardActionStore.mjs:560 | handed in (`restoredSnap`) | `rewardGrants/{restoredId}` | redemption id + cycle |
| shared/rewardActionStore.mjs:598 | handed in (`refundSnap`) | `classPointTransactions/{refundId}` | redemption id + cycle |
| shared/rewardActionStore.mjs:599 | handed in (`accountSnap`) | `classPointAccounts/{studentId_classId}` | student id + class id |
| shared/rewardActionStore.mjs:611 | handed in (`redemptionSnap`) | `classPointRewardRedemptions/{redemptionId}` | caller-supplied redemption id |
| shared/rewardActionStore.mjs:693 | handed in (`grantSnap`) | `rewardGrants/{grantId}` | class+student+requestId |
| shared/rewardActionStore.mjs:743 | handed in (`grantSnap`) | `rewardGrants/{grantId}` | caller-supplied grant id |
| shared/rewardGrantStore.mjs:36 | handed in (`snapshot`) | `rewardGrants/{grantId}` | caller-supplied grant id |
| shared/studentAssignmentOverrideStore.mjs:243 | handed in (`overrideSnaps[index]`) | `studentAssignmentOverrides/{studentId_assignmentId}` | student id + assignment id |
| shared/studentAssignmentOverrideStore.mjs:244 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/assignmentOverrideEvents/{eventId}` | assignment id + revision |
| shared/studentAssignmentOverrideStore.mjs:367 | listed, bulk; snapshot only inside plan() (privateSnaps is local to it, not returned in entries); handing it needs plan to return it | `studentAssignmentOverrides/{studentId_assignmentId}` | student id + assignment id |
| shared/studentAssignmentOverrideStore.mjs:368 | under `grades/{studentId}`; parent held: same-transaction | `grades/{studentId}/assignmentOverrideEvents/{eventId}` | assignment id + revision (absorption) |
| shared/studentAssignmentOverrideStore.mjs:372 | handed in (`auditSnaps[index]`) | `grades/{studentId}/assignmentOverrideEvents/{eventId}` | legacy audit digest |
| shared/studentAssignmentOverrideStore.mjs:377 | handed in (`grantSnaps[index]`) | `grades/{studentId}/attendanceExtensionGrants/{grantId}` | legacy__{assignmentId} |
| shared/studentAssignmentOverrideStore.mjs:442 | handed in (`existingArchive`) | `assignmentOverrideArchives/{archiveId}` | assignment id + content digest |
| shared/studentAssignmentOverrideStore.mjs:722 | handed in (`snapshot`) | `platformMigrations/studentAssignmentOverrides` | fixed migration id |
| testCycleFunctions.js:238 | new id | `examSessions/{autoId}` | .doc() auto id |
| testCycleFunctions.js:308 | handed in (`snapshot`) | `examSessions/{examSessionId}` | client examSessionId |
| testCycleFunctions.js:764 | new id | `examSessions/{sessionId}/items/{questionInstanceId}` | runtimeId("examq") = randomUUID |
| testCycleFunctions.js:766 | under `examSessions/{sessionId}`; parent held: same-transaction | `examSessions/{sessionId}/items/{questionInstanceId}` | session currentQuestion.questionInstanceId |
| testCycleFunctions.js:768 | handed in (`freshSnapshot`) | `examSessions/{examSessionId}` | client examSessionId |
| testCycleFunctions.js:888 | under `examSessions/{sessionId}`; parent held: same-transaction | `examSessions/{sessionId}/items/{questionInstanceId}` | session currentQuestion.questionInstanceId |
| testCycleFunctions.js:890 | under `examSessions/{sessionId}`; parent held: same-transaction | `examSessions/{sessionId}/items/{questionInstanceId}` | client questionInstanceId |
| testCycleFunctions.js:891 | handed in (`snapshot`) | `examSessions/{examSessionId}` | client examSessionId |
| testCycleFunctions.js:998 | under `examSessions/{sessionId}`; parent held: same-transaction | `examSessions/{sessionId}/items/{questionInstanceId}` | session currentQuestion.questionInstanceId |
| testCycleFunctions.js:999 | handed in (`sessionSnapshot`) | `examSessions/{examSessionId}` | client examSessionId |
| testCycleFunctions.js:1000 | handed in (`marker`) | `examSubmissions/{opaqueId(examSessionId,submissionId)}` | examSessionId + client submissionId |
| testCycleFunctions.js:1041 | handed in (`existingEvent`) | `examIntegrityEvents/{opaqueId(examSessionId,eventId)}` | examSessionId + client eventId |
| testCycleFunctions.js:1042 | handed in (`sessionSnapshot`) | `examSessions/{examSessionId}` | client examSessionId |
| testCycleFunctions.js:1122 | handed in (`snapshot`) | `examSessions/{examSessionId}` | client examSessionId |
| testCycleFunctions.js:1203 | handed in (`fresh`) | `examSessions/{examSessionId}` | session.examSessionId |
| testCycleFunctions.js:1396 | under `grades/{studentId}`; parent held: no | `grades/{studentId}/evidenceEvents/{opaqueId(evexam,examSessionId,questionInstanceId)}` | examSessionId + questionInstanceId |
| testCycleFunctions.js:1406 | handed in (`snapshot`) | `examSessions/{examSessionId}` | examSessionId |
| testCycleFunctions.js:1482 | handed in (`snapshot`) | `examSessions/{examSessionId}` | client examSessionId |
| testCycleFunctions.js:1721 | listed, bulk; snapshot only in the caller (mutateTestCycleRecord); needs a parameter, and the id comes from normalized.recordId | `testCycleRecords/{assignmentId}__{studentId}` | assignmentId + studentId (record.recordId) |
| testCycleFunctions.js:2141 | new id | `examSessions/{autoId}` | .doc() auto id (buildCourseTestSession) |
| testCycleFunctions.js:2235 | new id | `examSessions/{autoId}` | .doc() auto id (buildCourseTestSession) |
| testCycleFunctions.js:2236 | listed, bulk | `testCycleRetestPlans/{assignmentId}__{studentId}` | record id (assignmentId + studentId) |
| testCycleFunctions.js:2952 | handed in (`fresh`) | `testCycleCorrectionPlans/{assignmentId}__{studentId}` | assignmentId + studentId |
| testCycleFunctions.js:3042 | handed in (`planSnapshot`) | `testCycleCorrectionPlans/{assignmentId}__{studentId}` | assignmentId + studentId |
| testCycleFunctions.js:3234 | new id | `examSessions/{autoId}` | .doc() auto id (buildCourseTestSession) |
| testCycleFunctions.js:3235 | listed, bulk | `testCycleRetestPlans/{assignmentId}__{studentId}` | record id (assignmentId + studentId) |
| testCycleFunctions.js:3342 | new id | `examSessions/{autoId}` | .doc() auto id (buildCourseTestSession) |
| testCycleFunctions.js:4190 | handed in (`existingPlan`) | `testCycleCorrectionPlans/{assignmentId}__{studentId}` | assignmentId + studentId |
| testCycleFunctions.js:5781 | handed in (`snapshot`) | `testCycleOperations/{assignmentId}__{operationId}` | assignmentId + client operationId |

</details>

## Piece 5: a district known from its record (gap 5)

- With `knownDistrictsFromRecords` on, the request wrapper (`functions/lib/districtRequest.js`, inside `loadTenancy`, which every wrapper and the PIN sign-in's helpers await first) asks the records reader for the active districts' profiles and hands them to `districtProfileOf` (`setDistrictRecordProfiles`). A district whose record is active and valid is then known: its people's labels and records are accepted, their writes are stamped with it, and the feature switches and family outreach judge it by its own profile.
- The profiles come from `activeDistrictProfiles()`, new in `functions/lib/districtRecords.js`: the ids `listActiveDistrictIds()` gives, each built by `buildDistrictProfile` from `profileOverridesFromRecord`, the way the checked-in list's are. The reader keeps its answer a minute per server instance, so a request costs no read inside that minute; with the switch on, an instance costs one query and two document reads per active district each minute.
- **A district in the checked-in list keeps the list's profile**, whatever its record says, so the current district is judged exactly as today even with the switch on. A record that is suspended, ended or still in setup is not known (it is not in the active list).
- **A read that fails** keeps what the instance knew and is logged ("District records could not be read"). An instance that has never read knows only the list, so a district from a record is refused, never read as another.
- **Off (as shipped):** the wrapper does not read, require or await anything new. The records reader stays unloaded (`tests/platform/districtKnownFromRecords.test.mjs` checks the module cache), and a district handed in is not consulted.
- **Functions not yet under the wrapper** (109) do not refresh the list. Inside one, a district from a record is known only if this instance has already served a wrapped request with the switch on. Their callers' district is today's (`callerDistrictId`), as before.
- `refuseInactiveDistrict` moved from `districtRecords.js` (`DISTRICT_RECORD_SWITCHES`, now gone) into `DISTRICT_TENANCY`, off.
- **Gap 12, built behind `refuseInactiveDistrict`, off** (the lead's rules, 2026-12-11):
  - **At sign-in:** `signInClaimsFor` asks before any claim is set or token minted.
  - **At the wrapper:** `withCallerDistrict` asks before the handler runs.
  - **What it refuses:** only a district whose record says "being set up", "suspended" or "ended". No record or an invalid record is not refused by this switch.
  - **When a read fails:** the last answer for that district is kept. An instance that never had one allows.
  - **The refusal names no status:** "Your district cannot use MathMaster right now. Please contact your school."
  - **Cache:** at most 1000 districts' answers per instance, the oldest dropped.
  - **Off:** nothing is read, required or awaited.
  - **Proof:** rehearsal step 4c.
- `tests/platform/districtRecords.test.mjs` held "no file requires the reader". It now holds that one line requires it, inside the reader the wrapper calls only with the switch on.
- **Rehearsal step 4d now passes:** with B known from its record, B's teacher's Practice Pass for a B student is written and stamped B; A's control is still A.

## The administrator's own record (the lead's question, 2026-12-11)

- The root administrator's sign-in has role `teacher`, with `admin` and `rootAdmin` (`resolveSignedInRole`). So `accountRecordPathFor` points at `teacherDirectory/{the administrator's email}`.
- That record exists from the administrator's first sign-in. `resolveSignedInRole` never reads it for the administrator, but it writes it at every sign-in with a merge (`email`, `active`, `accessLevel: "rootAdmin"`, `uid`). With stamping on, that write stamps it with the current district (gap 3). The backfill of `teacherDirectory` stamps it too (rehearsal step 2c: 2 records seen, the administrator's among them).
- So once `requestDistrictFromAccount` is on, the administrator with no label is decided by that record. If it carries no district yet, or does not exist, the decision is the current district, not a refusal, because `accountDistrictId` gives the current district to a record without one.
- The administrator is refused only when all three hold: `claimRequired` is on, the sign-in has no label, and the record has no district. Runbooks B and C give the administrator the current district's label (rehearsal 2d), and the order in this note turns `claimRequired` on only after them. So the administrator is not locked out on the way.
- What changes for the administrator is the decision 40 question, not a refusal: with the label, the administrator is in the current district like everyone else, until rule 5 exists.

## The cache of callers' records

At most 5,000 records per instance, each kept a minute; past that the oldest is dropped (`ACCOUNT_RECORD_CACHE_LIMIT`). "No record" is kept for the minute like any other answer, on purpose: such a caller is decided as one with no district. A teacher cannot use the platform before their staff record exists, because `isAuthorizedTeacher` reads it. So the minute matters only for a record created while its owner is already signed in.

One case to know: once two districts exist, a teacher already signed in whose record is created or moved to district B in that minute is still decided by the old answer (the current district) for up to a minute. With `claimRequired` on and no label, that is a refusal for the minute. With it off, it is the current district for the minute. That is acceptable only because runbook G creates a district's people before they first sign in.

## Open for the owner

Who the platform administrator is, and the shape of the audited "entered district" (decision 40).
