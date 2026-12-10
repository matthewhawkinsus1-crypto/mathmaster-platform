# Handing a district its data, and deleting it

**For:** the owner, and as the factual basis for the data sections of a district's privacy agreement.
**Status:** the tools described here are built and tested against stand-in databases and the local database emulator. **They have never been run against the live database.** Nothing in the live platform changed when they were added.
**Not legal advice.** The periods and the wording a district signs are for counsel (decision log, Q11). This page says what the software can honestly do.

Related: [data-map.md](data-map.md) lists every kind of record the platform stores and whether it holds student data.

---

## 1. In short

- **Export.** On request, we can copy every database record belonging to one district into a folder of files and hand it over. Making the copy changes nothing in the platform.
- **Deletion.** After a district's contract has ended and an agreed waiting period has passed, we delete every one of those records and produce a written certificate of what was deleted, when, and by whom. Deletion cannot be undone.
- **Order is enforced by the software.** The deletion tool will not run unless a complete export of that district exists and the database still matches it exactly. Nothing is deleted that was not handed back first.
- **Some things are outside the database** and are not covered by either tool: sign-in accounts, a small number of stored files, database backups, and anything already sent to the district's own systems. Section 5 lists them. **Backups need a decision from you** (section 8).

---

## 2. What an export contains

**Every record in every collection that belongs to a district.** Today that is 145 of the platform's 159 collections (the full list is in [data-map.md](data-map.md)). They include, for every student of the district: the roster entry and gradebook, every answer and attempt, drafts and scratch work, test sessions and submissions, mastery history, accommodations and support records, discipline records, questions to the teacher, messages to families, rewards and points, and the teacher's own assignments, question banks, class settings and integrations. The full list, collection by collection, is in [data-map.md](data-map.md).

It also contains the district's own account record (its name, settings and feature switches).

