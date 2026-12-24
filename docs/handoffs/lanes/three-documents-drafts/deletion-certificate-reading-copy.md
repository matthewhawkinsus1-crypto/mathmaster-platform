# The deletion certificate: reading copy for the owner

**This is a draft for the owner. It is not legal advice, and nobody who wrote it is a lawyer.** Nothing here is approved, sent or merged, and the deletion tools were not run. The patch is `slice-patches/DOC-DELETION-CERTIFICATE.patch`.

- **Today's words:** no certificate page exists on `main` (`df50a21a8c9c`), `claude/lane-public-pages` (`6ecf4c27c289`) or `claude/district-platform-phase2` (`3721b7f24ae0`). What exists is the text the two tools print: `scripts/lib/districtPurge.mjs:192-228` and `scripts/lib/districtAccountPurge.mjs:255-286`, both on `main`. The integrator's branch holds an older copy of both tools, so `main` is what was read.
- **So this is a new page,** and every sentence of it is marked **[NEW]**. Part 3 shows the tools' printed sentence beside each new one.
- **What the tool prints was not changed.** That is code, and it is the integrator's (question D2).

## Part 1. The short answer

**The certificate can honestly say:** which records left the database, that the tool looked again and found none left, who ran it and when, and what was kept.

**It cannot say:** that the district got its copy, that backups are gone, or that no other file is left. No test shows those.

**Five things the tool prints today claim more than its tests show.** Until they are changed, send this page and not the printed one.

| | What the tool prints | What is wrong |
| --- | --- | --- |
| F1 | "The district's contract ended: (date)" | It is the day the end was **recorded**. For a real district the tool accepts only the day it is run (`scripts/lib/districtEndMark.mjs:145-147`; test `tests/integration/districtEndMark/districtEndMark.test.mjs:109`), so the date can be later than the contract's own. |
| F2 | "records ... that were **handed back** in its export" | The tool knows a copy was made. It cannot know that anyone gave it to the district. |
| F3 | "Started: (time)" | If a run was cut off and finished later, this is the start of the last run (`scripts/lib/districtPurge.mjs:302`, `:408`). No test checks it. The first start is in `purge-journal.json`. |
| F4 | "It holds no student or teacher data" (the two kept records) | Likely true, but no test checks it for these two records. |
| F5 | The list by kind of record, when a deletion is not complete | The total leaves out records that were not deleted; the list beside it still counts them (`scripts/lib/districtPurge.mjs:414`). No test compares the two. |

## Part 2. The new page

<!-- the page starts here -->

# Deletion certificate for a district: DRAFT form

**[NEW]** **Status:** DRAFT for the owner and counsel, written 2026-12-24 from the code on `main` at `df50a21a8c9c`. **[NEW]** It is not legal advice, and nobody who wrote it is a lawyer. **[NEW]** Do not send it to anyone until the owner and a lawyer have approved it. **[NEW]** It has never been used, and the tools behind it have never been run on the live system (`docs/commercial/data-export-and-deletion.md:4`).

**[NEW]** **What it is:** the page a district would receive after its data is deleted. **[NEW]** Each line in sections A and B says only what a named automated test shows the tools do. **[NEW]** Those tests run on made-up districts, in stand-in databases and in Google's local test database.

**[NEW]** **How to fill it in**

1. **[NEW]** Fill every blank from the two files the tools write, `deletion-certificate.json` and `account-deletion-certificate.json`. **[NEW]** The table at the end says which value goes where.
2. **[NEW]** If either file says `"complete": false`, use the "not complete" page below and send nothing else.
3. **[NEW]** If the step for sign-in accounts and files was not run, cross out section B and write "not done".
4. **[NEW]** The list for line B4 can hold student ID numbers. **[NEW]** Give it only to the district's named contact.

---

## The certificate

### A. Database records

