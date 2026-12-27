# Review: restore and deletion

> **The live purge, two facts** (`purge-leftover-accounts.patch`): a plan made by the old tool **fails `--verify` line 5** under the new one, so re-plan; and a **whole-district** plan blocks on accounts with no owner on record until their exact number is acknowledged. If the purge runs on the old tool, do not mix them: count beside it with `scripts/count-leftover-accounts.mjs` (below).
>
> **Nobody runs `scripts/purge-district-accounts.mjs` for real** until the re-cut patch for finding 1 has passed audit four and is on `main`: the tool there now does not read an account's district label.

**Lane:** `claude/lane-review-restore-deletion`, from `main` at `d9b7ad8b5`. 22 December 2026.
**Question:** can the company (a) get a district's data back after a disaster, and (b) delete what it promises to delete, sign-in accounts included?

**How it was checked.** The repository, and the Firestore, Auth and Storage emulators with made-up districts. Nothing was read from or written to a real project. "SHOWN" means a run here did it; "READ" means it comes from code or documents.

**Short answer.** Deleting a rostered student's records works well and the purge tool's own suites are green (purge 29 of 29, deletion 47 of 47). Three things are not ready for a paying district: an ended district's Google accounts cannot be deleted by any tool, there is no restore procedure or backup older than 7 days, and several kinds of account or name survive a deletion that reports success.

## For the owner: names left after the fresh-start purge, as the tools stand today

1. **What stays:** finished Live Challenge records, in `liveChallengeMatchResults` and `liveChallengeRooms`: the recognition lists still hold each recognised student's **name as shown in that match** (the real name where the teacher chose a name setting, otherwise the nickname) beside a random per-match player key. No student ID.
2. **Would your scratch-copy rehearsal show it? Not on a commit without `verify-kept-matches.patch`.** No `--verify` line looks for it, and the purge plan's report does not list those records as kept. With that patch, `--verify` prints under line 3 how many are kept and how many still hold a deleted player's name; it is information and fails nothing.
3. **The repair** is `scripts/repair-match-recognitions.mjs` (`slice-patches/repair-match-recognitions.patch`): it looks without writing, then rewrites those names to "A deleted student". Run it after the purge is verified.

## 27 December: rehearsal of one deletion, backup and restore (emulators)

`main` `7205e19b4` (district R1 on) plus the set. One made-up student; old unlabelled and new labelled records side by side, each half of the seed labelled in turn; the real deletion; emulator export; import over the live database, into an empty one, and from a backup taken afterwards. **No new fault.** Finding 3 stands: a backup older than a deletion brings the student back, and the log no longer says who was deleted. Not covered: managed Firestore export and point-in-time recovery, the real Auth export and import (password hashes), Storage, triggers and scheduled jobs.

## 27 December: patch 2 re-cut after audit seven

Audit seven took patches 1 and 3 and asked for changes to 2. Re-cut, same file name: it writes its record (started file, journal, receipt) and stops before writing if it cannot; one transaction per match, the result and its room together; another district's label on either leaves both; it leaves a player still on the roster; it says it reads the recognition lists only. End tree of the three on `7205e19b4`: `b8dda8d340d6`. Purge emulator group 52 of 52; five planted faults each turned a test red.

## 27 December: the set on `main` at `7205e19b4`. This section replaces the patch table below.

**Apply:** `git am slice-patches/restore-deletion-set/*.patch`. End tree `7ecd0cccc873cceea0dac9feb45cda70ddaf10ba`.

| Order | Patch in `slice-patches/restore-deletion-set/` | sha256 (first 12) |
|---|---|---|
| 1 | `0001-The-purge-receipt-never-calls-its-account-count-exac.patch` | `61d513ef8b94` |
| 2 | `0002-A-repair-for-names-an-earlier-deletion-left-on-finis.patch` | `def17e1e65ea` |
| 3 | `0003-The-account-deletion-certificate-counts-as-deleted-o.patch` | `58b3c909aa1d` |