**Not in an export, on purpose:** the 14 collections that belong to the platform and are the same for every district (the shared My Math Path question bank, the platform's own health counters, switches and bookkeeping for the whole deployment). They hold no student's personal data. A test in the code fails if that ever stops being true.

### The format

An export is a folder:

```
manifest.json
collections/grades.jsonl
collections/grades/attemptSignals.jsonl
collections/assignments.jsonl
...
```

- **One file per collection**, named after it. Records that live underneath another record (for example a student's attempt history under the student's gradebook record) are in a file under the parent's name.
- **Each line of a file is one record**, as JSON: the record's location (`path`), its id, when it was created and last changed, and its contents (`data`). JSON Lines is a plain text format that any spreadsheet tool, database or programmer can read without MathMaster.
- **Values that plain JSON cannot express** (dates with full precision, links between records, binary data) are written as small labelled objects, for example `{"__type": "timestamp", "value": "2026-12-10T08:00:00.000000000Z"}`.
- **`manifest.json`** is the cover sheet. It says which district, which database, when, who ran it, how many records are in each file, a checksum for each file (a fingerprint that changes if a single character changes), what was left out and why, and what an export of this kind never contains.

### How we know an export is whole

A second tool reads an export folder back and checks every checksum, every count and every line against the manifest. It reports any missing file, extra file, changed character, missing record or duplicated record. The district can be given the same tool, or can check the checksums with standard software.

An export also states whether it is **complete**. It says "not complete" if it met any record whose owner it could not establish. An incomplete export is still a good copy of what it contains, but the deletion tool will refuse it.

---

## 3. What deletion means

The deletion tool removes, from the live database, **exactly the records listed in the district's export**. Before it deletes anything it checks all of the following and refuses, listing every reason, if any is false:

1. The district's account record says its status is **ended**, and says the date its contract ended.
2. The district's **waiting period has passed**. The period is a number of days in the district's own account record (default 60), counted from the end date. One district's agreement can set a different number without any change to the software.
3. A **complete export** of that same district, from that same database, is supplied, and reads back clean.
4. **The database still holds exactly what the export holds**: the same records, each unchanged. If anything was written after the export, the tool stops and asks for a fresh export.
5. The operator typed the database's name, typed an explicit "I understand this deletes" confirmation, and gave their name.

While deleting, every record's location is checked again against the list of what belongs to a district. The tool cannot delete a record of the platform's shared collections or of another district, even if handed a doctored export. This is tested.

After deleting, the tool **reads the database again**. If anything of the district's is still there, the certificate says so and says the deletion is not complete.

### What is kept on purpose

Two small records: the district's account record and its policy settings (time zone, passing score and similar). They hold no student or teacher data. They are the platform's own record that the district existed and that its contract ended, and they stop the district's id from being reused.

### The certificate

The tool writes a deletion certificate as a readable page and as a data file: the district, the database, the number of records deleted in total and per collection, the start and finish time, the operator's name, the contract end date and waiting period, the fingerprint of the export that was handed back first, what was kept and why, anything still remaining, and the list in section 5 of what a database deletion does not reach. This is the document to send the district as written confirmation.

---

## 4. What is true today, stated plainly

- **The tools have not been run on the live database.** They are tested against stand-in databases and against the local emulator of the real database, including a full export, then deletion, of a made-up district sitting beside a second made-up district.
- **Records do not yet say which district they belong to.** That labelling is being built separately. Until it is done, the tools have a mode that treats every district-owned record as belonging to the one current district. That is correct while there is one district, the export's cover sheet records that it was assumed, and the tools refuse the assumption for any other district or once a second district exists. **Before a second district goes live, the labelling must be finished.** The tools already work with labelled records and that path is tested.
- **The district's account record has no "contract ended on" field yet.** The deletion tool requires one and refuses without it. Adding it to the record is a small change in another part of the project.
- **Three housekeeping gaps in the list of collections** were found while building this (one collection not yet classified, two filed under the wrong parent). No data is missed because of them, but a real export will report itself "not complete" until the unclassified one is classified. They are reported to the lead of the district work.

---

## 5. What an export or a deletion does NOT cover

These are not database records. Each needs its own step, listed in section 6.

| What | Where it lives | Export | Deletion | What to do |
| --- | --- | --- | --- | --- |
| **Sign-in accounts** of students (ID and PIN) and of anyone who signs in with Google | The hosting provider's sign-in service | Not included. The records about each person are in the export; the sign-in entries are not. | **Not deleted by the tool.** | Delete the district's sign-in accounts as a separate step. A tool for it is built but has never been run, because whether to use it is your decision (section 8, decision 4). |
| **Stored files**: lesson-notes PDFs a teacher published to Google Classroom | The hosting provider's file storage, filed by teacher | Not included | **Not deleted by the tool.** | Teacher content, not student records. The same separate tool can delete them (section 8, decision 4); otherwise delete the departing teachers' folders by hand. |
| **Database backups** | The hosting provider, by our settings | Not included | **Not deleted by the tool.** A backup still contains the district's data until the backup itself expires. | **Needs your decision** (section 8, decision 1). A deletion promise is only as good as the backup lifetime. |
| **Data already in the district's own systems**: grades posted to the gradebook or Google Classroom, messages sent to families | The district's systems | Not included | Not ours to delete | Nothing. Say so in the agreement. |
| **Unsent work on a student's device** | The browser on the device | Not included | Not reachable | Clears when the student signs out or the browser's data is cleared. |
| **Server logs** | The hosting provider | Not included | Expire by the provider's log retention setting | Confirm the setting (section 8, decision 1). |
| **AI authoring prompts** a teacher sent to an AI provider | The AI provider | Not included | Not ours to delete | Teacher prompts, not student records. Covered by the provider's terms. |
| **The export itself** | Wherever the operator saved it | It is the export | **Not deleted by the tool.** | It is a full copy of every student's records. Section 6 says how to handle it. |

---

## 6. Operator steps

These are the exact steps. The person running them needs the project's code, Node, and their own Google sign-in with access to the database. Run every command from the project folder. `PROJECT` is the database's project id, typed out each time; there is no default. `DISTRICT` is the district's id (the current district is `tx-desoto`).

Every command **does nothing** until `--execute` is added. Run it without first and read what it says.

### A. A district asks for its data

1. See the plan. Reads nothing.
   ```
   node scripts/export-district-data.mjs --district DISTRICT --assume-single-district
   ```
2. Make the export, onto an encrypted disk. It reads the database and writes nothing to it. For a large district it can take an hour or more.
   ```
   node scripts/export-district-data.mjs --district DISTRICT --assume-single-district \
     --execute --project PROJECT --out /secure/exports/DISTRICT-2027-06-30 --operator "Your Name"
   ```
3. Check it. It must end with "Verified: every file matches the manifest, and the export is complete."
   ```
   node scripts/verify-district-export.mjs /secure/exports/DISTRICT-2027-06-30
   ```
4. Hand it to the district's named contact (decided 2026-12-10, section 8, decision 3):
   - pack the folder as an **encrypted archive** with a strong password;
   - upload it to a **place the district controls** (their own secure file transfer), never a place of ours they are given a link to;
   - give the password **by phone**, to the named contact, never in writing alongside the archive;
   - **never email** the archive or the password.
5. Delete your own copy once the district confirms receipt, unless this export is the one a deletion will be run against (part B).

(Leave out `--assume-single-district` once records carry their district.)

### B. A district's contract ends

1. **Switch the district off and record the end date.** Its account record is set to status `ended` with the date the contract ended. (This is done by the lead's district tools, not by these scripts. Teachers and students of the district must no longer be able to sign in, so that nothing is written after the export.)
2. **Export and verify**, as in part A, steps 1 to 3.
3. **Hand the export to the district** and get their confirmation that they have it and can read it.
4. **Wait** until the waiting period in the district's record has passed.
5. **See what the deletion would do.** This reads only the export folder and touches no database. A **second person reads this dry run** before step 6 (decided 2026-12-10, section 8, decision 5).
   ```
   node scripts/purge-district-data.mjs --district DISTRICT --assume-single-district \
     --export /secure/exports/DISTRICT-2027-06-30
   ```
6. **Delete.** There is no undo. Only **you or the one person you have named** runs this step; `--operator` records who.
   ```
   node scripts/purge-district-data.mjs --district DISTRICT --assume-single-district \
     --export /secure/exports/DISTRICT-2027-06-30 \
     --execute --project PROJECT --i-understand-this-deletes \
     --operator "Your Full Name" --out /secure/certificates/DISTRICT-2027-08-30
   ```
   - If it says **REFUSED**, nothing was deleted. It lists every reason. The usual one is that something changed since the export: export again (step 2) and use the new export.
   - If it stops part-way (a dropped connection), run the same command again with `--resume` added. It will only continue with the same export.
7. **Read the certificate** (`deletion-certificate.md` in the `--out` folder). It must not say "NOT COMPLETE".
8. **Do the steps the tool does not do** (section 5): delete the district's sign-in accounts and stored files, and note the date the last backup containing the district's data expires. If you decide to use the separate tool for accounts and files (section 8, decision 4), it is `scripts/purge-district-accounts.mjs`: it has the same safety checks as the record purge, plus its own flag, and it deletes only what the export proves belongs to the district.
9. **Send the district the certificate**, with the backup expiry date, as written confirmation.
10. **Delete your copy of the export** once the district has confirmed, and record that you did.

### Rules for the operator

- Never run `--execute` on the live database for practice. Use the emulator (`npm run test:district-export-purge:emulator` runs the whole sequence on made-up data).
- An export folder is a complete copy of student records. Keep it only on an encrypted disk, never in a shared drive, a chat, or the project's code repository.
- Two people for a deletion: you or your one named person runs it; a second person reads the dry run first and the certificate after.

---

## 7. Suggested wording for an agreement (for counsel to review)

> **Return of data.** On written request from the District, and at the end of this agreement, the Provider will give the District a copy of all District data held in the Provider's database, in a documented, non-proprietary text format (JSON Lines), with a manifest listing each file, the number of records in it and a checksum.
>
> **Deletion.** Within [N] days after the end of this agreement, and after the District has confirmed receipt of its data or declined a copy, the Provider will delete all District data from its live database and from sign-in and file storage, and will give the District written confirmation stating what was deleted and when. Copies in routine backups are overwritten or expire within a further [B] days and are not used for any purpose other than disaster recovery in that time.
>
> **What is retained.** The Provider keeps a record that the District was a customer and the dates of the agreement. That record contains no student or teacher data.

`[N]` and `[B]` are the two numbers decided in section 8.

---

## 8. Decisions needed from you

| # | Decision | Why it matters | Recommendation |
| --- | --- | --- | --- |
| 1 | **How long do database backups live?** First find out what is on today: in the Google Cloud console, Firestore, "Disaster recovery" shows whether scheduled backups and point-in-time recovery are enabled and for how long. | A backup still holds a deleted district's data. With no stated lifetime, a deletion promise is quietly broken (strategy document, section 10). | Daily backups kept **14 days**, point-in-time recovery on (it keeps 7 days). State "backups expire within 30 days" in agreements. Also confirm server log retention is 30 days. |
| 2 | **The waiting period, and what "within 60 days" means.** The decision log proposes "deleted within 60 days of contract end". The district record's default waiting period is also 60 days, and the tool will not delete before the waiting period has passed. Those two cannot both hold: a deletion that may not start before day 60 cannot finish by day 60, and backups add to it. | The promise must be one the tool allows us to keep. | Set the waiting period to **30 days** (time for the district to ask for anything back), delete on day 30, backups gone by day 60. The agreement then says: deleted from live systems within 30 days, from backups within 60. It is one number in the district's record; no rebuild either way. |
| 3 | **How an export is delivered to a district.** **Decided 2026-12-10:** an encrypted archive to a place the district controls, password by phone, never email (section 6, part A, step 4). | It is every student's records in one folder. | As decided. |
| 4 | **Use the sign-in account and stored-file deletion step?** Built dry-run and unexecuted, so that yes costs nothing more and no costs nothing. | Without it, section 6 step B8 is done by hand in the Google console, and the certificate cannot vouch for it. Today it can only match an account or a file to a district through the district's export: an account whose record is not in the export is left, and listed. | Yes, before the first contract can end, run by the same person as the record purge. |
| 5 | **Who may run a deletion.** **Decided 2026-12-10:** you or one named person, with a second person reading the dry run (section 6, part B, steps 5 and 6). | It is irreversible. | As decided. The tool records the name. |
| 6 | **Counsel's review** of section 7 and the periods (already listed as Q11). | The wording is a legal matter. | Before the first signature. |
