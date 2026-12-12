# The fresh-start break plan (19 December to 4 January)

Written 2026-12-12 by the district platform lead. A plan, not a go-ahead: every step that touches production is the owner's, on his explicit yes at the time. Nothing here has been run.

## What this achieves

By the time students return on 5 January: no student records from the fall; the platform at `app.mathmasterlearning.org`; every new record stamped with its district from its first day; and the first district switches on and exercised with a made-up class. A second district can sign in in late January, after one to two weeks of real use.

## What must be true before it starts (by about 20 December)

| # | What | Who | State on 12 December |
|---|---|---|---|
| P1 | The operator tools pass the audit with nothing serious open | connectors + audit lanes | fourth pass made; its seven findings are being fixed; a fifth pass follows |
| P2 | Permanent deletion is safe to run again after a failure, has a dry run and a batch mode | audit lane | done, on the working branch (not yet on main) |
| P3 | The student purge tool exists, is audited and rehearsed on a test database | connectors lane | being built on the batch mode of P2 |
| P4 | The address move is on main | rehearsal lane | built; held off the working branch until the owner's console steps (P6) are done |
| P5 | The four creation-stamp triggers are on main | export lane | approved by the owner; built, in their checks; their own change |
| P6 | The owner's console steps for the address are done and tested | owner | checklist written, not started |
| P7 | The extensions 1.2.6 / 0.8.4 / 0.1.4 are republished and approved by the store | owner | can be done now |
| P8 | DeSoto has whitelisted `app.mathmasterlearning.org` | owner | owner is asking |

If P1 to P3 are not done, the purge waits. Everything after it can still happen, with a larger backfill.

## The steps, in order

Each step ends with a check and has a way back. "Release" means the owner's release from Cloud Shell.

### A. Save evidence, then back up (day 1)
1. Export the fall's usage numbers you want for marketing (counts only, no names).
2. A full managed export of the database to a storage bucket, and an export of sign-in accounts. Write down the export's name.
3. **Check:** the export finished without errors and the bucket holds it.
4. **Way back:** this step changes nothing.

### B. Prove the backup (day 1 to 2)
5. Create a scratch project and import the export into it.
6. **Check:** record counts in the scratch copy match production, collection by collection.
7. An export nobody has restored is not a backup. Do not go on until this passes.

### C. Rehearse on the scratch copy (day 2 to 3)
8. Run the purge tool's dry run against the scratch copy: it prints how many students, and what would be deleted, anonymised and kept.
9. Run the purge for real against the scratch copy.
10. **Check:** no student record is left; classes, assignments, answer keys, question banks and settings are unchanged; the tool's receipt matches the dry run.
11. Run the dry runs of the district record writer, the readiness report and the backfill against the scratch copy, so each tool has touched a real project once before production.

### D. The purge, on production (one day, on the owner's explicit yes)
12. Dry run on production. Read the counts. Compare with the scratch rehearsal.
13. **The owner says yes, or stops here.**
14. Run the purge. If it stops part-way, run it again: it finishes the rest and repeats nobody.
15. **Check:** the readiness report shows no student records; teacher content unchanged; one receipt per student in the journal.
16. **Way back:** restore from the export of step 2. After this step that is the only way back, which is why B and C come first.

### E. The address (same week)
17. Console steps B1 to B6 from the address page, each with its five-minute test.
18. Release: Hosting first, then functions.
19. **Check:** A1 to A6 from the address page: sign-in on the new address, an old Classroom link landing on the same assignment, the extensions finding the tab.
20. **Way back:** release the previous version; the console additions stay and harm nothing.

### F. Stamping (same week)
21. Write the district's record (dry run, then for real).
22. Release with stamping on, and the creation-stamp triggers.
23. Backfill teacher content only, one collection at a time, from the tool's printed plan.
24. **Check:** the readiness report shows every record carries the district, and none is unknown.
25. **Way back:** the backfill has an undo; stamping off is a release.

### G. The first switches, exercised with a made-up class (last days of the break)
26. Release with the sign-in claim issued and one district per request on.
27. As a teacher, with a made-up class of a few students: sign in by PIN and by Google, assign, answer, grade, push a grade to a test Classroom course, let the scheduled jobs run for a day.
28. Release with per-district jobs on, once the standing readiness count has been at zero for a day.
29. **Check:** the readiness report is clean; nothing in the logs is refused that should not be.
30. **Way back:** each switch off is a release.

## January, with classes running

- **Week of 5 January:** real use with the switches of step G on. Watch sign-in, Classroom pushes, the TEAMS extension and the jobs.
- **Week of 12 January:** release the two-district security rules.
- **Week of 19 January:** make the sign-in claim required.
- **Late January:** write a second district's record, import a made-up roster, one test teacher and one test student sign in. That is when a second district can safely sign in.

## What this plan does not do

- It does not create a new Firebase project. The project keeps its id; what people see moves to your own domain.
- It does not remove records held outside the platform: Google Classroom, TEAMS and SchoolStatus keep their copies.
- It does not delete the export. You decide how long it is kept, and delete it then.

## Decided by the owner on 2026-12-12 (17:11 UTC)

- **The purge also removes contact logs, family messages and discipline incidents.** This goes further than the standing deletion rule, knowingly: after the purge no student records remain on the platform, and the managed export is the copy. In step 14 the purge is run with its "delete kept records" option and the extra typed confirmation for the whole batch.
- **The four creation-stamp triggers are approved** (step 22).
- **The managed export is kept until 30 June 2027, then deleted.** Put a dated reminder where you will see it; deleting it is your step.
- **The forward from the old address** (about 300 bytes on the first page) is acceptable under the first-load rule.

The production purge itself still waits for the owner's explicit yes at the time, after he has seen the dry-run counts (step 13).
