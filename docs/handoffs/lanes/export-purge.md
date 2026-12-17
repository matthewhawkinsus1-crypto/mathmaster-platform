# Lane: export and purge of one district's data

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

Branch `claude/lane-district-export-purge`, stacked on `claude/district-platform-phase2`.
Priorities items 25 and 26; decision log Q11. The lane's brief, complete, is in `export-purge-brief.md` beside this file.

Continued by a successor session (2026-12-10).

**State at handover (2026-12-10): all six backlog items are built, tested and pushed.** What is left is verification of the last commits by the full suite, and decisions that are not this lane's to make. A successor should not redesign anything below.

## Where this lane stands (16 December, late evening, for a successor)

- **Last gated head: 292b1e3d1** (tree ba135389114e4a87be1f12129cd375991a6fe261): the depth pin d3eabb09a with the
  spine's head 311c81322 merged in. Run on that tree, in a separate worktree, nothing rerun: lint; the switch ledger;
  `npm run build` and the first-load budget (sign-in 133.6 KB, student home 690.1 KB, teacher home 802.2 KB, inside the
  baseline); `npm run build:firebase`; the functions manifest against the spine (identical); the four shards (5346;
  5393 + 1 skipped; 5136 + 2 skipped; 5506; none failing); tools 2000 + 1 skipped (the provenance test, which skips
  itself in a shallow clone); the text-pinned check (nothing beyond the baseline); and the 17 emulator suites that use
  the made-up district or are the two rehearsals: district-backfill 11, backfill-undo 3, export-purge 6,
  record-district 13, district-jobs 15, two-district 28, break-rehearsal 31, student-purge 29, end-mark 7, readiness
  8, teacher-tokens 4, outside-ids 11, district-records 6, pilot-report 32, settings-read 8, settings-copy 9, schools
  6. All pass. Above it: only this status section (documents; lint and the fixture's test rerun on it).
- **The spine is merged twice:** integration G (spine fba6151e0) as a1faeaec9, and the spine's head 311c81322 as
  292b1e3d1. No file was changed on both sides of the second merge; the merged tree is the spine's plus this lane's own
  changes. main 88f2b6c1a is inside; main c0801f902 (J and A2) is NOT, because the spine has not taken it.
- **#62, option (a): this lane chose it, and the lead confirmed it afterwards** (the lead records it as decided
  2026-12-16, after the fact). The commit b493201ce and the earlier wording of this section called it "the lead's
  decision"; no lead had recorded one when it was built. What it is: the fixture
  (`scripts/lib/districtTestFixture.mjs`) may not import from `tests/`, so it keeps its own copies, held to the
  rehearsals' builders (`tests/integration/breakRehearsal/realShapes.mjs`) by
  `tests/platform/districtTestFixture.test.mjs`. The fixture stays synchronous; no caller changed.
