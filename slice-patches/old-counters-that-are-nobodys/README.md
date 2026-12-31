# Old counters that are nobody's, deleted after 30 days (31 December 2026)

The owner's yes to Q903, by the integrator's direction. **Server code: a new
scheduled job, behind a switch that ships OFF.** It comes back to the owner
for its merge and for its switch.

**Patch (the third cut, the one to take):**
`old-counters-that-are-nobodys-3.patch`, sha256
`07d37f411e15cdffb5326aca599d0c36eb4df8b0368266292dd3c10bfc53e63d`,
69,323 bytes. It is the second cut (`930a72101661…`, audit four: TAKE,
nothing owed) cut again on today's main, with audit four's small notes
taken: the warning no longer says "a later run carries on" (with 10,000
kept counters in front it would not), and one test more (three to delete,
a page of five, a limit of two: the run says it stopped). The first and
second cuts are kept beside it and are **not** to be taken.

**It stands on the export's mend**, fourth cut
(`../export-complete-beside-a-wrong-guess/export-complete-beside-a-wrong-guess-4.patch`,
`3563b7eaab0c…`), which is not on main yet. Apply that first; it applies to
this main untouched.

| base | tree after |
|---|---|
| main `39c9edb0c2582c0b894734e84a6e5f164bf5177e` + the export's mend (tree `7c44656eaaaddf73fe715777e71ff27c47e920be`) | `73e962aab13a8846d812d2c2d7ea89541cce0ac5` |

The second cut's base was main `06614a7ee2e2` + the mend (tree
`bec6fcffafd0…`), tree after `7331a5590cd9…`; the whole run below was on
that tree.

Not taken from audit four's notes, and on the safe side: if a limit falls
exactly on the last record of a full page with nothing behind it, the run
says it stopped short when it did not.

## A new function: the count moves, and a release sends it

`deleteOldNobodysCounters` is a new deployed function. `functions/index.js`
exports 278 names before this patch and 279 after; the scheduled jobs go
from 17 to 18 (`tests/platform/districtRequestCoverage.test.mjs` pins it).
A functions release is needed to send it, and the release creates one new
Cloud Scheduler job (nightly, 03:53 America/Chicago). Off, that job starts,
reads nothing and ends.

## What it does

A wrong sign-in guess made before anything says a district is counted in an
`authThrottle` record with no district. No district's export takes such a
record and no district's deletion removes it (the export's mend), so without
this nothing ever would.

Switch: `NOBODYS_COUNTER_SWITCHES.deleteOldNobodysCounters` in
`functions/lib/nobodysCounterSweep.js`, **off**.

**Off:** the job reads nothing, deletes nothing, and its run says "off".

**On:** one pass a night, run once for the platform (as `prunePlatformHealth`
is), deletes a record only when all of these hold:

- its collection is on the one list (`EXPECTED_WITHOUT_DISTRICT`; today only
  `authThrottle`) and the job has a date field for that kind;
- it carries no district (none, null or an empty text);
- it holds nothing under it;
- it is named for no person: what follows the first underscore of its name
  is no student's ID (the name of a `grades`, `studentAliases` or
  `studentCredentials` record) and no account's id (the `uid` in a
  `teacherDirectory` or `studentDirectory` record), of **any** district or
  of none, compared trimmed and in any case. Such a record may be about that
  person, so it stays whatever its age;
- it was last written more than 30 days ago, by its own `updatedAt` **and**
  by the database's own time of its last write.

Never: a record that names a district; one whose district is anything else
than absent, null or empty; one named for a person; one with no number in
its date field; any other collection.

A record written again between the read and the delete is left (the delete
carries the time read); a delete that fails for any other reason fails the
run. If the people cannot be read, nothing is deleted and the run fails.

**The cheap question first** (audit four, second cut). An old record that
carries a district is passed over at once: nothing more is read for it. Only
a record that carries none and is old by the database's own time is asked
what it holds, and only the first such record that holds nothing makes the
run read the people (still before the first delete).

