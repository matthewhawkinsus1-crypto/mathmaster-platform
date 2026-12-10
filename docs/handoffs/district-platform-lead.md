# District platform lead: where the work stands and what comes next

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

## Nothing has been written to production. These need the owner's go-ahead, each on its own
1. Turning stamping on (`DISTRICT_TENANCY.stampNewWrites`). The two technical preconditions are met.
2. Writing the current district's record (`scripts/write-district-record.mjs --execute`).
3. Every backfill step.

## Next, in order (the spine: one owner, one step at a time)
1. ~~The caller's district on the switch check (item 29).~~ **Done 2026-12-10.** `requireDistrictFeature(feature, request.auth)` and `districtFeatureEnabled(feature, auth)` read the caller's district as the stamp does. Owed to the synthetic second district (step 9): a test that a second district is answered with its own switches; with one profile there is nothing to tell apart.
2. ~~The rules block for `districts` with emulator cases, and the inventory entry (item 6, the rest).~~ **Done 2026-12-10.** `firestore.rules` has a server-only block for `districts/{id}` and `districts/{id}/settings/{doc}`; `tests/rules/districtRecordRules.test.mjs` proves in the emulator that nobody reads, lists or changes a district's record from a browser, a sign-in that already carries the district included, and that a query across every `settings` collection does not reach it. The inventory has a fourth scope, `districtRecord` (reached by its id, never stamped, never filtered by a field); the stamp's list, the export, the purge guard and the data map know it. The first browser reader of a district's settings adds its own rule and cases there. Writing the record is still the owner's go-ahead.
3. **The backfill tool and an emulator run of ten records** (item 9, first half; the last check priorities section 8 asks for). **Designed 2026-12-10** (`2026-12-10-district-backfill-design.md`, decisions B1 to B12): one collection per run; plan, count and execute modes; it refuses to write while stamping is off, without the district's record, or when a second district exists; the four collections the browser writes whole are refused until the browser carries the district. Handed to the export and purge lane to build to that design; the lead reviews and merges it.
4. **Sign-in claims** (item 9, second half). **Designed 2026-12-10** (`2026-12-10-district-claims-design.md`). The tenancy design's unverified point 1 was checked in the sign-in emulator: a `district` added to an account reaches an open PIN session at its next refresh, and a claim inside the PIN token wins over the account for that session. The catch found in the code: every place that writes an account's claims replaces them all, so every sign-in path must go through one function before any backfill of accounts. Next to build: that one function, with the switch `issueDistrictClaim` off.
5. *(was the claims step; see 4.)*
6. **Room in the first load**: made 2026-12-10 (the grade-export projection now loads with the Action Center; a teacher's first load is at its baseline, 8 KB under the ceiling). Spend it deliberately: item 13's light settings module, then the browser carries the district (item 10).
7. **Server enforcement** (item 11). **Designed 2026-12-10** (`2026-12-10-district-server-enforcement-design.md`). Recommended, and a change from the original plan: not a rewrite of the 850 places that name a district's collection, but one guard under the database library that knows whose request is running, in counting mode first; `districtScope` is kept for the few scans that must be filtered. A throwaway trial in the emulator saw every read and write with its request. If taken, it replaces decision R6's "may only go down" count. The counting guard can be built before the backfill.
8. **Rules enforcement** (item 12). **Designed 2026-12-10** (`2026-12-10-district-rules-enforcement-design.md`). About 81 permissions grant something (123 of the 204 already say "nobody"); behind a flag the rules read, as the platform already does elsewhere; proven by an isolation matrix generated from the inventory. It also closes the known gap that a teacher's browser can write `district` on a record whose rules do not list its keys (the last test in `tests/rules/districtStampRules.test.mjs` fails the day it is closed and is then turned round).
9. A made-up second district in production (item 22).

Items 4, 7 and 8 were the design decisions that are expensive to get wrong; the options are written down in the four designs. The lead's recommendation in each stands unless the owner or a later lead overturns it; each says what the other choice would cost.

## State on 2026-12-10 (head `3c78deac9` and after)
All five lanes are merged into this branch as of that head, with the first-load room, the caller's district on the switch check, and the inventory fixes. Gates on that tree: lint, both builds, first-load budget (teacherHome 801.3 KB, at its baseline), functions manifest identical to main, four shards 20,326 tests, 0 failed, 2 skipped. No rules file changed.

Open for the lead, raised by the lanes (each lane's status file has the detail):
- **Sign-in from the identity connectors (item 16).** The switches lane lays out options and recommends one; it spends first-load bytes on the sign-in path, so decide it with the budget in hand.
- **Google sign-in refresh tokens are stored as plain fields** in `teacherIntegrations` (privacy lane). Decide: encrypt with a key from the secret store, or move to the secret store. A security questionnaire will ask.
- **Deleting a district's sign-in accounts and stored files** is not built (export lane). Build it dry-run, like the purge. Also decide whether a purge refuses while the district's people can still sign in (recommended: yes).
- **The first-load check still moves by tens of bytes between builds** because the build stamps its time and commit into the bundle (connectors lane measured it). There is 8 KB of room now, so it no longer fails by noise; building the check with a fixed stamp would make it exact.
- **The new teacher view is not in the accessibility ratchet that CI runs** (accessibility lane).
- **Open pull request #766** adds a Setup tab whose Find words include "teams section"; when it merges, `districtWithoutTeamsWalkthrough.test.mjs` turns red and is right. The fix belongs in that tab. Tell the coordinator.
- **No App Check, no dependency or secret scanning, no functions region set** (privacy lane's findings). Each is a line in a security questionnaire.
- **Live Challenge boards can show students' real names** under a name setting: wording for the privacy agreement, on the owner's page.
- **One page of every decision waiting on the owner**: `docs/commercial/owner-decisions.md` (privacy lane; merge the lane to get its latest).

The lanes keep running without the lead: a watchdog session on another model ("Lane watchdog") is woken every two hours, nudges idle lanes, checks the rules on their commits, and tells the lead only when something needs the lead. When this branch moves, tell each lane's successor to merge it (no rebase).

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

## Open pull requests that share files with this branch
Check before finishing any step: `gh api "repos/matthewhawkinsus1-crypto/mathmaster-platform/pulls?state=open&per_page=100"`, then each PR's files. On 2026-12-10: #755 (`rewardsFunctions.js`, `latePassStore.mjs`; test-merge clean), #766 (`newViewScreens.jsx`, `teacherPlaces.js`).
