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
  - **bulk** (6), must be covered: many people's records in one roster pass, whose ids come from data rather than from the caller, so one pass can reach another district's records. The class migration's new classes, the Classroom roster link batch (roster records 2, and the link records), the live challenge invites, the warm-up credit.
  - **named** (9), must be covered: one record the request names, behind the function's own check. A student's PIN reset, the Google link's alias, a live challenge's experience, a class's Teams notices, the weekly path's Classroom setting, the answer releases, the account-merge record, and the exam sessions (2: a teacher's reset, and the student's own retest, also reachable by a proctor and the automatic finish).
  - **own** (8), left alone, because a caller writing their own record is in their own district: discipline settings (2), outreach settings, the Teams notice default, the outreach guard (2), the Classroom course mapping, a live challenge room the same call made.
  - **noCaller** (5), left alone, because the request is in the district of the record or run that started it: the grade-sync audit (2), the checkpoint state, family messaging's settings, the discipline form's status.
  - **Read earlier, not handed in, and staying listed** (the lead: no new reads, and no snapshot held across awaits just for this): 9 of the 28.
    - Three keep a field or a reference, not the snapshot: the roster link batch's student record, the invite snapshot (its reference only), and the roster link records (query data).
    - Four read the record inside a transaction or a helper and keep no copy: the principal report, the outreach guard (both its writes), the warm-up credit and the answer release.
    - The two grade-sync audits hold one only at some of their callers, and their helper takes none.
- **Rehearsal step 3e turned round:** B's teacher, signing in with no label and stamping on, is refused, and the staff record still says B.
- **Not covered, for the lead:** a stamped set **without** a merge on a record that exists also replaces its stored district. There are 186 stamped sets without a merge; many create new records, but not all.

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