- **A1.** **[NEW]** This certificate is for the district ________ (id ________), in the MathMaster database ________.
- **A2.** **[NEW]** The district was recorded in MathMaster as ended on ________. **[NEW]** The waiting period was ________ days, so deletion was allowed from ________.
- **A3.** **[NEW]** Before deleting anything, the tool checked a complete copy of the district's records, finished on ________, holding ________ records, with the checksum ________. **[NEW]** It found no record of the district's in the database that was missing from the copy or different from it.
- **A4.** **[NEW]** The run that finished the deletion started at ________ and finished at ________. **[NEW]** It was carried out by ________.
- **A5.** **[NEW]** ________ of the records in that copy are no longer in the database. **[NEW]** The attached list gives the number for each kind of record.
- **A6.** **[NEW]** After deleting, the tool read the database again. **[NEW]** It found no record of the district's left, except the two in line A7.
- **A7.** **[NEW]** Two records were kept on purpose: the district's account record and its policy settings.
- **A8.** **[NEW]** Records were matched to the district by: ________ (the district label on each record, or as the only district in the database). **[NEW]** A record labelled as another district's is not part of this certificate.
- **A9.** **[NEW]** The tool deletes only records that the copy lists. **[NEW]** It refuses a copy that lists a record of another district or of the platform's shared collections.

### B. Sign-in accounts and stored files

- **B1.** **[NEW]** The run that finished this step started at ________ and finished at ________. **[NEW]** It was carried out by ________.
- **B2.** **[NEW]** ________ student sign-in accounts, ________ teacher sign-in accounts and ________ stored files were deleted. **[NEW]** Each one was matched to the district through a record in the same copy.
- **B3.** **[NEW]** Afterwards the tool listed the accounts and files again. **[NEW]** None that it could match to the district was left.
- **B4.** **[NEW]** ________ accounts and files looked like the district's but could not be matched for certain. **[NEW]** They were left where they are, and the attached list gives each one and the reason.
- **B5.** **[NEW]** The platform administrator's account is never deleted by this step.

### C. What this certificate does not cover

- **C1.** **[NEW]** Deleting the database records does not reach sign-in accounts or stored files (section B is about those), database backups, data already in the district's own systems, or server logs.
- **C2.** **[NEW]** Section B covers files in one place only, the folder for lesson notes made for Google Classroom. **[NEW]** A file stored anywhere else is left.
- **C3.** **[NEW]** This certificate does not say that the district received its copy, when backups expire, or how the storage company overwrites its disks. **[NEW]** No test of the software can show those.

Signed: ________   Date: ________

---

## The page to send if a deletion is not complete

- **X1.** **[NEW]** **NOT COMPLETE.** **[NEW]** ________ records, ________ sign-in accounts and ________ stored files of the district ________ are still there.
- **X2.** **[NEW]** ________ of the records in the copy were changed after the copy was made. **[NEW]** They were not deleted.
- **X3.** **[NEW]** This page is not a certificate that the deletion is finished.

---

## What supports each line

**[NEW]** Files and lines are on `main` at `df50a21a8c9c`; the first number is the test, and a number in brackets is the check inside it.

