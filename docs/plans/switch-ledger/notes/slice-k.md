# Slice K: why each box

Slice K (district wiring part 1: jobs, each record's own district, readiness and backfill tools), cut from the spine `92fb60161`. Its 22 hunks under `functions/` and the box of each. The boxes and their wording were taken by key from the spine's records, where the lanes that wrote this code gave them; this file says, per hunk, why the box holds and which test holds it. Line numbers are in the slice's own test files.

Switches these hunks stand behind, all off as shipped in `functions/shared/districtTenancy.mjs` (`DISTRICT_TENANCY`): `requestDistrictFromAccount`, `stampNewWrites`, `knownDistrictsFromRecords`, `scopeJobWalks`. With them off, every scheduled job runs one pass for the current district, a record's own district is never read, and nothing is stamped: `tests/integration/recordDistrict/recordDistrict.test.mjs` :223 ("with the switches as shipped, a record's own district changes nothing"), `districtRequest.test.mjs` :194, `districtJobWalksSwitch.test.mjs` :21.

Boxes: (b) 14, (c) 7, (d) 1. None (a), none (e).

## `functions/lib/disciplineFormBatch.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+60` | `583c7c4da11d6233` | b | requestDistrictFromAccount off: the discipline form is the current district's, as before; with it on, a send outside any request is refused (item 7 of the re-check of c64d500b); districtJobs.test.mjs 'the discipline form is the pass's own district's' | `districtJobs.test.mjs 'the discipline form is the pass'` |
| `+65,5` | `68610221bb6b7834` | b | requestDistrictFromAccount off: the discipline form is the current district's, as before; with it on, a send outside any request is refused (item 7 of the re-check of c64d500b); districtJobs.test.mjs 'the discipline form is the pass's own district's' | `districtJobs.test.mjs 'the discipline form is the pass'` |

## `functions/lib/districtRequest.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+304,108` | `ad7eced565bbb27d` | b | record district (the lead's order of 2026-12-12): the anchors of a grade (its classes, asked of rosterMembership as a list; no class refuses) and an assignment (its owner's staff record), the stamp from the anchor, and withRecordDistrict refusing a record of no known active district or a missing or mismatched anchor; only with requestDistrictFromAccount (and, for the stamp, stampNewWrites) on; tests/integration/recordDistrict | `tests/integration/recordDistrict` |
| `+415,3` | `51c28b1d4859f6e6` | b | a grade or an assignment is decided by what the browser cannot write (its class, or its owner's staff record; kept a minute), a mismatch or a missing anchor refused; only with requestDistrictFromAccount on, no read when off; districtRequest.test.mjs, tests/integration/recordDistrict | `districtRequest.test.mjs`, `tests/integration/recordDistrict` |
| `+426,37` | `54d6a6fce6048508` | b | record district (the lead's order of 2026-12-12): the anchors of a grade (its classes, asked of rosterMembership as a list; no class refuses) and an assignment (its owner's staff record), the stamp from the anchor, and withRecordDistrict refusing a record of no known active district or a missing or mismatched anchor; only with requestDistrictFromAccount (and, for the stamp, stampNewWrites) on; tests/integration/recordDistrict | `tests/integration/recordDistrict` |
| `+467,10` | `6a868dce0f86af83` | b | the audit of 2026-12-14: with knownDistrictsFromRecords on, currentDistrictOnly logs the records marked active but left out, and fails the run when a district of the program's own list (programDistrictIds()) has no active, valid record; off as shipped | `districtRequest.test.mjs` :226, :260, :289, :310 (switch on); :194 (as shipped: the current district alone, no record read) |
| `+478,23` | `8814d00b1b872f72` | b | the audit of 2026-12-14 (N2): currentDistrictOnly reads the program's own list through a test-only stand-in (standInProgramDistrictIdsForTest), so a two-district list can be proved; with knownDistrictsFromRecords on (off as shipped) | `districtRequest.test.mjs` :260, :289 (the stand-in gives a two-district program list); :194 (as shipped) |
| `+506,2` | `9b4c388045f68929` | b | LC1/LC2: withEachDistrict's comment, naming the default list; comment only | comment only; `districtRequest.test.mjs` :194 (the default list as shipped) |
| `+510,3` | `2e10560b5c6a5117` | c | audit items 8 and 9: a district listed twice runs once; a district the server does not know gets no pass. As shipped every job's list is the one current district, known and listed once: nothing changes; districtRequest.test.mjs | `districtRequest.test.mjs` |
| `+524,6` | `f993d02ed0064389` | d | LC1/LC2: a district list that cannot be read is logged before the run fails (it failed unlogged before); with the switches as shipped the list is the current district, which is always read; districtRequest.test.mjs | `districtRequest.test.mjs` |
| `+532,2` | `0c59d002f005361c` | c | audit items 8 and 9: a district listed twice runs once; a district the server does not know gets no pass. As shipped every job's list is the one current district, known and listed once: nothing changes; districtRequest.test.mjs | `districtRequest.test.mjs` |
| `+540,10` | `ffbeca2b6128b99d` | c | audit items 8 and 9: a district listed twice runs once; a district the server does not know gets no pass. As shipped every job's list is the one current district, known and listed once: nothing changes; districtRequest.test.mjs | `districtRequest.test.mjs` |
| `+551,5` | `b8362f38999b4fc6` | c | audit items 8 and 9: a district listed twice runs once; a district the server does not know gets no pass. As shipped every job's list is the one current district, known and listed once: nothing changes; districtRequest.test.mjs | `districtRequest.test.mjs` |
| `+560,6` | `c4f465a7b9911875` | c | audit items 8 and 9: a district listed twice runs once; a district the server does not know gets no pass. As shipped every job's list is the one current district, known and listed once: nothing changes; districtRequest.test.mjs | `districtRequest.test.mjs` |
| `+594,3` | `dcbe0feb6bf07d67` | b | the audit of 2026-12-14 (N2): currentDistrictOnly reads the program's own list through a test-only stand-in (standInProgramDistrictIdsForTest), so a two-district list can be proved; with knownDistrictsFromRecords on (off as shipped) | `districtRequest.test.mjs` :260, :289 (the stand-in's export, test-only) |

## `functions/shared/districtProfile.mjs`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+340,7` | `1b3505bf44927f61` | c | the audit of 2026-12-14: programDistrictIds(), the program's own districts sorted; called only by currentDistrictOnly (switch off as shipped) and the readiness script; a function, so the browser's bundle leaves it out (byte for byte the spine's) | `districtRequest.test.mjs` :260, :289; `districtJobWalksSwitch.test.mjs` :66; the first-load bytes (identical to main) |

## `functions/shared/districtTenancy.mjs`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+112,8` | `34c93ceff5d92d17` | c | a comment only: scopeJobWalks must not go on yet, until the creation stamps (stampCreated*) are deployed with requestDistrictFromAccount and stampNewWrites on and readiness line 11 says no record is overdue; the switch stays false; districtJobWalksSwitch.test.mjs ("as shipped the switch is off") | `districtJobWalksSwitch.test.mjs` |
| `+142,3` | `4aa62f845dc18f3a` | b | the audit of 2026-12-14: jobWalksReadiness names a district of the program's own list (programDistrictIds()) without an active, valid record while knownDistrictsFromRecords is on (off as shipped); called by the readiness script only | `districtJobWalksSwitch.test.mjs` :66, :21 (as shipped the switch is off) |
| `+147` | `b30d378de3fd99b9` | b | the audit of 2026-12-14: jobWalksReadiness names a district of the program's own list without an active, valid record while knownDistrictsFromRecords is on; called by the readiness script only | `districtJobWalksSwitch.test.mjs` :66, :21 |
| `+152,8` | `79232309b9c6c897` | b | the audit of 2026-12-14: jobWalksReadiness names a district of the program's own list without an active, valid record while knownDistrictsFromRecords is on; called by the readiness script only | `districtJobWalksSwitch.test.mjs` :37, :51, :66, :21 |
| `+167,4` | `f247269019a8016c` | b | jobWalksReadiness also refuses a count that is not a whole number of zero or more (audit item 6); called by the readiness script only | `districtJobWalksSwitch.test.mjs` :111, :21 |
| `+435,6` | `15c6d0a089b03eb1` | b | requestIsRunning(): read only by districtDisciplineForm with requestDistrictFromAccount on (off as shipped); districtJobs.test.mjs (decision 4 and item 7); and requestAwaitsDistrict(), true only for a first sign-in awaiting its district (KG14), which needs requestDistrictFromAccount on | `districtJobs.test.mjs` |

## Two shared suites: what K holds, and what goes to other slices

K was cut on main 7309f4dc9 with C (f6088189d) and H. If E merges before K, K must be cut again on the
new main and take E's values for the two pass-A errors below.

`tests/integration/districtJobs/districtJobs.test.mjs` and `tests/integration/recordDistrict/recordDistrict.test.mjs`
pin what main + C + H + K does, exactly. Lines that belong to another slice's code are not in K. Each one goes
with the slice whose code makes it true, and that slice carries the test line with its code:

| line in the spine | K pins | goes to |
|---|---|---|
| districtJobs.test.mjs, queueClassroomGradeCheckpoints pass A `error: 'queueClassroomGradeCheckpoints: not checkpointed: iso-a-clas'` | `error: null` (main + C + H today) | E |
| districtJobs.test.mjs, queueClassroomSectionGradeCheckpoints pass A `error: 'queueClassroomSectionGradeCheckpoints: not checkpointed: iso'` | `error: null` | E |
| offPathShapes.mjs, publishWeeklyPathGrades passes B and A: the third pair of `"getAll classes x1"` | two pairs | P |
| offPathShapes.mjs, publishWeeklyPathGrades passes B and A: the third pair of `"getAll settings x1"` | two pairs | P |
| offPathShapes.mjs, publishWeeklyPathGrades passes B and A: both `"weeklyPathClassWeekGoals where classKey IN [2]"` | none | P |
| recordDistrict.test.mjs: the `STAMPS` table, "the four creation stamps are exported", "each creation stamp, fired as deployed…" | absent | J |
| districtJobs.test.mjs: the creation-stamp cases (four) and the `FieldValue` import | absent | J |
| twoDistrictRehearsal.rehearsal.mjs: section 6, the fresh start's student purge (it runs scripts/purge-students.mjs) | absent | I's follow-up, or a later rehearsal slice |

End state: once E, P, J and K are all applied, the two suites and offPathShapes.mjs must be byte-identical
to the spine's. That is the target.

K keeps one change to twoDistrictRehearsal.rehearsal.mjs: case 3b, A's typed backfill refused and naming
--district-from-anchors once B has a record (K's behaviour). test:two-district-rehearsal:emulator passes 27/27 on
main + C + H + H2 + K; with K's refusal taken out (scripts/lib/districtBackfill.mjs, `if (others.length)`), case 3b
fails and the other 26 pass.
