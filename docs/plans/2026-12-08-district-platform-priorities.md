# District platform: what is left before a real second district, in order

**Date:** 2026-12-08
**Sources:** `docs/plans/2026-12-07-district-tenancy-design.md` (sections 6, 9, 10; "tenancy" below, with its Q1–Q12 and migration steps 0–12) and `docs/plans/2026-12-08-district-plugin-inventory.md` ("inventory", with its section 11 decisions D1–D8).
**Starting point:** plug-in phase 1 (PR #767): the district profile, the connector registry, TEAMS capabilities and attendance codes from the profile, six browser screens behind feature switches, the name guard.
**Updated 2026-12-09 (phase 3):** the owner delegated the engineering questions; they are decided in `docs/plans/2026-12-09-district-platform-decisions.md` ("the decision log"). Nothing in this list is provisional any more, the data track (items 6 to 9) is unblocked, and section 6 gives the build queue as it stands. Where the list is going over five years: `docs/plans/2026-12-09-district-platform-strategy.md`.

Two tracks run side by side. **Tenancy** keeps districts' data apart; nothing can be sold to a second district on this project until it is enforced. **Plug-ins** make what a district sees and connects to a matter of its profile. The list below is one order across both.

Columns:

- **Size**: S = a day or two, M = about a week, L = 2–3 weeks, XL = a month or more. One person who knows the code, tests included, soak periods excluded.
- **Visible / writes**: whether the current district's users can see a difference, and whether deploying it writes anything to production data.
- **Blocked on**: what the item waits for. "Decided" names the decision-log entry that unblocked it. Only Q1, Q2, Q4, Q11 and the commercial half of Q9 are still the owner's; none of them blocks an item in the build queue.
- **Now**: built on this branch, in phase 2 (2026-12-08) or phase 3 (2026-12-09).

## 1. The list

| # | Component | What it is | Depends on | Size | Visible / writes | Blocked on | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Tenancy inventory as data** (tenancy phase 0) | One checked-in file: every Firestore collection (in the rules or used by the server) with its scope (district, district settings, a district's own record, platform, undecided); every deployed function as a district's, the platform's, or one that runs before a district is known. Coverage tests fail when a collection, a rules `match` block or a function is missing, stale or misdescribed. | — | M | No / no | — (Q3 decided: both are a district's) | **Yes** (phase 2) |
| 2 | **Server refuses a switched-off feature** | One helper; every callable of the TEAMS, failure-notice, discipline and family-message families refuses when its feature switch is off; their scheduled jobs do nothing. All switches are on for the current district. | #767 | S | No / no | — (D6 decided: refuse with `failed-precondition`; a scheduled job skips quietly) | **Yes** (phase 2) |
| 3 | **`districtScope(db, districtId)`**, report-only | The server's one way to reach a district's documents: `collection(name)` is already filtered by district, a document read is checked against it. In report-only mode a mismatch is reported, not refused, and a document with no `districtId` yet is counted. Nothing calls it yet. With it, a measure: how many direct `db.collection('<district collection>')` calls the server has (850 in 52 files today). It is reported by the test, not yet a limit: it becomes "may only go down" in the change that starts item 11 (decision log, R6). | 1 | M | No / no | — | **Yes** (phase 2) |
| 4 | **Per-district extension build** | A script that writes an extension for a district from its profile (hosts, name, wording) without changing the checked-in extension sources. Built for the current district it reproduces the checked-in files byte for byte; built for another it names that district only. | #767 | M | No / no | — (D4 decided: `extensions/mathmaster` continues) | **Yes** (phase 2) |
| 5 | **Follow-ups waiting on PR #768** | (a) Fold `src/platform/teacher/nextView/districtWords.js` (`DISTRICT_WORDS`: gradebook name, "marking period", passing grade 70) into the profile: the gradebook name is the connector's label, the passing grade is `settings.passingScore`, the period word is a new setting. (b) Gate the new teacher view's TEAMS tabs and Failure notices place (`teacherPlaces.js`, `src/components/teacher/next/*`) on the feature switches. (c) Resolve the two small conflicts in `GradeTransferCenter.jsx` and `ParentContactCenter.jsx`. | #768 merged, then #767 adapted to it | S | No / no | — | **Yes** (phase 3): (a) and (b) built, and "Message a family" texting put behind `familyMessaging`; (c) needed nothing, the merge was clean. Left: 5d below |
| 6 | **`districts/{L}` record and schools** (step 0) | The collection, `if false` rules with cases, a script that writes the record from the profile. | 1 | S | No / writes one document | — (Q12 decided: `tx-desoto`) | **Built, not written** (phase 3, and 2026-12-10): the record's shape, its checks, a dry-run script, the server-only rules block with emulator cases (`tests/rules/districtRecordRules.test.mjs`) and the inventory entry (scope `districtRecord`). Not written to the database: that is the owner's go-ahead |
| 7 | **Stamp `districtId` on every new server write** (step 1) | One resolver; every server writer of a district collection adds the field; schema allow-lists widened to permit it. Behind a switch that is off. | 1, 3, 6 | L | No / **writes a new field on live records** | — (Q12, Q3 decided) | **Started** (phase 3): the switch (off), the stamp and the first family of writers. See section 7 |
| 8 | **Trigger-inertness tests** (step 2a) | Emulator tests that a write changing only `districtId` wakes none of the six `grades`/`assignments` triggers into doing anything. A hard gate before any backfill of those two collections. | 7 | M | No / no | — | **Yes** (phase 3), on the shipped code with the database replaced; see section 8. An emulator run against real indexes is still worth doing once before the first backfill |
| 9 | **Backfill of records, then of claims** (steps 2, 3) | Dry-run-by-default scripts per collection, smallest first; counters; the claim on every Auth user and from every sign-in path. | 7, 8 | L + soak | No / **writes every district record and every user's claims** | The owner's go-ahead at each step (it writes live data) | **Designed** (2026-12-10): `2026-12-10-district-backfill-design.md` and `2026-12-10-district-claims-design.md`. Unverified point 1 was checked in the sign-in emulator (a claim added to an account reaches an open PIN session at its next refresh). **Built, switch off:** every sign-in path writes its claims through one function (`signInClaims`; `tests/platform/districtSignInClaims.test.mjs`). The backfill tool and the account-list script are with the export lane |
| 10 | **Client carries the district** (steps 4, 5) | District in the session; every list query filtered; every client create stamped; settings through one accessor; composite indexes. | 9 | L + soak | No / writes on client creates | — | No. Also the first-load limit: `teacherHome` has about 1 KB left, so this needs the budget raised or code moved out first |
| 11 | **Server enforcement** (steps 6, 7) | `requireDistrictMember`, `assertSameDistrict`; every Admin query through #3; report-only for a school day, then on. About 240 callables. | 3, 9 | XL | No / no | — | **Designed** (2026-12-10): `2026-12-10-district-server-enforcement-design.md` recommends a guard under the database library, counting first, over rewriting about 850 call sites. Not built (its foundation is #3) |
| 12 | **Rules enforcement, flagged** (step 8) | The district predicate on every rule behind `platformFlags/districtTenancy.enforced`, off; the generated isolation matrix; "every rule names the district" coverage test. | 9, 10 | L | No while off / no | Q4 shapes the platform-admin branch | **Designed** (2026-12-10): `2026-12-10-district-rules-enforcement-design.md` (about 81 permissions grant something; a flag the rules read; a generated isolation matrix). Not built: it comes after the backfill, the claims and the browser carrying the district. The matrix's collection table is #1 |
| 13 | **Settings read from the profile** | Time zone first (43 places), then passing score, periods, student-ID format, the school-year calendar. | #767 | M | No / no | — | No. Every cheap reader is in a module that is in a student's or teacher's first load, and the limit has no room. Needs a light settings module (as `districtFeatures.mjs` is for switches) *and* budget; do it with #10 |
| 14 | **Discipline form into the profile** | The district's Google Form (id, entry ids, options) leaves program code. | #767 | S | No / no | — (D5 decided: the form is an optional setting of the tracker) | **Yes** (2026-12-10, lane `district-switches`): `settings.disciplineForm`; the tracker works with none |
| 15 | **Identity keys and sign-in** (step 9) | `studentSignInKeys`, opaque ids for new accounts, the district's sign-in address, the per-district duplicate rule. | 9 | L | New accounts only / writes | — (Q5, Q8 decided: opaque ids; `/d/{name}` with aliases) | No. In the queue after 11 |
| 16 | **Sign-in screen from the identity connectors**; PIN switch honoured | The screen offers what `allForDistrict('identity')` returns; `studentSignIn` refuses when PIN sign-in is off. | #767 | S | No / no | — | No: the sign-in screen is first-load code. What it would take, in two parts: `docs/handoffs/lanes/district-switches.md` |
| 17 | **Roles and admin screens** (step 10) | `platformAdmin` / `districtAdmin`; the admin split; who edits a profile. | 11 | L | The admin's screens split / writes claims | Q6, D7 decided. **Q1 and Q4 are the owner's**; built so either answer is a value (the administrator allow-list; `staffAccess.mode` in the district's record) | No |
| 18 | **Google Classroom as a real connector** | Gate the Setup tab, publish controls and the two scheduled jobs on the `lms` connector. | #767 | M | No / no | — (D3 decided: a connector); unverified point 5 (OAuth consent screen) | **Yes** (2026-12-10, lane `district-switches`): the switch `lmsSync`; the server and the teacher's controls. Student-facing wording that names Classroom is left (the lane's handoff lists it) |
| 19 | **Student gradebook card gated** | The Grades screen without the TEAMS card for a district that has no gradebook read-back. | #767, 5 | S | No (on for the current district) / no | — (the wording is engineering's: the screen without the card) | **Yes** (2026-12-10, lane `district-switches`): the server's refusal is answered as "nothing to show" |
| 20 | **A second gradebook connector (CSV export)** | The first second implementation of a slot, which is what proves the contract. | 2 | M | No / no | — (a file export is core) | No. In the queue |
| 21 | **District settings documents per district** | `settings/*` singletons to `districts/{id}/settings/*`, with the legacy singleton as fallback; the 14 scheduled functions read each district's own. | 6, 10 | L | No / writes | unverified point 4 | No |
| 22 | **Second district, synthetic first** (step 11) | A test district in production; the acceptance checklist; then a real one. | 11, 12, 15, 17 | M | No / writes | A made-up district needs no decision. A **real** one waits on the owner: **Q1, Q2, Q11** | No |
| 23 | **ClassLink / Clever, OneRoster** | New identity and rostering connectors. | 15, 17 | separate plans | — | — (Q7 decided: one district per person); unverified point 6 | No |
| 24 | **Remove the scaffolding** (step 12) | Flag branches, legacy claims, fallbacks. | 22 | M | No / no | — | No |
| 5d | **"Message a family" reads the district profile** | `functions/shared/familyOutreachDistrict.mjs` keeps its own table of district choices (time zone, pass mark, the family's word for the gradebook, channels). Feed it from the profile, so a district is described once. | 13 | S | No / no | — | **Yes** (2026-12-10, lane `district-switches`): `outreachChoicesFromDistrict`; new setting `familyGradebookName` |
| 25 | **Export a district's data** | A dry-run-by-default script that walks the tenancy inventory and writes every record of one district to files. | 9 | M | No / no (reads) | — (needed whatever Q11 says) | No |
| 26 | **Purge a district's data** | The same walk, deleting; refuses unless the district's status is `ended` and its retention period has passed. | 9, 25 | M | No / **deletes** | The period is Q11 (a field of the record, default 60 days) | No |
| 27 | **AI assistance as a district switch** | A district can decline AI-assisted authoring; its privacy agreement lists every outside service. | #767 | S | No (on for the current district) / no | — | **Yes** (2026-12-10, lane `district-switches`): `aiAssist`; three callables refuse, five controls gated |
| 28 | **A count of Texas-specific words in program logic that may only go down** | The same kind of guard as the district-name guard, for Q10. | — | S | No / no | — | **Yes** (2026-12-10, lane `district-switches`): `tests/platform/texasLogicGuard.test.mjs`, 169 places in 66 files |
| 29 | **The caller's district** | One function from a sign-in to its district (its claim; the current district while no account carries one), used by the switch check and the district scope. | 6 | S | No / no | —  | **Built for the stamp and the switch check** (2026-12-10): `callerDistrictId` in `districtTenancy.mjs`. Every callable behind a switch hands the check its caller; a sign-in naming a district the platform does not have is refused before the database is touched; a callable that leaves its caller out fails loudly. The district scope (item 11) is the remaining user. |

## 2. Why this order

- **1 before everything in tenancy.** Stamping, backfill, the scope wrapper and the rules matrix all need the same answer to "which collections belong to a district". Until it is a file the tests read, each of them would carry its own list.
- **2, 3, 4 now** because each is useful on its own, needs no decision, and changes nothing that runs for the current district: 2 is a check that always passes today, 3 is called by nothing, 4 writes to a build folder.
- **6–9 wait for one answer, Q12.** The id is stamped on every record and never changes. Everything after it is mechanical.
- **12 after 9 and 10**, as the tenancy design orders it: a rule that reads a field no document has can only be tested against fixtures, and it removes access the day its switch is turned on.
- **13 and 16 wait for room in the first load**, not for a decision.

## 3. Defaults that were provisional, and what became of them

Every one was decided on 2026-12-09. The decision log has the options weighed and what changing each would cost.

| Was provisional | Decided | Log entry |
| --- | --- | --- |
| A callable for a switched-off feature refuses with `failed-precondition`; a scheduled job skips | Confirmed | D6 |
| `examQuestionBank` and `modelingLabDefinitions` undecided, handled as a district's | A district's. A shared library is a separate collection a district copies from | Q3 |
| The classification of collections the tenancy table does not name, and of the platform's and before-district functions | Confirmed, with the rule for new ones | R4 |
| Which functions are behind which switch | Confirmed. "Message a family" is core; only its text channel is behind `familyMessaging` | R5 |
| A district's word in extension wording worked out from its name | A field of the profile, `shortName` | R7 |
| The current district's id is `tx-desoto` | Permanent. A label nothing reads meaning from (a test holds that) | Q12 |

## 4. What is still the owner's

**All of these were decided by the owner on 2026-12-10 ("accept all"; decision log, section 7).** What remains with the owner is actions, not decisions (the company account, counsel, the vendor conversations), and the go-ahead for each backfill run and for sign-in claims, which have not been asked.

1. **Q1, the platform administrator's account.** Before a second district signs.
2. **Q2, timing.** No start date for a second district before isolation is enforced.
3. **Q4, platform staff access to student data.** A field of the district's record either way.
4. **Q11, contracts, retention, deletion.** With counsel. Items 25 and 26 are needed whatever the answer.
5. **Which features are included, paid or district-only** (Q9's commercial half, D2).
6. **The go-ahead for each step that writes live data** (item 9), when it is reached.

## 5. What this branch built (2026-12-08)

One commit per component, each with tests that were checked to fail when the behaviour is broken.

| # | Built | Files | What it does not do |
| --- | --- | --- | --- |
| 1 | Tenancy inventory | `tests/platform/tenancy/tenancyInventory.mjs` (beside the tests until the server reads it: as server code it trips two guards that forbid server code naming the signals and rewards collections); `tests/platform/tenancyInventory.test.mjs`, `helpers/tenancyCoverage.mjs`, `helpers/serverCollections.mjs` | Nothing reads it at run time. It does not check that each rule names a district (tenancy 7.3, first bullet): no rule does yet. It does not pin bare `requireTeacher(` calls. The path-admin codebase is not listed (it is the platform's own). |
| 2 | Server refusal for a switched-off feature | `functions/shared/districtFeatureGate.mjs`, `requireDistrictFeature` and `districtFeatureEnabled` in `functions/functionsCommon.js`; 26 one-line checks cover 39 callables (most TEAMS ones through two shared helpers) and one line in each of 2 scheduled jobs; `tests/platform/districtFeatureGate.test.mjs` | `attendanceMirror` has no function of its own to gate. The switch is still the one checked-in profile, not the caller's district. |
| 3 | `districtScope` | `functions/shared/districtScope.mjs`; `tests/platform/districtScope.test.mjs` | Nothing calls it. Report mode and stamping-off are the defaults; enforce mode exists and is tested but nothing turns it on. No limit on direct access yet. |
| 4 | Extension build | `scripts/build-district-extension.mjs`, `scripts/lib/districtExtension.mjs`; `tests/platform/districtExtensionBuild.test.mjs` | The checked-in extensions are still what is installed; nothing publishes a build. A district with TEAMS but another messaging vendor cannot build the combined extension yet. |

**When other open changes merge.** Items 1 and 2 fail closed by design, so a change that adds a collection or a function must say whose it is. Known today: the "message a family" change adds the callable `familyOutreach` and the collection `familyOutreachSettings` (and a guard collection). After it merges, add them to `TENANCY_COLLECTIONS` and `TENANCY_FUNCTIONS`, and either list `familyOutreach` under `familyMessaging` in `DISTRICT_FEATURE_FUNCTIONS` (with `requireDistrictFeature`) or excuse it with a reason. The failing tests name the file and the line to add.

**Not built from the candidate list, and why.**

- *District rules predicate with an isolation matrix* (item 12): no document carries `districtId`, so the predicate could only be written as dead text in `firestore.rules`, a file two open changes edit; the matrix is written with it once stamping exists.
- *Settings read through the profile* (item 13): the browser's readers of the time zone and passing score are in the first load. (It had no room at all by 2026-12-10: a teacher's first load sat exactly at its ceiling and the check failed by noise. The grade-export projection, 7 KB used only inside the Action Center, was moved out of it that day; a teacher's first load is back at its baseline with the whole 8 KB allowance free.) Still true: the server's 43 time-zone constants sit in files other open changes edit. Neither is cheap today.
- *Stamping, claims, backfills* (items 7 to 9): each writes to live data and waits on the district id (Q12).


## 6. Phase 3 (2026-12-09): what was built, and the queue as it stands

### Built

| # | Built | Files | What it does not do |
| --- | --- | --- | --- |
| 5a | The new teacher view shows a district only what it has | `src/platform/teacher/nextView/teacherPlaces.js` (`teacherPlacesFor`, `hasScreen`, `districtSwitchOn`), `homeModel.js`, `src/components/teacher/next/NewTeacherHome.jsx`, `FamiliesContact.jsx`, `src/app/teacher/newViewScreens.jsx`; `tests/platform/newTeacherViewDistrict.test.mjs` | The switches are still the current district's checked-in ones. The classic view's gates are phase 1's. |
| 5b | The new view's district words come from the profile | `districtWords.js`; `gradebook.name` and `settings.termName` in `functions/shared/districtProfile.mjs`; the district's values in `districtProfileData.mjs` | The classic screens still say "TEAMS" and "marking period" in their own text. |
| 5c | "Message a family": texting behind `familyMessaging` | `functions/gradingFunctions.js` (one line), `functions/lib/familyOutreach.js`, `functions/shared/districtFeatureGate.mjs`; `tests/platform/districtFeatureGate.test.mjs` | Its own district table is not yet fed from the profile (5d). |
| — | Decisions carried into code | The id is a label (`tests/platform/districtNameGuard.test.mjs`); `shortName` (`scripts/lib/districtExtension.mjs`); the two question banks are a district's (`tests/platform/tenancy/tenancyInventory.mjs`) | |
| 6 (part) | A district's record | `functions/shared/districtRecord.mjs`, `scripts/lib/districtRecordWriter.mjs`, `scripts/write-district-record.mjs`; `tests/platform/districtRecord.test.mjs` | Nothing has been written to the database, and nothing reads a record. No rules block yet: it lands with the first reader, with its emulator cases. |

### The queue, in order

1. **Item 7, stamping, behind a switch that is off.** Started (section 7): the rest of the writers, a domain module at a time.
2. **Item 6, the rest:** ~~the rules block for `districts`, its emulator cases~~ (done 2026-12-10), and writing the current district's record (one document pair; the owner's go-ahead).
3. **Item 8,** proof that a stamp wakes no trigger. Then **item 9** with the owner's go-ahead at each step.
4. **Item 13,** a light settings module and room in the first load; then **10, 11, 12.**
5. **Items 25 and 26,** export and purge.
6. **Items 15 and 16,** identity and the sign-in address.
7. **Item 22** with a made-up district.
8. **Item 20** (a file-export gradebook connector) and the rostering contract.
9. **Item 17,** roles and the district admin's screens.
10. Small and independent, at any time: **14, 18, 19, 5d, 27, 28.**

## 7. Stamping (item 7): how it works and how far it has got

**The field is `district`, not `districtId`** (decision log, R9): "district ID" already means a student's district-issued number here, and account-merge records store that number under `districtId`. The tenancy design's text says `districtId` throughout; read it as this field.

**How.** `functions/shared/districtTenancy.mjs` holds the switch (`stampNewWrites`, **off**), the district of a caller (their `district` claim; the current district while no account carries one) and the stamp. A writer asks once, `const stamp = await districtStampFor(request.auth)` (`functions/lib/districtStamp.js`), and wraps what it creates: `transaction.create(ref, stamp(record))`. With the switch off the stamp returns the very object it was given, so a wired writer writes exactly what it did before. The inventory did not have to move into server code: a writer is wired where it writes, and the test checks each wired file against the inventory.

**What is stamped.** The writer does not choose. In a wired file every create and set hands the stamp the place it writes to, `stamp(ref, record)`, and the stamp decides from the path: a document of a top-level collection that is a district's is stamped; a subcollection document is not (it sits under a stamped parent); a platform collection is not; and the fixed-name documents that are still one for the whole deployment (`settings/*`, `disciplineStatus/*`) are not. The server's list of what is not stamped is held equal to the tenancy inventory by a test. An update is never stamped (the backfill stamps what exists).

**Before the switch is turned on** (the test that holds it off names these):

1. *No rule refuses the browser's next save of a stamped record.* **Done, and it needed no rules change** (section 9).
2. *A stamp wakes no trigger.* **Done** (section 8).
3. *The owner's go-ahead.* Open: it writes to production data.

| Wired | What it writes that is stamped |
| --- | --- |
| `functions/disciplineFunctions.js` | `disciplineIncidents`, `disciplineSettings` |
| `functions/lib/familyOutreach.js` | `familyOutreachSettings`, `parentContactLogs` |
| `functions/lib/familyMessageOutbox.js` | `familyMessages`, `familyOutreachSettings`, `parentContactLogs` |
| `functions/lib/teamsNoticeOutbox.js` | `teamsNoticeJobs`, `teamsNoticeSettings`, `parentContactLogs` |
| `functions/accountsFunctions.js` (36 writes) | student records, classes, join codes, credentials, aliases, the teacher directory, the admin audit log, account-merge records, Live Challenge invitations |
| `functions/classroomFunctions.js` (19), `functions/classroomSectionEntry.js` (4) | Google sign-in states, course mappings, roster links, grade-sync records, the Classroom fields on student records |
| `functions/mathPathFunctions.js` (32) | My Math Path sessions, submissions, mastery and retention records |
| `functions/platformFunctions.js` (1) | a student's session summary |
| `functions/testCycleFunctions.js` (38) | secure exam sessions, test cycle records, class sittings, correction plans. Two writers there are not asynchronous and are handed the stamp; a test holds that every caller hands it |
| `functions/authoringFunctions.js` (16) | assignments' version events, repair audits and history, AI usage and audit records, the deletion log |
| `functions/liveChallengeFunctions.js` (47) | rooms, invitations, match results, reports, class memory. Nine writers are not asynchronous and are handed the stamp |
| `functions/gradingFunctions.js` (39) | TEAMS sync classes and their mirrors, grade-transfer snapshots, checkpoints, the fields grading writes on student records |

| Rewards and Late Passes: `functions/rewardsFunctions.js`, `lib/classRewardStore.js`, `lib/growthRewards.js`, `shared/rewardActionStore.mjs`, `shared/liveChallengeClassPoints.mjs`, `shared/latePassStore.mjs`, `shared/latePassBonus.mjs`, `shared/rewardGrantStore.mjs` | class points, reward catalogs and requests, reward grants, Late Pass uses and class policies. The shared modules import the stamp; they are not asynchronous to load |
| The smaller writers: `functions/entry.js`, `functionsCommon.js`, `classroomSectionForceEntry.js`, `shared/studentAssignmentOverrideStore.mjs`, and nine files under `functions/lib/` | the admin audit log, the sign-in throttle, private student controls, the Classroom push queue and reconcile runs, answer-key copies |

**Every writer of the backend is now wired, or listed with why it is not.** Three files are not: the grade-detail store (it writes only documents under a student's record, which are never stamped, and it is on the path of every graded answer), and the platform-health and question-bank-release writers (the platform's own collections). A test finds every backend file that creates or sets a document and fails on one that is in neither list, so a new writer cannot arrive unstamped.

**A correction (2026-12-10).** The first wiring passes missed 26 writes in files already listed as wired: the script recognised a write only through a name like `transaction`, `batch` or one ending in `Ref`, and skipped a variable named `ref` and a batch with another name (`rootBatch`); the test's detector had the same blind spot. Both now read every write call whole. With the switch off this changed nothing at run time.

**Tests that read the backend as text read it without the stamp.** Wrapping a write moves its text, and well over a hundred tests locate a write by its text (the first three modules needed 32 of them changed by hand). `tests/platform/helpers/functionsBackendSource.mjs` now hands those contracts the backend with the stamp taken out, so a write reads `transaction.set(ref, record)` as it always did, and a change to a wired file by anyone else does not trip on the wrapper. That every write goes through the stamp is held on the files as written by `districtStamping.test.mjs`, which also holds that taking the stamp out only removes characters and leaves no stamp behind. Checked once by hand as well: with the stamp taken out, every wired file is character for character what it was before stamping began, except the one class-sitting line changed on purpose.

**Found on the way.** `disciplineStatus/form` and `disciplineStatus/familyMessaging` are single documents for the whole deployment, like the `settings/*` documents. They are a district's in the inventory, but a field cannot make one document mean two districts: they belong in item 21.

## 8. A stamp wakes no trigger (item 8)

`tests/platform/districtStampTriggers.test.mjs` runs each shipped trigger on the real code, with the database and every outside call replaced by ones that count each touch and refuse it.

| Trigger | Watches | A stamp-only write |
| --- | --- | --- |
| `syncGradeToClassroom` | `grades` | Nothing: no read, no write, no call to Google |
| `syncSectionGradeToClassroom` | `grades` | Nothing |
| `absorbSharedStudentControls` | `assignments` | Nothing |
| `queueReleasedAssessmentGrades` | `assignments` | Nothing |
| `expediteCheckpointsOnSectionClose` | `assignments` | Nothing |
| `shadowAssignmentKeys` | `assignments` | **One read** of its own answer-key copy; no write when the copy is current. It checks its copy on every write by design. A copy that is out of date is rewritten, as any other write of that assignment would have done |
| `updateMyMathPathMasteryFromEvidence` | a create | Cannot be woken: a backfill only updates |
| `archiveStudentPresenceSession` | a delete | Cannot be woken |

Each of the first five is also shown reacting to the change it exists for (a control), so "nothing happened" cannot mean the test never woke it, and a stamp written together with a real change still does the real change's work. The test lists every document trigger that is deployed: a new one fails it until it is run here.

**What this means for the backfill (item 9).** Stamping every `grades` and `assignments` record will not send a grade to Google Classroom, queue a released test, or move a checkpoint. It costs one extra read per assignment (the answer-key copy) and one invocation per record of each trigger, which start and return. That invocation count is the cost to plan for: a backfill of N student records wakes two functions N times each, so it runs in small batches outside class hours.

**What this does not prove.** It is the shipped code with a stand-in database, not the emulator: it shows what each trigger decides, not how the real service batches or retries. One emulator run of a ten-record backfill is still the last check before the real one.

## 9. The rules and a stamped record

The worry was that a rule which lists exactly the keys a document may have would refuse a teacher's or a student's next save of a record the server had stamped. Checked against the real rules in the emulator (`tests/rules/districtStampRules.test.mjs`):

- **Four top-level collections have such a rule on update:** `presence`, `helpAcknowledgements`, `liveSpotlightFrames`, `teacherPreferences`. The browser writes each of them whole, so the save passes. It does not carry the district, so these records lose a backfilled stamp at their next save; they get it for good when the browser carries its district (item 10). All four are short-lived or one-per-teacher.
- **Every other save changes part of a record** and is checked only on what changed: it passes and leaves the district alone. **Correction, 2026-12-10 (found by the privacy lane): this list is incomplete.** It was derived from rules that list a record's keys. The browser also writes other top-level records whole, where no rule refuses the save and a stamp simply disappears at the next save: at least `walkthroughSessions`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`, and possibly `assignmentReviewScreenshots`. The full list is being settled (the browser-carries-district design, section 4) and will be held by a test that reads the browser's code; the backfill tool's refusal list follows it. Until then, do not treat a backfill of those collections as lasting.
- **Through those four rules no browser can write a district of its own.**
- So **`firestore.rules` was not changed.** A test holds the list of four: a new rule of that kind fails it until its save is proven.

**One gap, recorded by a test that fails the day it is closed.** On a record whose rules do not list its keys (a student's record, for example) a teacher's browser can write the `district` field today. Nothing reads the field, so it harms nothing now. It must be refused before anything trusts the field: that is rules enforcement (item 12), which rewrites every rule with the district check and is where it belongs. The emulator's `liveSpotlightFrames` save is not exercised (its fixture is large); the static test covers that it is written whole.