| Line | The test that shows it | Where the blank is filled from |
| --- | --- | --- |
| A1 | `tests/platform/districtPurge.test.mjs:177` (the certificate's district and project, `:197`) | `district`, `project` |
| A2 | `tests/platform/districtPurge.test.mjs:236` (refused one millisecond early, `:259`) and `:204`; the day recorded: `tests/integration/districtEndMark/districtEndMark.test.mjs:109` | `record.endedAt`, `record.purgeAfterEndDays`, `record.purgeAllowedFrom` |
| A3 | `tests/platform/districtPurge.test.mjs:268`, `:305`, `:386` (`:415-421`), `:206` | `export.completedAt`, `export.documents`, `export.manifestSha256` |
| A4 | `tests/platform/districtPurge.test.mjs:177` (`:197`, `:208`, `:213`) | `startedAt`, `completedAt`, `operator` |
| A5 | `tests/platform/districtPurge.test.mjs:177` (`:187-190`, `:198-200`); `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80` (`:172`, `:181`), `:198` | `deleted.documents`; the list is `deleted.collections` |
| A6 | `tests/platform/districtPurge.test.mjs:177` (`:203`, `:216`), `:431`; `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80` (`:179-183`) | `complete` must be `true` and `remaining` empty |
| A7 | `tests/platform/districtPurge.test.mjs:177` (`:187`, `:202`); `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80` (`:180-183`) | `kept` |
| A8 | `tests/platform/districtPurge.test.mjs:206`, `:456`, `:322`; `tests/platform/districtExport.test.mjs:232` | `export.ownership`: `stamped` is the label; `assumed-single-district` is the only district |
| A9 | `tests/platform/districtPurge.test.mjs:177` (`:190`), `:330` | No blank |
| B1 | `tests/platform/districtAccountPurge.test.mjs:397` (`:404`) | `startedAt`, `completedAt`, `operator` of `account-deletion-certificate.json` |
| B2 | `tests/platform/districtAccountPurge.test.mjs:367`, `:246`, `:283`, `:348`; `tests/integration/districtExportPurge/accountsPurge.test.mjs:111` (`:195-201`) | `deleted.studentAccounts`, `deleted.teacherAccounts`, `deleted.files` |
| B3 | `tests/platform/districtAccountPurge.test.mjs:427`; `tests/integration/districtExportPurge/accountsPurge.test.mjs:111` (`:201`) | `complete` must be `true` and `remaining` empty |
| B4 | `tests/platform/districtAccountPurge.test.mjs:397` (`:409-412`, `:420`), `:313`; `tests/integration/districtExportPurge/accountsPurge.test.mjs:111` (`:202`) | The number of entries in `notDeleted.unproven` |
| B5 | `tests/platform/districtAccountPurge.test.mjs:246` | No blank |
| C1 | `tests/platform/districtPurge.test.mjs:177` (`:207`, `:215`); the list is `scripts/lib/districtExport.mjs:107-113` | No blank |
| C2 | `tests/platform/districtAccountPurge.test.mjs:348` (`:364`), `:367` | No blank |
| C3 | This line limits the others; it claims nothing done. | No blank |
| X1 | `tests/platform/districtPurge.test.mjs:431` (`:449-453`); `tests/platform/districtAccountPurge.test.mjs:427` | Records: the sum of `remaining` in the first file; accounts and files: `remaining` in the second |
| X2 | `tests/integration/districtExportPurge/districtExportPurge.test.mjs:241` (`:283`, `:291`, `:296`) | `notDeletedChangedSinceExport` |
| X3 | `tests/platform/districtPurge.test.mjs:431` (`:450`) | No blank |

<!-- the page ends here -->

## Part 3. What the tool prints today, beside the new words

The printed words are from `scripts/lib/districtPurge.mjs:192-228` (lines A, C and X) and `scripts/lib/districtAccountPurge.mjs:96-101` and `:255-286` (lines B and C2).

| Line | What the tool prints today | New words | Why |
| --- | --- | --- | --- |
| A1 | "All database records of the district ... that were handed back in its export have been deleted from the MathMaster database (project ...)." | This certificate is for the district ________ (id ________), in the MathMaster database ________. | Split into A1, A5 and A6, each with its own test; "handed back" is gone (F2). |
| A2 | "The district's contract ended: ... Retention period: ... day(s). Deletion allowed from: ..." | The district was recorded in MathMaster as ended on ________. The waiting period was ________ days, so deletion was allowed from ________. | Says "recorded as ended" (F1). |
| A3 | "The export that was handed back first: finished ..., ... records, checksum ..." | Before deleting anything, the tool checked a complete copy of the district's records, finished on ________, holding ________ records, with the checksum ________. It found no record of the district's in the database that was missing from the copy or different from it. | Adds the check that was made against the database; "handed back" is gone (F2). |
| A4 | "Started: ..." / "Finished: ..." / "Carried out by: ..." | The run that finished the deletion started at ________ and finished at ________. It was carried out by ________. | "The run that finished the deletion" stays true after a cut-off run (F3). |
| A5 | "Deleted: ... records in ... collections." | ________ of the records in that copy are no longer in the database. The attached list gives the number for each kind of record. | The tool counts a record that was already gone (`tests/integration/districtExportPurge/districtExportPurge.test.mjs:287-292`), so "no longer in the database" is what is shown. |
| A6 | "Nothing of this district's. The database was read again after the deletes to check." | After deleting, the tool read the database again. It found no record of the district's left, except the two in line A7. | The same claim, with the two kept records named. |
| A7 | "The platform's record that this district existed and that its contract ended. It holds no student or teacher data." / "The district's policy settings (such as its time zone and passing score). It holds no student or teacher data." | Two records were kept on purpose: the district's account record and its policy settings. | Only what a test shows (F4). |
| A8 | "How records were matched to the district: ..." | Records were matched to the district by: ________ (the district label on each record, or as the only district in the database). A record labelled as another district's is not part of this certificate. | Adds what that leaves out. |
| A9 | (not printed today) | The tool deletes only records that the copy lists. It refuses a copy that lists a record of another district or of the platform's shared collections. | Shown by the test of the guard. |
| B1 | "Started: ..." / "Finished: ..." / "Carried out by: ..." | The run that finished this step started at ________ and finished at ________. It was carried out by ________. | As A4. |
| B2 | "Every sign-in account and stored file that the district's export proves is the district's has been deleted" / "Deleted: ... student sign-in accounts, ... teacher sign-in accounts, ... stored files." | ________ student sign-in accounts, ________ teacher sign-in accounts and ________ stored files were deleted. Each one was matched to the district through a record in the same copy. | Plain words, same claim. |
| B3 | "Nothing that the export proves is the district's. The accounts and files were listed again after the deletes to check." | Afterwards the tool listed the accounts and files again. None that it could match to the district was left. | Same claim. |
| B4 | "Looked like the district's, not deleted because it could not be proven" | ________ accounts and files looked like the district's but could not be matched for certain. They were left where they are, and the attached list gives each one and the reason. | Same claim, as a count and a list. |
| B5 | "... protected account(s) (the platform administrator) ..." | The platform administrator's account is never deleted by this step. | Same claim. |
| C1 | "Not deleted by this tool": sign-in accounts, stored files, database backups, data in the district's own systems, server logs | Deleting the database records does not reach sign-in accounts or stored files (section B is about those), database backups, data already in the district's own systems, or server logs. | Same list, one sentence. |
| C2 | "A file of an assignment that is no longer in the export, or a file anywhere other than classroomResources/, is left." | Section B covers files in one place only, the folder for lesson notes made for Google Classroom. A file stored anywhere else is left. | Plain words. |
| C3 | (not printed today) | This certificate does not say that the district received its copy, when backups expire, or how the storage company overwrites its disks. No test of the software can show those. | Says what no test can show. |
| X1 | "NOT COMPLETE. Records of the district ... were deleted ..., but some are still there." | **NOT COMPLETE.** ________ records, ________ sign-in accounts and ________ stored files of the district ________ are still there. | Same claim, with the number. |
| X2 | "... record(s) changed after the export and were NOT deleted, so no change was lost unexported ..." | ________ of the records in the copy were changed after the copy was made. They were not deleted. | Same claim, shorter. |
| X3 | (not printed today) | This page is not a certificate that the deletion is finished. | So the page cannot be taken for a finished certificate. |

## Part 4. What the tests prove, line by line

**Proved deleted**

| What | Test |
| --- | --- |
| Every record the copy lists, and nothing else, in a stand-in database and in Google's local test database | `tests/platform/districtPurge.test.mjs:177`; `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80`, `:198` |
| Records under a record that is itself gone, and kinds of record under a student's that the list of collections does not know | `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80` (`:123`, `:126`, `:189-191`) |
| The district's own copies of the platform's status pages | `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80` (`:130`, `:185-187`) |
| With two labelled districts: one district's records only | `tests/platform/districtPurge.test.mjs:456`; `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80` |
| Student ID-and-PIN accounts, students' linked Google accounts, teachers' accounts and lesson-notes files that the copy matches | `tests/platform/districtAccountPurge.test.mjs:367`, `:283`; `tests/integration/districtExportPurge/accountsPurge.test.mjs:111` |

**Proved kept, and why**

| What | Why | Test |
| --- | --- | --- |
| The district's account record and policy settings | They record that the district existed and ended, and stop its id being used again (`scripts/lib/districtPurge.mjs:32-36`) | `tests/platform/districtPurge.test.mjs:177`, `:330`; `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80` |
| Every record of the platform's shared collections | They belong to no district | `tests/platform/districtPurge.test.mjs:177`, `:330`; `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80`, `:198` |
| Every record of another district | Not this district's | `tests/platform/districtPurge.test.mjs:322`, `:456`; `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80` |
| A record changed after the copy was made | So no change is lost | `tests/integration/districtExportPurge/districtExportPurge.test.mjs:241` |
| A record written after the copy was made | It was never copied | `tests/platform/districtPurge.test.mjs:431` |
| Accounts and files that cannot be matched for certain; the administrator's account | Never guess | `tests/platform/districtAccountPurge.test.mjs:246`, `:313`, `:348`; `tests/integration/districtExportPurge/accountsPurge.test.mjs:111` |

**Not covered by any test**

- **The live system.** Every test uses made-up data; the tools have never been run on a real project.
- **Every kind of record, end to end.** The copy is tested on all 156 kinds (`tests/platform/districtExport.test.mjs:174`). The deletion itself is tested, in its own end-to-end suite, on records of 28 of them (`scripts/lib/districtTestFixture.mjs:59-110`, and the status pages above); for the rest, the test covers the rule that decides whether a record may be deleted (`tests/platform/districtPurge.test.mjs:330`).
- **A district of real size.** The made-up districts have two or three students.
- **A record with the wrong label.** One labelled as another district's is not seen; one with no label stops the copy from being complete (`tests/platform/districtExport.test.mjs:196`, `:232`).
- **Backups, server logs, and copies at Google** after a file or record is deleted.
- **The copy itself.** Nothing deletes the operator's own copy of the district's records.
- **How long a sign-in that was already open keeps working** after its account is deleted.
- **Lesson PDFs uploaded for "Create from my lesson"** (off for every district). They are in another folder, so line C2 applies. The daily clean-up finds a file through its database record (`functions/lib/lessonImportStore.js:110-130`), and deleting the district's records removes that record first, so the file would stay. See question D5.
- **Start times after a cut-off run, and the list by kind in an incomplete deletion** (F3 and F5).

## Part 5. Deleting one student is a different tool

This page is not for that. One student, or a group, is deleted inside MathMaster, which writes an entry in the administrators' log with a random receipt number and no certificate. In short, from its tests:

- **Deleted, or taken out of shared records:** everything seeded for one made-up student in 106 places, except what is below (`tests/integration/studentDeletion/studentDeletion.test.mjs:420`).
- **Kept unless the district asks:** records of contact with the family, family messages, conduct records, and records of combined accounts (`:66-81`). When it asks, they go too (`:435`).
- **Kept without the student:** entries in the administrators' log (`:435`, `:1464`).
- **One known leftover:** a lookup of outside ID numbers, which nothing writes yet (`:49-56`).

## Part 6. Questions for you

| # | Question | Our recommendation |
| ---: | --- | --- |
| D1 | Do you approve the words of this form? | Yes, then a lawyer reads it. |
| D2 | Should the tools print these words, and faults F1 to F5 be fixed? | Yes, by the integrator, whose files they are, before the first real district ends. Until then, fill in this page by hand. |
| D3 | Should the company also sign lines that no test can prove: the agreement's own end date and which document shows it; the district's written permission; that nothing is under a legal hold; when backups expire? | Yes, but on a separate signed page, so the two kinds of statement never mix. Draft words exist in `docs/commercial/legal-research/12-certificates-and-legal-holds.md` on `claude/district-platform-phase2`. For the lawyer. |
| D4 | Should one full rehearsal, copy to certificate, be done on made-up data before the first real use? | Yes, with this form filled in at the end. |
| D5 | Should the tool learn to delete uploaded lesson PDFs before "Create from my lesson" is turned on anywhere? | Yes. Until then a deleted district's uploads would stay in storage. |
| D6 | Should the step for sign-in accounts and files always be run with the record deletion? | Yes. You accepted building it (`owner-decisions.md`, question 10). Without it, section B is crossed out. |

## Part 7. What could not be checked

- The tests were read, not run here: the brief says never to run the tool, and these tests start it. GitHub ran them on this same commit and they passed: run 51521541943, "Platform tests" 1 to 4 and "the rules and the district tools".
- Whether any district has ever been deleted, or a certificate sent. The pages say no.
- What the law needs a certificate to say.
