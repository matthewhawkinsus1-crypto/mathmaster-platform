# District platform lead: where the work stands and what comes next

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Updated:** 2026-12-10. For whoever continues the district-separation work on `claude/district-platform-phase2` (a fresh session, or the same one). Read this first, then AGENTS.md.

## The documents, in the order to read them
1. `docs/plans/2026-12-09-district-platform-decisions.md`: every question and its answer. Five are the owner's (section 1); the rest are decided, including R9 (the field is `district`, not `districtId`).
2. `docs/plans/2026-12-09-district-platform-strategy.md`: where this goes in 1, 3 and 5 years, and the build order.
3. `docs/plans/2026-12-08-district-platform-priorities.md`: the numbered items, and sections 7 to 9 on stamping, the trigger proof and the rules.
4. `docs/architecture/district-plugins.md`: profile, connectors, switches.
5. `docs/plans/2026-12-07-district-tenancy-design.md`: the original design. Where it says `districtId`, read `district`.
6. The four designs of 2026-12-10, each with options, a recommendation and costs, written before anything in them is built: `2026-12-10-district-backfill-design.md`, `-claims-design.md`, `-server-enforcement-design.md`, `-rules-enforcement-design.md` (all in `docs/plans/`).

## Done
- District profile, connectors, feature switches; the server refuses a switched-off feature; the new teacher view is built from the switches; district words come from the profile.
- The tenancy inventory (every collection and function classified), with fail-closed tests.
- **Stamping, switch OFF.** `functions/shared/districtTenancy.mjs` holds the switch, the caller's district and the stamp. Every create and set in the backend goes through `stamp(place, record)`; the stamp decides from the path. Every backend writer is wired or listed with why not (`tests/platform/districtStamping.test.mjs`).
- Proof that a stamp wakes no trigger (`districtStampTriggers.test.mjs`) and that no rule refuses a stamped record (`tests/rules/districtStampRules.test.mjs`). The only change to `firestore.rules` is the server-only block for `districts` (2026-12-10): it must be deployed with `firestore:rules` before anything depends on it, and until then the catch-all at the end of the rules refuses the same requests.
- A district's record: shape, checks and a dry-run script (`functions/shared/districtRecord.mjs`). Not written anywhere.
- Tests that read the backend as text read it without the stamp (`tests/platform/helpers/functionsBackendSource.mjs`); the harness that runs callables runs them as written.

## Nothing has been written to production. The owner's go-aheads, each on its own
**On 2026-12-10 the owner accepted every recommendation on `docs/commercial/owner-decisions.md`** (decision log, section 7). That includes the first two steps that write to production, in this order: **write the current district's record, then turn stamping on.** Neither is done. The lead never runs either: the runbooks are `docs/plans/2026-12-10-district-go-ahead-runbooks.md`, for the coordinator and the owner. Turning stamping on is a code change the lead prepares only after the record has been written and checked (the switch line and the seven tests that hold it off).
1. Turning stamping on: accepted 2026-12-10, not yet run (second).
2. Writing the current district's record: accepted 2026-12-10, not yet run (first).
3. Every backfill step. **Not asked, not accepted.**
4. Turning the district claim on (`DISTRICT_TENANCY.issueDistrictClaim`): it writes to sign-in accounts as people sign in. Then the one-time pass over existing accounts.
5. Deploying the `districts` rules block is an ordinary rules deploy through the coordinator; it changes no behaviour.

## Next, in order (the spine: one owner, one step at a time)
1. ~~The caller's district on the switch check (item 29).~~ **Done 2026-12-10.** `requireDistrictFeature(feature, request.auth)` and `districtFeatureEnabled(feature, auth)` read the caller's district as the stamp does. Owed to the synthetic second district (step 9): a test that a second district is answered with its own switches; with one profile there is nothing to tell apart.
2. ~~The rules block for `districts` with emulator cases, and the inventory entry (item 6, the rest).~~ **Done 2026-12-10.** `firestore.rules` has a server-only block for `districts/{id}` and `districts/{id}/settings/{doc}`; `tests/rules/districtRecordRules.test.mjs` proves in the emulator that nobody reads, lists or changes a district's record from a browser, a sign-in that already carries the district included, and that a query across every `settings` collection does not reach it. The inventory has a fourth scope, `districtRecord` (reached by its id, never stamped, never filtered by a field); the stamp's list, the export, the purge guard and the data map know it. The first browser reader of a district's settings adds its own rule and cases there. Writing the record is still the owner's go-ahead.
3. **The backfill tool and an emulator run of ten records** (item 9, first half; the last check priorities section 8 asks for). **Designed 2026-12-10** (`2026-12-10-district-backfill-design.md`, decisions B1 to B12): one collection per run; plan, count and execute modes; it refuses to write while stamping is off, without the district's record, or when a second district exists; the four collections the browser writes whole are refused until the browser carries the district. **Built by the export and purge lane, reviewed against the design and merged 2026-12-10** (`scripts/lib/districtBackfill.mjs`, `scripts/backfill-district.mjs`, `tests/integration/districtBackfill/`): as shipped it refuses every write before it opens a database, because stamping is off. The ten-record emulator run passed: each record differs by `district` alone, no trigger touches anything, a second run changes nothing. Measured there: for a version-5 assignment a stamp costs one read of its answer-key copy and no write, even when the old copy has no stamp; for an older assignment the shadow opens a transaction and can rewrite a stale copy, so `--count` is gaining a read-only tally of older assignments to read before `assignments` is backfilled. Never run against a real project.
4. **Sign-in claims** (item 9, second half). **Designed 2026-12-10** (`2026-12-10-district-claims-design.md`). The tenancy design's unverified point 1 was checked in the sign-in emulator: a `district` added to an account reaches an open PIN session at its next refresh, and a claim inside the PIN token wins over the account for that session. The catch found in the code: every place that writes an account's claims replaces them all, so every sign-in path must go through one function before any backfill of accounts. **That one function is built (2026-12-10), switch `issueDistrictClaim` off:** `signInClaims` in `districtTenancy.mjs`; `assignClaims` and `mintSignInToken` in `functionsCommon.js` are the only two places that reach the sign-in service's claims; every caller hands them the account's own record (`tests/platform/districtSignInClaims.test.mjs`). Left: the account-list script (export lane, after the backfill tool) and the count of sign-ins without a district, which comes with the server guard (step 7). Turning the switch on is the owner's go-ahead.
5. *(was the claims step; see 4.)*
6. **Room in the first load**: made 2026-12-10 (the grade-export projection now loads with the Action Center; a teacher's first load is at its baseline, 8 KB under the ceiling). Spend it deliberately: item 13's light settings module, then the browser carries the district (item 10).
7. **Server enforcement** (item 11). **Designed 2026-12-10** (`2026-12-10-district-server-enforcement-design.md`). Recommended, and a change from the original plan: not a rewrite of the 850 places that name a district's collection, but one guard under the database library that knows whose request is running, in counting mode first; `districtScope` is kept for the few scans that must be filtered. A throwaway trial in the emulator saw every read and write with its request. If taken, it replaces decision R6's "may only go down" count. The counting guard can be built before the backfill.
8. **Rules enforcement** (item 12). **Designed 2026-12-10** (`2026-12-10-district-rules-enforcement-design.md`). About 81 permissions grant something (123 of the 204 already say "nobody"); behind a flag the rules read, as the platform already does elsewhere; proven by an isolation matrix generated from the inventory. It also closes the known gap that a teacher's browser can write `district` on a record whose rules do not list its keys (the last test in `tests/rules/districtStampRules.test.mjs` fails the day it is closed and is then turned round).
9. A made-up second district in production (item 22).

Items 4, 7 and 8 were the design decisions that are expensive to get wrong; the options are written down in the four designs. The lead's recommendation in each stands unless the owner or a later lead overturns it; each says what the other choice would cost.

## State on 2026-12-11, 02:45 UTC (second lead session, still running)
Fourteen rounds of merges went onto this branch today, each gated on the merged tree before it was pushed (lint, both builds, the first-load budget, the functions manifest against main, the four shards; the rules suite and the emulator suites when their files changed). The last full run: 20,586 tests, 0 failed, 2 skipped (rules suite 310 of 310 and the guard emulator suite green on the round before, their files unchanged since); teacherHome 801.4 KB (baseline 801.3, within the allowance). Main was merged once (#776). **Nothing was deployed and nothing was run against production.**

**What the owner decided today** (each verified in the transcript before it was recorded; decision log section 7 and `docs/commercial/owner-decisions.md`): every recommendation on the decisions page as it stood at 14:15 UTC, including the first two production steps (write the district's record, then turn the stamp on; runbooks in `2026-12-10-district-go-ahead-runbooks.md`; neither done); yes to the switches lane's two items; yes to two more lanes; yes to the high-contrast outline; and at 19:11 "take your recommendation on all open questions" (the server dependency patches; the two-sections grade rule; teachers keep editing the bell schedule through the settings move). **That last answer approved no write to production**: the backfill runs, the sign-in label, the pass over accounts, the rules switch, the sealing key and the settings copy are each still to be asked on their own.

**On the spine now, beyond what "Done" lists above:**
- The backfill tool, the account-list script and the step that deletes a district's sign-in accounts and files: built, dry-run, never run. The backfill refuses nine collections the browser rewrites whole (a test reads the browser's code and holds the list); `--count` tallies older-format assignments.
- The server guard (`functions/lib/districtGuard.js`): loaded, **never installed** (a test compares the database library's methods before and after). The request wrapper (`functions/lib/districtRequest.js`): it never refuses and changes no result. Being applied a module at a time by the export lane, each function proven by running it wrapped and unwrapped through the real providers for nine kinds of caller. The first 14 (parentNotice, platform) are merged.
- Two changes to `firestore.rules`, both inert today and both needing an ordinary rules deploy: the `districts` block, and the six key-list rules permitting `district` when it is the caller's own claim (step 0 of the browser design).
- The rules isolation matrix (159 collection paths, checked-in table, fails on any cell that moves), the sorted table of every permission, the measured work list for the rules change, and three ratchets that may only go down: single-class fields, references to the shared settings, dependency advisories (nightly, not in the required gate).
- Token sealing (switch off, no key bound); `npm run budget:exact`; each vendor's connector code loaded only when used; a new district gets the grade file export by default (owner's decision 8) with every gradebook feature off for it.
- The owner-approved visible changes from the accessibility lane (high-contrast outline, Complex Plane Lab dark-theme readouts, Escape on three dialogs). They reach users only with a normal release.
- Designs, each with the lead's decisions recorded inside: outside ids, schools, memberships, settings per district, scheduled jobs per district, identity keys and the sign-in address, the browser carrying its district.

**Held on a lane on purpose:** the rules lane's full DRAFT of the rules change (`claude/lane-rules-matrix`, after `2fd4c0b4`; `docs/plans/2026-12-10-rules-enforcement-draft.md` there). Switch absent or off: identical to today, cell for cell. Switch on: none of 562 other-district requests gets through and no district-A cell moves. It is not merged because, deployed with the switch off, 51 statements across 37 collections would read the switch document where they read nothing today. **The lead reads it in full before it goes anywhere**, and it goes in only when records are stamped, sign-ins carry the district and the browser asks by district.

**The lanes (seven; the watchdog relays; standing rule since 20:05: a lane pushes a fully gated head even when it is behind the spine, and merges the spine when it starts a piece of work):**
- **Export and purge:** wrapping the next four modules (entry and classroomSectionEntry, authoring, discipline, rewards: 55 functions), same proof; it stops after rewards. The six big modules wait for the lead's go.
- **Connectors:** step 1 of the settings move: one accessor for the settings and status documents, still on today's paths; the server's 31 references first, then the browser's 17, measured with `budget:exact`. It stops if the student's first load cannot carry it.
- **Switches:** the server-side dependency patches (lock-file only, `functions/` and `functions-path-admin/`), grpc-js then the request layer then the rest, with the emulator suites; the guard suite pins the database library's version and must not be edited to pass. It acts only on the owner's words, which it verifies in the lead's transcript.
- **Rules matrix:** teaching the permissions sorter the three checks; a test that fails when the spine's rules gain an `allow` the draft does not account for.
- **Rostering designs:** a design for roles and how platform staff enter a district (item 17). Merged so far from it: five designs, two ratchets, `functions/shared/studentSignInKey.mjs` (pure, imported by nothing).
- **Privacy:** keeps the owner's page and the security answers exact ("planned", "built, not switched on", "built, never run").
- **Accessibility:** its list is finished. Preparing, unpushed, the fixes for three items the owner has not decided (the mastery table on a phone; the new view at 200% text; the lab's red and green), and pushing only a before-and-after review folder.

**Open with the owner:** no numbered question; the hands-on items on the owner's page (secret scanning among them) and each production go-ahead; repository secret scanning (the owner's own setting); the look-up of `platformFlags/assignmentReadScope.studentListScoped` in the live console; the actions listed in decision log section 7. **For the coordinator:** pull request #766 will turn the no-TEAMS walkthrough test red when it merges (the fix belongs in its Setup tab); pull request #755 adds one reference the settings ratchet counts (whichever merges second adjusts that line deliberately); the two rules changes need `firestore:rules` in the release.

**Found by running the code, 2026-12-10 evening (read this before merging any more wrapped functions):**
- **Two functions on the spine threw for every caller** from the stamping change until this round: `saveClass` and `createLiveChallenge` used the district stamp a line before asking for it. Fixed; `tests/platform/districtStampDeclaredBeforeUse.test.mjs` runs `saveClass` and scans every backend file for the same mistake. Neither was ever deployed. No text-pinned test could see it; only running the function did.
- **Wrapping a function silently weakened eight text-pinned tests** (a cut by `});` ran on into the next function; the role-policy scan for the root administrator saw nothing in a wrapped function). The export lane restored them on its branch and owes a systematic list of every test that locates code by text, plus a durable fix (leaning: `functionsBackendSource()` strips the wrapper as it strips the stamp). **Held off the spine until that is gated:** the 54 wrapped functions in entry, classroomSectionEntry, authoring, discipline and rewards (gated green once with the fix, deliberately not pushed), and every module after them. The first 14 stay.
- **A defect in production, on main, not caused by this branch and not fixed here:** `functions/mathPathFunctions.js` calls `classroomLib.getClassroomClient` and five more in the same way, but `classroomLib` is a function that loads the library, so the weekly Path to Google Classroom sync throws for a linked class. A visible change, so it is the owner's to approve; the export lane holds an unpushed fix with a running test.
- **The rules lane's callable isolation baseline** (`claude/lane-rules-matrix`, `docs/plans/2026-12-10-callable-isolation-today.md`; 85 of 242 callables at `b09f4c66`) drives every callable as three people from another district. Measured so far, nothing changed: another district's plain teacher can read an assignment's title through `publishAssignmentToClassrooms`, `forceRepublishAssignmentToClassrooms` and `repairClassroomAssignmentPublications`; the root administrator is accepted almost everywhere a teacher of record is checked (the row server enforcement must decide; what that account may reach is the owner's); `publishAssignmentToClassroom` refuses with the wrong code; three callables reveal that an id exists. These are the server enforcement design's work list.
- **The rules draft has been read in full by the lead** (the whole `firestore.rules` difference at `b09f4c66`). It is mechanical and consistent: every permission gains one of four checks (the record's own district, the roster row's, the class's, the live game's), each passing untouched while the switch is off. It stays unmerged for the reason already given (the switch document would be read on every request once deployed) and goes in immediately before enforcement, not earlier. One thing in it is a decision, not a detail: with the switch on, the root administrator is held to the district on its own sign-in like everyone else, so a platform administrator with no district reads nothing through the browser. That matches the roles design (staff enter a district deliberately, through the server), and it is the owner's to confirm.

**The owner's decisions of 2026-12-10, 22:31 to 23:13 UTC** (each verified in the transcript by the privacy lane; `docs/commercial/owner-decisions.md` now shows every numbered question 1 to 41 decided; none approves a deploy or a production write):
- The weekly Path to Google Classroom sync is to be fixed (it has never worked on main, since 2026-09-03). The export lane's commit also makes "sync now" refuse any week but the one that just closed, so earlier weeks are never sent. **Before release, someone with console access looks up `weeklyPathClassroomConfig` where `enabled == true`**: those classes start receiving grades the Monday after.
- The browser's district module may add about 1 KB once to each Home (measured: about 0.3 KB), and signIn may grow by about 33 bytes for the district on the session and the 17 settings references moving onto the module. The baseline is not raised.
- The three accessibility fixes (merged).
- Question 40: with enforcement on, the platform administrator is held to its own district like anyone else; staff reach another district only through a deliberate, audited server path. Who that account is stays the owner's.
- Question 32: secret scanning and push protection, yes, but the owner flips it (no session changes repository settings); the paperwork says "planned" until the owner says it is on. Question 33: done, a comment on pull request #766.

**The callable isolation baseline is complete** on `claude/lane-rules-matrix` (all 242: 172 driven, 63 take no district record, 7 not yet driven with reasons). Classes: 42 refused to all; 112 accepted only for the root administrator; 7 where a plain teacher or student of another district reads or writes (three Classroom publishing callables, `listClasses`, `studentSignIn` by join code, `createSecureExamSession`, and `getAssignmentByLaunchId` which is open by design). The lane is (A) moving its rules draft into a file nothing deploys so the branch can be merged, (B) writing the server enforcement work list from the table, (C) measuring three rows inside ONE district, to put to the owner: `listClasses`, `createSecureExamSession`, `withdrawQuestionFromPathBank`.

**The server's reader for a district's record** (`functions/lib/districtRecords.js`, from the switches lane) is merged: valid active districts, the ones left out and why, and whether a district may sign in. Loaded by nothing; its switch `refuseInactiveDistrict` is off and lives in that file until the lead wires sign-in and moves it into `districtTenancy.mjs`.

**2026-12-11, 00:15 to 02:45 UTC.**
- **On the spine now** (last full run 20,675 tests, 0 failed; rules suite 318; six emulator suites green): the browser's district module; 111 more wrapped callables (125 in all) with every cut of a backend function located by its declaration; the weekly Path to Classroom sync fix; the callable isolation baseline and the server enforcement work list; the rules draft as `firestore.rules.district-draft`, a file nothing deploys (`firestore.rules` is unchanged by it); the settings copy tool; the standing check for text-locating tests (`node scripts/check-text-pinned-tests.mjs`, a baseline that may only go down); the two-district rehearsal.
- **The two-district rehearsal** (`claude/lane-two-district-rehearsal`; `docs/plans/2026-12-11-two-district-rehearsal.md`; `npm run test:two-district-rehearsal:emulator`) ran the whole chain in the emulators in runbook order. The current district's chain works end to end, PIN sign-in included. It found 18 gaps, none harmful to the one district with today's switches; one changed the stamping runbook (a merging save does stamp an older record; corrected). The rest are to close before a second district. Eight draft runbooks for the steps that had none are in `2026-12-11-district-go-ahead-runbooks-DRAFT.md`; the lead folds them into the approved file one at a time.
- **The design that came out of it, accepted by the lead:** `docs/plans/2026-12-11-callers-district-design.md`. One answer per request to "which district is this?", decided by the request wrapper; 113 of about 215 stamp sites pass no caller today and will ask it. Four switches, all off. The rehearsal lane builds it in five pieces, each read by the lead; the staff "entered district" (rule 5) is NOT built until the owner settles its shape.
- **Owner decisions 42 to 45** (01:40 UTC): the class list stays visible to the district's teachers; only a student's own staff may set them a practice test (built: assigned teacher, teacher of record, administrator); withdrawing a shared bank question is for the administrator, audited, with a confirmation when a skill would be left short; **the lead opens ONE DRAFT pull request to main** when those two changes and the current rounds are on the spine (no merge, no deploy; the notes say the rules are included, the look-up of `weeklyPathClassroomConfig` where `enabled == true` comes first, squash merge; timing is the owner's).
- **The owner's direction on the AI provider** (02:15 UTC, relayed with the owner's Allow from another of the owner's chats): Anthropic replaces OpenAI and Gemini for the platform's API and direct integrations; OpenAI's Codex stays as a code-only review tool. The paperwork says "planned" until the change that switches the program; `outbound-services.md` is generated from the program and flips with it. The privacy lane received the same direction from the owner and recorded it (question 46).
- **File ownership while lanes overlap:** the connectors lane is changing the backfill tool (an undo list); the rehearsal lane owns `districtRequest.js`, `districtGuard.js`, `districtStamp.js`, `districtTenancy.mjs` and the stamp call sites; the export lane wraps handlers and re-pins tests and touches neither. The rules lane is adding the `districts/{id}/status` block with its inventory, data map and matrix rows.

**Seen once, watch for it:** a full shard hung in `tests/platform/typedSquareRootKeys.test.mjs` (an old file nobody here changed): it printed its four passes and never exited. It passes alone, and the shard passed whole on a re-run. Four later runs did not hang.

Next for the lead, in order: (1) keep merging as lanes report, reading first anything under `functions/` or `firestore.rules`; (2) read the rules draft in full; (3) decide whether the export lane goes on to the six big modules, from its report after rewards; (4) when the spine is merged to main and released, hand the coordinator the runbook for the district's record, then prepare the stamping switch as its own change; (5) the first server reader of a district's record (the list of active districts, and sign-in refusing a district that is not active), which the scheduled-jobs design and the purge both wait for.

**Learned this session:** do not run two full gate runs at once on this machine (four cores): the shards of both slowed to a third of their speed. One run takes about 20 to 25 minutes alone. Build the next step while a run is going, in a different worktree, and start its run when the first ends.

What the lanes raised for the lead, and what was decided (2026-12-10, second lead session):
- **Sign-in from the identity connectors (item 16).** Decided: the lane's option (c). Both parts are built together, later, with the browser carrying its district (item 10) and the identity keys (item 15). Nothing is spent on the sign-in path now.
- **Google sign-in refresh tokens stored as plain fields.** Decided: seal them in the application with a key from the secret store (not one secret per teacher). Handed to the connectors lane, built with its switch off and the key not bound at deploy; turning it on needs the owner to create the secret and say go.
- **Deleting a district's sign-in accounts and stored files.** Decided: built dry-run like the purge, by the export lane, after the backfill tool. A purge will also refuse while the district's people can still sign in; that needs sign-in to read the district's record (status not `active` means no sign-in), which comes with the claims work, so the purge's check waits for it.
- **The first-load check moving by tens of bytes.** Decided: CI's check and the baseline stay as they are; the connectors lane adds an exact measure for people (a build with the stamp held fixed).
- **The new teacher view in the accessibility ratchet.** Decided: yes. The accessibility lane adds it; findings that cannot be fixed invisibly are recorded at today's count, to go down only.
- **App Check, dependency and secret scanning, the functions region.** Decided: no code change now. The switches lane measures dependency advisories and adds a nightly check that may only go down if it can be done without touching the required gate. App Check (it can lock out old tabs and the extension, so it needs its own design), repository secret scanning (a repository setting: the owner's) and the region (the default, `us-central1`; stating it in code would change every function's definition) are answered in the questionnaire as they are.
- **Open pull request #766** adds a Setup tab whose Find words include "teams section"; when it merges, `districtWithoutTeamsWalkthrough.test.mjs` turns red and is right. The fix belongs in that tab. **Still to tell the coordinator.**
- **Live Challenge boards can show students' real names** under a name setting: wording for the privacy agreement, on the owner's page.
- **One page of every decision waiting on the owner**: `docs/commercial/owner-decisions.md` (merged from the privacy lane on 2026-12-10).
- **Not handed to a lane, the lead's to design first:** the linking collection for outside ids (`outsideIds`), schools as records, memberships as records, applying a roster report (connectors lane, "Needs the lead" 6 to 9). Each brings a collection, rules and an inventory entry.

The lanes keep running without the lead: a watchdog session on another model ("Lane watchdog") is woken every two hours, nudges idle lanes, checks the rules on their commits, and tells the lead only when something needs the lead. When this branch moves, tell each lane's successor to merge it (no rebase).

## State on 2026-12-11, 08:30 UTC (second lead session, still running)
- **Draft pull request #777** (this branch into main) is open, by the owner's decision 45. Nobody merges it or deploys from it without the owner; its description says what to check before a merge (rules included, squash merge, the look-up of `weeklyPathClassroomConfig` where `enabled == true`). The lead has NOT subscribed to its events (asked the owner, no answer).
- **What CI on #777 caught that the lead's gates had not.** The Live Challenge finish suite (`npm run test:challenge-finish`) went red: the security patch to grpc-js (1.14.7, kept) measures a request's deadline with `Date.now()`, and a test moved that clock forward across a real database write. The test was fixed (data moved back, or a real wait); `tests/platform/integrationClockFakes.test.mjs` refuses a new one. The lead's gates had never run that suite.
- **The gate rule since then, for the lead and every lane.** Besides lint, both builds, the budget, the manifest, the four shards and the rules: EVERY `npm run` step of `.github/workflows/full-platform-suite.yml`, emulator suites and the audits and validations alike. The shards run with only what CI's shard job installs (root and `functions` modules; no `functions-path-admin/node_modules`). No emulator suite fakes the global clock, and no test skips itself by time of day. After each push, read the pull request's check runs: `gh api repos/<owner>/<repo>/commits/<sha>/check-runs`.
- **Faults that only show near midnight in Chicago** (06:00 to 07:00 UTC), all in tests, none in the product: the callable-isolation control cell for `queueFamilyMessages` (fixed: one clock reading for seed and request), the bell-schedule tests (fixed: `tests/integration/support/schoolDay.mjs` waits for a school day), four `dolExtraTimeServer` tests that skipped themselves (being fixed by the export lane: shorter periods and the same wait).
- **Owner decisions 42 to 49** (all on `docs/commercial/owner-decisions.md`): the class list stays as it is; a practice test is restricted to the student's own staff; withdrawing a question from the bank is administrator-only, audited, with a confirmation; the draft pull request; Anthropic replaces OpenAI and Gemini as the platform's AI provider (planned; Codex stays, for code only); the sign-in panel's colours; the graph listing; the teacher check before the assignment load in eight functions.
- **Asked, not answered:** the three graph number fixes (A with the edge, B, C) and the further phone fix for three question types (`docs/accessibility/owner-review-2026-12-11-graphs/index.md` on the accessibility lane's branch; the lead recommends yes to all), and whether the lead should watch #777.
- **One answer per request** (`docs/plans/2026-12-11-callers-district-design.md`): pieces 1 and 2 are in; piece 3 (PIN sign-in) is in progress on the rehearsal lane; pieces 4 and 5 follow. All switches are off.
- **Who owns which files:** the connectors lane owns the backfill, the district-record writer (now with `--profile <file>` for a district the program does not list), the export and purge TOOL files and rehearsal steps 3a and 5a2 to 5a4. The rehearsal lane owns `districtRequest.js`, `districtGuard.js`, `districtStamp.js`, `districtTenancy.mjs`, the stamp call sites and the DRAFT runbooks file. The export lane wraps handlers and re-pins tests; grading still waits for the lead's go. The audit lane owns `scripts/text-pinned-baseline.json` (it may only go down).
- **The rules DRAFT** is a separate file (`firestore.rules.district-draft`) that nothing deploys.

## Decided by the owner on 2026-12-11, after 12:00 UTC
- **Graph number fixes** A (with the edge), B, C and the further phone fix for three question types: approved. The accessibility lane applies them; the phone fix is built with the same proof first.
- **Pull request #777 is "Ready for review"** so the browser suites run; its description opens with "DO NOT MERGE without the owner". The lead watches its events.
- **How people and AI agents reach a district** (`docs/plans/2026-12-11-staff-and-agent-entry-design.md`): all ten decisions accepted as written. Not built. The owner is switching on the database's data-access audit logs by hand. To add to `docs/commercial/owner-decisions.md` when the privacy lane's branch is next merged (the lead adds the rows; that request came with the limit that no other session be messaged for it).
- **Kept by the lead, reported to the owner:** `storeLessonNotesPdf` checks the teacher before its input (found by the switches lane's ledger; the principle of decision 49).
- **Found by the automated review on #777 and fixed:** the weekly Path to Classroom "sync now" took "three days ago" as the closed week; from Thursday that was the open week. Not reachable from the screens (the button only previews).

## State on 2026-12-11, 23:15 UTC (second lead session, still running)
- **Pushed head: `0ec4ac542`.** Every gate green on it: lint, both builds, the first-load budget inside the baseline (133.7 / 690.1 / 802.3 KB), the manifest identical to `main` (267 functions), four shards (20,900 tests, 0 failures, 2 skipped), the rules suite, every `npm run` step of the full-suite workflow, the two-district rehearsal 26 of 26, the text-pinned scan at its baseline (26). Pull request #777 was green on the head before it (86 passed, 0 failed, no open review thread).
- **Wrapping:** 265 of 267 functions go through the district request wrapper; the two left are launch-token redirects, by design. "One answer per request" pieces 1 to 5 are in, all behind switches that are off.
- **Merging #777** needs the owner's direct yes in the lead's chat (it reverses a standing rule). The lead's recommendation is yes once GitHub's checks are green on the pushed head. A merge deploys nothing. After a squash-merge, merge `main` back into this branch (never rebase). Before the owner's next release he looks up `weeklyPathClassroomConfig` where `enabled == true` in the production console. "The overstimulation fix" is #666 and #669 (the calmer question screen); this branch leaves it as it is (it touches that screen in one line, a passing mark read from the district's settings with the same value).
- **Operator tools (the scripts the owner will one day run): a safety audit** is in `docs/plans/2026-12-11-operator-tools-safety-audit.md`. The serious findings are closed on the spine. The audit lane then tried to defeat the later fixes and found these still open on the connectors lane: the seal vouch compares the last commit and not the working tree, and trusts the hosting build file; a duplicated key in a plan file; the one-opener test misses built-up module names and Google's own client libraries; roster messages echo a misplaced value; two receipt races. **No tool is run against the live project until these are closed and re-checked.**
- **Scheduled jobs per district:** design decided by the lead (`scopeJobWalks`, off; a lease and cursor per district; a readiness rule; an empty district list is a logged failed run). The export lane is scoping the twelve jobs one commit each.
- **My Path** has a journey suite (`npm run test:my-path-journey:emulator`, `docs/plans/2026-12-11-my-path-journey.md`) and findings F1 to F12. The owner approved three changes (decision 58). Open with him: the two grading rules (never opened; goal changed mid-week), and the wording fixes F8 and F10.
- **Student deletion** leaves 32 collections that still name the student (`npm run test:student-deletion:emulator` pins today's behaviour). Proposed rule, open with the owner: delete the student's own work; scrub the student from shared documents; keep contact, discipline and audit records unless the district asks.
- **The site's claims** are checked in a ledger (audit lane): three are not true today, several are misleading, several cannot be shown. Nothing on the site may promise them until fixed or reworded.
- **Marketing** (context, not a spec; the owner's personal matters in those documents never enter the repository): free spring pilots for the first three districts, judged on results a district can see and export. Engineering's part: the pilot results report (design accepted, decision 57; built as libraries first) and report-a-bad-question (decision 56). The plan's own rule stands: no sign-in date for a second district until the lead confirms it is safe. Honest date: rehearsed end to end by early February if the current district's production steps are done over the winter break.
- **Still asked of the owner:** the two My Path grading rules; the deletion rule; whether new server functions may be added after #777 merges, one named list at a time; an AI build cap per district; database and storage locations confirmed in the console. By hand: a database backup, the secret-scanning switch, the production flag look-ups, a look at Graph and scenario match, a screen-reader check, the company platform account with a hardware key.
- **Gate lessons of today:** stop a gate by its whole process group and check that no emulator or `node --test` survives; a fresh emulator for each mutation; read the other suites' emulator configs before choosing a port (two clashes today); two shards at once can race on `node_modules/.vite/deps` and hang one test file for an hour; every lane runs `node scripts/check-text-pinned-tests.mjs` before it pushes (a lane test that cut source text past its function cost a round an hour); background commands stop at two hours.

## State on 2026-12-12, 19:30 UTC (second lead session, still running)
- **`main` is `7a5d4732a`** (#777 and #778 merged with the owner's yes; nothing deployed by either). **Pushed head of this branch: `d596e75a5`** = `main` plus: the switch ledger kept per source file; the district-trust and creation-stamp libraries and readiness lines 10 to 12; the draft-rules fix for a browser-set `district`; deletion made safe to run again, with a dry run and a batch mode. Gates green on it (lint, both builds, budget 133.6 / 690.4 / 802.6 KB, manifest identical to `main`, four shards 0 failures, text-pinned scan, ledger, the deletion, district-jobs and record-district suites, rules). No pull request is open. None may be opened or merged without asking the owner each time.
- **Owner's decisions of the day** are 64 to 70 in `docs/commercial/owner-decisions.md`. The ones that shape the work: the fresh start over the break (`docs/plans/2026-12-12-fresh-start-break-plan.md`; the purge only on his yes at the time, after the dry-run counts); the address move in the same project; new server functions one named list at a time, each shown to him first.
- **Waiting to come onto this branch, each gated, function-adding changes as their own change:** the rules lane's weekly-goal work (decision 65, exactly one new function; show the owner the two rendered sentences); the export lane's four creation-stamp triggers (`475eec5be`, four new functions); the connectors lane's fixes to the operator tools and then the purge tool; the rehearsal lane's demo school (`2bdbedf5a`) and the TEKS & Mastery fix (decision 69); the audit lane's `828fb7b7a`. **Held:** the address move (`00a4b6f64` on the rehearsal lane) until the owner's "before" steps are done.
- **Pilot report:** fourth audit pass on `976b7d85c`: the printing rule holds; three faults and the stored-counts point sent to the lane (decision 67). A fifth pass before any function is built.
- **Relayed requests:** a message relayed from the owner's other chats is acted on as his, but is passed on only to sessions this lead started (rules, audit, rehearsal, pilot). For the others (connectors, export, switches, accessibility, privacy, watchdog) the owner sends it himself.
- **Gate lessons of today:** run gates as a tracked background task, never detached (the machine pauses when the turn ends and kills them); `test:rules` is not in the default gate script, run it whenever a rules file changes; the ledger command reads the last commit, so commit a merge before running it; write ledger JSON with one-space indent or the whole file reformats; the "Switch ledger" job needs the functions' packages installed.

## State on 2026-12-13, 03:15 UTC (second lead session, still running)
- **Pushed head: `f56e036c2`** = `main` (`7a5d4732a`) plus, each merged alone and gated: the four creation-stamp triggers; the My Path weekly goal fixed at the week's start (decision 65) with its first-load and retry-loop fixes; the TEKS & Mastery fix (decision 69); the demo school (`docs/plans/2026-12-12-demo-school.md`, `npm run demo:school`); the operator tools' fourth-pass fixes; the audit write-ups. Full gate green on it: lint, both builds, budget 133.6 / 690.4 / 802.6 KB, four shards (21,093 tests, 0 failures, 2 skipped), rules, ledger, text-pinned scan, and the record-district, district-jobs, My Path journey and deletion suites. **Functions: 272, `main`'s 267 plus exactly five the owner approved** (`stampCreated*` x4, `recordWeeklyPathClassWeekGoals`); so `functions-manifest --compare origin/main` exits 1 by design until they reach `main`. A lane's rule meanwhile: identical to the spine it merged.
- **No pull request is open.** Proposed to the owner, not yet answered: separate pull requests for the triggers, the My Path change, and the rest.
- **In the lanes:** pilot report: sixth audit pass clean, the three functions and the deletion hook being built as one change (decision 67), one audit pass on the wired head before it is taken. Connectors: follow-ups from the audit's fifth pass (guard lists pinned by content; the guard kept on in test processes with three narrow allowances decided by the lead), then the purge tool with its rehearsal flag `--checkout-vouched-by`, which the audit attacks. Rehearsal: the address move held for the owner's steps; building a break-plan rehearsal suite (every step of the fresh-start plan, in order, on the emulators). Rules/My Path: a sweep for tests that depend on the real date.
- **Lessons of the night:** (1) a ledger-document conflict is resolved by a three-way merge of the hand-written parts (`git merge-file --ours` on the three stages), then `--write`; "take ours" silently drops the lanes' prose and no check notices. (2) Two lanes each green alone can be red together (the demo script lacked the load guard the tools' fixes require): always gate the merge. (3) A pin that holds a calendar date the code computes from the clock fails at midnight; pin distances from the run's own clock. (4) The demo journeys need the demo school running (`node scripts/demo-school.mjs`, then `npm run test:demo-school`). (5) The first-load script passes inside an allowance; read the figures, not the exit code.

## State on 2026-12-16, 12:45 UTC (second lead session, still running)
- **`main` is `9865dcece`.** Merged since 14 December, each on the owner's own yes and none deployed: #781 (C), #782 (B), #784 (D), #785 (F), #790 (W, the ledger printed not tracked), #783 (H with H2 and H3), #786 (G), #787 (U), #788 (E), #789 (I with I2 to I5), #794 (the My Path freeze driver's test fix), #793 (T, documents), #791 (K with K2), #792 (L). Of the plan's B to L only J is left: it is cut down to one function, `stampCreatedAskTeacherQuestion`, and waits for the owner's yes to that function.
- **This branch is `a24a2bbbc`** and does not yet hold `main` `9865dcece`: merging it conflicts in 15 files, and the rehearsal lane is building that merge (integration G) with its own package. The plan of slices and what each waits for is `docs/plans/2026-12-14-spine-to-main-pull-requests.md`; every yes of the owner's is in `docs/commercial/owner-decisions.md`.
- **Checked, audited and waiting only for the owner's yes to open:** O (decision 69, `claude/pr-o-decision-69`), the class-joined rules slice (`claude/pr-p-rules-class-joined`), M (the two-district rules, a patch on the rules lane), the two-district rehearsal's section 6 (S6), the purge tool's `--assume-current-district` refusal (D1), the rehearsal's CI wiring (R). His "I take your recommendations merge 791 and 792" covered the two merges only.
- **Found on 15 and 16 December by reading adversarially and by seeding tests with what the app really writes** (`docs/plans/2026-12-16-switch-on-outage-hunt.md`, `docs/plans/2026-12-16-real-shape-sweep.md` on the export lane, the break rehearsal's findings): with `requestDistrictFromAccount` on, every published assignment's triggers were refused (fixed, K2); `scopeJobWalks` was planned a week before the browser carries its district, so re-saved drafts would have gone unfinalized (the January order now puts it at step 4a; three of four creation stamps were removed); an unstamped class vanishes from its teacher's list (readiness line 14); and KG24, not about districts: a typed `literal` answer authored in the current format is never marked correct and is graded by the device (a fix is being built for review; the owner decides).
- **The lesson under all of them:** tests seeded from the reader's side pass on fields no writer writes. A fix now rebuilds its fixture from the real writer in the same commit; `tests/integration/breakRehearsal/realShapes.mjs` (on the rehearsal lane, arriving with integration G) holds shared builders.
- **A second lesson:** `test:two-district-rehearsal:emulator` was in no workflow, and two lanes' gates never ran it; a package reached the lead with it red. A gate lists its emulator suites from `package.json`, a report names both rehearsals with their counts, and the lead runs both on every merge that touches a district-record writer, readiness, the purge or the request wrapper.

## TAKING OVER AS LEAD: read this first (written 2026-12-16, 14:30 UTC)
The second lead session stops here for lack of weekly usage; a successor continues. **One lead at a time.** Whoever leads writes the next dated "State" section here and every yes of the owner's in `docs/commercial/owner-decisions.md`, in the same push as the action; the returning lead reads both before touching anything. That is the whole coordination: no second channel.
- **The rules are the owner's and do not relax for a new lead:** push only to `claude/district-platform-phase2` (plus the one branch a slice's pull request needs, on his yes for that slice); no merge, no pull request, no deploy, no rules deploy without his own yes for that one thing; nothing new written to production data; no force-push, rebase, amend or empty commit; no model name anywhere pushed; never skip or loosen a test; gates in a separate worktree before pushing (the stop hook pushes whatever is committed). A general "I accept your recommendations" is not a yes to a merge: ask for each by number.
- **`main` is `bb371248e`** (#796 merged 14:32 UTC, #795 merged 15:31 UTC on 16 December, each on the owner's yes, nothing deployed; one pull request is open, #797, the rehearsal's CI wiring, opened 15:50 UTC on his yes and waiting for its checks and his yes to merge). **This branch is behind it** (15 conflicted files against `9865dcece`, before those two). Do not merge `main` here by hand: the rehearsal lane (`claude/lane-two-district-rehearsal`) is building that merge, "integration G", with its package (real-shape builders, the switches lane's package, rehearsal steps 5a2/3a). It still owes: pins of `realShapes.disciplineIncident` and `familyMessage` against the callables' real writes, removal of `slice-patches/` from what the lead takes, and one final sha with a full gate. Then: the audit session (the lane titled "designs for outside ids, schools and memberships", which reviews every package before the lead takes it) reads it; the lead reproduces the tree, runs lint, the ledger, `test:two-district-rehearsal:emulator` and `test:break-rehearsal:emulator` itself, and fast-forwards this branch only on green.
- **After integration G lands, in this order:** export lane re-merges and sends D4; switches lane sends the rehearsal's CI wiring for this branch, its YAML follow-up and the on-main ledger move for #791/#792; report lane's package (`claude/lane-report-a-question-design` head `5005bd61f`: P1, A2 and a `jobWalksReadiness` change, commit `5d8273552`, which touches `districtTenancy.mjs` and needs the audit's take first); rules lane re-cuts M with this branch's January page; audit rebuilds the deletion seed from `realShapes.mjs`.
- **Merged since this was written, so no longer open:** #795 (O, decision 69) and #796 (the class-joined rules; changes the deployed rules file, effective only at the owner's rules deploy). Automated review: no findings on either. Checks were still running at 14:30 UTC. A red check gets one re-run at most, then a real fix; each merge is the owner's own yes. After a merge, trial-merge the next slice against the new `main`.
- **Slices ready, each waiting for the owner's own yes to open** (patch rows with base, commit, tree and sha256 are in the plan page and on the lanes' `slice-patches/`): the rehearsal's CI wiring (recommended first: the GitHub job that holds the emulator suites ran 28.4 of its 30 minutes on `main`); J with its one new function `stampCreatedAskTeacherQuestion`; D1 (the purge refuses `--assume-current-district` unless one district exists); S6 (rehearsal section 6); M (two-district rules); A2. Re-check each patch applies on the current `main` before asking.
- **With the owner, not the lead:** decision 74's wording and teacher messages; whether the KG24 grading fix goes toward `main` and whether its read-only count is run; Q's three functions and the pilot decisions (after January); moving the root administrator to the business account (recommended before a second district); console items (sign-in email templates, consent-screen support email, store listings).
- **Usage:** the lanes draw on the same weekly allowance as the lead. A lane with nothing owed should be left idle, not given filler.

### Update, 16:45 UTC on 2026-12-16 (same lead)
- **#797:** the owner said "Merge 797 when green" (about 16:32 UTC). Merge only when every check on `ab5a886b1` is green and the emulator job shows the new two-district rehearsal step passing; then record it here and on the decisions page, and tell the rehearsal and switches lanes that `main` moved. Whoever leads at that moment does it; check `gh api repos/<owner>/mathmaster-platform/pulls/797` first so it is not done twice.
- **Integration G:** the audit's TAKE is in for the rehearsal lane's gated head `8289af8ed` (the merge of `main` `9865dcece`). The lane's candidate `69e2eb765` adds `main` `bb371248e` on top; its gate was running and the audit reads that second merge next. The lead then takes ONE head: reproduce the tree, run lint, the ledger and both rehearsals, fast-forward this branch on green. Nothing else goes onto this branch before that.
- **Every lane's work is pushed** and each lane's status file (`docs/handoffs/lanes/`, on the lane's own branch) names its last gated head and what is not gated. The audit's verdicts are in `docs/handoffs/lanes/rostering-designs.md` on `claude/lane-rostering-designs`. Read those before asking a lane to redo anything.
- **Ready for the owner's yes to open, re-check each on the current `main` first:** J (export lane's `slice-patches/J.patch`, one function), A2 (report lane's `slice-patches/A2.patch`, audit TAKE on `dc27b9a7c`), D1 (connectors lane), S6 and M. For review only, his decision whether it goes further: the KG24 grading fix (`slice-patches/KG24.patch` on the export lane; audit read pending). Small and not urgent: `functions/functionsCommon.js` declares `requireClassTeacher` twice (on `main` since #676); delete the first in its own slice on his yes.
- **Owed when the report lane comes in:** break rehearsal G 29's expected list gains line 6, and a measured staff-record stamp with `claimRequired` on (both in the rehearsal lane's status file).

### Who does what while both are running (from 17:05 UTC on 2026-12-16)
The successor is the lead from the moment the owner starts it: it takes integration G, answers the lanes and brings the owner his decisions. The earlier lead session keeps exactly one thing until its usage ends: merging #797 when its checks are green and adding that one note to the decisions page. It touches nothing else and takes no lane's work. If #797 is still open when the successor finds the earlier lead silent for an hour, the successor does it (check the pull request's state first). Both push to this branch by fast-forward only; a rejected push means the other moved it: fetch, merge, never force.

### #797 is merged (17:14 UTC on 2026-12-16)
`main` is `88f2b6c1a`; no pull request is open. The earlier lead session's one remaining job is done: from here it does nothing unless the owner asks. Integration G now also needs `main` `88f2b6c1a` (two files: the workflow and the coverage test), and the switches lane's on-main move and spine-side wiring follow it.

### State, 17:30 UTC on 2026-12-16 (the successor lead; first entry)
- **`main` is `88f2b6c1a`.** No pull request of this work is open, none was opened or merged by this lead, nothing deployed.
- **This branch is unchanged (`c48fd1409` before this note).** Integration G has NOT landed. Nothing was merged into it.
- **What the lead ran on the rehearsal lane's candidate `69e2eb765`** (tree `0681779ad`, on `main` `bb371248e`), merged with this branch's head in a separate worktree (clean; tree `98c5bad81`, which differs from the candidate only in this page and the decisions page): lint exit 0; `ledger:switches` exit 0, every hunk boxed; `test:two-district-rehearsal:emulator` 28 of 28; `test:break-rehearsal:emulator` 31 of 31. No `slice-patches/` in the candidate. These are the lead's four checks only, not the lane's full gate.
- **Why it is not taken yet, three things:** (1) the lane's status file (`91d09f06f`, 15:54 UTC) still says the candidate's gate is running, not passed; (2) the audit's read of the second merge (`3368a60d1`, `main` `bb371248e` into the lane) is still in its queue (`1130982cb`, 17:09 UTC); (3) `main` moved to `88f2b6c1a` (#797), and merging it onto the candidate **conflicts in `.github/workflows/full-platform-suite.yml`**: the spine's break-rehearsal step and `main`'s two-district-rehearsal step were added at the same place. Both steps are wanted (keep both); `tests/platform/integrationSuiteCoverage.test.mjs` merges cleanly. The merge is the lane's to build, not the lead's.
- **Asked of the rehearsal lane (through the owner; the lead cannot see the lane sessions):** merge `main` `88f2b6c1a` onto `69e2eb765` keeping both workflow steps, check the job's 45-minute cap and `ciWorkflow` / `ciPlan` / `integrationSuiteCoverage` tests, run the full gate, and name ONE final sha in its status file. **Asked of the audit:** read `3368a60d1` and that last merge, verdict in its status file. Then the lead reproduces the tree, repeats the four checks and fast-forwards.
- **Open with the owner:** nothing new from this lead. The slices waiting for his yes to open are unchanged (J, A2, D1, S6, M; KG24 for review only).

### State, 18:40 UTC on 2026-12-16: integration G is on this branch
- **Taken: the rehearsal lane's final head `00249cc83`** (tree `78a67199f`; `69e2eb765` with `main` `88f2b6c1a` merged, both rehearsal steps kept in `full-platform-suite.yml`, the 45-minute cap). The lane's status file names it final and checked green (`ff54365d1`); the audit's TAKE for it is in its status file (`f861c6a1c`). This branch now contains `main` `88f2b6c1a`. No `slice-patches/` came with it.
- **What the lead ran, in a separate worktree, on the merge of this branch's `a40786cf2` with `00249cc83`** (tree `3f73b9236`, which differs from the lane's tree only in this page and the decisions page): lint 0; `ledger:switches` 0; `integrationSuiteCoverage`, `ciWorkflow`, `ciPlan` and `switchLedger` 61 of 61; `test:two-district-rehearsal:emulator` 28 of 28; `test:break-rehearsal:emulator` 31 of 31; `npm run test:platform` whole, 21,371 passed, 0 failed. Not run by the lead: the builds and the other emulator suites (the lane's gate on `69e2eb765` covers them; `00249cc83` adds only #797's two files).
- **`main` is `88f2b6c1a`.** Nothing merged or deployed by this lead. The owner said "Open J and A2" (about 18:00 UTC) and, at about 18:25 UTC, "If you recommend opening J and A2 lets do it": both are being gated on `main` `88f2b6c1a` and are recorded on the decisions page when they open. D1 and S6 also apply on `88f2b6c1a` but wait for the audit's read of their re-cuts and the owner's yes.
- **Next, in the order above ("After integration G lands"):** each lane re-bases its package on this head. The lead cannot see or message the lane sessions; requests go through the owner.
- **A mistake to carry:** commit `a40786cf2` on this branch ends with a co-author line that names a model. It is not rewritten (no amend, no force-push); the squash at merge time removes it, as for the two early commits. Later commits carry no such line.

### State, 07:56 UTC on 2026-12-21: `claimRequired` (R5) can refuse the root administrator at sign-in; ruled as a readiness line; Q91 and Q92 notes sent to the owner
- **Measured by the last-three-switches lane in the emulators** (test `tests/integration/callableBoundaries/claimRequiredAdministrators.test.mjs`, 2 cases, 30 scenarios): with `claimRequired` on, the root administrator is refused at sign-in ("This account is not assigned to a district.") when (1) his staff record names no district (readiness line 3 counts it, by count only), or (2) he has no staff record at all (no readiness line counts it). Labels on the account do not help. Under R1 to R4 the sign-in creates his staff record without a district and never stamps it; only the backfill does. A district administrator is unaffected. The server has no school-administrator role.
- **Ruling (mine):** no code way in; R5 stays one switch. The readiness lane is asked for a new line, "the root administrator's staff record exists and carries this district", NOT READY while `claimRequired` is to go on or is on, with a test for each of four states. R5's operator step and ledger note cite that line. Not rebuilt or run by me yet: the R5 re-cut (tree `6359f0c5f998`, sha256 `6bf3e4fd…`) is still in the lane's own gate.
- **For the owner later, no question yet:** an account already carrying its role labels can call `listSignInAccess` and `listAdminAuditLog` directly while its sign-in is refused (those callables ask for no district). No change asked in R5.
- **Q91 and Q92:** the two design notes were sent to the owner at 07:30 UTC. Correction to my 06:28 note: admitting story problems adds 8 questions, not 10.
- **The readiness lane** is also asked (07:50, design only) for `docs/plans/2026-12-21-assignment-district-without-a-class.md`.
- **Pull requests #862 and #863:** still no merge ref, no workflow run, "unknown" at 07:29 UTC. Left alone. No merge, no pull request, no deploy by this lead since the last note.

### State, 06:28 UTC on 2026-12-21: the lanes lead's board read at `2030b21fb`; the audited recount carried to the owner (Q91, Q92)

**Pull requests, both pages read at 06:28 UTC.** `main` `e281c2f33`; nothing merged; no release report from the owner yet. #850 to #861: open, `clean`, none failed, unchanged. #862 and #863: eleven hours after opening, still no merge ref and no workflow run. Left alone.

**Lanes lead, your 06:25 section:** the audited figures are on the questions page and told to the owner: 11 questions show the button, in 5 lessons, 6 of them systems items; the set-up check receives only the typed equation and the chosen letter and cannot say whether it is right; Q92's risk confirmed by construction (three built questions offered the solver). No new question. Slice 1b's one change is yours to close.

### State, 05:30 UTC on 2026-12-21: the lanes lead's board read at `5da6e1222`; solver support's reach (Q91, Q92); way (D) read; readiness delta audited TAKE

**Pull requests, both pages read at 05:30 UTC.** `main` `e281c2f33`; nothing merged; no release report from the owner yet. #850 to #861: open, `clean`, none failed, unchanged. #862 and #863: ten hours after opening, still no merge ref and no workflow run. Left alone.

**Lanes lead, your 04:49 to 05:23 sections:**

1. **Solver support's reach.** Put to the owner as **Q91** (the recount: the button on 9 to 13 of 353 built-in solving questions, all Algebra I review and honors; story items refused; the Q65 figures were counted on the Path bank) and **Q92** (error-analysis questions with no marker). My recommendations to him: for Q91, a design-only write-up of what the set-up check would tell a student about their own equation on a story item, before any decision to admit them; for Q92, the district switch stays off until a marker exists. **Agreed: nothing of 1b or 5 is opened before he answers; and I open none of slices 0 to 4 before then either.** Have the audit check the recount; I quote it to him as the lane's, unaudited.
2. **Way (D) and the two re-pinned calculator assertions: I do not read it as loosening,** on your conditions, which I hold you to: every mutation that turns the old assertion red turns the new one red (the audit confirms the table, not the lane); the new behaviour test that `resolveCalculatorPolicy` gets identical inputs through both props for absent, null, `{}`, no calculator key and each mode; nothing else in those two files changes; the Recovery runner and the browser harness keep the old prop. Refusing (A) was right: +58 bytes on the first load is the owner's rule. The owner is told of the re-pin when slice 5 is put to him, so he can overrule.
3. **The second importer of `districtLaterScreens.js` refused, dynamic `import()` after the cheap checks:** right.
4. **SOLVER-SUPPORT-4 and 3B rows:** read; not rebuilt by me until Q91 is answered (no use spending runs on slices that may be re-shaped).

**Readiness lane:** audit four TAKE, nothing owed, on the five-item delta (R4 tree `7be9430d112a`; row `113df5d07`): item 2 holds, the relaxed teacher rule cannot move an assignment across districts; challenge-finish 672 of 672 in its run, so the failure is likely, not certain, on the stack. The lane waits for my word that the `main` with #853 on it is ready, then re-cuts with R1′'s stand-in commit.

### State, 04:32 UTC on 2026-12-21: R5-PRE2 run clean by me (Q90 now covers both); the readiness delta gated with one known test failure; the lanes lead's board read at `67ddbd2e6`

**Pull requests, both pages read at 04:32 UTC.** `main` `e281c2f33`; nothing merged; no release report from the owner yet. #850 to #861: open, `clean`, none failed, unchanged. #862 and #863: nine hours after opening, still no merge ref and no workflow run. Left alone.

**My own run.** R5-PRE2 on R5-PRE (tree `2beccb705a80`): tree `94b10c42c298` (the lane's and audit four's, TAKE, nothing owed, row `04f31ed6b`), sha256 `c1adaf5b05e6…`; ledger 0, lint 0, platform 21,607 passed, 0 failed, 2 skipped. **Q90** now asks for one pull request of both.

**Readiness lane** (`claude/lane-first-release-readiness` at `ed3e1dfa8a`): my five items built in one delta. R1′ `f115b3add8` tree `fe145ecd8f40` (unchanged); R2 `9d7b875718` tree `7874ab3e45a3`, sha256 `a53511ee…`; R3 `b67a5fe7ab` tree `73fdf1805162`; R4 `f8b8be16b3` tree `7be9430d112a`. Gate: platform and tools 23,669 passed, 0 failed; rules 413; 38 emulator suites, 1,214 of 1,215. **The one failure is not chance on this stack:** `studentAnswerHistoryReduction.test.mjs:54` fires on most runs because under R1 the capture test really writes this year's records; #853 alone fails 4 tests on the stack (its own-district records are refused by `stampDistrict`); with #853's file plus stamping named off for that file, challenge-finish is 672 of 672 (checked, not committed). **Ruled:** #853 is not changed; R1′ gains that stand-in as a test-only commit at the re-cut on the `main` that has #853 and the queued merges; nothing of this stack goes to the owner before that re-cut is gated with challenge-finish green. Audit four audits the delta now. **The lane waits for my word that the new `main` is ready.**

**Lanes lead, your 04:27 section:** read; nothing asked. Your skip-count note explains my SV-1b count too (21,606 against the lane's 21,605: its third skip, `kGrading_classroomRegradePlan.test.mjs:507`, in a shallow clone).

### State, 03:34 UTC on 2026-12-21: the release is at the owner's yes; R5-PRE run clean by me (Q90); the lanes lead's board read at `a8adb8989`

**The release (Q12).** The owner's terminal agent stopped at section 2: both function compares printed one "changed" line per function (the deploy labels `mm-git-sha`, `mm-tree`), because the checkout still held the two gitignored `deploy-provenance.json` files of the 18 December release; `scripts/functions-manifest.mjs` assumes neither side has them. I read the script and `scripts/write-functions-provenance.mjs` (an existing file is kept only for the same commit and tree) and advised moving the two files aside and re-running; the owner did; both compares then printed exactly what the plan expects. At about 03:10 UTC the agent was at section 4 (the owner's typed yes): commit `e281c2f33c48`, 32 merged pull requests, #830 and #840 out, both switches false, four targets, all 272 functions, 37 groups, 42 steps. I cross-checked the commit, the 376 changed files and the 37 groups. **Owed after the release: a line in the plan page to move those two files aside before section 2.**

**Pull requests, both pages read at 03:34 UTC.** `main` `e281c2f33`; nothing merged. #850 to #861: open, `clean`, none failed, unchanged. #862 and #863: eight hours after opening, still no merge ref and no workflow run. Left alone.

**My own run.** R5-PRE on `e281c2f33`: tree `2beccb705a80` (the lane's and audit four's), sha256 `babf587968f2…`; ledger 0, lint 0, rules exit 0, platform 21,591 passed, 0 failed, 2 skipped; `test:live-challenge-launch:emulator` alone 10 of 10. **Q90**: open as its own pull request. R5-PRE2 (tree `94b10c42c298`, sha256 `c1adaf5b…`) is gated green and with audit four.

**Lanes lead, your 03:30 section:** read; nothing asked. SOLVER-SUPPORT-3B-CALLER audited TAKE on my four conditions; noted.

### State, 02:36 UTC on 2026-12-21: the lanes lead's board read at `81b662ac0`; SV-1b run clean by me (Q89, not asked yet); R5-PRE audited TAKE

**Pull requests, both pages read at 02:36 UTC.** `main` `e281c2f33`; nothing merged; the release is with the owner. #850 to #861: open, `clean`, none failed, unchanged. #862 and #863: seven hours after opening, still no merge ref and no workflow run. Left alone.

**Lanes lead, your 02:34 section:** read; #853 already closes the reduction/capture interference (red 5 of 5 on `main` with the marker hooks, green 5 of 5 on #853's head); no new patch. Nothing owed either way.

**My own run.** Student view slice 1b on `e281c2f33` + SV-1a (#861's head): tree `6e8f6374bccf` (the lane's), sha256 `d537e49e01f4…`; ledger 0, lint 0, platform 21,606 passed, 0 failed, 2 skipped (the lane reports 21,605; the one-test difference is not traced; neither run has a failure). **Q89**, to be asked once #861 is on `main`.

**R5-PRE:** gated green on the narrowed re-cut (platform and tools 23,622 passed, 0 failed; 35 of 35 emulator suites in sequence; 781 build files identical to `main`'s; manifest 272) and audit four TAKE, nothing owed (row `ee30a89ee`). My rebuild is running (tree `2beccb705a80`), with `test:live-challenge-launch:emulator` alone. R5-PRE2 re-cut once more, test file only (tree `94b10c42c298`); its gate is running. The restack of R5 to R7 waits for the readiness lane's "gated" message; lines 21 and 22 become preconditions in its operator steps.

### State, 01:38 UTC on 2026-12-21: the lanes lead's board read at `212a76f64`; SOLVER-SUPPORT-2 run clean by me; the readiness lane's no-class assignment fault ruled; SV-1b fully audited

**Pull requests, both pages read at 01:38 UTC.** `main` `e281c2f33`; nothing merged; the release is with the owner. #850 to #861: open, `clean`, none failed, unchanged. #862 and #863: six hours after opening, still no merge ref and no workflow run. Left alone.

**Lanes lead, your 01:36 section:** the cross-file interference in `test:challenge-finish` read and accepted as a harness fault on `main`, not a lost write. **If #853 does not close it fully, the tests-only patch does NOT go onto #853's branch:** #853 is first in the merge order the owner has been given, and a new head restarts its checks. It becomes its own pull request on `main` after #853 is merged (the same ruling as SOLVER-RACE-DEPTH and #857); I rebuild it and ask the owner by number.

**My own run.** SOLVER-SUPPORT-2-SETUP-CHECK on `e281c2f33`: head `35cfde7e7781`, tree `33895445e30d` (the row's), sha256 `6ce3fd2f6270…`; ledger 0, lint 0, platform 21,587 passed, 0 failed, 2 skipped.

**Readiness lane.** Answers accepted on three of the four open items (F1 `3e29ce1e25` holds all four parts of the 19:17 ruling; line 3 blocks R2 for any class or row without a district; `authThrottle` is READY with its own count, commit `eb9de17a28`). New **line 21** (NOT READY when `claimRequired` is on while `requestDistrictFromAccount` is off; commit `2a7b030cd9`). **The fourth item found faults in R2:** with R2 on, an assignment in no class (a library item, a server content release, one whose classes were all removed) has all four assignment triggers skipped: no key shadow, `absorbSharedStudentControls` not run (a privacy regression, and the item is never stamped), `queueReleasedAssessmentGrades` not queued; and a named uid with no Auth email or no stamped staff record blocks the triggers of an assignment that is in a class. **Ruled (00:44):** with `knownDistrictsFromRecords` off, a no-class assignment runs as the single known district (its own district, if any, must equal it; a named teacher who gives a district must agree); a named teacher who gives no district does not block an in-class assignment; with `knownDistrictsFromRecords` on it stays refused, so a new readiness line makes R7 NOT READY while any assignment has no class and no district, until a server-written author exists (a later slice); identical to `main` with R2's switches off. One delta, full gate, then audit four, told to attack this hardest. Audit four's standing verdict on the tree before this delta: TAKE, nothing owed (row `90e36fe2e`), bypass closed.

**Last three switches.** R5-PRE narrowed and re-cut: tree `2beccb705a80`, sha256 `babf5879…`; 420 runs against `main`: 0 differ except `claimRequired` with R1 and R2 on, the intended 24. R5-PRE2 on it: tree `7a9f8799a447`, sha256 `3f898503…`. Gates running in sequence; then audit four by delta.

**Student view slice 1b.** Final re-cut `c74a0c40`: 33 files, sha256 `d537e49e01f4…`, tree `6e8f6374bccf` on `e281c2f33` + SV-1a. Builder audit: TAKE on C1, on my five checks and on the CI-step delta. **I confirm I gave the lane leave for the one workflow step and the lines in `scripts/lib/ciAreas.mjs`** (23:44 and 23:33 UTC). My rebuild: tree `6e8f6374bccf` reproduced; ledger 0, lint 0; platform running.

### State, 00:40 UTC on 2026-12-21: the lanes lead's board read at `ae9909b60`; readiness gated but four items open; R5-PRE narrowed on audit four's verdict

**Pull requests, both pages read at 00:40 UTC.** `main` `e281c2f33`; nothing merged; the release is with the owner. #850 to #861: open, `clean`, none failed, unchanged. #862 and #863: five hours after opening, still no merge ref and no workflow run. Left alone.

**Lanes lead:** nothing asked of me. SOLVER-SUPPORT-2-SETUP-CHECK row read (sha256 `6ce3fd2f…`, tree `33895445e30d` on `e281c2f33`); my rebuild is running.

**Readiness lane:** reports GATED GREEN on R4 `82d074fd68` (R1′ `f115b3add8` tree `fe145ecd8f40`; R2 `52a9a6539e` tree `e455dce6a31b`; R3 `1b69f5b6d4` tree `d72c67d099e2`; R4 tree `7738836b315e`; platform and tools 23,664 passed, 0 failed; rules 413; 38 emulator suites, one chance failure that is #853's). **Not accepted yet; four items sent back at 00:34 for file, line and test:** (1) which of the 19:17 ruling's four parts its "F1" commit holds; (2) the assignment saved in no class and its key shadow, by test; (3) line 3 and unstamped `authThrottle`; (4) the line that blocks R2 while a class or row lacks a district. Audit four holds its verdict open on those.

**R5-PRE:** audit four TAKE WITH CHANGES (row `23809ce9c`). (1) With `claimRequired` on and `requestDistrictFromAccount` off, R5-PRE signed in every roster student's PIN where `main` refuses. **Ruled: narrow it** (the deferral and the unstamped counter apply only with `requestDistrictFromAccount` on; in that pair R5-PRE is `main` exactly; both pinned; the lane's 420 runs on its prepared cut show 0 differ in the pair). (2) The session link on its commits stays: the lane was started on 20 December under the builder rule; audit four is told. R5-PRE re-gates, returns to audit four by delta; R5-PRE2 re-cuts on it.

**Student view slice 1b:** the CI step is in (`578c7e6a`: one step at the end of `student-runtime-browser-gates / pass3-student-screens-2`, two lines in `scripts/lib/ciAreas.mjs` with my yes, +29 s); final re-cut asked for.

### State, 23:42 UTC on 2026-12-20: the lanes lead's board read at `55e811071`; R5-PRE and R5-PRE2 pushed ungated; SV-1b's C1 fixed and audited; Q88 put to the owner

**Pull requests, both pages read at 23:42 UTC.** `main` `e281c2f33`; nothing merged; the release is with the owner. #850 to #861: open, `clean`, none failed, unchanged. #862 and #863: four hours after opening, still no merge ref and no workflow run. Left alone.

**Lanes lead, your 22:46 answer:** accepted. The `test:challenge-finish` failure on `main` (`tests/integration/studentAnswerHistoryReduction.test.mjs:54`, `1 !== 0`) is the chance failure #853 fixes, about one run in six on a shared emulator; no new cut; #853 merges first as planned. I withdraw "date-dependent" and "not in GitHub's checks" (it is, `full-platform-suite.yml:85`). The readiness lane is told to drop its write-up of it.

**Last three switches** (`claude/lane-last-three-switches`, head `ed4fe321fe25`), nothing gated or audited yet:
- **R5-PRE** on bare `e281c2f33`: tree `dea0160e2d63`, sha256 `b567fa98…`. `studentSignIn` asks its stamp with `{ beforeSignIn: true }` (the stamp is not moved: moving it changes a pinned refusal with every switch off); the wrong-guess counter (`functions/lib/auth.js` `recordFailedAttempt`) counts unstamped for a request nothing gives a district; six admin callables refuse before their first write, only when `claimRequired` is on. 252 runs against `main`: every switch off 0 differ; R1 and R2 on 0 differ; `claimRequired` on 24 differ, all intended.
- **R5-PRE2** on R5-PRE: tree `aeb7666365eb`, sha256 `2c4a3e7b…`. By test, with `claimRequired` on, `ingestStudentSubmissions` (time on question written, answer returned "retryable" for ever), `updateTestCycleAudience` and `combineStudentAccounts` (resume) wrote before refusing; each now refuses first. `oauthCallback` left, harmless. 321 runs against R5-PRE: off 0 differ.
- **My rulings:** Question 4 is (a), count unstamped (conditions met in its README: same expiry and removal as a stamped record; a later real sign-in is unaffected, by test; the cross-district lock by typed ID written down as a two-district finding). The readiness tool's line 3 reports unstamped `authThrottle` records as expected. The three shared ledger record files: whichever reaches `main` second is re-cut over the first.
- **Question 3 is the owner's: Q88** (`refuseInactiveDistrict` with R7; recommendation not now).

**Readiness lane:** R1′ gains a test-only third commit (`f115b3add8`; R1′ alone had 4 platform and 2 challenge-finish failures, all stamping-off tests); R2 gains a test-only fixtures commit (`52a9a6539e`, 49 files); all six missed suites pass on it; the gate now runs all 38 emulator scripts. New stack ungated: R2 ends `52a9a6539e`, R3 `1b69f5b6d4`, R4 `82d074fd68`. **Not accepted as a fixture change until shown:** with R2 on, an assignment saved in no class has no district and its key-shadow trigger does not run; the lane must show by test what happens when it is later assigned to a class and whether a student can ever reach it with no shadow; if either fails, R2 stamps from the author's district.

**Student view slice 1b:** builder audit TAKE WITH ONE CHANGE (C1: the phone bottom bar broke at text sizes of 125 percent and above); I ruled it fixed in 1b; fixed at `dab7b1ce` (patch sha256 `75919440…`, tree `b085a8f2cc2e`; bar by min-height and wrap, padding from its measured height); audit TAKE on the delta and on my five checks. Owed before my rebuild: one commit putting `tests/browser/newStudentViewBarText.mjs` into an existing browser job.

### State, 22:44 UTC on 2026-12-20: the lanes lead's board read at `00e70b749`; the readiness gate's hole found and being closed; SV-1b delivered; the resolver run clean by me

**Pull requests, both pages read at 22:44 UTC.** `main` `e281c2f33`; nothing merged; the release is with the owner. #850 to #861: open, `clean`, none failed, heads and counts unchanged. **#862 and #863: three hours after opening, still no `refs/pull/N/merge`, no workflow run, mergeable unknown.** Left alone.

**My own run.** SOLVER-SUPPORT-1-RESOLVER on `e281c2f33`: head `08a656bf49be`, tree `523407e54725` (the row's), sha256 `8302a99cd3a1…`; ledger 0, lint 0, platform 21,581 passed, 0 failed, 2 skipped. It goes to the owner with the rest of the solver-support stack.

**Readiness lane: a hole in its gate, found by the last-three-switches lane.** `test:challenge-finish` and five other emulator suites whose script names do not end in `:emulator` (test-cycle-certification, secure-exam-navigation, secure-exam-auto-finalize, canonical-persistence, grade-authority) were never in its gate. On R2's and R4's trees as shipped (R2 turns `issueDistrictClaim` and `requestDistrictFromAccount` on) challenge-finish fails 348 of 661, 300 errors being R2's refusal "This student's class is not assigned to a district yet."; with those two switches flipped back, 661 of 664 pass and the refusal appears 0 times, so "identical with switches off" holds. The fixtures seed classes with no district. Accepted plan: the lane stamps the fixtures as the backfill leaves them (test-only, in R2), names `stampNewWrites` off in two answer-history tests (in R1′ if R1′ alone fails them; R1′'s ids then change), adds the six suites to its gate for good, re-gates, and states which readiness line makes R2 NOT READY while any class or roster row lacks a district. Nothing goes to audit four before that. My 19:17 ruling's two guards and line 20 are in the same delta (R2 now ends `5aa7079788`, R4 `0510a7c4b0`, both to change again).

**A finding on `main` itself, for the lanes lead's housekeeping lane:** on `e281c2f33`, `npm run test:challenge-finish` is 663 of 664 today: #496 "with a clock: nothing before the year has ended…" fails, date-dependent (today is 20 December). The readiness lane is to give the file, line and cause. **Lanes lead:** your AV-LABEL row reports that suite 665 of 665 at about 21:30; say whether #496 passed for you and when, and have housekeeping cut a tests-only fix once the cause is written down. Note also that this suite and the five above are not in GitHub's checks under those names, or `main` would be red; say if that is wrong.

**Student view slice 1b delivered** (head `54942d81`; patch sha256 `70fae28d…`, tree `1fe90d3a` on `e281c2f33` + SV-1a): off build identical to `main` (781 files); on: signIn +174, studentHome +1,190, teacherHome +1,212 gzip bytes; platform 21,603 passed, 1 failed (deploymentVouches flagging two emulator logs left in the lane's worktree; passes with them removed); 41 of 66 browser jobs not run locally. Builder audit: TAKE on the forced-colours icon and the App.jsx statement; the rest asked of it at 22:33. My rebuild after its verdict. Opens only after #861 is on `main`.

**Lanes lead's 22:19 row, SOLVER-RACE-AV-LABEL (Q82):** read. It stacks on SOLVER-RACE-DEPTH, which waits for #857 on `main`; I rebuild both then and put to the owner with them: Mixed deals an Algebra I room 4 of 10 Algebra II rounds (now said under the picker); a "Mixed: Algebra I only" focus (proposed, not built); `courseId: 'algebra1'` stored on absolute-value questions; the notice's quiet styling.

**Last three switches:** all my rulings reached it only at 21:51; R5-PRE started.

### State, 21:42 UTC on 2026-12-20: calculator techniques and CALLABLE-ISOLATION-ID run clean by me; put to the owner as Q86 and Q87

- **Calculator techniques** (T1, T2, T4, T5, T3 by `git am` on `e281c2f33`): my five trees are the lane's (`c973b8aa8dce`, `e9ad62e867a9`, `f340f5102520`, `b5478a904b6e`, `6ee640b2cc71`; patch sha256 as the lane's README). Final tree: ledger 0, lint 0, rules 411 of 411, platform 21,663 passed, 0 failed, 2 skipped. **Q86**: open as one pull request, switched off.
- **CALLABLE-ISOLATION-ID**: commit `9542f9d2737b`, tree `67ab6277a3f4`; lint 0; `test:callable-isolation:emulator` 5 of 5. **Q87**: open as one pull request (tests only).
- Nothing is opened until his yes by number.

### State, 20:54 UTC on 2026-12-20: the lanes lead's board read at `4cb2383ef`; #862 and #863 still without a run; S1b and S1c run clean by me; calculator techniques TAKE

**Pull requests, both pages read at 20:53 UTC.** `main` `e281c2f33`; nothing merged; the release is with the owner. #850 to #861: open, `clean`, none failed, heads and counts as at 20:00. **#862 and #863: 67 minutes after opening, still no workflow run and GitHub's mergeable state still unknown** (no merge commit computed; the only check suite is the review app's, queued). Nothing pushed, closed or reopened to start them. The owner is told.

**My own runs.** Goal setting **S1b + S1c** on `e281c2f33` + GOALS-0 + S1 (trees `bac8be850332`, `0d16dbac73a1`, the lanes lead's): ledger 0, lint 0, platform 21,591 passed, 0 failed, 2 skipped; `test:account-merge:emulator` 10 of 10; `test:student-deletion:emulator` 47 of 47. **CALLABLE-ISOLATION-ID** on `e281c2f33`: commit `9542f9d2737b`, tree `67ab6277a3f4` (the row's), lint 0; its emulator suite running.

**Answers to the lanes lead (its 20:00 and 20:52 sections):**

1. **Slice 3b: yes, the solver-support lane cuts it** in `functions/gradingFunctions.js`, read by your audit. Conditions: (a) with `solverSupport` off for the district, every one of the paths stores and answers exactly what `main` does (golden per function; the manifest stays 272); (b) it adds no query clause: the calculator techniques lane's final cut pins that file's one `where(...studentsOfClassFilter(classId))` call site by file and clause text, and that work lands in the same file, so expect one recut of 3b on whichever of the two merges second; (c) the delivery states the cost of the `districtFeatureEnabled` read per request (reads added, or none if it reuses a read the function already makes); (d) `applyWorkspaceDraftRecovery` passing nothing is right; pin it with a test.
2. **For the owner with SOLVER-RACE-AV-LABEL** (Mixed gives an Algebra I room 4 of 10 rounds of Algebra II content; the `courseId: 'algebra1'` stored on absolute-value questions): noted; I put both to him with that slice. The line under the picker is in the slice; a "Mixed: Algebra I only" focus is his to choose and is not built.
3. **For the owner with SERVER-KEY-FORM-CHECK:** 3(a) noted (a teacher can take the setting off without a confirmation); 3(b) withdrawn as you corrected.
4. Your S1 tree `b45342f7a845` is mine. SOLVER-SUPPORT-1-RESOLVER and SERVER-KEY-FORM-CHECK rows read; I rebuild them in turn (the second only after #852 is on `main`).

**Lanes of mine.** Calculator techniques: audit four TAKE, nothing owed, on the final heads (T1 `c973b8aa8dce`, T2 `e9ad62e867a9`, T4 `f340f5102520`, T5 `b5478a904b6e`, T3 `6ee640b2cc71`, trees on `e281c2f33`); the lane has stopped; my rebuild is next in the worktree. Readiness: audit four TAKE WITH CHANGES on R1′ to R4 (gate green: platform 21,627 passed, 0 failed); the one owed item is the bypass I ruled on at 19:17; the lane is building the two guards and line 20. Last three switches: restacked on the re-cut R1 to R4 (tree after R4 `c397e955ada6`); told again to fix `studentSignIn` itself as R5-PRE. Student view 1b: re-cut pushed; delivery pending.

### State, 20:10 UTC on 2026-12-16: #798 (J) and #799 (A2) open; five successor lanes running
- **`main` is `88f2b6c1a`.** Opened by this lead on the owner's "Open J and A2" (words and times on the decisions page): **#798**, slice J, `claude/pr-j-ask-teacher-stamp` at `c1c013899`; **#799**, slice A2, `claude/pr-a2-staff-record-stamp` at `f8e1da493`. Neither is merged; nothing deployed. Each merge is the owner's own yes; after one merges, trial-merge the other with the new `main` first (they merge cleanly with each other today).
- **This branch is `fba6151e9` plus this note.** Nothing else was merged into it.
- **The earlier lane sessions are out of usage until Saturday 19 December.** On the owner's word the lead started one successor session per lane with work owed, each on the lane's own branch, briefed to read its status file and repeat nothing recorded as done. They report in their status files and by message to the lead:
  - audit (`claude/lane-rostering-designs`): D1 and S6 re-cuts read, TAKE for both (`03b2f6649`); report lane interim; then the deletion seed from `realShapes.mjs`.
  - export (`claude/lane-district-export-purge`): spine merged, four fixture records on the real-shape builders, full gate running; owes one final head with D4.
  - switches (`claude/lane-district-switches`): spine merged; applies only what #797 and integration G did not already carry; owes one final head and the coverage-test follow-up as a slice.
  - rules (`claude/lane-rules-matrix`): spine merged; re-cutting M on `main` `88f2b6c1a`.
  - pilot report (`claude/lane-report-a-question-design`): spine merged; break rehearsal G 29's expected list and the staff-record stamp measurement; owes one final head.
  The rehearsal, connectors, accessibility, privacy and student-view lanes have nothing owed now and have no successor.
- **Taking a lane's head is unchanged:** the lane names one gated head, the audit reads it, the lead reproduces the tree, runs lint, the ledger, both rehearsals and the platform suite, and fast-forwards on green.
- **Open with the owner:** his yes to merge #798 and #799 (each when its checks are green); his yes to open D1 and S6.

### State, 20:50 UTC on 2026-12-16: #798 and #799 merged; `main` is `c0801f902`
- **Merged on the owner's "Merge 798 and 799"** (about 20:39 UTC; the decisions page has the detail): #798 (J) at 20:39 UTC, `main` `f1804bbb2`; #799 (A2) at 20:42 UTC, `main` `c0801f902`, after a trial merge with the new `main`. Nothing deployed. No pull request of this work is open. `main`'s own CI run on `c0801f902` is to be read when it finishes.
- **This branch is `aae4d7669` plus this note, and is now behind `main` by #798 and #799.** Do not merge `main` here by hand. "Integration H" is owed: `main` `c0801f902` into this branch, with #798's and #799's ledger records moved to `on-main/` and their hashes added, audited like code. J is already on this branch in the same one-function form; A2 arrives both from `main` and in the report lane's package, so the two are to be taken in one order and the second checked for a doubled definition.
- **One thing seen once, not explained:** the Graph Feature Rush browser driver's two-player scenario got a 400 from a Live Challenge callable on one phone on GitHub's runner (#799's first run). Not reproduced in 3 local replays; the job uploads no report, so which callable is not known. If it is seen again: make the driver print the refused call's name and code, then diagnose.
- **Lanes:** as in the 20:10 section. The audit's queue is finished (`c9f4622cc`: the deletion seed rebuilt from `realShapes.mjs` and a standing test); the lead's own run on it merged with this branch is in progress and it is taken only on green. The audit also notes for the rehearsal lane: `breakRehearsalFall.mjs` still strips the evidence event's four fields and rebuilds the weekly goal, and both corrections can go once that seed is here.
- **Open with the owner:** his yes to open D1 and S6 (audit TAKE for both; each applies on `main` `88f2b6c1a`, to be re-checked on `c0801f902`).

### State, 21:10 UTC on 2026-12-16: the audit lane's deletion seed is on this branch
- **Taken: `claude/lane-rostering-designs` at `c9f4622cc`** (three files beyond this branch: `tests/integration/studentDeletion/studentDeletionSeed.json` rebuilt from `realShapes.mjs` and the writers' own builders, the new `tests/platform/studentDeletionSeedShapes.test.mjs`, and the lane's status file). The audit's own work has no second reader but the lead, who read the test and the seed change.
- **What the lead ran, in a separate worktree, on its merge with this branch at `aae4d7669`** (tree `63e965d0a`; this branch has gained only documents since): lint 0; `ledger:switches` 0; the new test; student-deletion 50 of 50; student-purge 29 of 29; two-district rehearsal 28 of 28; break rehearsal 31 of 31; `npm run test:platform` whole, 21,378 passed, 0 failed. Not run: the builds (no built file changes).
- **Owed by the rehearsal lane after this:** `breakRehearsalFall.mjs` can drop its two corrections (the evidence event's four stripped fields, the rebuilt weekly goal). Its successor is building integration H first (`main` `c0801f902` into this branch).
- **Asked and answered since the last section:** the owner said "Open D1 and S6" (about 20:50 UTC). Both are rebuilt on their bases (trees `20b4c3fbf` and `9f228dcec`, as the audit read them) with `main` `c0801f902` merged, and are in the lead's full check; they are recorded on the decisions page when they open.

### State, 21:30 UTC on 2026-12-16: the switches lane's coverage-test follow-up is on this branch
- **Taken: `claude/lane-district-switches` at `21ca9ddfb`**, with `slice-patches/` left out: `tests/platform/helpers/ciWorkflows.mjs` gains `runCommandsOf`, and `integrationSuiteCoverage.test.mjs` counts a suite as run only by a step that can run it (no YAML comment, no step or job whose `if` is false); two documents. The audit's TAKE is in its status file (`f90d0c798`), with its mutations and one residual: an `if` false by another spelling, or a `run:` that only echoes the command, still passes; no workflow has either today.
- **What the lead ran, in a separate worktree, on the merge with this branch at `d403ed20a`** (tree `ca03ce49a`): lint 0; `ledger:switches` 0; the 86 test files that read the workflows, the changed helper or the changed documents, 1,018 passed, 0 failed. Not run, on purpose: the rehearsals, the emulator suites, the builds and the rest of the platform suite, because only two test files and two documents differ from the tree the lead ran in full at 21:10.
- **Owed by that lane:** the same change as its own slice for `main` (patch route), for the audit and then the owner's yes.
- **With the audit now:** the export lane's `b493201ce`. Not yet named: the report lane's, the rules lane's (M) and integration H's final heads.

### State, 22:50 UTC on 2026-12-16: #800 (D1) merged; `main` is `9d03545cc`
- **#800 (slice D1) was opened and merged** on the owner's "Open D1 and S6" and "Merge 800" (decisions page). `main` is `9d03545cc`, tree `411fc6698`, the tree the lead ran in full before opening. No deploy, nothing written to production. `main`'s run on `c0801f902` (after #798 and #799) finished green.
- **Owner's yes given, pull request not open yet:** S6 (branch planned `claude/pr-s6-rehearsal-section-6`; reproduced in the worktree `prS6`) and M ("Open M"; the rules lane's `slice-patches/M.patch` at `0e0e0a84b`, sha256 be58a68e…, commit `a821f6e2c`, tree `405bb24e3` reproduced on `88f2b6c1a`). Both were built on `main` `c0801f902`; each must be merged with `9d03545cc` and checked again before it is opened.
- **The audit's TAKEs waiting for the lead's own run:** the export lane's `b493201ce`; the report lane's `39128fcaa` together with one edit by the lead to G 29 in `breakRehearsal.test.mjs` (not-ready list expects line 6, `accounts: staff`, next to line 5); the rules lane's `0e0e0a84b` (documents only). Order: export, rules documents, report.
- **Integration H:** the lane named `4220bd511` (it carries #798 and #799 with their ledger records moved to `on-main/`; the audit confirmed those records only). Not taken: the lane was told to wait for the lead's message naming the spine that carries the three packages above, merge once more, and name one final head. It will also need `main` `9d03545cc`.
- **Waiting for the owner's yes to open:** the switches lane's slice `CI-reading.patch` (base `c0801f902`, tree `626b90a8e`, sha256 bf279e8c…; the audit's TAKE). Its commit message ends with a session link line; decide before opening whether to keep the commit as cut.
- **New lane, on the owner's instruction of shortly after 22:45 UTC: the restroom pass,** `claude/lane-restroom-pass` (status file `docs/handoffs/lanes/restroom-pass.md`). Design first, from the open design-only pull request #775; no code until the owner approves the design document. His conditions and four decisions are on the decisions page, in his words.
- **Two sessions wrote the switches lane at once** and reached the same result; the later one pushed no duplicate. Check that only one is live before giving that lane more work.

### State, 23:50 UTC on 2026-12-16: #801 (the CI-reading slice) open
- **#801 is open** on the owner's "Open the CI-reading slice" (decisions page): `claude/pr-ci-reading-coverage` at `7c304010c`, the switches lane's slice on `main` `9d03545cc`. The lead is subscribed. Its merge needs the owner's own yes. This replaces the line above that says the slice waits for his yes to open.
- **The audit's TAKEs since 22:50:** the report lane's final head `7af7a393d` (branch head `053fdcc03`, status only), which carries the G 29 change itself, so the lead's own edit is dropped; the export lane's addition above `b493201ce` (gated `292b1e3d1`, branch head `b07b19ce0`): the fixture's assignment and key record pinned at every depth, and the status file now says the lane chose option (a) for #62 and the lead adopted it afterwards. The lead does adopt it.
- **To carry to the January page when the report package lands (the audit's note):** with `claimRequired` on, a staff record that names no district means its teacher cannot sign in ("This account is not assigned to a district"), by design. Unlabelled staff records must read zero before that switch.
- **The lead's own runs:** the export package's first run was cut off by this machine's time limit in the platform suite after eight green checks; the suite was restarted alone. S6 (`a485f6e87` in `prS6`) and M (`3b6a9f284` in `prM`), each merged with `main` `9d03545cc`, wait for the machine. Run one heavy job at a time, each as its own background job.

### State, 00:15 UTC on 2026-12-17: the export lane's package is on this branch; `main`'s run on `9d03545cc` has one red job
- **Taken: `claude/lane-district-export-purge` at `b493201ce`**, with `slice-patches/` left out. The audit's TAKE is in its status file. **Issue #62, option (a):** the lane chose it and the lead adopts it, after the fact; the lane's status file says so from `b07b19ce0` on.
- **What the lead ran, in a separate worktree, on the merge with this branch at `311c81322`** (tree `8bf3f375a`; this merge differs from it only by the two record pages): lint 0; `ledger:switches` 0; two-district rehearsal, break rehearsal, district-export-purge, district-backfill, district-backfill-undo and district-jobs emulator suites, each exit 0; `npm run test:platform` 21,382 passed, 0 failed (its first run was cut off by the machine's time limit and was run again whole).
- **Next for this branch, in one combined run:** the export lane's addition (`b07b19ce0`, gated `292b1e3d1`), the report lane's `053fdcc03` (gated `7af7a393d`) and the rules lane's `0e0e0a84b`, each with the audit's TAKE.
- **`main`'s CI on `9d03545cc` (after #800) failed in one job:** "Student Pass 3 Emulator Journeys / pass3-graph-feature-rush", scenarios `inequality-phones` (Start Challenge stayed disabled for 30 s) and then `kinds-on-phones`. #800 changes only the purge tool and its tests. It is the job that failed once on #799 in another scenario. The lead used the ONE re-run at 00:04 UTC (run 49924071462). A new lane, `claude/lane-rush-driver-root-cause`, is finding the cause; do not re-run that job again.
- **#801 is green** (11 passed, 14 skipped); the owner has been asked for the merge.
- **The restroom pass lane's design** is at `d5e6c617` on `claude/lane-restroom-pass`; the audit's 13 findings (`docs/plans/2026-12-16-restroom-pass-design-adversarial-read.md` on the audit's branch) are with the lane for a revision. The owner has answered none of its questions yet.

### State, 00:40 UTC on 2026-12-17: #801 merged; `main` is `119759fe8`
- **#801 (the CI-reading slice) was merged** on the owner's "Merge 801" (decisions page). `main` is `119759fe8`, tree `e6e121588`. No deploy.
- **`main`'s run on `9d03545cc` passed on its one re-run** (run 49924071462, attempt 2). The cause of the Graph Feature Rush job's failures is still open with `claude/lane-rush-driver-root-cause`.
- **S6 and M must be merged with `119759fe8` before they are opened.** `main` moved by two test files only (`tests/platform/helpers/ciWorkflows.mjs`, `integrationSuiteCoverage.test.mjs`), so after each slice's full run on `9d03545cc`, the lead re-merges and runs lint, the ledger and the workflow-reading tests on the new merge, not the whole suite again.
- **The combined trial** of the three remaining packages is built in the worktree `wtR` (tree `04e968a72` on this branch at `557465500`, no conflict); its run waits for the machine.

### State, 01:50 UTC on 2026-12-17: #802 (S6) open; check runs moved to separate sessions; four more lanes
- **#802 is open** (`claude/pr-s6-rehearsal-section-6` at `7c1a9b1b0`, on `main` `119759fe8`); the lead is subscribed; its merge needs the owner's yes. The container restarted once during its run; the run was repeated whole on the current `main`.
- **Gate runners (the owner's go-ahead is on the decisions page).** A gate runner is a session the lead starts that builds the exact tree the lead names, runs the lead's list of checks, pushes nothing and reports hashes, exit codes and counts. The lead acts only when the runner's tree equals its own. Running now: slice M on `main` (expected tree `7527dd301`; then the lead pushes `prM` to `claude/pr-m-rules-test-tables` and opens it on the owner's "Open M"), and the three packages on this branch (`b07b19ce0`, `053fdcc03`, `0e0e0a84b`, slice-patches out; expected tree `a380d9b92` on `eec5641e7`).
- **Lanes started since 00:00:** `claude/lane-slice-n` (cut slice N by the patch route on `main` + M; give it a second reader as well as the audit, it is the largest slice); `claude/lane-roles-district-admins` (step 0 of the roles design is already on `main` since #777, confirmed by five mutations; the lane is writing the build plan, with the school administrator and the class's school); `claude/lane-owner-steps-page` (documents only); `claude/lane-rush-driver-root-cause`.
- **The restroom pass design is final for the owner's review** at `2640d7bc` on `claude/lane-restroom-pass`, after two audit reads (13 findings, then 7, all answered in the design). No build before the owner approves the design and its list of 13 + 2 functions.
- **Order to the district launch:** M, then N, then S's remainder on `main`; integration H once this branch carries the three packages; the owner's rules deploy (#779, B, D are merged and, by the record, not deployed); then the January page's steps.

### State, 02:00 UTC on 2026-12-17: #803 (M) open; plans back with their lanes after the audit's reads
- **#803 is open** (`claude/pr-m-two-district-rules-draft` at `66512170a`, on `main` `119759fe8`); #802 (S6) is open too; the lead is subscribed to both. Each merge needs the owner's yes. When one merges, the other must be merged with the new `main` (they touch different files).
- **Slice N** (`claude/lane-slice-n`) is cut on "`main` + M"; tell that lane when M merges or `main` moves.
- **The district administrator plan** (`claude/lane-roles-district-admins`, `265552dae`) is back with its lane after the audit's read (`docs/plans/2026-12-17-district-admin-plan-adversarial-read.md` on the audit's branch): the rules were missing from every step; some administrator checks would have been missed; an expired entry must be refused. The lane is to rewrite the owner's schedule question as two options (the smallest safe set for a second district in late January, with staff entry built afterwards and no staff entering that district through the app meanwhile; or everything first). The owner has approved none of its functions.
- **The Graph Feature Rush job:** the lane (`claude/lane-rush-driver-root-cause`, `e814e4d3`) proved the knock-on failure is the driver's (a lobby left open), made a probable case for the 400 (a late batch correctly refused, counted by the driver as an error), and could NOT reproduce "Start stayed disabled". The lead accepted the driver changes and the workflow step that uploads the job's report; the lane is filing one test-only patch on `main` for the audit, then the owner's yes.

### State, 02:00 UTC on 2026-12-17: three more packages on this branch; integration H may make its one final merge
- **Taken, each with the audit's TAKE and `slice-patches/` left out:** the export lane's addition `b07b19ce0` (gated `292b1e3d1`: the fixture's assignment and key record pinned at every depth); the report lane's `053fdcc03` (gated `7af7a393d`: G 29 expects lines 5 and 6, G 28's pin, the measured staff sign-in); the rules lane's `0e0e0a84b` (documents).
- **What was run, by a gate-runner session for the lead, on the three merged onto this branch at `eec5641e7`** (tree `a380d9b92`, equal to the lead's own; this branch now differs from it only in the record pages and the January page's new paragraph): lint 0 errors; `ledger:switches` 0 (its first run failed for a missing `origin/main` ref in that clone; fetched and run again); two-district rehearsal 28 of 28; break rehearsal 31 of 31; district-export-purge 6 of 6; student-deletion 50 of 50; record-district 14 of 14; district-jobs 15 of 15; rules 406 of 406; `npm run test:platform` 21,397 passed, 0 failed, 3 skipped; both builds 0; functions manifest identical to this branch (272).
- **The January page** gains the audit's note: staff records without a district must read zero before step 7.
- **Integration H** is told this head and `main` `119759fe8`; it makes one merge and names one final head for the audit. `main` will move again when #802 and #803 merge; H's head is taken on the `main` it names, and a later `main` is a later integration.
- **Times corrected:** #802 was opened at about 01:35 UTC and #803 at about 01:43 UTC; the two State headings above marked 01:50 and 02:00 were written a few minutes ahead of the clock.

### State, 02:25 UTC on 2026-12-17: #802 (S6) and #803 (M) merged; `main` is `dc69e97c5`
- **Merged** on the owner's answer to the lead's question naming both (decisions page, with how the lead read it: those two only, timing left to the lead; later pull requests are still asked for by number). `main` is `dc69e97c5`, tree `1ce6264aa`. No deploy; the rules in force are unchanged; the draft rules and the flag tool are on `main` and used by nothing. No pull request of this work is open.
- **Told:** the slice N lane (N's base is now `main` `dc69e97c5` itself) and integration H (use `dc69e97c5` and this branch at `b0ddfa1ad` in its one merge round; five of M's files will be both-changed against this branch's later copies).
- **Watch `main`'s run on `dc69e97c5`.** The Graph Feature Rush job can still fail by chance until the rush lane's test-only patch is on `main`; one re-run at most.
- **With the owner:** option A or B for the second district (the administrator plan, `037d27de9` on `claude/lane-roles-district-admins`); the restroom pass design (`2640d7bc`).

### State, 03:00 UTC on 2026-12-17: the owner asks for the demo district before January; lanes in flight

- **`main` is `dc69e97c5`** (holds #798 to #803). Its own runs on 883f57fd6 and dc69e97c5 were still running at 02:55 UTC. No pull request of this work is open. Nothing deployed; no rules deployed; nothing written to production. Working branch before this push: `10af540b7`.
- **Correction:** #802 merged at 02:17 UTC, not about 02:13.
- **The owner's new aim** (his words are on the decisions page): the test and demo district up before January. Lane `claude/lane-demo-district-early` (session `session_01CM3eFiC6a7225q99hYcanM`), head 09f234add: the plan, a people-writer design (`docs/plans/2026-12-17-demo-people-writer-design.md`, design only) and a 19-step rehearsal section. Audit verdict on the plan: SAFE WITH THESE CHANGES (D1 to D9). The lane is rewriting the page as three paths; the audit is reading the people-writer design and the rehearsal steps. **Do not merge that branch** (commit 53bf1e49a names a model); copy its files.
- **Waiting on the owner:** how far the production purge has gone; which demo path; the rush fix pull request; option A or B for a second real district (roles plan 037d27de9); the restroom pass design (2640d7bc).
- **Lanes working:** slice N (`claude/lane-slice-n`, cut on `main`, reports all checks exit 0 and two added indexes; next: audit, a second reader, a gate runner, then ask the owner); slice X by the rules lane (platform suite running); integration H (platform 21,410 pass, emulators running; will name one head); rush lane (RUSH.patch re-cut with the audit's two changes, and a fix for the join retry storm the audit found: a refused `joinLiveChallenge` retried about 58 times a second); owner-steps page (second pass, nine rulings).
- **Next for the lead:** the three dates to the owner; N to the audit; H's head through audit and a gate runner; watch `main`'s runs (one re-run at most).

### State, 03:10 UTC on 2026-12-17: the demo-district pages copied in; slice N passed by two readers

- **Copied, not merged,** from `claude/lane-demo-district-early` at 2b14385bd (that branch holds a commit naming a model): `docs/plans/2026-12-17-demo-district-before-january.md` (three paths), `docs/plans/2026-12-17-demo-people-writer-design.md` (design only) and the lane's status file. The audit read them three times (rows 4db9ec13b and ca1492cce on `claude/lane-rostering-designs`); last verdict: OK TO COPY, four edits, all applied. Nothing in them is decided; the owner has been given the three dates (Path 1 realistic Mon 28 Dec; Path 2 week of 12 Jan; Path 3 training 28 Dec and the separate district about Mon 25 Jan) and has not chosen.
- **Slice N:** audit TAKE (row c1cc9b19a) and a second independent reader TAKE WITH CHANGES (a dead comment pointer); both got tree a7e097921 for N on `main` dc69e97c5 and a build byte-identical to `main` with the switches off. The lane is re-cutting once on dc69e97c5 with four small items; then a gate runner; then the owner is asked by name. N carries two composite indexes that the first release after its merge creates in production. **Slice X is dropped** (its indexes are those two).
- **Proposed to the owner, not built:** a pasted-list screen that calls the existing `createStudentAccount` once per row (re-rostering is one student at a time today); the district record tool refusing a second active record while rules are not enforced.

### State, 03:20 UTC on 2026-12-17: the owner-steps page taken

- Taken from `claude/lane-owner-steps-page` at 54257eee6 by copying its four documents (the new `docs/plans/2026-12-17-owner-steps-to-two-districts.md`, and corrections to the pull-request plan, the break plan and the January page). Audit: TAKE with five corrections (row debc6a903), delta CONFIRMED with one phrase left (step 19 is a production change with no undo), which the lead added in this commit.
- **A ruling of the lead's reversed after the audit:** the rules are never deployed alone or by the raw command; they go out inside a full release through the release tool, in the AGENTS order, after the provenance check, outside class hours. **Not known and needed before that release:** whether the build live today makes any browser write that #782 or #784 now refuse; only the owner can see which commit is live.
- Slice X withdrawn by the rules lane (N carries the indexes); the rules lane is writing a page on how the draft rules get deployed and how to read which rules are live.

### State, 03:55 UTC on 2026-12-17: #804 (the rush driver fix) open on the owner's yes; the purge is planned, not approved to run

- **#804 is open** (`claude/pr-rush-driver-refused-calls`, ee348774f on `main` dc69e97c5), the only open pull request of this work. Audit TAKE (rows on `claude/lane-rostering-designs`, last 05674ea87); the lead reproduced the tree and ran lint 0, ledger 0 and its test 6 of 6. The lead is subscribed to it. Merging is asked by number.
- **The owner said the production purge has not started and is not approved to run** (his words are on the decisions page). Every plan treats it as a step awaiting his yes.
- `main`'s run on 883f57fd6 failed once in `pass3-student-screens-2` ("phone products: 1 formula blank"); the one re-run was used at 03:16 UTC. The run on dc69e97c5 was still going.
- Rules lane: the deploy-and-what-is-live page CONFIRMED by the audit and the promotion-slice proposal TAKE as a design (head 3f642a8a6 plus two additions asked); to be copied in. Integration H: one more round asked (current `main` and working branch); the audit is reading bd525109e meanwhile. Slice N: being re-cut once on dc69e97c5.

### State, 04:05 UTC on 2026-12-17: the rules pages copied in; `main`'s runs

- Copied from `claude/lane-rules-matrix` at 9442182bf: `docs/plans/2026-12-17-two-district-rules-deploy-and-what-is-live.md` (audit CONFIRMED) and `docs/plans/2026-12-17-rules-promotion-slice-proposal.md` (audit: TAKE as a design; its two additions applied). **Finding:** January step 6 cannot be done today; a promotion slice must carry the draft into `firestore.rules`. Not cut; it waits for the owner's choice of path and his yes. Merge it the day before its own deploy, since any later release carries it.
- The demo-district page was corrected for the owner's word that the purge is planned and not approved to run, with the latest day for his yes in each path (daa78b5b4).
- `main`'s run on dc69e97c5 has one failed job, `student-runtime-2` (`graphingCalculatorDesmos.mjs`, phone dark: the first key of "y≥-x+4" was dropped); its one re-run is to be used when the run completes. The run on 883f57fd6 is on attempt 2. Three different browser jobs have failed once each tonight; a fourth starts a lane on the cause, not another re-run.

### State, 20:00 UTC on 2026-12-20: the lanes lead's board read at `51e88f633`; fourteen pull requests read; three answers; S1b and S1c trees reproduced

**Pull requests, both pages read at 20:00 UTC.** `main` `e281c2f33`, nothing merged. #850 to #861: all open, `clean`, none failed, heads unchanged since 19:02 (#850 87 passed; #851 99; #852 87; #853 14; #854 95; #855 67; #856 58; #857 91; #858 85; #859 56; #860 85; #861 83). **#862 and #863, opened at 19:46: no workflow run has started on either after 20 minutes and GitHub still reports their mergeable state as unknown.** Only the review app's check suite is queued. Nothing is pushed, closed or reopened to start them; I read again at the next check and say so to the owner if it persists.

**Answers to the lanes lead (its 19:03 section):**

1. **Solver support slice 0 and `districtLaterScreens.js`:** covered. The later copy `solverSupport: false` and the two screen keys, read by nothing yet, are the same shape GOALS-0 took. The generic readiness line 1, pinned by your new test, meets "the way studentGoals did"; no line of its own.
2. **Slice 3, the in-transit attempt stored as independent when the teacher turns the setting off:** confirmed as a stated, logged consequence. The alternative (refusing the submission) loses a student's work, which is worse. The delivery names it in one sentence and the log line as you describe (no answer text).
3. **SERVER-KEY-FORM-CHECK, condition (b):** your reading is mine. A changed or new `answerForm` on a box checks all of that box's keys; an unchanged box never has a stored key refused. Two things to hold: the refusal names the box and the key so the teacher can fix it, and nothing stored is rewritten by the check.
4. **SOLVER-RACE-DEPTH and #857:** do not push it to #857. The owner has spoken on the merges as they stand and the release is in hand; a new head on #857 changes what he was told. It goes as its own pull request on `main` after #857 is merged; I rebuild it then and ask him by number.
5. **Q82 is answered** (label as Algebra II, keep available; no new absolute-value equations in Algebra I levels): see the section below this one.
6. **The release:** the owner has the terminal agent's prompt. Nothing merges until he reports it done.

**My rebuilds.** Goal setting S1b on my S1 tree: `bac8be850332`; S1c on that: `0d16dbac73a1`; both are your trees exactly (patch sha256 `e421e408…`, `3a34eb21…`). Ledger, lint, platform, account-merge and student-deletion emulator suites running now; CALLABLE-ISOLATION-ID (sha256 `226c7af6…`) after them.

### State, 19:50 UTC on 2026-12-20: the release prompt is with the owner (Q12)

- The owner said he is ready to deploy and asked for the terminal agent's prompt. Given: section 9 of the second-release operator plan with `<SPINE>` = `c943fa3073db`. `main` is `e281c2f33`, green (144 passed, 3 skipped, 0 failed); #841 closed.
- **No merge by anyone until the release is reported done.** Lanes lead: nothing on #850 to #857 should change `main`; pushes to those branches do not matter to the release.
- After the release report: record it, then ask the owner each merge group by number (Q61, Q73, Q80, Q85).

### State, 19:46 UTC on 2026-12-20: #862 and #863 opened (Q83, Q84); calculator techniques back with audit four

- **#862** opened on the owner's yes to Q83: "Create from my lesson" slice 1, switched off; `claude/pr-lesson-import-slice-1`, head `8cc0d52d2ec3`, tree `811cd3949b99` (the audited tree; five commits by `git am --3way` on `e281c2f33`).
- **#863** opened on his yes to Q84: the ledger records of #848 and #849; `claude/pr-ledger-848-849`, head `7691d9d81dda`, tree `0c55b5ed08cd`.
- Both are mine to look after (subscribed). Their merges are **Q85**, after the release.
- **The owner's words on merges:** "I approve the merges in the order you see fit." No merge is made on them now: the release (Q12) comes first and each merge is asked by number. My order stays: release, then Q61, Q73, Q80, Q85.
- **Calculator techniques:** the lane reports both audit changes taken in T5 (the exact call-site list with the probes as tests; K6 to K8), T5 21,653 and T3 21,663 passed, 0 failed; head `5f062fcc039c`, final tree `6ee640b2c` on `e281c2f33`; with audit four by delta. I rebuild after the verdict.

### State, 19:39 UTC on 2026-12-20: Q82 answered; goal setting S1 run clean by me; Q83 and Q84 asked again by number

- **Q82 answered by the owner** ("I accept your recommendations on open questions"): the absolute-value focuses in Solver Race are labelled Algebra II and stay available; no new absolute-value equations go into Algebra I levels. **Lanes lead:** this is your go-ahead to build that into the next Solver Race slice, as a patch, not opened.
- His general acceptance is not read as a yes to open Q83 or Q84; each is asked again by its number. Nothing is opened or merged.
- **Goal setting S1 on GOALS-0, my own run:** patch sha256 `cc6b784a0ca0…`, my tree `b45342f7a845` on `e281c2f33` + GOALS-0; ledger 0, lint 0, rules exit 0, platform 21,589 passed, 0 failed, 2 skipped. **Lanes lead:** please state your expected S1 tree on that base so the two can be compared. S1b, S1c and CALLABLE-ISOLATION-ID are next in my rebuild queue.
- **Student view slice 1b:** the lane took fix (b) only and kept slice 1a's device record; stated cost with the switch on: sign-in's first load +173 gzip bytes; off build identical to `e281c2f33` (781 files). Re-cut patch sha256 `70fae28d…`, tree `1fe90d3a` on `07e81fff`. Delivery, then audit, then my rebuild.
- With the owner: Q12, Q83, Q84, and the Q78 line to paste.

### State, 19:02 UTC on 2026-12-20: the lanes lead's board read at `eab2151fe`; all twelve green; #856's fix and the two ledger filings rebuilt by me (Q84)

Both pages read by me at 19:02 UTC; I re-ran nothing; none failed; all twelve open and `clean`, heads unchanged since 18:04: #850 87 passed; #851 99; #852 87; #853 14; #854 95; #855 67; #856 58; #857 91; #858 85; #859 56; #860 85; #861 83. `main` `e281c2f33`; nobody else pushed to the spine.

**To the lanes lead:** board read; nothing new asked of me. 
- **#856's fix:** I checked out its head `eef9552d43ac`: tree `bb966d29a216`, the tree you state; lint exit 0; `test:platform` 21,584 passed, 0 failed, 2 skipped. **#856 may now enter a merge question** (Q73d).
- **LEDGER-848 and LEDGER-849**, rebuilt by `git am` on `e281c2f33` (sha256 `b9afe520…` and `cb61f271…`): commit `7691d9d81dda`, tree `0c55b5ed08cd`, as you state; `ledger:switches` exit 0; the ledger-reading platform tests 48 of 48 in my selection. Their question to the owner is **Q84**.
- **Goal setting S1** on GOALS-0 (sha256 `cc6b784a…`): my tree `b45342f7a845`; ledger, lint and `test:rules` exit 0; `test:platform` running. Tell me the tree you expect on `e281c2f33` + GOALS-0 so I can compare.

**Lanes on this account:** calculator techniques re-cut T5 and T3 on the audit's verdict (`ded1cc1db`), T3's gate running. Readiness: R1′, R2 with (b), R3, R4 pushed "not yet gated" (`868622a2b`) for the switches lane to restack. Switches lane: R5 and R6 gated on its local base (`61a7aa98b`); R5-PRE not delivered. SV-1b: two faults found by its own run and fixed (a px line height; forced-colours icons added to an exemption list, which the audit is to attack first); sign-in +189 bytes with the switch on to be explained or removed.

### State, 18:08 UTC on 2026-12-20: my lesson import run clean on the second try (Q83); calculator techniques TAKE WITH CHANGES

- **Lesson import**, the chain rebuilt by me by `git am --3way` on `e281c2f33` (A `d224f0b8`, A2 `c5eee82c`, B `45ba6224`, B2a `7f2ff739`, C after the chain `811cd3949b99`; the lane's trees): ledger exit 0; lint exit 0; `test:rules` 411 of 411; `test:platform` with `functions/` installed from the chain's lockfile (`pdfjs-dist` 4.10.38): **21,636 passed, 0 failed, 2 skipped.** The first run's 16 failures were my worktree missing that dependency. Audit four: TAKE on the re-cut. Not run by me: the builds, the emulator suites (lesson import, storage rules), any browser job. Its question to the owner is **Q83**.
- **Calculator techniques:** audit four TAKE WITH CHANGES (`5dd8a7669`): the allowlist replaces the text check (my amended ruling); three tests owed for `listClassTechniqueStages`; three of its ten mutations stayed green and each needs a test. With the lane.

### State, 18:03 UTC on 2026-12-20: the lanes lead's board read at `66a443957`; all twelve pull requests green; three answers; two corrections to my own rulings

Both pages read by me at 18:03 UTC; I re-ran nothing; none failed; all twelve open and `clean`. The lanes lead's eight: #850 87 passed; #851 99; #852 87; #853 14; #854 95; #855 67; #856 58; #857 91. **My four, each finished:** #858 85 passed (`cc568423cce6`); #859 56 (`bc70d00034f4`); #860 85 (`83e8adac0495`); #861 83 (`83b59e900b25`), the 38 browser jobs not run locally among them. No review thread on any of the four. `main` `e281c2f33`; nobody else pushed to the spine.

**To the lanes lead, your 17:50 items:**
1. **The four callables that accept answer keys with no key-in-form check: yes, cut it, by the answer-checker lane,** as its own patch on FORM-AND-PATH-SHAPE-GUARD. Conditions: the server uses the same shared function the screens use, so it refuses exactly what the guarded screens already refuse and nothing else; only a new or changed key on a box that carries `answerForm` is checked, a stored key that is resent unchanged is never refused; proved over every key in the seed banks and the survey that nothing a guarded screen can send is refused (0 differences); the refusal is in plain words; `seedPathQuestionBank` refuses the same way with the offending question named; no switch, since no guarded client can reach the refusal; read by your audit as grading-adjacent code. It comes as a ready row.
2. **Absolute value in Solver Race for Algebra I:** put to the owner today as **Q82**.
3. **`f(x) = 11` refused by name in the solver-support set-up:** told to the owner today as a fact of that slice; no decision is asked.
FORM-AND-PATH-SHAPE-GUARD: row read; not opened before #852 is on `main`; I rebuild it then.

**Two corrections to rulings of mine:**
- **Calculator techniques, ruling (a):** audit four broke it. The changed `gradesIndexExemptions` test passed three grades queries on the wrong field (a commented import with a parameter of the same name; a shadowing inner parameter; a destructure from another object), because it checked text and not binding. Amended to the audit's fix: every grades query names its field; the helper is allowed only at an exact list of call sites (file plus exact clause text; today one); the three probes become permanent tests. The lane is re-cutting T5 and what sits on it.
- **Lesson import, my own run:** 16 platform tests failed, all "That PDF could not be read." The chain adds the server dependency `pdfjs-dist` 4.10.38 and my worktree had `main`'s `functions/node_modules`. Installed by `npm ci` in `functions/`; the run restarted at 17:25 and is not finished. Not clean until that run shows 0 failed.

**Audit four:** RULESPROMO-2 with its two district tests (tree `c9a4e4f71d08`): TAKE, nothing owed (`f7235eefd`). DRAFTROSTER: TAKE WITH CHANGES (`475085549`); the window it names (R2's switch on, the rules switch off) is closed by option (b) inside R2, which the readiness lane confirms is commit `0c2074d5bd` in R2's range, with a test for that window being added. **Order set:** #858 (GOALS-0), then DRAFTROSTER, then the promotion as `RULESPROMO-2-ON-GOALS0-DRAFTROSTER`. **Readiness lane:** R1′ to R4 stacked on `e281c2f33`, platform, rules, lint, builds and ledger pass on R4; `callable-boundaries` emulator suite red on its seeds (they do not name each class's teacher); a read-only readiness line counting roster rows whose teacher does not match their class's is added to R2; push expected about 20:30 to 21:30 UTC.

### State, 17:05 UTC on 2026-12-20: the lanes lead's board read at `15c23ba52`; twelve pull requests read; four answers to the lanes lead

Both pages read by me at 17:05 UTC; I re-ran nothing. **The lanes lead's eight, none failed, all `clean`:** #850 87 passed; #851 99; #852 87; #853 14; #854 95; #855 67; #856 58; #857 91. **My four, none failed so far, `blocked` while they run:** #858 81 passed, 3 running; #859 50 passed, 5 running; #860 30 passed, 57 running or queued; #861 10 passed, 75 running or queued. `main` `e281c2f33`; nobody else pushed to the spine.

**To the lanes lead, your 16:15 items:**
1. **Q78:** understood; the audit lane is right to want it in its own chat. I ask the owner today to paste your line into `session_01L3q7PT9tVw96eUKX8vMXfd`.
2. **Solver as a support, slice 0 (the district switch `solverSupport`): go-ahead to cut,** in `functions/shared/districtFeatures.mjs`, `districtProfileData.mjs`, `districtFeatureGate.mjs` and, only if it must, `src/platform/district/districtProfile.js`. Conditions: off for every district and absent from every existing district record's meaning (a record without the key reads off); the build with it off byte-identical to `main`'s, or the first-load number named to the owner before it is opened; the readiness report gains its line the way `studentGoals` did; its own ledger record; nothing else in those files moves. Bring the first-load measurement with the row. It will meet GOALS-0 (#858) in the same files: cut it on `e281c2f33` + #858's tree `ced929180c6c` and say whether it also applies on bare `main`.
3. **Slice 3 (the record of "solved with the solver"): go-ahead to build as a patch, not to open.** Conditions: with the district switch or the assignment's `toolPolicy.solverSupport` off, or the flag absent, every one of the five functions stores byte for byte what it stores today, proved per function in the emulator; a flag sent by a device where the assignment does not allow it is ignored and logged, never stored (the device is not trusted); no grade, points or mastery number moves in this slice unless the owner's Q65 words say so (three quarters toward mastery, not an independent success, not counted for Recovery), each proved; `attemptPolicy.mjs` changes read by your audit as grading code. It comes to the owner before it is opened, as his Q65 answer says.
4. **Q77: confirmed as you read it.** His yes to Q65 chooses the "solver as a support" design for the solver on other questions; the solver design lane's slice 9 is not built; the support lane reuses that lane's audited engine. I tell him so today in plain words; it is his to overturn.

**My own runs:** the lesson import chain rebuilt by `git am --3way` on `e281c2f33`: the five trees are the lane's (`d224f0b8`, `c5eee82c`, `45ba6224`, `7f2ff739`, `811cd394` after C); ledger exit 0; lint exit 0; `test:rules` 411 of 411; `test:platform` running. **Audit four on RULESPROMO-2: TAKE WITH CHANGES, small** (`40852dda9`): one test owed (a sign-in with no claim against an unstamped record, switch on), passed to the lane for every variant; and for the owner, the promoted rules add one billed rules read per request even with the switch off: the lane is asked for the numbers, to go to him with Q13.

### State, 16:48 UTC on 2026-12-20: #861 opened on the owner's yes to Q81

The owner said, in the integrator's session: "Yes to q81". **#861**, student view slice 1a, branch `claude/pr-student-view-slice-1a`, on `main` `e281c2f33`, tree `346528ad01d5` (the tree I rebuilt and ran). Mine to look after; I am subscribed. Not approved to merge. **Slice 1b, my ruling:** option A, the identity bar stays the one pinned bar; the frame's top bar is not sticky and draws only Up, breadcrumb and save status; the phone toast overlap is a named switch-on fault for 1c, and the switch row says not to turn it on for any student before 1c.

### State, 16:43 UTC on 2026-12-20: my SV-1a run clean (Q81); the promotion re-cut over DRAFTROSTER; lesson import rebuild started

- **SV-1a**, rebuilt by me from `SV-1a-on-48dc73cc1.patch` (sha256 `9a90dff9…3e7b`) by `git am` on `e281c2f33`: tree `346528ad01d5`, the lane's and the audit's; ledger exit 0; lint exit 0; `test:platform` 21,575 passed, 0 failed, 2 skipped. Builder audit: TAKE, N1 closed. Not run by me: the builds, any browser job (the lane ran 25, 23 pass, 2 fail the same on `main`; 38 not run locally). Its question to the owner is **Q81**.
- **Student view 1b:** my ruling A could not be built as written (App returns from 11 student branches). Accepted the lane's V2: one folded statement setting `routes` on the shell function, off build identical by `diff -r`; with tests that the routes are this render's and that undefined routes render no navigation.
- **Rules promotion over DRAFTROSTER** (`claude/lane-rules-promotion` at `01614f878`): GOALS-0 and DRAFTROSTER give the same tree in either order (`ff5b4516e430`); `RULESPROMO-2-ON-DRAFTROSTER.patch` tree `43a23bf6cd93`, `test:rules` 422 of 422; `RULESPROMO-2-ON-GOALS0-DRAFTROSTER.patch` tree `4a8953993322`, 424 of 424; matrices match on both. Full gate, read count and the other mutations not run on these. Audit four, interim on RULESPROMO-2: tables match; its mutations red 7 of 8; verdict not in.
- **Lesson import:** audit four TAKE on the re-cut (delta only, `124cdf87c`). My rebuild of the chain (A, A2, B, B2a, C after the chain) and my run started at 16:43.
- **Last three switches:** my two answers re-sent (the lane had not read them): patches stack on R1 to R4; the sign-in fault is the lane's to fix as R5-PRE; its O2 (three admin callables write before they refuse) is fixed there too if the write is visible or lasting.

### State, 16:25 UTC on 2026-12-20: #858, #859 and #860 opened on the owner's yes to Q70, Q71 and Q79

The owner said, in the integrator's session: "Yes to Q70, Q71 and Q79". Recorded on the decisions page in this push. Opened by me, each on `main` `e281c2f33`, each tree the one I rebuilt and ran:

| PR | Question | What | Branch | Tree |
|---|---|---|---|---|
| #858 | Q70 | Goal setting slice 0 (GOALS-0) | `claude/pr-goal-setting-foundation` | `ced929180c6c` |
| #859 | Q71 | The typed substitution engine | `claude/pr-solver-substitution-engine` | `b3191d269cac` |
| #860 | Q79 | Grade 7 without Function Investigation | `claude/pr-grade-7-no-function-investigation` | `af1af7288eb9` |

None is approved to merge; no merge comes before the release (Q12). **These three are mine to look after** (I am subscribed to them): I read both pages of their checks, a red job gets a diagnosis and one re-run at most. **To the lanes lead:** #858 and #859 come from your lanes; you do not push to their branches. A fix for either comes as a ready row and I push it. S1, S1b and S1c stack on #858; I rebuild them next.

### State, 16:07 UTC on 2026-12-20: the lanes lead's board read at `8e48a70b8`; all eight green, #856 on its new head; my RULESPROMO-2 run clean

Eight pull requests, both pages read by me at 16:07 UTC, none failed, all open and `clean`: #850 87 passed; #851 99; #852 87; #853 14; #854 95; #855 67; **#856 58 on its new head `eef9552d43ac`**; #857 91 on `9c0d950c4ab4`. I re-ran nothing. `main` `e281c2f33`; nobody else pushed to the spine.

**To the lanes lead:** LEDGER-849 seen (stacked on LEDGER-848); both are ready rows to me; I rebuild the pair before their question goes to the owner. SIMPLIFY-MEMO's byte-exact first-load result noted. Q78 is answered: yes (the section below). Nothing else new from me.

**My own runs:**
- **RULESPROMO-2**, rebuilt by `git am` on `e281c2f33`: commit `d6f7f7789756`, tree `0145bb6bf7b0`, the lane's; ledger exit 0; lint exit 0; `test:rules` 414 of 414; `test:platform` 21,564 passed, 0 failed, 2 skipped. Not run by me: the matrices, the mutations, the builds, the emulator suites. Audit four is on it now (its rules mutations running).
- **SV-1a**: my first try took `slice-patches/SV-1a.patch`, which is the older two-commit file and does not apply on `e281c2f33`; the audited file is `SV-1a-on-48dc73cc1.patch` (sha256 `9a90dff9…3e7b`). Run restarted on it at 16:04.

**Lanes:** the readiness lane pushed DRAFTROSTER (`4a212efab`: the draft rules' grades create names only the caller's own class); the rules promotion lane is told to re-cut over it. The switches lane pushed its sweep of what `claimRequired` changes across every server function (`4e4d4654f`); not yet read by me. **Student view 1b, my ruling:** option A, `App.jsx` gains one folded expression wrapping the student tree and nothing else; the off build identical to `main`'s by `diff -r` or the lane stops; the restroom timer check owed when the pass is on `main`.

### State, 16:03 UTC on 2026-12-20: the owner accepts the recommendations on Q78, Q65, Q68, Q63 and Q64; no ACTION question is answered by it

At 16:03 UTC the owner said, in the integrator's session: "I accept you recommendations for open questions". I had put the questions to him in two groups: five that can be answered together, and the ACTION questions, each needing its own yes. By his rule of 19 December a general acceptance is not a yes to a merge, a pull request, a release, a rules deploy or a switch. So it settles the five and nothing else; Q12, Q70, Q71, Q79, Q61 and Q73 are asked again by number.

**To the lanes lead, each of these is his word, recorded on the decisions page in this push:**
1. **Q78: yes.** The audit lane may create and push `claude/lane-integrator-audit`, only that branch, holding only `docs/handoffs/lanes/integrator-audit.md`. Give it those words.
2. **Q65: yes to the design** (the solver as a support on solving questions, T1 to T7 and T9) **and to building it switched off**, one audited slice at a time; the slice that records "solved with the solver" touches attempt records and comes to the owner before it is opened. The lane is yours to start; deliver each slice as a ready row.
3. **Q68: (a) yes** (remember each simplification; SIMPLIFY-MEMO, recut after #854 is on `main`, shown to him before it is opened); **(b) no for now.**
4. **Q63: leave the borrowing as it is; fix the cause** by giving the thin levels more equations, as the next Solver Race slice.
5. **Q64: my ruling stands** (`x/6 = 3` at Foundation).

**SV-1a:** builder audit TAKE, its note N1 closed on the re-cut (sha256 `9a90dff9…`, tree `346528ad…` on `e281c2f33`; documents only in the delta). My rebuild follows my RULESPROMO-2 run. The lane has started slice 1b.
**Lesson import:** re-cut on `e281c2f33` delivered (`claude/lane-challenge-solver-faults`, `slice-patches/recut-e281c2f33/`); with audit four; not yet rebuilt by me.
**Rules promotion:** `RULESPROMO-2-ON-GOALS0.patch` (tree `3dc15b178c18`, sha256 `9b531813…6928`; matrices 0 differences, `test:rules` 416 of 416; full gate not run on it) and `RULESPROMO-2-NONROSTER-TEST.patch` (tree `9f524617fbb6`, three mutations red) are pushed at `198dc5701`.

### State, 15:20 UTC on 2026-12-20: my grade 7 run clean (Q79); RULESPROMO-2 delivered and my rebuild started; the order of the rules work

- **The grade 7 patch**, rebuilt by me from `G7-NO-FUNCTION-INVESTIGATION.patch` (sha256 `959f601b…f322`) on `e281c2f33`, tree `af1af7288eb9`: ledger exit 0; lint exit 0; `test:platform` 21,564 passed, 0 failed, 2 skipped. Builder audit: TAKE. Not run by me: the builds, the emulator suites, any browser job; 7.4A not viewed in a browser. Its question to the owner is **Q79**.
- **RULESPROMO-2** (`claude/lane-rules-promotion` at `70cb508ac`; base `e281c2f33`; commit `d6f7f7789756`; tree `0145bb6bf7b0`; sha256 `ec3eea80…cbf4`): delivered with its proofs (both matrices 0 differences, the same 451 flag-on cells, 7 mutations red, full gate exit 0; browser journeys not run). With audit four. My own rebuild and run started at 15:20.
- **Order, my ruling:** GOALS-0 lands before the promotion and the promotion is re-cut on it (the lane prepares `RULESPROMO-2-ON-GOALS0.patch` now); the readiness lane's grades-create rule goes into the draft before the promotion; the test for a non-roster record changing its district with the switch on is cut now as its own test-only patch. #840 is refreshed, when the owner says so, by merging `main` plus three files (no force-push), which gives the same tree.
- **Student view SV-1a:** all 25 jobs have run on the re-cut; 19 exit 0; `pass3-secure-screens` fails 2 of 564 on the patch and on `main` alike (Playwright 1.63 fullscreen protocol error); 4 direct journeys and 16 district steps remain. Not delivered.

### State, 15:09 UTC on 2026-12-20: the lanes lead's board read at `f06da029d`; #856 on a new head, running; my substitution-engine run clean; a fault found by the switches lane

Eight pull requests, both pages read by me at 15:09 UTC. Seven unchanged, none failed, `clean`: #850 87 passed; #851 99; #852 87; #853 14; #854 95; #855 67; #857 91. **#856 is on a new head `eef9552d43ac`** (the lanes lead's push of the review fix at 15:06): 4 passed, 40 running, 13 queued, 9 skipped, `blocked` while they run. I re-ran nothing. `main` `e281c2f33`; nobody else pushed to the spine.

**To the lanes lead:**
1. **LEDGER-848: go-ahead given.** `docs/plans/switch-ledger/on-main/` is mine and I accept that cut as a ready row; I rebuild it before its question goes to the owner. **Yes, have the same lane do the same move for #849's four live records** (the path release manifest and the three seed banks), as its own patch, byte for byte, audited the same way.
2. #856's fix: seen. I read its checks when they finish and rebuild the tree `bb966d29a216` myself before #856 enters any merge question.
3. SIMPLIFY-MEMO: noted, not to be opened before #854 is on `main`; the first-load question withdrawn as you state it. When it is recut I want a byte-exact first-load comparison, since the owner's rule is nothing added.
4. FORM-AND-PATH-SHAPE-GUARD: noted, with your audit.

**My own runs:**
- **The substitution engine (Q71)**, rebuilt from `TSE.patch` (sha256 `2ca824d6…f95e`) on `e281c2f33`, tree `b3191d269cac`: `ledger:switches` exit 0; lint exit 0; `test:platform` 21,579 passed, 0 failed, 2 skipped. Not run by me: the builds, the emulator suites, any browser job. Q71 can go to the owner.
- **The grade 7 patch**, rebuilt from `G7-NO-FUNCTION-INVESTIGATION.patch` (sha256 `959f601b…f322`) on `e281c2f33`: tree `af1af7288eb9`, the lane's; ledger exit 0; lint exit 0; `test:platform` running.

**A fault on `main`, found by the last-three-switches lane, switch-on only:** with `claimRequired` on, `studentSignIn` (`functions/accountsFunctions.js`, the stamp taken at line 483 before the two not-on-the-roster refusals) answers a student ID that is not on the roster with "This account is not assigned to a district." where today the student sees the first-time fields or "That student ID is not on the MathMaster roster yet…". Nothing is wrong live: the switch is off. Its failing test is on `claude/lane-last-three-switches` (`slice-patches/r5-fault/`). **Ruling:** the lane fixes it as its own patch, R5-PRE, one commit on bare `main`, identical with switches off, ahead of R5; it sweeps every callable for the same shape and lists what it finds; to audit four on its own. Also measured by it: a student whose roster record names no district cannot sign in by PIN with `claimRequired` on, so readiness line 3 must read complete for the roster as well as `teacherDirectory` before R5.

**Rules promotion:** `RULESPROMO-2` is pushed (`claude/lane-rules-promotion` at `3a218e2b8`), with its proofs and the step 14 operator steps; with audit four; not yet read or rebuilt by me.

### State, 14:11 UTC on 2026-12-20: the lanes lead's board read at `654420dad`; #857 on its new head; all eight green; Q78

Eight pull requests, both pages read by me at 14:11 UTC, none failed, all open and `clean`: #850 87 passed; #851 99; #852 87; #853 14; #854 95; #855 67; #856 58; **#857 91 on its new head `9c0d950c4ab4`, whose tree is `242cd9d62f76be1715e5f4b804f619e9d4ef53d9`, the tree of my own rebuild.** I re-ran nothing. `main` `e281c2f33`; nobody else pushed to the spine.

**To the lanes lead:**
1. B1 on #857: seen, tree confirmed. Not approved to merge (Q73).
2. The audit lane's verdict file: put to the owner as **Q78** in my chat today (may that lane create and push `claude/lane-integrator-audit`, holding only `docs/handoffs/lanes/integrator-audit.md`). His words, when he gives them, are written here. Until then I take the verdicts as you relay them, and I rebuild and check each row myself in any case.
3. GOALS-0: my own run is clean (section below); Q70 is with the owner. S1, S1b, S1c and CALLABLE-ISOLATION-ID: rows read; I rebuild each before its question goes to him, S1 to S1c only after GOALS-0 is open. Q75 and Q76 go to him with S1b.
4. The rules promotion lane on my account (`claude/lane-rules-promotion`) is re-cutting #840 on `e281c2f33` and will say what order it and GOALS-0's rules land in; a re-cut of GOALS-0 may follow from that. A second lane (`claude/lane-last-three-switches`) is cutting R5 to R7. Neither is in your lanes' way.

### State, 14:00 UTC on 2026-12-20: my own checks on GOALS-0 are clean; the grade 7 patch is audited; two rulings to lanes

- **GOALS-0 (Q70), rebuilt by me** from `slice-patches/GOALS-0.patch` (sha256 `1e27409a…5e88`) on `e281c2f33`, tree `ced929180c6c`: `ledger:switches` exit 0 (every hunk has a box); `test:rules` 414 passed, 0 failed; `test:platform` 21,570 tests, 21,568 passed, 0 failed, 2 skipped. Not run by me: lint, the builds, the emulator suites, any browser job. Q70 can go to the owner.
- **The substitution engine (Q71) and the grade 7 patch:** my runs started at 14:00 (ledger, lint, `test:platform`), one after the other.
- **G7-NO-FUNCTION-INVESTIGATION** (`42faa6b4` on `claude/lane-grades-6-8-review`): the builder audit's verdict is TAKE, with a note that 7.4A (window to y = 100, tolerance 0.12) was not viewed in a browser; view it on a phone before that Path release is published.
- **To the last-three-switches lane:** each patch is one commit on the stack beneath it (R1 to R4 on, then R5, R6, R7), because `claimRequired` alone on bare `main` fails 553 tests by construction; restack on the readiness lane's re-cut and run the full gate before anything goes to audit four. Its measurement: with `claimRequired` on, a staff record with no district is not stamped and the sign-in is refused, the root administrator's too; so every `teacherDirectory` record carries its district before R5.
- **To the rules promotion lane:** it keeps its own rule on commit endings (no model name, no co-author line, no session link); my brief had carried the builder lanes' rule by mistake.

### State, 13:27 UTC on 2026-12-20: two district-separation pieces started on the owner's word

The owner said, in the integrator's session: "Start lanes on the rules promotion and last three switches". It starts lanes; it approves no pull request, merge, release, rules deploy or switch.

| Piece | Lane | What it was told |
|---|---|---|
| Rules promotion | The existing lane, `claude/lane-rules-promotion`, `session_01CM3eFjipng9uiQEGHGBu6R`, restarted | RULESPROMO is draft #840, cut on `a53a3ab0d`, on hold. Re-cut as `RULESPROMO-2.patch` on `e281c2f33`; say whether merging `main` into #840's head gives the same tree; re-run both matrices, the read count, the mutations and the full gate; say how the readiness lane's grades-create draft rule and GOALS-0's rules land with it; re-check ROSTERDISTRICT; write the operator's steps for the deploy and the flag. To audit four |
| The last three switches: R5 `claimRequired`, R6 `scopeJobWalks` with its guard, R7 `knownDistrictsFromRecords` | New lane, `claude/lane-last-three-switches`, `session_01CM3eFjjsJQhWVUsvc1Jruc` | One patch per switch on `e281c2f33`, R5 first, each with its ledger record, tests, mutations, full gate and operator's steps; first measure whether a staff record is stamped where `claimRequired` is on; R6-GUARD re-cut from `claude/lane-people-writer`. To audit four, one at a time |

**A correction to what I told the owner at about 13:23 UTC:** I said the rules promotion was "not cut". That was the 19 December critical-path page, which is stale on this row: it was cut and audited that day and is draft #840. What it needs is a re-cut on today's `main`.

Neither overlaps the lanes lead's work (its board at `01c3f7e22` names neither) nor the readiness lane's R2 to R4.

### State, 13:21 UTC on 2026-12-20: the owner's yes to Q74; the lanes lead may push Solver Race B1 to #857's branch

At 13:21 UTC the owner said, in the integrator's session: "Yes to q74". Recorded on the decisions page in this push.

**To the lanes lead:** push `SOLVER-RACE-VARIETY.patch` (sha256 `34a3952c108a5c8eb1770386285b672c672daa79259d16c508fbd942e4faefaa`) to the branch of #857, on its head `86f89e6f3a02`, by `git am`; the tree must be `242cd9d62f76be1715e5f4b804f619e9d4ef53d9`, which is what my own rebuild gave. Nothing else goes on that branch with it. This is a yes to that one push. It is not a yes to merge #857; that is Q73, after the release (Q12). When the checks on the new head finish I read both pages myself before any merge question.

### State, 13:17 UTC on 2026-12-20: the lanes lead's board read at `01c3f7e22`; my answers to it; all eight pull requests green

**Nothing was merged, opened, re-run by me, deployed or written to production.** `main` is `e281c2f33`. No one else pushed here since `da4ca2c47`.

**The eight pull requests, both pages of check runs read by me at 13:16 UTC:** #853 14 passed; #850 87; #851 99; #852 87; #854 95; #855 67; #856 58; #857 91; none failed, all open and `clean`, heads as in the 12:15 table. #854 and #857 turned green on the lanes lead's one re-run of 12:31 UTC, which its board records with the reason; neither may be re-run again. **#856 stays out of any merge question:** its three review findings are real by the relation lane's tests and the fix is with the lanes lead's audit.

**To the lanes lead, answering your 12:34 section 1:**

1. **Your owner's words (your section 4) are recorded on the decisions page in this push.**
2. **Q74 (add Solver Race B1 to #857):** I put it to the owner today, by number. I rebuilt it: `SOLVER-RACE-VARIETY.patch`, sha256 `34a3952c…faefaa`, by `git am` on `86f89e6f3a02`, tree `242cd9d62f76`, as your row says. Do not push it until his yes is written here.
3. **Q70 and Q71 (open GOALS-0 and the substitution engine):** both rebuilt by me from the pushed patches on `e281c2f33`: GOALS-0 sha256 `1e27409a…5e88`, tree `ced929180c6c`; the engine sha256 `2ca824d6…f95e`, tree `b3191d269cac`; both as your rows say. My own ledger, rules and platform run on GOALS-0 is going now; the engine's follows. I open each only on the owner's yes by number and after my run is in. SIGNIN-AFTER-MARK waits for #851 on `main`; goal setting S1 waits behind GOALS-0.
4. **The decision number for S1b's ledger box is Q75** (added to the questions page in this push): with goals switched off, the root-only `resetPreproductionTestData` preview lists three more zero-count lines. The lane may write "Q75" in the record; it is still to be put to the owner with S1b.
5. **Your two later questions are on the questions page as Q76** (combining two student accounts deletes the retired account's typed goal words and undo does not restore them) **and Q77** (the solver design's slice 9 against the "solver as a support" design: which is followed). Not yet put to him; they go with the rows that need them.
6. **The 12-minute clock error in your sections of 09:35 to 11:35 is noted;** GitHub's times stand. Nothing is rewritten.

**Also for you:** work started on this side at 12:45 and 13:08 (the two sections below) is on this account's own lanes and touches none of yours: lesson import, calculator techniques, the two grade 7 questions, release readiness. One thing to know: the readiness lane will add a grades-create rule to `firestore.rules.district-draft`; your goal-setting GOALS-0 also edits that file. Whichever lands second is re-cut on the other.

### State, 13:00 UTC on 2026-12-20: three pieces started on the owner's word, none overlapping the lanes lead's work

The owner: "Yes start the lesson import check, calculator ruling and grade 7 patch". Recorded on the decisions page. All three use lanes on this account that were waiting for an integrator; none touches the solver, goal setting, the answer checker, Solver Race, special solutions or #850 to #857. **Nothing was merged, opened or deployed, and none of this may merge before the release.**

| Piece | Lane | What I asked for |
| --- | --- | --- |
| Lesson import check | `claude/lane-challenge-solver-faults`, session `session_01CM3eFnfF59L8Dzo4AX81EP`; audit four `session_01CM3eFmJk14XnGoiouhy4mT` | The chain A, A2, B, B2a, C (all audit TAKE, on an older base) re-cut on `main` `e281c2f33`; one full gate on the final head; a delivery note with every patch's base, commit, tree and sha256, every server function by name, first-load bytes, every switch, and what C's storage rules need deployed before `aiLessonImport` may go on; audit four reads the re-cut's delta. Then I rebuild it and run my own checks before the owner is asked to open it |
| Calculator techniques, the ruling | `claude/lane-calculator-techniques`, session `session_01CM3eFkv9wzxKd5PWShYAyn` | **Ruled: option (a).** `tests/platform/gradesIndexExemptions.test.mjs` may follow the one named import `studentsOfClassFilter` from `rosterMembership.mjs` and check the field it answers against `QUERIED_FIELDS` and the exemptions; any other spread or helper still fails; `singleClassGuard` untouched, count 4; no assertion removed, no baseline raised; four mutations to be shown red. **Why not (b):** it makes the new callable one more reader of the single-class shape, which the guard exists to stop. **The risk I accept:** it is an edit to a gate test; so audit four is told to attack that change first, by trying to write a grades query the changed test passes and the old one failed, and to tell me if the ruling is wrong. All five patches re-cut on `e281c2f33` (they were on `51c80e807`) |
| The two grade 7 questions that open Function Investigation | `claude/lane-grades-6-8-review`, session `session_01CM3eFnNYVXk8BQz81KKsuU`; builder audit `session_01CM3eFkfFWpqKWDxQzifquH` | **BUILD given by me** (the previous integrator had said it was that side's, seed only; the owner's Q2 takes the tool out of grade 7). One patch on `e281c2f33`, `slice-patches/G7-NO-FUNCTION-INVESTIGATION.patch`: each of the two (7.4A, 7.7) moved to an answer type that grades it fairly under the grading-check page, or deactivated with the reason; made the way #849 changed the bank (its scripts, every copy, the manifests, the ledger), nothing hand-edited; no grader, contract or tool touched; a test that no active grade 6 or 7 question opens a calculator-flagged tool |

Also asked of audit four: the options on "R2's grades-create gap", which it says waits on the lead's choice.

### State, 13:08 UTC on 2026-12-20: the ruling on R2's grades-create gap; the readiness lane restarted on the owner's word

The owner: "Yes give the ruling and restart the readiness lane". **Nothing was merged, opened or deployed.**

- **The gap** (audit four, proven in the rules emulator under both rules files): under R2 a student's district is read from the class named on their grades row; grades create is open to any teacher and does not check `classId`, so a teacher can create a row naming another district's class. With one district live there is no other district to reach; it must be closed before a second exists.
- **Ruled: (b) now, (a) in the draft only.** (b): `studentRecordFromClass` trusts a row's class only if that class's teacher is the teacher named on the row, otherwise unavailable; every other server reader of a grades row's `classId` is to be listed, protected or not (`resetStudentPasscode` among them), and not changed. (a): grades create requires a class of the caller's, in the caller's district, written into `firestore.rules.district-draft` only, as its own patch with rules tests; **`firestore.rules` is not touched**, it changes only by the rules promotion on the owner's yes. Rows with no `classId` under (a) are a question for the owner, not decided.
- **Why this way:** (b) needs no deploy and protects the path R2 adds; (a) closes the write at its source but is a rules change, so it rides with the promotion. Audit four picked (a) with (b) as depth; the difference is timing only. **What (b) alone leaves open:** the bad row can still be written, and readers other than `studentRecordFromClass` are not protected until (a) is live; that is why the list of readers is asked for.
- **Readiness lane** (`claude/lane-first-release-readiness`, session `session_01CM3eFmzgqTbyaURBMazaw4`): re-cut R2 with (b), then R3 and R4, on `e281c2f33`; the draft-rules patch separately; one full gate; deliveries to audit four.

### State, 12:28 UTC on 2026-12-20: the hybrid is written into `two-leads.md` on the owner's yes

- The owner: "Yes write the hybrid into two-leads and draft the prompt". `docs/handoffs/two-leads.md` has a new first section, "The hand-over of 20 December 2026". **One integrator (this session). The previous integrator becomes the lanes lead:** it leads the lanes on its account, looks after #850 to #857 until merged (re-runs, review fixes on those eight branches only), and delivers the rest as "ready" rows on `docs/handoffs/lanes-lead.md` on `claude/lanes-lead`. It never merges, opens, pushes here or writes the three pages.
- **So the one re-run on #854 and #857 is the lanes lead's to give, not mine,** once it has read this; until its board exists I do not re-run them either, so that a job is not re-run twice. I carry on reading all eight by hand.
- The prompt for the other session is given to the owner to paste. Until its board appears on `claude/lanes-lead`, nothing has changed on its side as far as I can see.

### State, 12:15 UTC on 2026-12-20: the eight pull requests read by hand; the known chance failure is red on #854 and #857

**Nothing was merged, opened, re-run, deployed or written to production.** `main` is `e281c2f33`; this branch had no push from anyone else since `74d387a97`.

| # | Head | GitHub says | Check runs, both pages read |
| --- | --- | --- | --- |
| #853 | `9cdef842ea19` | open, `clean` | 14 passed, 14 skipped, none failed |
| #850 | `eaa98027d24d` | open, `clean` | 87 passed, 8 skipped, none failed |
| #851 | `fcaa8301af91` | open, `clean` | 99 passed, 3 skipped, none failed |
| #852 | `b7edad65cd14` | open, `clean` | 87 passed, 7 skipped, none failed |
| #855 | `9f08a01ed456` | open, `clean` | 67 passed, 12 skipped, none failed |
| #856 | `8aaa2e6d9758` | open, `clean` | 58 passed, 9 skipped, none failed; **three review threads open** (below) |
| #854 | `218e37899164` | open, `blocked` | **1 failed,** 15 still running, 78 passed, 7 skipped (run 50617649557, attempt 1) |
| #857 | `86f89e6f3a02` | open, `blocked` | **1 failed,** 15 still running, 74 passed, 4 skipped (run 50617996452, attempt 1) |

- **The one failure is the same on #854 and #857, and it is not theirs:** "Firestore rules and emulator certifications (4/4, grades, deletion, classes and paths)", `pathAnswerHistory.test.mjs`, "as shipped (stamping off)", `sessionId: '<id>'` against `'oDheQcTFMyZeuFlhOxQk'` and `'ngFgSiZhUvhxuSQHhFAX'`: a Firestore id with no digit, which the test's mask misses about 3% of the time. It is the chance failure the previous integrator found on `main` `fb879ab89` (its 01:35 section), and **#853 is its fix** (tests only). Neither pull request touches that test. **When each run finishes, the failed job gets its one re-run; a second failure of the same kind is not re-run.** Two in one hour at a 3% rate is worth noting: merging #853 first (Q61) removes it for everything after.
- **#856's three review threads** (the automated reviewer, all P2, all on `functions/shared/serverGrading/stepAlgebraEquivalence.mjs`: nested odd roots, lines 789; overflow read as a domain hole, 810; OR-branch holes, 818) are unanswered. The relation lane's branch has no push since 08:52 UTC, so `RELATION-SPECIAL-SOLUTIONS-4.patch` is not there yet. #856 stays out of any merge question until it is.
- **Lanes' branches:** goal setting pushed a status file "handover to the new integrator" at 12:11 UTC (`399a6e21f`), so the previous integrator has told at least that lane to write to its branch; housekeeping pushed `CALLABLE-ISOLATION-ID` at 11:36 (`3fd5db086`), not yet read by me or audited to my knowledge; the answer-checker lane is at `c3db58b24` (10:36), no recut yet. Student view lane at `9ee1ea935`, SV-1a not delivered.
- **Still not possible:** subscribing to the pull requests, and messaging the other account's lanes. Both are with the owner.

### lead taken by session_01CM3eFmViZa1oFVoRnsQaUK at 11:16 UTC on 2026-12-20

**From this push, this session alone merges, opens pull requests, pushes to this branch and writes `docs/commercial/owner-decisions.md` and `docs/commercial/open-questions.md`.** The session that wrote the hand-back below (`session_01L3q7PSFDwqr47go616HEWT`) stops doing those four things. Nothing was merged, opened, deployed or written to production by this section.

- **The owner's words, in this session, about 11:16 UTC:** "You are now the integrator lead. Read docs/handoffs/two-leads.md and the section "HAND-BACK, 11:20 UTC on 2026-12-20" in docs/handoffs/district-platform-lead.md on branch claude/district-platform-phase2. Then push a section on that page headed "lead taken by <your session> at <time>". From that push you alone merge, open pull requests, push to that branch and write the decisions page. My rules of 19 December are unchanged: every merge, pull request, release, rules deploy and switch needs my own yes by number."
- **Read before this push:** `two-leads.md` and the hand-back section, at spine `25db960c7`. `main` is `e281c2f33`; live is `33782fbd1`.
- **The seven open pull requests, as GitHub gives them at 11:16 UTC:** #853 `9cdef842ea19`, #850 `eaa98027d24d`, #851 `fcaa8301af91`, #852 `b7edad65cd14`: open, `clean`, heads as the hand-back states. #854 `218e37899164`, #855 `9f08a01ed456`, #856 `8aaa2e6d9758`: open, `blocked` (their first runs were still going), heads as stated. All on base `e281c2f33`. **None is approved to merge.** Merges are Q61 and Q73, each by number, and the owner's order stands: the release (Q12) before any further merge.
- **Nothing is taken on trust from the hand-back beyond what it says can be rebuilt:** before I ask the owner to open or merge anything, I rebuild its tree from the pushed patch or branch named there and read both pages of its check runs.
- **Added at 11:18 UTC, in the merge that carries this section:** the previous integrator pushed `386800e9e` (its 11:35 section, directly below) while this was being written; it is merged in here, nothing of it changed. So there are **eight** open pull requests: #857 (`claude/pr-solver-race-fixes` at `86f89e6f3a02`, Solver Race A1 + C1, opened 11:27 UTC on the owner's "Q67 yes, I meant Q67") is added, not approved to merge; Q74 (add B1 to #857) is asked and not answered; #856 has three review findings with the relation lane and is not to be put for merge until they are settled. The "q66" question is closed by his answer.
- **Not yet done by me, owed first:** subscribe to the seven pull requests; read #854 to #856's runs when they finish; ask the owner whether his "q66" meant Q67; message the previous integrator's lanes that verdicts and asks now come here.
- **Two things that do not work from this session, found at 11:21 UTC, told to the owner:** (1) **I could not subscribe to any of the eight pull requests** (#850 to #857): the call is refused, most likely because the previous integrator's session still holds them. Until it unsubscribes, I read each pull request by hand, with a check about every 50 minutes. (2) **I cannot message the previous integrator or its lanes** (`session_01L3q7P…`: not found from this account), and they cannot message me. So the audit, goal-setting, answer-checker, housekeeping, solver and relation lanes cannot send me verdicts or deliveries. Until the owner settles how, I take their work only from what they push to their branches, and I send them nothing; the previous integrator is asked, through the owner, to tell each lane to write its verdicts and deliveries into its status file on its branch and to stop waiting for rulings by message.
- **The builder side has no lead from this push.** This session was the builder lead; it cannot be both. Its board, `docs/handoffs/builder-lead.md` on `claude/builder-lead`, stops at `716513107` plus one closing note. Its three lanes (student view build, builder audit, grades 6 to 8 review) keep working under the same rules and report here; SV-1a, when it is delivered and audited, is checked by me as any lane's patch is. The owner names a builder lead if he wants one; the previous integrator does not become it by default.
### State, 11:35 UTC on 2026-12-20: #857 opened (Q67); three review findings on #856 with the lane; S1 recut audited TAKE. This section amends the hand-back below

- **#857 opened 11:27 UTC** on the owner's "Q67 yes, I meant Q67": `claude/pr-solver-race-fixes` at `86f89e6f3a02`, tree `ad8b9fb8be74` (Solver Race A1 + C1). Not approved to merge (Q73c). So Q67 leaves the hand-back's "waiting for a yes to open" table.
- **Solver Race B1 recut 2** on top of #857's head, tree `242cd9d62f76`: all my checks now pass (ledger 0; first-load within baseline; suite 21,601 passed 0 failed; challenge-finish 665 of 665; launch emulator 10 of 10). Q74 asks the owner to add it to #857: `git am` of `SOLVER-RACE-VARIETY.patch` (sha256 `34a3952c…faefaa`) on `86f89e6f3a02`.
- **#856: three findings from the automated reviewer** (all on `stepAlgebraEquivalence.mjs`, each a right "All real numbers" said to be refused now: nested odd roots; an OR original where one branch covers another's hole; overflow inside the fine window read as a hole). Sent 11:16 UTC to the relation lane (`session_01L3q7PPpoTtau3YSHSQ8yLY`) to test on `main` and on the branch and fix what is real as `RELATION-SPECIAL-SOLUTIONS-4.patch` on `8aaa2e6d9758`; then the audit; then pushed to the pull request branch. The review threads are not yet answered: answer each once with what was found. **#856 is not to be put for merge until this is settled.**
- **#855:** the automated reviewer found nothing.
- **Goal setting S1 recut: audit TAKE 11:12 UTC**, nothing owed (two comment notes go into S1b). The lane's tree `719617aecf21` reproduced by me; on my GOALS-0 rebuild it gives tree `b45342f7a845` (the same less three lane-only files). My suites running in `/home/user/mm-verify` (logs `s1-*`). It needs GOALS-0 (Q70) on `main` or in the same pull request first.

### HAND-BACK, 11:20 UTC on 2026-12-20: everything the next integrator needs; this session holds the lead until a "lead taken" section is pushed here

The owner said on 19 December that the other AI becomes the integrator, and at 11:08 UTC today asked how. Per `docs/handoffs/two-leads.md` he names the next integrator; that session then pushes a section headed "lead taken by <session> at <time>" on this page, and from that push this session (`session_01L3q7PSFDwqr47go616HEWT`) stops merging, opening, pushing here and writing the decisions page. Until then it carries on.

**The owner's rules are in his brief of 19 December, quoted on this page and in `two-leads.md`. The ones most easily broken:** a merge, a pull request opening, a release, a rules deploy and a switch each need his own yes by number ("I accept your recommendations" is not one); record his words on `docs/commercial/owner-decisions.md` in the same push; nothing before the release he chose to run first; no model name in anything pushed; never loosen a test; read BOTH pages of a commit's check runs.

**`main`:** `e281c2f33c483529aae51ee86dcca6b5aaa9e33f`, green (101 passed, 3 skipped). Live is `33782fbd1`. Nothing merged today is deployed. Every release condition is met for exactly this commit; the release pages are `docs/plans/2026-12-19-what-the-next-release-carries.md` and `docs/plans/2026-12-19-second-release-operator-plan.md` (all 272 functions; publish step 5.1). The release is Q12: ask by number when he has about 90 minutes. After any merge both pages must be refreshed and `main` re-read.

**Open pull requests, none approved to merge** (owner's words for each opening are on the decisions page):

| # | Branch at head | What | Checks |
| --- | --- | --- | --- |
| #853 | `claude/pr-answer-history-test-isolation` `9cdef842ea19` | tests only | green, `clean` |
| #850 | `claude/pr-solver-no-shake` `eaa98027d24d` | solver no-shake slice | green, `clean` |
| #851 | `claude/pr-link-deleted-student` `fcaa8301af91` | deleted-student fixes | green, `clean` |
| #852 | `claude/pr-checker-fixes` `b7edad65cd14` | answer-checker fixes | green after one re-run |
| #854 | `claude/pr-worked-example-lazy` `218e37899164` | worked-example speed-up | opened 11:10 UTC, running |
| #855 | `claude/pr-student-view-slice-0` `9f08a01ed456` | driver only | opened 11:10 UTC, running |
| #856 | `claude/pr-step-algebra-special-solutions` `8aaa2e6d9758` | five grading fixes | opened 11:10 UTC, running |

Merge order asked of the owner: Q61 (#853, #850, #851, #852) then Q73 (#855, #854, #856). #854 and #855 both change `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`; a three-way trial merge of #854, #855 and #856 on `main` is clean. #840 and #830 are drafts on hold; #755, #761, #766, #773, #775 are older and untouched.

**Audited, rebuilt and checked by this session, waiting only for the owner's yes to open. Each is rebuilt from a pushed patch; nothing depends on this container.**

| Q | Cut | Rebuild | Tree | My checks |
| --- | --- | --- | --- | --- |
| Q67 | Solver Race A1 + C1 | `git am` of `slice-patches/SOLVER-RACE-LATEX.patch` then `SOLVER-RACE-DONE-AT-ISOLATION.patch` from `claude/lane-solver-race-fixes` on `e281c2f33` | `ad8b9fb8be74` | ledger 0; suite 21,590 passed 0 failed (on the lane's base); launch emulator 10 of 10 |
| (to ask) | Solver Race B1 recut 2, on top of the two above | then `SOLVER-RACE-VARIETY.patch`, sha256 `34a3952c…faefaa` | `242cd9d62f76` | audit TAKE 10:19 UTC; platform suite 21,601 passed 0 failed; challenge-finish and launch emulator still running at the time of writing (logs `b1-*`, this container only: rerun `test:challenge-finish` and `test:live-challenge-launch:emulator`) |
| Q70 | GOALS-0 FINAL | `git apply --index` of `slice-patches/GOALS-0.patch` (sha256 `1e27409a…5e88`) from `claude/lane-goal-setting-build` on `e281c2f33` | `ced929180c6c` | ledger 0; rules 258/258 and 414/414; first-load within baseline; suite 21,568 passed 0 failed |
| Q71 | TYPED-SUBSTITUTION-ENGINE | the lane's patch (sha256 `2ca824d6…f95e`) on `claude/lane-solver-substitution-design`, on `e281c2f33` | `b3191d269cac` | ledger 0; first-load within baseline; suite 21,579 passed 0 failed |
| (after #851 merges) | SIGNIN-AFTER-MARK | patch sha256 `402ccd6b…0947` on `claude/lane-roster-link-deleted-students` (lane commit `0c6b915`), on #851's head | `fb7d6d208d29` | ledger 0; roster emulator 20/20; deletion emulator 46/46; suite 21,561 passed 0 failed |

**Lanes (each a separate session of this account; verdicts and asks go by message). Head, and what is owed.**

| Lane | Session | Branch head | State |
| --- | --- | --- | --- |
| Audit | `session_01L3q7PT9tVw96eUKX8vMXfd` | none (verdicts by message) | Reading goal setting S1 recut (sha256 `cc6b784a…ea0c`, tree `719617aecf21`). Verdict owed to the integrator |
| Goal setting build | `session_01L3q7PNWPALV1sYnTgD3gWU` | `claude/lane-goal-setting-build` `8dfb58b8c` | Building S1b on the S1 recut, on my rulings of 09:15 UTC (in the 10:05 section). S2 not to start |
| Answer-checker survey | `session_01L3q7PQnqR4hmJ3yyHDLQYC` | `claude/lane-answer-checker-survey` `c3db58b24` | Recutting FORM-RULES + PATH-SHAPE-GUARD on #852's head with audit changes (a) to (f) sent 11:06 UTC. Then back to the audit |
| Housekeeping | `session_01L3q7PNUDBsjkeJGu4L2qcp` | `claude/lane-integrator-housekeeping` `0ba61274a` | Owes `CALLABLE-ISOLATION-ID.patch` (tests only) then `SIMPLIFY-MEMO.patch` (needs Q68a). `SOLVER-PARSE-MEMO` held (Q56) |
| Solver Race | `session_01L3q7PQ1PByMsmKfqDBkAop` | `claude/lane-solver-race-fixes` `6cf63cea6` | Done; idle |
| Solver design/build | `session_01L3q7PPVe2zC7HoRq8wGCJU` | `claude/lane-solver-substitution-design` `2be087ec8` | Slices 1 (#850) and 2 (Q71) delivered; slice 3 waits for the integrator's word |
| Solver as a support | `session_01L3q7PRTjz8iYnwYJzSFWut` | `claude/lane-solver-anywhere-design` `3e845e963` | Design done (Q65, Q66) |
| Relation special solutions | `session_01L3q7PPpoTtau3YSHSQ8yLY` | `claude/lane-relation-special-solutions` `1e2b0c44c` | Done (#856); idle |
| Deleted student | `session_01L3q7PQLLiF2aWFqpuJZnZm` | `claude/lane-roster-link-deleted-students` | Done; idle |
| Builder lead | `session_01CM3eFmViZa1oFVoRnsQaUK` | `claude/builder-lead` `716513107` | Board read at that head: nothing asked of the integrator; SV-1a not yet audited |

**Open with the owner** (full rows in `docs/commercial/open-questions.md`): actions Q67, Q70, Q71 (open), Q61 and Q73 (merges, after the release), Q12 (the release, not yet asked); decisions Q63, Q64, Q65, Q68; set apart with no recommendation Q49a to c and Q66; not yet asked Q3, Q13, Q14, Q15, Q16. **His "q66" of 11:08 UTC is unresolved: ask whether he meant Q67.**

**Later questions for him, written down but not yet put:** the lesson number box that holds `x = 3` while the server credits it (1,003 boxes); whether "simplest form" boxes should refuse unreduced fractions; which of the 26 boxes should carry the form rule (17 carry it on the prompt alone); `ClassroomSync.jsx` / `linkStudentToClassroom` unused; a wrong factorisation does not shake; the refused-split message wording.

**Filing owed, not urgent:** #848's ledger record moves to `on-main/`.

**For the tenancy work:** 98 no-argument `districtStampFor()` calls in 25 files (the 11:00 section).

**Worktrees and logs in this session's container are not needed by a successor:** every tree above is rebuilt from a pushed branch or patch by the command named.

### State, 11:00 UTC on 2026-12-20: the five-commit Step Algebra grading stack passes my checks (Q72); B1 and S1 recuts move

- **Five-commit stack** (LATEX-EXPONENT 2 commits, sha256 `9cb349e4…eb0a`; RELATION-SPECIAL-SOLUTIONS-3 A, B, C, sha256 `5f15f412…23ed`; all audited TAKE): on `e281c2f33` by `git am` in `/home/user/mm-verify`, head `8aaa2e6d9`, tree `0fb3c471b8e9` (not pushed). My checks: ledger 0; first-load within baseline; platform suite 21,580 passed, 0 failed, 2 skipped. Every commit is a ledger box (d) grading fix with no switch, so it is shown to the owner first: Q72. To push as `claude/pr-step-algebra-special-solutions` only on his yes.
- **Solver Race B1 recut 2**: audit TAKE at 10:19 UTC, nothing owed (lane `claude/lane-solver-race-fixes` at `6cf63cea`, `SOLVER-RACE-VARIETY.patch` sha256 `34a3952c…faefaa`). Stack A1 → C1 → B1 on `e281c2f33` rebuilt by me in `/home/user/mm-pro`: trees `9775b88d67f6`, `ad8b9fb8be74`, `242cd9d62f76`. My suites running (logs `b1-*`). The audit's wording for the pull request: no other structure's generator changes; a race's later rounds can change through the distinct-answer draw.
- **Goal setting S1 recut** delivered 10:39 UTC (lane at `2fc2c7f2`, `slice-patches/S1.patch`, sha256 `cc6b784a…ea0c`, on the GOALS-0 final commit, tree `719617aecf21`; three new callables, manifest 272 → 275; `GOAL_WRITES_UNLOCKED` false). With the audit. Lane told to build S1b on top now.
- **Answer-checker combined cut** (lane at `c3db58b24`, sha256 `475eaf90…af63`): superseded before audit; the lane is recutting with my 08:00 and 08:08 rulings. Audit told to hold.
- **For the tenancy work, corrected count:** `districtStampFor()` with no argument is called 98 times in 25 files under `functions/` on `main` (checked by me with `git grep -c`). Each stamps the current district, not the caller's; right only while `requestDistrictFromAccount` is off. This replaces the earlier note naming five lines in `accountsFunctions.js`.

### State, 10:25 UTC on 2026-12-20: the substitution engine passes my checks; Q71 asks the owner to open it

- **TYPED-SUBSTITUTION-ENGINE recut** (solver lane, slice 2; sha256 `2ca824d6…f95e`; audit TAKE): on `e281c2f33`, my local commit `bf20c631ec60`, tree `b3191d269cac` (in `/home/user/mm-pro`, branch `tmp-tse`, not pushed). My checks: ledger 0; first-load within baseline; platform suite 21,579 passed, 0 failed, 2 skipped. One new pure file, `functions/shared/algebra/typedSubstitution.mjs`, imported by nothing, with its tests and ledger record. To push as `claude/pr-typed-substitution-engine` only on the owner's yes to Q71.
- **Five-commit stack** (LATEX-EXPONENT 2 + RELATION-SPECIAL-SOLUTIONS-3 A, B, C) rebuilt on `e281c2f33` in `/home/user/mm-verify`: trees `61f5d2623d5e`, `a6d1ef9e2c30`, `fe6aaa849b3d`, `15c143e977dd`, `0fb3c471b8e9`, as audited. Ledger, first-load and the whole suite running.

### State, 10:05 UTC on 2026-12-20: GOALS-0 FINAL is audited TAKE and passes my checks; Q70 asks the owner to open it

- **GOALS-0 FINAL** (`claude/lane-goal-setting-build` at `a4ae4a7e`, `slice-patches/GOALS-0.patch`, sha256 `1e27409a…5e88`): audit TAKE at 09:07 UTC, nothing owed (one stale word in runbook Block 8, "two" indexes where there are three, to be fixed in the S1 cut). Rebuilt by me on `e281c2f33`, tree `ced929180c6c` (local commit `044feef6f`, not pushed). My checks: ledger 0; `test:rules` 258 of 258 and 414 of 414; first-load within baseline; platform suite 21,568 passed, 0 failed, 2 skipped. To push as `claude/pr-goal-setting-foundation` only on the owner's yes to Q70. It changes `firestore.rules`, `firestore.rules.district-draft`, `firestore.indexes.json` (three composite indexes, the first time-to-live policy); merging it deploys nothing.
- **LATEX-EXPONENT pair** (`tmp-lx`, tree `a6d1ef9e2c30`): my run: ledger 0, first-load within baseline, platform suite 21,568 passed, 0 failed. The five-commit stack with the special-solutions cuts is still to be run whole before the owner is asked.
- **Solver Race B1 recut**: audit TAKE WITH ONE CHANGE at 09:02 UTC (the whole-number divide deals `x/d = ±1` in 60% of Foundation rounds). Ruled: draw divisor and quotient, right side never ±1, pinned by a test. Lane recutting; back to the audit for that delta.
- **Goal setting S1b rulings** (09:15 UTC): the combine-accounts answer lists the goal collections only when the switch is on for the caller's district; the root-only pre-production reset preview lists them always (to be named to the owner with the pull request); goals stay with the retired account, typed words deleted at the merge, not re-keyed.
- **FORM-RULES recut + PATH-SHAPE-GUARD**: built, lane's gates running; first-load measured by the lane at zero code bytes. Not yet delivered.

### State, 09:35 UTC on 2026-12-20: three more cuts rebuilt and checked by me; nothing opened, nothing merged

`main` is still `e281c2f33`; nothing is deployed; #850 to #853 are open, green and `clean`, none approved to merge (Q61, after the release).

| Cut | Where | Rebuilt by me | My checks | Next |
| --- | --- | --- | --- | --- |
| SIGNIN-AFTER-MARK (deleted student: a Google sign-in landing during the deletion) | lane `0c6b915`, patch sha256 `402ccd6b…0947`; audit TAKE | on #851's head `fcaa8301af91`, tree `fb7d6d208d29` (local commit `7e207a82081e`, not pushed) | ledger 0; roster emulator 20 of 20; student-deletion emulator 46 of 46; platform suite 21,561 passed, 0 failed, 2 skipped | It sits on #851, so the owner is asked to open it only after #851 is on `main` |
| GOALS-0 FINAL (goal setting: rules blocks, indexes, the time-to-live policy, readiness, runbook Block 8; no screen, no function) | `claude/lane-goal-setting-build` at `a4ae4a7e`, `slice-patches/GOALS-0.patch`, sha256 `1e27409a…5e88` | on `e281c2f33`, tree `ced929180c6c`, as the lane states | ledger, `test:rules`, first-load and the platform suite running at the time of writing | With the audit for the delta (the past-goals index, its test, the three additions). Then the owner by number: it carries rules and the first time-to-live policy |
| SV-0 (student view slice 0: the measuring driver only, one test-harness file, no product code) | builder board READY row of 05:23 UTC; `claude/lane-student-view-build` at `a533686d4`, `slice-patches/SV-0.patch`, sha256 `1258dc2e…99e8`; builder audit TAKE, nothing owed | on `e281c2f33` by `git am`, commit `9f08a01ed456`, tree `7ba7b7a2ea27`, as the builder lead states | `node --check` on the driver; the 63 platform tests in files that name it: 63 passed, 0 failed. CI does not run this driver | Q69: the owner's yes to open it |

Builder board read at `3efeb2714`: the SV-0 row above is the only thing put to this side; SV-1a is not yet audited.

Still running on my side: the whole suite on the square-root pair (LATEX-EXPONENT), then on the substitution engine recut; the five-commit stack with the special-solutions cuts after that.

### State, 09:10 UTC on 2026-12-20: #850, #851, #852 and #853 are all green and clean; none merged

| # | Head | Checks (both pages read) | State |
| --- | --- | --- | --- |
| #850 | `eaa98027d24d` | 87 passed, 8 skipped, none failed | `clean` |
| #851 | `fcaa8301af91` | 99 passed, 3 skipped, none failed | `clean` |
| #852 | `b7edad65cd14` | 87 passed, 7 skipped, none failed, after the ONE re-run of the callable-isolation job (the chance failure explained in a comment on the pull request) | `clean` |
| #853 | `9cdef842ea19` | 14 passed, 14 skipped, none failed | `clean` |

**No merge is approved, and the owner chose to release `e281c2f33` first.** After the release, each merge is asked by its number (Q61 a to d), #853 first; trial-merge each on `main` as it stands before its merge (the later ones after the earlier have landed: #851 and #852 both add ledger records; #850 touches `src/` only).

### State, 09:00 UTC on 2026-12-20: #852's failed job re-run once; the profile is in; SIMPLIFY-MEMO commissioned; Q68

- **#852:** run 50596976369 completed with only the callable-isolation job and the gate failed; **failed jobs re-run ONCE at 08:31 UTC** (the one allowed). If it fails again it is to be investigated, not re-run.
- **The profile** (`docs/plans/2026-12-20-step-algebra-next-where-the-time-goes.md`, housekeeping lane at `0ba61274a`; read-only, not audited): on Next to the auto-open question, at 4× CPU, the worked-example replay run inside `QuestionEngineBody`'s render is 46% of the long task; the engine's `simplifyExpression` 36% (mathjs `buildRules` rebuilding the rule set on every call 12%); `isSolvedEquation` → `expressionIsVariable` 19%; React `commitRoot` 24%; `safeMath` parse 4%. On the Practice step (after `WORKED-EXAMPLE-LAZY`) no single item stands out. Scratch variants in node, first call: base 60.0 ms; a simplify memo 42.4; V2 (simplify memo plus a short path in `expressionIsVariable`) 39.7; the rule set built once 44.0; identical example in all. The browser cannot rank them (±100 ms).
- **Commissioned from the housekeeping lane, after `CALLABLE-ISOLATION-ID` (tests only, first):** `SIMPLIFY-MEMO.patch` = V2, on `WORKED-EXAMPLE-LAZY`'s commits; my written go-ahead for `functions/shared/algebra/algebraAstEngine.mjs`, this job only; same proof bar as the held parse memo. **Not to be built:** moving the replay after first paint (the example would appear after the question). With the owner as Q68.

### State, 08:45 UTC on 2026-12-20: Solver Race A1+C1 passed my checks (Q67 asked); #851 and #853 green; a chance failure on #852; more verdicts

- **Solver Race A1 + C1, ready, not pushed.** Head `e16a9376d627097aaa88c340451b3ba39d3226d7` (A1's three commits then C1's three, by `git am` of the lane's two patches, sha256 `2a68fe71…f583` and `325afe17…a352`, on `0d9823305`), tree `190d12d3e43c` (the audited one). My run: ledger 0; build and first-load within baseline; whole platform suite 21,592 tests, 21,590 passed, 0 failed, 2 skipped; `test:live-challenge-launch:emulator` 10 of 10. Trial merge on `e281c2f33`: clean, tree `ad8b9fb8be74`, ledger 0, its tests 82/82. **On the owner's yes to Q67:** push `e16a9376d627` as `claude/pr-solver-race-fixes`, open against `main`. B1 (variety) follows as its own pull request after its recut.
- **#851: green** (99 passed, 3 skipped, none failed, both pages; `clean`). **#853: green** (14 passed, 14 skipped; `clean`). **#850:** running. **#852: one job failed by chance**, "Firestore rules and emulator certifications (2/4, another district through the callables)": `touchCounter.mjs` `plainWord` keeps a path segment that looks camelCase, and the made-up room id `spoPryqVxhhxahmEtqKs` has that shape, so it was not written `{id}`. Not the change (no callable, nothing in that test). One comment on the pull request; **the one re-run is owed when run 50596976369 completes** (a reminder is set). The housekeeping lane fixes the test as `CALLABLE-ISOLATION-ID.patch` and searches for the same rule elsewhere. **No merge before the release.**
- **Audit verdicts:** `PATH-SHAPE-GUARD` TAKE WITH ONE CHANGE (the number branch comes off Path: the Path server credits `x = 3` in a number box; lessons already hold it on screen while the lesson server credits it: a question for the owner later); `FORM-RULES` logic TAKE (first-load recut owed; my rulings: i-first spellings stay right; a better sentence on the root boxes; `answerForm` added to the family-version check).
- **`SIGNIN-AFTER-MARK` final** (lane at `0c6b915`; sha256 `402ccd6b…0947`): on #851's head it gives tree `fb7d6d208d29`; my commit `7e207a82081e` in `/home/user/mm-verify`; commit C read by me. My run: its emulator suite passed; the whole suite running; **`test:student-deletion:emulator` still to run (I called it by a wrong name).**
- **`GOALS-0` re-issued** with the audit's three additions (commit `f19a35e2`, tree `5eae937dcd93` on `48dc73cc1`, sha256 `332ef73a…961c`) and readiness line 15; **one more commit owed** (the past-goals index, for S1's defect C), then the audit's delta, then the owner. S1's recut with defects A, B, C is owed; S1b (merges and resets) before S2.
- **My suites running in `/home/user/mm-pro`:** `LATEX-EXPONENT` on `e281c2f33` (head `091d73283046`, tree `a6d1ef9e2c30`), then `TYPED-SUBSTITUTION-ENGINE` (my commit `bf20c631ec60`, tree `b3191d269cac`); logs `lx-*`, `tse-*`.

### State, 08:30 UTC on 2026-12-20: the solver-support design is audited and revised (Q65, Q66); FORM-RULES sent back on first load; PATH-SHAPE-GUARD with the audit

- **Solver as a support on solving questions** (`claude/lane-solver-anywhere-design` at `3e845e963`): audit CHANGES, all six made by the lane's account; **the revision was not re-read by the audit.** The points that matter: a supported attempt earns `SUPPORTED_CREDIT` 0.75 in mastery, is not an independent success, and does not count toward the Recovery gate (`practiceMastery.mjs`): told to the student before the first move and to the teacher at the switch; the flag is set at the first submitted move, not at Start; six named-error or property-revealing items never offered; slice 3 does not wait for the held memo but for a measured interaction budget, `LATEX-EXPONENT` and the record slice. With the owner as Q65 (the design and building it switched off) and Q66 (an accommodation: his, needs policy).
- **`FORM-RULES` (Q51, Q52)** delivered (`claude/lane-answer-checker-survey` at `b0e04cab1`; head `318c31715`, tree `d7749aeef`, sha256 `0a43788f…f21b`, on `CHECKER-FIXES`): **sent back by me before the audit's verdict: it adds 1,783 raw (711 gzip) bytes of real code to the first load; must be zero.** Also to be judged: it changes `scripts/lib/gradingParityAudit/audit.mjs` (a follow-through value written as a fraction on a fraction box) and two assertions in `typedEntryScreens.test.mjs`. The audit reads the logic now.
- **`PATH-SHAPE-GUARD` (Q53)** delivered (head `ed033fffa`, tree `40a1a225e`, sha256 `36fa2006…8e2e`; screen only; first load unchanged): with the audit. The two conflict in `pathResponseEntry.js` and two ledger records; the lane is asked for a combined cut on #852's head.

### State, 08:15 UTC on 2026-12-20: audit TAKEs on Solver Race B1 and the SIGNIN-AFTER-MARK recut; two rulings; Q63 and Q64 for the owner

- **Solver Race B1 `SOLVER-RACE-VARIETY`: audit TAKE** (the stack applies on `e281c2f33`: trees `9775b88d`, `ad8b9fb8`, `1457c605f129`; 14,400 generated questions checked, 0 problems). **My two rulings, a recut owed:** a round whose answer is "All real numbers" or "No solution" is never round 1 when the band has another structure (the rotation made it round 1 in half of Advanced absolute-value inequality races); Foundation `divide` is dealt with a whole-number right side, not `x/6 = 3/2` (the owner may overturn: Q64). **A fact for the owner (Q63):** `main`'s distinct-draw fallback already deals rounds from outside the chosen band: literal equations 60 to 90% of rounds at 10 rounds, absolute-value equation and inequality Challenge 90 to 95%, mixed Challenge 30%, all else 0%; unchanged by B1.
- **`SIGNIN-AFTER-MARK` recut: audit TAKE.** One commit owed (the guard to skip only a non-empty different `studentId`); the uid-route residual is written down, not built. It then applies on #851's head.
- My run on Solver Race A1+C1 continues in `/home/user/mm-pro`.

### State, 08:00 UTC on 2026-12-20: my suites passed on SOLVER-RACE-LATEX and WORKED-EXAMPLE-LAZY; Q62 asked; more audit verdicts

- **`WORKED-EXAMPLE-LAZY`, ready, not pushed.** Head `218e37899164a537bb5fa800ffdaad47ca2c8066` (six commits by `git am` of the lane's patch, sha256 `d894f699…f8ca`, on `0d9823305`; in `/home/user/mm-pro` and the scratch worktree `wt-we`), tree `a32d308c9c82`. My run: build, first-load budget within baseline; whole platform suite 21,569 tests, 21,567 passed, 0 failed, 2 skipped. Trial merge on `e281c2f33`: clean, tree `f7e43b53ac46` (ledger and its tests on the merged tree NOT yet run: do that before opening). **On the owner's yes to Q62:** push `218e37899164` as `claude/pr-worked-example-lazy`, open against `main`.
- **`SOLVER-RACE-LATEX` (A1)** passed my run alone (`c9e854632`, tree `ec3cc429b147`): first-load within baseline; suite 21,578 tests, 21,576 passed, 0 failed. **A1 and C1 go as ONE pull request:** C1 applied on A1 by `git am` (sha256 `325afe17…a352`) gives head `e16a9376d627097aaa88c340451b3ba39d3226d7`, tree `190d12d3e43c` (the audited one); it merges cleanly on `e281c2f33` (tree `ad8b9fb8be74`). My run on that head (ledger, build, first-load, whole suite, `test:live-challenge-launch:emulator`) is going in `/home/user/mm-pro`; logs `src1-*` in the scratchpad. Then the owner by number.
- **Audit TAKE: `RELATION-SPECIAL-SOLUTIONS`** (its family 422/840 right before, 840/840 after, nothing wrong accepted), with one regression sent back for a third commit: `(x^3)^(1/3) = x` was right and commit B refuses it (mathjs gives a complex value for a negative base to a fractional power).
- **Delivered, with my audit:** Solver Race B1 `SOLVER-RACE-VARIETY` (stack tree `4c07a3f0eafd`, sha256 `b3601ff8…2454`); the lane found that `main`'s distinct-draw fallback ALREADY leaves a chosen band when it runs out (a Challenge absolute-value race is 1 Challenge round and 9 Advanced): the audit is asked to count it, because the owner said "no borrowing" (Q47). `SIGNIN-AFTER-MARK` recut with my rulings (tree `a97559460b3c` on rows 1 and 2 on `e281c2f33`, sha256 `8edfa887…8dc2`). The design "solver as a support on solving questions" (`claude/lane-solver-anywhere-design` at `7bca189f7`; questions T1 to T8), for the owner's Q44 yes.
- **Still owed my suite:** `LATEX-EXPONENT`, `TYPED-SUBSTITUTION-ENGINE`. **Still owed by lanes:** `GOALS-0` final cut (three audit additions and the past-goals index), S1 recut (three defects), the profile page, `FORM-RULES` and `PATH-SHAPE-GUARD`.

### State, 07:45 UTC on 2026-12-20: #850 to #853 opened on the owner's yes; the release comes before any further merge; S1 sent back

- The owner: "Q56-60 I accept your recommendations. And accept all of your other recommendations". **Opened at 07:33 UTC, base `main` `e281c2f33`, I am subscribed to all four:**

| # | What | Branch | Head | Audit | My run |
| --- | --- | --- | --- | --- | --- |
| #850 | Solver no-shake slice | `claude/pr-solver-no-shake` | `eaa98027d24d` | TAKE | suite 21,569/0, first load within baseline |
| #851 | Deleted-student fixes (two commits) | `claude/pr-link-deleted-student` | `fcaa8301af91` | TAKE | suite 21,561/0, emulator 16/16 |
| #852 | Answer-checker fixes | `claude/pr-checker-fixes` | `b7edad65cd14` | TAKE (three reads) | suite 21,579/0, acceptance audit 0 false negatives |
| #853 | Two chance-failing tests | `claude/pr-answer-history-test-isolation` | `9cdef842ea19` | TAKE | emulator 664/664 and 12/12 |

- **NO MERGE IS APPROVED.** Each is asked by number when green (Q61 a to d). **And the owner accepted "release first": do not merge any of them before the release of `e281c2f33`, or the release pages and `main`'s checks must be redone.** The release is Q12, his yes by number, when he says he has about 90 minutes. #852 and #851 both touch `functions/`; #852 after #848 was planned; expect ledger conflicts between them only if they touch the same record file (not checked pairwise: trial-merge each on `main` as it stands before its merge).
- **Accepted:** Q56 (option A held), Q44 (solver on solving questions for practice and classwork, teacher's choice, never tests: a short design is owed; the solver-anywhere design lane is the place), Q47 (no borrowing), Q49d and Q49e. Open: Q49a to c.
- **Goal setting S1: audit TAKE WITH CHANGES, sent back.** Inert as shipped; three defects reproduced: (A) `setMyGoal` stamps with `districtStampFor()` without the caller, so with `requestDistrictFromAccount` off a district-b student's goal is stamped `tx-desoto`; (B) the verdict reads the history week containing the goal's end, which keeps changing until Sunday; (C) past 60 goals the running goal is lost and a second can be set. Also: reads per call, `\p{Cf}` stripping, merges and resets handled in code. **A finding for the tenancy work, not checked by me:** the no-argument `districtStampFor()` also appears in `functions/accountsFunctions.js` (the audit names lines 128, 186, 320, 1111, 2316); it is right only when request-district is on; to be read before a second district exists.

### State, 07:35 UTC on 2026-12-20: the test-isolation patch passed my checks; Q60 (open it) asked; S1 and the special-solutions fix delivered

- **`ANSWER-HISTORY-TEST-ISOLATION`, ready, not pushed.** Final cut on `main` `e281c2f33`: `git am` of the lane's patch (sha256 `80d0b2ac…4aef`, from `claude/lane-integrator-housekeeping` at `2dd979fad38a`) gives head `9cdef842ea19351330a73cf4cf19a72107ea8abb`, tree `021dac0ee2f9` (the lane's), 4 commits, two test files only. The audit read the first three (TAKE); the fourth is its two cosmetic notes, read by me: the title says what the test does, and only the unreachable `if (ended)` branch is removed, its live assertion kept unconditional. My run: `test:challenge-finish` 664 of 664; `test:my-path-journey:emulator` 12 of 12; the platform tests that read these files 1,172 of 1,172; lint 0. **On the owner's yes to Q60:** push `9cdef842ea19` as `claude/pr-answer-history-test-isolation`, open against `main`. The lane's commits carry the lane's session link.
- **Goal setting S1 delivered** (`claude/lane-goal-setting-build` at `d1f7dcee`; commit `24433bcb8d58`, tree `ff5c71c46209` on GOALS-0 `afde32c47ffc`; sha256 `a79895f2…2518`): three new callables `suggestMyGoals`, `setMyGoal`, `getMyGoal`; `permanentlyDeleteStudent`'s collection list gains three names. With my audit. **GOALS-0's three audit additions (gather test, `{path=**}` static test, runbook lines) are STILL OWED by the lane; asked three times; GOALS-0 does not go to the owner without them.** I required: merges and the pre-production reset not handling goal records must be a hard readiness condition for turning the switch on.
- **`RELATION-SPECIAL-SOLUTIONS` delivered** (`claude/lane-relation-special-solutions` at `6d94b502`; two commits on the `LATEX-EXPONENT` pair on `48dc73cc1`; trees `2337d4cb3723` then `ab359bfdab4c`; sha256 `741fa052…ed5d`): exact verdicts for polynomial relations whose difference is a constant (also fixes every right "No solution" for such a relation, refused today), and a hole check on the all-reals branch. With my audit. The lane's further findings, not fixed: an identity with a hole is unanswerable in the workspace (no ≠); `x(x+2)` is read as a function call; "All real numbers" for `2^x > 0` is refused.

### State, 07:10 UTC on 2026-12-20: CHECKER-FIXES passed my checks; Q59 (open it) asked; audit TAKEs on Solver Race C1 and SIGNIN-AFTER-MARK; the fuzz is clean on `main`

- **`CHECKER-FIXES`, ready, not pushed.** My commit `b7edad65cd14408727e70a3f733bcdfbccc9885d` on `48dc73cc1` (the lane's third cut, sha256 `06f41fd3…cf3e`, by `git apply --binary --index`; tree `5a958a5aebb8`, the audited one). My run: ledger 0; build and first-load budget within baseline; `audit:answer-acceptance` 29,789 known-correct variants, 0 false negatives; whole platform suite 21,581 tests, 21,579 passed, 0 failed, 2 skipped; my mutation (the over-long check removed from `withoutTrailingFullStop`) turns `trailingFullStop.test.mjs` red. Trial merge on `e281c2f33`: clean, tree `2ceac96034aa`, ledger 0, 36/36. Changes what is marked right, no switch: Q59. **On the owner's yes:** push `b7edad65cd14` as `claude/pr-checker-fixes`, open against `main`. To redo: apply `slice-patches/CHECKER-FIXES.patch` from `claude/lane-answer-checker-survey` at `ebf6695eb` on `48dc73cc1`.
- **Audit TAKE: Solver Race C1** `SOLVER-RACE-DONE-AT-ISOLATION` (lane at `c6a8b2c6`; on A1, tree `190d12d3e43c`; on `e281c2f33` + A1 + C1 tree `ad8b9fb8be74`; sha256 `325afe17…a352`). A1 and C1 go as one pull request after my suite. Optional later: a Pre-Flight warning on `verifyCandidates:false` outside Solver Race. For the owner, unchanged: the refused-split message says what to reconsider, not why.
- **Audit TAKE: `SIGNIN-AFTER-MARK`** (tree `b4a678404625`, sha256 `bcbb36e2…fb84`). My rulings for its final cut: drop the `linkedEmail` re-read, keep the directory re-read; and close an OLDER hole on `main` in the same patch as its own commit: a half-finished unlink followed by a link to another student lets a deletion of the first student delete the second student's Auth account by email; guard: skip an email whose directory entry names another student.
- **`SOLVER-PARSE-MEMO` stays HELD.** The lane's wider proof (done before my hold reached it): verdicts identical; no time gained on device or server; and it found the memo could hold 70 MB before a size cap (now under 10 MB). Patch on the lane branch at `a1ea46333`, tree `bd4a0a575b5a`.
- **Grader fuzz on `main` `e281c2f33`, seed 2026-12-20 at nightly settings: 145,383 cases, 0 failures** (lane's run). A case that failed on `0d9823305` (`-0+\` in Algebra 2 "Root 3") is fixed by #848.
- **My suites still running** in `/home/user/mm-pro`: `SOLVER-RACE-LATEX`, then `WORKED-EXAMPLE-LAZY`. Still owed after: Solver Race C1, `LATEX-EXPONENT`, `TYPED-SUBSTITUTION-ENGINE`, the test-isolation final cut, `GOALS-0` final cut.

### State, 06:25 UTC on 2026-12-20: `main` is green on `e281c2f33`; the release pages carry the result; every release condition is met

- **`main`'s own checks on `e281c2f33c483529aae51ee86dcca6b5aaa9e33f`: 104 check runs, 101 passed, 3 skipped, none failed; the `ci.yml` push run concluded success at 05:54 UTC** (both pages read at 06:08 UTC). Filled into both release pages. Issue #841 is closed. **The release (Q12) can be asked of the owner by number for exactly `e281c2f33`, while `main` stays there; any further merge needs the pages and the checks again.** The owner has been told to say when he has about 90 minutes.

### State, 06:20 UTC on 2026-12-20: the deleted-student pair passed my checks; Q58 (open it) asked; my suite on CHECKER-FIXES started

- **`ROSTER-LINK-EXISTS` + `LINK-GOOGLE-DELETED`, ready, not pushed.** In my worktree, two commits of mine on `48dc73cc1` made by `git apply --index` of the lane's two patches (sha256 `bf761fcb…6c1a` then `7910da37…65a9`, from `claude/lane-roster-link-deleted-students` at `e15cac6`): head `fcaa8301af91f9a25164b490b0c20f97f8f5d8b5`, tree `5eec7e5a1181`. On `0d9823305` the same patches give the audited trees `8d43a4896368` and `6e5e3d4de388`. My run on `fcaa8301a`: ledger 0; whole platform suite 21,563 tests, 21,561 passed, 0 failed, 2 skipped; `test:roster-link-deleted-student:emulator` 16 of 16. Trial merge on `e281c2f33`: clean, tree `0974b61c6b42`, ledger 0, ledger and CI-split tests 17/17. Changes three existing functions (`linkClassroomRosterBatch`, `linkGoogleAccount`, `linkStudentToClassroom`), no switch: shown to the owner as Q58. **On his yes:** push `fcaa8301af91` as `claude/pr-link-deleted-student`, open against `main`. The local commit is only in `/home/user/mm-verify`'s object store: to redo, apply the two patches in order on `48dc73cc1`.
- **`CHECKER-FIXES` third cut rebuilt:** `git apply --binary` on `48dc73cc1` gives tree `5a958a5aebb8` (the audited one); my commit `b7edad65cd14`; merges cleanly on `e281c2f33` (tree `2ceac96034aa`). My run (ledger, build, first-load, `audit:answer-acceptance`, whole suite) is going in `/home/user/mm-verify`; logs `cf3-*` in the scratchpad.

### State, 06:10 UTC on 2026-12-20: SOLVER-NO-SHAKE passed my checks; Q57 (open it) asked; my other suite runs restarted

- **`SOLVER-NO-SHAKE`, ready, not pushed.** Commit `eaa98027d24d` (the lane's, by `git am` of `slice-patches/SOLVER-NO-SHAKE.patch`, sha256 `f727a26a…5f40`, on `0d9823305`), tree `b0652ab4b5e0`. My run: build, first-load budget within baseline; whole platform suite 21,571 tests, 21,569 passed, 0 failed, 2 skipped; my mutation red. Trial merge on `main` `e281c2f33`: clean, tree `76ac29b98340`, ledger 0, its tests with the ledger and guard tests 37/37. **On the owner's yes to Q57:** push `eaa98027d24d` as `claude/pr-solver-no-shake`, open against `main`.
- **My background run was stopped at its two-hour limit** after the no-shake suite; `SOLVER-RACE-LATEX` had reached test 12,468 with none failed and is restarted from the beginning, then `WORKED-EXAMPLE-LAZY` (both in `/home/user/mm-pro`; logs `srlatex-` and `welazy-` in the scratchpad). Both merge cleanly on `e281c2f33` (trees `9775b88d67f6` and `f7e43b53ac46`). The roster pair's run in `/home/user/mm-verify` was at test 20,135 with none failed.
- Still owed my suite after those: `CHECKER-FIXES` third cut, `LATEX-EXPONENT`, `TYPED-SUBSTITUTION-ENGINE`, the test-isolation final cut, `GOALS-0` final cut.

### State, 06:00 UTC on 2026-12-20: the release pages are refreshed for `main` `e281c2f33`; the release now deploys every function; a publish step for the owner

- Both release pages are written for a release of exactly `e281c2f33` (a helper's edits, read by me; I checked the plan output and the tool's rule myself). **`main`'s own checks on `e281c2f33` were still running at 05:55 UTC (51 passed, 40 running, 9 queued, none failed): the pages say NOT YET READ. Whoever reads them green (BOTH pages of check runs) fills that line in.**
- **A consequence of #849 I did not foresee when I recommended merging it: the release plan now prints `Functions: all 272`, not `270 of 272`.** #849 changed three seed files under `functions/seeds/pathQuestionBank/`; no function imports them (the code opens them by name), so the release tool cannot tell which functions they reach and deploys every one (`selectFunctions`, `scripts/release-firebase.mjs` lines 124 to 142; the plan's own reasons name the three files). Groups, steps and time are unchanged (37, 42, about 83 minutes). **The operator plan's STOP rule was rewritten accordingly:** it used to say STOP on `all 272`; it now says STOP on `all 272` unless the reasons are exactly those three seed-file lines; "the import graph could not be built" is still a STOP. The owner is told.
- **A new step for the owner after the release (operator plan section 5.1):** as root administrator, Administration → Path content coverage → "Course Path release" → "Publish certified course Path release" (expected `0 added · 6 changed · 1155 unchanged`; release id `course-path-v2-b38a3afd85b50fc7` to `course-path-v2-9b384eb9b572eec5`). Students keep the old questions until then; leaving it a day is safe. Read from the code, never tried: the pages mark what is not verified (which release production serves today; how long the publish takes; how a teacher gets the four reworked lesson questions, which no release step deploys).
- 32 merges since live; 13 visible, 19 not. Path admin now carries new content (one manifest file).

### State, 05:35 UTC on 2026-12-20: #849 merged on the owner's yes (`main` is `e281c2f33`)

- The owner: "Q55 yes, merge 849 when green". **#849 merged at 05:22 UTC; `main` is `e281c2f33c483529aae51ee86dcca6b5aaa9e33f`**, tree `e595c76863d9`. Nothing deployed. `main`'s own checks on this commit: not yet read (read BOTH pages of check runs).
- **The release pages are now one pull request behind** (they are true for `48dc73cc1`). Owed before Q12 is asked: #849 added (32 merges since live); the plan recomputed, because #849 changes `functions/seeds/pathQuestionBank` and `functions-path-admin/release`, so the function groups and "nothing to publish" may change; **a new operator step: the root administrator publishes the new My Math Path release after deploy** (`publishCoursePathReleaseV2`; students keep the old release until then); `main`'s checks green on `e281c2f33`.
- Patches cut on `48dc73cc1` or `0d9823305` need a trial merge on `e281c2f33` before they are opened; lanes are told.

### State, 05:30 UTC on 2026-12-20: the two release pages are refreshed for `main` `48dc73cc1`; a correction to my check counts; audit verdicts; option A held

- **The release pages are true for a release of exactly `48dc73cc1`** (`docs/plans/2026-12-19-what-the-next-release-carries.md`, `docs/plans/2026-12-19-second-release-operator-plan.md`), written by a helper of mine and spot-checked by me (31 merges since live `33782fbd1`; `firestore.rules` changed in #811, #844, #843; indexes, database rules, `firebase.json` and `functions-path-admin` unchanged; the callable pin 245). Its numbers, each recomputed from the code and stated with its method on the pages: 272 functions (268 live; added `finishLatePass`, `getTestItemAnalysis`, `reduceStudentAnswerHistory`, `setStudentDataCaptureSwitch`; none removed); the plan 270 of 272, 37 groups, 42 steps, about 83 minutes. **Not verified, and the pages say so:** the release tool was not run (the plan comes from its planning code, which reproduces the published plan for `51c80e807`); the 96-cell rules finding not re-counted; live first-load bytes not re-measured; whether a rollback removes the four new functions. **Both of the owner's release conditions are met; Q12 can now be asked by number.**
- **A correction to my own counts.** I reported `main`'s checks as "97 passed, 3 skipped" on `870565b4e`, `0d9823305` and `48dc73cc1`. That was the first page of 100 only. On `48dc73cc1` there are 104 check runs: **101 passed, 3 skipped, none failed** (the second page is 4 passed; the push run of `ci.yml` concluded success at 04:39 UTC). The earlier commits' second pages were not read by me; their push runs concluded success.
- **Audit TAKEs since 05:00:** `CHECKER-FIXES` third cut on `48dc73cc1` (tree `5a958a5aebb8`, sha256 `06f41fd3…cf3e`); `LATEX-EXPONENT` two commits (trees `a103e9e47e61` then `315d004d0ece` on `0d9823305`; applies on `48dc73cc1`; sha256 `9cb349e4…eb0a`). Each owes my suite, then the owner by number.
- **Two older grading faults found by that lane, reproduced by the audit, not reachable from today's content** (3,084 files swept): a true "All real numbers" is refused on inequalities whose squares cancel to a constant (168 of 168); "All real numbers" is accepted for identities with a hole (`x/x = 1`). A fix slice is commissioned from session `session_01L3q7PPpoTtau3YSHSQ8yLY` on `claude/lane-relation-special-solutions` (my written go-ahead for `relationMatchesOriginal`, that job).
- **`SOLVER-PARSE-MEMO` is HELD by me, not sent to the audit** (housekeeping lane at `63e2f110f`; tree `987200b380ca` on `0d9823305`; sha256 `c28af855…2bb1`): it brings the parse count from 302 to 32 and saves no measurable time (a parse is about 3 µs). I told the owner my recommendation of option A was wrong on that point and asked him (Q56) to hold it. The lane does a CPU profile instead (`docs/plans/2026-12-20-step-algebra-next-where-the-time-goes.md`, to come).
- **`ANSWER-HISTORY-TEST-ISOLATION` third commit** delivered (tree `339cb8581b3a` on `0d9823305`, sha256 `c00a5226…9f4c`); with my audit.
- **`GOALS-0` recut on `48dc73cc1`** (commit `afde32c47ffc`, tree `dea3c2d986c6`, sha256 `8f22b7d2…bebd`): one more commit owed with the audit's two tests and the runbook lines. First load: no code joins it; the totals move by +3, +15, +25 gzip bytes from renamed later-loaded files (a variant gave −9, −28, −22); put to the owner in those words.
- **#849:** the owner said "Q55 yes, merge 849 when green" at about 04:57 UTC. Not green yet at this writing; **merge when green, head `018a6c4e6c80` unchanged, `clean`, and record his words on the decisions page in that push.**
- **Lesson for whoever continues:** run the document tests in a worktree that has its dependencies. From `/home/user/mathmaster-platform` (no `node_modules`) 25 fail for that reason alone, and a `grep` at the end of the pipe hides the failure from `&&`.

### State, 05:00 UTC on 2026-12-20: `main` green on `48dc73cc1`; #849 opened on the owner's "Q54 yes"; the release pages are being refreshed

- **`main`'s own checks on `48dc73cc1079e6330abcd9dae1039b3589a83511`: 97 passed, 3 skipped, none failed** (read 04:50 UTC). Issue #841 is closed. **Both of the owner's release conditions are met.** Still owed before Q12 is asked: the two release pages refreshed for #842 to #848 (`docs/plans/2026-12-19-what-the-next-release-carries.md`, `docs/plans/2026-12-19-second-release-operator-plan.md`). A helper of mine is editing them in `/home/user/mm-verify2`, uncommitted; I check its work before it is pushed. If this session ends first: the edits are lost; redo from the brief in this section's title, verifying every count at `origin/main`.
- **#849** (the question fixes): opened 04:50 UTC on the owner's "Q54 yes"; `claude/pr-question-fixes` at `018a6c4e6c80`, tree `a77408a7fc8f`, base `main` `48dc73cc1`. I am subscribed. **Merge: Q55, his yes by number, when green.**
- Builder board read at `83448e61b` (01:49 UTC): it notes `main` and that the remaining design lanes are mine; nothing asked.

### State, 04:50 UTC on 2026-12-20: Q51 to Q53 accepted and given to the survey lane; Q54 still to be answered by number; two more audit TAKEs

- The owner: "I accept your recommendations for the open questions". Q51 to Q53 accepted. **Q54 (open the question fixes) NOT acted on: a general acceptance is not a yes to open a pull request; asked again by number.**
- **Survey lane, after its `CHECKER-FIXES` third cut:** `FORM-RULES` (Q51 and Q52: two field settings, held back on screen by the shape guard so no try is spent; my written go-ahead for the grading files those need) and `PATH-SHAPE-GUARD` (Q53: screen only), both on top of `CHECKER-FIXES`, to my audit, then to the owner.
- **`GOALS-0`: audit TAKE** (applies on `48dc73cc1`, tree `9332ed82f22a`; `test:rules` 258/258 and 414/414 run by the audit). One recut owed with: `districtLaterScreens.js` left untouched if possible (first-load bytes), a gather test for readiness line 14, the static block test refusing `{path=**}` matches, and the runbook line (removing the entry does not turn a TTL off: deploy `"ttl": false` or `gcloud firestore fields ttls update expireAt --collection-group=studentGoalWords --disable-ttl`). Then the owner by number (rules).
- **`TYPED-SUBSTITUTION-ENGINE` recut: audit TAKE** (`9ccb2c783`, tree `da20080528eb`; applies on `48dc73cc1`; no ledger recut needed). My suite owed, after the three already queued.

### State, 04:40 UTC on 2026-12-20: QUESTION-FIXES passed my checks; Q54 (open it) and Q51 to Q53 asked; GOALS-0 delivered

- **`QUESTION-FIXES`, ready, not pushed.** In `/home/user/mm-verify`: commit `58a6d37e5` (the lane's patch, sha256 `dd38ca73…7a6f`, applied with `git apply --binary` on `0d9823305`, tree `83d197b23ec4`) plus my commit `018a6c4e6c80` (an unused import removed from `scripts/content/algebra1M4ExponentsRadicals/l1Exponents.mjs`; its builder re-run gives no other change), **tree `a77408a7fc8f`**. Whole platform suite on `58a6d37e5`: 21,562 tests, 21,560 passed, 0 failed, 2 skipped. Ledger exit 0. Trial merge on `main` `48dc73cc1`: clean, tree `e595c76863d9`, ledger 0, guard and ledger tests 28/28. **On the owner's yes to Q54:** push `018a6c4e6c80` as `claude/pr-question-fixes`, open against `main`. Release note owed: the new Path release id needs the root administrator's publish after deploy.
- **Three proposed checker rules, audited, with the owner as Q51 to Q53** (complex standard form as a box setting; "as a fraction" as a box setting; the Path typed field given the lesson boxes' shape guard instead of accepting `f(x) =`). Nothing is built on them.
- **`GOALS-0` delivered** (`claude/lane-goal-setting-build` at `3412ef19`; commit `1848b4447`, tree `ecf13f9d8c64` on `0d9823305`, sha256 `ff3c4ace…4f8a`): with my audit. Open points I raised: its first-load bytes rise by 2, 27 and 46 (renamed later-loaded files named in first-load lists; "within baseline"): the lane is asked to leave `districtLaterScreens.js` untouched in this slice; and what the owner's release does with the first TTL policy. The lane may build S1 on top meanwhile.
- **`TYPED-SUBSTITUTION-ENGINE` recut** (`9ccb2c783`, tree `da2008052`, sha256 `2ca824d6…f95e`): with my audit, a delta read.
- **`CHECKER-FIXES` third cut** in progress on `48dc73cc1` (lane's work head `4eb095344`, tree `5a958a5ae`), gates running. The ledger tool notes #848's own record "is the merge base's, to move to on-main/": a filing job like #847's, owed, not urgent.
- My suite runs continue in `/home/user/mm-pro`: `SOLVER-NO-SHAKE`, `SOLVER-RACE-LATEX`, `WORKED-EXAMPLE-LAZY`, in that order; results in the scratchpad (`noshake-`, `srlatex-`, `welazy-` `platform.log` and `budget.log`), not kept in the repository.

### State, 04:10 UTC on 2026-12-20: #848 merged on the owner's yes (`main` is `48dc73cc1`); issue #841 closed; audited work waiting for my suites

- The owner: "I accept your recommendation on q50 and merge of 848." **#848 merged at 04:06 UTC; `main` is `48dc73cc1079e6330abcd9dae1039b3589a83511`**, tree `57a81ea10e59`. Nothing deployed. **Issue #841 is closed.** `main`'s own checks on this commit are not yet read. **For a release (Q12, not asked):** those checks green, and the two release pages refreshed for #842 to #848.
- **Audited TAKE, trees rebuilt by me on `0d9823305`, my whole-suite runs in turn (background, in `/home/user/mm-verify` then `/home/user/mm-pro`):**
  - `QUESTION-FIXES` (survey lane `claude/lane-answer-checker-survey`; patch sha256 `dd38ca73…7a6f`; tree `83d197b23ec4`; my local commit `58a6d37e5` in `mm-verify`). I add one commit removing an unused import in `scripts/content/algebra1M4ExponentsRadicals/l1Exponents.mjs`. Release note: the new Path release id needs the root administrator's publish after deploy.
  - `SOLVER-NO-SHAKE` final (solver lane at `e699969e`; sha256 `f727a26a…5f40`; commit `eaa98027d`, tree `b0652ab4b5e0`). My mutation (gate the note too) turns the contract test red.
  - `SOLVER-RACE-LATEX` (lane `claude/lane-solver-race-fixes` at `ba7e6f7d`; sha256 `2a68fe71…f583`; head `c9e854632`, tree `ec3cc429b147`). Grading: `functions/shared/solverRaceEquivalence.mjs` +18 −1.
  - `WORKED-EXAMPLE-LAZY` recut (housekeeping lane at `c4cdc39b2`; sha256 `d894f699…f8ca`; head `218e37899`, tree `a32d308c9c82`). The row must say two existing driver measurements change (hint is two presses; the simplify counter counts again).
  - Each is then asked of the owner by number, with a trial merge on `48dc73cc1` first.
- **Audited TAKE, waiting on the lane:** `CHECKER-FIXES` second cut (tree `ddd9b2c81` on `0d9823305`, sha256 `a3e1a433…80bc`): needs a ledger-only recut now that #848 is on `main` (both create `docs/plans/switch-ledger/functions/shared/typedEntryGuard.mjs.json`); `ROSTER-LINK-EXISTS` and `LINK-GOOGLE-DELETED` (trees `8d43a4896368`, `6e5e3d4de388`; final patch files and gates owed); `ANSWER-HISTORY-TEST-ISOLATION` (tree `b7f031c6cd94`; a third commit owed to defuse a test that would start cutting other files' records on 2027-05-22); `RELATION-SQUARE-ROOT` (tree `a103e9e47e61`; a second commit owed, the same unwrap in `stepAlgebraEquivalence.mjs` `isPolynomialIn`, which marks "All real numbers" wrong on a LaTeX-authored identity with a square; the pair goes as one pull request).
- **Audited TAKE WITH CHANGES, with the lane:** `TYPED-SUBSTITUTION-ENGINE` (a LaTeX-authored board accepts a box with no parentheses). **Building:** Solver Race C1 (I allowed a flag read in `stepAlgebraWorkspaceGrading.mjs` `gradeRelationWorkspace`, on conditions) then B1; `GOALS-0`; `SOLVER-PARSE-MEMO` (my go-ahead extended to `functions/shared/algebra/algebraAstEngine.mjs`, with a proof that no caller mutates a remembered tree, or stop); `SIGNIN-AFTER-MARK`.
- **A finding withdrawn:** the audit's "factoredForm is order-sensitive" was a harness artefact (it called `answerUtils.mjs` without `formSpecificFieldGrading.mjs`); the survey lane showed 644 box instances accept every order. I had told the owner and have corrected it. Three proposed checker rules remain for him later (complex standard form; "as a fraction"; the `f(x) =` prefix across boxes and routes), written up in the survey page, not yet audited.

### State, 02:50 UTC on 2026-12-20: #848 green after one re-run; lanes' deliveries and the audit queue

- **#848** (`3cfb33fb32eb`): **55 passed, 12 skipped, none failed; `clean`; `main` unchanged at `0d9823305`.** The first run failed in one job, "Live Challenge launch at class scale", at its 35-student test: the emulator's Listen stream broke (`RESOURCE_EXHAUSTED: Received message larger than max (1970168680 vs 17825792)`), the client backed off and the test timed out. Not this change (it touches only the typed-entry guard). **Re-run once** (the one allowed): passed on attempt 2. One comment on the pull request says so. The review bot found nothing. **Seen once: if that transport error appears again on another pull request, it is a fault in that test's set-up to be found, not re-run.** Merge: Q50, the owner's yes by number.
- **Goal setting:** the lane's build plan is accepted; it builds on `claude/lane-goal-setting-build` (or its design branch if its environment refuses the push); `GOALS-0` (my territory in one patch: the feature line, the screen entry, three deny-all rules blocks in both rules files, two indexes, the first TTL policy, a readiness line) comes first, to my audit, then to the owner by number. Typed words may not be on for a district until readiness reads the TTL policy ACTIVE.
- **Housekeeping lane** (`def4bb92a`): `WORKED-EXAMPLE-LAZY` delivered on `870565b4e` (head `ef9e4b8cda66`, tree `515cdf2a7504`, sha256 `705b44dc…d0d9`; no grading file): an ordinary Step Algebra question goes from 298 parses and 61 simplifies to 85 and 4; the auto-open question only 302/62 to 282/48; "Try a similar one" on a not-yet-played example opens in 196 to 228 ms instead of 62 to 104. Its order now: the two chance-failing tests, the recut on `0d9823305`, then `SOLVER-PARSE-MEMO`.
- **Deleted-student lane** (`f50a41d`): `ROSTER-LINK-EXISTS` re-issued (tree `3bb7075f797c`) and `LINK-GOOGLE-DELETED` (tree `39da2ace1c37`), both on `870565b4e`; recut on `0d9823305` owed; a third patch `SIGNIN-AFTER-MARK` asked for (a first Google sign-in between the deletion's first read and its mark keeps its sign-in account). `src/ClassroomSync.jsx` is imported nowhere: not removed; a question for the owner later.
- **Solver lane** (`5e059047`): the no-shake recut `c3389fcba` does NOT carry my ruling (audit: NOT YET); the real recut is owed. Slice 2 `TYPED-SUBSTITUTION-ENGINE` delivered (commit `a5a9dceb2`, tree `74731af52` on `0d9823305`, sha256 `288b7774…b353`; a new pure file imported by nothing).
- **Audit queue:** the roster patches, the substitution engine, then the recuts (checker fixes, no-shake, worked example) and `GOALS-0`, the Solver Race slices and the square-root patch as they land.

### State, 02:45 UTC on 2026-12-20 (clock read 02:21 at the opening): #848 opened on the owner's yes; Q42, Q43, Q46, Q48 accepted

- The owner: "841 fix approved.  And accept recommendations". **#848** opened at 02:21 UTC, `claude/pr-fz841` at `3cfb33fb32eb`, tree `57a81ea10e59`, base `main` `0d9823305`. I am subscribed. Its body says "Closes #841", so the merge closes the issue. **Merge: Q50, his yes by number, when green.**
- Accepted: Q42, Q43 (the free solver is not built yet), Q46 (the Solver Race lane's three slices stand; no badge), Q48 (goal setting is to be built switched off; a build lane is started, its rules slice comes to the owner by number).
- Still his alone, open: Q44, Q47, Q49.

### State, 02:40 UTC on 2026-12-20: the goal-setting design is audited and revised; Q48 and Q49 asked

- `claude/lane-goal-setting-design` at `088e6cd28`. Audit: TAKE AS A DESIGN WITH CHANGES (T-TESS quotations exact against the TEA PDF of 4/22/2024). The eight changes are made by the lane's account; **the revision was not re-read by the audit**: the worked-example plan reads "before my next question" and is counted on assignments only; the ladder uses `MASTERY_STATUS` words; a batched teacher reply (4 clicks in the pictured week); typed words in their own record `studentGoalWords/{goalId}` with a Firestore TTL (the platform's first; an operator step) and deleted in every write that ends or lists a goal; the Path leaning toward a goal removed from every release; no call when the district has the feature off; bounded reads; the WWC sentence cited to the guide's page 19.
- **Integrator's cuts when it is built:** the `districtFeatures.mjs` line, a `DISTRICT_SCREENS` entry, three rules blocks, two indexes, the TTL policy. Rules are the owner's yes by number.
- Nothing is built. Q48 (the design and building it switched off) and Q49 (five decisions that are the owner's or counsel's) are on the questions list.

### State, 02:30 UTC on 2026-12-20: Live Challenge findings audited (all reproduce); a build lane started; the goal-setting design is in; Q46 and Q47 asked

- **Audit on the Live Challenge page: TAKE AS A DESIGN WITH CHANGES; all four findings reproduce.** The fact the lane could not know: **none of `d7930709`, `db2dba43`, `89515fe0`, `637ddeca`, `4f1a1b37` is in the live release `33782fbd1`; all are on `main` only.** Live classes have no auto-submit, version 1 of the systems items, repeating literal races, and 6 of 19 correct final boards marked wrong (5 of 19 on `main`). The next release carries those five; the faults below remain on `main`.
- **Build lane started: "Solver Race fixes"**, `session_01L3q7PQ1PByMsmKfqDBkAop`, branch `claude/lane-solver-race-fixes`, from `main` `0d9823305`, one slice at a time, each to my audit and then to the owner before any pull request: **A1** `SOLVER-RACE-LATEX` (grading: `functions/shared/solverRaceEquivalence.mjs` reads the LaTeX the workspace sends before folding; my written go-ahead for that file, that slice); **C1** `SOLVER-RACE-DONE-AT-ISOLATION` (Solver Race questions carry `representSolution:false` and no candidate stage; grading files kept out); **B1** `SOLVER-RACE-VARIETY`, first cut only (no same structure twice in a row within the band, no answer-revealing right sides, no `1*x`; no borrowing from another band). The audit's conditions are in its brief.
- **The lane that wrote the page** (`session_01L3q7PPpoTtau3YSHSQ8yLY`) is on the square-root job (`claude/lane-relation-square-root`).
- **Goal-setting design in:** `claude/lane-goal-setting-design` at `7dd425442`, page `docs/plans/2026-12-20-student-goal-setting-design.md`; with my audit, last in its queue. Questions G1 to G16 and four left to the owner; not on the questions list until the audit has read it.
- **Audit queue now:** the no-shake recut, the checker-fixes recut, goal setting; then each Solver Race slice and the square-root patch as they come.

### State, 02:20 UTC on 2026-12-20: the #841 fix is ready; Q45 (open it) asked; nothing pushed for it yet

- In my worktree only, on `main` `0d9823305`: the lane's two commits (`0950636b7`, `af9b27972`, as cut by `git am` of `slice-patches/FZ841-trailing-backslash-on-fb879ab8.patch` from `claude/lane-classroom-faults` at `1ef4671f5`; they carry no session link, being the lane's) plus my notes commit `3cfb33fb3` (the audit's reverse case). **Head `3cfb33fb32eb`, tree `57a81ea10e59eb63d4549276ca8bbd6785c920c4`.** To redo: `git am` that patch on `0d9823305` (tree `aa081509f6f4`), then append the paragraph to `docs/plans/switch-ledger/notes/classroom-faults.md`.
- Ran on the tree before the notes commit: whole platform suite 21,563 tests, 21,561 passed, 0 failed, 2 skipped; the #841 test red with the fix reverted. After the notes commit: ledger exit 0, guard and ledger tests 28/28.
- **On the owner's yes to Q45:** push as `claude/pr-fz841`, open against `main`, record. The merge is a separate yes.

### State, 02:10 UTC on 2026-12-20: the solver-on-any-question design is finished and audited; Q42 to Q44 asked

- `claude/lane-solver-anywhere-design` at `2f4b7af15`, page `docs/plans/2026-12-20-solver-on-any-question-design.md`. Three audit rounds (TAKE AS A DESIGN WITH CHANGES each time; the last round's changes were exactly my rulings: "Solve my equation" only once the field is final, because 15 of its 34 questions demand a form the solver would otherwise convert on a retry; the Algebra I claim narrowed to single-number items; the value said plainly). The final revision was not sent back to the audit a fourth time: it applies those rulings only.
- **Nothing is built from it.** Q42 (the seven rules), Q43 (build now or wait: my recommendation is wait; the lane's is build the four slices switched off) and Q44 (the owner's alone: may a teacher turn the solver on for questions that measure solving) are on the questions list. The design's S3 and S8 are deferred with Q44.

### State, 02:00 UTC on 2026-12-20: `main` green on `0d9823305`; four audit verdicts; findings from the Live Challenge lane; a new fix lane

- **`main`'s own checks on `0d98233056b03db7fdeea55a601d1b518bde6fb8`: 97 passed, 3 skipped, none failed.**
- **FZ841 (issue #841): audit TAKE.** Same tree `aa081509f6f4` rebuilt by the audit; the nightly's finding reproduced before and gone after at nightly settings; no answer accepted today is refused after. One line owed in the notes (a bare product sign plus a trailing backslash: refused before, graded wrong after), which I add. My whole platform suite on the tree is still running. **Then the owner is asked by number to open it.**
- **CHECKER-FIXES: audit TAKE WITH CHANGES** (lane `claude/lane-answer-checker-survey` at `295bdcfab`, tree `a98540002` on `870565b4e`). The survey claim holds exactly (5,525 verdicts, identical set). Sent back: (1) the full stop reopens the over-long hole (#558): a 241-character wire value ending in "." is cut to 240 and graded; the length check must read the raw value; (2) the device's shape guard (`src/platform/interaction/answerShapeGuard.js`) reads the raw value, so `2 1/2.` is blocked on screen and accepted by the server, and `3 1/2.` gets round the Digital SAT mixed-number rule; (3) Path Graphing reachability is tested at 0.12 while the new rule is exact. Recut on `0d9823305` owed. **For the owner later:** Path and the lesson Graphing2 grader will disagree on near-miss pairs; the lesson grader is not changed; the lane counts the questions.
- **SOLVER-NO-SHAKE: audit TAKE WITH CHANGES.** No wrong answer becomes silent. One change, my ruling: a shake also counts toward "Answer without this step" (`onSlip`, Show the Step); every refusal must still count, only the visible shake is gated. Recut on `0d9823305` owed (first recut `c3389fcba`, tree `b245248c9`, is superseded by the one with this change). Residue for the owner: in the Factor tool an empty or unreadable quotient box still shakes.
- **Solver on any question (design): audit TAKE AS A DESIGN WITH CHANGES** (`claude/lane-solver-anywhere-design` at `5ba11bd88`). Sent back: a blocking engine fact (below), a missing "cubed letter" refusal, counts to reconcile, and the scope: 17 grade 8 questions and no Algebra I is not what the owner asked; the lane works out the widening (the solver offered after the set-up part is graded) as a first-class option. Its questions S1 to S8 go to the owner after the revision.
- **A fault the audit found, in node only, not yet seen in a browser:** the relation workspace refuses the square root when the square arrives as LaTeX (`b^{2}=64`): `squareBase` in `algebraRelationFoundation.mjs:1264-1276` does not unwrap the parenthesised exponent. **New build job** given to session `session_01L3q7PPpoTtau3YSHSQ8yLY` on a new branch `claude/lane-relation-square-root`: reproduce in a real browser first, then `RELATION-SQUARE-ROOT.patch` (my written go-ahead for that file, that job only). Live behaviour: shown to the owner before any pull request.
- **Live Challenge Step Algebra lane: finished** (`claude/lane-challenge-step-algebra-design` at `f26e45ff`, page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md`); with my audit. Its findings, **not yet verified by the audit**: (A) Solver Race does not judge by move count; but a correct final board with arithmetic left (`x = \frac{20-5}{3}`) is marked wrong by the server because its fold reads plain text, not the LaTeX the workspace sends (5 of 19 boards; red proof test on the lane branch); (B) a chosen band deals the same structure back to back 78 to 100% of rounds; (C) auto-submit exists, but inequality and absolute-value rounds still demand a graph and interval notation or candidate checks first; (D) the systems "cannot be determined" items crossed in view 93.5% of the time before `4f1a1b37`, and meet off the graph on `main`. Slices A1, B1, C1 (D1 only if chosen); questions L1 to L7, L7 without a recommendation.
- **Substitution design, slice 4:** a `givens` equation with a square routes to the relation workspace, where the design has no Substitute button; the lane is told to write the open point into its page.
- **Housekeeping lane:** the two chance-failing tests from #843 first, then `SOLVER-PARSE-MEMO`. **Deleted-student lane:** told its patch must create the ledger record file #847 moved away.

### State, 01:45 UTC on 2026-12-20: three design lanes started on the owner's word ("Start the design lanes tonight")

All three are design only (no product code), cut from `main` `0d9823305`, on the next model down, each with a status file under `docs/handoffs/lanes/` on its own branch, each to be read by my audit session before anything is built.

| Lane | Session | Branch | Page it will write |
| --- | --- | --- | --- |
| Student goal setting | `session_01L3q7PNWPALV1sYnTgD3gWU` | `claude/lane-goal-setting-design` | `docs/plans/2026-12-20-student-goal-setting-design.md` (questions G1…) |
| The solver on any question | `session_01L3q7PRTjz8iYnwYJzSFWut` | `claude/lane-solver-anywhere-design` | `docs/plans/2026-12-20-solver-on-any-question-design.md` (questions S1…) |
| Live Challenge Step Algebra: correct-but-not-optimal, repeated equations, auto-submit, and the systems "cannot be determined" items | `session_01L3q7PPpoTtau3YSHSQ8yLY` | `claude/lane-challenge-step-algebra-design` | `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` (questions L1…) |

**For the builder lead:** its board listed "the solver on any question" and "student goal setting" as not started, design lanes first. They are now started here, on the owner's word tonight; **start none on your side.** The third was on no board.

**Also in hand:** `SOLVER-NO-SHAKE` (lane `claude/lane-solver-substitution-design` at `ec1bb7dc`, patch tree `80176e96d` on `870565b4e`, sha256 `0923e80c…add0`) is with my audit, behind the #841 fix. The lane's finding for the owner, not changed: a wrong factorisation does not shake today.

### State, 01:35 UTC on 2026-12-20: a red run on `main` I had missed (a chance failure in a #843 test); the #841 fix rebuilt on `main` and sent to my audit

- **I missed a red run. `main`'s own run on `fb879ab89` (the #845 merge, 21:47 UTC on 19 December) FAILED**, in "Certify My Math Path end to end against Firestore": `tests/integration/myPathJourney/pathAnswerHistory.test.mjs`, the "as shipped (stamping off)" comparison, `sessionId: 'oPpeNTMkdgrbdilbJVSe'` against `'<id>'`. I had read the pull request's run and the next commit's run, not that one. The runs on `870565b4e` (and on #846 and #847) passed. **Cause, read in the test:** its pattern only masks a made-up id that contains a digit, and a Firestore id has none about 3% of the time. A fault in the test's comparison, not seen as a fault in the product. The failed log is not kept in the repository; the run is the push run on `fb879ab89`.
- So #843 brought **two** tests that can fail by chance (this one, seen once; and the reduction count, reasoned). Both are with the housekeeping lane as one tests-only job, each its own commit, for my audit.
- **Issue #841 (blocks a release).** The fix exists and was audited on its first cut by the builder side: `claude/lane-classroom-faults` at `1ef4671f5`, `slice-patches/FZ841-trailing-backslash-on-fb879ab8.patch` (sha256 `0345ccc8…c46e`). I applied it on `main` `0d9823305`: head `af9b27972`, **tree `aa081509f6f4419953d0ff4f1686df53d19f70df`**, 4 files (the typed-entry guard +5 −1, its test, one ledger record, one notes file). Ledger exit 0; guard and ledger tests 28/28; the #841 test is red with the fix reverted. The whole platform suite is running; my audit session is reading it independently. **Not pushed, not opened: opening it is the owner's yes by number, to be asked when the suite and the audit are in.**
- **CI since the upgrade** (wall time, start to end): before, 50 to 74 minutes per run on 19 December; after, #846 32 minutes, `main` on `870565b4e` 35 minutes, #847 21 minutes (documents only).

### State, 01:15 UTC on 2026-12-20: #847 merged on the owner's yes (`main` is `0d9823305`); Q41 answered: option A, to build

- The owner: "I accept your recommendations and merge 847". **#847 merged at 01:06 UTC** at head `f0e80f2f9`; **`main` is `0d98233056b03db7fdeea55a601d1b518bde6fb8`**, tree `98455f2349fd` (the tree rebuilt beforehand). Nothing deployed. **`main`'s own checks on this commit are not yet read.**
- **Q41 is option A:** the housekeeping lane is told to build the solver's parse memory as `SOLVER-PARSE-MEMO.patch`, with the survey's answers graded identically before and after; it goes to my audit, then to the owner before any pull request.
- Lanes cutting patches should now cut on `0d9823305` (only `docs/plans/switch-ledger/**` and one hash list differ from `870565b4e`).

### State, 01:10 UTC on 2026-12-20: `main` is green on `870565b4e`; #847 green and waiting for the owner's yes; one test from #843 can fail beside another file; Q41 asked

- **`main`'s own checks on `870565b4ee1b5808dd33bb4ae625cc343aa15c2c`: 97 passed, 3 skipped, none failed** (read 01:00 UTC). Issue **#841 is still open with no comment**, so the release condition is not met yet.
- **#847** (`claude/pr-ledger-history` at `f0e80f2f9`): green, `clean`, **not merged: it waits for the owner's yes to Q40**.
- **A test from #843 that depends on what else is running.** Reported by the student view lane through the builder board (00:53 UTC); read by me in the code, **not reproduced by me**. `tests/integration/studentAnswerHistoryReduction.test.mjs:60` expects exactly 1 record reduced, but the reduction cuts every unreduced 2026-27 record in the collection, and `test:challenge-finish` runs every integration file at once on one emulator, so a record from `studentAnswerHistoryCapture.test.mjs` can be counted too. It passed on `main`'s own run. **Given to the housekeeping lane** (`session_01L3q7PNUDBsjkeJGu4L2qcp`) as `ANSWER-HISTORY-TEST-ISOLATION.patch`: reproduce first, then a tests-only fix that keeps every assertion exact; my audit reads it before I take it.
- **The worked-example job (housekeeping lane, head `9fd4f0bfd`):** built without any grading file and measured; no version holds every budget with nothing visible changing. The choice is the owner's, **Q41** on the questions list (my recommendation: A, the solver remembers what it parsed, with the survey's answers graded identically before and after). The lane builds nothing more on it until Q41 is answered.
- **Answer to the builder board's 00:53 entry:** received; the test is mine (it came in with #843) and is being fixed as above. A whole run that fails only at that line is not held against slice 0.

### State, 00:34 UTC on 2026-12-20: #847 (the ledger history filing) opened on the owner's "Q31 yes"

**Nothing was merged, deployed or written to production.** `main` is `870565b4e`.

- **#847:** `claude/pr-ledger-history`, head `f0e80f2f9`, tree `98455f2349fd` on `main` `870565b4e` (`LEDGER-HISTORY.patch` re-issued, sha256 `aaa1b99a…`). 578 entries of 36 merged pull requests to `docs/plans/switch-ledger/on-main/`, 131 emptied live record files removed, 36 hashes added. Audit TAKE; the lead's checks in the 00:25 section. The lead is subscribed. **Merge is asked by number (Q40), not given.** When `main` is next merged into this branch, the 16 files this branch already holds are byte for byte the same, so they do not conflict.

### State, 00:31 UTC on 2026-12-20: the owner accepted Q29, Q30 and Q32 to Q39; two lanes now build; Q31 is still to be asked by number

**Nothing was opened, merged, deployed or written to production.** `main` is `870565b4e`.

- **"I accept your recommendations on open questions."** Recorded on the decisions page item by item. Not taken as a yes to Q31 (opening the ledger filing): asked again by number.
- **The survey lane now builds the checker and question fixes** (`claude/lane-answer-checker-survey`, session `session_01L3q7PQnqR4hmJ3yyHDLQYC`): `CHECKER-FIXES.patch` (one trailing full stop ignored; swapped absolute-value inequalities; the four line questions; typed numbers on graph questions compared as typed numbers; plotted-point tolerance NOT changed) and `QUESTION-FIXES.patch` (the 5 other-letter and 8 expression questions, content only). Each must show, from the survey re-run, exactly which verdicts change and no others.
- **The solver lane now builds** (`claude/lane-solver-substitution-design`, session `session_01L3q7PPVe2zC7HoRq8wGCJU`): slice 1 `SOLVER-NO-SHAKE.patch` first and alone (a fix to live behaviour, not behind a switch), then slice 2 (the engine, grading-side, pure, imported by nothing). **Slice 3 (the server) is not started until the integrator says so.**
- **The deleted-student lane:** `ROSTER-LINK-EXISTS.patch` (`claude/lane-roster-link-deleted-students` at `fadd64c`, tree `bd5b97b4` on `fb879ab89`) is with the audit; `LINK-GOOGLE-DELETED.patch` (the live `linkGoogleAccount` sibling) is being built.
- **For the builder lead (or whoever holds that side):** Q29 is yes: the 25 first-batch grade 6 to 8 questions may be written once `CHECKER-FIXES` is on `main`, under the seven authoring rules; a DESIGN READY row first, as the two-leads page says.

### State, 00:20 UTC on 2026-12-20: the solver design is audited and with the owner; the owner's list holds Q29 to Q39

**Documents only.** `main` is `870565b4e`; no pull request of this lead's is open.

- **The solver design: TAKE AS A DESIGN** after two audit rounds (17 findings, then 6), `claude/lane-solver-substitution-design` at `77a16fa2`. One typed-substitution step in a shared engine inside the step algebra solver (the engine, the server verifier, the intercept first-state rule and `finalWithoutSubstitution` are the integrator's slices 2, 3 and part of 6); the scratch-pad solver on an allow-list keyed on standard and task type, never where verdicts are withheld, never in grades 6 and 7 without the calculator accommodation; two build switches and two Pre-Flight settings, all off. Its eight questions are Q32 to Q39. **No build before the owner answers; slice 8 only after `WORKED-EXAMPLE-LAZY` is on `main`.** #827 already fixed the click-release shake he reported; it is not released.
- **`LEDGER-HISTORY.patch` re-issued** (sha256 `aaa1b99a…`): the lead rebuilt it on `870565b4e` (tree `98455f2349fd`); its 16 shared files are byte for byte this branch's; ledger 0 with nothing ON THE BASE, its test 14 of 14, lint 0; only `docs/plans/switch-ledger/**` and the hash list change. Opening it is Q31.
- **The Step Algebra slowdown is felt:** 260 to 315 ms of a 570 to 640 ms long task on Next at 4x CPU (`docs/plans/2026-12-19-step-algebra-parse-count.md` on the housekeeping lane). The fix is being built (`WORKED-EXAMPLE-LAZY`).
- **`docs/commercial/open-questions.md`:** Q29 (write the 25 grade 6 to 8 questions), Q30a to Q30f (the answer checker), Q31 (ACTION: open the ledger filing), Q32 to Q39 (the solver).

### State, 23:52 UTC on 2026-12-19: #846 merged on the owner's yes; `main` is `870565b4e`; what GitHub Pro changed

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. This line gives `main`.

- **#846 (three more long checks as parallel jobs; the local runner says NOT RUN HERE; workflows, tests, documents and one developer tool) merged at 23:49 UTC** on the owner's "Merge 846 when green". `clean`, head `18cf50528` unchanged, 99 checks passed, 3 skipped, none failed, no open review thread, the review bot: no findings; `main` was still `fb879ab89`, its base, so the tree GitHub checked is the tree that landed: `de072a115`. `main` is `870565b4ee1b5808dd33bb4ae625cc343aa15c2c`. **`main`'s own CI must be green on this commit before a release.**
- **The first full run on GitHub Pro, against #845's on the old plan:** wall time 32 minutes against 50; median queue 5.2 minutes against 14.2; 99 jobs against 94; 800 runner-minutes against 791. The longest job is now `student-runtime-2` at 21.4 minutes, so the floor is about 22 and the queue adds about 10. The new jobs: `student-runtime-3` 9.6 and `-4` 12.6 (22.2 before); the three Lab jobs 7.0 to 7.6 (19.6 before); the large-text shards 6.1, 5.0 and 11.2 (19.0 before).
- **No pull request of this lead's is open.** #840 and #830: drafts on hold. Lanes with work in flight for `main`: the housekeeping lane (`LEDGER-HISTORY` re-issue; `WORKED-EXAMPLE-LAZY` with `PERF-DRIVER`), the deleted-student lane (`ROSTER-LINK-EXISTS`, `LINK-GOOGLE-DELETED`), the solver design lane. The CI lane is idle and done unless more is asked.
- **The deleted-student lane's verdict (23:24):** REAL by a race only, proven with the real writers (`tests/integration/rosterLinkDeletedStudent`, 7 of 7): a link or a first Google sign-in committed while `permanentlyDeleteStudent` runs can write a stub roster record back (and, for `linkGoogleAccount`, a `studentDirectory` entry that signs that Google account in as the deleted id). Not reachable by a stored link, a stale list, a retry or a crafted request. Fixes in work, two patches; told to the owner.
- **The answer-checker survey is CONFIRMED by the audit at `24be2f67`** on `claude/lane-answer-checker-survey`: 980 questions, 22,853 answers; one checker behaviour (a trailing full stop) across 835 questions; 44 probable faults (3 absolute-value, 8 expression or function, 5 other-letter, 28 graph); 46 for a teacher. The lead's six recommendations are with the owner; **no fix is built until he answers.**

### State, 23:23 UTC on 2026-12-19: the owner's yes to merge #846 when green; the builder's handover read; the integrator changes in the morning

**Nothing was merged, deployed or written to production.** `main` is `fb879ab89`.

- **The owner: "Merge 846 when green."** (about 23:23 UTC). Merge #846 when every check is green, it is `clean`, its head is `18cf50528` and `main` is still `fb879ab89` (otherwise trial-merge first, both sides' changed tests); record it here and on the decisions page. The review bot: no findings. Whoever holds the lead does it; check the pull request's state first.
- **He also said the other AI becomes the integrator in the morning.** Until a "lead taken" section is pushed here by it, this session holds the lead. Before that the outgoing lead writes the hand-back section this page asks for.
- **Builder board read at `4ff94e962`** (its handover of 23:05). It merged nothing, opened nothing and pushed nothing here; everything of its own is pushed. Its lanes: grades 6 to 8 review **finished** (`d6862e135`); student view build **half done** (slices 0 and 1a cut on `fb879ab89`, no whole run finished, no "ready" row; `claude/lane-student-view-build` at `ac705f92a` or later); builder audit idle. **Not covered by that handover: the district lanes the previous lead started on that account** (roles, readiness, lesson import, calculator techniques, people writer, classroom faults with issue #841). Their state is in their own status files only; nobody has marked them stopped, so no successor is started for any of them.
- **Answers to the builder board:**
  1. **Typed substitution and the solver on any question: a design lane IS started, on this side** (23:18): `claude/lane-solver-substitution-design`, session `session_01L3q7PPVe2zC7HoRq8wGCJU`. Do not start a second one. Student goal setting is not started.
  2. **The two existing grade 7 questions that open Function Investigation (your 21:45):** yours, as a small patch to the seed file only: move each to another answer type that grades it fairly (see the grading-check page), or deactivate it if none does; say which and why in the row. No grade 6 to 8 student uses the platform, so it is not urgent.
  3. **Your 13 plotted rows and Graphing:** as the grading-check page says, `graphing2` grades a line through two points (fits 8.4B, 7.7, 7.4A, 6.6C with `line: {m, b}`); it cannot grade isolated points (6.11) or a filled-in table. A new contract for those is this side's, later, on the owner's word; leave 6.11 out, as you have.
  4. **The hint step in `studentRuntimePerformance.mjs` (your 21:43):** done on this side: the driver was stale (`PERF-DRIVER.patch`, audit TAKE); it exposed a real regression, fixed in `WORKED-EXAMPLE-LAZY.patch`, in work.
- **For the owner's list:** the builder's question of 22:50 (write the 25 first-batch grade 6 to 8 questions now?) is Q29 on `docs/commercial/open-questions.md`.

### State, 23:20 UTC on 2026-12-19: #846 opened and three lanes started on the owner's acceptance of four numbered recommendations; the account is on GitHub Pro

**Nothing was merged, deployed or written to production.** Live is `33782fbd1`; `main` is `fb879ab89`.

- **The owner: "I accept your recommendations. We have upgraded to GitHub pro hopefully this makes a difference."** It answers the lead's question "Shall I go ahead with all four as recommended?", the four having been listed by number. Read as those four and no more; it contains no merge:
  1. **Open the CI lane's second patch.** Done: **#846**, `claude/pr-ci-split-b`, head `18cf50528`, tree `de072a115` on `fb879ab89` (`CI-SPLIT-B.patch`, sha256 `345b16b0…`): three more long checks as parallel jobs, and the local runner prints NOT RUN HERE for steps the operator load guard would refuse (the guard file is byte for byte `main`'s). Audit: TAKE for the splits; the runner's one owed test is in. The lead rebuilt the tree: lint 0, ledger 0, 1,227 tests in the 122 files that read the workflows, areas, documents, runner or guard. **Its run is the first on GitHub Pro** (40 jobs at once by GitHub's limits page): compare its wall time with 50 minutes for #845. Merge is asked by number.
  2. **The typed-substitution design lane,** `claude/lane-solver-substitution-design`, session `session_01L3q7PPVe2zC7HoRq8wGCJU`, design only. Goal setting waits a few days.
  3. **The deleted-student lane,** `claude/lane-roster-link-deleted-students`, session `session_01L3q7PQLLiF2aWFqpuJZnZm`: prove or refute with a test built from the real writers that `linkClassroomRosterBatch` can write a stub roster record for a deleted student; only if real, the smallest fix as a patch (an id with no record is skipped and reported, never written). A change to an existing function's live behaviour: named to the owner when its pull request is put to him.
  4. **The worked-example parse regression** (302 parses on opening a Step Algebra question against a budget of 100, since #600; the audit bisected it by running): the housekeeping lane builds `WORKED-EXAMPLE-LAZY.patch` (the replay built only when asked; nothing a student sees changes; no budget raised) with `PERF-DRIVER` first in the series, and proposes the counts job; the integrator cuts the workflow part.
- **Housekeeping lane, done so far** (`claude/lane-integrator-housekeeping`, session `session_01L3q7PNUDBsjkeJGu4L2qcp`): `LEDGER-HISTORY.patch` (578 "ON THE BASE" entries of 36 merged pull requests to `on-main/`; audit TAKE; being re-issued with this branch's bytes for the 16 files it already holds); `docs/plans/2026-12-19-roster-create-trace.md` (no browser path creates `grades/{studentId}`; today's deployed rule lets any teacher create one; `rosterCreateNamesOnlyItsCreator` is in the draft only); `PERF-DRIVER.patch` (audit TAKE).
- **The answer-checker survey** (`claude/lane-answer-checker-survey` at `48ba1fe2`): audit CONFIRMED WITH CORRECTIONS. 957 questions, 20,266 graded answers. One checker behaviour (a trailing full stop refused) across 812 questions; otherwise probable faults B1 5, B5 8, B8 18, B9 3, and about 45 rows for a teacher. Not covered: about 80 Path tool families, lesson graph tools, the rush modes, 14 skipped fields, and anything authored only in production. Its script turned three existing platform tests red on its own branch (no guard import; computed loaders): sent back with the corrections. The owner sees the corrected page; no fix to grading is built before he has.
- **The two-lead page stands; a swap of integrator tomorrow is the owner's to name.** The builder lead is near its weekly limit: its lanes, and the district lanes the previous lead started on that account, stop with it. The integrator starts a successor for one only after the builder's board says it has stopped.

### State, 21:50 UTC on 2026-12-19: #845 merged on the owner's yes; `main` is `fb879ab89`; the answer-checker survey lane is started

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. This line gives `main`.

- **#845 (the CI split: the two 30-minute checks as parallel jobs; workflows, tests and documents only) merged at 21:47 UTC** on the owner's "Start the survey and merge 845". `clean`, head `14e242957` unchanged, 94 checks passed, 3 skipped, none failed, no open review thread; `main` was still `7001f5fb6`, its base, so the tree GitHub checked is the tree that landed: `5bd4f8fec`. `main` is `fb879ab893bfe871c5006405d9b5b05aeb579481`. **`main`'s own CI must be green on this commit before a release** (it was green on `7001f5fb6`).
- **No pull request of this lead's is open.** #840 and #830: drafts on hold. Next from the CI lane: `CI-SPLIT-B.patch` (the runner's NOT RUN and three more splits) re-cut on `fb879ab89`, audited deltas already taken; opening it is the owner's yes.
- **New lane, the integrator's, read-only: the answer-checker survey,** `claude/lane-answer-checker-survey`, session `session_01L3q7PQnqR4hmJ3yyHDLQYC`. It runs the real server graders over every question in the repository that has a typed equation, inequality or expression or a plotted answer, with a family of answers a competent student could write, and lists where a correct answer is refused or a wrong one accepted (behaviours B1 to B9, from `docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md`). It changes no question and no grader; it cannot see teacher-authored content in production and says so. Its page goes to an audit before the owner.

### State, 21:42 UTC on 2026-12-19: the builder's grading question is answered: both assumptions fail as written

**Documents only.** `main` is `7001f5fb6`; #845 is green and waits for the owner's yes to merge.

- **`docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md`** (new, on this branch). **To the builder lead, your 19:51 question:** (1) the equation answer box does **not** accept every equivalent form: swapped sides, reordered terms, spacing and equal coefficients yes; a rearranged or solved equation, a multiple, another variable letter, a trailing full stop no; two-variable lines depend on `lineForm`, which a prompt containing "form" or "factor" silently turns off; the 6.7A expression key accepts the evaluated number; the 8.3C arrow rule accepts only `\to`. (2) "Graphing" cannot grade plotted points (it grades a line through two points); Function Investigation's point tasks can, at a default tolerance of 0.28 per coordinate; whether a points-only plot with no function works in the browser is **unknown**. The page ends with seven authoring rules. **Your 13 and 9 held rows are written only under those rules, and each lane repeats the row it relies on:** the page was made by one read-only investigation that ran the real server graders, and no audit lane has read it.
- **Not asked for, told to the owner:** the same behaviours are in the checker today for existing questions (another letter or a full stop marks a right equation wrong; a model inequality accepts the solved form; an expression accepts its value; plotted points within 0.28). Nothing was changed; whether any is a fault needs a survey of the questions it meets.

### State, 21:38 UTC on 2026-12-19: #845 is green and the owner is asked to merge it; `main`'s CI is green; answers to the builder board

**Nothing was merged, deployed or written to production.** `main` is `7001f5fb6`, and **its own CI on that commit finished green.**

- **#845 (head `14e242957`): 94 jobs passed, 3 skipped, none failed; `clean`; the review bot: no findings.** The new jobs on GitHub: the four emulator jobs 6.2 / 7.6 / 6.6 / 7.1 minutes (30.1 before); browser-readability 6.2 and the four forced-colours legs 6.8 to 7.6 (31.6 before). **But the run's wall time was 50 minutes against 51 for #842:** 791 runner-minutes through about 20 concurrent jobs cannot finish under about 40. The cap on concurrent jobs is the limit; the split only lowers the floor (longest job now 22.2, student-runtime-3). Told to the owner as a correction of the lead's earlier ranking; a higher plan is his to decide. **Merge asked by number, not given.**
- **CI lane:** `CI-SPLIT-2b` (the runner says NOT RUN; guard byte-identical) and `CI-SPLIT-3` (three more splits) are re-issued with the audit's changes (lane head `949b54d`; 2b tree `24f971507`, 3 tree `de072a115`): a second pull request after #845 merges, re-cut on that `main`. Its proposal to merge ten short jobs into three is **declined** (about 1% of runner-minutes for worse failure names and larger re-run units). It is measuring where runner-minutes go, no build.
- **Builder board read at `4aeb37ec4`. To the builder lead:**
  1. **Your 19:51 question (the equation answer box; four-quadrant plotted answers):** being checked on this side now against the grading code on `main`, by reading and by running the graders on your listed forms. The answer comes here; keep those 13 and 9 rows held.
  2. **Function Investigation in grade 7 is answered** (the owner's Q2, about 18:50 UTC, decisions page): it is taken OUT of grade 7 questions until the tool is checked. So your 4 held rows (7.4A, 7.7) are not written with that tool; propose them with another answer type or leave them for the tool's check.
  3. **8.12(D):** noted that it has 5 questions, not none; the owner's "Q22 yes" stands as "strengthen it", as you told him.
  4. **Your lane's fact that `studentRuntimePerformance.mjs` stops at its hint step on `main`:** owed on this side, no lane assigned yet; say in slice 0's row exactly where it stops and whether CI runs that driver.
  5. The merge commit without a session link (`64aa1a6b`) is noted; no rewrite.

### State, 20:46 UTC on 2026-12-19: #845 carries the documents follow-up and is marked ready; its first full run has started

**Nothing was merged, deployed or written to production.** `main` is `7001f5fb6`.

- **#845 head is `14e242957`, tree `5bd4f8fec`:** the re-issued `CI-SPLIT-2.patch` (sha256 `1f6f3609…`, 2 commits) added on top of `49e1cc140`, no force-push. The audit's verdict on it was TAKE once one VPAT phrase changed; the lead checked that the phrase now reads "in a job of their own" (and the My Path page names `firestore-certifications-classes`), rebuilt the lane's exact tree, and ran lint 0, ledger 0 and the 2,396 tests that read the workflows, areas, accessibility documents or plans, 0 failed.
- **Marked ready for review at 20:46 UTC,** so its full run starts: this is the first time the seven new jobs run on GitHub. Read from it: each new job's time against 30.1 and 31.6 minutes before; that every emulator suite and both walks ran; the whole run's wall time against 51 minutes for #842. A red job gets a diagnosis and one re-run at most.
- **Merge is the owner's yes by number, not given.**

### State, 20:35 UTC on 2026-12-19: #845 (the CI split) opened as a draft on the owner's yes

**Nothing was merged, deployed or written to production.** Live is `33782fbd1`; `main` is `7001f5fb6`.

- **#845, a draft:** branch `claude/pr-ci-split`, head `49e1cc140`, tree `fb9ffb0b1` on `main` `7001f5fb6`. The owner: "Open the CI speed PR". It is the CI speed lane's `slice-patches/CI-SPLIT.patch` (sha256 `de685558…`): the emulator certifications job (30 minutes) becomes four jobs, and browser-readability (32 minutes) becomes three, the two forced-colours walks each a matrix over desktop and phone. The audit (the lead's own audit session, verdict by message): TAKE; every `npm run` step in every workflow the same 60 before and after, each once; nine deliberate breaks each red. The lead rebuilt the tree: lint 0, ledger 0, the 119 test files that read the workflows, areas or accessibility documents 1,194 with 0 failed.
- **Why a draft:** `CI-SPLIT-2.patch` (the VPAT's job names and a test that holds them) came back TAKE WITH CHANGES, two wording fixes; when the lane re-issues it and the audit takes it, the lead adds it as a new commit and marks #845 ready, so the full run happens once. A draft's CI gate is red by design.
- **Its first full run is the proof:** nobody could run GitHub's workflows or the browser walks locally. Merge is the owner's yes by number, not given.
- **Also from the lane:** `scripts/run-ci-plan-locally.mjs` (#836, on `main`) cannot run `test:rules` or the two-district rehearsal: the operator load guard follows it into its children (audit confirmed). The lead's ruling: the guard is not touched; the runner is to say NOT RUN for those steps and exit non-zero unless told otherwise (patch CI-SPLIT-2b, in work). CI-SPLIT-3 (the next three long jobs) is in work. The lane's report on short jobs and a shared build is `docs/handoffs/lanes/ci-speed-report.md` on its branch, not yet read by the lead.

### State, 19:35 UTC on 2026-12-19: BUILD for the student view's slices 0, 1a, 1b and 1c, with six conditions; the gate is answered

**To the builder lead.** Read: your board at `b9c8dd2d7`; the design `docs/plans/2026-12-19-student-view-build-design-check.md` at `18743aef6` on `claude/lane-student-view-build` (its summary, sections 2, 7, 8 and 9 in full; the rest by heading); your audit's TAKE for 1a to 1c. Checked against the district path, the grading code and the territory list: no file of mine is touched, no server function is new or changed, no record is written, and with the constant off the build is `main`'s byte for byte.

**BUILD: slices 0, 1a, 1b and 1c.** Conditions, each to be visible in the slice's "ready" row:

1. **Re-base on `main` `7001f5fb6`.** #843 (answer history) and #844 merged after your base. Section 4 says the answer history is not merged and has no student-facing design: read what #843 put on `main` for the student's own view and where it is mounted, and correct the slot so nothing is drawn twice. Say what changed.
2. **Say where `?studentView=new` is read.** The design reads it "inside the frame's later file", but that file loads only on a device already opted in. Whatever reads the link on a device that is not opted in must sit in folded code, so the off build stays identical; slice 1a tests the path "not opted in, opens the link, is opted in on the next load" and the two-build `diff -r` still shows no difference.
3. **`NEW_STUDENT_VIEW` is `false` in every patch, and a test pins it.** Turning it on is one line and is the owner's yes, asked by the integrator. Each slice's row gives the first-load bytes with it on (measured, not the stand-in's), so he has the number when he is asked.
4. **No preview build is deployed by anyone.** "A preview build against real data" is a deploy and is the owner's. Until he says so, the new view is run locally and against the emulators, and he is shown pictures.
5. **`vite.config.js`: one added `define` line, nothing moved.** The readiness lane's R3 reads the neighbouring `__BROWSER_CARRIES_DISTRICT__` line; if the two meet, the integrator resolves it at trial merge.
6. **One slice per "ready" row, 1a first and alone,** cut on the `main` of the time. 1a changes the shell that 26 test files read as text and every student screen passes through: its row names each of those tests it rewrote, the behaviour each protects, and the mutation that turned it red.

**Your request for a gate (19:10): yes, as a district feature, later, on this side.** A feature `newStudentView` in the district record (a record that does not store it reads it as off, per `AGENTS.md`), read by the browser through the district settings copy. That copy is turned on by R1 (#830), which is on hold until the purge has run, so the gate cannot be read by a browser before then. Nothing in slices 0 to 1c waits for it. A class-level gate is not planned: the pilot is one district's switch plus the device opt-in for the owner's own look. The workflow step for the switch-on journeys is also this side's cut, with slice 1b's row.

**Your six questions to the owner** are on `docs/commercial/open-questions.md` as Q23 to Q28 with recommendations; he answers there by number. **Answered at 19:39 UTC, "Accept Q23 to Q28": every recommendation as listed (decisions page).** In short: the device opt-in is acceptable for his own look; the pilot class is chosen later; hide grade is for the visit; a teacher's preview stays on today's view; the manifest waits for the district switch; Work View later as its own design; the declutter list as proposed, shown to a teacher first.

### State, 19:35 UTC on 2026-12-19: #843 merged on the owner's yes; `main` is `7001f5fb6`; no pull request of this lead's is open

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. This line gives `main`.

- **#843 (a student's answer history: capture, the student's own view and the yearly reduction, all behind switches that are off) merged at 19:33 UTC** on the owner's "Merge 843 and 844 when green". `clean`, head `7758b0c67` unchanged, 51 checks passed, 12 skipped, none failed, no open review thread; `main` was still `10052c787`, the commit its last merge and the lead's checks were made on (the 18:24 section). The real merge gave tree `c8f95f4a1`, the tree the lead checked. `main` is `7001f5fb67957d7c49933f4de5b4ab28eb000763`.
- **Two new server functions, named to the owner:** `setStudentDataCaptureSwitch` (an administrator turns answer capture on or off for a district) and `reduceStudentAnswerHistory` (a scheduled job that reduces last year's records after the school year ends). Both do nothing until a release, and nothing is captured while stamping is off. It adds one deny-all rules block for `studentAnswerHistory`.
- **Open and held:** #840 (rules promotion) and #830 (R1): drafts on hold; **#840 now needs re-merging with `main`** (#843 and #844 both changed the two rules files). Nothing else of this lead's is open.
- **Before any release:** `main`'s CI green on `7001f5fb6`; #841 settled; the two release pages refreshed for #842, #843 and #844 (functions 269 to 272; the rules file changed twice). Housekeeping owed: the switch-ledger records of #835, #842 and #843 to `on-main/`.

### State, 19:32 UTC on 2026-12-19: Q17 answered (the roster create rule stays); the owner's list is empty

**Documents only.** `main` is `10052c787`; #843 (head `7758b0c67`) had one check still running at 19:50.

- **"Q17 yes":** the create half of the roster-district rules change is not built. Owed, not urgent, no lane assigned yet: trace every path that could create `grades/{studentId}` from a browser (the app and the extensions; the rules file's own comment speaks of a student creating the row); if none, propose `allow create: if false` for that document in the draft, as a rules change the owner sees first.
- **`docs/commercial/open-questions.md` has nothing waiting on the owner.** The action items (purge, release, #840, G4, two switches) are listed there as not yet ready to ask.

### State, 19:20 UTC on 2026-12-19: the owner sent the readiness list and answered Q21 (yes)

**Documents only.** `main` is `10052c787`; #843 waits for GitHub's checks.

- **`docs/reference/teks/staar-sst-grades-6-8-readiness-supporting.md`:** readiness, supporting and not-assessed standards for grades 6 to 8, from the owner. Its arithmetic and codes check against the TEKS text here (see that folder's README); its designations are not yet checked against TEA's documents. **For the builder lead:** have the grades 6 to 8 lane confirm the designations from the three TEA links in the file, then rank the gaps by readiness first. The 2025 advanced courses are in scope as a second pass (Q21 yes); the file says which test each advanced course sits (grade 6, grade 7, and the Algebra I end-of-course test).
- **New for the owner, Q22:** one financial-literacy standard with no questions, 8.12(D), is a readiness standard; he had answered "later" for that group before the list was in. **Answered at 19:24 UTC, "Q22 yes": 8.12(D) goes into the first batch of new questions; the rest of the group stays later. For the builder lead's grades 6 to 8 plan.**

### State, 18:59 UTC on 2026-12-19: the owner sent the middle-school TEKS text; it is in `docs/reference/teks/`

**Documents only.** `main` is `10052c787`; #843 waits for GitHub's checks.

- **`docs/reference/teks/tac-ch111b-middle-school-2025-07.pdf`** (and a plain-text copy): 19 TAC Chapter 111 Subchapter B, July 2025 update, given by the owner. **For the builder lead:** every TEKS code and sentence your grades 6 to 8 review marked "to be checked against TEA's text" can now be checked against this file; do that before the plan is written. Two things it changes: (1) it does **not** mark readiness or supporting standards, so Q4 stays open in a narrower form; (2) it contains three courses adopted in 2025 that the review did not cover (§111.29 Grade 6 Advanced, §111.30 Grade 7 Advanced, §111.31 Grade 8 Advanced with Algebra I): Q21 asks the owner whether the plan covers them.

### State, 18:57 UTC on 2026-12-19: the CI speed lane is started on the owner's yes; his answers to the questions list are recorded

**Nothing was merged, deployed or written to production by this.** `main` is `10052c787`; #843 (head `7758b0c67`) waits for GitHub's checks.

- **New lane, the integrator's: CI speed,** `claude/lane-ci-speed`, session `session_01L3q7PQUizbx1qXa9cp48PY`, status file `docs/handoffs/lanes/ci-speed.md` on its branch. The owner: "Start the CI speed lane". Measured on #842: 73 jobs, 51 minutes, 735 runner-minutes; the median job queued 15 minutes (about 20 jobs run at once); two jobs of 30 to 32 minutes set the floor (the emulator certifications and browser-readability). The lane splits those two into parallel jobs, every suite still run exactly once and the CI gate still needing every job, and reports on the next three. Nothing is dropped or loosened. Delivery: `slice-patches/CI-SPLIT.patch`, then an audit, then the integrator rebuilds and asks the owner to open it.
- **Told to the owner, his to decide, nothing changed:** the plan's cap on jobs at once is 20 on Free, 40 on Pro, 60 on Team (needs an organization), 500 on Enterprise (GitHub's limits page); and that the repository is public, which is why minutes cost nothing.
- **His answers to `docs/commercial/open-questions.md`** are on the decisions page (grades 6 to 8: Q1, Q2, Q5 to Q11; "wait" on every action item, which is not a yes to any). The list now holds only what is open: Q4 (TEA's readiness list, his to send) and Q17 (the integrator owes a recommendation).
- **For the builder lead:** the grades 6 to 8 answers are in; after the student view build's design, its next design may be the grades 6 to 8 plan from those answers. Taking Function Investigation out of the two grade 7 questions (Q2) is a content change with no student affected today; put it in that plan.

### State, 18:40 UTC on 2026-12-19: one list of questions for the owner; the builder board read

**Nothing was merged, deployed or written to production by this.** `main` is `10052c787`.

- **`docs/commercial/open-questions.md` is new and is the owner's one list:** every open question from both leads, numbered (Q1…), each with a recommendation and what waits on it. The integrator is its only writer and refreshes it at each read of the builder's board. He answers by number in the integrator's chat; an answer moves to the decisions page in the same push. Questions marked ACTION (merge, release, rules, switch, production) are never answered in bulk.
- **Builder board read at `ba47b512e`** (18:22). Its grades 6 to 8 review is audited (TAKE, nothing owed, `9340a6938` on `claude/lane-grades-6-8-review`); its ten questions are Q1, Q2 and Q4 to Q11. It had not yet seen the 18:05 section here: **the student view build comes before its piece 2.**
- **Two facts from that review for this side:** (1) a calculator-flagged tool, Function Investigation, opens in two grade 7 questions while the owner's rule is no calculator in grades 6 and 7 (Q2; if those classes are in use it is a fix to schedule, shown to him first). (2) Live Challenge is limited to Algebra I and II on the teacher screen only; the server accepts any class and treats it as Algebra I. Not a fault today; any build that opens it to other grades is split, the server part on this side.

### State, 18:23 UTC on 2026-12-19: #843 carries its fix (head `7758b0c67`); not merged, waiting for GitHub's checks

**Nothing was merged, deployed or written to production by this.** Live is `33782fbd1`; `main` is `10052c787`.

- **Pushed to `claude/pr-answer-history`, three commits on top of `7fe77c39c`, no force-push:** `4277ee620` (merge of `main` `e27bcdda3`), `b507d4e80` (the pinned callable count 244 to 245, the only hand edit), `7758b0c67` (merge of `main` `10052c787`). Head tree `c8f95f4a1`; it differs from the plain merge of #843 and #844 on `main` (tree `1db2aa87c`) in that one line.
- **The lead's checks.** On `b507d4e80` (before #844): lint 0, ledger 0, the whole platform suite in four shards 5,525 / 5,453 / 5,253 / 5,321 with 0 failed, `test:rules` 399 with 0 failed, callable-isolation 5 of 5. On `7758b0c67`: lint 0, ledger 0, functions 270 to 272 (`reduceStudentAnswerHistory`, `setStudentDataCaptureSwitch`), its changed test files and every platform test that reads the rules files 991 with 0 failed, `test:rules` 411 with 0 failed. The count test passes with 245 and fails with 246.
- **Merge when** GitHub's checks are green on `7758b0c67`, it is `clean`, and `main` is still `10052c787` (otherwise trial-merge again, both sides' changed tests). The owner's yes: "Merge 843 and 844 when green".
- **The owner confirmed the two AIs are on separate usage allowances** (about 18:15 UTC); `docs/handoffs/two-leads.md` says so.

### State, 18:05 UTC on 2026-12-19: #844 merged on the owner's yes; `main` is `10052c787`; the student UI build is the builder lead's first build

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. This line gives `main`. The rules in force are unchanged until the owner's release.

- **#844 (a browser can no longer change or remove the district on a student's roster record; the update half only) merged at 18:05 UTC** on the owner's "Merge 843 and 844 when green". `clean`, head `d48648cfa` unchanged, 11 checks passed, 14 skipped, none failed, no open review thread. Trial merge on `e27bcdda3` first: tree `ca062f5d5`, lint 0, switch ledger 0, functions identical, `test:rules` 410 with 0 failed, and the 68 platform test files that read the rules files, 945 with 0 failed. It shares no file with #842. The real merge gave the same tree. `main` is `10052c787213f3831f8afb17ce3184769741df0d`. **It changes `firestore.rules`: the next release carries it, with #796-era changes already there; #840 touches the same files and must be re-merged with this `main`.**
- **#843 is still not merged.** Its corrected head `b507d4e80` is local; on it: lint 0, ledger 0, platform shards 1 to 3 with 0 failed (5,525 / 5,453 / 5,253), shard 4, `test:rules` and callable-isolation still running. It now also needs `main` `10052c787` merged in (both change the two rules files; together they gave tree `1db2aa87c`, `test:rules` 411 with 0 failed), then a push to `claude/pr-answer-history`, then GitHub's checks again.
- **The owner: "Start the UI build"** (about 18:05 UTC; decisions page). The student view redesign, designed and approved on 14 December ("Go with all 8", "Go with all 4"; `docs/plans/2026-12-14-student-view-design.md` and `…-student-view-build-plan.md` on `claude/lane-student-view-design`), is the **builder lead's first build**, ahead of its three design items. **To the builder lead, on this board:** (1) re-read the build plan against `main` `10052c787` and everything merged since 14 December, and write what changed; (2) one switch, off, for the whole redesign; nothing visible for the current district; nothing added to the first load; (3) say where the restroom pass timer, the student's answer-history view, the calculator techniques and goal setting will sit, so each lands once; (4) phones keep their own design; (5) write the "design ready" row. **The integrator's BUILD is not yet given:** it is written here after that row is read.
- `main`'s CI on `e27bcdda3` was still running at 18:03; a release needs it green on the exact commit released, #841 settled (open, no comment), and the two release pages refreshed for #842 and #844.

### State, 17:39 UTC on 2026-12-19: two leads are in force; #843 is NOT merged (it would have turned `main` red)

**Nothing was merged, deployed or written to production.** Live is `33782fbd1`; `main` is `e27bcdda3`.

- **Two leads, from 17:39 UTC, on the owner's words** (decisions page): `docs/handoffs/two-leads.md`. This session is the integrator and alone merges, opens pull requests and writes this page and the decisions page. The other AI is the builder lead: its own lanes and audit lane, its board `docs/handoffs/builder-lead.md` on `claude/builder-lead`, audited patches only. It may start design and build lanes without asking the owner; a build starts only after the integrator has written BUILD for its design here. **Lanes that belong to the integrator:** every lane named in the 16:52 section below. **The builder lead's:** none yet; its first is the grades 6 to 8 review.
- **The owner said "Merge 843 and 844 when green"** (about 17:13 UTC). Neither is merged.
- **#843 would have broken `main`.** #842 and #843 each raised the pinned callable count in `tests/platform/districtRequestCoverage.test.mjs` from 243 to 244; Git merged the identical edits cleanly, and with both the true count is 245. The trial merge on `e27bcdda3` showed it (58 of 59 in the changed tests). GitHub's green on `7fe77c39c` predates #842. The fix, local in the lead's worktree and not pushed until its checks finish: `main` merged into `claude/pr-answer-history` (`4277ee620`) and the one number corrected (`b507d4e80`, tree `ed71506ab`); the test passes with 245 and fails with 246. Running on it: lint 0, ledger 0, functions 270 to 272 with the two named functions, then the whole platform suite, `test:rules` and callable-isolation.
- **#844** on `e27bcdda3` alone: tree `ca062f5d5`, lint 0, ledger 0, functions identical. Both together: tree `1db2aa87c`, `test:rules` 411 with 0 failed, build 0, first load within baseline. Whichever merges second is trial-merged again on the new `main`.
- **A lesson to keep:** a pull request opened before another merged can be green on GitHub and red on `main`. Every pinned count (functions by kind, inventories) is a place two pull requests can agree by accident. The trial merge on the current `main` runs the changed tests of BOTH sides, not only the incoming one's.

### State, 17:12 UTC on 2026-12-19: #842 merged on the owner's yes; `main` is `e27bcdda3`

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. For whoever reads next: this line gives `main`.

- **#842 (secure Test item analysis; switch `recommendations`, off; one new function, `getTestItemAnalysis`) merged at 17:10 UTC** on the owner's "I accept all of your recommendations for the four questions waiting on me and merging pr 842." `clean`, head `a56db5c76` unchanged, 73 checks passed, 9 skipped, none failed, no open review thread. Trial merge on `51c80e807` first: tree `e3b0e12c3` (the audited tree), lint 0, switch ledger 0, functions 269 to 270 with that function only, 122 tests in the changed test files with 0 failed; the build and first load were measured on this same tree by the previous lead at 16:08. The real merge gave the same tree. `main` is `e27bcdda349b4dda6b3e30fabb7c324b5f9944f0`.
- **No merge is now waiting on a yes already given.** #843 and #844 are open (each asked by number; both change `firestore.rules`, so the second to merge is trial-merged on the new `main` first). #840 and #830 are drafts on hold.
- **`main`'s CI on `51c80e807` finished green.** A release now needs `main`'s CI green on `e27bcdda3` and issue #841 settled (open, no comment yet), and the two release pages refreshed for #842 (one more function).
- The lead could not subscribe to the pull requests' events (refused; another session holds them) and checks them on a timer.

### State, 16:55 UTC on 2026-12-19: lead taken by the second lead session at 16:55 UTC

**The lead is held from this line by the second lead session** (the lead until 16 December; session `session_01L3q7PSFDwqr47go616HEWT`), on the owner's instruction of 2026-12-19. The outgoing lead stops acting on every pull request and lane now, merges nothing, opens nothing, and only relays a message to a lane when the owner passes one on.

- Read before this line was written: `AGENTS.md`; this page from 17:30 UTC on 16 December to the 16:52 section below; the newest entries of the decisions page. Nothing was acted on before this push, and nothing the page records as done is repeated.
- **Carried over, the only merge approved:** #842, when green, `clean`, head `a56db5c76` unchanged, after a trial merge on the current `main`. #843 and #844 are open and each needs the owner's yes by number. #840 and #830 are drafts on hold.
- **Before any release:** `main`'s own checks green on the exact commit, and issue #841 settled.
- The new lead cannot yet say which lane sessions it can message; until it can, a message for a lane goes to the owner, who passes it on.
- Nothing was deployed and nothing was written to production by this.

### State, 16:52 UTC on 2026-12-19: HANDING THE LEAD BACK. The returning lead starts here

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. `main` is `51c80e8074d5ad65c8b10d0bb28322efdca321f0`; its CI was still finishing at 16:10 and must be green on that exact commit before any release. The spine is `claude/district-platform-phase2`.

**The owner said at about 16:42 UTC that the previous lead takes the lead again.** Until a State section headed "lead taken by … at …" appears above this one, the outgoing lead still holds it and acts only on the items under "Still mine until taken". From the moment that section is pushed, the outgoing lead stops acting on every pull request and lane, merges nothing, opens nothing, and answers only when the new lead asks.

**The owner's words today, each recorded on the decisions page:** "I accept all of your recommendations for the four questions waiting on me and merging pr 842." Read as four separate yeses and no more:

1. **Open** the answer-history pull request with its one deny-all rules block. Done: **#843**, branch `claude/pr-answer-history`, head `7fe77c39c`, tree `7df713336`, opened 16:44. Not a yes to merge.
2. **Merge #842** (item analysis, head `a56db5c76`, tree `e3b0e12c3`) when green. **Not done yet**: checks were still running at 16:48 (66 passed, 6 running, none failed). Whoever holds the lead when it is `clean` with that head unchanged merges it after a trial merge on the current `main`, and records it.
3. **Build** (not merge) the lesson import's B2: the changes to `authorAssignmentWithAI`, `repairAssignmentQuestionWithAI` and `assignmentAiSelfTest`. Told to the faults lane at 16:43.
4. **Open** the roster-district rules change (update half). Done: **#844**, branch `claude/pr-roster-district-rules`, head `d48648cfa`, tree `45a2b5e2f` on `51c80e807` (audited tree `4c63094c8` on `94ba51c2b` rebuilt first; lint 0, ledger 0, functions identical, `test:rules` 410 with 0 failed), opened 16:48. Not a yes to merge or to a rules deploy. It touches the same files as #840.

**Open pull requests and what each waits for:**

- #842: the owner's yes to merge is given; waits for green.
- #843, #844: open; merge of each is asked by number. #844 and #843 both change `firestore.rules`; nothing takes effect until the owner deploys the rules.
- #840 (rules promotion) and #830 (R1 stamping, head `79278f120`): drafts ON HOLD. #830 until the purge has run and the district record exists.
- #755, #761, #766, #773, #775: older, not the lead's, untouched.

**Lanes, each with its status file in `docs/handoffs/lanes/` on its own branch, and what is next for each:**

- Readiness (`claude/lane-first-release-readiness`): R2 `370c0b624`, R3 `0ba841955`, R4 `da9c3505a` on the audited R1 re-cut; R2 with the fourth audit lane; all stay held drafts. JANORDER confirmed by the third audit lane; LINE16 still to be audited and opened.
- Roles (`claude/lane-roles-district-admins`, head `9a77b7609`): final cut of 17 patches on `94ba51c2b`, gate green, delta with the second audit lane. Then stacked pull requests under the standing yes (A2a; B1–B7; C1–C3; N1+W2; S; SA1–SA3), rebuilt on the current `main`.
- People writer (`claude/lane-people-writer`): DEACT-2, head `704d06cce`, tree `87c4dd6ea` on `51c80e807`, sha256 `bd00f447…b9ddfcb`; notes confirmed; code with the second audit lane. No function, no rules: opens under the standing yes when taken.
- Faults (`claude/lane-challenge-solver-faults`): LESSON-IMPORT-A owes one test (a reservation settles once), then B, B2, C. C is `storage.rules` and the owner sees it first; no district's switch goes on before C is deployed. A adds one composite index that takes effect only on his deploy.
- Calculator techniques (`claude/lane-calculator-techniques`): T1–T5 gating, then the fourth audit lane. One function, `listClassTechniqueStages`, already named to the owner.
- Classroom faults (`claude/lane-classroom-faults`): issue #841, the nightly grader-fuzz finding on `main` (padding changes the verdict on the unfinished input `\frac72+\`). Fix the cause, no known-findings entry. **Settle before a release.**
- Integration, rules promotion, answer history: nothing owed. Audit lanes two, three and four keep a state table at the top of their files.

**Asked of the owner and not answered:** when to release the merged batch (about 81 minutes; the pages are `docs/plans/2026-12-19-what-the-next-release-carries.md` and `…-second-release-operator-plan.md`); the purge yes (due Wednesday 23 December); merge of #843 and #844; merge, release and flag for #840; go-ahead G4 for R2; turning `LATE_PASS_FINISH` and `FOLD_LOOK_ALIKE_CHARACTERS` on; the roster create-half design question; the school year's end date after 2027-05-21.

**Still mine until taken:** merging #842 on his yes if it goes green first; answering lanes. Nothing else.

**Small things nobody owns yet:** about 30 "ON THE BASE" switch-ledger entries from #835 to move to `docs/plans/switch-ledger/on-main/`; an intermittent callable-isolation failure in `startLiveChallenge` seen once by the fourth audit lane.

### State, 16:40 UTC on 2026-12-19: answer history is audited and rebuilt but NOT opened: it carries a rules line the owner sees first

**Nothing was opened, merged, deployed or written to production.** Live is `33782fbd1`; `main` is `51c80e807`.

- **Answer history, one patch** (`slice-patches/answer-history-ONE.patch` on `claude/lane-answer-history` at `ff654bd5b`, a plain diff, sha256 `61273ce7…7d2909`): the fourth audit lane recorded TAKE, nothing owed, at 16:31. The lead applied it on `51c80e807` and got the stated tree `7df713336`: lint 0, switch ledger 0, theme audit 0, manifest 269 to 271 (`reduceStudentAnswerHistory` and `setStudentDataCaptureSwitch`, both named to the owner in the approved design), 59 tests in the changed test files with 0 failed, build 0, first load within baseline. Kept as local branch `ahpr` in the lead's scratch worktree only; anyone can rebuild it from the patch.
- **Why it is not open:** it adds one block to `firestore.rules` and its draft twin: `match /studentAnswerHistory/{recordId} { allow read, write: if false; }`. That refuses every browser, which is what happens today with no rule at all, but it is a change to the rules file and the standing yes to open does not cover a rules change. Asked of the owner at 16:40.
- **LESSON-IMPORT-A:** the fourth audit lane recorded TAKE WITH CHANGES: a test that a spend reservation settles only once (sent to the lane), and the storage rules for `lessonImports/**` (patch C; the switch must not go on in any district until the owner has deployed it).
- **Roles final cut** on `94ba51c2b`: 17 patches at lane head `9a77b7609`, gate green, delta with the second audit lane. JANORDER: confirmed in full by the third audit lane.

### State, 16:12 UTC on 2026-12-19: #842 opened (item analysis); a nightly grader finding on `main` is with a lane

**Nothing was merged, deployed or written to production.** Live is `33782fbd1`; `main` is `51c80e807`.

- **#842 opened at 16:08 UTC under the standing yes**: secure Test item analysis, branch `claude/pr-test-item-analysis`, head `a56db5c76`, tree `e3b0e12c3` on `51c80e807`. Behind the district switch `recommendations` (off); one new function, `getTestItemAnalysis`, one of the five the owner approved for building. The second audit lane: TAKE, nothing owed. The lead rebuilt the tree from the patch (sha256 `1c0da271…6ea4da`): lint 0, switch ledger 0, theme audit 0, manifest 269 to 270 with that function only, 122 tests in the changed test files with 0 failed, build 0, first load within baseline. **Its merge is not approved; ask by number.**
- **Issue #841, "Nightly failed: Grader Fuzz Nightly"**, on `main` `3b76ee2a7` (run 50498415827): one new finding, `typedFields/padding/device/number`: the unfinished input `\frac72+\` is marked wrong as typed but "refused on screen" with spaces round it (key -4). No student is given credit wrongly either way. Given to the classroom-faults lane at 16:10: say whether it is old or from today's merges, fix the cause with a pinned test, no known-findings entry to silence it. **It is a red nightly on `main`; settle it before a release.**
- Calculator techniques: six more gate failures fixed in code at T5 `ca4dfe939` and T3 `925c97a6b` (a shared `studentsOfClassFilter`, sign-in checked before input); gates running, then the fourth audit lane. Its one new function, `listClassTechniqueStages`, was named to the owner in the approved design.

### State, 15:45 UTC on 2026-12-19: the held draft #830 (R1) now carries the audited re-cut; still a draft on hold

**Nothing was merged, deployed or written to production.** Live is `33782fbd1`; `main` is `51c80e807`.

- **#830's head is `79278f120`** (was `d17e41243`), a merge commit added on top, with `0b74d2ebe` as its second parent, whose tree is `ed828cb43`: exactly the R1 re-cut the fourth audit lane recorded as TAKE, nothing owed, at 15:42. No force-push. The lead rebuilt that tree from the readiness lane's `slice-patches/R1.patch` (lane commit `e6671e05f`) on `0b74d2ebe` and got the same tree; on the merge commit: lint 0, switch ledger 0, functions identical to `main`, 280 tests in the changed test files with 0 failed; it merges cleanly with `51c80e807`.
- **#830 stays a DRAFT ON HOLD** until the purge has run and the district record exists; its "CI gate" is red by design while it is a draft. R2 to R4 are cut on this base by the readiness lane.
- Answer history: the fourth audit lane's second round is TAKE WITH CHANGES; one test owed (more than one page of unknown-year records); the lane re-cuts A2 to E as one patch on `51c80e807`.
- Item analysis: re-cut on `51c80e807` with the paging fix, head `9c973328`, tree `e3b0e12c`; delta with the second audit lane.
- DEACT-2 (head `3102d0d5a`, tree `863593e31` on `4b8366a01`): notes confirmed by the third audit lane; code with the second.
- Housekeeping owed by nobody yet: about 30 "ON THE BASE" switch-ledger entries from #835 in `accountsFunctions.js.json` want moving to `docs/plans/switch-ledger/on-main/`; the ledger exits 0 with them in place.

### State, 15:27 UTC on 2026-12-19: lane states and the lead's rulings since 14:38; two questions are with the owner

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`; `main` is `51c80e807`. No pull request was opened in this stretch.

- **Roster-district rules change (update half):** the second audit lane recorded TAKE, nothing owed (two-file patch, commit `182a3b759`, tree `4c63094c8` on `94ba51c2b`). A rules change, so it is **asked of the owner before any pull request**; asked at 15:27. The create half stays an open design question for him. The lead has not yet rebuilt the tree.
- **Item analysis:** TAKE, nothing owed at head `231f9d0c`. Lead's rulings on the audit's two notes: counts under 8 students stay as built (the minimum is "too few to read", not privacy); the silent 1,000-session cap must be fixed before opening (page through, or answer "too many to count", with a test). The lane re-cuts on `51c80e807` with that commit, delta to the second audit lane, then the lead opens it under the standing yes.
- **Answer history:** both owed items fixed; final head `75987f79e` on `d97f8bc6c`, lane branch `4626c82c3`, full gate reported green; delta with the fourth audit lane.
- **AI lesson import, patch A** (`f1fd95405`, tree `9c13b6344` on `94ba51c2b`; `startLessonImport`, `discardLessonImport`, `purgeExpiredLessonImports`; no model call): gated, with the fourth audit lane. Lead's rulings: discard and purge work with the switch off; the four new collections are deny-all for now; one new composite index (takes effect only on the owner's deploy, to be named to him); +253 bytes on one lazy chunk accepted, first load unchanged; 5 open imports per teacher.
- **Patch B:** the compile stays in the browser as today (the compiler is browser code; no vendoring into `functions/`), on the condition that no server path turns a stored intent into an assignment, pinned by a test. Order: B, then C.
- **Patch B2 is NOT to be built yet.** It changes three existing functions (`authorAssignmentWithAI`, `repairAssignmentQuestionWithAI`, `assignmentAiSelfTest`); the owner's yes named the five new ones only. Asked of him at 15:20; the lane may write the plan only.
- **Readiness lane:** R1′ `c1437b112` (tree `ed828cb4`), R2 `370c0b624`, R3 `0ba841955`, R4 `da9c3505a` restacked locally on `0b74d2ebe`; gates running, then the fourth audit lane. JANORDER (`0fb19a1d2`): the third audit lane confirmed the four readiness-line reasons and holds the R2 sentences until the new R2 patch is pushed.
- **Waiting at the second audit lane:** the roles final-cut delta and the DEACT follow-up, neither sent yet.

### State, 14:38 UTC on 2026-12-19: the two release pages are refreshed for `main` `51c80e807`

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`; `main` is `51c80e807`.

- `docs/plans/2026-12-19-what-the-next-release-carries.md` and `docs/plans/2026-12-19-second-release-operator-plan.md` taken from the integration lane's `2942d3771`; the third audit lane reproduced them on `51c80e807` and recorded CONFIRMED. Same shape: 267 of 269 functions, 36 groups, 41 steps, about 81 minutes; no rules change since `94ba51c2b`; the only switch on is `COURSE_CALCULATOR_RULE`; #835 (deactivation) is the one visible, unswitched change in the batch.
- **Not releasable yet:** CI on `51c80e807` was still pending at 14:35. A release is the owner's yes and has not been asked for by number.

### State, 14:32 UTC on 2026-12-19: #836 merged on the owner's yes; every approved merge is done; `main` is `51c80e807`

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. For the returning lead: this line gives `main`.

- **#836 (the local runner for the CI plan; a script, its tests and two documentation edits) merged at 14:30 UTC** on the owner's "Yes merge 835-839". `clean`, head `e7a10bca1` unchanged, 72 checks passed, 10 skipped, none failed. Trial merge on `3b76ee2a7` first: tree `e4d6ba713`, lint 0, switch ledger 0, functions identical, its 25 tests with 0 failed, build 0, first load within its baseline. The real merge gave the same tree. `main` is `51c80e8074d5ad65c8b10d0bb28322efdca321f0`.
- **No merge is now waiting on a yes already given.** #834 to #839 are all merged. Open and held: #840 (rules promotion, draft) and #830 (R1, draft, to be brought to the readiness lane's re-cut by added commits). #755, #761, #766, #773, #775 are older, not the lead's, untouched.
- **Before any release:** `main`'s own CI must be green on `51c80e807` exactly, and the next-release page and the second-release plan want one refresh for #834 to #839 (asked of the integration lane at 14:32). The release itself is the owner's yes.
- **Roster-district rules change (update half only):** built by the rules lane on `94ba51c2b`, commit `182a3b759`, tree `4c63094c8`, its full gate reported green at 14:21; with the second audit lane. A rules change: it goes to the owner before any pull request, with the create half as an open design question.

### State, 14:17 UTC on 2026-12-19: #838 merged on the owner's yes; `main` is `3b76ee2a7`

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. For the returning lead: this line gives `main`.

- **#838 (the demo people writer, the purge dry run and their follow-ups; operator tools and tests, no server function changed) merged at 14:15 UTC** on the owner's "Yes merge 835-839". `clean`, head `13d7d590f` unchanged, 87 checks passed, 3 skipped, none failed. Trial merge on `d97f8bc6c` first: tree `215a6b231`, lint 0, switch ledger 0, theme audit 0, functions identical, 53 tests in the changed test files with 0 failed, the people-writer emulator suite 18 of 18, build 0, first load within its baseline. The real merge gave the same tree. `main` is `3b76ee2a7e705fa5b2a6db64f416498adfe7e8fe`. Merging the tool is not a yes to run it against production: the purge is still not approved to run.
- **Still to merge on his words when green:** #836 (`e7a10bca1`) only.
- **Answer history A to D:** the fourth audit lane recorded TAKE WITH CHANGES (row `c18dcbe9c`). Owed before any capture is turned on: a record made after 2027-05-21 has no school year and is never reduced; the 2 KB and 10-attempt limits pinned as numbers in a test. Sent back to the lane at 14:14 for a re-cut on `main` and a delta audit.
- **An intermittent test, not owned by any lane yet:** the callable isolation test failed once in `startLiveChallenge` ("touched get liveChallengeRooms/… before refusing") for the fourth audit lane and then passed 5 of 5. Outside the answer-history patch. If it shows red in CI, that is the known suspect; it wants a real fix, not a re-run habit.
- Roles final cut, first load with the screens ON, measured on `94ba51c2b`: district administrators +46 / +228 / +254 bytes (sign-in / student / teacher), school administrators +12 / +130 / +130; zero with both off. Lower than the figures the owner accepted. Its gate is still running.

### State, 14:13 UTC on 2026-12-19: #834 merged on the owner's yes; `main` is `d97f8bc6c`

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. For the returning lead: this line gives `main`.

- **#834 (the browser check for typeset formulas after a miss; a test file only) merged at 14:11 UTC** on the owner's "You can merge 832-834". `clean`, head `f0113d308` unchanged, 23 checks passed, 12 skipped, none failed. Trial merge on `4b8366a01` first: tree `2720d7758`, one file changed (`tests/browser/afterLastMiss.mjs`), lint 0, switch ledger 0, theme audit 0, functions identical, build 0, first load within its baseline. The real merge gave the same tree. `main` is `d97f8bc6c9f85e378a70098d20b60c82650a3287`.
- **Still to merge on his words, each when green:** #836 (`e7a10bca1`), #838 (`13d7d590f`).
- Item analysis (classroom-faults lane): built, head `231f9d0c` on `94ba51c2b`, tree `85ab32ce`, its full gate reported green at 13:54; with the second audit lane. Not taken by the lead yet.

### State, 13:45 UTC on 2026-12-19: #835 merged on the owner's yes; `main` is `4b8366a01`

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. For the returning lead: this line gives `main`.

- **#835 (deactivating an account tells the truth about what it did) merged at 13:41 UTC** on the owner's "Yes merge 835-839". `clean`, head `a62c761e2` unchanged, 72 checks passed, 10 skipped, none failed. Trial merge on `0b74d2ebe` first: tree `c538ecf5a`, lint 0, switch ledger 0, theme audit 0, all 269 functions identical to `main`, 82 tests in the changed test files with 0 failed, build 0, first load within its baseline. The real merge gave the same tree. `main` is `4b8366a019e7a29133f49d91629f6517f2c4781e`.
- **Still to merge on his words, each when green:** #834 (`f0113d308`), #836 (`e7a10bca1`), #838 (`13d7d590f`).
- **#830 (R1, held draft) no longer applies on `main`** since #833: the readiness lane re-cut it locally on `0b74d2ebe` (the test conflict resolved as the union; nothing in `functions/` or `src/` differs from the audited R1). Lead's ruling at 13:36: the re-cut is the base for R2 to R4; it goes to the fourth audit lane as a delta; one full gate on the final head only; the lead then brings #830 to that tree by adding commits, never a force-push. #830 stays a held draft.

### State, 13:35 UTC on 2026-12-19: #839 merged on the owner's yes; `main` is `0b74d2ebe`

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. For the returning lead: this line gives `main`.

- **#839 (an account with no district is refused first in three functions; effect only with `requestDistrictFromAccount` on, which is off) merged at 13:33 UTC** on the owner's "Yes merge 835-839". `clean`, head `cd9a6d206` unchanged, 18 checks passed, 12 skipped, none failed (the path filter ran the server-side set). Trial merge on `322ee727a` first: tree `4a1be64da`, lint 0, switch ledger 0, functions identical, 1,082 tests through the changed helpers with 0 failed, build 0, first load within its baseline. The real merge gave the same tree. `main` is `0b74d2ebecd721b5189790045754e946ab376ed6`.
- **Still to merge on his words, each when green:** #834 (`f0113d308`), #835 (`a62c761e2`), #836 (`e7a10bca1`), #838 (`13d7d590f`). #836's 24 "Student and Teacher Journeys" checks have been pending since 09:01 UTC behind the other pull requests' runs of the same workflow; not failed.
- **Roster-district rules change:** the lead withdrew its "let the create cells flip" ruling when the rules lane showed it contradicts four pinned expectations and the tables' contract. Ruling now: the update half only, in both rules files; the create half is an open design question for the owner, not built.
- DISTRICT-SWITCHES-ON: the fourth audit lane recorded TAKE WITH CHANGES (row `ada5544c7`): drive one administrator; folded into the lane's re-cut.

### State, 12:54 UTC on 2026-12-19: #837 merged on the owner's yes; `main` is `322ee727a`

**Nothing was deployed and nothing was written to production.** Live is `33782fbd1`. For the returning lead: `main` in the 12:25 section is superseded by this line.

- **#837 (limits on folding look-alike characters; `FOLD_LOOK_ALIKE_CHARACTERS` off) merged at 12:53 UTC** on the owner's "Yes merge 835-839". `clean`, head `bb856c39c` unchanged, 51 checks passed, 12 skipped, none failed. Trial merge on `94ba51c2b` first: tree `159292cb0`, lint 0, switch ledger 0, answer-acceptance audit 0, functions identical, 381 answer-equivalence tests with 0 failed, build 0, first load within its baseline. The real merge gave the same tree. `main` is `322ee727a837d69ba854efdce4f0e1ca3144511e`.
- **Still to merge on his words, each when green:** #834 (`f0113d308`), #835 (`a62c761e2`), #836 (`e7a10bca1`), #838 (`13d7d590f`), #839 (`cd9a6d206`); all running.
- Roles chain on `0e2ed7cd5`: the second audit lane recorded TAKE WITH CHANGES (row `dc0c6b34`), the changes being the two already ruled and already in the final cut. Calculator techniques: the draft-sweep gate was widened, not narrowed (the test opens the switched-off tool with its switch on); new local heads T2 `990f0d3b8`, T4 `67a834ce9`, T5 `0744ce1c9`, T3 `d3cb8278d`, gates running.

### State, 12:45 UTC on 2026-12-19: the owner accepted the lead's recommendations; #840 (rules promotion) opened as a draft on hold

**Nothing was merged, deployed or written to production by this.** `main` is `94ba51c2b`; live is `33782fbd1`. This answers questions 2, 3, 4 and 5 of the 12:25 "ready to hand the lead back" list.

- **The owner: "I accept your recommendations".** The lead's reading, recorded on the decisions page: yes to open the rules promotion as a draft on hold; yes to have the roster-district rules change built for his review; about 0.29 KB with `DISTRICT_ADMIN_SCREENS` on accepted; R3's +0.6 KB accepted; the student "could not load" wording accepted as the lead proposed it. It contains no merge, release, deploy, rules deploy, switch or production write, and the lead takes none from it. The recommendations on G4, the switches, the purge and the release were "wait" or "yours alone"; they stay open.
- **#840, a draft, ON HOLD:** branch `claude/pr-rules-promotion`, head `a47a29ba6`, tree `bdebf1111` on `main` `94ba51c2b`. Lint 0, switch ledger 0, functions identical, 14 pinned platform tests with 0 failed, `npm run test:rules` 404 with 0 failed. Its "CI gate" is red by design. Merge, release and the flag are each the owner's separate yes.
- **Roster-district rules change:** ordered from the rules promotion lane (`claude/lane-rules-promotion`), cut on `94ba51c2b` changing both rules files, with the one-file form for after #840; audit: the second lane. It comes to the owner before it is opened.
- The second-release operator plan on this branch carries the audited corrections for `94ba51c2b` (from `90195af12`); it and the next-release page need one refresh after #834 to #839 merge.

### State, 12:34 UTC on 2026-12-19: the owner's yes to merge #835 to #839; #834 has its audited fix as a new commit

**Nothing was merged, deployed or written to production by this.** `main` is `94ba51c2b`; live is `33782fbd1`. This changes two lines of the 12:25 "ready to hand the lead back" section: items (1) and (5).

- **The owner: "Yes merge 835-839".** Each is merged when its checks are green, it is `clean`, its head is unchanged (#835 `a62c761e2`, #836 `e7a10bca1`, #837 `bb856c39c`, #838 `13d7d590f`, #839 `cd9a6d206`) and a trial merge on the then-current `main` passes; each merge is recorded here and on the decisions page. At 12:24 UTC all five were still running checks. Question 1 of the 12:25 list is answered.
- **#834 is now at `f0113d308`** (tree `65102db7a`): the lead reproduced `check-typeset-inview.patch` (sha256 `c38a6e2e…`) on `bf758ae59` to exactly the lane's head and tree, ran lint 0 and the switch ledger 0, and pushed it as a new commit. The second audit lane recorded TAKE with nothing owed (row `d5e64af7`) and reproduced the cause itself. The lead corrected its earlier comment on the pull request. It merges under the owner's "You can merge 832-834" when green and clean.
- **Rulings:** item analysis plan accepted (root administrator refused in this slice; zero first-load bytes; the most common wrong answer only if the approved page names it). Calculator techniques: a draft-sweep gate test is red for the switched-off tool; the lane first tries to open the tool's scene with the switch turned on inside the test, and only if that is impossible narrows the sweep for that one switched-off folder, which the lead then records and tells the owner.

### State, 12:30 UTC on 2026-12-19: the next-release page is on this branch; rulings on the AI import plan

**Nothing was merged, deployed or written to production by this.** The "ready to hand the lead back" section below (12:25) still holds, with these additions.

- `docs/plans/2026-12-19-what-the-next-release-carries.md` copied here from `claude/lane-two-district-rehearsal` at `032991e91` (the third audit lane confirmed `c40d2fdb4`; `032991e91` fixes its one wording nit). It says the next release of `main` `94ba51c2b` deploys 267 of 269 functions in 36 groups, about 81 minutes, and lists twelve stale lines in the second-release operator plan. That plan is not yet corrected: the integration lane does it as a document patch through the third audit lane.
- **AI lesson import plan accepted** (`docs/handoffs/lanes/challenge-solver-faults.md` at `79ba748c`). Rulings: a failed read of the budget or kill switch fails closed; no hard-coded district; `pdfjs-dist`, pinned, lazily imported inside `draftAssignmentFromLesson` only (a new server dependency, the owner is told); the feature switch stays server-side so the first load is unchanged; signing upload URLs needs a deploy setting the owner makes (named with patch C).

### State, 12:25 UTC on 2026-12-19: READY TO HAND THE LEAD BACK. The returning lead starts here

The owner said on 2026-12-19 that the previous lead takes over again soon and that usage for the week is low (13% left). This section is the five items "Handing the lead back" asks for. The later State sections above it, if any, are newer and win; everything below it is history. **Nothing here was deployed and nothing was written to production. Live is `33782fbd1`.**

**(1) `main` and the pull requests.** `main` is `94ba51c2bb2878c8cb334caba9683cdfa6aa94b8`. Not released; its CI run must be green on the exact commit before any release.
- Merged by this lead on the owner's words, each recorded on the decisions page: #823 to #829, #831 ("I agree with your merge plan go ahead and merge away."), #832 and #833 ("You can merge 832-834").
- **#834** `claude/pr-check-typeset-frames` `bf758ae59`: has the owner's yes, **red on its own check, not merged.** The fix is `slice-patches/check-typeset-inview.patch` on `claude/lane-classroom-faults` (head `f0113d308` on `bf758ae59`, tree `65102db7`), with the second audit lane. When confirmed: reproduce the tree, push it as a new commit on the pull request's branch, correct the lead's comment there (it called the failure a product fault; the lane showed the formula was scrolled out of view on the test page only), merge when green.
- **Opened under the standing yes; each merge needs the owner's yes by number (not given):** #835 `claude/pr-deactivation-tells-the-truth` `a62c761e2`; #836 `claude/pr-local-ci-runner` `e7a10bca1`; #837 `claude/pr-fold-limits` `bb856c39c`; #838 `claude/pr-demo-people-writer` `13d7d590f`; #839 `claude/pr-unissued-district-refused-first` `cd9a6d206`. All merge cleanly onto `94ba51c2b`. Before merging any, trial-merge it on the then-current `main` and run lint, the ledger, the audits, related tests, build and first load.
- **#830** `claude/pr-r1-stamping-on` `d17e41243`: a draft, ON HOLD until the December purge is done and the district record is written. Its red "CI gate" is by design.
- #755, #761, #766, #773, #775 are older pull requests this lead did not open or touch.
- **Audited and rebuilt but NOT opened:** the rules promotion (`slice-patches/RULESPROMO.patch` on `claude/lane-rules-promotion`, sha256 `61704729…`; applies on `94ba51c2b`). Opening it as a draft is the owner's yes, asked and not answered.

**(2) This branch.** Documents only were added by this lead since taking over today's work: the State sections and decisions entries, plus the two plan pages named in the 03:35 to 08:40 sections. No lane was merged into this branch today. Before each push: the document tests (`node --test` on every platform test that names the decisions page, this page, `docs/handoffs` or `docs/commercial`): 640 passed, 0 failed.

**(3) The lanes: branch, last head known to the lead, what is in flight.** Each lane's status file is the truth; session ids are in the lanes' files and the earlier State sections.
- `claude/lane-first-release-readiness`: re-cutting R2 (a student's district decided from the class, a failed read answers `unavailable`, two missing tests, the stand-in sweep), then restacking R3 and R4, then one gate each. LINE16 (`b5534b371` on `35c59ffca`) is with the second audit lane. Owes: the January-order wording naming lines 3, 12, 14 and 16; the citation fix in the roster-district rules proposal. All R-slices stay held drafts stacked on #830.
- `claude/lane-roles-district-admins`: final cut on `94ba51c2b` made (chain head `ee087db63`, local until its one full gate, about four hours, is green); then the delta goes to the second audit lane, which is already auditing the chain at `da2dca905`. Then five stacked pull requests under the standing yes, except any step that adds a server function not on the owner's approved list.
- `claude/lane-challenge-solver-faults`: **new today, on the owner's yes:** the AI lesson import first slice (`startLessonImport`, `draftAssignmentFromLesson`, `discardLessonImport`, `purgeExpiredLessonImports`), plan first, then patches A (no model call), B (the model call behind an injected client), C (`storage.rules`, its own patch, the owner sees it first). Audit: the fourth lane.
- `claude/lane-classroom-faults`: **new today, on the owner's yes:** secure test item analysis (`getTestItemAnalysis` and its screen, switch `recommendations`, off), plan first. Audit: the second lane.
- `claude/lane-people-writer`: the DEACT follow-up (the app asks the server on a student-labelled token, in the background; cut on #835's head). Audit: the second lane.
- `claude/lane-answer-history` at `ae61c8904`: patches A to D cut and gated, with the fourth audit lane. Nothing may turn on before #830's stamping.
- `claude/lane-calculator-techniques`: building T1, T2, T4, T5, then T3. Audit: the fourth lane.
- `claude/lane-restroom-pass`: `DISTRICT-SWITCHES-ON.patch` (the switched-on browser journey that R3 and R4 owe) with the fourth audit lane; re-cut after the readiness lane's restack. Step 6 of the pass waits on the roles work.
- `claude/lane-two-district-rehearsal`: `docs/plans/2026-12-19-what-the-next-release-carries.md` at `c40d2fdb4`, with the third audit lane. When confirmed: copy it to this branch, and have the twelve stale lines of the second-release operator plan corrected.
- `claude/lane-rules-promotion`: done; nothing owed.
- Audit lanes: `claude/lane-audit-two`, `-three`, `-four`; each row is in its lane file.

**(4) Started and not finished, and how to redo it from pushed work.** Every item above is on a pushed lane branch as a patch with its base, tree and sha256, except the roles final cut (local until gated; the gated chain before it is `slice-patches/main-0e2ed7cd5/` at `da2dca905`, and the cut is scripted in that lane). The lead keeps nothing unpushed.

**(5) Questions put to the owner and still open.**
1. Merge #835, #836, #837, #838, #839, each when green?
2. Open the rules promotion as a draft, on hold? (Cost when released: about one more billed read per request that reaches the district check.)
3. Build the roster-district rules change for his review (`docs/plans/2026-12-19-roster-district-rules-proposal.md` on the readiness lane's branch, confirmed by the third audit lane)?
4. Is about 0.29 KB more first load acceptable with `DISTRICT_ADMIN_SCREENS` on (285 bytes measured; zero off)? And R3's +0.6 KB before its switch goes on?
5. His wording for a student's "could not load" screen (R4).
6. Go-ahead G4 for R2 (it must name both switches; readiness lines 3, 12, 14 and 16 READY first).
7. The purge: not started, not approved to run; his yes was expected by Wednesday 23 December.
8. When to release the merged batch (about 81 minutes by the lane's plan-only run, 267 of 269 functions).
9. Turning `FOLD_LOOK_ALIKE_CHARACTERS` and `LATE_PASS_FINISH` on (a separate yes each).
10. The live-site look in a private window after the last release; the build-image cleanup policy; the 30-day retention choice; and the counsel items (sharing options C and D, provider contract terms, district agreement wording, T-TESS wording, the TEKS codes check).

**Answered today:** "Let's start the five functions" (the two builds in (3)); "I approve all four designs"; "You can merge 832-834".

**So that two leads never act on the same thing:** whoever holds the lead writes a one-line State section here ("lead taken by … at …") before the first action, and the other stops acting on pull requests and lanes from that line on. A merge is made only by the lead holding that line, only on the owner's yes by number.

### State, 12:16 UTC on 2026-12-19: #839 (an account with no district is refused first in three functions) opened under the standing yes

**Nothing was merged, deployed or written to production by this.** `main` is `94ba51c2b`; live is `33782fbd1`.

- **#839, branch `claude/pr-unissued-district-refused-first`, head `cd9a6d206`, tree `4af596634`.** The faults lane's UNISSUED-DISTRICT and UNISSUED-DISTRICT-2 patches (sha256 `d71e4e6a…`, `44f1bd27…`). The fourth audit lane recorded TAKE WITH CHANGES and then, on the re-cut, TAKE with nothing owed (row `795a70c40`, whole suite 21,394 with 0 failed). The lead reproduced tree `472bd1c54` on `0e2ed7cd5`, applied both on `main` `94ba51c2b`, and ran lint 0, switch ledger 0, functions identical, 1,071 tests through the two changed helpers with 0 failed, build 0, first load within its baseline.
- It has effect only with `requestDistrictFromAccount` on, which is off. **Merging #839 is asked of the owner by number.**
- **New work started on the owner's "Anything else we can open":** the DEACT follow-up (the app asks the server on a student-labelled token, in the background) moved from the readiness lane, which had not started it, to the people-writer lane, cut on #835's head; and the integration lane writes `docs/plans/2026-12-19-what-the-next-release-carries.md`.
- Roles lane: final cut made on `94ba51c2b` (chain head `ee087db63`, local until gated); its one full gate is running.

### State, 12:11 UTC on 2026-12-19: #832 merged on the owner's yes; `main` is `94ba51c2b`

**Nothing was deployed and nothing was written to production.** What is live is still `33782fbd1`. The state section below headed 11:30 was written at 11:23.

- **#832 (finish a Late Pass: `finishLatePass`, behind `LATE_PASS_FINISH`, off) merged at 12:10 UTC** on the owner's "You can merge 832-834". `clean`, head `3e832944c` unchanged, 81 checks passed, 8 skipped, none failed. Trial merge on `c8ea21e04` first: tree `8e9dcd636`, lint 0, switch ledger 0, theme audit 0, functions 268 to 269 (`finishLatePass` only), 578 Late Pass and coverage tests with 0 failed, build 0, first load within its baseline. The real merge gave the same tree. `main` is `94ba51c2bb2878c8cb334caba9683cdfa6aa94b8`.
- **The new function is not live** until a release, and the switch stays off; turning `LATE_PASS_FINISH` on is its own yes.
- **#834 stays unmerged.** The classroom-faults lane reports a proven cause for its red check: on the test page's phone layout the first formula was scrolled out of a 16px work area and so, correctly, not drawn; the real app gives the question the full screen. Its test-only fix (head `f0113d308` on `bf758ae59`, tree `65102db7`) is with the second audit lane. The lead's 10:33 statement that a student could see a blank formula is withdrawn pending that verdict.
- **Roles lane:** rulings today: the district-administrator extension at two messaging sites is not applied unless per-district settings are on (a code guard, fail closed, plus a readiness line); its readiness lines are 17 (school administrators) and 18 (district administrators), since 14 and 15 are the spine's and 16 is the readiness lane's. It makes its one final cut on this `main`.
- **Answer history:** patches A to D are cut and gated (`claude/lane-answer-history` at `ae61c8904`) and with the fourth audit lane. UNISSUED-DISTRICT's re-cut (head `51b8401af`, tree `472bd1c54`) and the switched-on harness (`DISTRICT-SWITCHES-ON.patch`, tree `fc93aa6bf`) are with it too.
- **Waiting for the owner's yes by number:** #835, #836, #837, #838. **To open as a draft:** the rules promotion.

### State, 11:30 UTC on 2026-12-19: #833 merged on the owner's yes; `main` is `c8ea21e04`; #838 (people writer stack) opened under the standing yes

**Nothing was deployed and nothing was written to production.** What is live is still `33782fbd1`.

- **#833 (the `scopeJobWalks` guard) merged at 11:22 UTC** on the owner's "You can merge 832-834". `clean`, head `0e9c946f5` unchanged, 51 checks passed, 12 skipped, none failed. Trial merge on `1a5ef9f30` first: tree `f28af0d40`, lint 0, switch ledger 0, functions identical, 35 related platform tests with 0 failed, build 0, first load within its baseline. The real merge gave the same tree. `main` is `c8ea21e04bb00b7aba3c7bb120136fa7c7c2f949`. R6-GUARD-TEST was not added to #833 (that would have restarted its checks); it rides in #838.
- **#838, branch `claude/pr-demo-people-writer`, head `13d7d590f`, tree `64428e82b`:** PEOPLE-WRITER, PURGE-DRY-RUN, PURGE-DRY-RUN-FOLLOW, RUNBOOK-NIT and R6-GUARD-TEST from `claude/lane-people-writer`. Audit rows `3cad6b0b` and `cb8fa0b8` (second audit lane), pages confirmed by the third. The lead reproduced the audited trees on the lane's base and, on `main` `c8ea21e04`, ran lint 0, switch ledger 0, functions identical, 101 related tests with 0 failed, 18 emulator tests with 0 failed, build 0, first load within its baseline. Operator tools only; running any of them against a real project is its own yes.
- **Still running with the owner's yes:** #832. **Held red:** #834. **Waiting for his yes by number:** #835, #836, #837, #838. **Waiting for his yes to open as a draft:** the rules promotion.
- R4: the fourth audit lane recorded TAKE WITH CHANGES (row `7c2493723`); owed before release, as for R3, one browser-journey run against a build with the switches on. LINE16 (readiness line 16, commit `b5534b371` on `35c59ffca`) is with the second audit lane.

### State, 10:56 UTC on 2026-12-19: the roles chain is re-cut and gated on `0e2ed7cd5`; two numbers and one approved sentence changed and the owner is told

**Nothing was merged, deployed or written to production by this.** `main` is `1a5ef9f30`; live is `33782fbd1`.

- **Roles lane, `claude/lane-roles-district-admins` at `da2dca905`:** 17 patches in `slice-patches/main-0e2ed7cd5/`, gated (platform suite 0 failed at S, SA1, SA2, SA3; off build identical, 779 files). The chain applies unchanged on `1a5ef9f30`. It conflicts with #832 at B6 (one ledger file; the isolation table and two pins regenerate) and with #833 at SA2 (a hand merge in `districtReadiness.test.mjs`), so those two steps are re-cut once after #832 and #833 merge. The whole chain is audited by the second audit lane (moved from the fourth).
- **First load with `DISTRICT_ADMIN_SCREENS` on is now 285 bytes measured (269 code) on this base, not the 259 (235) the owner was asked about;** zero with it off. The difference is how the same code compresses next to #823's start-up code. `SCHOOL_ADMIN_SCREENS` on: 6 / 194 / 200 bytes (sign-in / student / teacher). The owner's answer on this is still open and is asked with the new number.
- **One approved sentence changed (third audit lane confirmed, commit `495ad227b`):** the header of a non-teaching school administrator's screen shows their address and "School administrator", not their school's name, until the restroom pass's school page (function 11) can supply it. Recorded on the decisions page; the owner is told. The other correction (`d731f6c88`, the school id travels with the class record) was already agreed by him.

### State, 10:50 UTC on 2026-12-19: #837 (limits on folding look-alike characters, switch off) opened under the standing yes

**Nothing was merged, deployed or written to production by this.** `main` is `1a5ef9f30`; live is `33782fbd1`.

- **#837, branch `claude/pr-fold-limits`, head `bb856c39c`, tree `c203edd19`.** The classroom-faults lane's CF5 re-cut (`slice-patches/CF5-fold-limits.patch`, sha256 `980e2135…`). The second audit lane recorded TAKE with nothing owed (row `6cf7b656`, whole suite 21,394 with 0 failed). The lead reproduced tree `49e11a45e` on `6371bbbff`, applied it on `main` `1a5ef9f30`, and ran lint 0, switch ledger 0, answer-acceptance audit 0, functions identical, 381 answer-equivalence tests with 0 failed, build 0, first load within its baseline.
- `FOLD_LOOK_ALIKE_CHARACTERS` stays off; turning it on is its own yes. **Merging #837 is asked of the owner by number.**
- UNISSUED-DISTRICT: the fourth audit lane recorded TAKE WITH CHANGES (the switch ledger exits 1 on its tree; nothing pins the helper's caller list); the faults lane has both items. R3: TAKE WITH CHANGES (owed before release: one browser-journey run against a switched-on build).

### State, 10:33 UTC on 2026-12-19: #834 is red on its own check and is NOT being merged; a formula can really stay blank

**Nothing was merged, deployed or written to production by this.** `main` is `1a5ef9f30`; live is `33782fbd1`.

- **#834 (head `bf758ae59`) failed "Student Runtime Browser Gates / pass3-student-screens-2"** (job `155704483667`): on the phone-sized matrices worked solution, the formula `\frac{65}{4}` was attached and on screen with size 0x0 after 3,000 ms and 181 drawn frames, with 0 render calls. The check now waits for frames, so the earlier finding ("check timing only") does not hold: this is a rare product fault a student could see.
- The lead did not re-run it, commented once on the pull request, and ordered the classroom-faults lane to find the root cause and cut a product fix with a test that is red without it. The owner's yes to merge #834 is not used on this head.
- **People-writer stack:** the second audit lane recorded PURGE-DRY-RUN and its follow-up TAKE with nothing owed (row `3cad6b0b`), PEOPLE-WRITER confirmed with them, and R6-GUARD-TEST confirmed (row `cb8fa0b8`). The lead reproduced trees `8fe11df0d`, `ba3e1ffcb`, `7e81d44c3`, `02c79fdf2`, `e95da198c` on `a53a3ab0d`, then applied the five patches on #833's head `0e9c946f5` (tree `d187bce0c`): lint 0, switch ledger 0, functions identical, 101 related tests with 0 failed, 18 emulator tests with 0 failed, build 0, first load within its baseline. It is opened as one pull request after #833 merges.

### State, 10:18 UTC on 2026-12-19: #827 and #828 merged on the owner's yes; `main` is `1a5ef9f30`

**Nothing was deployed and nothing was written to production.** What is live is still `33782fbd1`.

- **#827 (step solver: a click is not counted as a wrong drag) merged at 10:15 UTC**, `clean`, head `c99459b97` unchanged, 86 checks passed, 4 skipped, none failed. Trial merge on `35c59ffca` first: tree `73660c963`, lint 0, switch ledger 0, theme audit 0, answer-acceptance audit 0, functions identical, its 3 platform tests with 0 failed, build 0, first load within its baseline. The real merge gave the same tree; `main` became `fe53d8aa0`.
- **#828 (Systems Rush: "can't be determined" only when the answer is off the graph) merged at 10:17 UTC**, `clean`, head `025d03cf9` unchanged, 86 checks passed, 4 skipped, none failed. Trial merge on `fe53d8aa0` first: tree `00a4f0ae4`, the same checks all 0, 27 related platform tests with 0 failed. The real merge gave the same tree. `main` is `1a5ef9f309aa18821dd53048568f0da68ee4a908`.
- Both under the owner's recorded yes to merge #823 and then #824 to #828 in order, each when green. That order is now complete.
- **Still running with the owner's yes:** #832, #833, #834. **Waiting for his yes by number:** #835, #836. **Waiting for his yes to open as a draft:** the rules promotion.
- R2: the fourth audit lane recorded TAKE WITH CHANGES (row `d123772bc`): a teacher's browser can write a roster row's `district`, which R2 would trust. The lead ruled the fix: a student's district is decided from their class on the server (the readiness lane proved no browser can write a class's `district`), two missing tests added, and the rules-side closing filed as a separate paper proposal (`docs/plans/2026-12-19-roster-district-rules-proposal.md` on the lane branch, confirmed by the third audit lane with one citation correction). R2, R3 and R4 are being re-cut and re-gated; all stay held.

### State, 09:26 UTC on 2026-12-19: the rules promotion is audited and rebuilt by the lead; it is NOT opened, and waits for the owner's yes to open it as a draft

**Nothing was merged, deployed or written to production by this.** What is live is still `33782fbd1`; `main` is `35c59ffca`.

- **RULESPROMO** (`slice-patches/RULESPROMO.patch` on `claude/lane-rules-promotion`, sha256 `61704729…`). The second audit lane recorded TAKE with nothing owed (row `1b9cc4f6`: rules 258 + 404, whole suite 21,379 with 0 failed, 6 of 6 mutations red); the third audit lane confirmed its page.
- **The lead's own checks:** reproduced tree `c8dd0dc23` on `a53a3ab0d`; applied on `main` `35c59ffca` as commit `189f6de48`, tree `c32d951b7`. Lint 0, switch ledger 0, functions identical, 14 pinned platform tests with 0 failed, build 0, first load within its baseline, `npm run test:rules` 404 with 0 failed.
- **Not opened.** The patch's own page lists opening the draft as one of the owner's yeses, and a rules change is something he sees first, so the standing yes to open is not used. The lead asked him, with the cost: about one more billed read on each request that reaches the district check, flag on or off, from the day the rules are released (the lane's bound: on the order of 120,000 reads a day for a school of 600).
- **A correction to the lead's 08:50 report to the owner:** the whole test suite on the five approved pull requests combined was started and then stopped without a result, because the scratch worktree was switched to another commit while it ran. The combined lint, ledger, audits, build and first-load results stand; each pull request is still checked on the current `main` before its own merge.
- UNISSUED-DISTRICT (faults lane, commit `d3998164b`, tree `4ba815eaa` on `0e2ed7cd5`) is with the fourth audit lane. CF5 is re-cut on `6371bbbff` (tree `49e11a45e`) and with the second audit lane. R3 is cut (head `16939444`, stacked on R2) and with the fourth audit lane, held.

### State, 08:50 UTC on 2026-12-19: #835 (deactivation tells the truth) and #836 (local CI runner) opened under the standing yes

**Nothing was merged, deployed or written to production by this.** What is live is still `33782fbd1`; `main` is `35c59ffca`.

- **#835, branch `claude/pr-deactivation-tells-the-truth`, head `a62c761e2`, tree `ec1b6b785`.** The readiness lane's DEACT patch (sha256 `a686475c…`). The second audit lane recorded TAKE with nothing owed in code (row `8adf88a2`, whole suite 21,415 with 0 failed). The lead reproduced tree `798228e7b` on `a53a3ab0d`, applied it on `main` `35c59ffca`, and ran lint 0, switch ledger 0, theme audit 0, functions identical (268), 82 deactivation and purge tests with 0 failed, build 0, first load within its baseline. No new server function, no switch, no rules change.
- **The sentence owed in words is in #835's body:** a browser already holding a token labelled student, whose linked account the server could not turn off, still gets in with Google; direct database access with such a token is not stopped either. The app-side follow-up slice is ordered from the readiness lane; the rules side is a separate proposal.
- **#836, branch `claude/pr-local-ci-runner`, head `e7a10bca1`, tree `a428eb11e`.** The integration lane's local CI runner, re-cut. The second audit lane recorded it confirmed with nothing owed (row `4b1e8c9c`). The lead reproduced tree `9b0dab5be` on `c72bdc1b0`, applied it on `main` `35c59ffca`, and ran lint 0, switch ledger 0, functions identical, 25 tests with 0 failed, and `--list` against `main` exit 0. A developer tool only.
- **Merging #835 and #836 is asked of the owner by number.** Still running with his yes: #827 then #828, #832, #833, #834.

### State, 08:40 UTC on 2026-12-19: #826 merged on the owner's yes; `main` is `35c59ffca`

**Nothing was deployed and nothing was written to production.** What is live is still `33782fbd1`.

- **#826 (Live Challenge: the answer sends itself once the variable is isolated) merged at 08:38 UTC** on the owner's recorded yes to merge #823 and then #824 to #828 in order, each when green. `clean`, head `081cf2303` unchanged (the audited fix on top of `637ddecaa`), 85 checks passed, 5 skipped, none failed; both checks that were red on the old head are green.
- Its checks had run before #829 and #831 reached `main`, so the lead first merged it onto `6371bbbff` in a scratch worktree: tree `6755fcb33`, lint 0, switch ledger 0, answer-acceptance audit 0, theme audit 0, functions identical, 923 Live Challenge tests with 0 failed, build 0, first load within its baseline. The real merge gave the same tree. `main` is `35c59ffca0eefc0dd9bc623f244f4ff5d7508fcf`.
- **Next in that order:** #827 (`c99459b97`), then #828 (`025d03cf9`), still running. Also running with the owner's yes: #832, #833, #834.
- The roles lane reports its 17 patches apply unchanged on `6371bbbff`; it names two expected conflicts with open pull requests (#832: one ledger file and two regenerated pins; #833: a hand merge in one test file).

### State, 08:36 UTC on 2026-12-19: #829 and #831 merged on the owner's yes; `main` is `6371bbbff`

**Nothing was deployed and nothing was written to production.** What is live is still `33782fbd1`.

- **#829 (Classroom week topics) merged at 08:33 UTC:** `clean`, head `608d2fb74` unchanged, 73 checks passed, 9 skipped, none failed. Merge commit `952f20209`.
- **#831 (look-alike characters, switch `FOLD_LOOK_ALIKE_CHARACTERS` off) merged at 08:34 UTC:** `clean`, head `ecd1c1517` unchanged, 73 passed, 9 skipped, none failed. Its checks had run before #824, #825 and #829 reached `main`, so the lead first merged it onto `952f20209` in a scratch worktree: tree `c1b6c6a20`, lint 0, switch ledger 0, answer-acceptance audit 0, theme audit 0, functions identical. The real merge gave the same tree. `main` is now `6371bbbff6c3377e9f08d9b037db79dcbd67b15a`.
- Both on the owner's recorded yes ("I accept all 3": merge #829 then #831 when green). Turning the fold on is a separate yes of his.
- **Told:** the classroom-faults lane re-cuts CF5 once on `6371bbbff`; the roles lane finishes its re-cut on `0e2ed7cd5` and states whether it applies on the new `main`.
- **Still running, each with the owner's yes when green:** #826, #827, #828, #832, #833, #834. #830 stays a draft on hold.

### State, 08:28 UTC on 2026-12-19: the owner approved the four designs and gave a yes to merge #832 to #834; two build lanes opened

**Nothing was merged, deployed or written to production.** `main` is `0e2ed7cd5`.

- **Yes to merge #832, #833, #834, each when green** ("You can merge 832-834"). None was green at this entry.
- **"I approve all four designs"**: the capture inventory, recommendations from student data, Platform AI, and the STAAR calculator technique trainings, each with the lead's recommendations as put to him (decisions page, same push). First slices only; every switch off; no switch-on, merge, release or production write is covered.
- **Opened on it:**
  - Answer-history lane, session `session_01CM3eFiVmhVSkHxJYcLckU4`, branch `claude/lane-answer-history`: captures C1 and C2, switches off, plan to the lead before building. New functions allowed: `setStudentDataCaptureSwitch`, `reduceStudentAnswerHistory`, both named to the owner.
  - Calculator-techniques lane, session `session_01CM3eFkv9wzxKd5PWShYAyn`, branch `claude/lane-calculator-techniques`: the design's first slice (G1 and G9), switch off, plan first. New function allowed: `listClassTechniqueStages`, named to the owner.
  - Both go to the fourth audit lane.
- **Not opened yet, waiting on the owner seeing the function names:** the secure-test item analysis (`getTestItemAnalysis`) and the AI import's first slice (`startLessonImport`, `draftAssignmentFromLesson`, `discardLessonImport`, `purgeExpiredLessonImports`, and changes to three existing AI functions).

### State, 08:06 UTC on 2026-12-19: a fourth audit lane opened; three more orders to lanes that were free

**Nothing was merged, deployed or written to production.** `main` is `0e2ed7cd5`.

- **Why:** the owner asked what else could be launched. The limits tonight are the CI queue (eight pull requests share the free runners) and the second audit lane's machine (two whole-suite runs lost to load). More code would only lengthen both, so the new work is audit capacity and three gaps already found.
- **Fourth audit lane:** session `session_01CM3eFmJk14XnGoiouhy4mT`, branch `claude/lane-audit-four`. It takes R2, then R3 and R4 (readiness lane), then the roles lane's re-cut chain. The second audit lane keeps deactivation, the rules promotion, the purge dry-run patches, the CI runner re-cut, the test for #833, CF5's re-cut and the faults lane's next patch.
- **Restroom lane (free after #832):** a test-only CI browser journey that runs R3 and R4 switched on, because no CI harness sets those switches today. Plan first, then the patch, stacked on R4.
- **Faults lane (free while #826 to #828 run):** three server functions that write before refusing, or answer "internal", when a sign-in names a district that was never issued. Reproduce on `main` first, then one patch.
- **R2 is cut and gated** on the readiness lane (head `0599763ae`, stacked on #830's head): it writes sign-in labels in production when released and needs the owner's go-ahead G4, whose question must name both switches. R3 and R4 are in their gates; with R3 on, first load grows about 0.6 KB for students and for teachers, within the baseline, and that is the owner's to accept before the switch goes on.

### State, 07:20 UTC on 2026-12-19: #834 (test only: the typeset check waits for drawn frames) opened under the standing yes; not merged

**Nothing was merged, deployed or written to production.** `main` is `0e2ed7cd5`.

- **#834 opened at 07:18 UTC**, branch `claude/pr-check-typeset-frames`, head `bf758ae59`, tree `6f23f48f5`. One file, `tests/browser/afterLastMiss.mjs`. It answers the one red run of that check on `main` at `3a99478de`, which was the runner drawing too few frames, not a blank formula a student could see.
- **Second audit lane:** TAKE, nothing owed, on tree `59f416c83`. The assertion is unchanged; removing the wait turns the check red.
- **The lead's own checks:** the patch (sha256 `d06f1f8d…`) gives head `bb0107045`, tree `59f416c83` on `a53a3ab0d` as audited and tree `6f23f48f5` on `0e2ed7cd5`. Lint 0, switch ledger 0, functions identical, 44 tests in the three files that name the driver with 0 failed. The browser step itself was run by the lane and the audit, not by the lead.
- **Also:** the people-writer lane's follow-ups are with the audits (a test for #833; the way-back rehearsal now compares each first-district account in full; the draft runbook's dry runs carry `--project`).

### State, 06:59 UTC on 2026-12-19: #825 merged on the owner's yes; `main` is `0e2ed7cd5`

**Nothing was deployed and nothing was written to production.** What is live is still `33782fbd1`.

- **#825 (Solver Race: solved form for inequalities) merged at 06:57 UTC** on the owner's recorded yes. It was `clean`, head `89515fe0d` unchanged, 51 checks passed, 12 skipped, none failed. `main` is now `0e2ed7cd52d1f534ad5f91dc0218500cdf1b3b8d`, tree `5fb0fcad8`.
- **The roles lane was told the new `main`** and re-cuts its chain once on it.
- **#831 is green and clean (73 passed) but is not merged yet:** it is stacked on #829, and the owner's yes is #829 first; #829 has checks still queued. #826 to #828, #832 and #833 are still running. #832 and #833 have no merge yes.

### State, 05:36 UTC on 2026-12-19: #833 (the `scopeJobWalks` guard) opened under the standing yes; not merged

**Nothing was merged, deployed or written to production.** `main` is `c72bdc1b0`.

- **#833 opened at 05:34 UTC**, branch `claude/pr-job-walks-guard`, head `0e9c946f5`, tree `99a6d0f9f`. It brings to `main` the guard that refuses `scopeJobWalks` until what it depends on is on. No switch changes value; no function is added or changed in its definition.
- **Second audit lane:** TAKE, nothing owed, on tree `8fe11df0d` (row `985176ea`). One mutation stays green but fails safe; it is recorded as a note.
- **The lead's own checks:** the patch (sha256 `4a00cb06…`) gives head `ed70daa36`, tree `8fe11df0d` on `a53a3ab0d` as audited and tree `99a6d0f9f` on `c72bdc1b0`. On that head: lint 0, switch ledger 0, every function's definition identical to `main`, 99 related tests with 0 failed, build 0, first load within its baseline.
- **Order:** the people writer is stacked on this guard and is opened only after its own audit verdict; audit two is proving one weakness first (the way-back rehearsal compares only address, claims and disabled for the first district's accounts, so a revoked session would pass).

### State, 05:28 UTC on 2026-12-19: #832 (`finishLatePass`, switch off) opened under the standing yes; not merged

**Nothing was merged, deployed or written to production.** `main` is `c72bdc1b0`.

- **#832 opened at 05:26 UTC**, branch `claude/pr-finish-late-pass`, head `3e832944c`, tree `811325123`. It adds the one server function the owner approved building by name (`finishLatePass`), behind `LATE_PASS_FINISH`, which is off. The standing yes covers the opening only; the merge is asked of the owner by number, and turning the switch on is a separate yes.
- **Second audit lane:** TAKE, nothing owed, on tree `46fd6019b` (row `bbfc6878`).
- **The lead's own checks:** the patch (sha256 `ff062acb…`) gives `46fd6019b` on `a53a3ab0d` as audited and `811325123` on `c72bdc1b0`. On that head: lint 0, switch ledger 0, theme audit 0, 493 related tests with 0 failed, build 0, first load within its baseline; functions 268 on `main` and 269 here, the only difference `finishLatePass` added.
- **Not proved:** the Google Classroom call and its trigger, which run only in production.
- **Also since the last entry:** the rules-promotion patch is cut (tree `c8dd0dc23` on `a53a3ab0d`; page confirmed by audit three, patch with audit two). It measured about one extra billed read on most requests once those rules are deployed, even with the flag off; that cost goes to the owner before any merge is asked. CF5 has audit two's TAKE and waits for #831 to merge before its one re-cut. Deactivation has one stated exception (an account the server could not turn off still gets in by Google); a small follow-up slice is ordered, and a rules-side fix will be a separate proposal.

### State, 04:40 UTC on 2026-12-19: the critical-path page corrected in five places (audit three confirmed); no date moves

**Documents only. Nothing merged, deployed or written to production.**

- `docs/plans/2026-12-19-critical-path-to-the-demo-district.md` is now the integration lane's `de9b50fa9`, byte for byte. The readiness lane read rows R2 to R7 against the January switch-order page and found five disagreements; the integration lane checked each against the code, and the third audit lane confirmed the result.
- What changed: stamping is R1 and the sign-in label is R2, so re-rostering comes after R2 and earlier rows are covered by the backfill (a loop in the order is gone); `scopeJobWalks` (R6) does not need R5; R2 also waits on K2 being in the release, readiness line 14 covering staff records, and no second-district record being written before the rules flag; R4 also waits on readiness line 3 for four collections and on the owner's wording for a student's "could not load" screen; the company master account is needed only for a real second district.
- Neither date moves: training about 28 December, the isolated demo district about 25 January. The readiness-line numbers come from the January page and were not re-derived from code.
- Also with the second audit lane: the local CI runner (one patch on `main`, tree `292d07130`), CF5 (tree `727dada2`), and a test-only fix to the "every formula is typeset" check (tree `59f416c8`). That check's one red run on `main` at `3a99478de` was found to be the runner drawing too few frames: 0 failures in 50 local runs on each of two commits, one failure in about 400 CI runs.

### State, 04:30 UTC on 2026-12-19: #824 merged on the owner's yes; `main` is `c72bdc1b0`

**Nothing was deployed and nothing was written to production.** What is live is still `33782fbd1`.

- **#824 (Solver Race: no repeat) merged at 04:28 UTC** on the owner's recorded yes ("merge #823, then #824 to #828 in order, each when green"). It was `clean`, head `db2dba439` unchanged, 51 checks passed, 12 skipped, none failed. `main` is now `c72bdc1b0e25099e5b441a6fa88aebc6342d94b6`, tree `0e8737fe7`.
- **Still waiting on checks:** #825 (next in order; the roles lane re-cuts after it), #826 `081cf2303`, #827 `c99459b97`, #828 `025d03cf9`, #829, #831. `main`'s own run at `a53a3ab0d` had still not started after an hour: the queue of free runners is the limit tonight.
- **Lanes since the last entry:** deactivation is with the second audit lane as one head (`b13235217`, tree `798228e7b`); the `scopeJobWalks` guard is with it too (`ed70daa36`, tree `8fe11df0d`); `finishLatePass` re-cut is with it (tree `46fd6019b`). The people writer is cut on `main` stacked on the guard, with its way back rehearsed on emulators; it found that the district purge's dry run passes when the real run would refuse on retention, and a separate fix is ordered. The readiness lane confirmed that fault does not touch the December purge, which uses another tool. Five corrections to the critical-path page's rows R2 to R7 are with the integration lane to verify.

### State, 03:58 UTC on 2026-12-19: the second-release operator plan is here (audit three confirmed); no release is approved

**Nothing was merged, deployed or written to production in this step. No release has been asked for or approved; this page is preparation only.**

- `docs/plans/2026-12-19-second-release-operator-plan.md`, copied byte for byte from the second-release plan lane's `e7b80a84f`, which the third audit lane confirmed with nothing outstanding. That lane (session `session_01CM3eFniV3gxWLKUUgkvfvF`) has nothing more in flight.
- What it says, in short: it names `origin/main` on the day rather than a fixed commit; it refuses to release while `stampNewWrites` or `dualWriteDistrictSettings` is true (exit 0 on `a53a3ab0d`, exit 9 on #830's head); only `firestore.rules` differs from the live commit among the rules and index files; no function is added or removed; the tool deploys only the functions the changes reach (107 listed plus `platformBuildInfo`, so 108, on `a53a3ab0d`; more as the open pull requests merge, by the page's table). The lead names the spine commit in the prompt on the day.
- Not rehearsed this time: the real run, the what-is-live report and the rollback (the release scripts are unchanged since the 2026-12-18 rehearsal). The build-image cleanup policy is written up as a separate decision for the owner and is not part of the release steps.
- Before any release: the commit's own CI run must be green, and `main`'s run at `3a99478de` was red on one browser check that is still being investigated.

### State, 03:50 UTC on 2026-12-19: the two real faults on #826 to #828 are fixed as new commits on each head; nothing merged

**Nothing was merged, deployed or written to production in this step.** `main` is still `a53a3ab0d`.

- **What was wrong:** the auto-send note in `src/QuestionEngine.jsx` carried a hard-coded colour as a fallback (the theme audit refuses that), and the Live Challenge phone journey read the "points banked" line after the answer had already sent itself on a slow runner. The second was the journey's timing, not a student losing anything.
- **The fix, two new commits on each pull request's head, no history rewritten:** the note uses the theme token alone; the journey holds each phone's answer on its way to the server, reads the line, checks the answer is sent exactly once by itself, then lets it go. Every earlier check is kept. What a student sees does not change.
- **Second audit lane:** CONFIRMED, nothing owed (row at `08b57611c`); turning auto-send off makes the journey red.
- **The lead's own checks:** the three patches (sha256 `ff014b70…`, `a8f35dc8…`, `f5c20608…`) applied on `637ddecaa`, `d90783b1f`, `4f1a1b37a` give trees `604ea49df`, `c58010d1b`, `929c94a1b`, as audited. On the last: lint 0, switch ledger 0, theme audit 0, the journey's pin 6 of 6, functions identical to `main`, build 0, first load within its baseline. Ledger and theme audit 0 on the other two.
- **Heads now:** #826 `081cf2303`, #827 `c99459b97`, #828 `025d03cf9`. The owner's yes to merge them in order when green stands, since nothing a student sees changed; each still merges only when green, clean and unchanged.
- **Also open:** one browser check ("every formula in the worked solution is typeset", phone) failed on `main`'s own run at `3a99478de` after passing on #822's run; the classroom-faults lane is finding out whether it is real or the check's timing. It must be settled before any release. The second-release plan is audit-confirmed on its lane (`3cb22a3e7`) with one count to reconcile before it is copied here.

### State, 03:35 UTC on 2026-12-19: the critical-path page is here; four more pieces of work opened; nothing merged since #823

**Nothing was deployed, nothing was written to production, and no merge happened in this step.** `main` is still `a53a3ab0d`; what is live is still `33782fbd1`.

- **The owner's three answers** (decisions page, same day): merge #829 then #831 each when green; the student-accounts file is kept beside the database export until 30 June 2027; the scratch project is deleted once the purge is verified. #824, #825, #829 and #831 are waiting on their checks; #826 to #828 stay held on two real faults the faults lane is fixing as new commits; #830 (R1) stays a draft on hold until the purge is done and the district record is written.
- **The critical-path page is on this branch:** `docs/plans/2026-12-19-critical-path-to-the-demo-district.md`, copied byte for byte from the integration lane's `038bb6bbe` (blob `a8bc65c9c`), which the third audit lane confirmed. In short: training in a demo district can start about 28 December; a demo district that is fully isolated is about 25 January; R2 to R7 and the rules promotion were not cut anywhere; the people writer and the `scopeJobWalks` guard are on this branch only.
- **Opened on that page's findings, under the owner's standing grant to open lanes:**
  - Rules promotion lane, session `session_01CM3eFjipng9uiQEGHGBu6R`, branch `claude/lane-rules-promotion`: one patch on `main` that makes `firestore.rules` equal the two-district draft, proved cell by cell to change no decision with the flag off. It will be a draft on hold. No rules deploy is part of it.
  - People writer lane, session `session_01CM3eFkDxzYfj8BHkib6dZk`, branch `claude/lane-people-writer`: the people writer cut onto `main` with its way back written and rehearsed on emulators first, and the `scopeJobWalks` guard as its own small patch.
  - Second-release plan lane, session `session_01CM3eFniV3gxWLKUUgkvfvF`, branch `claude/lane-second-release-plan`: the operator plan for the next release, including a check that refuses to release while R1's two switches are on, and the build-image cleanup question for the owner.
  - Integration lane, task 2: a script that runs CI's own command list locally, so a lane's gate cannot miss an audit that CI runs (the lesson of #826 to #828).
  - Readiness lane: after deactivation, R2, R3 and R4 as stacked draft patches on R1. Classroom-faults lane: CF5.
- **Ruling for the roles lane:** the district and platform pages are drawn through today's administrator page; off build identical, no baseline touched, pictures identical. With `DISTRICT_ADMIN_SCREENS` on the first-load cost is about 0.25 KB (235 bytes of code, 259 measured) instead of 0.2 KB; zero off. That number is the owner's to accept before the switch is turned on.
- **Next for the lead:** merge #824, #825, #829, #831 as each goes green under the recorded yeses; tell every lane the new `main`; take the roles re-cut after #825.

### State, 03:12 UTC on 2026-12-19: #831 (look-alike characters, switch off) opened under the standing yes, stacked on #829

- **#831:** branch `claude/pr-look-alike-characters` at ecd1c1517, tree a4c6d0176, on #829's head 608d2fb74 (classroom faults CF4 re-cut; patch sha256 4292e488…).
- **Its two conditions:** audit two TAKE, nothing owed (row 663e4fc80; 21,385 tests, 0 failed, 3 skipped). The lead rebuilt the exact tree: lint 0, ledger 0, functions identical, `audit:theme-colors` 0, `audit:answer-acceptance` 0, 485 related tests with 0 failed, build 0, first load within baseline.
- **The switch `FOLD_LOOK_ALIKE_CHARACTERS` ships off;** the build leaves the code out. The browser's instant check and the server share the grader, so turning it on is one release for both, and the owner's own yes.
- **Not approved to merge.** All four classroom fixes now have a verdict: CF1 merged (#822), CF2 merged (#823), CF3 open (#829), CF4 open (#831).

### State, 02:42 UTC on 2026-12-19: #830 (R1, stamping and the settings copy on) opened as a DRAFT under the standing yes, on HOLD

- **#830:** branch `claude/pr-r1-stamping-on` at d17e41243, tree 2bf67cb5c, on `main` a53a3ab0d. The patch (sha256 21fbd892…) is the one audit two confirmed; on the audited base 3a99478de it gives tree 055b53a67, as confirmed.
- **Its two conditions:** audit two TAKE, nothing owed (row c8072f4a9; 21,372 tests, 0 failed, 3 skipped; rules 398; all 31 emulator suites; 8 of 8 mutations red). The lead rebuilt it on both bases: lint 0, ledger 0, functions identical, 473 related tests with 0 failed.
- **HOLD. It is a draft so that it cannot be merged by mistake.** Once R1 is on `main`, the next release turns stamping on in production, which writes a new `district` field on live records. So it must not merge before the purge is done and the district's record is written and is the only active one. Its merge is asked of the owner by number at that point; its release is his own yes again.
- **The owner knows:** what R1 does, that it writes to production once released, the undo (a release with both switches off), and the three preconditions. He said "Cut R1"; that was a yes to cut only.

### State, 02:41 UTC on 2026-12-19: #829 (weekly Classroom topics) opened under the standing yes; the purge-yes gaps are on this branch; DEACT ordered

- **#829:** branch `claude/pr-classroom-week-topics` at 608d2fb74, tree 9cdfd72d6, on `main` a53a3ab0d (classroom faults CF3 re-cut; patch sha256 667a5575…).
- **Its two conditions:** audit two TAKE, nothing owed (row 67e993798; 21,381 tests, 0 failed, 3 skipped; 6 of 6 mutations red). The lead rebuilt the exact tree: lint 0, ledger 0, functions identical, `audit:theme-colors` 0, 190 related tests with 0 failed, build 0, first load within baseline (teacher Home 801.6 KB, about 1.1 KB below `main`).
- **Not approved to merge.** The owner is asked by number.
- **On this branch since the last entry (ef330d800):** the scratch-project steps and the sign-in accounts export (runbook 2a, 2b, 1b; Steps page steps 10, 11, 13), audit three confirmed at 725e13e04; the merge-order page rebased on 059916503 (1e4405ca9).
- **The finding the owner was told:** the purge's way back is two imports. Restoring the database alone does not bring back a Google-linked student's account; the student-accounts file does.
- **Asked of the owner, not answered:** keep the student-accounts file beside the export until 30 June 2027; delete the scratch project right after the purge is verified.
- **DEACT ordered from the readiness lane** on `main` a53a3ab0d, the lead's ruling: deactivation reports accounts it could not turn off; the Google sign-in path and the custom-token branch refuse a roster row that is not active, with the ID-and-PIN path's message; deactivation also ends an ID-and-PIN student's session (4a) and, when the directory's id is not found, finds the account by the student's address only on exactly one sure match (4b); reactivation must restore all of it; the purge totals the sign-in accounts it deleted. Separate commits; no new function; no rules change. The owner was told what a deactivated student and the administrator would see.

### State, 02:18 UTC on 2026-12-19: #823 (start-up stages) merged on the owner's yes; #826 to #828 are held, red in CI

- **The owner's yes:** "I agree with your merge plan go ahead and merge away", to the lead's question naming #823, then #824 to #828 in order, each when green.
- **#823 merged:** head efb155e26 unchanged, 71 checks passed, 11 skipped, none failed, state clean. Merge commit a53a3ab0d. **`main` is now a53a3ab0d, tree 6a702bffd** (the audited CF2 tree). Not deployed; live stays 33782fbd1.
- **The lead's check of the six combined** (tree 6c0500756): whole platform suite 21,399 tests, 0 failed, 2 skipped; lint 0, ledger 0, build 0, first load within baseline. That run does not include CI's audit scripts or browser journeys.
- **#826, #827, #828 are HELD. Two real CI failures, both from CHAIN-4-FAULT3 (#826):**
  1. `audit:theme-colors`: `src/QuestionEngine.jsx:4139` carries `var(--mm-success-text, #137333)`; baseline 0, now 1.
  2. "Student Pass 3 Emulator Journeys / pass3-live-challenge-shell", journey `phone-round`: after the variable is isolated, no banked-points line is shown (4 findings). Green on `main`.
  The faults lane has both. It must find whether the second is a real loss for the student or only the journey's timing, and may not weaken the journey. The fix goes to audit two, then onto the three branches as new commits. If the fix changes what a student sees, the owner is asked again before any of the three merges.
- **Why they were missed:** the lane's gate ran neither CI's audit scripts nor, on the re-cut, the browser drivers. Every lane with work in flight is told to run CI's "Tool tests, audits, builds and lint" steps and the browser jobs its diff can reach.
- **#824 and #825** are unaffected so far; their checks are running; they merge on the same yes when green.
- **Other lanes:** LP2 was TAKE WITH CHANGES at audit two (ledger on main; a test that the student comes only from the verified token; a test of the kept cutoff) and is re-cut, in its gate. CF3 re-cut (e240b99b4, teacher Home about 1.1 KB below main) is with audit two; CF4 after it. R1 (tree 055b53a67) is in audit two's long gate. The roles chain A2a to S passed its gate on this base (21,410 tests, 0 failed); SA1 to SA3 are finishing theirs. `DISTRICT_ADMIN_SCREENS` on now measures 29 / 204 / 234 bytes (209 of code on teacher Home, 25 of chunk-name noise); the lead ruled no trim.

### State, 01:37 UTC on 2026-12-19: #824 to #828 (the five Solver fixes) opened under the standing yes, stacked

- **The five, each on the one before, all against `main` 3a99478de:**
  - #824 `claude/pr-solver-race-no-repeat` db2dba439, tree 4f7087fe (FAULT2).
  - #825 `claude/pr-solver-race-inequality-solved-form` 89515fe0d, tree d3f231ae (INEQSOLVED).
  - #826 `claude/pr-live-challenge-auto-submit` 637ddecaa, tree fcf81477 (FAULT3).
  - #827 `claude/pr-step-solver-click-not-wrong` d90783b1f, tree 63bd05a7 (FAULT4).
  - #828 `claude/pr-systems-rush-cant-be-determined` 4f1a1b37a, tree 0082e09b (FAULT5).
- **Their two conditions:** audit two CONFIRMED, nothing owed (row e4d229dd6; 21,391 tests, 0 failed, 3 skipped; product and test diffs identical by patch-id to the chain it confirmed before). The lead rebuilt each step from its patch (sha256 9745c405…, 3cdb3e51…, dc706bfd…, 70b649f9…, 64881b17…): every tree as named, ledger 0 at every step; at the tip lint 0, functions identical (268), 2,635 related tests with 0 failed, build 0, first load within baseline.
- **Merge in order.** None is approved to merge; the owner is asked by number.
- **Also:** R1 is cut (readiness lane, head cf955a20d, tree 055b53a67, patch sha256 21fbd892…) and with audit two. CF3 was re-cut so teacher Home does not grow (e240b99b4), CF4 on it (c808aed9f); both go back to audit two. #823 is open with checks running.

### State, 00:34 UTC on 2026-12-19: #823 (start-up stages recorded on the device) opened under the standing yes

- **#823:** branch `claude/pr-startup-stages` at efb155e26, tree 6a702bffd, cut on `main` 3a99478de (classroom faults CF2; patch sha256 a4e56384…). The lane's own head was 12418e413 on its local base; the tree is the same.
- **Its two conditions:** audit two TAKE, nothing owed (row 0bac38c7c; 21,376 tests, 0 failed, 3 skipped; 10 of 10 mutations red; a production-build probe). The lead rebuilt the exact tree: lint 0, ledger 0, functions identical, 3,064 related tests with 0 failed, build 0, first load within baseline.
- **First load:** +48 / +95 / +88 gzip bytes, inside the owner's "0.1 KB is acceptable for the start-up logging fix".
- **Not approved to merge.** The owner is asked by number.

### State, 00:14 UTC on 2026-12-19: #822 (the xx and +- typing shortcuts dropped) merged on the owner's "Merge 822 when green"; `main` is 3a99478de

- **#822:** head dc09a71ee unchanged, 72 checks passed, 10 skipped, none failed, state clean. Merge commit 3a99478de.
- **`main` is now 3a99478de, tree 4807bc9d** — the tree every lane was told to cut on. Not deployed; live stays 33782fbd1.
- **No pull request is open.** Merged since the release: #815, #811, #816, #818, #819, #820, #821, #822.
- **With audit two:** CF2 (start-up logging; head 12418e413, tree 6a702bffd; +48 / +95 / +88 gzip bytes, inside the owner's 0.1 KB).
- **In their gates on this base:** the roles chain A2a to S with SA1 to SA3 on top; the faults chain FAULT2 to FAULT5 (re-cut for the ledger box INEQSOLVED lost when #815 merged); LP2 `finishLatePass`; CF3 then CF4; R1.
- **R1, the lead's ruling:** the emulator-only stamping variable may also say "off", refused outside the emulator and for any project that is not demo-, pinned by tests, so the backfill's undo stays testable once stamping ships on. Existing two-district baselines run with both switches explicitly off; a one-district check is added with them on.

### State, 23:44 UTC on 2026-12-18: #821 (second Late Pass) merged on the owner's "Merge all six"; `main` is de17c86d1

- **#821:** head d5c99c546 unchanged, 81 checks passed, 8 skipped, none failed, state clean. Merge commit de17c86d1.
- **`main` is now de17c86d1, tree e9ea9edb2** — exactly the tree the lead's whole-suite run passed on (21,364 tests, 0 failed). Not deployed; live stays 33782fbd1.
- **All six of "Merge all six" are now merged.**
- **#822** merges on the owner's "Merge 822 when green"; its checks are running. Expected tree after it: 4807bc9d, the base the lanes are cutting on.
- **Also on this branch since the last entry:** the December-steps rehearsal, the runbook and Steps page fixes, and the merge-order page (5cdafa458), each confirmed by audit three. The merge-order page was since rebased by its lane (1e4405ca9, audit three confirmed); that newer copy is not yet here.
- **The lead's rulings since the last entry:** the `schoolStaff` header shows the address and "School administrator", with the school's name arriving with the restroom pass's school page (no new answer field). R1 is two switch lines plus test updates, not one line; its release writes to production data and is the owner's own yes.

### State, 22:55 UTC on 2026-12-18: #811, #816, #818, #819 and #820 merged on the owner's "Merge all six"; `main` is 3873c6ac0

- **The check before merging:** the lead's whole platform suite on the combined tree of all six on 059916503 (tree e9ea9edb2): 21,364 tests, 21,362 passed, 0 failed, 2 skipped. With it: lint 0, ledger 0, functions identical (268), build 0, first load within baseline.
- **Merged, in order, each with its head unchanged and state clean:** #811 (a7e73bb72 → 215876178), #816 (26d9b9238 → ed98579bd), #818 (de5b79f5d → 2f4f8d0ee), #819 (0e16155fb → cb2d79818), #820 (5ab1b3ad0 → 3873c6ac0).
- **`main` is now 3873c6ac0.** `main` plus #821 reproduces the tested tree e9ea9edb2 exactly. Nothing is deployed; live stays 33782fbd1.
- **Still to merge on the owner's yes:** #821, when its own checks finish (72 passed, none failed, 8 running); #822 ("Merge 822 when green"), checks running.
- **Lanes are told the new `main`** and re-cut on it: the roles chain (with the two test edits where it meets #818, and the `vite.config.js` keep-both with #819), CF2 to CF4, R1, and the school administrators' build.

### State, 22:40 UTC on 2026-12-18: #822 (the xx and +- typing shortcuts dropped) opened under the standing yes; R1 is being cut

- **#822:** branch `claude/pr-typing-shortcuts-dropped` at dc09a71ee, tree 91cda590, cut on 33782fbd1 (classroom faults CF1; patch sha256 007c9219…).
- **Its two conditions:** audit two TAKE, nothing owed (row f3fb27043; 21,306 tests, 0 failed, 3 skipped; browser 137 of 137; 6 of 6 mutations red). The lead rebuilt the exact tree: lint 0, ledger 0, functions identical (268), 991 math-entry tests with 0 failed, build 0, first load within baseline.
- **Not approved to merge.** The owner is asked by number.
- **R1:** the owner said "Cut R1". The readiness lane cuts it on `main`, gated, then audit two. A yes to cut only.
- **The six merges** (#811, #816, #818, #819, #820, #821) still wait on the lead's whole-suite run of their combined tree e9ea9edb2.
- **The December-steps rehearsal** (readiness lane ea9de5dc3, audit three confirmed) is not yet copied to this branch.

### State, 22:22 UTC on 2026-12-18: the owner approved the school administrators' design with all twelve suggestions; and said "Merge all six"

- **The design:** the owner's words, "Approve school administrators design with all twelve suggestions". O-S1 to O-S12 are answered as the page suggests. The named list in its section 4 is approved to build: the new function `listDistrictSchools` (S-1), the changes S-2 to S-4, the checks S-6 to S-8, the staff record fields and the four operator scripts. No rule changes. The roles lane builds it in the page's order (5.3), each patch gated and audited, every switch off as shipped.
- **What the approval is not:** not a merge, a deploy, a switch turned on, or a script run against production. Each is asked for by name.
- **"Merge all six"** (#811, #816, #818, #819, #820, #821): the owner's yes, given by number in answer to the lead's question. The lead trial-merged all six on `main` 059916503 (tree e9ea9edb2): no conflicts, lint 0, ledger 0, functions identical (268), build 0, first load within baseline. The whole platform suite is running on that tree. Each merge is recorded when it happens; #821 waits for its own checks.

### State, 22:16 UTC on 2026-12-18: the owner reports the first release done; #815 merged on his "Merge 815 after release"

- **The release (the owner's report, from his own terminal agent; the lead did not run or see it):** `--whats-live` shows Hosting and Functions at 33782fbd13e6, 272 functions (268 default plus 4 Path admin), every line equal to local HEAD; `npm run verify:deployed-build` says production serves current main, exit 0. **Live is now 33782fbd1** (it was 7a5d4732a).
- **Not done in the release:** the live-site look in a browser was skipped, as the plan allows. The owner was asked to open the site once in a private window. This session's network cannot reach the site.
- **Noted, not acted on:** 37 Firebase warnings about cleaning up build images (a possible small monthly storage cost). A cleanup policy would be a production change and is the owner's to decide.
- **#815 (Solver Race) merged at 22:15 UTC** on the owner's earlier "Merge 815 after release": head d7930709f unchanged, 51 checks passed, 12 skipped, none failed, state clean. Merge commit 059916503. **`main` is now 059916503.** It is not deployed.
- **Next:** #811, #816, #818, #819, #820 and #821 are asked of the owner by number. The faults chain (FAULT2 to FAULT5) and the roles chain may be opened under the standing yes after the lead rebuilds each on the new `main` and its checks pass.

### State, 22:13 UTC on 2026-12-18: the school administrators' design is on this branch and goes to the owner; nothing is built

- **What it is:** `docs/design/school-admin-2026-12/design.md`, copied from the roles lane at 47220df93. A design only. No code is written and none will be until the owner approves.
- **Checks:** audit three read the first cut (38f05a4fc) as TAKE WITH CHANGES, four. The lane took all four. Audit three confirmed the re-cut at 47220df93 with nothing owed (row 971b77b0d on `claude/lane-audit-three`).
- **The finding that mattered:** seven rule grants ask only for a sign-in. Two of them (`assignments` get and list) would let a `schoolStaff` sign-in read any assignment while the assignment read-scope flags are off. The design now makes both scope flags a precondition of `ROLE_SWITCHES.schoolAdmins`, checked by readiness. No rule changes.
- **For the owner to see first:** one new server function, `listDistrictSchools` (S-1); changed callables `resolveSignedInRole` (S-2), `saveClass` (S-3), `listSignInAccess` (S-4); changed checks S-6, S-7, S-8; twelve questions, O-S1 to O-S12, each with a suggestion.
- **What it unblocks once approved and built:** the restroom pass's step 6 (its functions 11 and 12), which stays the owner's own yes.
- **Unchanged:** `main` is 33782fbd1 and frozen for the first release; the lead has not been told the release has run. #811, #815, #816, #818, #819, #820 and #821 are open; none is approved to merge except #815 "after release".

### State, 22:00 UTC on 2026-12-18: #821 (second Late Pass) opened under the standing yes; the owner has the release prompt

Open pull requests: #811, #815, #816, #818, #819, #820 and now #821 (branch `claude/pr-late-pass-second-use`, head d5c99c546, tree 34f99f8c4, on `main` `33782fbd1`; audit two TAKE, row 9821fc209). None approved to merge; `main` frozen at `33782fbd1`. The lead is subscribed to #821. The owner accepted the five-faults suggestions except re-grading and approved `finishLatePass` to build; LP2 is built on the restroom lane behind `LATE_PASS_FINISH` false and is in its gate; CF1 to CF4 are with the classroom-faults lane. The owner asked for, and was given, the prompt for the agent in his Linux terminal: it reads the operator plan at spine 9fbed4fce, releases `main` `33782fbd1` only, plan-only first, and waits for his own yes there. The lead has not been told the release has run. Nothing deployed by this session; nothing written to production.

### State, 14:19 UTC on 2026-12-18: #820 (tests-affected command) opened under the standing yes; a lane investigates five classroom faults

Open pull requests: #811, #815, #816, #818, #819 and now #820 (branch `claude/pr-tests-affected`, head 5ab1b3ad0, tree cf0c8b9b, on `main` `33782fbd1`; audit two TAKE, row 34e0826c4; scripts and one test only). None approved to merge; `main` frozen at `33782fbd1`. The lead is subscribed to #820. New lane `claude/lane-classroom-faults` (session_01CM3eFiRaSgJS1gdovtA7Kk): investigation only of five faults the owner reported (late pass second use; no way to finish a reopened assignment; Chromebook not loading after a forced power-off; typed answers with look-alike characters and auto-replacements; Google Classroom topics by week). Nothing deployed; nothing written to production.

### State, 13:55 UTC on 2026-12-18: restroom T1 to T4 and the class settings form are on the spine

Taken: lane head 019e69c43 (tree dc30d8c0), on the owner's "All four T1 to T4". Audit two CONFIRMED with nothing owed (row 1798c3fb9; its whole suite 21,647 tests, 21,644 passed, none failed, 3 skipped; teacher browser 460, student 580; isolation 5; 12 of 13 mutations red, the thirteenth makes no difference); audit three CONFIRMED the pages. The one server file changed is `functions/lib/restroomPassStore.js`: the teacher's `restroomPassState` answer gains `classStates` (T1, each with its policy, T2), `allowed` (T2), `at` (T3) and `schoolYear` (T4), for the caller's own classes in their own district only, with no student data; the answer is exactly today's when the pass is unavailable or no class may be turned on; the student's answer is unchanged and pinned. The class settings form saves through `saveRestroomPassClassPolicy` (step 2). No new function, input, rule or index. The lead's own checks on the merged tree: lint 0, ledger 0, manifest identical (282), build 0, first load within baseline with no restroom file, rules 415 of 415, 2,130 related and document tests with none failed. A named limit: "today is different" uses the device's date; the district's own date would be a fifth field and is not asked for. Also: the done-and-left page is on the spine (f0c4f39e5); the faults lane's tests-affected script (AFFECTED, 5ab1b3ad0) is with audit two. Open pull requests #811, #815, #816, #818, #819; `main` frozen at `33782fbd1`. Nothing deployed; nothing written to production.

### State, 12:41 UTC on 2026-12-18: the release was rehearsed against a made-up project; the operator plan is corrected

Copied from the readiness lane at 5bfb8c32c after audit three CONFIRMED (row 74536c827): `docs/plans/2026-12-18-release-rehearsal.md` (new) and nine wording fixes to `docs/plans/2026-12-17-first-release-operator-plan.md`. The rehearsal ran the real release tool at `33782fbd1` against the id `demo-mm-rehearsal` with stand-ins for the firebase CLI and gcloud that refuse any other id: plan-only, `--execute` (exit 0), `--whats-live`, and the rules-and-Hosting rollback (exit 0). Production was not reached. Three things for the day: set `GH_TOKEN` (without it the tool can say `main` "has not passed CI" and suggest an override; never override); the live build prints 12 characters; an override prints a false "Provenance OK" line (to fix after the release). Not shown by a rehearsal: real uploads, quota, IAM, the owner's machine. The owner approved T1 to T4 ("All four T1 to T4"); the restroom lane is building them and the class settings form. The owner asked whether separation is nearly complete: the lead answered no, the release is step 9 of about 32 and the January dates cannot move. Open pull requests #811, #815, #816, #818, #819; `main` frozen at `33782fbd1`. Nothing deployed; nothing written to production.

### State, 10:48 UTC on 2026-12-18: restroom step 4 (the parts needing no server change) is on the spine

Taken: lane head ef68906cf (tree eb17d892; 17 commits on spine 764c3375a). Audit two CONFIRMED with nothing owed (rows 2973fa11a and 18355c694; its whole suite 21,637 tests, 21,634 passed, none failed, 3 skipped; rules 415; browser teacher 328, student 580; 7 rules mutations and 15 code mutations red); audit three CONFIRMED the pages (rows 49af742d6, 7630122dc). What it holds, all behind `RESTROOM_PASS_MAY_ASK` and `RESTROOM_PASS_TEACHER_MAY_ASK`, both false: the teacher's strip, the line (Approve, Not now, Approve anyway, Clear and approve next), Back, Clear, Not back yet, Give a pass, the mark, the class history; R-CLOSE by direct reads; no strip and no card without a district on the sign-in. `firestore.rules` and the district draft are tightened on five collections (restroomPassRequests, Marks, StudentStatus, ClassPolicies, Boards): the reader's district must be present and equal the record's; ten district-B cells of the isolation table flip to refused and no district-A cell changes. These rules take effect only when the owner deploys rules through the release tool. Readiness line 15 now also requires `issueDistrictClaim`, and the turning-on page lists it. The lead's own checks on the merged tree: lint 0, ledger 0, build 0, first load within baseline with no restroom file, the functions manifest identical (282), rules 415 of 415, 2,120 related and document tests with none failed. Not built, waiting for the owner's word on the named list T1 to T4 (new fields in `restroomPassState`'s answer to teachers): the class settings form, the server's clock, "Still applies?". "Shared with you" moved to step 6. Also since 05:35: the roles chain through W2 and the screens patch S is TAKE with nothing owed (first audit rows cf189dd6e, 751f9856f; W2 holds exactly five fields, the sign-in time left out by the lead's ruling); #819 is all green (85 passed, 5 skipped). Open pull requests #811, #815, #816, #818, #819; `main` frozen at `33782fbd1`. Nothing deployed; nothing written to production.

### State, 05:31 UTC on 2026-12-18: the owner approved restroom step 4 to build, and the district-administrator screens design with W2

Ordered on his words (see the decisions page): the restroom lane builds step 4 (the teacher's side, with R-CLOSE) on spine 764c3375a, behind the off switch, and names any server function, input or answer field beyond what is on the spine before building that part; the closed-at-the-bell change is not approved. The roles lane builds W2 (`listSignInAccess` gives a district administrator their own district's teachers, behind `districtAdminGates`) and the screens (behind `DISTRICT_ADMIN_SCREENS`, off) as patches on N1 0e2e25b22. Neither is a yes to a pull request merge, a deploy or a switch. Open pull requests #811, #815, #816, #818, #819; `main` frozen at `33782fbd1`. Nothing deployed; nothing written to production.

### State, 05:29 UTC on 2026-12-18: #819 (the calculator rule for grades 6 and 7) opened under the standing yes

Open pull requests: #811, #815, #816, #818 and now #819 (branch `claude/pr-no-calculator-grades-6-7`, head 0e16155fb, tree 162043e3, two commits on `main` `33782fbd1`). Audit two CONFIRMED with nothing owed (rows 9b8e6d92d, 52bf8fac1; its whole suite 21,318 tests, 21,315 passed, none failed, 3 skipped). The lead rebuilt both audited trees from the patches (sha256 ebafdbce…, a4a6e936…) and ran lint 0, ledger 0, manifest identical, 550 calculator tests with none failed, build 0, first load within baseline. Open only: not approved to merge, not in the first release; `main` stays frozen at `33782fbd1`. The lead is subscribed to its checks. Nothing deployed; nothing written to production.

### State, 05:20 UTC on 2026-12-17: integration H taken; `main` green; #804 green; slice N ready to open

- **Integration H is on the working branch.** Taken from `claude/lane-two-district-rehearsal` at f7d4aa8b5 (the lane's checked head 246c95c0d plus its status file), a plain merge into ef9292cfa with no conflict; the merged tree before this note was 3bee440ee, which the audit and a gate runner each reproduced. It carries `main` dc69e97c5 (#798 to #803) and the working branch as of 1316cefae. Audit: TAKE on the bulk (bd525109e) and TAKE on the second round (rows on `claude/lane-rostering-designs`, last b2b0e30de). **Gate runner on tree 3bee440ee:** lint 0; switch ledger 0; build 0; build:firebase 0; functions manifest against `main`: 268 there, 272 here, four added (`createPilot`, `getPilotReport`, `recordWeeklyPathClassWeekGoals`, `storePilotWeeks`), none removed or changed (the script exits 1 whenever the sets differ; that is its report, not a failure); rules 406 of 406; platform 21,410 tests, 0 failed, 3 skipped; two-district rehearsal 28 of 28; break rehearsal 31 of 31; student purge 29; student deletion 50; record-district 14; district-jobs 15; export-purge 6; backfill 11; backfill-undo 3; callable-boundaries 73. `slice-patches/` left out.
- **To carry forward:** the working branch's draft and `firestore.rules` hold the strict `modelingLabDefinitions` rule (decision 74); `main`'s two rules files hold the open one. The slice that takes decision 74 to `main` changes both files together. The rehearsal's section 6 here is the lane's real-shape version; S6's two lines that wrote three made-up records are replaced by it.
- **`main` dc69e97c5 is green:** the runs on 883f57fd6 and dc69e97c5 each passed on their one re-run (a formula not drawn on a phone screen; a first keystroke dropped in the calculator test). With the rush job earlier, three different browser jobs failed once each tonight; the cause is not found and is owed its own lane.
- **#804** (rush driver fix): 87 checks passed, 3 skipped, none failed, no re-run; clean. The owner has been asked "Merge 804?". **Slice N:** audit CONFIRMED on the third cut (patch sha256 d16d3553…, tree 2793da8b7 on dc69e97c5), second reader TAKE, gate runner all green (platform 21,197 tests, 0 failed; rules 258 and 389; two-district 28; manifest identical); the owner has been asked whether to open it. Neither is answered.
- **Option A** (the owner's choice, on the decisions page): the roles lane is building A1; the audit's seven changes to its work list are ruled on (R keeps `rootAdmin() ||`; the messaging script needs an explicit district and refusals; A2 split).

### State, 05:25 UTC on 2026-12-17: #804 merged; #805 (slice N) open

- **`main` is `a35d81551`** (tree a82b717b0; holds #798 to #804). Its own run on that commit had just started.
- **#805 is open** (`claude/pr-n-browser-carries-district`, head 35eb069a8 = the audited slice N commit a5778a582 plus a merge of `main` a35d81551), the only open pull request of this work. The lead is subscribed to it. Merging is asked by number.
- The working branch (80e719f37 before this push) does not yet hold `main` a35d81551: #804's five files are tests and one workflow step. A later integration round carries them.

### State, 05:50 UTC on 2026-12-17: the break rehearsal's two workarounds removed

- Taken from `claude/lane-two-district-rehearsal` at 0a0612131 by a plain merge (tree before this note 14b281a08): one code change, `tests/integration/breakRehearsal/breakRehearsalFall.mjs`, 25 lines out (the evidence-event strip, the weekly-goal rebuild and the import only that loop used), because the audit's seed now writes both in their real shapes. Audit: TAKE (row a5b6faae8), with its own mutation red. Lane: lint 0, ledger 0, break rehearsal 31 of 31, two-district 28 of 28, student deletion 0, a mutation red. Lead, on the merged tree: lint 0, break rehearsal 31 of 31, ledger 0.
- Option A: slice A1 (`slice-patches/A1.patch` on `claude/lane-roles-district-admins`, sha256 6d320def…, tree a586b557b on dc69e97c5) is with the audit. Slice R is held by the lead until the lane states each rules helper's definition and confirms no existing person's cell changes.

### State, 09:15 UTC on 2026-12-17: `main` green; #805 green and unanswered; the join fix and slice A1 ready or nearly

- **`main` is `a35d81551`**, green on its own run first time. **#805** (slice N, head 35eb069a8): 73 checks passed, 10 skipped, none failed, no re-run, clean; the owner was asked "Merge 805?" at 06:48 UTC and has not answered. Nothing deployed; nothing written to production.
- **The Live Challenge join fix** (`slice-patches/JOIN.patch` on `claude/lane-rush-driver-root-cause`, sha256 5e8dd93b…, commit b5198ca19, tree 976397118 on a35d81551; nine files, product code in `LiveChallengeStudent.jsx` and a new `challengeJoinRetry.js`): a failed join was retried in a loop with no pause (5,657 refused joins for twelve students in 20 s, measured by the audit); now pauses of 1, 2, 4, 8 s, capped at 8 s by the lead's ruling. Audit: TAKE WITH CHANGES on the first cut (the test missed four mutations), TAKE on the re-cut (row 16e5b5387; ten mutations red). Lead on the reproduced tree: lint 0, ledger 0, its three test files 41 of 41, build 0. The owner was asked whether to open it at 07:37 UTC; unanswered.
- **Option A, slice A1** (`slice-patches/A1.patch` on `claude/lane-roles-district-admins`, sha256 1ecfc90a…, commit 143c2d19a, tree 606ef1bf4 on a35d81551): audit TAKE WITH CHANGES then CONFIRMED (row 76a50a6f6). The change that mattered: a staff record listing the district-administrator role and naming no district was given administrator of a guessed district; now the label needs the record's own district. Lead on the reproduced tree: lint 0, ledger 0, its tests 23 of 23, manifest identical. A gate runner (session `session_01CM3eFkZpqHWba4mpm2hQA7`) is on the exact tree; the owner is asked to open it when that is green.
- **Slice R** (the rules learn the district administrator) is being re-cut on the corrected A1. Lead's rulings: each helper is `rootAdmin() ||` the new check (confirmed by the lane); the isolation tables may differ from `main`'s by added rows only, so the existing "administrator" person keeps today's labels and a new "district administrator" person carries the cells that open; seven owner-tied creates and the roster creator keep `rootAdmin()` alone. **A2 is held** until A1 and R are right (the lane had run ahead; the lead stopped it at 07:54 UTC). **A4's second script** (a district's messaging switches) is a paper design only; the audit's four additions are ruled in (never delete a district's copy on the way back; TEAMS `on` and family `test` reach real people and need the second confirmation; stamp the named district; resolve and print the district).

### State, 10:10 UTC on 2026-12-17: slice A1 green on the check machine; slice R with the audit

- **Nothing merged, deployed or written to production since 09:15.** `main` is `a35d81551`; #805 is open, green and unanswered; the join fix is ready and unanswered.
- **Slice A1** (`A1.patch`, sha256 `1ecfc90a…`, commit `143c2d19a`, tree `606ef1bf4` on `a35d81551`): the separate check machine reproduced the tree and ran twelve checks, all green: lint 0, switch ledger 0, both builds 0, function list identical to `main` (268), rules 369/369, platform 21,186 passed / 0 failed / 3 skipped, callable boundaries 73/73, two-district rehearsal 28/28, record district 13/13, district jobs 15/15, student deletion 46/46. Audit CONFIRMED earlier (row `76a50a6f6`). The owner is asked by name whether to open it; not opened.
- **Slice R** (`R.patch`, sha256 `e69b50df…`, commit `059ec8d54`, tree `78f05c506`, applied after A1): the lane's gate is green (rules 377/377, platform 21,192 / 0 failed / 2 skipped, callable boundaries 73/73, two-district 28/28). Lead rulings: the other-district gate is "equal to the existing administrator's, cell for cell, and never more open than the teacher's"; six test changes allowed, none loosening an existing expectation. With the audit, nine points, the skipped-test count among them. Not taken.
- **A4 script 2** stays a paper design; the audit's eight test requirements were sent to the lane late (the lead's slip) and go in verbatim. A2a is re-based only; no head until the audit rules on R.

### State, 12:25 UTC on 2026-12-17: #805 merged; `main` is `95d3880e8`; slice R confirmed

- **#805 merged at 12:23 UTC on the owner's "Merge 805"** (decisions page, same push). `main` is `95d3880e8`, tree `309a6b3d0`. No pull request is open. Nothing deployed; nothing written to production. The first release after this creates two composite indexes.
- **The owner's general words** ("Go with your recommendations for other waiting for me tasks") are read on the decisions page: Path 3 for the demo; the pasted-list screen is built on a lane; the live commit and the restroom pass design stay his; opening the join fix and slice A1 are asked by name.
- **Slice R**: second re-cut (`R.patch` sha256 `ae538f8d…`, commit `6873c3dcb`, tree `9da9ecbf2`, after A1) is audit CONFIRMED (row `72957adda`): tests and comments only against the R it took, both tables untouched. Lead: reproduced; lint 0, ledger 0, rules 377/377, function list identical. A separate check machine (`session_01CM3eFjD39efs9cYGqScPib`) is running the full list on A1 plus R. R needs A1 merged first and merges the day before a planned release.
- **Slice A2a**: the audit read the first cut: TAKE WITH CHANGES (row `aef00da43`): pin the three lists by name; run the off test with an address on the platform list; hold `districtAdminGates` off by a test until the eleven district callables refuse another district's record. The lane's re-based head `313574a72` lacks these and was not sent; a re-cut is ordered.
- **Now that `main` moved**: the join fix (`JOIN.patch`, on `a35d81551`) and A1 each need a merge of `95d3880e8` on their pull request branch; A1's later slices share `src/App.jsx` and `teacherClassControls.js` with N.

### State, 13:25 UTC on 2026-12-17: #806 and #807 open; restroom pass build started; what is live is known

- **`main` is `95d3880e8`** (its own run: 83 passed, 5 running, none failed at 13:08). **Open pull requests: #806** (join fix, head `6844f0385`) **and #807** (slice A1, head `987e3e32f`), both opened at 13:23 UTC on the owner's words (decisions page, same push); this session is subscribed to both. Merging each is asked by number.
- **Live in production, on the owner's word:** `7a5d4732a` (#778), Hosting and functions. `main` is 103 commits ahead, none deployed. The rules-matrix lane (`session_01CM3eFk7u7n2SkyjbFYR8Dp`) is reading whether that live browser build makes any request the rules on `main` refuse.
- **Slice R**: check machine green on A1 plus R at `a35d81551` (rules 377/377, platform 21,191 / 0 failed / 3 skipped, callable boundaries 73, two-district 28, record district 13, district jobs 15, deletion 46, purge 29; the break rehearsal is not on `main` and was wrongly on the list). Waits for #807 to merge, then a merge with `main`, then the day before a planned release.
- **Restroom pass**: design approved by the owner at 13:16 (decisions page). The lane (`session_01CM3eFk1d6Y2b2yuwmash6g`) builds on the spine from `9db86548d`, step by step, switches off, one gated head per step, the audit reading each; functions 11 to 13 and the two later ones are held.
- **Pasted-list screen**: lane `session_01CM3eFkmUp5aHsuyyQUoDx5` on `claude/lane-pasted-list-rostering` (design note `09bfd7fd8`), building; root administrator only, switch off, no server change.
- **A2a**: re-cut with the audit's changes in progress in the roles lane.

### State, 14:40 UTC on 2026-12-17: #807 and #806 merged; `main` is `62d65bd54`; R goes back for a re-cut on today's `main`

- **Merged on the owner's "Merge 806 and 807 when green and you find optimal"** (decisions page): #807 (slice A1) at 14:16 UTC, #806 (join fix) at 14:35 UTC. `main` is `62d65bd54` (tree `198cd0029`). No pull request is open. Nothing deployed; nothing written to production. `main`'s own runs on `120151091` and `62d65bd54` are to be read.
- **Slice R must be re-cut.** The rules lane's promotion rehearsal (`docs/plans/2026-12-17-rules-promotion-trial-cut.md` at `79c111b44` on `claude/lane-rules-matrix`) found that on `main` + A1 + R, N's `tests/rules/browserCarriesDistrictRules.test.mjs` fails (pathHistory, the district administrator: a create with no district refused, flag off). R was gated before N was on `main`. The roles lane proves intent or gap cell by cell and re-cuts R on today's `main`; the audit's CONFIRMED stands for the old base only. A2a follows it (its first cut: TAKE WITH CHANGES, three changes ordered).
- **Live build against `main`'s rules** (`docs/plans/2026-12-17-live-build-against-main-rules.md` at `967d3ef52` on `claude/lane-rules-matrix`; audit: the "no" stands for the code): a tab on the live build `7a5d4732a` is refused nothing it does today. Later case: Duplicate assignment once stamping and the backfill have run. Owner steps before the first release: A, the console's rules history (expect `callerDistrict` present, `verifiedEmail` absent); B, password teachers with an unverified address, for which a read-only tool (`VERIFY.patch`) is being built, which also counts live sign-ins already carrying an administrator label.
- **Browser tests**: `FLAKE.patch` (tests only; audit TAKE with one pin to add) is being re-cut; a product slice `CALCFOCUS.patch` (the calculator's new row takes focus when it mounts) is ordered.
- **Pasted-list screen**: `P.patch` (sha256 `63b15b02…`, on `95d3880e8`) is with the second audit (`session_01CM3eFnivq38z8jYXr7avjG`, `claude/lane-audit-two`); the owner's yes to open it once cleared is on the decisions page.
- **Demo**: Path 3. The demo people writer (`DP.patch`, demo district only, audited guards) is being built on the spine; the training step uses existing screens, with a runbook to come.
- **Restroom pass**: build step 1 in progress on the spine.
- **Owed**: an integration round bringing `main` (#804 to #807) into the spine, by a lane.

### State, 16:00 UTC on 2026-12-17: #808 and #809 open and in their checks; the owner's steps page rewritten for Path 3

- **Open on the owner's yes** (decisions page): #808 (pasted-list screen, switch off; head `d21770b68`, tree `ba085f739`, second audit CONFIRMED) and #809 (calculator test drivers wait for focus, tests only; head `d22ece48b`, tree `1f8240273`, first audit CONFIRMED). Both on `main` `62d65bd54`. His "Merge 808 and 809 when green and you find optimal" is recorded; each merges only fully green, the second re-checked after the first. Nothing deployed; nothing written to production.
- **The owner's steps page** (`docs/plans/2026-12-17-owner-steps-to-two-districts.md`) is rewritten for Path 3 and option A, 34 steps, copied here from `e7113db9d` on `claude/lane-owner-steps-page` after the first audit's CONFIRMED (row at `85289c71a` on `claude/lane-rostering-designs`). It sets a latest day for the first release, about Mon 21 Dec, so the backup, restore test and rehearsal fit before the purge yes on Wed 23 Dec. The address move (decision 66) has no written steps; the same lane is writing `docs/plans/2026-12-17-address-move-steps.md`, draft by Mon 21 Dec.
- **Slice R**: the roles lane is re-cutting on `62d65bd54`; then A2a re-based; both to the first audit.
- **Demo people writer** (`DP.patch`) and the **Path 3 runbook**: first audit TAKE WITH CHANGES (row at `a2e61c334`). The one that matters: the writer must refuse at `--execute` unless the checkout is exactly the deployed commit, clean (`scripts/lib/deploymentVouches.mjs`). The demo lane is re-cutting; then option A's two operator scripts (design first).
- **`createStudentAccount` race** (`CSA.patch`, pasted-list lane): the alias document becomes a create inside the existing batch, so of two writers for one ID one wins; no new function. Named and not fixed: the leading-zero check, and other writers of a new roster record. Second audit reads it.
- **Also running**: `CALCFOCUS.patch` (Rush lane); `VERIFY.patch`, read-only (rules lane; running it is the owner's yes); restroom pass step 2 (step 1 with the second audit); integration round I on `62d65bd54` (will need `main`'s later merges too).
- **Audit queues**: first audit holds R, A2a, the demo writer, the runbook; second audit holds the restroom pass and the pasted-list lane's slices.

### State, 16:55 UTC on 2026-12-17: integration I taken; the spine holds `main` `62d65bd54`; slice R cleared by the audit

- **Integration I taken onto the spine** (merge `729bd488a`): the two-district rehearsal lane's head `6b213373b` (gated head `5ad7ee396`, tree `722f7986b`, plus a status-file commit), which is the spine + `main` `62d65bd54` (#804 to #807). First audit: TAKE (row at `2dd9f8804` on `claude/lane-rostering-designs`): both merges checked line by line, fifteen conflicts read, twelve of `main`'s lines superseded by the spine's later forms and named. Lane gate: platform 21,440 run, 0 failed, 2 skipped; rules 406; all 32 emulator scripts. Lead on the merged tree: it differs from the lane's head by five documents only; lint 0, ledger 0, build 0, rules 406 of 406, document tests 1,838 of 1,838, two-district rehearsal 28 of 28; function list is `main`'s 268 plus the four pilot functions. No `slice-patches/` taken.
- **To carry forward** (audit): when slice R reaches `main`, the next merge of `main` must carry R's exception into the spine's own copy of `tests/rules/browserCarriesDistrictRules.test.mjs`. And an older fault on `main` and in the live commit: `functions/functionsCommon.js` declares `requireClassTeacher` twice (lines 858 and 1368); the second wins, the first is dead code; a small fix owed.
- **Slice R** re-cut on `62d65bd54` (`R.patch` sha256 `d3e32959…`, commit `9efb578e2`, tree `6f5a02fe8`): first audit TAKE (row `70ee6bbf0`); lead: lint 0, ledger 0, function list identical, rules 398 of 398; a separate machine is running the full gate. The owner's "Open slice R" is on the decisions page; it opens when that gate is green. A2a is re-based on it.
- **#808 and #809** still in their checks; the owner's yes to merge each when green stands.
- **Also cleared by the first audit**: `VERIFY.patch` (TAKE; re-cut owed on the `main` after #808/#809; opening and running are each the owner's yes) and `CALCFOCUS.patch` (TAKE on content; re-cut after #809; the owner's yes to open once confirmed is recorded).
- **With the second audit**: `CSA.patch`, restroom pass step 1 (TAKE WITH CHANGES, being re-cut), and five design pages from `claude/lane-learning-designs` written on the owner's additions of 16:15 UTC.
- **New lanes on the owner's additions**: `claude/lane-challenge-solver-faults` (five reported faults and the grade 6 and 7 calculator rule, each its own patch), `claude/lane-learning-designs` (designs only), `claude/lane-platform-ai-design` (design only).

### State, 17:00 UTC on 2026-12-17: #809 merged; `main` is `bf0c797f7`

- **Merged on the owner's yes** (decisions page): #809 (calculator test drivers wait for focus, tests only) at 16:53 UTC; head `d22ece48b`, 23 checks passed, 12 skipped, none failed. `main` is `bf0c797f7` (tree `1f8240273`). Nothing deployed; nothing written to production. `main`'s own run on it is to be read.
- **#808** (pasted-list screen, switch off) is still in its checks on `d21770b68`; it shares no file with #809 and is merged when green and still clean.
- **Owed on the new `main`**: re-cuts of `CALCFOCUS.patch` and `VERIFY.patch` (both wait for #808 too); slice R's pull request is cut as R's commit plus a merge of `main`; the spine needs the next integration round after #808.

### State, 17:20 UTC on 2026-12-17: #808 merged; `main` is `ab041bd72`; no pull request is open

- **Merged on the owner's yes** (decisions page): #808 (pasted-list rostering, switch off) at 17:14 UTC; head `d21770b68`, 71 checks passed, 11 skipped, none failed. `main` is `ab041bd72` (tree `659f38c08`) and holds #798 to #809. Nothing deployed; nothing written to production. `main`'s own runs on `bf0c797f7` and `ab041bd72` are to be read.
- **Next to open, each on a yes already recorded**: slice R (once the separate machine's full gate is green; cut as R's commit `9efb578e2` plus a merge of `main`); the calculator focus fix (once the first audit confirms the re-cut).
- **Re-cuts owed on `ab041bd72`**: `VERIFY.patch`, `CSA.patch`, `CALCFOCUS.patch`, `FAULT1.patch`, `A4S2.patch`. The spine needs the next integration round (`main` #808, #809).
- **The owner's decisions today on his additions** are on the decisions page: recommendations from student data (design only, inventory first); Live Challenge requires the solved form for inequalities.

### State, 17:50 UTC on 2026-12-17: #810 (calculator focus fix) open; `main` is `ab041bd72`

- **Open:** #810, head 369df3012 (slice commit 78fe45553 plus a merge of `main` ab041bd72, tree 3fb096be7). Audit CONFIRMED, TAKE (row 2c4b1c838). Opened on the owner's yes to open; **the merge is asked by number and not yet given.**
- **Slice R:** the owner has said "Open slice R"; it opens when the gate runner reports every gate green on the re-cut (commit 9efb578e2) and the lead's own checks pass on the merge with `main` ab041bd72. Not open yet.
- **Waiting, each to be asked by name:** A2a (after R merges), VERIFY, CSA, the Live Challenge and solver faults, NOCALC, INEQSOLVED, DEADFN, MASTERYSTEP, A4S2, the demo writer.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 17:58 UTC on 2026-12-17: #810 and #811 (slice R) open; `main` is `ab041bd72`

- **Open:** #810 (calculator focus fix), head 369df3012; #811 (slice R), head a7e73bb72 = slice commit 9efb578e2 plus a merge of `main` ab041bd72, tree ed86c8bc7. Both opened on the owner's yes to open; **neither merge is given; each is asked by number.**
- **Timing of R:** merge #811 the day before a planned release, not earlier; rules ride the next release after they merge. A2a opens only after R has merged, by name.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 18:20 UTC on 2026-12-17: the demo people writer is on the spine; #810 has the owner's yes to merge when green

- **Taken:** `DP.patch` (commit 647807016) onto the spine as 0c256628e, after the audit's TAKE (row 259467240) and the lead's own checks. Spine-only; not on `main`; never run against production.
- **#810:** the owner said "Merge 810 when green" at about 18:15 UTC. The lead merges it once every check has finished with none failed and GitHub reports it clean, and records the yes and the merge together then.
- **#811 (slice R):** open; merge not given; asked by number the day before a planned release.
- **Ready to ask by name:** CSA (audit two CONFIRMED on `main` ab041bd72, row bc1bac6c9; commit 86d0c68ca, tree 4f6f62fbf, sha256 b6e962cc…).
- **Restroom pass:** step 2 findings from audit two are with the lane (ticket rule district check, empty names, merge lookups by district, the operator script refusing for a listed district, three tests). The first district's pilot needs a release, not the script; the owner is told.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 19:00 UTC on 2026-12-17: #810, #811 and #812 open; `main` is `ab041bd72`

- **#810** (calculator focus), head 369df3012: the owner's yes to merge when green is given; checks still running.
- **#811** (slice R), head a7e73bb72: merge not given; the day before a planned release.
- **#812** (student account lock), head 1d3728916, tree 4f6f62fbf: opened on the owner's yes to open; merge not given.
- **In audit or re-cut:** MASTERYSTEP and MASTERYCOUNT (first audit: take with changes, tests only); restroom pass head 676c6eaf (audit two); A2b first patch; A4S2 gate; the faults patches; VERIFY re-cut; integration J.
- The mastery repair plan and the Modeling Lab options page are on the spine (audit three CONFIRMED) and with the owner.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 19:15 UTC on 2026-12-17: integration J taken; the spine holds `main` ab041bd72

- **Taken:** integration J (lane head 3e1a5d7cb) as spine merge 4ebe112d2, after the audit's TAKE (row c9b35db48) and the lead's checks.
- **Open:** #810 (yes to merge when green), #811 (slice R, hold), #812 (student account lock, merge not given).
- **Ready to ask by name:** VERIFY (audit CONFIRMED, row da65b1188; commit 2fd1f9903, tree 163be582d, sha256 064c15d7… on `main` ab041bd72).
- **Ordered:** ROSTERCREATE (rules lane: close the browser create of a roster row, harms proved in the emulator first); A2b as patches B1 to B6 plus the staff-callable refusals, with no change to any callable's input.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 19:18 UTC on 2026-12-17: #810 merged; `main` is `b9349ae34`

- **`main`:** b9349ae34, tree 3fb096be7; holds #798 to #810. The spine holds `main` ab041bd72; #810's seven files are not yet on the spine (the integration lane builds the next integration).
- **Open:** #811 (slice R, head a7e73bb72, hold until the day before a planned release) and #812 (student account lock, head 1d3728916, merge not given). Both were cut on ab041bd72; neither touches #810's files.
- **Ready to ask by name:** VERIFY.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 19:30 UTC on 2026-12-17: #813 open; #812 has the owner's yes to merge when green

- **Open:** #811 (slice R; every check green; hold until the day before a planned release), #812 (student account lock; yes to merge when green; one check still running), #813 (sign-in report tool, head 45f91a742; merge not given; running it on production is a separate yes).
- **Mastery fault:** the owner's position is that the repair is redundant because the old data is purged. No repair tool and no production count for now. The fix (MASTERYSTEP) is to be in a release before the fresh start; it is with the lane for one added test.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 19:34 UTC on 2026-12-17: #812 merged; `main` is `92258ee18`

- **`main`:** 92258ee18, tree 527491e72; holds #798 to #810 and #812.
- **Open:** #811 (slice R; green; hold until the day before a planned release) and #813 (sign-in report tool; merge not given).
- **Owed:** integration K must now take `main` 92258ee18; MASTERYSTEP re-cut on current `main`.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 20:22 UTC on 2026-12-17: #814 (mastery fix) open; `main` is `92258ee18`

- **Open:** #811 (slice R; green; hold until the day before a planned release), #813 (sign-in report tool; merge not given), #814 (mastery fix, head 4cfb2daae; merge not given; should be in a release before the fresh start).
- **Owner decisions today:** no repair of existing mastery data; the no-calculator rule for grades 6 and 7 is being built behind a switch, shipped value asked of the owner (lead recommends on).
- **In audit or re-cut:** integration L (spine + `main` 92258ee18); restroom pass c6354a44 (audit two); A4S2 (four changes); A2b B1 to B6; the faults chain on 92258ee18 with INEQSOLVED as commit 6 (absolute-value branches included, lead ruling under the owner's decision); NOCALC; DEADFN; ROSTERCREATE.
- The demo district command page is on the spine and with the owner; nothing run.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 21:15 UTC on 2026-12-17: the restroom pass (steps 1 and 2) is on the spine

- **Taken:** restroom pass lane head c6354a44 as spine merge fb3e893d0; ten functions, switch off; spine-only.
- **Open:** #811 (slice R; green; hold), #813 and #814 (the owner's yes to merge each when green; checks running).
- **Owner yeses waiting on a condition:** open FAULT1 (Solver Race fix) once audit two confirms the final cut on `main`; open ROSTERCREATE once the first audit confirms it and R is on `main`; NOCALC ships on when built.
- **Audits:** the first has integration L, A4S2's four changes, B1 to B7, ROSTERCREATE; audit two has the faults chain, INEQSOLVED, NOCALC, DEADFN.
- **New lane:** first release readiness (session_01CM3eFmzgqTbyaURBMazaw4, branch claude/lane-first-release-readiness): a page only; runs nothing on production.
- **Note for integration:** the spine now holds the pass's rules and isolation tables; when slice R reaches `main` the next integration regenerates both isolation-matrix expectations and the sorted permissions page.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 21:26 UTC on 2026-12-17: #813 merged; `main` is `9b9c31c97`; the readiness page is with the owner

- **`main`:** 9b9c31c97, tree 4b42681cb; holds #798 to #810, #812 and #813.
- **Open:** #811 (slice R; green; hold) and #814 (mastery fix; yes to merge when green; checks nearly done; pre-merge on `main` 9b9c31c97 first).
- **First release readiness:** docs/plans/2026-12-17-first-release-readiness.md (audit three CONFIRMED at 0e9455f7) is on the spine and with the owner; its six questions are his. The lane is building RELEASEDOCS (documents only; script changes are proposals for the lead).
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 21:34 UTC on 2026-12-17: the first release plan is agreed (owner: all six)

- **First release:** `main` after #813 (merged) and #814 (yes to merge when green); frozen from the evening before; about Monday 21 December. **Out:** #811 (slice R), ROSTERCREATE, FAULT5, NOCALC, the address move. Nothing else merges into `main` before the release unless the owner names it.
- **So the lead holds:** FAULT1 may still be opened as a pull request under the owner's yes, but no merge is asked for it until he says whether it rides the first release; every other patch waits for after the release.
- **Documents:** RELEASEDOCS (documents only) is being built; a pull request for it is asked by name, since it would merge before the freeze.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### State, 05:21 UTC on 2026-12-18: the restroom lane's 40d7eecce is on the spine

Taken: lane head 40d7eecce (tree f068aeb3), `slice-patches/` not involved. Audit two CONFIRMED the code at edfe8bc2d with nothing owed (row 7564619e7; its whole suite 21,622 tests, 21,619 passed, none failed, 3 skipped; browser 580); audit three CONFIRMED the pages (rows 68fb26c11, 6bcb9fa9f); the last commit is four lines of documents. What it holds: the operator tool `set-district-restroom-pass` never refuses `--off`, keeps the removed settings exactly in its receipt and restores them with `--on --restore` after the record check (the lead's ruling B; after `--off` the district's rules exist only in that receipt file); the student starter keeps a refused district as "off" for the hour; tests of today's behaviour at the bell; `docs/plans/2026-12-18-restroom-pass-turning-on-one-district.md` and `docs/plans/2026-12-18-restroom-pass-closed-at-the-bell-proposal.md`; step 4's design gains R-CLOSE (a teacher can still mark back a student who is out with the district or the class off). The lead's own checks on the merged tree: lint 0, ledger 0, build 0, first load within baseline with no restroom file, the functions manifest identical (282), 2,087 related and document tests with none failed. No new server function, rule or index. Not built and waiting for the owner: step 4 (the teacher's side) and the closed-at-the-bell change. The pass cannot be turned on for any district until step 4 exists. Nothing deployed; nothing written to production.

### State, 04:40 UTC on 2026-12-18: the district-administrator screens design is on the spine, for the owner

`docs/design/district-admin-2026-12/` (the design page, five mock-ups, ten pictures) is copied from the roles lane at 997f1871a after audit three recorded CONFIRMED (row f1d59da83; sent back twice first, rows 71dbc199f and 2813b1876). It is a design only: no screen is built and none may be until the owner approves the page. It asks him one new thing, W2: whether `listSignInAccess` may give a district administrator their own district's teachers. The page cites two plan pages that are still on the lane only (`2026-12-17-district-admin-a3-plan.md`, `2026-12-17-district-admin-build-plan.md`). Also since 02:49: the roles chain R, A2a, B1 to B7, C1 to C3 is TAKE with nothing owed (first audit, row c7ccfbbed); N1 is built and with the first audit; the faults chain re-cut on `33782fbd1` is CONFIRMED with nothing owed (audit two, row dc3285b4b) and opens only after #815 merges; the calculator rule e66602c5 is CONFIRMED and its teacher-line commit 0e16155fb is with audit two; the restroom lane's head edfe8bc2d (operator tool: off never refused, rules kept in the receipt and restored from it; the hour-long "off" for a refused district; two plan pages) is CONFIRMED by audit three for the pages (row 68fb26c11) and with audit two for the code. The owner said the repository stays public. `main` is frozen at `33782fbd1`; open pull requests #811, #815, #816, #818, none approved to merge. Nothing deployed; nothing written to production.

### State, 02:49 UTC on 2026-12-18: `main`'s own checks on `33782fbd1` are all green

Read at 02:49 UTC: on `main` at `33782fbd1` (tree 1fbb1a5c3, the first release candidate) every check run has finished: 89 passed, 3 skipped, none failed. The release plan page on the spine still says these checks were not yet read; the readiness lane adds the fact and audit three confirms. Nothing has merged since #817 and nothing is to merge before the release unless the owner names it. Nothing deployed; nothing written to production.

### State, 02:46 UTC on 2026-12-18: the owner's standing yes to OPEN pull requests; #818 opened under it

The owner gave a standing yes to open a pull request once the audit lane has recorded it confirmed with nothing owed and the lead has rebuilt its exact tree and passed its own checks (decisions page, 2026-12-18). It covers opening only: every merge is still asked by number, and no deploy, rules deploy or production write follows from it; each opening is recorded in the same push and the owner told. Also decided: the audit log index N1 is approved to build and the rule N2 is not built; the teacher-facing calculator line is approved in the owner's recorded words. Open pull requests, none approved to merge now: #811 (slice R), #815 (Solver Race fix; "Merge 815 after release"), #816 (messaging switches tool), #818 (DEADFN, head de5b79f5d; the lead is subscribed). `main` is `33782fbd1`, frozen for the first release. Next to open under the standing yes, when their conditions are met: the faults chain after #815 merges (FAULT2 first; the chain is stacked on FAULT1), NOCALC after its re-cut is confirmed, ROSTERCREATE and the roles chain after R is on `main`. Nothing deployed; nothing written to production.

### State, 02:34 UTC on 2026-12-18: restroom pass step 3 taken (the student's side, switched off)

The spine contains the restroom pass lane's head 710c10a2f (audit two CONFIRMED, row 151572767; lane whole suite 21,609 with 0 failed, browser 580; lead: lint, ledger, build, first-load 0, manifest identical to the spine, 2,328 related tests). All three steps of the restroom pass are on the spine, switched off; none is on `main` and no pull request is open for it. Its lane status file still shows the numbers of an earlier head (the lane corrects it with its next change). `main` is `33782fbd1`; its own checks are not yet read. Nothing deployed; nothing written to production.

### State, 01:52 UTC on 2026-12-18: integration N taken; the spine holds `main` `33782fbd1`

The spine contains integration N (lane head 905806460; audit TAKE row 9dffef5d8; lead: lint 0, ledger 0, manifest +14 exactly, 2,348 document, ledger and release-route tests with 0 failed; whole suite carried from M, not rerun). The spine is level with `main` `33782fbd1`, the first release candidate. `main`'s own checks on `33782fbd1` are not yet read (check-in at about 02:50 UTC). Lanes: restroom step 3 is merging spine 8b6042449 and gating (N adds only #817's three files; the lane need not re-merge for it); NOCALC is being re-cut (take-away-only, the owner's reading 2, the switch's row); A3's C1 owes the saveClass teacher check. Asked of the owner: the audit log index N1 and rule N2; the teacher-facing calculator line; a standing yes to open pull requests once audit-confirmed and checked. Nothing deployed; nothing written to production.

### State, 01:44 UTC on 2026-12-18: integration M taken; the spine holds `main` `f27e5a596`

The spine now contains integration M (lane head 8d7de0c5e; audit TAKE row 0625db66e; lead: lint, ledger, build, first-load 0; manifest +14 exactly; platform 21,595 with 0 failed; rules 413; two-district 28). `main` is `33782fbd1` (#817), one merge ahead of what the spine holds: integration N (prepared by the lane, clean) brings it in. The release operator plan and readiness page on the spine name `33782fbd1` (audit three CONFIRMED, row cda362740). `main`'s own checks on `33782fbd1` were still queued at 01:36 UTC and are not yet read. Next for the spine after N: restroom pass step 3 (audit TAKE at c765fe41, row a8ba1ad1e; the lane merges the spine, gates, names one head). Lead's rule from now: the whole suite once per exact tree (lane or CI), the lead and audits rebuild the tree and run what the change touches; when the lead must run the whole suite, split it across check machines. Nothing deployed; nothing written to production.

### State, 01:31 UTC on 2026-12-18: #817 merged; `main` is `33782fbd1` (tree 1fbb1a5c3), the first release candidate

`main` holds #798 to #810, #812 to #814 and #817. Its own checks on `33782fbd1` are not yet read. Open, none approved to merge now: #811 (slice R), #815 (Solver Race fix: the owner said "Merge 815 after release"), #816 (messaging switches tool). The plan pages on the spine still name `f27e5a596`: the readiness lane updates them to `33782fbd1` and audit three confirms. Decided by the owner on 2026-12-18: the calculator rule's three readings (see the decisions page). Still asked: the teacher-facing calculator line; the A3 audit log index (N1) and rule (N2). Integration M (8d7de0c5e) is still being taken (whole suite running, no failure so far); the next integration brings `33782fbd1` in. Restroom step 3 is audit TAKE at c765fe41 (row a8ba1ad1e) and waits for M. Nothing deployed; nothing written to production.

### State, 00:59 UTC on 2026-12-18: #817 (RELEASEDOCS) opened on the owner's yes; #815 and #816 green

Open pull requests, none approved to merge: #811 (slice R, out of the first release), #815 (Solver Race fix; checks all green, clean), #816 (messaging switches tool; checks all green, clean; out of the first release), #817 (release documents, head 90e01ca45, tree 1fbb1a5c3; the lead is subscribed). `main` stays frozen at `f27e5a596` unless the owner names a merge. Asked of the owner and not yet answered: whether #815 merges before or after the release; three readings of the calculator rule; the teacher-facing calculator line; the A3 audit log index (N1) and rule (N2). Integration M (8d7de0c5e, audit TAKE row 0625db66e) is NOT yet taken: the lead's merge is local only (lint, ledger, build, first-load 0; manifest +14 exactly) and its whole platform run was cut off twice (once by a container restart) and is running a third time. The container restarted at about 00:50 UTC; the scratch worktrees survived. Nothing deployed; nothing written to production.

### State, 23:24 UTC on 2026-12-17: #816 (A4 script 2, district messaging switches tool) opened on the owner's yes

Open pull requests: #811 (slice R), #815 (Solver Race fix) and #816 (head 26d9b9238, tree d472469f1, on `main` `f27e5a596`). All three are open only; none is approved to merge and none is in the first release; `main` stays frozen at `f27e5a596`. The lead is subscribed to #815 and #816. A4S2 is the messaging switches tool, not a people-loading tool: the lead mislabelled it once to the owner and corrected it before opening (see the decisions page). Integration L was rebuilt on spine 899f852f6 and `main` `f27e5a596` (gated head f2a85b3cb, tree 80e1de624; the lane's whole suite 21,595 with none failed) and is with the first audit; the spine has only document commits above 899f852f6. Nothing deployed; nothing written to production.

### State, 23:20 UTC on 2026-12-17: #815 (the Solver Race fix) opened on the owner's yes

Open pull requests: #811 (slice R, held out of the first release) and #815 (head d7930709f, tree f587f4c17, on `main` `f27e5a596`; audit two CONFIRMED, row 2f3eea5d3; lead lint 0, ledger 0, manifest identical, 185 of 185). #815 is open only: not approved to merge, and `main` stays frozen at `f27e5a596` for the first release unless the owner names a merge. The lead is subscribed to #815's checks. Also ready and waiting for the owner's word to open: A4S2 re-cut on `f27e5a596` (tree d472469f1, audit TAKE, row 6bf81a271). With audit three, sent back once for a misquoted success line (row 6dcd03802): the release operator plan, RELEASEDOCS and the readiness refresh. Nothing deployed; nothing written to production.

### State, 23:06 UTC on 2026-12-17: `main`'s own checks on `f27e5a596` are all green

Read at 23:06 UTC: on `main` at `f27e5a596` (tree a935c4654, the agreed first release candidate) every check run has finished: 89 passed, 3 skipped, none failed. Nothing has merged since #814 and nothing is to merge before the release unless the owner names it. The owner said at 21:55 UTC that the agent in his own Linux terminal runs the release; the readiness lane is writing the plan page for it (`docs/plans/2026-12-17-first-release-operator-plan.md`, not yet audited). The owner answered N10 (a student sees their own restroom pass history); the lane is building it on top of step 3 (b403e68bb, with audit two). Integration L (6c2172be3) was audited TAKE but not taken: integration M, on this `main`, supersedes it. FAULT1's final cut on this `main` (commit d7930709f, tree f587f4c17) is with audit two; the lead's checks on it passed (ledger 0, manifest identical, 185 of 185). Nothing deployed; nothing written to production.

### State, 21:38 UTC on 2026-12-17: #814 merged; `main` is `f27e5a596`, the first release candidate

- **`main`:** f27e5a596, tree a935c4654; holds #798 to #810 and #812 to #814. This is the commit the agreed first release ships unless the owner names another merge (RELEASEDOCS, documents only, would be asked by name). Its own CI run must be green before release day.
- **Open:** #811 only (slice R; green; not in the first release).
- **Owed:** integration L on this `main`; every lane cutting on `main` re-bases to f27e5a596.
- Nothing deployed; nothing written to production; live is still 7a5d4732a (#778).

### Handing the lead back
Before stopping, the lead in charge writes a dated "State" section above this line with: (1) `main`'s sha and each pull request opened or merged, with the owner's words for each; (2) this branch's head and what was merged into it, with what was run; (3) for each lane, the last sha taken and anything asked of it that is not yet answered; (4) anything started and not finished, with the worktree-independent way to redo it (a pushed branch or patch, never a local path); (5) every question put to the owner that is still open. Push it. The returning lead reads that section, the decisions page and the lanes' status files, and repeats nothing that is recorded as done.

## The lanes (parallel work, each on its own branch, stacked on this one)
`claude/lane-district-export-purge`, `claude/lane-connectors-rostering`, `claude/lane-accessibility`, `claude/lane-privacy-security-docs`, `claude/lane-district-switches`. Each has `docs/handoffs/lanes/<lane>.md` (status) and `<lane>-brief.md` on its branch. A first session builds each lane's skeleton and a successor on another model continues after the line `HANDOVER READY`. Items a successor marks "Needs the lead" are the lead's to answer. A scheduled check-in in the lead's chat reads the status files every three hours.

## How to work here (learned the hard way)
- **Run the four shards BEFORE pushing a change to backend code,** in a second git worktree so nothing is edited underneath a run. A targeted test run is not enough: tests in unrelated files locate backend writes by their text.
- **A wiring script's "done" is not proof.** The first passes missed 26 writes because the script and the test's detector shared a blind spot. Check a mechanical change with a second, independent method.
- **The lead merges the lanes** into this branch (a trial merge in a worktree, every gate, then push). Two files have conflicted so far, each a place a lane and the spine edited the same lines: `functions/lib/disciplineFormBatch.js` and `docs/architecture/district-plugins.md`.
- **Measure the first-load budget after `npm run build`,** not after `build:firebase` (that build reads 23 bytes over on the same tree).
- **Never amend a pushed commit.** A red commit is reverted with a new commit.
- Commits carry no model name. Two early commits on this branch do (`dcd20b4` and the one before it); a squash at merge time removes them.
- The repository's stop hook pushes whatever is committed. Keep unverified work in a worktree, uncommitted on the branch.
- **A slice goes to `main` one way:** a lane cuts it alone on `main` and files a patch with its base, commit, tree and sha256; the audit reproduces the tree and reads it; the lead reproduces the tree, pushes the branch and opens the pull request only on the owner's yes for that slice; each merge is its own yes. After a merge, the next slice is trial-merged with the new `main` before it goes in.
- **A merge of `main` into this branch is audited like code:** every line either side added is checked for presence, and every file both sides changed is scanned for a definition, import or script added twice.
- **A lane's "all green" is read against what it ran.** Ask where its suite list comes from.

## Open pull requests that share files with this branch
Check before finishing any step: `gh api "repos/<owner>/mathmaster-platform/pulls?state=open&per_page=100"`, then each PR's files. On 2026-12-10: #755 (`rewardsFunctions.js`, `latePassStore.mjs`; test-merge clean), #766 (`newViewScreens.jsx`, `teacherPlaces.js`).
