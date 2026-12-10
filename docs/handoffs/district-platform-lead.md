# District platform lead: where the work stands and what comes next

**Updated:** 2026-12-10. For whoever continues the district-separation work on `claude/district-platform-phase2` (a fresh session, or the same one). Read this first, then AGENTS.md.

## The documents, in the order to read them
1. `docs/plans/2026-12-09-district-platform-decisions.md`: every question and its answer. Five are the owner's (section 1); the rest are decided, including R9 (the field is `district`, not `districtId`).
2. `docs/plans/2026-12-09-district-platform-strategy.md`: where this goes in 1, 3 and 5 years, and the build order.
3. `docs/plans/2026-12-08-district-platform-priorities.md`: the numbered items, and sections 7 to 9 on stamping, the trigger proof and the rules.
4. `docs/architecture/district-plugins.md`: profile, connectors, switches.
5. `docs/plans/2026-12-07-district-tenancy-design.md`: the original design. Where it says `districtId`, read `district`.

## Done
- District profile, connectors, feature switches; the server refuses a switched-off feature; the new teacher view is built from the switches; district words come from the profile.
- The tenancy inventory (every collection and function classified), with fail-closed tests.
- **Stamping, switch OFF.** `functions/shared/districtTenancy.mjs` holds the switch, the caller's district and the stamp. Every create and set in the backend goes through `stamp(place, record)`; the stamp decides from the path. Every backend writer is wired or listed with why not (`tests/platform/districtStamping.test.mjs`).
- Proof that a stamp wakes no trigger (`districtStampTriggers.test.mjs`) and that no rule refuses a stamped record (`tests/rules/districtStampRules.test.mjs`). `firestore.rules` is unchanged.
- A district's record: shape, checks and a dry-run script (`functions/shared/districtRecord.mjs`). Not written anywhere.
- Tests that read the backend as text read it without the stamp (`tests/platform/helpers/functionsBackendSource.mjs`); the harness that runs callables runs them as written.

## Nothing has been written to production. These need the owner's go-ahead, each on its own
1. Turning stamping on (`DISTRICT_TENANCY.stampNewWrites`). The two technical preconditions are met.
2. Writing the current district's record (`scripts/write-district-record.mjs --execute`).
3. Every backfill step.

## Next, in order (the spine: one owner, one step at a time)
1. ~~The caller's district on the switch check (item 29).~~ **Done 2026-12-10.** `requireDistrictFeature(feature, request.auth)` and `districtFeatureEnabled(feature, auth)` read the caller's district as the stamp does. Owed to the synthetic second district (step 9): a test that a second district is answered with its own switches; with one profile there is nothing to tell apart.
2. **The rules block for `districts`** with emulator cases, and the inventory entry (item 6, the rest).
3. **An emulator run of a ten-record backfill**: the last check the trigger proof asks for (priorities section 8).
4. **The backfill scripts** (item 9), dry-run by default, smallest collection first, with counters. Design decision to make first: the four collections the browser writes whole (`presence`, `helpAcknowledgements`, `liveSpotlightFrames`, `teacherPreferences`) lose a stamp at their next save, so they are stamped by the browser (item 10), not by the backfill.
5. **Sign-in claims**: `district` on every token from every sign-in path. Unverified point 1 of the tenancy design (how claims merge into a PIN session) must be checked in the emulator first.
6. **Room in the first load**: made 2026-12-10 (the grade-export projection now loads with the Action Center; a teacher's first load is at its baseline, 8 KB under the ceiling). Spend it deliberately: item 13's light settings module, then the browser carries the district (item 10).
7. **Server enforcement** (item 11): `districtScope` in report mode for a school day, then on. The direct-access count becomes "may only go down" in the change that starts this (decision R6).
8. **Rules enforcement** (item 12): the district check on every rule, behind a flag. It also closes the known gap that a teacher's browser can write `district` on a record whose rules do not list its keys (the last test in `tests/rules/districtStampRules.test.mjs` fails the day it is closed and is then turned round).
9. A made-up second district in production (item 22).

Items 5, 7 and 8 are design decisions that are expensive to get wrong: think them through before building, and write the options down.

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
