# The first two steps that write to production: runbooks

**Date:** 2026-12-10
**For:** the coordinator and the owner. The owner said yes to these two steps on 2026-12-10 (decision log, section 7; page questions 12 and 11), **in this order, and to nothing after them**: no backfill run, no sign-in claims.
**Neither has been done.** The lead and the lanes never deploy and never run a script against the live project. Each step below is run by the owner, or by one person the owner names, with a second person reading the dry run first.

Both steps are invisible to teachers and students: nothing in the program reads the district's record or the stamp for any decision yet.

---

## Step 12 (first): write the current district's record

**What it is.** Two small records in the live database: `districts/tx-desoto` (the district's name, state, status, which outside systems it is connected to, what it has switched on, staff access `audited`, a 30-day deletion wait) and `districts/tx-desoto/settings/policy` (its policy settings). No student or teacher data.

**Before.**
1. The branch `claude/district-platform-phase2` is merged to main through the coordinator's pull request, main's checks are green, and the release has been deployed in the usual way **including `firestore:rules`** (the rules now name `districts` as server-only; until they are deployed the catch-all refuses the same requests, so the order is not a safety matter, only tidiness).
2. A clean checkout of that main.

**Dry run (reads nothing, writes nothing).**
```
node scripts/write-district-record.mjs --project <the live project id, typed out>
```
It prints the two documents and a **plan fingerprint** (over exactly those two documents and the project). Keep the fingerprint for the run. Read the output with a second person. Check: the path is `districts/tx-desoto`; `"status": "active"`; `"purgeAfterEndDays": 30`; `"staffAccess": { "mode": "audited" }`; the gradebook, messaging and LMS entries are the district's real ones; no person's name, email or secret appears anywhere.

**The run.** On a machine where no emulator setting is exported (`FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`, `FIREBASE_STORAGE_EMULATOR_HOST`, `STORAGE_EMULATOR_HOST`), signed in to Google Cloud as an account allowed to write to the live database:
```
node scripts/write-district-record.mjs --execute --project <the live project id> --confirm-project <the same id, typed again> \
  --plan <the fingerprint from the dry run> --operator "<your full name>" --out <a new directory outside the repository>
```
**Before anything else it prints its backend on the error stream: `Backend: the LIVE project <id> (Firestore), with your own Google credentials.` If it says EMULATORS, or names another project, stop.** A mistyped argument stops it (it never quietly becomes a dry run), and a fingerprint that does not match what the dry run printed is refused before anything is opened. It leaves a receipt in the new directory (pending before the write, then its outcome) and prints `Receipt: …`.
It prints `"outcome": "written"`. It writes both records in one step or neither. Run again, it prints `"outcome": "unchanged"` and writes nothing. If a record is already there and differs, it refuses and changes nothing.

**Check it worked.** In the Firebase console, open `districts/tx-desoto` and its `settings/policy`: they match the dry run. Sign in to the platform as a teacher and as a student: everything is as it was.

**Undo.** Delete the two records in the console. Nothing depends on them yet.

**What it unlocks.** The backfill tool and the purge both refuse to act for a district that has no record. Neither is being run.

---

## Step 11 (second): turn on the district stamp for new records

**What it is.** From this release on, each new top-level record the server creates in a district's collection carries one extra field, `district: "tx-desoto"`. An existing record that the server only updates is not touched. An existing record that the server saves again by merging (a teacher's own staff record at their next sign-in; a class and its students when the class's period or teacher is changed; any other save of that kind) gains the same field, with the rest of the record unchanged: the backfill would have added it later anyway. Measured in the two-district rehearsal on 2026-12-11 (`claude/lane-two-district-rehearsal`). With one district this is harmless: every caller's district is the same, nothing reads the field yet and no rule refuses it. **With two districts it is not harmless** (a merging save can replace another district's label with the caller's), so that must be closed before a second district's record is ever written; it is on the rehearsal's list.

**It is a code change, not a console switch,** and it is prepared only after step 12 has been run and checked: one line (`stampNewWrites: true` in `functions/shared/districtTenancy.mjs`) and the tests that today hold the switch off (`tests/platform/districtStamping.test.mjs`, `districtStampTriggers.test.mjs`, and any the lanes have added by then: the failing tests name themselves). The lead prepares it on the spine as a change of its own, runs every gate, and the coordinator opens its pull request.

**The preconditions, re-checked on 2026-12-10 against the merged tree** (all five lanes included):
- No rule refuses the browser's next save of a stamped record: `tests/rules/districtStampRules.test.mjs` passes in the emulator (run with the 300 rules tests).
- A stamp wakes no trigger into doing anything: `tests/platform/districtStampTriggers.test.mjs` passes, and it lists every deployed document trigger, so one added by a lane would have failed it.
- Every backend writer goes through the stamp or is listed with why not: `tests/platform/districtStamping.test.mjs` passes.
- The preconditions are checked again on the day, on the tree that will ship.

**Known and accepted.**
- Some collections are written whole by the browser: the four whose rules list a record's keys (`presence`, `helpAcknowledgements`, `liveSpotlightFrames`, `teacherPreferences`) and, found on 2026-12-10, at least `walkthroughSessions`, `studentResponseCheckpoints` and `studentWorkspaceDrafts` (the full list is being settled). The server's first write of such a record is stamped; the browser's next save drops the stamp. Harmless (nothing reads it); they are stamped for good when the browser carries its district.
- A record created while the switch is on keeps its stamp if the switch is later turned off.
- An assignment's answer-key copy made after the switch is on carries the stamp. Whether an old, unstamped copy is rewritten once when its assignment is next saved is being measured in the backfill tool's emulator run; either answer is harmless (the copy is server-only and nothing is woken by it).

**The run.** An ordinary functions release from main (`node scripts/release-firebase.mjs`, then `--execute`), by whoever releases. No script is run against the database.

**Check it worked.** After a school hour: in the console, a record created since the release in each of two or three collections (a new `studentSessionSummaries` record, a new `parentContactLogs` record) has `district: "tx-desoto"`; a record created before, in a collection the server only ever creates in (those two are), has none. Do not use `teacherDirectory`, `classes` or `grades` for this check: older records there gain the field when they are next saved by merging, as described above. Teachers' and students' screens are as they were; the platform's health counters show no rise in refused requests or errors.

**Undo.** Release the previous functions build (the release report gives the command). Stamps already written stay and are ignored.

**What it does not do.** It does not stamp existing records (that is the backfill, one collection at a time, each run its own go-ahead), and it puts nothing on anyone's sign-in.

---

## Settings copy: copy the shared settings to the district's own place (its own go-ahead)

**Not asked for yet, and not to be run until the owner says yes to this step by itself.** The yes on 2026-12-10 covers steps 12 and 11 above and nothing after them.

**What it is.** Ten small documents, copied once, each from where it is today to the district's own place under its record (migration step 5 of `docs/plans/2026-12-10-district-settings-per-district-design.md`): the bell schedule, the grading periods, each period's course, the assignment library's folders, each class's pacing, weekly Path goals and skill overrides, from `settings/{name}` to `districts/tx-desoto/settings/{name}`; and the discipline form's last check, the family-texting switch and the TEAMS-notice switch, from `disciplineStatus/{form, familyMessaging, teamsNotices}` to `districts/tx-desoto/status/{disciplineForm, familyMessaging, teamsNotices}`. `settings/serverGrading` is not copied: it stays the platform's. The originals are only read: never changed, never deleted. Nothing reads the copies until a later release does.

**Before.**
1. Step 12 has been run: the district's record exists, says `active`, and is the only one. The tool checks and refuses otherwise.
2. The rules for the district's own settings and status documents are deployed (migration step 3), and the tenancy inventory lists `districts/status`. Until it does, a district purge stops at the first status document: it refuses any path nobody has classified.
3. The browser writes both the old and the new paths when a teacher saves (migration step 4), so no teacher's save after the copy can be lost.
4. A clean checkout of main, with the release that carries the tool.

**Dry run (reads only).**
```
node scripts/copy-district-settings.mjs --project <the live project id, typed out> --district tx-desoto
```
Read it with a second person. Each of the ten says `to copy`, `already equal`, `differs` or `no source`, with a hash of each document. Check: ten lines; every `to` path is under `districts/tx-desoto/`; nothing says `differs`, or if something does, the fields it names are understood. The last line is the plan's fingerprint.

**The run.** Signed in to Google Cloud as an account allowed to write to the live database, with the fingerprint from the dry run (the fingerprint now includes the project, so run the dry run against the same project; as in step 12, the tool prints its backend first: if it does not say the LIVE project you typed, stop):
```
node scripts/copy-district-settings.mjs --execute --project <the live project id> --confirm-project <the same id, typed again> \
  --district tx-desoto --plan <the fingerprint> --operator "<your full name>" --out <a new directory outside the repository>
```
It writes all ten in one step or none. It refuses, and writes nothing, if any document changed after the dry run (run the dry run again), or if a district copy differs from the shared document (a teacher saved it since step 4, so it is newer): it lists the fields that differ. `--overwrite` replaces such a copy with the shared one; use it only if the person who read the dry run agrees. The report (`settings-copy-report.md` and `.json` in the `--out` directory) lists each document, what was done, and its hash.

**Check it worked.** Run the dry run again: all ten say `already equal` (or `no source`). In the Firebase console, `districts/tx-desoto/settings` holds `policy` and the seven; `districts/tx-desoto/status` holds the three. Teachers' and students' screens are as they were.

**Undo.** Delete the ten copies in the console (never `policy`). The originals were never touched, and nothing reads the copies yet.

**Run again.** Safe: every document says `already equal`, and nothing is written.