**Dropped, by name:** `purge-leftover-accounts` and `verify-kept-matches` (on `main`, #927); `district-google-accounts` (on `main`); `live-challenge-name-after-deletion` (superseded: the deletion on `main` now takes the name off finished results and rooms).

**Since the audit's word:** `purge-receipt-exact` and `district-certificate-still-there` applied unchanged. `repair-match-recognitions` was adapted and **the audit has not seen the adapted cut**: the rule it shares moved to `functions/lib/studentLiveChallengeErasure.js` and takes other arguments; its test is now number 48.

**Numbers, 0 fail:** platform 24705; tools 2165; student purge 50; student deletion 78; district export and purge 6; account merge 16; 14 more district, roster-link and outside-id emulator groups; all `tests/integration` on one emulator 859. Both builds, lint and switch ledger clean. No `test(` line removed. The CI plan's content audits were not run.

**Collections new since 22 December** (`accessMoves`, `grades/heldEvidenceEvents`, `grades/questionRepairCopies`, class and teacher teaching settings with their changes, `secureTestQuestions`): no miss found. The first three are seeded in the deletion suite; the rest hold nothing about one student. The district export and purge walk them from the inventory. No scheduled job expires the two that hold answers; they go with the student or the district, as the data map says. `questionRepairs` is a field on the lesson, not a collection.

## Patches: what applies on what

| Order | Patch in `slice-patches/` | Goes in | sha256 (first 12) | Tree with everything above it |
|---|---|---|---|---|
| 1 | `purge-leftover-accounts` | before the live purge | `acb79cb1c1c7` | `4f524b51048d` |
| 2 | `verify-kept-matches` | before the live purge | `10e626f0487e` | `5ca229b7be83` |
| 3 | `live-challenge-name-after-deletion` | after the live purge is verified | `2ada6e09f54b` | `954ae0132283` |
| 4 | `purge-receipt-exact` | after | `4473632270d6` | `32457fb4e520` |
| 5 | `repair-match-recognitions` | after | `b5beb466c237` | `326304e9d361` |
| A | `district-google-accounts` (independent) | before that tool's first real run | `0cdb592ff899` | `5e5ae25233ab` |
| B | `district-certificate-still-there` (on A) | before that tool's first real run | `6970ad659417` | `7e3b2043f70e` |

Trees are on `main` at `c874fbe1d`. Full `npm run test:platform`, 0 fail each: patch 1, 22091; patches 1 and 2, 22091; all of 1 to 5, 22092; A, 22080; A with B, 22095. Stopping at patch 3, 22091; stopping at patch 4, 22092; 0 fail both. Audit four: all seven TAKE, as cut above. (5 and B first lacked one test each, now in them.) Only tests changed, so no new whole-suite run: the runs counted here for 5 and B are of the earlier cuts. With the new tests: student-purge emulator 38 of 38, district account tests 24 of 24, lint and ledger clean; with its check switched off, each new test fails. Full shas: 5 `b5beb466c237d216e79edc5d731706a44e8c3cde81884b9096524fe864d7a568`, B `6970ad65941727867cad32826ca148aa537d72d9ace00a010861b198f74e3be1`. All seven also apply to `main` at `870b3d781` (not run there). Targeted on the 1 to 5 stack: student-purge emulator 38 of 38, deletion 48 of 48, related platform files 103 pass, 0 fail, ledger and lint clean. The per-finding sections below may quote earlier cuts; this table is current.

## The table

| # | Severity | Finding | How sure |
|---|---|---|---|
| 1 | **BLOCKER** | No tool can delete the Google sign-in accounts of an ended district's students; the certificate says complete | SHOWN |
| 2 | **BLOCKER** | No backup older than 7 days, no written disaster restore, no restore ever rehearsed | READ |
| 3 | SERIOUS | After any restore, nobody can tell which students had been deleted, so they come back | READ |
| 4 | SERIOUS | The student purge leaves accounts the roster does not lead to; `--verify` says PASS | SHOWN |
| 5 | SERIOUS | A finished Live Challenge room keeps a deleted student's name; `--verify` does not see it | SHOWN |
| 6 | SERIOUS | A combined (retired) second account survives a one-student deletion and a class purge | SHOWN |
| 7 | SERIOUS | Sign-in accounts have no routine backup; teacher accounts have none at all | READ |
| 8 | MINOR | Closed on `main` (a rules change) | READ |
| 9 | MINOR | After a partial failure the receipt calls a short account count exact | SHOWN |
| 10 | MINOR | A district purge can orphan uploaded lesson PDFs in Storage | READ |
| 11 | MINOR | The data map and the deletion's coverage test disagree with the code in places | SHOWN / READ |

**For the live fresh-start purge** (being rehearsed now): findings 4 and 6 apply. See "Before the live purge" at the end.

---

## 1. BLOCKER: an ended district's Google accounts cannot be deleted

**Evidence.** `scripts/lib/districtAccountPurge.mjs` `accountVerdict` (about line 165) proves a student account only when its uid is `student:<ID>`. A Google student's uid is random, so the verdict is `unproven`. The export holds the proof (`studentDirectory/{email}` with `uid` and `studentId`, written by `linkGoogleAccount`), but the tool never reads that collection.

**Run.** Emulators, a made-up ended district with two students, one of whom also signs in with Google and is linked as the app links them. `export-district-data.mjs`, then `purge-district-accounts.mjs` (list, then `--plan`), then `purge-district-data.mjs`:

```
Deleted 2 student and 1 teacher sign-in accounts and 0 stored files of district "south-test".
1 looked like the district's and were NOT deleted, because they could not be proven: see the certificate.
accounts left: [ 'g-kid2 <kid2@south-test.example.org>' ]
```

The certificate opens with "Every sign-in account and stored file that the district's export proves is the district's has been deleted" and records `complete: true`. The account is named further down.

The student purge cannot be used instead: `districtCheck` (`scripts/lib/studentPurge.mjs`) refuses a district whose status is not `active`. After the record purge, the `studentDirectory` rows are gone from the database, so only the export can still prove whose the account is.

**Who is affected.** Every Google-signing student of a district whose contract ends: name and school address stay in the sign-in service. In a district that uses Google Classroom that is likely most students.

**Why the tests miss it.** `tests/integration/districtExportPurge/accountsPurge.test.mjs` seeds only ID-and-PIN students.

**Smallest fix.** In `accountVerdict`, also prove an account that an exported `studentDirectory` record names: same uid, same address, claims naming that record's student, and that student in the export. Accounts that signed in and never linked stay unprovable (finding 4).

**Patch (cut, not applied): `slice-patches/district-google-accounts.patch`**, re-cut after audit four's TAKE WITH CHANGES.
- sha256 `0cdb592ff8990fb4430ffb432be3c684e172da00f4989dc56263cb0e2ad25bb8`. Applies to `main` at `c874fbe1d`, alone; tree `5e5ae25233ab7e2fb94f800491122d98953ac8e9`.
- It proves a Google account only when one exported `studentDirectory` record names it and the address, claims and exported student all agree.
- **Audit's finding:** an account labelled (`claims.district`) with another district was still deleted, in the Google branch and in the PIN and teacher branches already on `main`. All three now leave it.
- **An account with no label** (every account today) is deleted only when the operator types back how many the reviewed plan holds: `--acknowledge-unlabelled-accounts <n>`. The certificate records the number. This is stricter than the audit asked ("no label: judged as now"); the integrator asked for the acknowledgement.
- The two test cases the audit named are in. Two existing expectations changed because the statements stopped being true: the certificate's first "cannot be proven" line, and the plan's counts (one more field).
- On that tree: full `npm run test:platform` 22080 pass, 0 fail; district export/purge emulator 6 of 6; ledger and lint clean. Planted faults (label ignored; acknowledgement not checked) each turned a test red.

## 2. BLOCKER: there is no disaster restore

**Evidence.**
- `docs/commercial/owner-decisions.md` (the branch `claude/district-platform-phase2`, "Backups"): point-in-time recovery is on with 7-day retention, **scheduled backups are off**. The owner accepted "daily backups kept 14 days" on 2026-12-10; it had not been switched on at that note. Not checked against the console by this lane.
- No page says how to restore after an accident. The only restore commands in the repository are the purge's "way back" (runbook 1b), for undoing one purge from one export taken for it.
- `docs/commercial/security-questionnaire-answers-draft.md` HLDR-01 answers "A disaster recovery plan?" with "No".
- Neither `firestore import` nor `auth:import` has been run for real (`docs/handoffs/district-platform-lead.md` line 397).

**Who is affected.** Every district. Damage noticed more than 7 days later (a bad script, a bad release that corrupts grades over two weeks) has no copy to go back to, except a manual export if one happens to exist. Point-in-time recovery belongs to the database: whether it survives deleting the database must be checked, and delete protection is not recorded anywhere.

**Smallest fix.** The owner switches on daily backups and delete protection (commands in the rehearsal script below), and one restore is rehearsed. The proposed page section below is a starting procedure.

## 3. SERIOUS: a restore brings deleted students back, and nothing says who they were

**Evidence.** `docs/plans/2026-12-13-deletion-and-purge-state.md` line 60: "the deletion must be run again after any restore". But a deletion deliberately keeps no id: the audit entry is `deleted-student:<random receipt>` with counts (`functions/accountsFunctions.js`, `finishPermanentDeletion`). The receipt cannot be matched to a restored roster row, which was saved before the receipt existed. A purge run leaves a plan file naming students on the operator's machine; a deletion from the admin screen leaves nothing.

**Who is affected.** A family told their child's records were deleted.

**Smallest fix.** A private deletion ledger outside the database (for example one object per deletion in a locked bucket: student id, date, scope), written by both routes, kept as long as the longest backup. A restore procedure ends by replaying it. This is a design choice for the owner: it keeps the ids of deleted students for the backup lifetime, and the privacy wording must say so.

## 4. SERIOUS: accounts the roster does not lead to survive, and nothing counts them

**Evidence.** The deletion finds accounts from `student:<KEY>`, the student's `studentDirectory` rows and `linkedEmail` (`functions/accountsFunctions.js` about line 2932). Three kinds have none of these:
- signed in with Google and never finished linking (`resolveSignedInRole` returns `needsLink`);
- unlinked by a teacher (`unlinkStudentAccount` removes the directory row, the address and the claims, not the account);
- an ID-and-PIN account whose roster row was already removed.

**Run.** 30 made-up students plus one of each, district purge executed:

```
DONE: 30 of 30 student(s) finished; 0 failed.
Sign-in accounts deleted: 30; the plan's dry run said 30 would be.
accounts after: 'g-never-linked <...>', 'g-unlinked <...>', 'student:GONE01', 'uid-teacher'
VERIFY: PASS 1 / 2 / 3 / 4, "the plan's purge is complete."
```

`--verify` never lists or asks for a sign-in account; its line about accounts repeats the receipt.

Nothing else counts them either. The pre-purge account file keeps only `student:` uids and accounts claiming role student (runbook 1b), so the never-linked and unlinked accounts are in neither number.

**What did work** (same world, shown): every rostered account went, including disabled ones and students with both kinds. A delete made to fail mid-batch gave NOT COMPLETE with the student's records intact, `--verify` failed three lines, and `--resume` removed everything. A process killed mid-batch resumed to completion and said "at least 20" rather than claiming 30.

**Smallest fix.** A read-only report that lists sign-in accounts by what they are tied to (teacher directory, administrator, rostered student, nothing) and names the "nothing" ones in a private file, run before and after a purge and at contract end.

**Patch (cut, not applied): `slice-patches/purge-leftover-accounts.patch`** (findings 4 and 6). The plan counts, and `--verify` fails on, sign-in accounts the deletion does not reach, unless `--acknowledge-leftover-accounts <n>` names the exact count. It deletes nothing. 
- sha256 `acb79cb1c1c71469b186d6075c90ca24691de5beb1d62ef6bddb21bf758f529d`. Applies to `main` at `c874fbe1d`; tree `4f524b51048dabf0368ce27b1b2f13905c82f02e`.
- On that tree: full `npm run test:platform` 22091 pass, 0 fail; student-purge emulator 35 of 35; ledger and lint clean.
- **Audit four's first cut was TAKE WITH CHANGES: the count read too low in four cases, now fixed, each with a test.** A planned student's own ID-and-PIN account present after their rows are gone; an account a directory record ties to a student with no roster row (now reported, marked `recordOfNoStudent`); an account matched only through a linked provider's address; and a teacher named only in `INITIAL_TEACHER_EMAILS` (protected when the shell has it set; the runbook line says to set it). The audit's seven untested guards have tests. Planted faults on each were red.
- **Beside a purge run by the old tool:** the same patch adds `scripts/count-leftover-accounts.mjs`, a read-only count against the old plan and its sha256 (the new `--verify` would fail line 5 on an old plan, which is why this is separate). It works today only from a checkout with this patch. Run it **before** the purge and again after: once the roster rows are gone, an account that only its Google address tied to a student shows as "no owner on record". `--out` writes the ids to a private file. Emulator test 33; a planted fault (the planned ids not passed) turned it red.
- Planted faults, each red: the staff guard, the teacher-address guard, the other-district label, the other-student guard, the retired-record district guard, the plan's record, and accepting any acknowledged number.
- A whole-district plan already includes retired records, so there the rule deletes their accounts; the retired-half gap is in class and list purges.
- `tests/platform/studentPurge.test.mjs` changed: the stand-in sign-in service gained `listUsers`, and expectations gained line 5.

**How the leftovers would be deleted (not built).** Open `student-purge-leftover-accounts.json` beside the plan and find each uid in the console's Authentication list.
- *Tied to a planned student:* the evidence is a combined record, a label with their id, or their row's Google address. Delete after reading the account's address.
- *No owner on record:* nothing proves whose it is. It can be a teacher who signed in and was never authorized, a member of staff, someone at another district who has not linked yet, or a parent who tried the sign-in button. Check each address against the district's own list. Where there is doubt, disable rather than delete: disabling can be undone.
- What can go wrong: a deleted account cannot be brought back with the same uid except from an accounts export (runbook 1b on the newer branch), so take that export first. A teacher deleted by mistake loses their sign-in until re-invited.
- What the count never includes, each with a test in `tests/platform/studentPurgeLeftovers.test.mjs`: an account a teacher record names (address or uid), the root administrator's, a staff role label, another district's label, an account another student's record leads to, and a retired record of another district. It does not protect a teacher who has no teacher record and no role label: that account shows as "no owner".

## 5. SERIOUS: a deleted student's name stays on a finished Live Challenge room

**Evidence.** A finished room document stores `recognitions` with `aliases` and `playerKeys` (`functions/liveChallengeFunctions.js` about line 2206). The alias is the student's real name when the teacher chose a name setting (the data map says so for `liveChallengeRooms`). The scrub list covers `rounds`, `hostRounds` and `standings` but not the room document (`functions/lib/studentSharedRecordScrub.js` header); no deletion file mentions `recognition`.

**Run.** The deletion suite's seed, plus the room document a finished match leaves; student purge with `--delete-kept-records`, DONE, every "actual equals planned" line PASS:

```
room document afterwards: [{"id":"steadiest",...,"aliases":["Quillon Vantress"],"playerKeys":["pk-zzprobe7731"]}]
```

`--verify` searches for planned student **ids** only, so it cannot see a name. (It failed that run only on `outsideIds`, the known gap.)

`tests/platform/studentDeletionCoverage.test.mjs` excuses `liveChallengeRooms` as "room-level public state" holding nothing about one student, so the suite never seeds it.

**Also on the match result.** `liveChallengeMatchResults/{room}` keeps the same list with the name; the deletion filtered its standings and left it.

**Patch (cut, not applied): `slice-patches/live-challenge-name-after-deletion.patch`** (server code, box (d) in the switch ledger). The deletion rewrites both documents, and `--verify` line 3 fails on a finished match that still names a player who is no longer in its standings. **Merge it after the live purge is verified, not before:** the purge runs on the commit it was rehearsed on.

**Old names, and what a repair would be.** A whole-district purge does **not** remove finished rooms or match results: they are class-level documents, so the names of the purged pre-launch students stay in them, and the new line 3 will fail on them. A repair (not built) is a dry-run-first script that reads every `liveChallengeRooms` and `liveChallengeMatchResults` document and applies the same rewrite to each `recognitions` entry whose player key is no longer in that document's standings. Deleting those rooms and results instead is the owner's choice if the pre-launch matches are not worth keeping.

Second in the sequence:
- sha256 `7a7ebaff6e2c5e8f8e926dd4fec6cd3d1a857e60267f1c4e0afafdf23eb864c0`. Applies to `main` at `c874fbe1d` **after** `purge-leftover-accounts.patch`; tree with both `cbadda94fefc7f2e2dac4c8068edc1d55e8608f0`.
- On that tree: full `npm run test:platform` 22084 pass, 0 fail; student-deletion emulator 48 of 48 and student-purge emulator 33 of 33, both run on the three patches together; ledger and lint clean. A planted fault (the two documents left unchanged) turned both emulator suites red on the earlier cut.

## 6. SERIOUS: a combined account's retired half survives

**Evidence.** Combining leaves the retired account "Kept, never deleted", out of its class (`functions/accountsFunctions.js`, `combineStudentAccounts`). The deletion never looks for `mergedInto`.

**Run.** A kept student and a retired second account with the same name, its own work and PIN account:
- class purge of the kept student's class: DONE; retired row, its records and account still there; `--verify` FAIL 3;
- deletion of the kept student only: DONE; retired row and account still there; `--verify` FAIL 3.

The admin screen's one-student deletion runs the same rule and has no `--verify`.

**Who is affected.** A child whose two accounts were combined and whose family asks for deletion. A whole-district purge does include the retired row.

**Smallest fix.** The deletion takes every `grades` row with `mergedInto` equal to the student along with them (or refuses and names it). Until then: after deleting a combined student, delete the retired ID too.

## 7. SERIOUS: sign-in accounts have no backup

**Evidence.** A database export holds no accounts (runbook 1b). The only account copy described is taken once, before the purge, then filtered to students; the full file is deleted. So a disaster that loses accounts has nothing for teachers, and only that day's students.

**What that means.** ID-and-PIN students are recreated at next sign-in (rehearsed by an earlier lane). Google students and teachers get new uids, while `teacherDirectory`, `teacherIntegrations`, `teacherPreferences`, Classroom mappings and stored files are keyed by or name the old uid.

**Smallest fix.** Export accounts on the same schedule as the database backups, to a locked bucket with the same lifetime. (The file holds names, addresses and teachers' password hashes: it is a deletion-promise item too, and must expire.)

## 8. MINOR: closed on `main`

The rules change this asked for is on `main`: `linkedEmail` is now a field no browser may write. Nothing is left to do.

## 9. MINOR: "exact" count that is short

Delete of a student's second account made to fail after their first succeeded: the receipt of that run says 28 accounts deleted with `signInAccountsExact: true`; 29 were gone. After `--resume` it correctly says "at least". **Fix:** a failed student makes the count inexact.

**Patch (cut, not applied): `slice-patches/purge-receipt-exact.patch`.** While any student has failed and is not finished, the receipt says not exact and the run says "at least". It changes two earlier expectations that asserted the old wording and `signInAccountsExact: true` after a failure (one unit, one emulator). Third in the sequence:
- sha256 `3a92448993c9f4ce5559017551c5f3e578d8c577cd0920fc9530741bd3a05ed2`. Applies to `main` at `c874fbe1d` after `purge-leftover-accounts.patch` and `live-challenge-name-after-deletion.patch`; tree with all three `7f02d6374e57bb8e273170acd95b378a93b5e490`.
- On that tree: full `npm run test:platform` 22085 pass, 0 fail; student-purge emulator 33 of 33; ledger and lint clean. A planted fault (the new exactness condition removed) turned a unit test red on the earlier cut.

## 10. MINOR: lesson PDFs can be orphaned

`lessonImports/{district}/{id}/lesson.pdf` is removed by `purgeExpiredLessonImports`, which finds it through its `aiLessonImports` record. A district purge deletes the record; the account-and-file tool only matches `classroomResources/`. The feature is off in every district as shipped. Teachers are told not to upload student information.

## 11. MINOR: the map and the tests

- `testCycleAnswerReleases` and `disciplineSettings` are rewritten by a deletion (run); the data map marks neither as holding student data.
- Three `studentGoal*` collections are excused as not yet written; that excuse must go with the slice that writes them.
- `outsideIds` is not deleted (known, written down; nothing writes it yet).

---

## What deletion removes, by collection

From the data map (109 collections marked as holding student data) against a real run of the purge on the deletion suite's seed, `--delete-kept-records` on. The full table is in the appendix.

| One-student and class purge | Collections |
|---|---|
| Deleted | 74, plus 5 kept by default |
| Rewritten (the student taken out) | 21, plus the audit log's mention (kept by default) |
| Seeded and left | `outsideIds` |
| Not in the seed, so not exercised (READ) | `classPointIdempotencyKeys` (code deletes it through the student's transactions), `classroomReconcileRuns` (hashed keys and counts), `liveChallengePrivate` room document (no names), `liveChallengeRooms` room document (**finding 5**), three `studentGoal*` (nothing writes them) |

**District record purge:** all 109 are district-scoped, so an export-then-purge takes them; it was not run over all 109 here.

**Storage:** no student deletion touches Storage. The only student-facing content there is what a teacher put in a published PDF or an uploaded lesson.

---

## Certificates and receipts: do they say only what was verified?

| Document | Verdict |
|---|---|
| Record purge certificate | Yes. It re-reads the database, lists what it kept and what it does not cover (accounts, files, backups, logs). |
| Account and file certificate | Literally true to its own proof rule, but the headline sentence and `complete: true` sit above live student accounts (finding 1). |
| Student purge receipt | Counts are honest and say "at least" after a cut-off; the managed export is recorded "as typed, cannot check". One exception: finding 9. |
| `--verify` PASS | "The plan's purge is complete" is wider than what it checks: database records naming planned ids. Not accounts (4), not names (5). |

---

## Proposed page section: restoring after a disaster (NOT REHEARSED)

For an operator at 2 AM. What is missing today is marked **?**.

**0. Stop the writing first.**
- Say who decides (the owner) and write down the UTC time the damage began.
- Pause the Cloud Scheduler jobs. Restored queues and notices can otherwise be sent again: grade pushes (`queueClassroomGradeCheckpoints`, `publishWeeklyPathGrades`, the TEAMS publisher), discipline form submissions. The 14 `onSchedule` functions are in `functions/`.
- **?** There is no maintenance mode: students and teachers can keep writing during a restore, and an import overwrites their newer work.

**1. Pick the source.**

| Damage is | Source |
|---|---|
| Under 7 days old | Point-in-time: export at the minute before (`gcloud firestore export <bucket> --snapshot-time=…`), or `databases clone` to look first |
| Older | A scheduled backup (**off today**) or a manual export |

**2. Restore into a side database first, never straight over live.** `databases clone` and `databases restore` write to a **new** database id; the app reads only `(default)`. So: restore beside, count and compare, then `gcloud firestore import` into `(default)`.
- An import overwrites documents with the same id and **removes nothing**. Documents the damage created stay. For a bad script that added or renamed records, removing them is a separate, unwritten step **?**.
- Import only the damaged collections where possible (`--collection-ids`, which needs an export made with the same list).

**3. Order.** Indexes (`firestore.indexes.json`; an export carries documents only), then data, then accounts, then functions, then rules, then Hosting.
- For the same project with the database intact, indexes, rules, functions and Hosting are still there: restore data only.
- For a new or emptied database, rules and indexes must be deployed. `release-firebase.mjs` deploys the difference from the live build, so it has nothing to compare with on a new project **?**. `storage.rules` is deployed by no tool.

**4. Sign-in accounts** are not in any database export. `firebase auth:import` from the account file; without one see finding 7. Accounts that still exist are not overwritten.

**5. Storage objects** are not in any database export. No copy is taken today **?** (teacher PDFs only).

**6. Outside the database and the export:** function secrets (`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `LINK_ENCRYPTION_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`; losing `LINK_ENCRYPTION_KEY` makes stored teacher links unreadable), Google sign-in provider settings and authorized domains, IAM invoker bindings (`scripts/verify-callable-access.mjs --fix`), scheduler jobs, the custom domain.

**7. Delete again** everyone deleted since the source was taken (finding 3: today only a kept purge plan can name them).

**8. Check, then resume.** Count both sides (`scripts/backfill-district.mjs --count-all`), sign in as a teacher and as one test student, then resume the scheduler jobs. Grades already sent to Google Classroom or TEAMS after the restore point are not rolled back: compare before the next push.

**Time.** Unknown. Nothing has measured an export, an import or an index build for this database. The rehearsal must write the minutes down.

### Rehearsal script for the owner's terminal. **NOT RUN.**

Only a real project can prove these. Flag names were checked against `gcloud --help` (SDK 570) here; no command reached a project. Use a scratch project `<S>` for everything after step 3.

```
# NOT RUN. Read only, on the live project <L>:
gcloud firestore databases describe --database="(default)" --project <L>   # PITR? delete protection? location?
gcloud firestore backups schedules list --database="(default)" --project <L>
gcloud scheduler jobs list --project <L> --location <region>

# NOT RUN. Changes live settings; its own yes:
gcloud firestore databases update --database="(default)" --delete-protection --project <L>
gcloud firestore backups schedules create --database="(default)" --recurrence=daily --retention=14d --project <L>

# NOT RUN. Point-in-time, the path never tried. Writes one export to a bucket:
gcloud firestore export gs://<bucket>/pitr-drill --snapshot-time=<yesterday, whole minute, UTC> --project <L>

# NOT RUN. In the scratch project, timed (runbook 2a creates it):
time gcloud firestore import gs://<scratch-bucket>/pitr-drill --project <S>
time npx firebase deploy --only firestore:indexes --project <S>     # scratch only
node scripts/backfill-district.mjs --count-all --project <S> --district <id> --out <new-file>
npx firebase auth:import <student-accounts file> --project <S>      # the import never run for real
# then: one day later, restore a scheduled backup into a new database id and time it:
gcloud firestore backups list --project <L>
gcloud firestore databases restore --source-backup=<full name> --destination-database=drill --project <L>
```

The last command creates a second database **in the live project** (the backup cannot be restored elsewhere by this command); delete it afterwards, and treat it as holding every student record. Delete the scratch project when done, and delete the pitr-drill export.

**What only the rehearsal proves:** that the export at a past minute works; how long import and indexes take; that `auth:import` accepts the file; that functions' triggers do not fire on import (believed, not checked here); what Google does with an account that already exists.

---

## The repair for names already left

**Patch (cut, not applied): `slice-patches/repair-match-recognitions.patch`**, fourth in the sequence (it uses the room-name patch's rewrite, so it cannot go in before it). The operator runs it from a checkout that has the patches; no deploy is needed to run it.

- Without `--execute` it writes nothing and prints counts and a sha256. `--execute --plan <sha256> --operator --out` rewrites exactly that, in a transaction per document, and writes a receipt of counts. A second run finds nothing.
- A name counts as left when its player key is in no standing of the match's result and is not already a placeholder. A result lists every player of the match, so only a deletion takes one out.
- District-scoped: another district's records are never touched; records with no district stamp only with `--assume-current-district`, refused if another district has a record. A match whose result has no standings list is left and counted.
- Not checked: whether any other record holds such a name. This lane's probes found these two. Deletions on the real project have not been looked at.

**The resumed account certificate (finding 1's tool), `district-certificate-still-there.patch`.** Already on `main`: if an account stops being provable during a run, the run stops; after `--resume` the certificate counted it as deleted and said complete while it still existed (audit four, shown). Now anything planned that still exists is listed under "Still there" and the certificate is NOT COMPLETE. A unit test, red with the fix removed.

## Polish notes

Raise only; nothing changed for these.

- `scripts/purge-district-accounts.mjs` output: "1 stored files", "1 looked like the district's and were NOT deleted" (plurals), seen in the finding 1 run.
- Account deletion certificate (`account-deletion-certificate.md`): the first line says every provable account was deleted, and the ones left are listed far below; a district reader can take it as complete.
- Same certificate: accounts left are named by internal uid (`account g-kid2: …`), which a district cannot read.
- Operator tools (purge, count, repair): a 64-character hash must be copied back by hand between two runs, and the commands run to six or more flags; there is no printed, ready-to-paste next command for the student purge's verify.
- The student purge's counts read "30 of 30 student(s)", "1 student(s)": the "(s)" style is on most operator output.
- The runbook the owner is to follow for the live purge is still titled DRAFT.
- `--verify` failing on the deletion's known `outsideIds` leftover gives no next step for the operator.

## Before the live purge

1. When the plan prints its account count, a number **lower** than the account file's count means accounts the purge will leave. The terminal prompt (P1 step 5) stops only on "more than".
2. After the purge, open Authentication in the console: what remains should be teachers and the administrator. Anything else is finding 4.
3. If any accounts were ever combined, list the retired IDs; a district-scope plan includes them, a class plan does not.

## What this lane did not check

- Anything in a real project: whether backups, delete protection or point-in-time recovery are on today; real `auth:import`, `firestore import`, timings.
- Google Classroom, TEAMS, SchoolStatus copies, server logs, devices' local storage.
- The admin screen's deletion in a browser (the shared rule was exercised through the tool).
- A district purge over all 109 collections, and the export's completeness against a real database.
- Name-only mentions in free text (a teacher's note naming a classmate). Only the room document was traced.
- Two districts sharing one student ID.

## Appendix: collection by collection

| Collection (data map: holds student data) | Kinds | One-student / class purge (emulator run) | District purge scope |
|---|---|---|---|
| activePathLocks | ids | deleted | district |
| adminAuditLog | name ids | rewritten (kept unless --delete-kept-records) | district |
| askTeacherQuestions | ids messages | deleted | district |
| assignmentOverrideArchives | ids messages | rewritten | district |
| assignments | ids messages | rewritten | district |
| authThrottle | ids | deleted | district |
| classPointAccounts | ids grades | deleted | district |
| classPointIdempotencyKeys | ids grades messages | NOT EXERCISED | district |
| classPointRewardRedemptions | ids grades | deleted | district |
| classPointTransactions | ids grades | deleted | district |
| classRewardRequests | name ids grades | deleted | district |
| classes/classPointAnnouncements | name grades | deleted | district |
| classroomGradeCheckpointState | ids | rewritten | district |
| classroomGradeSyncs | ids grades | deleted | district |
| classroomPushQueue | ids | deleted | district |
| classroomReconcileRuns | ids | NOT EXERCISED | district |
| classroomRosterLinks | name ids | deleted | district |
| classroomSectionGradeCheckpointState | ids | rewritten | district |
| disciplineIncidents | ids messages | deleted (kept unless --delete-kept-records) | district |
| districts/status | ids | rewritten | districtRecord |
| examIntegrityEvents | ids work | deleted | district |
| examSessions | ids work grades | deleted | district |
| examSessions/items | work | deleted | district |
| examSubmissions | ids work grades | deleted | district |
| familyMessages | name ids messages | deleted (kept unless --delete-kept-records) | district |
| gradeTransferSnapshots | name ids grades | rewritten | district |
| grades | name ids work grades | deleted | district |
| grades/accommodationAdjustments | ids grades messages | deleted | district |
| grades/assignmentOverrideEvents | ids | deleted | district |
| grades/attemptSignals | ids work | deleted | district |
| grades/attendanceExtensionGrants | ids | deleted | district |
| grades/ccmrProgress | ids grades | deleted | district |
| grades/engagementMinutes | ids work | deleted | district |
| grades/evidenceEvents | ids work grades | deleted | district |
| grades/gradeOverrideAudits | ids grades messages | deleted | district |
| grades/latePassSolutionUnlocks | ids work | deleted | district |
| grades/misconceptionEvidence | ids work | deleted | district |
| grades/responseDetail | ids work grades | deleted | district |
| grades/responseInspectionEvidence | ids work grades | deleted | district |
| grades/reviewMyWorkOpens | ids work | deleted | district |
| grades/scratchpads | ids work | deleted | district |
| grades/sisGradebookSnapshots | ids grades | deleted | district |
| grades/supportEvidence | ids work messages | deleted | district |
| grades/supportProfileRevisions | ids messages | deleted | district |
| grades/supportServiceLog | ids messages | deleted | district |
| growthRewardState | ids grades | deleted | district |
| helpAcknowledgements | ids | deleted | district |
| latePassUses | ids | deleted | district |
| liveChallengeAchievementJobs | ids grades | deleted | district |
| liveChallengeInvites | ids | deleted | district |
| liveChallengeMatchResults | name ids grades | rewritten | district |
| liveChallengePrivate | name ids work grades | NOT EXERCISED | district |
| liveChallengePrivate/players | name ids grades | deleted | district |
| liveChallengePrivate/rounds | name ids work grades | rewritten | district |
| liveChallengeReports | name ids grades | rewritten | district |
| liveChallengeRooms | name ids grades | NOT EXERCISED | district |
| liveChallengeRooms/diagnostics | ids | deleted | district |
| liveChallengeRooms/hostRounds | name ids grades | rewritten | district |
| liveChallengeRooms/playerSummaries | ids grades | deleted | district |
| liveChallengeRooms/players | grades | deleted | district |
| liveChallengeRooms/rounds | name ids grades | rewritten | district |
| liveChallengeRooms/standings | name ids grades | rewritten | district |
| liveSpotlightFrames | name ids work | deleted | district |
| liveSpotlightRequests | name ids | deleted | district |
| masteryEvidenceApplications | ids | deleted | district |
| modelingLabSubmissions | ids work grades | deleted | district |
| outsideIds | ids | seeded, not written | district |
| parentContactLogs | name ids messages | deleted (kept unless --delete-kept-records) | district |
| pathHistory | ids work | deleted | district |
| pathSessions | ids work grades | deleted | district |
| pathSubmissions | ids work grades | deleted | district |
| presence | name ids work grades | deleted | district |
| rewardGrants | ids | deleted | district |
| studentAccountMerges | name ids work grades | deleted (kept unless --delete-kept-records) | district |
| studentAccountMerges/parts | name ids work grades messages | deleted (kept unless --delete-kept-records) | district |
| studentAliases | ids | deleted | district |
| studentAnswerHistory | ids work grades | deleted | district |
| studentAssignmentOverrides | ids | deleted | district |
| studentCcmrPlans | ids | deleted | district |
| studentCredentials | ids | deleted | district |
| studentDevicePersistenceReports | ids | deleted | district |
| studentDirectory | name ids | deleted | district |
| studentGoalCheckIns | ids work messages | NOT EXERCISED | district |
| studentGoalWords | ids messages | NOT EXERCISED | district |
| studentGoals | ids work | NOT EXERCISED | district |
| studentMasteryHistory | ids grades | deleted | district |
| studentMasteryProfiles | ids grades | deleted | district |
| studentPathInterventionAudit | ids | deleted | district |
| studentPathInterventions | ids | deleted | district |
| studentPersistenceResolutions | ids messages | deleted | district |
| studentResponseCheckpoints | ids work | deleted | district |
| studentRetentionSchedules | ids grades | deleted | district |
| studentSessionSummaries | name ids work grades | deleted | district |
| studentSubmissionReceipts | ids work | deleted | district |
| studentSupportEvents | name ids work messages | deleted | district |
| studentWorkspaceDrafts | ids work | deleted | district |
| teamsNoticeJobs | name ids grades messages | rewritten | district |
| teamsSyncClasses | ids grades | rewritten | district |
| teamsSyncClasses/gradebook | ids grades | rewritten | district |
| teamsSyncClasses/mirror | ids grades | rewritten | district |
| teamsSyncClasses/reportCard | ids grades | rewritten | district |
| teamsSyncLedger | ids grades | rewritten | district |
| teamsSyncTargets | ids grades | rewritten | district |
| testCycleCorrectionPlans | ids work grades messages | deleted | district |
| testCycleOperations | ids | rewritten | district |
| testCycleRecords | ids grades | deleted | district |
| testCycleRetestPlans | ids | deleted | district |
| weeklyPathClassroomSyncs | ids grades | rewritten | district |
| weeklyPathGoalSnapshots | ids | deleted | district |
