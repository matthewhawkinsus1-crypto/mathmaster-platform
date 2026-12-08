# District platform: what is left before a real second district, in order

**Date:** 2026-12-08
**Sources:** `docs/plans/2026-12-07-district-tenancy-design.md` (sections 6, 9, 10; "tenancy" below, with its Q1–Q12 and migration steps 0–12) and `docs/plans/2026-12-08-district-plugin-inventory.md` ("inventory", with its section 11 decisions D1–D8).
**Starting point:** plug-in phase 1 (PR #767): the district profile, the connector registry, TEAMS capabilities and attendance codes from the profile, six browser screens behind feature switches, the name guard.

Two tracks run side by side. **Tenancy** keeps districts' data apart; nothing can be sold to a second district on this project until it is enforced. **Plug-ins** make what a district sees and connects to a matter of its profile. The list below is one order across both.

Columns:

- **Size**: S = a day or two, M = about a week, L = 2–3 weeks, XL = a month or more. One person who knows the code, tests included, soak periods excluded.
- **Visible / writes**: whether the current district's users can see a difference, and whether deploying it writes anything to production data.
- **Blocked on**: an owner decision. Tenancy questions are Q1–Q12; inventory decisions are D1–D8.
- **Now**: built in this phase-2 branch. "PROVISIONAL" marks a default chosen so work can proceed; each is invisible to the current district and is listed again in section 3.

## 1. The list

| # | Component | What it is | Depends on | Size | Visible / writes | Blocked on | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Tenancy inventory as data** (tenancy phase 0) | One checked-in file: every Firestore collection (in the rules or used by the server) with its scope (district, district settings, platform, undecided); every deployed function as a district's, the platform's, or one that runs before a district is known. Coverage tests fail when a collection, a rules `match` block or a function is missing, stale or misdescribed. | — | M | No / no | Scope of 2 collections waits on Q3 (recorded as "undecided", which the tests accept only with the question named) | **Yes** |
| 2 | **Server refuses a switched-off feature** | One helper; every callable of the TEAMS, failure-notice, discipline and family-message families refuses when its feature switch is off; their scheduled jobs do nothing. All switches are on for the current district. | #767 | S | No / no | D6 (refuse or answer empty). **PROVISIONAL: refuse with `failed-precondition`**; a scheduled job skips quietly. | **Yes** |
| 3 | **`districtScope(db, districtId)`**, report-only | The server's one way to reach a district's documents: `collection(name)` is already filtered by district, a document read is checked against it. In report-only mode a mismatch is reported, not refused, and a document with no `districtId` yet is counted. Nothing calls it yet. With it, a measure: how many direct `db.collection('<district collection>')` calls the server has (850 in 52 files today). It is reported by the test, not yet a limit: a limit would fail every open change that adds one, before the owner has agreed the rule. | 1 | M | No / no | — | **Yes** |
| 4 | **Per-district extension build** | A script that writes an extension for a district from its profile (hosts, name, wording) without changing the checked-in extension sources. Built for the current district it reproduces the checked-in files byte for byte; built for another it names that district only. | #767 | M | No / no | D4 (which of the two TEAMS extensions survives) does not block the script | **Yes** |
| 5 | **Follow-ups waiting on PR #768** | (a) Fold `src/platform/teacher/nextView/districtWords.js` (`DISTRICT_WORDS`: gradebook name, "marking period", passing grade 70) into the profile: the gradebook name is the connector's label, the passing grade is `settings.passingScore`, the period word is a new setting. (b) Gate the new teacher view's TEAMS tabs and Failure notices place (`teacherPlaces.js`, `src/components/teacher/next/*`) on the feature switches. (c) Resolve the two small conflicts in `GradeTransferCenter.jsx` and `ParentContactCenter.jsx`. | #768 merged, then #767 adapted to it | S | No / no | — | No: #768 is not merged and this branch must not build on it |
| 6 | **`districts/{L}` record and schools** (step 0) | The collection, `if false` rules with cases, a script that writes the record from the profile. | 1 | S | No / writes one document | **Q12** (the id is permanent) | No |
| 7 | **Stamp `districtId` on every new server write** (step 1) | One resolver; every server writer of a district collection adds the field; schema allow-lists widened to permit it. Behind a switch that is off. | 1, 3, 6 | L | No / **writes a new field on live records** | **Q12**; also Q3 for the three undecided collections | No. It needs the id, and it touches about 60 writers in files other open PRs are editing |
| 8 | **Trigger-inertness tests** (step 2a) | Emulator tests that a write changing only `districtId` wakes none of the six `grades`/`assignments` triggers into doing anything. A hard gate before any backfill of those two collections. | 7 | M | No / no | — | No: it tests the stamp of #7 |
| 9 | **Backfill of records, then of claims** (steps 2, 3) | Dry-run-by-default scripts per collection, smallest first; counters; the claim on every Auth user and from every sign-in path. | 7, 8 | L + soak | No / **writes every district record and every user's claims** | Q12; unverified point 1 (how claims merge into a PIN session) | No |
| 10 | **Client carries the district** (steps 4, 5) | District in the session; every list query filtered; every client create stamped; settings through one accessor; composite indexes. | 9 | L + soak | No / writes on client creates | — | No. Also the first-load limit: `teacherHome` has about 1 KB left, so this needs the budget raised or code moved out first |
| 11 | **Server enforcement** (steps 6, 7) | `requireDistrictMember`, `assertSameDistrict`; every Admin query through #3; report-only for a school day, then on. About 240 callables. | 3, 9 | XL | No / no | — | No (its foundation is #3) |
| 12 | **Rules enforcement, flagged** (step 8) | The district predicate on every rule behind `platformFlags/districtTenancy.enforced`, off; the generated isolation matrix; "every rule names the district" coverage test. | 9, 10 | L | No while off / no | Q4 shapes the platform-admin branch | No. A predicate with no `districtId` on any document cannot be tested for what it is for, and `firestore.rules` is being edited by three open PRs. The matrix's collection table is #1 |
| 13 | **Settings read from the profile** | Time zone first (43 places), then passing score, periods, student-ID format, the school-year calendar. | #767 | M | No / no | — | No. Every cheap reader is in a module that is in a student's or teacher's first load, and the limit has no room. Needs a light settings module (as `districtFeatures.mjs` is for switches) *and* budget; do it with #10 |
| 14 | **Discipline form into the profile** | The district's Google Form (id, entry ids, options) leaves program code. | #767 | S | No / no | **D5** (does the tracker work without a form) | No |
| 15 | **Identity keys and sign-in** (step 9) | `studentSignInKeys`, opaque ids for new accounts, the district's sign-in address, the per-district duplicate rule. | 9 | L | New accounts only / writes | **Q5, Q8** | No |
| 16 | **Sign-in screen from the identity connectors**; PIN switch honoured | The screen offers what `allForDistrict('identity')` returns; `studentSignIn` refuses when PIN sign-in is off. | #767 | S | No / no | — | No: the sign-in screen is first-load code |
| 17 | **Roles and admin screens** (step 10) | `platformAdmin` / `districtAdmin`; the admin split; who edits a profile. | 11 | L | The admin's screens split / writes claims | **Q1, Q4, Q6, D7** | No |
| 18 | **Google Classroom as a real connector** | Gate the Setup tab, publish controls and the two scheduled jobs on the `lms` connector. | #767 | M | No / no | **D3**; unverified point 5 (OAuth consent screen) | No |
| 19 | **Student gradebook card gated** | The Grades screen without the TEAMS card for a district that has no gradebook read-back. | #767, 5 | S | No (on for the current district) / no | **D2** (what the screen says instead) | No |
| 20 | **A second gradebook connector (CSV export)** | The first second implementation of a slot, which is what proves the contract. | 2 | M | No / no | Q9/D2 (what is product) | No |
| 21 | **District settings documents per district** | `settings/*` singletons to `districts/{id}/settings/*`, with the legacy singleton as fallback; the 14 scheduled functions read each district's own. | 6, 10 | L | No / writes | unverified point 4 | No |
| 22 | **Second district, synthetic first** (step 11) | A test district in production; the acceptance checklist; then a real one. | 11, 12, 15, 17 | M | No / writes | **Q2, Q11** | No |
| 23 | **ClassLink / Clever, OneRoster** | New identity and rostering connectors. | 15, 17 | separate plans | — | Q7; unverified point 6 | No |
| 24 | **Remove the scaffolding** (step 12) | Flag branches, legacy claims, fallbacks. | 22 | M | No / no | — | No |

## 2. Why this order

- **1 before everything in tenancy.** Stamping, backfill, the scope wrapper and the rules matrix all need the same answer to "which collections belong to a district". Until it is a file the tests read, each of them would carry its own list.
- **2, 3, 4 now** because each is useful on its own, needs no decision, and changes nothing that runs for the current district: 2 is a check that always passes today, 3 is called by nothing, 4 writes to a build folder.
- **6–9 wait for one answer, Q12.** The id is stamped on every record and never changes. Everything after it is mechanical.
- **12 after 9 and 10**, as the tenancy design orders it: a rule that reads a field no document has can only be tested against fixtures, and it removes access the day its switch is turned on.
- **13 and 16 wait for room in the first load**, not for a decision.

## 3. Provisional defaults used in this branch

| Default | Where | Why it is invisible now | Decision that replaces it |
| --- | --- | --- | --- |
| A callable for a switched-off feature refuses with `failed-precondition`; a scheduled job skips | `functions/functionsCommon.js` `requireDistrictFeature` | Every switch is on for the current district | D6 |
| The two collections tenancy leaves open (`examQuestionBank`, `modelingLabDefinitions`) are `undecided`, and handled as a district's until decided (nothing is shared by default) | `tests/platform/tenancy/tenancyInventory.mjs`, `districtScope.mjs` | A classification only; nothing reads it but tests | Q3 |
| Collections the tenancy table does not name are classified by what their documents are keyed by: `pathBankReleases` and `pathContentReleases` are the platform's (with the bank they describe); every other one (for example `authThrottle`, `oauthStates`, `classroomPushQueue`, the audit collections) is a district's | `tests/platform/tenancy/tenancyInventory.mjs` | As above | Owner's review of the list |
| Which functions are the platform's (11: the shared question bank, platform health, build info) and which run before a district is known (5: sign-in, launch links, the Google return address) | `tests/platform/tenancy/tenancyInventory.mjs` `TENANCY_FUNCTIONS` | As above | Q5, Q8 for the sign-in ones |
| Which functions are behind which switch; `loadStudentConductEvidence` (the case review's read) is behind none; the refusal sentence is "This is not turned on for your district." | `functions/shared/districtFeatureGate.mjs` | Every switch is on | D6 |
| A district's word in extension wording is its profile name without "ISD" and the like; README files are left out of a built extension; a provenance comment says "the reference district" | `scripts/lib/districtExtension.mjs` | Only a build for another district is affected | The second district's own wording, when there is one |
| The current district's id is `tx-desoto` | `functions/shared/districtProfileData.mjs` (from phase 1) | Nothing stores it | Q12 |

## 4. Decisions that unblock the most

1. **Q12, the district id.** Unblocks 6, 7, 8, 9 and so the whole data track.
2. **Q1, the platform admin identity.** Independent of code; the tenancy design recommends doing it early.
3. **D6**, confirm or change the provisional refusal.
4. **Q3**, who owns the question banks and whether there is a shared library.
5. **D5**, the tracker without a form.
6. **The first-load budget.** Not a product decision, but 10, 13 and 16 cannot land while `teacherHome` is at its ceiling.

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
- *Settings read through the profile* (item 13): the browser's readers of the time zone and passing score are in the first load, which has about 1 KB of room; the server's 43 time-zone constants sit in files other open changes edit. Neither is cheap today.
- *Stamping, claims, backfills* (items 7 to 9): each writes to live data and waits on the district id (Q12).

