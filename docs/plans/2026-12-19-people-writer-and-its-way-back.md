# The people writer and its way back

**Written 2026-12-19 by the people-writer lane, for the lead and the owner's terminal agent.** It covers step 19 of the critical path (`docs/plans/2026-12-19-critical-path-to-the-demo-district.md`) and the demo page's D7: the way back is written and rehearsed **before** the writer first runs. Nothing here was run against a real project. The rehearsal ran on the emulators with a made-up `demo-` project.

## What the rehearsal proved

`tests/integration/demoPeopleWriter/demoPeopleWayBack.test.mjs`, run by `npm run test:demo-people-writer:emulator` (Firestore, Auth and Storage):

1. There are two districts: the first, stamped, with its teacher and a PIN student signed in through the real callables; and `mathmaster-demo` (`demo: true`), a made-up second district.
2. The writer puts in 2 training teachers, 2 classes and 5 spare students: 23 records, each carrying the demo district. A training teacher signs in through the real `resolveSignedInRole` and issues a class code. A trainee signs in with a spare id and that code, and chooses a PIN. Every record they made carries the demo district.
3. The way back, with the real tools in order: end mark, export, verify, record purge, accounts purge.
4. After it:
   - **no record of the demo district is left** except its own ended record and that record's settings, which the purge keeps;
   - **no sign-in account of its people is left** (1 teacher, 1 student);
   - **every record of the first district is byte for byte as it was, and every sign-in account is as it was in full** (all but its last sign-in and refresh times, which move by themselves), counted collection by collection before and after: assignments 1, classes 1, districts 1 (and 1 settings), grades 2 (and 2 responseDetail), platformFlags 1, studentAliases 2, studentCredentials 2, teacherDirectory 1; 2 accounts.

What it deleted: adminAuditLog 9, classJoinCodes 1, classes 2, grades 5, studentAliases 5, studentCredentials 1, teacherDirectory 2 (25 records), then 2 sign-in accounts and 0 stored files.

Checked red by mutation: with the accounts purge skipped, or with a demo staff record left behind, the last step fails. With the writer's roster row given a field `createStudentAccount` does not write, or its staff record given one `setTeacherAccess` does not write, the shapes pin (`demoPeopleShapes.test.mjs`) fails. With stamping off, the run fails at step 2.

**One difference from the spine's writer, on the lead's ruling:** on `main` a spare student's roster row has one field fewer, no `classJoinedAt`. `main`'s `createStudentAccount` does not write it (that field is F2, which is on the spine only), and the writer writes exactly what the callable writes. The emulator pin (`demoPeopleShapes.test.mjs`) compares the two field for field, so the day F2 reaches `main` it goes red and the field comes back to the writer with it. (It has: `createStudentAccount` and the writer both write `classJoinedAt` now.)

**It holds only in the demo's world:** R1 to R7 on (critical path, steps 7 to 17). The rehearsal turns them on through the test hook. If stamping were off, a trainee's PIN and class code would carry no district, so the export would not hold them and the purge would leave them behind. The two-district rehearsal (5a4) measured the same for its district B.

## Before you start