**Bounds, and never a silent stop** (audit four, second cut). A run deletes
at most 2,000, judges at most 10,000 records that carry no district, and
reads at most 100,000 old records in all. A record that carries a district
does not count toward the 10,000, so a pile of them in front (the common
kind) never keeps a run from the ones behind. A run that stops at any of
the three with more left says so in its counts (`stoppedAtALimit`) and the
job logs a warning; a backlog finishes on later nights. **One limit that
remains:** 10,000 old counters that carry no district and are kept (named
for a person, or holding records) in front of the others would hold a run
there every night. It would warn every night; it would not move on by
itself.

**The run record**, as the other jobs leave it (when `recordScheduledRuns`
is on): counts only, never a record's name: `deleted`,
`keptNamingADistrict`, `keptNamedForAPerson`, `keptHoldingRecords`,
`keptWrittenSince`, `kindsWithNoDate`, `stoppedAtALimit`. `scripts/lib/scheduledRunReport.mjs`
lists the job and counts it as a platform job.

## One list, one way of naming a person

`functions/shared/nobodysRecords.mjs` (new) now holds
`EXPECTED_WITHOUT_DISTRICT` and the rules the export's mend wrote
(`isNobodysByDesign`, `namedForOneOf`, `personNamesOf`, the two lists of
people's collections), moved as they stood, because server code cannot read
`scripts/`. `scripts/lib/districtCompleteness.mjs` passes the list on under
its old name and `scripts/lib/districtExport.mjs` imports the rules: the
tools decide exactly as before (their tests are unchanged and pass). A test
holds that the tools' list and the job's are the same object, and that the
job spells no people's collection itself.

## Found while testing, for the integrator

**While only one district is known, the server stamps every wrong guess with
that district.** On the emulator, the server's own sign-in for an ID nobody
has wrote `authThrottle/student_…` with the current district on it. A
counter with no district is written only once a second district is active.
So with one district, the counters written now are that district's (taken by
its export, deleted with it) and are not this job's. That is about counters
written now: one written before the server began stamping them may carry no
district, unless the backfill or a later guess stamped it. No real data was
looked at for this. The emulator test seeds a second district. Audit four
confirmed the finding with that limit.

Also: the sign-in counts a guess at an unknown ID only when a class code is
typed with it and that code is not valid. An unknown ID with no class code
is answered "First time here?" and nothing is counted.

## The data map's row

`docs/commercial/data-map.md`, `authThrottle`, is generated again and is
true as things stand, job off: "A counter is deleted when its person next
signs in. One that carries a district is kept until the district's data is
deleted at the end of its contract. One that carries no district (a wrong
guess at an ID nobody has) belongs to no district: it is in no district's
export and no district's deletion removes it. A scheduled job that deletes
such a counter 30 days after it was last written is built and switched off
(deleteOldNobodysCounters); until it is on, such a counter has no automatic
expiry."

**When the switch goes on**, the last sentence should become: "Such a
counter, when it is named for no person, is deleted automatically 30 days
after it was last written (deleteOldNobodysCounters)." That change belongs
in the same patch as the switch.

Still true after the switch, and for the owner to know: a counter with no
district that IS named for a person is never deleted by the job. It goes
when that person signs in, or a teacher resets the PIN.

## Files

- `functions/lib/nobodysCounterSweep.js` (new): the switch, the sweep.
- `functions/platformFunctions.js`: the job.
- `functions/shared/nobodysRecords.mjs` (new): the list and the rules, moved.
- `scripts/lib/districtCompleteness.mjs`, `scripts/lib/districtExport.mjs`:
  import them.
- `scripts/lib/scheduledRunReport.mjs`: the job in the table of jobs.
- `scripts/lib/districtDataMapNotes.mjs`, `docs/commercial/data-map.md`: the
  row.
- `tests/platform/tenancy/tenancyInventory.mjs`,
  `tests/platform/districtRequestCoverage.test.mjs`: the job named; 17 to 18.
