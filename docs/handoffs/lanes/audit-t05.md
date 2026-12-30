# Audit, track 5: maintenance

30 December 2026. Made by the auditor of track 15's exams, at the lanes lead's request. The lane's commit `10ad407e6` on `claude/lane-t05-maintenance`. Base `ad2e1ba374aa`, tree `e0e6a530627c`. Both patches also apply on the line's tip `78bd469b42b6`.

## Verdicts

| Patch | sha256 | Tree after, rebuilt here | Verdict |
| --- | --- | --- | --- |
| 01, a closing writes nothing, loses nothing (tests only) | `37238302b197` | `107fb834489d` | **TAKE** |
| 02, the owner's command names the jobs a closing skips | `a9bf59d737d5` | `8bb7526d2cea` | **TAKE** |

No change to either patch is owed, and no run. The whole unit suite, in two halves:

- **`tests/platform`, run by the lane:** 25,571 tests, 25,569 pass, none fail, 2 skipped. The two skip themselves without the emulator, and are not this lane's.
- **`tests/tools`, run here,** because the lane's four parts left it out and CI runs it: 2,165 of 2,165.

The count fits the base: less this lane's 6 new unit tests it is 25,565, the figure the exams lane's own run gives as well. So no test is missing.

**What the verdict covers:** these two patches, and the hold on the server's functions and jobs as it stands on the base, switched off. It is not a word on turning the hold on. The gaps the lane reported stay with the lanes lead and the owner.

## Switched off, nothing moves

- No file the site or the server loads is changed. The two trees, built with one stamp, are the same: 830 files, byte for byte. So the first load moves by 0.
- With the hold as shipped I called all 260 callables as seven kinds of caller. Nobody was refused for maintenance, and the closing record was read 0 times.

## Switched on, who gets in

**Every deployed function, by my own script** (the real wrappers, a stand-in closing, no network). The counts are the lane's: 260 callables, 17 jobs, 12 programs that run on a saved record, 3 links.

- Refused: teachers and students of two made-up districts, a browser not signed in, and a false administrator label. 1,820 calls.
- Not refused: `platformBuildInfo` and `maintenanceStatus`, which are meant to stay open, and `resolveSignedInRole` for a teacher who signed in before the closing.
- All 17 jobs waited.
- Google's return gets a 503. The two Classroom links only send the person on.
- The four Path release functions are in another package and ask for the root administrator.

**On the emulators, with the real record,** nine callables: both districts' teachers and students and a browser not signed in were refused by all but the two open ones, and the whole database was the same afterwards. The administrator and a made-up account on the private list got the same answers closed as open. Opened again, everyone got their usual answers.

## The lane's tests, run here in a sealed network

| Suite | Result |
| --- | --- |
| Callable isolation | 8 of 8: 177 callables closed, 176 answered again once open |
| Scheduled jobs | 30 of 30 |
| Database rules, with the owner's command | 617 of 617 |
| `switchLedger.test.mjs` | 14 of 14 |

None skipped.

- **The faster walk of the database** sees what the old one saw: both were run at each of 831 looks, and were the same every time.
- **My breaks:** ten, all caught. A refusal that writes a record, and a held job that writes one, each turn patch 01's tests red. Seven breaks of the job list turn patch 02's test red: the closing minute, the return minute, a nightly job called frequent, closed before its time, a schedule moved, the day before and after left out, and the wrong weekday. The tenth, a job moved to another time zone, is caught by `scheduledRunRecord.test.mjs`, which was there already.
- **Switch ledger:** 0 on base and end, by the repository's own command, in one step from `9c9f13f819e7`.
- **Lint:** no error.
- **What the command says is true.** The five jobs with a set time run on the school's clock. Each nightly one works from a cut-off date, so the next night takes in what was missed. Weekly Path grades can be sent by hand only for the week that has just closed.

## Worth a look, not owed

- `scheduledRunRecord.test.mjs` holds the repository's `SCHEDULED_JOBS` table to the deployed jobs, with their schedules and time zones. Patch 02 adds a second list of the same schedules. One could be read from the other.
- The new test in `maintenanceTool.test.mjs` works out the skipped jobs a moment before the command does. Run in the half minute before 3:17, 3:41 or 4:23 AM Central, the two could differ. A fixed time would cure it.
- The README's title says a closing "writes nothing". What is shown is that the server's callables and jobs write nothing. The test's own heading says so.

## Not run

CI's browser jobs, the other emulator suites CI would choose, and the closed screen in a browser: neither patch touches it.