- **Use the commit the deployed functions run, with a clean checkout.** The writer refuses anything else at `--execute` (its guard 16).
- **Every `--out` is a new, private directory outside the repository.** Keep every receipt and certificate: they are the record of what was done.
- **The demo district's people are refused from the moment of the end mark.** That needs `refuseInactiveDistrict` on (R7). The record is cached for about a minute per server.
- **The accounts purge (step 4) is allowed for the demo district only** (the owner's answer to Q123, 2026-12-22). For a district of made-up people it is needed, or the training accounts stay. For any other district it remains his open decision 4 (`docs/commercial/data-export-and-deletion.md`).

`<p>` below is the project. Type it out; there is no default.

## Step 1: mark the district ended

```
node scripts/mark-district-ended.mjs --project <p> --district mathmaster-demo --ended-at <YYYY-MM-DD>
node scripts/mark-district-ended.mjs --project <p> --district mathmaster-demo --ended-at <YYYY-MM-DD> \
  --execute --confirm-project <p> --plan <fingerprint> --operator "<your full name>" --out <new-dir-1> --i-understand-this-writes
```

- **Dry run:** prints `status active -> ended`, `endedAt (none) -> <day>` and `PLAN FINGERPRINT: <16 hex>`. It writes nothing.
- **Receipt:** `<new-dir-1>/district-end-receipt.json` and `.md`.
- **The district's line:** `MARKED ENDED: "mathmaster-demo". status active -> ended; endedAt (none) -> <day>.`
- **The day:** type the day the demo really ended (the demo district alone may be given an earlier day; every other district is marked with today's date in UTC, Q138). The demo record carries `retention.purgeAfterEndDays: 0`, written when the record is created, for `mathmaster-demo` only; so steps 2 to 4 can run the same day. A profile file cannot set it, and every other district waits 30 days. **Changed 2026-12-22 (Q121).**
  - **A demo record written before that change carries 30,** and no tool changes a record once written. Only for such a record: mark it with a day at least 31 days back (the owner's yes, Q122), and note on the kept certificate that the stated end day is not the true one.
- **Undo of a mistaken mark (before any purge only):** the same command with `--undo --receipt <new-dir-1>/district-end-receipt.json` in place of `--ended-at`; dry run, then `--execute`. Rehearsed: the record goes back to `active`, with no `endedAt`.

## Step 2: export the district, then check the export

```
node scripts/export-district-data.mjs --district mathmaster-demo
node scripts/export-district-data.mjs --district mathmaster-demo --execute --project <p> --out <new-dir-2> --operator "<your full name>"
node scripts/verify-district-export.mjs <new-dir-2>
```

- **Dry run:** lists the collections it would read and those it leaves out. It reads nothing.
- **Do not type `--assume-single-district`:** there are two districts, and records are matched by their `district` field.
- **Receipt:** `<new-dir-2>/manifest.json`, with one file per collection. The export is the only way back from step 3.
- **The district's line:** `Exported district "mathmaster-demo" from project "<p>" to <new-dir-2>`, then `<n> records in <m> collection files, <bytes> bytes.` and `Complete.` In the rehearsal: 27 records in 9 collection files.
- **If it says `THIS EXPORT IS NOT COMPLETE`, stop.** Some record in the database has no district, and the purge will refuse this export (the two-district rehearsal, 5a3).
- **The check's line:** `Verified: every file matches the manifest, and the export is complete.`

## Step 3: purge the district's records

```
node scripts/purge-district-data.mjs --district mathmaster-demo --export <new-dir-2> --project <p>
node scripts/purge-district-data.mjs --district mathmaster-demo --export <new-dir-2> --execute --project <p> \
  --i-understand-this-deletes --operator "<your full name>" --out <new-dir-3>
```

- **Dry run:** reads the export's files and, with `--project`, the district's record (one document, nothing written). It prints `Would DELETE <n> records in <m> collections`, then the two records it keeps (`districts/mathmaster-demo` and its `settings/policy`).
- **Always type `--project` on the dry run.** With it, the dry run checks the record exactly as `--execute` does (ended, when, retention passed) and says `AS THINGS STAND IT WOULD REFUSE` where the real run would. Measured on a record that waits 30 days, with today's end day: the dry run said `The retention period has not passed`, and so did `--execute` (`REFUSED. Nothing was deleted.`). Without `--project` it says `THE DISTRICT'S RECORD WAS NOT READ`. (This is the first commit of the separate patch PURGE-DRY-RUN; before it, the dry run never read the record and passed where `--execute` refused.)
- **Still checked only by `--execute`:** that the database holds exactly what the export holds. A changed database is refused there.
- **If the database changed since the export:** export again (step 2) and purge with the new export. A cut-off run is finished by the same command with `--resume`.
- **Certificate:** `<new-dir-3>/deletion-certificate.md` and `.json`.
- **The district's line:** `Deleted <n> records of district "mathmaster-demo" from project "<p>".` In the rehearsal, 25 records.
- **If it says `NOT COMPLETE`, stop.** Some record of the district is still there, and the certificate lists it.

## Step 4: purge the district's sign-in accounts (demo district only, Q123)

```
node scripts/purge-district-accounts.mjs --district mathmaster-demo --export <new-dir-2> --project <p>
node scripts/purge-district-accounts.mjs --district mathmaster-demo --export <new-dir-2> --execute --project <p> --bucket <p>.appspot.com \
  --i-understand-this-deletes --delete-sign-in-accounts-and-files --operator "<your full name>" --out <new-dir-4>
# review <new-dir-4>/account-purge-plan.json, then the same command with: --plan <sha256>
```

- **Dry run:** says how many people and assignments the export proves are the district's. With `--project` it also reads the district's record (one document; no sign-in account or file, nothing written) and checks it as `--execute` does, so it says `AS THINGS STAND IT WOULD REFUSE` before the retention period has passed (measured on a record that waits 30 days, with today's end day). Without `--project` it says `THE DISTRICT'S RECORD WAS NOT READ`. (The second commit of PURGE-DRY-RUN.)
- **The first `--execute` deletes nothing.** It prints `PLAN WRITTEN. Nothing was deleted.` and the sha256, and writes the exact list to `account-purge-plan.json`.
- **Read the list before the second run.** In the rehearsal it was exactly the training teacher's account and the trainee's (`student:<id>`), and nothing of the first district's.
- **The second run** deletes only that list, unchanged. A cut-off run is finished with `--resume`.
- **The accounts it can prove:**
  - a teacher's account only when the export's staff record carries the teacher's `uid` (written at their first sign-in);
  - a student's only when it is `student:<id>` with claims naming that student.
  - A training account that never signed in has nothing to delete. One that cannot be proven is listed, by name, in the certificate.
- **Certificate:** `<new-dir-4>/account-deletion-certificate.md` and `.json`.
- **The district's line:** `Deleted <s> student and <t> teacher sign-in accounts and <f> stored files of district "mathmaster-demo".` In the rehearsal: 1, 1 and 0.

## Afterwards

- **What is left:** `districts/mathmaster-demo` (status `ended`) and its settings. No tool deletes them, by design: the district stays known as ended. The end mark's undo is written for a mark made by mistake; after a purge it only re-opens the empty district. **Rehearsed 2026-12-22:** the undo after both purges, the writer again, a teacher and a trainee signing in, and the way back a second time (`demoPeopleWayBack.test.mjs`, steps 6 and 7).
- **The audit entries** that named the demo teachers' addresses and the made-up students are gone: the purge deleted them with the district.
- **Keep the four directories** (receipt, export, certificate, accounts certificate) with the operator's notes. Delete the export only when the owner says so.

## Not covered

- Run only on the emulators, never against a real project.
- The training teachers' Google sign-in was stood in by the emulator's password sign-in; the server path after it (`resolveSignedInRole`) is the real one.
- Stored files: the demo people made none, so none were tested.
- The first district's administrator's views were not looked at.