- `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, three
  records under `docs/plans/switch-ledger/` and the note
  `notes/old-counters-that-are-nobodys.md`: the switch's row and the boxes
  (the job and the sweep (b), behind the switch; the moved list (c)).
- `tests/platform/nobodysCounterSweep.test.mjs` (new, 11 tests), on a
  stand-in database with made-up dates.
- `tests/integration/districtJobs/nobodysCounterSweep.test.mjs` (new, 5
  tests), the deployed job on the Firestore emulator.

## Tests first

Both new files fail on the base for want of the code (the module and the job
do not exist there). Twelve breaks planted, one at a time, each turn the
platform file red: the person check out; the database's time out; the
district check out; the switch shipped on; the delete without the time read;
29 days; a failed read of the people swallowed; and on the second cut, a
failed delete swallowed; a name cut at its last underscore; the "stopped at
a limit" count out; a record that carries a district counted as judged; the
people not read. Audit four planted 26 on the first cut: 22 red there, two
more red in the emulator file, and the last two are the tests added here.

**Dates on the emulator.** The database dates a write itself and no test can
set that, so a record written in a test is minutes old. "More than 30 days
ago" is reached by moving the sweep's own clock 31 days ahead
(`standInNobodysCounterClockForTest`, tests only), never the record's. The
student counters are written by the server's own `studentSignIn`. Held
there: off, 31 days on, nothing is read or changed and the run says "off";
on, today and 29 days on, nothing goes, even a counter whose own field says
90 days ago; on, 31 days on, the four that are nobody's go and seven stay
(named for a rostered student in two spellings, for a teacher's account, one
naming a district, one holding records, one with no date, one with a date
as text), and nothing else in the database changes; a counter written again
after the job read it is left.

## Run (on the second cut's tree, main `06614a7ee2e2`)

- `tests/platform/nobodysCounterSweep.test.mjs`: 11 of 11.
- The whole platform suite, four shards: 25,087 tests, none failing, 2
  skipped.
- Emulator suites: the jobs 33 of 33 (28 before, 5 new), export and purge 7
  of 7, the two-district rehearsal 28 of 28, the demo people writer 27 of
  27, readiness 14 of 14, the backfill 11 of 11.
- `npm run lint`: exit 0. `node scripts/switch-ledger.mjs`: every hunk has a
  box. `node scripts/generate-district-data-map.mjs --check`: up to date.
- On the first cut the whole suite had one red, the pinned count of
  scheduled jobs (17, now 18); it is set to 18 in both cuts' patches.

## Run on the third cut (main `39c9edb0c258`)

- 748 district, job, ledger and demo people platform tests: 748 of 748,
  with the new file 11 of 11. The break audit four found green (the line
  that says a page was left part-way) is red now.
- Lint exit 0, ledger clean, data map `--check` up to date.
- The whole platform suite on this tree: 25,100 tests, none failing, 2
  skipped. With four shards at once, three test files (not this patch's)
  were killed by the machine part-way (SIGKILL) in shards 1, 2 and 4; those
  three files alone pass 26 of 26, and shards 1, 2 and 4 run again with
  fewer at once are clean (6,086, 6,287 and 6,376; shard 3 was 6,351).
- Emulator on this tree: the jobs 34 of 34, export and purge 7 of 7. The
  other four emulator suites were run on the second cut's tree only.

## Not run

- Nothing against a real project: every database here is a stand-in or a
  `demo-` emulator. No release, no deploy.
- No browser suite (no screen changes).
- The demo lane's rehearsal (not on main).
- No measure of the job's cost on the real database. On, a run reads each
  old counter once; for each that carries no district and is old, one more
  read of what it holds; and, only if one of those is left to judge, the
  names of every `grades`, `studentAliases`, `studentCredentials`,
  `teacherDirectory` and `studentDirectory` record once (audit four:
  acceptable; point lookups would miss a roster ID saved in another
  spelling). With nothing old, it reads one empty query.
- The warning the job logs when a run stops at a limit is not held by a
  test: the count behind it is.