- **#62 at depth (d3eabb09a), the audit's measured limit closed.** The audit found the assignment and the key record
  pinned by top-level field names only. Now: classes and teacherDirectory equal `classRecord` and `teacherRecord` value
  for value (as before); `assignments/{id}` equals `publishedAssignment` and `assignmentKeys/{id}` equals
  `assignmentKeysFor` value for value at every depth, with two stated exceptions compared by presence and kind
  because they follow the day of the run: the publish's six dates (`dueAt`, `dueDate`, `lateDueAt`,
  `warmup.instructionDate`, `dol.instructionDate`, `createdAt`) and the key record's `sourceContentHash`. The fixture
  gained what the real publish carries and it lacked (27 nested fields: three output profiles, the section policy's
  grading and mastery, the question's alignment, weight, section title and exclusion flag) and three text values
  (the instructions, the resources description, the notes file name). Nothing was removed and no top-level field
  changed. Twelve mutations, each red: a made-up field inside the question; another class in `assignedClassIds`; a
  wrong key value; a wrong key path; the policy without its grading; another standard on the question; a wrong answer
  in the question; no due date; a due date that is a number; an output profile dropped; the old instructions text; a
  changed key status.
- **slice-patches/** stays on the lane; the lead leaves it out when taking the lane. J.patch is spent (J and A2 are on
  main, c0801f902). KG24 stays with the owner.
- **Delivered earlier and gated:** D4 with its wording fixes (65d416c0e), J on main, KG24 as a patch.
- **In flight:** nothing.

## Done

1. **Export** (`scripts/lib/districtExport.mjs`, `scripts/export-district-data.mjs`). Walks the tenancy inventory and writes every record of one district to files: one JSONL per collection, subcollections under their parent, and a manifest (counts, checksums, schema version, district, project, what was skipped and why, what no export of this kind holds). Reads only. Dry run by default; `--execute --project <id> --out <dir>` typed out.
2. **Purge** (`scripts/lib/districtPurge.mjs`, `scripts/purge-district-data.mjs`). The same walk, deleting. Dry run by default. Writes a deletion certificate (JSON and a readable page).
3. **Export readback** (`scripts/lib/districtExportVerify.mjs`, `scripts/verify-district-export.mjs`).
4. **`docs/commercial/data-export-and-deletion.md`**: plain language, for the owner and a privacy agreement, with the operator's exact steps and the owner's decisions.
5. **`docs/commercial/data-map.md`**, generated by `scripts/generate-district-data-map.mjs` from the inventory and `scripts/lib/districtDataMapNotes.mjs` (what each of the 152 collections holds).
6. **A made-up district and an emulator end-to-end suite** (`scripts/lib/districtTestFixture.mjs`, `tests/integration/districtExportPurge/`, `npm run test:district-export-purge:emulator`): the real scripts, run as an operator types them, against the Firestore emulator.

7. **The sign-in account and stored-file step, built dry-run and unexecuted** (successor, 2026-12-10, on the lead's word: owner decision 4 stays open). `scripts/lib/districtAccountPurge.mjs`, `scripts/purge-district-accounts.mjs`, tests in `tests/platform/districtAccountPurge.test.mjs` (fakes only: `FakeAuth` and `FakeBucket` in the fake database helper). Never run by a session or a test against a real project. Separate from the record purge, behind its own flag `--delete-sign-in-accounts-and-files`, with `--execute --project --bucket --i-understand-this-deletes --operator --out`. It refuses without a verified, complete export of this district and project matched the same way, unless the record says `ended` with `endedAt` past the retention period (the record purge's own `purgeAllowedByRecord`), and with another district's record under the single-district assumption. It writes only a journal (the exact accounts and files planned) and a certificate; `--resume` finishes only what was planned. Each account is proven again from the account as it is at the moment of deleting, and its sessions are revoked before it is deleted.

   **How "that district's" is proven today** (no account carries a district claim, no file a district path, so only the export can prove it):
   - *a student account*: uid exactly `student:<KEY>` (KEY = the sign-in key, trimmed and upper case, as `functions/lib/auth.js` `studentIdKey`) of exactly one student whose `grades/{studentId}` record is in the export; claims `role: "student"` and that `studentId`; no email.
   - *a teacher account*: the `uid` of exactly one `teacherDirectory/{email}` record in the export; the account's email is that email; claims `role: "teacher"`.
   - *never*: the platform administrator (by email, by `admin`/`rootAdmin` claims, or by `accessLevel: rootAdmin` in the directory).
   - *a stored file*: exactly `classroomResources/{teacherUid}/{assignmentId}/{name}` (the only place the backend writes files), `assignments/{assignmentId}` in the export, and the file's own labels `mathMasterAssignmentId` and `mathMasterTeacherUid` agree with its place.
   - Anything that looks like the district's and fails a condition is named in the certificate with the reason and left; anything else is only counted.

   **Not provable until accounts carry a district claim and files a district path** (a finding for the lead, under "For the district-platform lead"): an account whose roster or directory record is not in the export (removed earlier, or never rostered); a student id used by two districts (`student:<ID>` is one account across all districts); a file of an assignment no longer in the export; any file outside `classroomResources/`.

   | Test file | Tests | Deliberate breaks of the code, each confirmed red |
   | --- | ---: | ---: |
   | `tests/platform/districtAccountPurge.test.mjs` | 15 | 27 (every refusal, each proof condition, the administrator, re-proof at delete, revoke first, resume, the certificate's "still there", paging, the command's two flags) |
   | `tests/platform/districtPurge.test.mjs` (record purge, part 2 of the lead's word) | +3 cases | 1 (refusing only "active" and "suspended" instead of all but "ended": red on "setup") |

8. **The backfill tool** (priorities item 9, first half; the lead's decisions B1-B12, 2026-12-10). `scripts/lib/districtBackfill.mjs`, `scripts/backfill-district.mjs`, `tests/platform/districtBackfill.test.mjs` (16 tests on the fake database, which gained a paged id-ordered listing and `update` with a `lastUpdateTime` precondition). Never run against a real project: as shipped `DISTRICT_TENANCY.stampNewWrites` is false, and the script refuses every `--execute` before it opens a database (a test runs it). One collection per run; the plan opens nothing; `--count` only reads; `--execute` needs `--project --district --collection --operator --out --i-understand-this-writes`. Refuses unless stamping is on, the district's record is the only one in `districts` and says `active`, and the collection passes `placeIsStamped` AND the tenancy inventory lists it as a district's (the second asked of the lead, recommended; see "Needs the lead" 7). The four the browser writes whole need `--browser-carries-district`; their list is `BROWSER_WRITES_WHOLE`, which `tests/platform/districtStamping.test.mjs` now reads instead of a copy. Mutation-checked: 28 breaks, one or more per decision, each red.
9. **The emulator run of ten and ten** (`tests/integration/districtBackfill/`, `npm run test:district-backfill:emulator`, its own emulator on port 8188, a CI step in `full-platform-suite.yml`). The real script with `--execute`, `assignments` then `grades`: each of the twenty differs from before by `district` alone; every other document is unchanged; a second run reports twenty already stamped and changes nothing; every trigger on those collections, handed the real before and after snapshots, touches nothing; the answer-key shadow reads its own copy once, finds it current, and stops. **Measured for the lead (2026-12-10): an OLD, UNSTAMPED answer-key copy, stamping ON, and the backfill's stamp-only write to its assignment: the shadow reads its copy once, finds it current, and writes nothing.** The copy is not rewritten to carry the district (it is current by its content hash, which does not include `district`). Asserted for all ten version-5 assignments with stamping off and on; a control holds that the stand-in reached the shadow's own stamp; mutation-checked (stand-in never on: red; stale copies: red). Stamping stands in as on through `MATHMASTER_BACKFILL_EMULATOR_STAMPING=on`, honoured only with `FIRESTORE_EMULATOR_HOST` and a `demo-` project (refused otherwise, tested). Mutation-checked: an extra field written, the answer-key copies missing, the stand-in never on: each red. The assignments are version 5, written out in the test (not read from a lesson file: `ciPlan.test.mjs` holds that this job reads no lesson).

10. **The legacy tally** (finding 8, accepted by the lead): `--count` on `assignments` also counts the records the answer-key shadow's one-read short cut does not cover (not version 5 with sections), read-only, by the shadow module's own test (`planAssignmentKeys` with no copy answers `NOT_V5`), imported, not copied; the plan's note for `assignments` says so. Mutation-checked: 3, each red.
11. **The account-list script** (claims design step b; the lead's decisions C1-C6). `scripts/lib/districtClaimsBackfill.mjs`, `scripts/backfill-district-claims.mjs`, `tests/platform/districtClaimsBackfill.test.mjs` (13 tests; `FakeAuth` gained `setCustomUserClaims`). Dry run by default: reads the account list and each account's record, prints counts. `--execute` needs `--project --district --operator --out --i-understand-this-writes`, and refuses unless `DISTRICT_TENANCY.issueDistrictClaim` is on (off as shipped: the real script refuses before it opens anything, a test runs it; an emulator-only stand-in `MATHMASTER_CLAIMS_EMULATOR_SWITCH=on` needs both the Auth and Firestore emulators and a `demo-` project) and the district's one record is active. For each account: no role → left (`noRole`); this district → counted; another district (in its claims, or its record's) → STOP with the uid; no record (a teacher's `teacherDirectory/{email}`, a student's `grades/{studentId}`) → left (`noRecord`), never a district by guess; otherwise `signInClaims(claims, record)`, written only if it is exactly the old claims plus `district` (`isExactMerge`). Each account is read again just before it is written. **Reading the `noRecord` counter:** the root administrator has a teacher role and no `teacherDirectory` record, so it is always counted `noRecord` and left. That is correct, not a failure: the administrator's claims are re-checked at every start of the app and get the district there (the lead, 2026-12-10). The lead also confirmed: non-empty claims with no `role` count as `noRole`; a record naming a district the platform does not know is `couldNotBeClaimed`, not a stop; the legacy tally keeps using `planAssignmentKeys` (no `isV5` export). Paged, journal, `--resume`, report; the journal and report name only uids, never an email. Never run against a real project; nothing under `functions/` changed. Mutation-checked: 29, every decision and each condition of the merge check, each red.

12. **The district guard, counting only** (server enforcement design, option C, step 1; the lead's brief, at the owner's direction, 2026-12-10). `functions/lib/districtGuard.js`: `runWithDistrictRequest`, `installDistrictGuard`, `currentRequestSummary`, `outsideAnyRequest`, `loadDistrictClassify` (placeIsStamped), `uninstallDistrictGuardForTest`. **Attached to nothing:** no file under `functions/` requires it (a test holds that); the functions manifest is identical to main. It attaches at the library's lowest layer: reads at `Firestore.getAll`, `Query.get`, `Transaction.get`/`getAll`; writes at `WriteBatch` set/update/create/delete. Read in the library first (firebase-admin 12.7.0, @google-cloud/firestore 7.11.6): a document get goes through `Firestore.getAll`; a transaction reads through its own reader and a transactional query through `query._get`, so nothing is counted twice; **a recursive delete's deletes DO reach `WriteBatch.delete`** (the bulk writer's batch extends `WriteBatch`), so they are counted apart as `recursiveDeleted` (option (b), told to the lead); a recursive delete is noted by its path with every id replaced; aggregate queries ARE counted (the lead's decision): every aggregate (`count()`, `aggregate()`, in a transaction or not) runs through `AggregateQuery._getResponse` once per call and is counted there as `aggregateQueries` by collection (a collection group as `*/name`), its result never inspected; the library does not export `AggregateQuery`, so the installer passes `db.collection(name).count().constructor`, and the guard refuses to attach without it. A failed attach puts back everything it had attached (found by the tests: it used to stay attached in part). The summary names collections and counts, never an id; the guard never throws and never changes a result. Tests: `tests/platform/districtGuard.test.mjs` (9, on fakes of the four classes) and `tests/integration/districtGuard/` (6, the real library in the emulator, port 8189, `npm run test:district-guard:emulator`, a CI step): every kind of read and write counted exactly once, two requests at once kept apart, nothing outside a request counted inside one, a guard that fails inside breaks nothing; it fails on purpose on another library version (re-run before upgrading). Mutation-checked: 25 on the platform tests, 12 against the real library, each red.

13. **B8 corrected: the browser's whole writes, found by reading the code** (the lead's correction, 2026-12-10, after the privacy lane found the list of four incomplete). `tests/platform/districtBrowserWholeWrites.test.mjs` finds every merge-less set in `src/` (setDoc, and set on a transaction, batch or writer; comments are not code), resolves its target through constants, ref helpers, imports, the enclosing function's parameters and ternaries, keeps the top-level documents of district collections, and holds `BROWSER_WRITES_WHOLE` equal to what it finds less the create-only writes. **A create-only write is told apart** when the reference has no id (`doc(collection(...))`: proven by the detector) or by reading, with the reason, in `CREATE_ONLY_BY_READING` (`assignmentReviewScreenshots`: a new random id; `modelingLabDefinitions`: built from a new assignment's auto id), confirmed against the privacy lane's list; a stale entry fails. A write it cannot trace fails the test, never guessed. **Independently**, a hand reading of every merge-less set (32 sites) must equal the detector site by site; it caught two errors of the hand reading (constant names; a `{ merge: true }` missed). The result is the privacy lane's nine: `askTeacherQuestions` (the lead: fixed id, on the list fail safe), `assignmentQuestionReviews`, `helpAcknowledgements`, `liveSpotlightFrames`, `presence`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`, `teacherPreferences`, `walkthroughSessions`. The refusal message and the plan's note say "rewritten whole at a fixed id", true of all nine; `districtStamping.test.mjs` keeps its own check that every key-listing rule's collection is on the list. Mutation-checked: 13 (a new whole write in src/, a merge removed in src/, a collection left off, comments read as code, a merge taken for a whole write, a new id taken for a fixed one, transaction and batch writes missed, a parameter not followed, a stale create-only entry, the stamping subset check removed), each red. Until this is merged, a `--count` of those collections means "will not stay stamped".

14. **The request wrapper, built and proven, applied to nothing** (the lead's brief, 2026-12-10). `functions/lib/districtRequest.js`: `withCallerDistrict(name, handler)` for callables (the district is `callerDistrictId(request.auth)`; no sign-in runs with district `null`; **it never refuses** (decision A): an unknown district runs the handler with district `null` and `unknownDistrict: true`), `withRecordDistrict(name, handler)` for document triggers (the `district` of `event.data.after`, else `before`, else of a single snapshot, else the current district), `withEachDistrict(name, listDistricts, handler)` for scheduled jobs (one district at a time, each in its own context; from two districts up, a failure is logged and the others still run, and the job then fails naming each failed district; with one, nothing is caught or logged (decision C); the default list is the current district alone; reading `districts` is not built), and `currentDistrictRequest()` (`{ district, name }` or `null`, through a new `currentRequestIdentity()` in the guard). It does not install the guard. **Applied to nothing:** no file under `functions/` requires it (a test reads the code, comments excluded); the functions manifest is identical. Tests: `tests/platform/districtRequest.test.mjs` (6: the same result and the very same error object, thrown or rejected; arguments and `this` passed through; the context across awaits and timers and gone after; two at once kept apart; nested keeps the outer; two made-up districts with the first failing, the second still run, in turn), `tests/platform/districtRequestCoverage.test.mjs` (every deployed function, its kind and whether it is wrapped, found by reading the code: 267, 0 wrapped; a fixture shows a made-up wrapped callable, trigger and schedule are found, a comment is not, and the wrong wrapper for the kind fails), and a seventh emulator case in `tests/integration/districtGuard/` (the guard installed on the real library: a wrapped callable, trigger and two-district schedule each have their reads counted under their own name and district). Mutation-checked: 15 on the platform tests, 3 against the real library, each red.

15. **The first fourteen functions under the request wrapper** (the lead's brief, 2026-12-10: the two smallest modules, one commit each; decisions A and C first, in their own commit). `functions/parentNoticeFunctions.js` (7 callables) and `functions/platformFunctions.js` (3 callables, the presence trigger, 3 scheduled jobs) each run as a request of their own name and district. **The guard is installed nowhere**: requiring the wrapper loads the guard module (its AsyncLocalStorage) and patches nothing; a test compares the real library's prototypes before and after, and another holds that nothing under `functions/` calls `installDistrictGuard` and that only the wrapper requires the guard. **Behaviour proven identical by running** (`tests/platform/districtWrappedFunctions.test.mjs`, harness `tests/platform/helpers/wrappedFunctionsHarness.mjs`): each module loaded as written twice through the real firebase-functions v2 providers, wrapped and with the wrapper replaced by the identity, same inputs, same clock and ids; every callable for nine callers (no sign-in, student, teacher, another teacher, root administrator, and each with an unknown district): same answer, same error (class, code, message, details), same database after, same log lines; each function's answers and refusals pinned; the unknown district refused by the parent-notice gate after the teacher check, as before; `platformBuildInfo` over the callable protocol exactly as `scripts/release-firebase.mjs` calls it (the real HTTP handler, no credentials); the three jobs and the trigger on their own data and with the database down (the database's very error object reaches the platform; nothing extra logged); the trigger runs as the record's district (stamped another district: that one; unstamped: the current one). The coverage test names the 14 and checks each wrapper is given its own function's name. Manifest identical (267 = 267); cold start of loading the wrapper and guard module about 0.6 ms (0.50-0.84 ms). Re-anchored, never loosened: `platformHealthService.test.mjs`'s text pin of the three wirings now runs the module (reporting: any signed-in account; managing: the root administrator, refused before the database is opened; the schedule prunes). Mutation-checked: 8 on the wrapper change, 12 on the parent-notice commit, 12 on the platform commit, each red.

16. **`entry.js` and `classroomSectionEntry.js` under the wrapper** (the lead's order, 2026-12-10: smallest first after the first two; one commit). Eight functions: `getLiveChallengeExperience`, `configureLiveChallengeExperience`, `authorHonorsAssignmentWithGemini`, `reconcileClassroomSectionGrades` (callables), `shadowAssignmentKeys`, `syncSectionGradeToClassroom` (triggers), `queueClassroomSectionGradeCheckpoints`, `drainClassroomPushQueue` (scheduled, the current district). `resolveClassroomSectionLaunchToken` is an http function (`onRequest`): no wrapper exists for it and it stays as it is (the coverage test lists it unwrapped, and a mutation that wraps it as a callable fails). Checked first against the lead's four stop conditions: none streams or takes a second argument; none is called directly by another function; none reads `request.rawRequest` or `acceptsStreaming`; none would behave differently (proven below). Proof (`tests/platform/districtWrappedEntry.test.mjs`, the shared helper `tests/platform/helpers/wrappedFunctionsProof.mjs`): the three entry callables for the nine callers with their tables pinned (reading a room never reads the district, so an unknown district is answered as before; configuring a room and reserving Gemini refuse it through their own stamp, as before); Gemini stood in for so nothing leaves the test, its calls compared side by side; the answer-key trigger as the assignment's own district (after, else before; a record moved between districts takes the after); the section grade trigger with Google's Classroom API stood in for at the client (the passback harness's fakes), the Classroom calls and refusals compared side by side, as the student's own district; the two jobs, a due checkpoint that queues pushes, a due push released, nothing due, the database down (its own error, nothing extra logged). The harness gained: the app initialised once across loads, the real FieldValue on request, named module stand-ins, an input made from the run's own database, and more of the document database (orderBy, select, update by field path, getAll options, Timestamps kept). Re-anchored, not loosened: `sectionRecoveryPlatformFailure.test.mjs` located the section trigger's statement by its closing `);`; it now ends at `));` (the wrapper's), and every assertion on the hold is unchanged (mutation: the hold not gating the write, red). Manifest identical (267 = 267). Mutation-checked: 8, each red (one first survived, as the trigger's before record held nothing that mattered; the case now starts from finished work).

17. **`authoringFunctions.js` under the wrapper** (13 callables; one commit). Checked first: no streaming or two-argument callable, none called directly by another function, nothing reads `request.rawRequest` or `acceptsStreaming`; the two AI callables have an expression body and options first, wrapped on the handler. Proof (`tests/platform/districtWrappedAuthoring.test.mjs`): every callable for the nine callers, with a refusal path and a deeper one each, tables pinned; the AI provider stood in for (author and probe), nothing leaves the test and what reached it is compared side by side. Where a function stamps or gates by district, an unknown district is refused by its own check after its role check, as before; where it does not (previews, evidence, lifecycle), it is answered, as before. Found and handled in the proof, not in the code: a log line carrying an error's stack names the test's own call site, which differs between the two runs; frames in `tests/` are dropped before comparing, every frame in `functions/` is still compared, and the wrapper adds none. No text-pinned test moved. Manifest identical. Mutation-checked: 5, each red (one first survived as equivalent: the function trims the prompt the mutation padded; redone).

18. **`disciplineFunctions.js` under the wrapper** (14 callables and `submitDisciplineFormsOnSchedule`; one commit). Checked first: no streaming or two-argument callable, none called directly by another function, nothing reads `request.rawRequest` or `acceptsStreaming`. Proof (`tests/platform/districtWrappedDiscipline.test.mjs`): every callable for the nine callers, an answer and a refusal each, tables pinned (behind the tracker's or family messages' switch, an unknown district is refused by the switch after the teacher check, as before; reading conduct evidence has no switch and answers it, as before); the scheduled submission with a violation waiting, nothing waiting, the database down. The network is now a stand-in the proof gives, never the real one: the form submission's default `fetch` is the global one. The current district has no discipline form configured, so no request is made either way; any request would be compared side by side. Manifest identical. No text-pinned test moved. Mutation-checked: 5, each red.

19. **`rewardsFunctions.js` under the wrapper** (18 callables; one commit). Checked first: no streaming or two-argument callable; none called directly by another function (the late-pass and class-reward handlers are each called by their own callable only); nothing anywhere under `functions/` reads `request.rawRequest`, `acceptsStreaming` or `sendChunk`. Six callables are one-line expression bodies; the wrapper goes on the handler. Proof (`tests/platform/districtWrappedRewards.test.mjs`): every callable for the nine callers and, for the student's five, a student of the class as the app signs one in (with and without an unknown district), tables pinned. The harness now keeps its stand-ins in force during each run, so a handler that requires its library only when called (four here) gets the stand-in database too, never the real one; and the document database answers `array-contains`. Re-anchored, not loosened: `latePassStore.test.mjs` (the Late Pass wiring: check passes `check: true`, use `check: false`, undo needs a teacher) and `classRewardNoAcademicReach.test.mjs` (the only lines that may name class rewards) pin wiring by its text and now read the wrapped form, the wrapper given the function's own name (a backreference in the allowlist); every other part of each pattern is unchanged. Neither uses the stamp-stripping helper, so nothing to propose there. Manifest identical. Mutation-checked: 7, each red.

20. **`mathPathFunctions.js` under the wrapper** (27 callables, `expireAskTeacherQuestions` and `publishWeeklyPathGrades`, the evidence trigger `updateMyMathPathMasteryFromEvidence`; one commit; the lead's go for the big modules, 2026-12-10). Stop conditions checked first: none tripped. Not-async handlers (the lead's point 2): eight callables are `(request) => withPathCallableDiagnostics(...)`, which is async, so each already returned a promise; nothing in-process calls any of these handlers (the only `.run(` of a deployed function in `functions/` is in `platformEntry.js`, of two classroom functions). The evidence trigger runs on the CREATION of `grades/{studentId}/evidenceEvents/{eventId}`: a backfill only updates, so it is not one the backfill can wake (the lead's point 3 applies to the update triggers). Proof (`tests/platform/districtWrappedMathPath.test.mjs`): the real Algebra I bank; a session started and a question issued by the platform itself (`stateAfter`), so start, issue and submit each reach an answer; every callable for the nine callers and a student of the class (with and without an unknown district), tables pinned; the jobs with data and with the database down; the trigger as the evidence event's own district (stamped another: that one), and a stray event touching nothing. Thinner, said plainly: four callables reach only their own validation with the inputs I found (`resolveWeeklyPathGoalSnapshot`, `setMyCcmrPlan`, `submitModelingLab`, `hydrateAssignmentCcmr`); `promoteQuestionToPathBank` is retired and always refuses. The test database now gives `doc()` an id when none is named, and counts. Re-anchored, not loosened: `weeklyPathSlotOneOpenSession`, `pathServerOneRule` and `pathSessionRecap` cut the callable out of the file and run it with collaborators they supply; they now also supply the REAL `withCallerDistrict`, so they run it through the wrapper as deployed, and their region end moved from `}));` to `})));`; `pathCallableTransport` reads the wrapped form with the function's own name. Every assertion is unchanged. The stamp-stripping helper was not involved. Manifest identical. Mutation-checked: 7, each red.

21. **`accountsFunctions.js` under the wrapper** (30 callables and `absorbSharedStudentControls`; one commit). Stop conditions checked first: none tripped. **The sign-in functions** (the lead's point 1): Firebase Auth is stood in for by one that records every call (`fakeAdminAuth`), and every case of every proof now compares those calls side by side: the token minted (uid and claims), the claims written, the accounts after. The class code is issued and the first sign-in made by the platform itself; `studentSignIn` (first time with the code, a wrong code, again with the PIN, a wrong PIN, no ID) and `resolveSignedInRole` are run for the nine callers and the student signed in, and with no sign-in a token is minted with the same claims, byte for byte, wrapped and unwrapped; a teacher's first resolve (a Google sign-in with no claims yet) writes the same claims. `tests/platform/districtSignInClaims.test.mjs` is untouched and green: its harness (`serverCallableHarness.mjs`) now cuts a wrapped callable out at its own closing and supplies the real wrapper, so it runs `studentSignIn` as deployed. `linkGoogleAccount` is in the classroom module (done with it). **The trigger** (the lead's point 3): `absorbSharedStudentControls` runs on any write of `assignments`; observed at the moment the real wrapper hands over, a backfill's stamp-only write runs as the district it stamps (the record after) and changes nothing and logs nothing, and a real control is absorbed; `districtStampTriggers.test.mjs` runs it wrapped on a database that refuses every touch, unchanged and green. **A spine defect found**: `saveClass` calls its stamp before declaring it (a ReferenceError; reported to the lead with `createLiveChallenge`, the same kind; a scan of every backend file found these two and no others). The proof records it as it is, the same on both sides. Re-anchored, not loosened: `studentAccountMerge`, `teacherIdentityArchitecture`, `liveChallengeBulkInvite`, `preproductionReset` (three cuts by `indexOf`), `studentIdentityContract` (its own runner, now with the real wrapper). **Weakened tests found and restored, in their own commit (2fab09e6)**: cuts by the old closing `});` had run on into the next function for wrapped callables of the earlier modules (rewards, authoring, mathPath), and `rolePolicy`'s scan for root-administrator callables had stopped seeing wrapped ones (28 on the spine, 0 here, against a floor of 8); a student's Practice Pass redeemed from the request's id, and `assignmentAiSelfTest` opened to any teacher, passed the old tests and fail the restored ones; `rolePolicy` now finds main's 29 and its floor is 29. Manifest identical. Mutation-checked: 5 on accounts, 3 on the restored tests, each red (and the two shown green on the old tests).

22. **Every wrapped writer driven to a write** (the lead, 2026-12-10, before any further module). Each module's proof now drives every function that writes along its success path to a write, wrapped and as it was, from a state the platform's own functions build where it can (a session started and a question issued, five awards then a reversal, a preview's own plan hash before each commit, the real prepared lesson for the Recovery upgrade). Each proof pins the list of functions that did not write, with the reason (`tests/platform/districtWrapped*.test.mjs`, the last test in each file; the harness marks a run that changed the database or a sign-in account). **Functions whose success path could not be driven to a write, and why:**
    - `submitDisciplineFormsNow` and `submitDisciplineFormsOnSchedule` (discipline): they write only when the district has a discipline form to post to, and none is configured for the current district; they answer with nothing posted.
    - ~~`saveClass` (accounts)~~ writes since the spine's fix `0097d4808` was merged (it used its district stamp before declaring it, from `a3c35dc1`); re-pinned to its real outcome: the root administrator saves the class.
    - `promoteQuestionToPathBank` (Math Path): retired; it refuses every caller.
    - `ensureLiveChallengeFinalStandings` (live challenge): it writes final standings only for a finished room that lacks them (one finished before the finish wrote them itself). Every finish the platform makes now writes them, so no state it builds lacks them: it answers "ensured, existing".
    - `runWeeklyPathClassroomSyncNow` and `publishWeeklyPathGrades` (Math Path): in the Math Path proof no teacher has connected Google, so they stop at the Classroom library's "not connected" before any write. Their writes are driven in `weeklyPathClassroomSyncRuns.test.mjs`, with Google's API recorded by a stand-in, since the fix of `main`'s defect (see "For the district-platform lead").
    - Reads by design (their success path is an answer, which their tables show): rewards 4, discipline 3, authoring 5, accounts 4, Math Path 9, live challenge 9, classroom 10, `listTeamsNotices`, `platformBuildInfo`, `prepareTeamsNotices`, and `getLiveChallengeExperience`.
    - `ensureClassroomTopics` (classroom): it writes to Google only (a topic per course; its Google calls are compared), never to the database.
  Mutation-checked: in each module, a writer made not to write fails both the drive and the pinned list. Fixing the Math Path defect fails the pinned sync case.

23. **`liveChallengeFunctions.js` under the wrapper** (27 callables, `closeOverdueLiveChallengeRounds` and `retryLiveChallengeAchievementJobs`; the lead's go at 8f83223f, the standing check of text-pinned tests at 0). Stop conditions checked first: no streaming or two-argument callable, nothing reads `request.rawRequest` or `acceptsStreaming`, none called directly by another function (`getLiveChallengeExperience` is `entry.js`'s own, wrapped earlier). Taking the wrapper out gives back the module byte for byte. The proof (`tests/platform/districtWrappedLiveChallenge.test.mjs`) starts every case from states the platform builds itself: the teacher's `createLiveChallenge` on the class roster and the real Algebra I bank (the running case the lead asked to keep), two students joining, the start, an answer after GO, the close, the advance, the finish; a dry run; a running Graph Feature Rush room and Graph the Line room. All 27 callables are identical wrapped and as it was for the nine callers and a student of the class. The overdue sweep closes a round two minutes past its end; the retry resumes a finish whose evidence effect failed (the evidence library made to throw in that one run). Every writer reaches a write except `ensureLiveChallengeFinalStandings` (above). The harness now holds `crypto.randomInt` and `Math.random` equal on both sides (the roster shuffle and the sampling), keeps dates as dates when one step's state feeds the next, and gives a query snapshot its `readTime`. Mutations, each red: a callable or a job wrapped under another's name; one callable left unwrapped; the wrapper refusing an unknown district.
24. **`classroomFunctions.js` and `platformEntry.js`'s two overrides under the wrapper** (26 callables, the grade triggers `syncGradeToClassroom` and `queueReleasedAssessmentGrades`, the job `queueClassroomGradeCheckpoints`; `oauthCallback` and `resolveLaunchToken` are http functions and stay as they are). Stop condition (c) was tripped and reported: `platformEntry.js` deploys its own `publishAssignmentToClassrooms` and `forceRepublishAssignmentToClassrooms`, which call the inner callables through `.run`. On the lead's order, both outer handlers and both inner ones are wrapped, each under its own name. The outer and inner names are the same. Coverage now reads the DEPLOYED declaration: `platformEntry.js` first, then `entry.js` and `classroomSectionEntry.js`, then the domain modules. A fixture shows that an inner function wrapped under an outer one that is not wrapped is reported as not wrapped. In total, 187 of 267 functions are wrapped. Taking the wrapper out gives back both files byte for byte.

    The proof is in `tests/platform/districtWrappedClassroom.test.mjs`. Google's APIs and file storage are stand-ins that record every call, and both sides' calls are compared. Every state is built by the platform's own functions:
    - the course mapping;
    - a class join code (accounts);
    - the publish;
    - Ada linked;
    - a teacher-confirmed zero (grading);
    - the grade trigger syncing it;
    - Ada's answer through `ingestStudentSubmissions` (grading);
    - the same zero synced while Google refuses the grade, which leaves a failed sync.

    What it shows:
    - **The 26 callables:** identical for the nine callers, Ada, Ada with an unknown district, and a Google account with no role yet. Their tables are pinned.
    - **The overrides:** loaded whole (the deployed module), identical on both paths: the whole assignment and a section. On the whole path the inner wrapper is entered with the outer request already running, and every database open is the outer request's. On the section path only the outer wrapper runs.
    - **Keeping the outer request:** the outer and inner names are the same, so a separate case is needed to tell keeping the outer from starting afresh. It runs the real inner callable inside a request with another name and another district, and everything it does is that request.
    - **The triggers:** a real change is acted on. A stamp-only write, as the backfill makes, runs as the district in `after` and changes nothing. A record stamped again runs as its new district; a deleted one runs as the district it had.
    - **The job:** it queues after the due time, and the database's own error passes through.
    - **Writers:** every writer reaches a write, except the reads and the Google-only function listed in item 22.

    Mutations, each red:
    - a trigger, the job, or an outer handler under another name;
    - an outer handler left unwrapped, and a callable left unwrapped;
    - the guard starting afresh when nested;
    - the record district read from `before` first, or from `after` only;
    - the wrapper refusing an unknown district.

    **The standing check on this head (0e181f69c, the spine merged): one finding, a checker false positive, with the audit lane.**
    - The finding: `tests/platform/persistenceV3.test.mjs:489`, includes `'syncGradeToClassroom'`.
    - Why it is false: that search runs over the client sources (`src/`) and passes when the name is absent there, since the function is a trigger, not browser-callable. Wrapping changes nothing for it. The checker sees the quoted name in its backend text at `functions/shared/districtConnectorCatalog.mjs:286`.
    - The lead's ruling (2026-12-11): the test is not bent, and a false positive does not go into the baseline. The audit lane teaches the checker, and classroom is not merged onto the spine until the check exits 0.
    - Otherwise, 46 of the 75 baseline findings are gone, leaving 29. The audit lane writes the baseline.

25. **The CI failure on the spine (#777, e8a51b191): the challenge-finish suite, and which CI emulator steps my gates had not run.**

    **Cause.** The failure was not in this lane's code. Spine commit d7239e958 moved `@grpc/grpc-js` from 1.14.4 to 1.14.7 in functions/.
    - 1.14.7 measures a call's remaining time with `Date.now()`; 1.14.4 used `new Date()`.
    - google-gax sets the deadline from `new Date()` plus 60 s.
    - `liveChallengeServerSweep`'s `calibrateAMinuteLater` fakes `Date.now` 61 s ahead around a real call. The `hostHeardAt` update therefore fails at once with DEADLINE_EXCEEDED, which is caught and logged as `liveChallenge.hostHeard.failed`, and 6 tests fail.
    - Proof: e8a51b191 with only grpc-js put back to 1.14.4 passes the sweep file 31/31.
    - The fix was referred to the lead.

    **From now on**, for any change under functions/, my gates include every emulator step of `.github/workflows/full-platform-suite.yml`. Before this, my gates ran four of them (district-export-purge, district-backfill, district-guard, district-records). These were not run:
    - `test:challenge-finish`
    - `test:live-challenge-launch:emulator`
    - `test:rules`
    - `test:path-release:emulator`
    - `test:identity-repair:emulator`
    - `test:account-merge:emulator`
    - `test:district-settings-copy:emulator`
    - `test:path-choice-report:emulator`
    - `test:classroom-regrade-report:emulator`
    - `test:line-graph-launch:emulator`
    - `test:warmup-reopen:emulator`
    - `test:secure-exam-auto-finalize`
    - `test:callable-boundaries:emulator`
    - `test:callable-isolation:emulator`

26. **The challenge-finish fix: the test, not the dependency patch** (the lead's decision, 2026-12-11).

    **The fix.** `tests/integration/liveChallengeServerSweep.test.mjs` no longer fakes the global clock. Its helper `calibrateAMinuteLater` set `Date.now` 61 s ahead around a real callable, and it is gone.
    - Five tests (a host still heard on the results; a console heard after the decision to end; a teacher still on the lobby; a console heard after the decision to cancel; a teacher still on a Pace Race round) now call `consoleHeard`, the console's calibration at the real now. The stored `hostHeardAt` is long ago (the existing abandoned helpers set it), and the room has no lobby heartbeat in this instance (`roundZeroPlayed(..., { lobbyHeartbeat: false })`), so this instance's once-a-minute memo is empty and the write happens.
    - "A console's heartbeat is refreshed once its minute has passed" proves the memo lets go after a minute, so it waits a real minute (61 s). No clock fake, and no seam in the function: it reads none.
    - No assertion was changed.

    **Mutations, each red:**

    | Mutation | Tests that go red |
    |---|---|
    | `hostHeartbeatDue` never due once heard | all six |
    | the re-check's `hostAway` always true | the two race tests |
    | the plan ignoring `hostHeardAt` | results, lobby, Pace Race |
    | the calibration recording no heartbeat | the six and two others |
    | the instance memo never letting go | the refresh test |

    **The 7th failure** in this container ("a Next Round that lands after the server decided to end the results is played": `rescheduled`, not `kept`) followed from the six. The failed "host still heard" test left its room running and due in 2000. The next sweep took that room's transaction first, and `beforeNextTransaction` fired there, so the Next Round landed before the test's own room was planned. That depends on order: it happened in 2 of 4 runs. The fixed file passed 31/31 three times on grpc-js 1.14.7.

    **The sweep for the same hazard.** No other file under `tests/integration/` or `tests/rules/` (every suite the workflow runs against the emulators) fakes the clock. functions-path-admin has no test suite. The clock fakes elsewhere are in `tests/platform/` (no emulator: fakes only) and in browser helpers, which fake the page's clock, not the Node process making gRPC calls.

    **The guard.** `tests/platform/integrationClockFakes.test.mjs` scans those suites for a global clock fake: `Date.now` or `Date` replaced or redefined, mock or fake timers, a set system time. It fails unless the file is on a reviewed list with its reason; the list is empty and may only shrink. Mutations, each red:
    - each of two fake patterns dropped;
    - comments not stripped;
    - a stale reviewed entry;
    - `tests/integration` left out of the scan;
    - the old sweep file put back (the guard names lines 236 and 240).

27. **Calendar-day boundaries in the integration suites** (the lead, 2026-12-11). The rehearsal lane's run of `test:challenge-finish` at about 06:00 UTC, which is midnight in Chicago, failed tests 634 and 639 on the bare spine.

    **The two tests**, both in `tests/integration/testCycleSecureWorkflow.test.mjs`:
    - 634: "the Test opens in the class period from the bell schedule…";
    - 639: "Corrections open at home when the Test window closes…".

    Both place a Test day on `todayKey()`, the Chicago day of `Date.now()`. They seed the bell schedule for yesterday, today and tomorrow, with Period W from 00:00 to 23:59. Then they need today's window still open.

    **Why they failed.** The server reads the real clock. In the day's last minute (23:59–24:00 CST) today's period has already closed: "STCW Period W already met today (Thu, Dec 10, 12:00 AM – 11:59 PM CST)". Across midnight the server's "today" is no longer the suite's. No seed value can give the server's clock and the suite one value, and the clock is never faked (item 26).

    **The fix.** `tests/integration/support/schoolDay.mjs` provides `msUntilOneSchoolDay` and `withinOneSchoolDay`. The suite waits, on the real clock, until a run of its length falls inside one Chicago school day, and, where needed, past the day's first minutes. It waits only when started in the last minutes before midnight.
    - `testCycleSecureWorkflow`'s `before()` waits for 6 minutes of run: 5, plus the period's last minute.
    - In `testCycleCertification.test.mjs`:
      - J and L skipped themselves in the first two minutes after midnight. They now wait instead, with `sinceMs` 2 minutes.
      - M skipped when its meeting minute crossed midnight. It now waits, and asserts.
      - K had no guard. It now waits.
    - Both files pass 56/56 with none skipped.
    - The helper's unit test, `tests/platform/schoolDayWait.test.mjs`, checks fixed instants in winter and summer. Mutations, each red: never waiting; `sinceMs` ignored; the UTC day used instead of Chicago's; waiting only up to midnight.

    **The rest of tests/integration**, for a time placed relative to now that is later compared by calendar day:

    | File | What it does | Verdict |
    | --- | --- | --- |
    | `callableIsolation/callableIsolationWorld.mjs` + `Cases.mjs` | incident at now − 1 h; `today()` in Chicago | fails in the first hour after midnight; the rules lane's, not touched (lead) |
    | `dolExtraTimeServer.test.mjs` | four tests skipped themselves within 75 min of Chicago midnight | FIXED (the lead's option a): periods of 11 minutes, the exit ticket's ten plus one; the teacher's reopen from now − 10 to now − 2 minutes; the file waits on the real clock until its run falls inside one school day, 24 minutes into it. It never skips: 8/8, none skipped. Mutations, each red: extra time ignored (`dolExtraTimeMs` → 0) fails the two finalizer tests and Recovery; ingestion refusing a DOL answer fails the ingestion test |
    | `warmupReopen/warmupReopenServerLifecycle.test.mjs` | waits out the day's last 5 minutes (TZ set to Chicago) | already safe; the same approach as the fix |
    | `testCycleFewerItems.test.mjs` | seeds and removes yesterday's period | yesterday is past on either side of midnight; a crossing between two adjacent awaits is the only risk; left |
    | `profileChangeClassroomResend.test.mjs` | `effectiveStart` and the projection's today both from one UTC date; the assignment is due now + 1 day | the server anchors on the due date's Chicago day, never earlier than that UTC date; safe |
    | `recoveryAnswerDraftsCrossDevice`, `misconceptionEvidenceRecovery`, `sectionRecoveryPlatformFailure`, `gradeWritesPerSubmit` | an instruction date 3 days ago | not compared with today's boundary; safe |
    | `growthRewards.test.mjs` | weeks from a fixed start | fixed; safe |
    | `twoDistrictRehearsal.rehearsal.mjs` | an end date 60 days ago | safe |

28. **A caller refused for their role touches nothing** (the refused-before-reading proposal on the rostering-designs lane, built in the callable harness at the lead's order of 2026-12-11).

    **The harness.** `documentDb` counts every read point: a document's `get`, a query's run (`get`, `count`, a transaction's query), `getAll`, and a transaction's `get` and `getAll`. It also counts every document written or deleted. The other two fakes the proofs use count too: `teamsNoticeWorld.fakeDb`, and `sectionPassbackHarness.passbackFirestore` through its own read and write records. `runOnce` returns `touched`: reads, writes, sign-in account calls, and network calls. A database that does not count gives `null`, and `null` breaks the rule.

    **The rule**, in `proveIdentical`, on every case it runs: for a callable in `ADMIN_ONLY_OPERATIONS`, every caller but the root administrator; for every callable, the caller with no sign-in. Each must be refused (`permission-denied` or `unauthenticated`) having touched nothing.
    - A breach is one of three kinds: `answers`, `touches first`, or `input first`.
    - `ROLE_REFUSAL_EXCEPTIONS` names, per callable, the kinds allowed and why. A breach of another kind fails at once.
    - The list may only shrink: an excepted kind that no longer occurs in the file's proofs fails, in a root `after` hook.

    **Reach.** It runs over all 169 wrapped callables, measured, including all 32 administrator-only ones; `setTeamsNoticeSwitch` has its proof entry.

    **The first run, reported as found (not fixed):**
    - **No administrator-only callable touches anything before refusing anyone.**
    - **FINDINGS: six read before refusing a caller with no sign-in.** CLOSED on the spine (c39c86966, decision 49: the teacher check first). Their exceptions are off the list. They read the assignment or their plan (1 or 2 reads), then answer `unauthenticated`:
      - `previewAssignmentContentUpgrade`
      - `commitAssignmentContentUpgrade`
      - `previewRecoveryContentUpgrade`
      - `commitRecoveryContentUpgrade`
      - `previewTeacherQuestionRepair`
      - `commitTeacherQuestionRepair`
    - **By design:**
      - `studentSignIn` is the sign-in: it serves a caller with no sign-in and reads the class code or PIN to decide;
      - `getAssignmentByLaunchId` is the launch preview, called before sign-in;
      - `platformBuildInfo` answers before sign-in and reads nothing.
    - **Input first, touching nothing.** Fourteen callables refuse a missing id (`invalid-argument`) before asking who is calling: eleven live challenge callables and three weekly Path sync callables. The six above do the same for a missing plan. Nothing is learned, but the order is not "who first".

    **Mutations, each red:**
    - `saveClass` reading the classes before `requireRootAdmin` (the proposal's own proof);
    - `saveClass` writing first;
    - `saveClass` asking Auth first;
    - `saveClass` calling the network first;
    - a stale exception;
    - the harness counting no reads.

    `tests/platform/roleRefusalRule.test.mjs` checks the rule itself: who must be refused, the three kinds, `null` as a touch, staleness, and every exception naming a deployed callable with its reason.

29. **`testCycleFunctions.js` under the wrapper** (32 callables and `finalizeAbandonedSecureExams`; the lead's go of 2026-12-11).

    **Before wrapping.**
    - Stop conditions checked first: none tripped. No `onRequest`, no two-argument handler, nothing reads `rawRequest` or `acceptsStreaming`, and no other function calls one of these.
    - The swallows were looked for first, as for live challenge. The module was wrapped in a scratch worktree and the standing check run over the whole suite there. The only finding was the known checker false positive (`persistenceV3.test.mjs:489`). Wrapping testCycle adds none.
    - Taking the wrapper out gives back the module byte for byte.
    - In total, 220 of 267 functions are wrapped.

    **The proof**, in `tests/platform/districtWrappedTestCycle.test.mjs`, starts every case from states the platform builds itself, from the certification fixture:
    - the teacher opens the class's sessions;
    - Ada's Review is waived;
    - she sits the Test, answering from each prompt as a browser would: 13 of 25 right, 52%;
    - she submits it, the teacher releases it, and her Corrections open;
    - a correction question is issued;
    - a preview is made, and a bulk operation is run.

    **What it shows.**
    - All 32 callables behave identically for the nine callers, Ada, and Ada with an unknown district. Their tables are pinned.
    - **The job:** it ends a Test left open past its time (`time_expired`). With nothing due it records its legacy sweep's progress. The database's own error passes through.
    - **Every writer reaches a write.** `getStudentTestCycle` writes only for a student who missed the class's Test day. That case is driven: the district's bell schedule, the teacher setting the day, Ben's Review waived, and his card three days later, which gives a Retest stage and one new session.
    - **The ten readers are pinned with reasons.**
    - **Mutations, each red:**
      - a callable, or the job, under another name;
      - a callable left unwrapped;
      - the wrapper refusing an unknown district;
      - the missed-Test card writing no Retest.

    **CLOSED on the spine (c39c86966, decision 49, the teacher check first; merged 2026-12-11, and their exceptions taken off, as the list may only shrink).** The role-refusal rule (item 28) had found two more FINDINGS: `previewTestCycleSecureItems` and `gradeTestCyclePreviewItem` read the assignment before asking who is calling, then refuse a caller with no sign-in. They are excepted, as findings for the lead.

    **Two harness changes.**
    - **`firstDraw`:** a spec can start each run's "random" ids from where its database stands. In a chain of steps, each its own run, ids no longer restart at 1 and overwrite one another. Before this, 25 issued questions collapsed into one and the Test scored 0%. Only specs that ask for it change; every pinned id elsewhere stays.
    - **`documentDb` reads dotted field paths and FieldPath objects** in `where` and `orderBy`. `attachTestCycleContract` asks for sessions by `courseTest.assignmentId`, which the fake could never match. No other proof's pinned outcome changed.

    **The standing rule (the lead, relayed by the watchdog, 2026-12-11), followed from this commit:**
    - A lane's gates include every `npm run` step in `.github/workflows/full-platform-suite.yml`:
      - the 18 emulator suites;
      - `audit:theme-colors`, `audit:answer-acceptance`, `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `validate:authoring-v5` and `release:path:verify`.
    - The four shards pass in a checkout whose installed packages match CI's shard job: root packages, plus `npm --prefix functions ci`, and no `functions-path-admin/node_modules`. The shard worktree's link to that folder was removed on 2026-12-11; shards 2 and 4 then passed on de09cf99f.
    - No clock fakes in emulator suites (item 26 and its guard).
    - No test that skips itself by the time of day. `dolExtraTimeServer`'s four tests still do, pending the lead's choice of a fix (item 27).

30. **`gradingFunctions.js` under the wrapper** (41 callables, the section-close trigger `expediteCheckpointsOnSectionClose`, and the two jobs `finalizeStudentResponseCheckpoints` and `publishTeamsSyncTargetsOnSchedule`; the lead's go of 2026-12-11, 09:20 UTC).

    **Before wrapping.**
    - Stop conditions checked first: none tripped. No `onRequest`, no two-argument handler, nothing reads `rawRequest` or `acceptsStreaming`, and no function here calls another one of them.
    - The swallows were looked for first, in a scratch worktree with the module wrapped, over the whole suite. One finding: `longGameOnPasses.test.mjs` cut two callables out of the module by text that the wrapper changes. It now takes each one whole with `topLevelDeclaration` (its own commit, before the wrap). After the wrap the check finds nothing.
    - Taking the wrapper out gives back the module byte for byte.
    - In total, 264 of 267 functions are wrapped: every callable (242), every trigger (8) and every job (14). Only the three plain HTTPS endpoints are left; they have no `auth` and need a wrapper of their own.

    **The proof**, in `tests/platform/districtWrappedGrading.test.mjs`. It starts from district A's world in the callable-isolation suite, mapped onto this proof's callers (A's teacher is the proof's teacher, and A's district the current one). Each callable gets the input the isolation suite drives it with, and no input. What a callable needs made first is made by the platform's own callable, as there.

    **What it shows.**
    - All 41 callables behave identically for the nine callers, Ada, and Ada with an unknown district. Every grade, score and released result is included: each run's whole database is compared. Their tables are pinned.
    - **The trigger:** when the Warm-Up closes with an answer outstanding, it moves that answer's finalize time to now and logs it, as the current district. A stamp-only write, as the backfill makes, runs as the district it stamps (the record after the write, else before) and changes nothing.
    - **The jobs:**
      - The finalizer finalizes an answer that is due, and with nothing due writes nothing.
      - The TEAMS publisher writes the class's targets, and with no class linked writes nothing.
      - For both, the database's own error passes through.
    - **Every writer reaches a write.** Eight did not in the cases above, so each is driven to its write, from states the platform made. These are its own callables and what the browser writes, built by the browser's own code: the workspace draft merge, the activity recorder and the Recovery panel's next Practice item. The eight:
      - the teacher saves her family-message settings;
      - she sweeps an answer that is due;
      - the extension's sync step runs for real;
      - Ada asks for her lesson grade to be sent, once the teacher has published a target and reviewed the matches;
      - the teacher approves the 504 correction she previewed;
      - Ada's classwork is reconciled: answered on Wednesday, eleven minutes of work recorded;
      - the teacher recovers Ada's saved, unsubmitted answer, using the preview's token;
      - Ada gives up a Recovery Practice item, once the teacher has upgraded the lesson's Recovery content and taught its Warm-Up.
    - **The ten readers are pinned with reasons.**
    - **Mutations, each red:**
      - a callable, the job, or the trigger under another name;
      - a callable left unwrapped;
      - the wrapper not flagging an unknown district;
      - the record district read before-first;
      - reconcile made not to write;
      - the student's send made not to write;
      - a classwork score one higher only when wrapped.

    **Four new exceptions to the role-refusal rule (item 28), FINDINGS for the lead, input first:** `resolveStudentPersistenceHold`, `sweepStudentResponseCheckpoints`, `getStudentPersistenceRecoveryReport` and `applyWorkspaceDraftRecovery`. Each refuses an empty input as `invalid-argument` before it asks who is calling. A caller with no sign-in learns only that the input is wanted; nothing is read first. Their tables show it as `I` across all eleven callers.

    **Two spine tests met the wrap in the merge of 9787e5553 (shards 2 and 4); both fixed without loosening, mutation-checked:**
    - `teamsSyncCapabilitiesKept` evaluates callables cut from the module with stand-ins. It now reads them without the wrapper as well as the stamp (`withoutDistrictWiring`: the handler as written).
    - `sharedSettingsStep3`'s self-check required some settings readers to be still outside the wrapper. With grading and testCycle wrapped, all 49 are inside. It now asserts every one is wrapped. It proves the reading tells the two kinds apart by taking the wrapper off each declaration, which must then read as unwrapped. Red when a reader is unwrapped, and when the reading is made blind.
    - The settings switch `readDistrictSettings` is still off. Every reader being wrapped is one of its two conditions.

    **Corrected in the proof:** the input for `requestMyTeamsSend` named the item `itemKey`. The callable reads `key`, so that input only ever reached "not found". It now names `key`. Its table is unchanged, because there is still no published target in that world.

31. **The fourteen scheduled jobs with two districts, measured** (the lead's order of 2026-12-11, item 2; measurement only, no job changed). Suite: `tests/integration/districtJobs/` (`npm run test:district-jobs:emulator`, wired into CI).

    **How it is measured.** Each job runs by its real code against the Firestore emulator. Two districts have the same work waiting: district A's world from the callable-isolation suite, and a copy of it under B's ids. B is stood in as the rehearsal stands it in, with A's own profile under another name.
    - A third district is suspended and a fourth has ended.
    - The district list is the design's decision 2 (the active `districts` records), stood in for piece 5 in this suite only.
    - The district guard is installed on the real library and counts each pass's reads (this district, another's, unstamped).
    - The database is compared before and after each pass. Whose a record is comes from its id, so a record re-stamped with the wrong district is caught.
    - Each job runs three times: switches as shipped; with `requestDistrictFromAccount` and `stampNewWrites` on; and with B's pass made to fail.
    - Classroom is a recording stub; the district form is a stand-in; any other network call is refused.

    **What holds for all fourteen (pinned):**
    - one pass per active district, and none for the suspended or the ended district;
    - a failure in B's pass does not stop A's pass, and the job then fails at the end naming B;
    - no network call is made except to the Classroom stub and the form.

    **What crosses: every job but `prunePlatformHealth` walks its whole collection in every pass.** So the first pass (B) does both districts' work under B's request, and the second finds nothing left. Ranked by what would cross, worst first:
    1. `queueClassroomGradeCheckpoints`. B's pass queues A's Classroom pushes and creates A's checkpoint state. With stamping on, both new records of A's are **stamped B**: a wrong district is stored.
    2. `retryLiveChallengeAchievementJobs`. B's pass writes A's match effects, achievement job and report. With stamping on, A's new records are **stamped B**, and the stamp's stored-record check (piece 4) refuses the next write, so **both passes fail**.
    3. `submitDisciplineFormsOnSchedule`. B's pass takes A's violations as well (here it marked A's test-only; in live mode it would post them). The form is read with `districtSetting("disciplineForm")` and no district, which is the current district's form whatever the pass. So B's students would go to A's form.
    4. `publishWeeklyPathGrades`. Each pass reads the other district's class settings, course link and grades, and **calls Google Classroom for the other district's class**: 4 calls a pass, 2 of them the other's.
    5. `publishTeamsSyncTargetsOnSchedule`. Each pass reads 9 of the other district's records. Shipped, it writes the other's TEAMS targets; with stamping on, the stored-record check stops those writes and each district's own pass writes its own.
    6. `finalizeStudentResponseCheckpoints`: B's pass finalizes A's student's answer, under B's settings once settings are per-district.
    7. `drainClassroomPushQueue`: B's pass sends A's queued grade and writes A's grade record.
    8. `finalizeAbandonedSecureExams`: B's pass finishes A's abandoned test (with stamping on, refused per item and done by A's own pass).
    9. `closeOverdueLiveChallengeRounds`: B's pass sweeps A's live game. The private record carries no district, so the guard sees it as unstamped and only the id comparison shows it.
    10. `expireStaleStudentPresence`, `deleteExpiredStudentSpotlightFrames`, `expireAskTeacherQuestions`: B's pass deletes A's expired records. These are right in time (stored moments), but they still cross.
    11. `queueClassroomSectionGradeCheckpoints`: found no work in this world (it read only unstamped section links). Its crossing is not measured, and it walks the same way as 1.
    12. `prunePlatformHealth`: its records belong to no district. B's pass deletes all of them and A's finds none, which is harmless.

    **Where the code and the design disagree** (`docs/plans/2026-12-10-scheduled-jobs-per-district-design.md`):
    - **Recommendation A, "each pass's switch, zone and settings records are that district's".** The passes exist, but no job's walk is per district, so a pass acts on every district's records. With the request's district on, a pass asks its own district's switch and then acts on the other district's records under it. The design's note that the ten time-moment jobs "could keep a single pass over every record" no longer holds once they are wrapped: wrapped, they do every district's records in the first district's request.
    - **The discipline form** is read from the current district's profile, not the pass's (above). The design names the switch and the zone, not the form, but it is the same rule.
    - **Decision 2, the list.** It is still `currentDistrictOnly` (piece 5 is not on the spine). When it reads records, an empty list (no active district, or the read finds none) makes every job do nothing and **report success**. Nothing logs it. Recommend: an empty list is a logged error.
    - **Zones (C)** are not built (expected: the design puts them with item 21).
    - **The failure rule** (log per district, fail at the end) matches the design, measured.

    **Two limits of the guard's counting, found here:**
    - A read with a field mask or `select()` that leaves out `district` comes back with no district, so it counts as **unstamped**. Examples: the discipline batch's student read, and the live game sweep's due query. The guard under-counts cross-district reads there.
    - A record that never carries a district (`liveChallengePrivate`) is invisible to the count.

    **Mutation-checked:** the wrapper stopping at the first failed district; every pass entered as the first district; one job (presence) made per-district; the guard not counting another district. Each is red.

32. **The three http functions** (the lead's decision of 2026-12-11: A).

    **`oauthCallback` is wrapped.** This is the one http function that writes. Google sends the teacher's browser back here, with no sign-in. Its district is known only once it reads the OAuth state, which `getGoogleAuthUrl` stamped with the teacher's district.
    - **The wrapper.** It lives in a new file, `functions/lib/districtHttpRequest.js` (`withRequestBeforeSignIn`), built on the guard's `runWithDistrictRequest`; `districtRequest.js` and `districtGuard.js` are untouched. It runs the handler at once, in the same tick, as a request of district null. Nothing is awaited.
    - **The settle.** Right after the state check, `settleRequestDistrictFromRecord(stateData)` (piece 3's rule, through `districtSignIn.js`) decides the district. It works from the data the transaction already read: no second read.
    - **With `requestDistrictFromAccount` on:**
      - the tokens are written in the state's district;
      - a state naming a district the platform does not have is refused with 403 "This account is not assigned to a district." before the code goes to Google;
      - the state is still used up. The transaction deletes it before anything is decided, as it does an expired state today: a state is single-use whatever the outcome, so a refusal cannot be retried with it.
    - **Off:** nothing is decided and nothing more is read.
    - **Unwrap:** taking the wrapper out gives the module back as before, plus exactly the settle block (12 lines) and its require. `withoutDistrictRequest` now knows the http wrapper's require and call.
    - **The proof**, `tests/platform/districtWrappedOAuthCallback.test.mjs`:
      - Switches as shipped, seven cases: a good state; an expired state; no such state; Google's `error=`; a badly shaped state; a state naming an unknown district; a state with no district.
      - In each case, wrapped and unwrapped give the same database, response, log, sign-in calls and Google calls, and the same read, write and call counts. Every touch is made as a request of `oauthCallback` with district null.
      - Switch on: a district-B state writes the tokens stamped B, where unwrapped they were stamped A, which was the finding. The unknown district is refused with no Google call and the state gone. A state with no district goes to the current district.
    - **Mutations, each red:** the settle removed; settled before the state is read; settled after the token exchange; the wrapper left off; the wrapper under another name.

    **`resolveLaunchToken` and `resolveClassroomSectionLaunchToken` stay unwrapped, with their reason:**
    - They decrypt a Classroom link's token and redirect, before anyone signs in. They read nothing, write nothing, and call no sign-in service.
    - `UNWRAPPED_BY_DESIGN` in the coverage test names them with that reason. The coverage test now asserts that the functions outside the wrapper are exactly those two; `claimRequired` cannot refuse them, since they never ask for a district.
    - `tests/platform/launchRedirectsTouchNothing.test.mjs` pins it: their code names no database, sign-in service, stamp or wrapper. Run against a database that fails every read, the redirect is unchanged and nothing is read, written, called or fetched. Red when a redirect reads a record.
    - **Coverage: 265 of 267 wrapped; 2 unwrapped with reasons.**

    **A later design item (the lead's note).** The two redirects send every student to the one app base URL. If districts ever get their own hosts, the link's token will have to carry the district, and that is a design change, not a wrapper. It belongs with the scheduled-jobs and hosting design.

33. **The jobs design decided** (the lead, 2026-12-11: every recommendation taken; the decisions are in the design's status). **The parts that need no switch are done:**
    - **The guard's `notSelected` count.** A read whose own projection leaves `district` out is now counted apart, never as unstamped. That covers a query's `select()` (including the empty one) and `getAll`'s or a transaction's `fieldMask`, by name or by FieldPath. A read that selects the field is counted as before. It is held on the fake library and the real one, and mutation-checked: the mask ignored, masks not read, FieldPath masks not read, counted as unstamped (each red).
    - **The suite's `scoped` rows.** Each job gets a fourth run with `scopeJobWalks` on. A scoped job's row: no pass crosses, and each pass does its own district's work.
      - `NOT_YET_SCOPED` lists the twelve jobs that cross today, pinned as still crossing.
      - `NOTHING_TO_CROSS` names `prunePlatformHealth` (platform records) and `queueClassroomSectionGradeCheckpoints` (no work in this world: not measured).
      - A job on neither list is a scoped job.
      - Proven end to end with a throwaway scoped walk: still listed, red; taken off, the whole suite green with its `shipped` and `twoDistricts` rows unmoved; taken off unscoped, red.

    **Next, once the rehearsal lane's `scopeJobWalks` key and empty-list error are on the spine:** the scoped walks, worst crossing first, one job per commit. Each turns round its own row, and each index goes into `firestore.indexes.json` with its job and into the report for the release ledger.

34. **Scoped walks, the first two** (on the rehearsal lane's `dad0dc0d4`, merged: `scopeJobWalks` off, `jobWalksReadiness`, the empty-list error).
    - **The helper:** `functions/lib/jobWalkScope.js`. `jobWalkDistrict()` gives the pass's district when `scopeJobWalks` is on and null when it is off; a scoped walk outside a pass is refused. `withDistrictField(fields)` adds `district` to a selection only when scoped. It has its own test.
    - **`queueClassroomGradeCheckpoints`.** The link scan gains `["district", pass]`, and its masked reads name `district` when scoped: the links' fields, the assignments' field mask, and the audience's id-only grades read. Scoped row: each pass reads 3 and writes 2 of its own district, and nothing of the other. **Index:** equalities with document-id order, expected served without a composite (to confirm on a real project before the switch goes on). The scan's text pin in `classroomProgressGradePassback.test.mjs` now admits exactly the scoped form.
    - **`retryLiveChallengeAchievementJobs`.** Its three walks (match effects, achievement jobs, recovery rooms) each gain a district `where`. Scoped row: each pass reads 7 and writes 4 of its own district, nothing of the other, and neither pass fails; with stamping on, both failed before. **Indexes:** none (equalities and an `in`).
    - **Mutations, each red:** job 1's filter removed; job 2's match walk unscoped; job 2's room walk unscoped. Both jobs' `shipped` and `twoDistricts` rows are unmoved.
    - **For the release ledger, indexes so far:** none.

35. **Every scoped walk is built** (one job per commit, worst crossing first, on `scopeJobWalks`, off). With the switch off, every walk, lease and cursor is today's: the suite's `shipped` and `twoDistricts` rows did not move, except where noted below. With it on, every job's `scoped` row holds: no pass reads, writes or wrongly stamps the other district, and each pass does its own district's work. `NOT_YET_SCOPED` is now empty.

    | # | Job | Scoped (switch on) | Index for the release ledger |
    | --- | --- | --- | --- |
    | 1 | `queueClassroomGradeCheckpoints` | link scan `["district", pass]`; links' fields, assignments' mask, audience read name `district` | none expected (equalities, document-id order): **confirm on a real project** |
    | 2 | `retryLiveChallengeAchievementJobs` | match effects, achievement jobs, recovery rooms each `where district`; neither pass fails now | none (equalities, `in`) |
    | 3 | `submitDisciplineFormsOnSchedule` | the scheduled run hands its district to the batch; sending and pending walks `where district`; students' mask names it; a teacher's Send now unchanged | none (equalities) |
    | 4 | `publishWeeklyPathGrades` | enabled-classes walk `where district`; Classroom called for its own class only (2 calls a pass, was 4) | none (equalities) |
    | 5 | `publishTeamsSyncTargetsOnSchedule` | linked-classes walk `where district`; roster read names it | none (single field) |
    | 6 | `finalizeStudentResponseCheckpoints` | due and unhinted walks start from `where district` | **`studentResponseCheckpoints (district, status, candidateFinalizeAt)`** |
    | 7 | `drainClassroomPushQueue` | due-push walk `where district`; **lease per district** (`classroomPushQueueState/drain-{district}`, the current district keeps `drain`); publications' read names it | **`classroomPushQueue (district, notBefore)`** |
    | 8 | `finalizeAbandonedSecureExams` | due walk and old-session sweep `where district`; **sweep cursor per district** (`…Deadlines-{district}`, the current district keeps today's) | **`examSessions (district, autoFinalizeAt)`**; the sweep expected none: **confirm** |
    | 9 | `closeOverdueLiveChallengeRounds` | due-game walk `where district`, selecting it | **`liveChallengePrivate (district, serverSweepDueAt)`** |
    | 10 | `expireStaleStudentPresence` | `where district` | **`presence (district, updatedAt)`** |
    | 11 | `deleteExpiredStudentSpotlightFrames` | `where district` | **`liveSpotlightFrames (district, expiresAt)`** |
    | 12 | `expireAskTeacherQuestions` | `where district` | **`askTeacherQuestions (district, updatedAt)`** |
    | 13 | `queueClassroomSectionGradeCheckpoints` | as 1; its audience's grade read names the district (measured since 2026-12-12: the suite's assignment is released an hour before the run) | as 1 |
    | — | `prunePlatformHealth` | runs once, as the current district, whatever the districts (platform records) | — |

    **All indexes are ascending and all are in `firestore.indexes.json`:** six new composites. They are harmless unused and deploy with a release. Three walks are expected to need none and must be confirmed on a real project before the switch goes on (1, 13, and 8's sweep).

    **Changes to pinned rows, with the reason:**
    - `closeOverdueLiveChallengeRounds`: the suite now stamps `liveChallengePrivate` as the platform's writers do (the fixture wrote no district). So the guard sees the shipped and two-district B pass read the other district's private record too: a truer measure, not a behaviour change.
    - `prunePlatformHealth`: one pass, where it had two.

    **Text pins that named the old query text** now name the exact scoped form, each still requiring the original:
    - `classroomProgressGradePassback` (the link scan);
    - `disciplineCallables` (the scheduled call);
    - `secureExamAutoFinalize` (the scheduler's call);
    - `liveChallengeServerSweep` (the sweep's selection).

    **The helper** is `functions/lib/jobWalkScope.js`, with its own test, and named in `WRAPPING_MODULES`.

    **Mutations, each red:** every job's filter removed (1 to 12); the drain lease shared; the exam cursor shared (red only once the suite pinned each district's own singletons: no old session in the world to cross on); prune per district.


36. **The Classroom push drain's overlap, fixed (in production on `main` today; a plain fix, behind no switch).** The drain runs every minute with a 120-second timeout. As shipped, it read the queue before it took its 55-second lease, and it deleted each entry with no precondition. A new emulator suite, `tests/integration/classroomPushDrain` (`npm run test:classroom-push-drain:emulator`, port 8178, a workflow step), runs the real drain twice, holding one run's commit, with no clock fakes. On `origin/main` (15e6927c2) it showed two things, reported to the lead before the fix:
    - a run starting a minute into a slow run released the same push again (two release signals, so two grade pushes to Google);
    - a run that outlived its lease deleted the quota retry queued in the meantime (the grade never reached Classroom).

    **The fix** (`functions/lib/classroomPushQueue.js`):
    - The lease is taken before anything is read. It lasts 130 seconds, longer than the job's timeout (the suite reads the deployed timeout). It is held by a token.
    - When a run ends, it gives its own lease back to the end of its minute: start + 55 seconds, only while it is still the holder. One minute's worth a minute holds as before.
    - Each delete carries the entry's update time as read. If a batch is refused for that precondition, the entries go one at a time, each entry's release signal with its delete. An entry changed since it was read is skipped and counted as `superseded`.
    - Cost: one more lease transaction a minute when the queue is empty.

    **Mutations, each red:** the lease at 55 s; the lease not given back; given back without the holder check; given back with no pacing; the queue read before the lease; no precondition; the one-at-a-time fallback rethrowing; the job's timeout raised past the lease.

37. **The audit of the scoped jobs (2026-12-12, at `ba5e0d031`), items 1, 2 and 4.**
    - **Item 1, the section checkpoints.** The suite's world now releases the Classroom assignment an hour before the run, so `queueClassroomSectionGradeCheckpoints` has work. As shipped, B's pass creates A's section state and push entry; with stamping on, both are stamped B (pinned). Its link and assignment reads went unseen because they leave out the district.
      - Each pinned row now has `unplaced`: the collections a pass read with the district left out of the selection (the guard's `notSelected`).
      - The scoped check requires `unplaced` to be empty. That found three scoped reads naming no district, now fixed: the section audience's grade read, the drain's grade read, and the scheduled TEAMS publish's two roster reads (`writeTeamsSyncTargets` takes the pass's `walkDistrict`; the button's call is unchanged).
      - `NOTHING_TO_CROSS` now names only `prunePlatformHealth`, with a test that, in every run, it reads no district's collection (the guard counts its reads as `notADistricts`) and writes only `platformHealthDaily`.
      - **Mutations, each red:** the section filter removed; the section audience's district dropped; the drain's mask; the TEAMS select; the section job put back on `NOTHING_TO_CROSS`.
    - **Item 2.** `jobWalkDistrict` refuses a pass whose `requestDistrict()` is not the pass's own district. That is the case with `requestDistrictFromAccount` off, where every write is stamped as the current district's. `jobWalksReadiness` names that switch.
    - **Item 4.** `jobWalksReadiness` requires `stampNewWrites` with `scopeJobWalks` and names it. The switch's test asserted "ready" with it off; that assertion is now the other way round.

38. **The audit's items 5 to 11.**
    - **Item 8 and 9.** `withEachDistrict` runs a district listed twice once, in the order first listed. A district the server does not know (`districtProfileOf` refuses it) gets no pass: it is logged as a failure, the others still run, and the job fails at the end naming it. Alone in the list, it is refused before the handler runs. Tests that ran jobs for made-up districts now stand those districts' profiles in.
    - **Item 6.** Readiness line 9 judges `jobWalksReadiness` on three inputs: this checkout's switches, the count of active records, and the completeness count of the walked collections. A count that is negative, a fraction or text is "not counted".
    - **Item 5.** Readiness line 10, NOTED and never judged, reports the records no pass walks (`scripts/lib/districtUnwalkedRecords.mjs`, read only):
      - why: ended, suspended, unknown, or an active id in another letter case;
      - how many, per walked collection;
      - the value normalised, with each spelling kept.
      Nothing is expired or restamped: what to do for an ended district is for the lead to decide.
    - **Item 10.** The two checkpoint schedulers check the stored state against the stamp before queueing anything for an assignment. A refused or failing assignment is set aside, the others still run, and the pass fails at the end naming each one. The state is written in a transaction that reads it again (`writeCheckpointState`), which costs one more read per state written, pinned.
    - **Item 7.** The jobs suite records every query a pass asks (collection, filters, order, limit, selection) and every getAll (collection, size, mask). `OFF_PATH` (`tests/integration/districtJobs/offPathShapes.mjs`) pins them, with every record each pass changed, as shipped. The run with the request's district and stamping on must ask the same queries.
    - **Item 11, built (the lead's go-ahead, class (d) under decision 63):** each checkpoint scheduler writes an assignment's queue entries and its state in one transaction, which also reads the stored state for the stamp (`enqueueClassroomPushesWithState`, `functions/lib/classroomPushQueue.js`). A run cut off at the state's write (a crash injected in the fake) leaves nothing queued, so the next run queues the class once. A class over 499 students cannot fit one transaction: it keeps the old order (entries, then state), and the run logs that it did. **Mutations, each red:** always the old order; a limit of 600.

Shared helper: `scripts/lib/districtDataCli.mjs` (strict command line, opening the database). Fake database for tests: `tests/platform/helpers/fakeDistrictDatabase.mjs`.

### Tests, and how each was mutation-checked

| Test file | Tests | Deliberate breaks of the code, each confirmed red |
| --- | ---: | ---: |
| `tests/platform/districtExport.test.mjs` | 13 | 24 |
| `tests/platform/districtPurge.test.mjs` | 13 | 34 |
| `tests/platform/districtDataMap.test.mjs` | 5 | 8 |
| `tests/platform/districtTestFixture.test.mjs` | 3 | 4 |
| `tests/integration/districtExportPurge/districtExportPurge.test.mjs` (emulator) | 3 | not mutation-checked on its own: it drives the same code the rows above break |

### Gate results

| Gate | Result | At commit |
| --- | --- | --- |
| `npm run lint` | no errors (warnings only, all in files this lane did not touch) | head |
| `npm run build` | passes | head |
| `npm run build:firebase` | passes | head |
| First-load budget (after `npm run build`) | passes. signIn 133.6 KB, studentHome 689.2 KB, teacherHome 809.3 KB. **teacherHome is exactly at its limit** (baseline 801.3 KB + 8.0 KB allowance). This lane adds nothing to `src/`; the 8 KB was already used on the branch it was cut from. See "For the lead". | head |
| `node scripts/functions-manifest.mjs --compare origin/main` | 267 functions at origin/main, 267 here, every definition identical | head |
| **At `28adfa01` (the request wrapper, applied to nothing; the spine unchanged since c3d53962)** | shard 1/4: 5183 tests, 5183 pass, 0 fail; 2/4: 5129, 5127 pass, 2 skipped; 3/4: 5274, 5273 pass, 1 skipped; 4/4: 4917, 4917 pass. Lint 0; both builds pass; first-load within baseline (teacherHome 801.3 KB); functions manifest 267 = 267, identical; emulator suites: export/purge 3/3, backfill 2/2, guard 7/7. | `28adfa01` |
| **At `ef0e3ad4` (B8 corrected: the browser whole-write detector and the list of nine; the spine merged at c3d53962)** | shard 1/4: 5247 tests, 5246 pass, 0 fail, 1 skipped; 2/4: 5041, 5041 pass; 3/4: 5204, 5204 pass; 4/4: 5003, 5001 pass, 2 skipped. Lint 0; both builds pass; first-load within baseline; functions manifest identical; emulator suites: export/purge 3/3, backfill 2/2, guard 6/6. | `ef0e3ad4` |
| **At `01819a20` (the district guard, counting only, with aggregates; the spine merged at b3a0b1ce)** | shard 1/4: 5153 tests, 5153 pass, 0 fail; 2/4: 5156, 5156 pass; 3/4: 5238, 5236 pass, 2 skipped; 4/4: 4939, 4938 pass, 1 skipped. Lint 0; both builds pass; first-load within baseline (teacherHome 801.3 KB); functions manifest 267 = 267, identical; emulator suites: export/purge 3/3, backfill 2/2, guard 6/6. | `01819a20` |
| **At `6957788f` (the legacy tally, the account-list script, the 30-day default, the spine merged at 0bb8e2cf)** | shard 1/4: 5034 tests, 5034 pass, 0 fail; 2/4: 5153, 5151 pass, 2 skipped; 3/4: 5160, 5159 pass, 1 skipped; 4/4: 5055, 5055 pass. Lint 0; both builds pass; first-load within baseline (teacherHome 801.3 KB); functions manifest 267 = 267, identical; emulator suites: export/purge 3/3, backfill 2/2. | `6957788f` |
| **At `815f0d5d` (the backfill, the account step, the spine merged at f3585185)** | shard 1/4: 5132 tests, 5130 pass, 0 fail, 2 skipped; 2/4: 5157, 5156 pass, 1 skipped; 3/4: 5171, 5171 pass; 4/4: 4928, 4928 pass. Lint 0; both builds pass; first-load within baseline (teacherHome 801.3 KB); functions manifest 267 = 267, identical; emulator suites: export/purge 3/3, backfill 2/2. Later commits to `65d24081` change documents and the emulator suite only (suite re-run: 2/2). | `815f0d5d` |
| `npm run test:platform` shard 1/4 | 4964 tests, 4962 pass, 0 fail, 2 skipped (real-callable tests, skipped before this lane) | `1fdcabd6` |
| `npm run test:platform` shard 2/4 | 5106 tests, 5106 pass, 0 fail | `1fdcabd6` |
| `npm run test:platform` shard 3/4 | 4964 tests, 4964 pass, 0 fail | `696820ce` (the only later change is one test file that runs in shard 1) |
| `npm run test:platform` shard 4/4 | 5143 tests, 5142 pass, 0 fail, 1 skipped (needs a commit not in this clone; skipped before this lane) | `696820ce` (same) |
| Shard 1/4 at `6dd3adea` (the merge of the lead's branch) | 1 failure: `classRewardNoAcademicReach` named the data map notes, from `94ba9624`. Fixed at `1fdcabd6` (see "Existing files this lane edited") | |
| The 222 platform and tools test files that read `package.json`, `scripts/lib`, `tests/integration`, `docs/commercial` or `docs/handoffs` | 2569 pass, 2 fail at `94ba9624`; both failures were the CI wiring of the new emulator suite and are fixed at head (the four guard files re-run: 57 pass, 0 fail) | head |
| `npm run test:district-export-purge:emulator` | 3 pass, 0 fail | head |
| `npm run test:rules` | not run: no rules file or rules test changed | |

**The successor ran all four shards (above), lint (exit 0, warnings only), both builds, the first-load budget (exit 0; teacherHome still exactly 809.3 KB at its limit), the functions manifest (267 = 267, identical) and the emulator suite (3 pass) at `1fdcabd6`.**

### Existing files this lane edited

- `package.json`: one line, the script `test:district-export-purge:emulator`.
- `.github/workflows/full-platform-suite.yml`: one step that runs that script. Demanded by `tests/platform/integrationSuiteCoverage.test.mjs` ("every integration suite file is run by an npm script that CI runs").

- `tests/platform/classRewardNoAcademicReach.test.mjs` (successor): one allowlist entry. The test scans `scripts/` for any file that names class rewards; the data map notes name the two reward collections (their keys and `readFrom` lines) and failed it from `94ba9624` on (shard 1/4: 1 failure). The entry admits exactly those four lines and nothing else; mutation-checked twice (a reader added to the notes file, and a changed `readFrom` line, each red).

Everything else is a new file. Nothing in `functions/`, `firestore.rules` or `src/` was touched. The tenancy inventory was not edited.

## Design (to the lead before building): a record's own `district` is not trusted

**The problem.** Today's rules let a browser write `district` on several collections, or leave it off. The rules lane's draft closes this only when its switch is on, and that is the last production step. Meanwhile the server takes a record's own `district` as its district in two places:
- `withRecordDistrict` (`districtRequest.js` `districtOn`, then a fallback to the current district), which wraps seven triggers:
  - `syncGradeToClassroom` and `syncSectionGradeToClassroom` (`grades`);
  - `queueReleasedAssessmentGrades`, `absorbSharedStudentControls` and `expediteCheckpointsOnSectionClose` (`assignments`);
  - `updateMyMathPathMasteryFromEvidence` (`grades/*/evidenceEvents`, which the server writes only);
  - `archiveStudentPresenceSession` (`presence`, delete).
- The scoped walks.

**1. What each reader does today.** From the code; the emulator cases come first in the build, red where the rule below is broken.
- **Every switch off (as shipped):** the record's `district` only names the request for the guard. `requestDistrict()` is the current district, stamping is off, and settings are the platform's. All three cases, (i) absent, (ii) unknown and (iii) another known district, behave exactly as today. Nothing reads the value as a decision.
- **`requestDistrictFromAccount` on:**
  - (i) Absent: the current district.
  - (ii) Unknown: `requestDistrict()` returns the unknown id. Everything is decided by it:
    - with `stampNewWrites` on, the trigger's writes are stamped with the unknown id;
    - every `districtProfileOf()` throws ("No district profile"), so any feature check or district settings read fails the trigger part-way;
    - none of the seven checks for a feature first; checking for one would simply fail the trigger.
  - (iii) Another known district: the trigger runs wholly as that district. It uses that district's features and settings and stamps its writes with it, so a grade written by a teacher of A with `district: B` is pushed and stamped as B's.
- **Scoped walks (`scopeJobWalks` on):** (i) and (ii) are never walked; readiness line 10 counts (ii), and the backfill count gives (i). (iii) is walked by the wrong district's pass.
- **Who can forge it today:**
  - `grades`: any teacher on create, and a teacher of the student on update. A student cannot (the field is not client-owned).
  - `assignments`: any teacher on create and update.
  - `presence`: closed already. `presenceKeysKnown` applies `districtKeyIsCallers`, so a sign-in without a claim cannot write `district`.
  - `evidenceEvents` and `classes`: server-only.

**2. The rule.** A record whose `district` is not a known ACTIVE district is never acted on as that district.
- `withRecordDistrict`: an unknown, inactive or mis-cased value makes the trigger refuse. It logs an error naming the trigger, the path and the value, and returns without running. An absent value keeps today's fallback.
- Scoped walks never pick such records up (they don't today).
- Readiness: a new judged line, "records of no active district: unknown or mis-cased = 0". It is a condition of ready whenever any of stampNewWrites, scopeJobWalks or the rules switch is about to go on (`--expect`), so it holds at each step of that order. Ended and suspended stay NOTED. Line 10 keeps the report.
- Behind `requestDistrictFromAccount`: off, the trigger runs exactly as today.

**3. Checking (iii) against what the client cannot write.**
- `grades/{studentId}`: the anchor is `classes/{classId}.district`. `classes` is server-only, and its district is server-stamped. One read per trigger, kept a minute per instance (a class's district does not move). A grade whose district is not its class's district is refused and logged. A grade's classes are asked of `functions/shared/rosterMembership.mjs` (`classIdsOfStudent`, a list; every class must give the same district). A grade in no class has no anchor and is refused while requestDistrictFromAccount is on. It does not fall back to its teacher of record, because the single-class guard (`tests/platform/singleClassGuard.test.mjs`, merged from the spine) lets no new file name `assignedTeacherEmail`. The grade triggers that are anchored are the two Classroom syncs, and both need a class anyway. The lead confirmed (2026-12-12): no fallback. Readiness line 12, "grades in no class", counts these records. It is NOT READY when requestDistrictFromAccount is expected or on, so they are seen before the switch.
- `assignments/{assignmentId}`: the anchor is `teacherDirectory/{ownerEmail}.district` (server-only). One read, kept a minute. A shared assignment's other classes are not read.
- Cost: today's `syncGradeToClassroom` reads 3 or more documents per grade write. This adds at most 1 cached read: with a minute's cache, at most 1 per class per instance per minute.
- Worth it for `grades` and `assignments`, the two collections a teacher can forge that drive Classroom posts and checkpoint state. Not for `presence` (closed) or `evidenceEvents` (server-only).
- Behind `requestDistrictFromAccount`, like the rule in 2.

**4. A client-created record with no stamp after stampNewWrites is on.**
- Today, no server path stamps a browser-created record afterwards. The stamp is applied only on the server's own writes.
- The backfill re-run does not cover it once a second district exists. Its `count` mode (gap 16) stamps only the district it is run for, so it would stamp a B teacher's new record as A's.
- Proposed: the anchors from 3 decide, in the two triggers that already fire on every write.
  - `syncGradeToClassroom` (grades) and `absorbSharedStudentControls` (assignments) stamp an unstamped record from its anchor, one merge write with the stored record handed in.
  - Only with stampNewWrites on; a record whose anchor has no district is left alone and logged.
  - That covers the two forgeable collections. For the others in the audit's list, the rules switch is the close, and readiness line 10 plus the backfill count show any that slip through.

**Order of building**, each behind the existing switches, red first:
1. Emulator cases for 1.
2. The trigger refusal (2).
3. The readiness condition (2).
4. The anchors (3).
5. The stamping triggers (4).

**Built** (2026-12-12; the lead said yes with conditions). Every part is behind `requestDistrictFromAccount` or `stampNewWrites`, both off. Ledger class (b).
- **Step 1, the emulator cases:** the new suite `tests/integration/recordDistrict` (port 8177, a workflow step). It runs the seven real triggers, each in four cases (absent, unknown, other letters, another known district) and two modes (as shipped, and with the request's district and stamping on). For each run it pins the district the request ran as, the error, and every write with its district.
  - Limit: in its world the grade and assignment events end before Classroom work (no roster link or sign-in is seeded), so for those triggers what the suite shows is the district each request is decided as. The presence archive does write, and shows the stamp following that decision.
- **Step 2, the refusal:** a record naming no known active district is refused by its trigger and logged; it does not run.
- **Step 3, readiness:** line 10 judges unknown and other-letter records NOT READY once stamping, scoped walks or the rules' flag is to go on (expected, or on in this checkout). Line 3 already makes grades and assignments with no district NOT READY, including before a second district is made active; a new test pins that.
- **Step 4, the anchors:** a grade is decided by its classes (asked of rosterMembership as a list; no class refuses), an assignment by its owner's staff record.
  - The anchor is kept a minute, and the code says so.
  - A mismatch is refused, and so is a missing anchor (never a fall-back to the record's own value).
- **Step 5, stamping from the anchor:** `syncGradeToClassroom` stamps a grade that has no district, and `absorbSharedStudentControls` an assignment.
  - It is one transaction that writes only while the record still has no district, so a stamp written meanwhile is kept (proven).
  - The stamp's own write fires the record's triggers again, and they write nothing and call nothing (proven, in the same limited world as step 1).

## For the owner: four new server functions, the creation stamp (approved 2026-12-12; exported)

**Cut to one function by the lead's decision of 2026-12-16.** Only `stampCreatedAskTeacherQuestion` stays exported. The other three, `stampCreatedResponseCheckpoint`, `stampCreatedPresence` and `stampCreatedSpotlightFrame`, are gone from `functions/platformFunctions.js`.

Their stamps would not last. The browser rewrites those records whole on every save (a checkpoint per revision, presence per heartbeat, a frame per frame), the rules accept a save with no `district`, and so the creation stamp is gone at the next save. Before the browser carries its district they would give a false READY, and after it they do nothing. This was found by the connectors lane's outage hunt and `docs/plans/2026-12-16-real-shape-sweep.md` (B1), and confirmed by the audit.

An ask-teacher question is created once and then only updated, so its stamp lasts. The functions manifest now differs from `main` by one addition. With the switches off it costs about 120 invocations a day for 600 students, not 26,000. The text below is the history: the proposal as the owner saw it.

**Approved by the owner on 2026-12-12** ("the server, not the student's browser, decides the district"). The four triggers below are now exported from `functions/platformFunctions.js` under these names, and each returns at once while `requestDistrictFromAccount` or `stampNewWrites` is off. They are not under `withRecordDistrict`, on purpose: a record naming an unknown district must still be corrected. Proof: `tests/integration/recordDistrict` fires each as exported. The functions manifest now differs from `main` by exactly these four additions. The text below is the proposal as the owner saw it.

Four walked collections are created by a student's browser with no `district`. Once scopeJobWalks is on, a job walking them by district would never see a new record. The stamp is built and tested as a library (`functions/lib/creationStamp.js`). It runs only from these four triggers, and they are not exported until the owner says yes. The functions manifest is unchanged.

| Function (proposed name) | Fires on | Reads | Writes |
| --- | --- | --- | --- |
| `stampCreatedResponseCheckpoint` | a new `studentResponseCheckpoints/{id}` | the student's roster row `grades/{studentId}` and their class `classes/{classId}`, each kept a minute | the record's `district`, once (1 transaction) |
| `stampCreatedPresence` | a new `presence/{studentId}` | the same two | the same |
| `stampCreatedAskTeacherQuestion` | a new `askTeacherQuestions/{id}` | the same two | the same |
| `stampCreatedSpotlightFrame` | a new `liveSpotlightFrames/{id}` | the same two | the same |

- **While the switches are off** (requestDistrictFromAccount and stampNewWrites, both off as shipped): each function returns at once. It reads nothing and writes nothing, but each new record still invokes it.
- **Invocations a day, for a district of 600 students.** My assumption, per student per school day:
  - 40 answered questions, each one response checkpoint;
  - 2 sessions, each one presence row;
  - 0.2 Ask-my-teacher questions;
  - 1 Spotlight frame, only in a live lesson.

  | | A day |
  | --- | --- |
  | `stampCreatedResponseCheckpoint` | 24,000 |
  | `stampCreatedPresence` | 1,200 |
  | `stampCreatedAskTeacherQuestion` | 120 |
  | `stampCreatedSpotlightFrame` | 600 |
  | **Total** | **about 26,000 invocations** (about 0.5 million a school month) |

  With the switches on, each invocation also costs at most 2 reads (most are kept: the same student within the minute) and 1 write.
- **The alternative considered:** the browser stamps each record with its own claim's district, and the rules hold it to the claim. That needs no new functions. But a stale, cached app, or a sign-in token issued before the claim existed, writes records with no district, and those stay invisible to their jobs. It also waits on issueDistrictClaim and the rules switch.
- **Later, not now:** Firestore's time-to-live on `liveSpotlightFrames.expiresAt` could replace that frame-expiry job altogether. That is a deployed-config decision.

## The break rehearsal's items (the lead's list of 2026-12-13)

The rehearsal lane's findings are `docs/plans/2026-12-13-break-rehearsal-findings.md` on `claude/lane-two-district-rehearsal`. Each item below is its own commit, red first and mutation-checked. All of it is server-side, adds no function, and is inert with the switches as shipped.

1. **KG13, the administrator at sign-in.** `resolveSignedInRole` reads the root administrator's staff record like any teacher's. Their claims then carry the district the record names once the claim is required. An administrator is still never given `assignmentRepairer`. A sign-in whose record names another district than the one its token carries is refused before any claim is written. Test: `tests/platform/signInUnderClaimRequired.test.mjs`.
2. **KG14, first sign-ins** (a teacher added in January; a new Google student).
   - **The two callables.** With `requestDistrictFromAccount` on, exactly two callables (`FIRST_SIGN_IN_CALLABLES` in `functions/lib/districtRequest.js`: `resolveSignedInRole` and `linkGoogleAccount`) treat a sign-in with no district and no role as "awaiting its district".
   - **Nothing in a district yet.** Such a request acts in no district: `requestDistrict` refuses, and a stamp taken early refuses when used.
   - **Settling.** The handler settles it from a server record it reads (`settleFirstSignInFromRecord`): the staff record, or the roster row the Google link names. `linkGoogleAccount` reads that row before its first stamp, so the claim is issued.
   - **What stays refused:**
     - an account with no staff record and no roster row: it gets no role, no claim and no write (`resolveSignedInRole` answers "needs link", as it does off), and every other callable refuses it;
     - a record with no district, or an unknown one, under `claimRequired`;
     - a record of another district than the claim a caller carries;
     - a district whose record says it is not active.
   - **Third callables** never await.
   - **Off:** the wrapped-functions proof is unchanged.
   - Test: the same file.
3. **Finding 4a, `listClasses`.** With `requestDistrictFromAccount` on, it lists only the request's district's classes, by a where on `district` (`functions/lib/districtReads.js` `listingDistrictFor`). Off, every class, as before. The other callers of `loadClasses` are unchanged. Test: `tests/platform/listClassesInCallerDistrict.test.mjs`.
4. **KG6, "no student records" after the purge.** No readiness line; the check is `scripts/backfill-district.mjs --count-all`, for the reasons below.
   - The readiness report is judged per switch and run again until late January. No switch depends on there being no student records, and from January the line would never be true again.
   - Every top-level collection the purge deletes from is in the backfill plan, so `--count-all` counts it: the 9 direct and 29 query collections of `functions/lib/admin.js`, and `grades`.
   - Neither tool counts the roster row's subcollections (`grades/{id}/responseDetail` and the rest). A recursive delete removes them, but Firestore keeps them as orphans if a delete stops part-way. A collection-group count would close that.
5. **KG16 / KG9, the settings order.** Dual writes on (released), then the copy, then readiness line 4.
   - **The copy tool** refuses unless the district's record is the only one and active. It does not refuse an early run: that is harmless and repairable.
   - **Line 4** holds the order where it is checked. It is READY only when every document is copied and equal and `dualWriteDistrictSettings` is on (expected, or on in this checkout).
   - **Equal with dual writes off** is NOTED, and NOT READY once `readDistrictSettings` is to go on.

## Deployed config this round changes

`firestore.indexes.json` gains seven composite indexes, all ascending, for the scheduled jobs' walks under `scopeJobWalks` (off). With the switch off, no query uses them. They deploy with the release like any index, and nothing reads them until the switch goes on.

| Collection | Fields | Job |
| --- | --- | --- |
| `studentResponseCheckpoints` | `district`, `status`, `candidateFinalizeAt` | `finalizeStudentResponseCheckpoints` |
| `classroomPushQueue` | `district`, `notBefore` | `drainClassroomPushQueue` |
| `examSessions` | `district`, `autoFinalizeAt` | `finalizeAbandonedSecureExams` |
| `liveChallengePrivate` | `district`, `serverSweepDueAt` | `closeOverdueLiveChallengeRounds` |
| `presence` | `district`, `updatedAt` | `expireStaleStudentPresence` |
| `liveSpotlightFrames` | `district`, `expiresAt` | `deleteExpiredStudentSpotlightFrames` |
| `askTeacherQuestions` | `district`, `updatedAt` | `expireAskTeacherQuestions` |

Nothing else in deployed config changes. The Classroom push drain fix (owner-decisions 63) changes no index, schedule or timeout: the job keeps `every 1 minutes` and `timeoutSeconds: 120`, and its lease (130 s) is data.

## What is left

### Mechanical: any model can do this

1. ~~Run the four full shards~~ **Done by the successor; numbers in the table.** Was: **Run the four full shards at the head commit** (`npm run test:platform -- --test-shard=N/4`, N=1..4, two at a time, in a second git worktree) and record the numbers in the table above. Each shard takes 30 to 45 minutes here. If one fails, read AGENTS.md first: do not loosen a test.
2. **Merge the lead's branch when it moves** (merged at `6dd3adea` up to the lead's `2ea8ec78`, and up to `5a916e03`, one line of the strategy doc; then up to the lead's `f6ae2342`, which merged four lanes and changed the inventory: `ccmrProgress` and `reviewMyWorkOpens` moved under `grades/`, `liveChallengePrivate/players` and `/rounds` listed, `adminControl` and `classroomPushQueueState` classified as platform, `classroomMaterialLinks` added. The lead wrote the notes for them; the map is up to date. The counts in `data-export-and-deletion.md` section 2 are now 143 of 157 collections, and 14 platform collections) (`git fetch origin claude/district-platform-phase2 main && git merge --no-edit origin/claude/district-platform-phase2`), then:
   - if the tenancy inventory gained or renamed a collection, `tests/platform/districtDataMap.test.mjs` fails until `scripts/lib/districtDataMapNotes.mjs` has an entry for it (read the code that writes it; when unsure, say student data IS present) and `node scripts/generate-district-data-map.mjs` has been run;
   - if the lead moved `ccmrProgress` and `reviewMyWorkOpens` under `grades/` or listed `adminControl`, rename or add the same keys in the notes, regenerate, and update the counts quoted in `docs/commercial/data-export-and-deletion.md` (section 2: "140 of the platform's 152 collections", "the 12 collections that belong to the platform").
3. ~~The 43 data map entries marked `confirmed: false`~~ **Done by the successor (2026-12-10).** 41 are now read from the code that writes them and marked `confirmed: true`. The other 2, `examQuestionBank` and `secureTestManifests`, have no writer anywhere in `functions/`, `functions-path-admin/` or `src/` (a legacy teacher-written collection, and documents seeded by hand), so they stay "to confirm" with the reason in `readFrom`. Entries that under-reported and were corrected (the map now says more, never less):
   - `liveChallengeRooms` and its `hostRounds`, `rounds`, `standings`: a game alias **is the student's real name** when the teacher picks a name setting (first name, first name and last initial, full name), and every row carries a player key that the room's private roster links to the student id. Now `name, ids, grades`. `liveChallengeRooms` also holds the class recognitions; `diagnostics` is keyed by player key (now `ids`). `liveChallengePrivate` gains `name` (its `players` aliases).
   - `classPointIdempotencyKeys`: the stored fingerprint is readable JSON with the student id, the points and the teacher's typed reason. Now `ids, grades, messages`.
   - `classroomGradeCheckpointState`, `classroomSectionGradeCheckpointState`: maps keyed by student id holding that student's own deadline. Now `ids`.
   - `testCycleCorrectionPlans`: the student's own reflection sentence and per-item scores. Now `ids, work, grades, messages`.
   - `studentAccountMerges/parts`: can hold the kept account's previous name fields, and copies of grade-override audits. Now all five kinds.
   - `teamsSyncClasses`: grades raised per student. Now `ids, grades`.
   - `assignments`, `assignmentOverrideArchives`, `grades/accommodationAdjustments`: teacher-typed reasons about a student. `messages` added. `grades/latePassSolutionUnlocks`: when the student opened the solutions; `work` added.
   - `assignmentRepairHistory` wrongly listed an actor identity; it has none.
   - At the merge of `f6ae2342` the emulator suite failed once: its example of a subcollection the inventory does not list was `grades/…/ccmrProgress`, which the lead has now listed. The fixture now also writes `grades/…/fixtureUnlistedNotes` (`UNLISTED_SUBCOLLECTION`, a name no code uses), and the test asserts both sides: the unlisted one is taken and warned about, `ccmrProgress` is taken without a warning. Mutation-checked twice (warning removed: red; unlisted subcollection not taken: red).
4. **Done (successor, at the merge of `f6ae2342`).** The lead named it `endedAt` in `functions/shared/districtRecord.mjs` (null until there is a date; required when status is `ended`) and passed it through the fixture and the purge test. The purge reads `endedAt`, so no code here changed. One difference is written under "Needs the lead" (item 5). Was: **When the lead adds `endedAt` to the district record's shape**, nothing here changes if the field is called `endedAt` and is an ISO date or a database timestamp. If it gets another name, change the one read in `purgeAllowedByRecord` and its tests.

### Needs the lead: a design or safety decision

1. ~~Deleting sign-in accounts and stored files~~ **Built dry-run and unexecuted on the lead's word (Done, item 7); whether it is ever run is the owner's decision 4.** Was: Not built. It deletes outside the database and needs its own refusal conditions; do not bolt it onto the purge without the lead.
2. **Whether the purge should also refuse while the district's users can still sign in.** Today the operator's steps say "switch the district off first"; the tool cannot check it because no sign-in switch per district exists yet.
3. **Anything that changes a refusal condition, what is kept, or what counts as a district's record.** These are written down below so they are followed, not reopened.
4. **Running either tool against the live project.** Never from this lane. The owner decides when, and who.
5. **The purge reads a date more loosely than the record does** (found by the successor, not changed). `districtRecordProblems` accepts text for `endedAt` only when it starts `YYYY-MM-DD`; the purge's `dateOf` (`scripts/lib/districtPurge.mjs`) accepts any text `new Date()` can read, so a record holding `"12/01/2026"` fails the record's own check but satisfies the purge. Options: (a) the purge uses the record's rule, so it refuses what the record calls invalid; (b) the purge also runs `districtRecordProblems` on the whole record and refuses on any problem; (c) leave it. **Recommend (b):** it adds a refusal (never removes one), and keeps the two from drifting again. It changes a refusal condition, so it waits for the lead.
7. ~~B7~~ **Decided by the lead (2026-12-10): option (b), as built.** Was: a collection the tenancy inventory does not list as a district's. `placeIsStamped` says yes to any name not on its exclusion list, including one the inventory has never classified. Built as (b): also refuse unless the inventory says `district` (fail closed, as the export does for an unlisted collection). Dropping it is one line in `collectionProblem`.
8. **The answer-key shadow on a legacy assignment** (found building the emulator run, not changed). `shadowAssignmentKeysOnWrite` (`functions/lib/assignmentKeyShadow.js`) takes its one-read short cut only for a version-5 assignment with `sections`. For any other assignment, a stamp makes it open a transaction that reads the assignment and its key copy, and write the copy if its plan says so. The plan depends on content alone, so in the steady state nothing is written, but it is more than "one read", and a legacy assignment whose copy is out of date for another reason would be rewritten by the backfill's stamp. Options: (a) count the legacy assignments (`--count` cannot tell; a read-only query for `schemaVersion != 5`) before backfilling `assignments`; (b) teach the shadow to ignore a write whose only change is `district` (a functions change, outside this lane); (c) accept it. Recommend (a), then decide.
6. ~~New work relayed by the watchdog~~ **Answered by the lead directly on 2026-12-10 and done** (Done, item 7): the account and file step is built dry-run and unexecuted; "the purge refuses when status is not ended" already held (refusal condition 5) and now has tests for `setup`, `ENDED` and a record with no status.

## Design decisions already made, and why

### Whose a record is

- **The inventory decides the collection, the `district` field decides the record.** A top-level record of a district's collection is the district's when its `district` field names it. A subcollection record has no field of its own: it is its parent's. (Same rule as `functions/shared/districtTenancy.mjs`.)
- **`--assume-single-district`** takes every record of a district's collection whether or not it is stamped. It is accepted only for the current district (`resolveDistrictProfile().id`), the manifest records it, and a purge must be run the same way as its export. *Why:* no record is stamped today, and the alternative is an export that is empty.
- **A record stamped with another district is never taken, in either mode,** and nothing under it is read. Under the assumption it also makes the export incomplete: it proves "one district" false.
- **Without the assumption an unstamped record is nobody's.** It is counted, left out, and the export says it is incomplete. *Why:* silently leaving out a district's data is worse than saying "not complete".
- **A record under a parent that no longer exists** (the database lists such places) is taken under the assumption; otherwise only if it carries the district itself.
- **A subcollection the inventory does not list, under a district's own record, IS taken,** with a warning in the manifest. *Why:* it is under the district's record, so it is the district's; leaving it out would orphan student data at a purge.
- **A top-level collection the inventory does not list is NOT taken,** and makes the export incomplete. *Why:* nobody has said whose it is. Fail closed; classifying it is a one-line reviewed change to the inventory.
- **`settings`**: the documents in `DISTRICT_SETTINGS_DOCS` are the district's; the ones in `PLATFORM_SETTINGS_DOCS` are never fetched; any other name is left out and makes the export incomplete.
- **Platform collections are never read at all,** not merely skipped after reading. Tests hold this on the database's call log.
- **The district's own record** (`districts/{id}`) and everything under it are the district's by their place, and are exported.

### The export's files

- Schema version 1. A line is `{ createTime, data, id, path, updateTime }` with sorted keys; records are in the order of their path. **The same database gives the same bytes.** The purge relies on this: it compares checksums.
- Values JSON cannot say are tagged objects (`__type`: timestamp, reference, bytes, geopoint, double, integer, vector; a document's own map with a `__type` key is wrapped as `map`). **A value of an unknown kind stops the export** instead of being written wrongly.
- The manifest is written last. A directory with no manifest is an export that did not finish. An export is never written over another.
- `complete: false` means "these files are good but cannot be called all of the district's data". The script exits 1, and the purge refuses the export.

### The purge's refusal conditions (do not weaken any of these)

Checked in this order; every reason found is reported together; **all of them come before the first delete**:

1. `--execute`, `--project`, `--i-understand-this-deletes`, `--operator` (a name: the certificate says by whom) and `--out` are all given. An unknown or mistyped argument stops the script (exit 2); it never falls back to something else.
2. The export reads back clean (the readback verifier), is of this district and this project, says it is complete, and matched records the same way this run does (assumed or stamped).
3. Every path in the export may be deleted by a purge of this district (`purgePathProblem`): not a platform collection, not an unclassified collection, not a platform settings document, not another district's record, not one of the two kept records. *Why:* an export that was edited by hand and re-checksummed still cannot aim the purge at the platform's data. The same check runs again at the point of each delete.
4. The certificate directory is new or empty (or holds this purge's own journal, with `--resume`). A finished purge is never run over.
5. The district's record exists, is for this district, says `status: ended`, has `endedAt`, has a valid `retention.purgeAfterEndDays`, the end date is not in the future, and `endedAt + purgeAfterEndDays` has passed (to the millisecond; the moment itself is allowed).
6. Under the single-district assumption, no other district has a record. *Why:* with two districts, "every record" would include the other's.
7. **The database holds exactly what the export holds:** per collection, the same count and the same checksum; no collection on one side only; nothing new that the export could not have covered. *Why:* this is stronger than "the counts match" on purpose. It means every record deleted was handed back first, byte for byte. If a record changed after the export, the answer is a fresh export, not an override. **There is deliberately no flag to skip this.**

What it then does:

- **Deletes by the paths listed in the export's files,** not by walking the database again. *Why:* a record written after the check is not in the export, so it is never deleted unexported.
- **Keeps two records:** `districts/{id}` and `districts/{id}/settings/policy`. *Why:* they are the platform's account that the district existed and ended, they hold no student or teacher data, they keep the id from being reused, and the record stays a valid two-document record for whatever reads it. Everything else under `districts/{id}` is deleted.
- **Writes nothing to the database except deletes.** The certificate and the journal are local files.
- **Writes a journal before the first delete.** A run that is cut off is finished with `--resume`, only with the same export (same manifest checksum), and only if every record still in the database is in that export unchanged.
- **Walks the database again afterwards.** Anything of the district's still there is listed, the certificate says NOT COMPLETE, and the script exits 1.
- **A known, accepted gap:** a record that changes between the check and its delete is deleted in its changed form. The operator's steps close it by switching the district off before the export. A per-record precondition was considered and left out as more machinery than an ended district needs; the lead may revisit.

### The data map

- Whose a collection is comes from the inventory; what it holds is hand-written notes read from the code. The page is generated and checked in; a test compares the two byte for byte.
- **A platform collection whose note claims student data fails the test.** *Why:* platform collections are in no export and no purge, so student data there could never be returned or deleted.
- When unsure, a note says the data IS there.

### The test fixture

- `seedEmulator` is the only code in this lane that creates records. It refuses unless `FIRESTORE_EMULATOR_HOST` is set AND the project id starts with `demo-`. Do not relax either.

## How to verify

```
node --test tests/platform/districtExport.test.mjs tests/platform/districtPurge.test.mjs \
  tests/platform/districtDataMap.test.mjs tests/platform/districtTestFixture.test.mjs
npm run test:district-export-purge:emulator
node scripts/export-district-data.mjs --district tx-desoto --assume-single-district   # dry run: reads nothing
node scripts/generate-district-data-map.mjs --check
```

Never run `--execute` against the real project from a development machine. The export only reads, but it copies every student's records to the disk it runs on.

## For the district-platform lead (found while building; not changed by this lane)

- **`adminControl` is a top-level collection the inventory does not list** (`functions/lib/admin.js`, the preproduction reset's control document). A real export will report itself incomplete, and a purge will refuse, until it is classified. Suggested: `platform`.
- **`ccmrProgress` and `reviewMyWorkOpens` are listed as top-level but are written under `grades/{studentId}`** (`functions/mathPathFunctions.js`, `functions/shared/latePassStore.mjs`). No data is missed (see "a subcollection the inventory does not list"), but every export will carry a warning until the keys become `grades/ccmrProgress` and `grades/reviewMyWorkOpens`.
- **`liveChallengePrivate/{roomId}/players` and `/rounds`** hold real per-student scores and are not listed as subcollections. Same effect.
- **A district's record has no "contract ended on" date.** The purge reads `endedAt` on `districts/{id}` and refuses without it. `districtRecordProblems` already accepts a record that carries it (a test holds that); `functions/shared/districtRecord.mjs` should name it.
- **`platformHealthReporters`** is keyed by a one-way hash of the reporter's sign-in id, and a student can be a reporter. It is pseudonymous and deleted after 2 days. The data map lists it as holding no student data; the lead may prefer to say so explicitly in an agreement.
- **The plan's order within the other collections is by name**, not size: the plan opens no database (B2), so it cannot know sizes. The design's "smallest first" (its step 3) comes from the operator's `--count` of each.
- **B12 read as "every run that writes"**: the plan and `--count` print to the terminal and write no report; every `--execute` that gets past its refusals writes one, whether it completes, is not complete, or stops at another district's record. Say if `--count` should write one too.
- **Sign-in accounts carry no district claim and stored files no district path** (found building the account step). Today an account or a file can be matched to a district only through the district's export; what the export does not hold is left and listed. Above all, a student's account is `student:<ID>` across every district, so two districts that use the same student id would share one sign-in account. Suggested: a `district` custom claim set where `assignClaims` runs, a district-scoped student uid before a second district rosters, and files under `districts/{id}/…`. Then the proof can read the account and the file themselves.
- **The first-load budget for `teacherHome` is exactly at its limit** on this branch (809.3 KB against 801.3 KB + 8.0 KB). The next kilobyte added to the teacher's first load by any lane fails the gate.
- **The weekly Path → Google Classroom sync could not reach Google, on `main` (production): FIXED on this lane, owner-approved (2026-12-10), not yet released.** `functions/mathPathFunctions.js` called `classroomLib.getClassroomClient(...)` and five other methods on `functionsCommon.js`'s lazy loader (`classroomLib()`), so every sync for a class linked to a Classroom course threw before any call to Google, and a teacher's preview showed a red "INTERNAL". Broken since it was added (#134, `631fa9df2`, 2026-09-03). The fix calls `classroomLib().<method>` and publishes, in the owner's terms, from the coming week only: each Monday the week that just closed is published, so the first grades appear the Monday after the release, for the week of the release; earlier weeks are never sent, by the Monday job or by a teacher's "sync now" (which refuses any week but the one that has just closed; only the preview looks at others, and writes nothing).
- **For the coordinator, before this fix is released** (it reaches production only with a normal release): someone with console access should look up which classes have the weekly sync ON, because they start receiving Classroom grades the Monday after the release. Collection `weeklyPathClassroomConfig`, one document per class (its id is the class id), field `enabled` equal to `true` (`updatedByEmail` names the teacher who turned it on). A class also needs a `classroomCourseMappings` document with that `classId` to be posted to. This lane does not read production.
- **What applying the request wrapper to every function would take** (asked by the lead; not done). 267 functions: 242 callables (`withCallerDistrict`), 8 document triggers (`withRecordDistrict`), 14 scheduled jobs (`withEachDistrict`), 3 plain HTTPS endpoints (no wrapper: `onRequest (req, res)` has no `auth`; it would need its own, from whatever the endpoint checks). By module, smallest first, which is the recommended order (each a separate change with its own gates, the coverage test's fixed count raised each time): `parentNoticeFunctions` 7 (7 callable); `platformFunctions` 7 (3 callable, 1 trigger, 3 scheduled); `entry.js` + `classroomSectionEntry.js` 9 (4 callable, 2 scheduled, 2 triggers, 1 https); `authoringFunctions` 13 (13 callable); `disciplineFunctions` 15 (14, 1 scheduled); `rewardsFunctions` 18 (18 callable); `liveChallengeFunctions` 29 (27, 2 scheduled); `mathPathFunctions` 30 (27, 2 scheduled, 1 trigger); `accountsFunctions` 31 (30, 1 trigger); `classroomFunctions` 31 (26, 1 scheduled, 2 triggers, 2 https); `testCycleFunctions` 33 (32, 1 scheduled); `gradingFunctions` 44 (41, 2 scheduled, 1 trigger) last. Signature notes for firebase-functions v2: (1) `onCall` takes the handler alone or options first (`onCall({...}, handler)`, 27 today); the wrapper goes on the handler in either form, never on the options. (2) A v2 callable handler is `(request, response)`; the wrapper passes every argument and `this` through (tested), and returns a promise, which v2 accepts. No callable today streams (no `acceptsStreaming` or `sendChunk` in `functions/`); a streaming one would still work, since `response` is passed through, but its chunks after the handler returns would fall outside the context. (3) **Changed 2026-12-10 (the lead's decision A): the wrapper never refuses.** A sign-in naming a district the platform does not have runs the handler with district null and `unknownDistrict: true`; each function's own checks decide as before, in the same order, with the same messages. (Found before wrapping: `platformBuildInfo`, `reportClientCrashes` and `managePlatformHealthReporting` never read the district and accept such a sign-in today; the parent-notice callables refuse it only after their teacher check.) (4) `onSchedule` handlers take `(event)`; wrapped, a job runs once per listed district (**decision C:** with one district, today's only case, nothing is caught or logged and the job's own error object passes through; collect-and-fail-at-the-end only from two districts up), so each job's body must be safe to run per district and must read its district from `currentDistrictRequest()` rather than assume one; until `districts` is read (not built) the list is the current district only, the same as today. (5) Triggers: `onDocumentWritten` gives a change (`before`/`after`), `onDocumentCreated`/`Deleted` a single snapshot; both handled. A trigger whose record carries no district yet (unstamped) runs as the current district. (6) A scheduled job wrapped inside another request would keep the outer context (nested keeps outer, by design), so a wrapped function must not call another wrapped function expecting its own name. (7) The wrapper does not install the guard: that is a separate step, at one place (the entry), after the wrapping is complete.
- **For the server-enforcement design's order table (the lead will carry it in):** refusing a sign-in that names an unknown district AT THE WRAPPER is a later step of its own, a named behaviour change released alone. What it changes, measured on the first 14: `platformBuildInfo` (unauthenticated; the release script calls it), `reportClientCrashes` and `managePlatformHealthReporting` would go from accepted to refused; the seven parent-notice callables would refuse before their teacher check rather than after it (same code, `permission-denied`; the message for a non-teacher changes). Until then the wrapper only records `unknownDistrict: true`.
- The emulator suite is wired into `full-platform-suite.yml` as its own step, as the coverage test requires.
- **The audit's security pass on `e188dfdf5` (SI1–SI4, K13b; the lead's message of 2026-12-13), each its own commit, inert as shipped.** SI1: a first sign-in's wrong class codes are counted, its guess counter written unstamped while it awaits its district (`districtStampFor(auth, { guessCounter: true })`; the tenancy inventory says why `authThrottle` is keyed by account or by what was typed, never by district). SI2: in `linkGoogleAccount`, a caller with a district who names another district's student id is answered exactly as an id not on the roster and counted; under the switch an id not on the roster is counted too (it is not with the switch off). **For support:** once `requestDistrictFromAccount` is on, a student who types a student id that is not on the roster 8 times while linking Google is locked out for 10 minutes, the same lock a wrong PIN gives (accepted by the lead 2026-12-13: the lock must not tell an id of another district from one that does not exist). The firestore.rules finding below is pre-existing on `main` and is the rules lane's. SI3: `accountRecordPathFor` finds no staff record by an unverified email. SI4: `linkGoogleAccount` settles a first sign-in, and writes the alias, only once the row is proved (class code, and no other Google account); the alias move acts off as well. K13b: the claim-on, account-switch-off pair is pinned.
- **SI2b and its follow-up (the lead's verdict on `3f73a77e7`).** `linkGoogleAccount`, with `requestDistrictFromAccount` OFF (as shipped): today's order and today's words in every case, with one change, a security fix: "That student ID is already linked to a different Google account" is now counted toward the lock. ON: a code whose class is gone or archived is answered "no longer active" first, for every caller; then the roster; a new account (no district yet) is judged by the class of the code it typed (a period-only code: by the code itself), so another district's id, linked or not, is answered as an id not on the roster and counted; the already-linked answer is given only after the class code is proved. Pinned by the 16-case table in `tests/platform/signInUnderClaimRequired.test.mjs` (each case off and on, answer and count; the off column checked against the pre-SI2b code: the same words in all 16, the count differing only on the five already-linked answers). **For support:** a student who retries a student id already linked to another Google account 8 times while linking Google is locked out of linking for 10 minutes, the same lock a wrong PIN gives (the message is today's lock message). **Before `claimRequired`:** a student's first Google link is refused when the class code's class (or a period-only code itself) carries no district; readiness line 13 ("first links: classes and class codes") counts `classes` and `classJoinCodes` without a district and is NOT READY once `claimRequired` is expected or on.
- **The backfill from anchors, built (the lead's decision of 2026-12-13; design `docs/plans/2026-12-13-backfill-district-from-anchors-design.md`).** `node scripts/backfill-district.mjs --count --district-from-anchors --project P --collection C --out <new-dir>` is the dry run (reads only); `--execute --district-from-anchors --expect-districts a,b ...` writes, and is for the owner alone to run. Each record's district comes from records the browser cannot write (its class, its teacher's staff record, its student's class, its account's staff record, its assignment's classes); a record with no anchor, anchors that disagree, a district with no sound record or one not named, or a record that already says another district is left, counted and listed, never guessed. The list names each stamped record's district; `scripts/undo-district-backfill.mjs` undoes such a run line by line and refuses a typed `--district` for it. **The typed `--district` run is unchanged with one district, and now refuses once a second district has a record** (gap 16's going-on is replaced; the two-district rehearsal's step 3b, `twoDistrictRehearsal.rehearsal.mjs`, asserts the old behaviour: the exact change was sent to the rehearsal lane). Tests: `tests/platform/districtBackfillAnchors.test.mjs` (every anchor of every row: agree, another district, absent, not found, no district) and `tests/integration/districtBackfill/fromAnchors.test.mjs` (two districts in the emulators, the real script: the dry run equal to the run, disagreeing anchors, no anchor, the screenshot before its assignment, the expected districts, the undo by line). The suite now starts the Auth emulator too. No server function changed.
- **The backfill from anchors, after the audit (2026-12-14, the lead's F1 and F2).** F2: a run killed inside a batch and resumed walks that batch again; a record it had stamped there is now counted `stamped` from its stamp line, so the resumed report equals the dry run (unit test: kill inside the batch, resume; stamped = the list's stamp lines = the dry run; ownerOnly and classOnly kept). F1: every teacher an assignment names (`ownerEmail`, `teacherEmail`, `archivedBy`, `unpublishedBy`, `lifecycleHistory[].by`, `recoveryContent.history[].by`) is an anchor that must agree with its classes; with none named it is stamped from its classes and counted `classOnly`, every path in the report; a modeling lab follows its assignment. The probe (east's teacher, a class of west's) is listed and never stamped west, in the unit tests and in the emulator. A stored `district: null` is never stamped (runbook A, "Before you start", 5). The typed `--district` run had the same miscount and is fixed the same way (the lead, 2026-12-14: it is the mode the owner runs first): on `--resume` a record of this district whose stamp line is in the list is counted `stamped`, once; one with only an intent line, or stamped before the run, stays `alreadyStamped` (unit test in `tests/platform/districtBackfill.test.mjs`: kill inside the second batch, resume; stamped = the list's stamp lines = the dry run's `none`). A stamp whose answer was lost after it committed (an error that is not failed-precondition or not-found) is read again in both modes: if it now carries the district and its update time is newer than the read, it is counted `stamped` and its stamp line written with that update time (the undo removes it); otherwise `couldNotBeStamped` as before (`committedDespiteError` in `scripts/lib/districtBackfill.mjs`; `FakeDistrictDatabase` gained `loseAnswer`). Runbook A, Before you start 6 and 7: read the assignments dry run first; the cascade; the lost answer.
- **Other places that compare `token.email` without the verified check** (listed for the lead under SI3; none changed here). `firestore.rules` compares `request.auth.token.email` about twenty times (teacher-of-record, `assignedTeacherEmail`, `authorizedTeacherEmails`, `createdByEmail`, `actorEmail`, `teacherEmail`) and checks `email_verified` nowhere; each also needs the server-issued `role: teacher` claim, which is only issued after `callerEmail`'s check, so the gap is a teacher whose account email is later changed to an unverified one keeping the claim. `functions/shared/rolePolicy.mjs` `isRootAdmin` (line 57, also needs the `admin` and `rootAdmin` claims) and `canReadStudent` (line 80): no backend caller today. `functions/entry.js:209` records the email as a label on an AI use, after the teacher check, and looks nothing up. Every other server read goes through `callerEmail` or checks `email_verified` itself (`entry.js:31`, `lib/retroactiveAccommodation.js:111`, `lib/classRewardStore.js:417`).
- **The root administrator is platform-wide until a district administrator role exists** (the owner's call). The other callers of `loadClasses` are left unscoped on purpose (the lead's decision of 2026-12-13): they are root-administrator-only, or already filtered by teacher of record. KG13 gives the administrator's own sign-in a district, but what they may read is still every district's.

## Needs the owner

Full reasoning in `docs/commercial/data-export-and-deletion.md`, section 8. One line each:

1. **How long database backups live.** Recommend: daily backups kept 14 days, point-in-time recovery on, and "backups expire within 30 days" in agreements. First check what is switched on today in the Google Cloud console.
2. **Decided 2026-12-10: 30 days** (delete on day 30, backups gone by day 60). The lead changed `DEFAULT_PURGE_AFTER_END_DAYS` to 30 (spine `14390270`); this lane then moved the documents, `testDistrictRecord`'s default (now the constant itself) and the tests that stated 60 onto it (the emulator export suite's "inside" and "past" the waiting period are now one day either side of the constant). Was: **The waiting period contradicts the promise.** "Deleted within 60 days of contract end" and a 60-day wait before deletion is allowed cannot both hold. Recommend: a 30-day wait, delete on day 30, backups gone by day 60. It is one number in the district's record.
3. ~~How an export is delivered~~ **Decided 2026-12-10: an encrypted archive to a place the district controls, password by phone, never email (in the operator's steps).** Was: Recommend: an encrypted archive to a location the district controls, password by phone, never email.
4. **Build the sign-in account and stored-file deletion step?** Recommend: yes, before the first contract can end. Built dry-run and unexecuted so that yes costs nothing more and no costs nothing.
5. ~~Who may run a deletion~~ **Decided 2026-12-10: the owner or one named person, a second person reading the dry run (in the operator's steps).** Was: Recommend: the owner or one named person, with a second person reading the dry run.
6. **Counsel's review** of the suggested agreement wording (already Q11).
