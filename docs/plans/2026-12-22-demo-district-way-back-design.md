# Emptying the demo district the same day: design

**Date:** 2026-12-22. **For:** the owner and the integrator. **Status:** design only. No code or test changed. Nothing was merged, deployed or run against a real project.

## In plain words

**What this is about.** The demo district holds only made-up people. You will want to empty it, sometimes the same day, and fill it again.

**What is true today.** The deletion tool waits 30 days after a district's contract ends. There is already a way round the wait: the person running the tool types an end date 31 or more days in the past. It works, and it was rehearsed. But the district's record and the deletion certificate then state a date that is not true.

**What I recommend.** When the demo district's record is first written, give that one district a wait of 0 days. No other district can get it. The deletion tool itself does not change. A copy of everything is still taken before anything is deleted.

**What it costs.** A small change (about ten lines in one operator script, plus tests), one review, and your yes. No app release of its own, and nothing students or teachers see. It has to be in place **before the demo record is written, about 15 January 2027**. If it misses that, the typed past date still works.

**Something you should know whatever you decide.** The same typed past date works on a **real** district. The 30-day wait protects a district only as long as the person running the tool types the true date (section 1.4).

## How to read the marks

- **[V]** verified: I read the code, or ran it. Line numbers are on `main` `fadc4f06e`.
- **[D]** read only: a document or a lane's report says so, and I did not check it.
- **[R]** my reasoning.

Measured on 2026-12-22, on the emulators, on `main` `fadc4f06e`, with no edits: `test:district-end-mark:emulator` 7 of 7, `test:district-export-purge:emulator` 6 of 6, `test:demo-people-writer:emulator` 18 of 18. I also called `districtRecordProblems`, `planEnd`, `purgeAllowedByRecord` and `readDistrictProfileFile` directly with made-up inputs (no database).

## 1. What is true today

### 1.1 The tools on the way back

| Tool | What it requires | What it refuses | Marks |
|---|---|---|---|
| `mark-district-ended.mjs` | project typed twice, district, end date, plan fingerprint, operator, new receipt folder, `--i-understand-this-writes`; a valid record | an end date after today (`scripts/lib/districtEndMark.mjs:121`); a record already ended (`:123-124`). **It accepts any past date.** It changes only `status` and `endedAt` (`:228`). Its undo restores those two while the record is still what the mark made it (`:142-146`) | [V] |
| `export-district-data.mjs` | district; to run: `--execute`, project, new folder | a folder that is not empty. It never writes to the database. It calls itself incomplete if it cannot place some record | [V] `scripts/export-district-data.mjs:5-19, 77-81` |
| `purge-district-data.mjs` | a complete export of this district, project and database; `--execute`, project, `--i-understand-this-deletes`, operator, certificate folder | status not `ended` (`scripts/lib/districtPurge.mjs:140`); no end date; wait not passed (`:143-149`); assuming one district when others have records (`:310`); a database that differs from the export (`:336`) | [V] |
| `purge-district-accounts.mjs` | the above, plus the bucket, `--delete-sign-in-accounts-and-files`, and a second run with the list's sha256 | the same record rule (`scripts/lib/districtAccountPurge.mjs:327`) | [V] |
| `purge-students.mjs` | a district in the program's own list, record absent or `active` | **the demo district, always**: it is known only from its record (`scripts/lib/studentPurge.mjs:179-183`) | [V] |

Both purges keep the district's record and its settings (`districtPurge.mjs:30-34`) [V]. So "purge, then mark ended" cannot happen: the purge needs `ended` first [V].

The rehearsal ran the whole chain on a made-up demo district: 27 records exported, 25 deleted, 2 sign-in accounts deleted, the other district unchanged byte for byte [V, run].

### 1.2 Where the 30 days comes from

- **The field:** `retention.purgeAfterEndDays` on `districts/{id}`. Any whole number from 0 to 3650 is valid (`functions/shared/districtRecord.mjs:166-167`) [V].
- **Who writes it:** only the record writer, when the record is created, from the default of 30 (`districtRecord.mjs:66, 93, 113`) [V]. **The end mark does not write it.** A profile file cannot set it: `Unknown field "retention"` [V, run]. The record writer never changes a record that exists (`scripts/lib/districtRecordWriter.mjs:110`) [V]. No tool changes it afterwards [V, searched `scripts/` and `functions/`].
- **Who reads it:** the validator, and `purgeAllowedByRecord` (`districtPurge.mjs:136-152`), which both purges use; the certificates print it [V].

So "0 days is not reachable with today's tools" (the rehearsal's note, `demoPeopleWayBack.test.mjs:257-258`) is true of **the number**. It is not true that the way back must take 30 days.

### 1.3 The same-day way that exists today

Mark the district ended with a date 31 or more days back, then export and purge the same day. The rehearsal does exactly this (`demoPeopleWayBack.test.mjs:292-293`) [V, run], and `docs/plans/2026-12-19-people-writer-and-its-way-back.md` (on `main`) offers it as way (b), saying the record then states an end date that is not true [D].

### 1.4 What the wait protects in a real district

- **The recorded reason:** "time for the district to ask for anything back", then deletion on day 30 and backups gone by day 60; the agreement wording is counsel's (`docs/commercial/owner-decisions.md`, question 9, lines 148-153; `docs/commercial/data-export-and-deletion.md:183`) [D].
- **Mistakes:** a mistaken end mark can be undone at any time before a purge [V]. The wait is what gives someone time to notice.
- **Sign-in:** ending also cuts people off once R7 is on (section 1.5), so a mistake is likely to be noticed quickly [R].
- **Export window:** the purge demands an export whatever the wait is [V]. The wait is not what guarantees the copy.
- **Legal hold:** **there is no such feature.** I found no hold flag or check in `scripts/`, `functions/` or `docs/` [V, searched]. A hold today means nobody runs the tools.
- **The gap:** the wait is counted from a date the operator types, and any past date is accepted. A direct call showed that the first district's record can be planned as ended on 2000-01-01, and that record is then allowed to be purged at once [V, run; pure functions, not the whole tool chain]. The export, the typed project and district names and the "database unchanged" check still apply. The receipt names who typed it.
- **No way to load a district export back** was found: recovery would be by hand, or from a database backup [V, searched `scripts/`].

### 1.5 Sign-in for an ended demo district

With R7 on and `refuseInactiveDistrict` off (your Q88), an ended district known only from its record is refused because it is no longer known [D: the switches lane, R7-PRE, in `docs/handoffs/district-platform-lead.md:262`]. In the code, only `active` records make a district known (`functions/lib/districtRecords.js:130`, `functions/lib/districtRequest.js:76-83`) [V]. I did not run that case.

### 1.6 Corrections to the task and the plans

1. The 30 days is put on the record **when it is created**, not by the end mark [V].
2. A same-day way back **exists today** (1.3) [V].
3. A `demo: true` flag **already exists**: a profile file may set it (`scripts/lib/districtProfileFile.mjs:89`), it is written at creation (`districtRecordWriter.mjs:52`), and the people writer requires it (`scripts/lib/demoPeopleWriter.mjs:285`) [V].
4. The "0 days" assumption is in `docs/plans/2026-12-13-demo-district-design.md:78` [V, document text]. I found no such statement in the January switch order [V, searched this branch's copy].
5. At least three places say `purge-students` removes the demo district's students. It cannot (1.1): the demo commands page, section 3, step 10; the owner's steps page, step 31 (line 390); and the people writer's own comment and receipt text (`demoPeopleWriter.mjs:20-21, 479`) [V]. The district purge removes the students anyway (1.1, rehearsal) [V, run].

## 2. The options

In every option the export still comes first, because the purge refuses without it [V].

**Who can write a district's record** (it matters for all of them): the record writer (create only), the end mark (`status`, `endedAt`), and anyone with administrator access to the database, by console or script. Browsers cannot read or write it (`firestore.rules:2779`; the draft rules the same) [V]. The other operator tools and the server write only documents under it [V for the messaging switches; searched for the rest].

### (a) A wait of 0 days, written when the demo record is created (recommended)

**Change** [R]: in `districtRecordWrites`, when the file says `demo: true` **and** the id is `mathmaster-demo` **and** the id is not in the program's own list, build the record with `purgeAfterEndDays: 0`. The builder already accepts the number (`districtRecord.mjs:93`) [V]. About 10 lines in `scripts/lib/districtRecordWriter.mjs`. No new field to type. The record shape and the end mark allow it: 0 days with today's end date passes the purge's check at once [V, run; pure functions].

**What could go wrong** [R]:
- The record is written before the change is in. No tool can then change the number. Use the typed past date (1.3).
- A mistaken end mark on the demo district can be purged at once. The export is taken first; the loss is made-up data and training teachers' work.
- Someone expects the 30 days on the demo district. The dry run prints the whole record, so the 0 is visible before it is written.

**Against a real district** [R]: a real district cannot get 0 through any tool. It needs the id `mathmaster-demo`, which is made up, and the record writer never overwrites a record. Someone with database access could type 0 onto a real record by hand; validation accepts it today [V, run]. This option adds nothing to that power: the same person can delete the data directly, and the typed past date is already open to anyone who can run the tools.

### (b) The purge skips the wait when the record says `demo: true`

**Change** [R]: a few lines in `purgeAllowedByRecord`, shared by both purges; tests in both purge suites.

**Misuse and misfire.** **A real district's record could carry the flag** [V]: the profile reader accepts `demo: true` for any id (a file for `example-isd` passed with no problem, run), and validation ignores the field, even `demo: "yes"`. The likely accident is copying the demo's example file to make a real district's file [R]. "Never settable later" holds for the tools and not for the console. It would need the same id check as (a). Even then, the change sits inside the one piece of code whose job is to refuse deletions [R].

**What it has that (a) lacks:** it still works if the record is written first.

### (c) An operator override on the purge tools

**Change** [R]: a flag such as `--skip-wait`, accepted only for `mathmaster-demo` with `demo: true`, plus a typed sentence; recorded in the certificate. Two tools, two libraries, two suites.

**Misuse and misfire** [R]: the id and flag checks stop a real district, if they are right. But it puts a "skip the safety wait" switch on the deletion command, where a later edit that loosens the check opens it for everyone. Its one gain is that each early deletion is asked for on purpose. It is the largest change.

### (d) No code change

- **(d1) Accept 30 days.** The demo district, once ended, is unusable until day 30: its people are refused (1.5), and the students-only purge cannot be used on it (1.1) [V/D]. There is then **no practical reset** between trainings [R].
- **(d2) Type a past date** (1.3). Works now, costs nothing to build. The record and certificate state a date that is not true, and it makes typing false dates a routine on the same tool that protects real districts [R].

### Side by side

| | Size | Touches deletion code | Record stays truthful | Works if the record is already written |
|---|---|---|---|---|
| (a) 0 days at creation | about 10 lines and tests | no | yes | no |
| (b) flag skips the wait | small, two purges | **yes** | yes | yes |
| (c) override | medium | **yes** | yes (says it skipped) | yes |
| (d1) wait 30 days | none | no | yes | yes, but no reset |
| (d2) typed past date | none | no | **no** | yes |

## 3. Your two conditions for the demo district (Q103)

**Condition 1: no real student or staff data ever enters it.**

- **Enforced** [V]: the people writer writes only to `mathmaster-demo` with `demo: true` (`demoPeopleWriter.mjs:280-285`), with invented names, and refuses teacher addresses outside the demo record's one email domain (`:295-303`). A student's first PIN sign-in needs a roster row that already exists (`functions/accountsFunctions.js:449` onward). Creating a student or a teacher needs the root administrator (`:870, :2204`).
- **Trusted** [R]: that the demo domain's addresses are not real staff accounts; that training teachers type no real names into assignments or notes; that nobody runs an operator script that labels real records with the demo district. I did not check every path by which a teacher could add a person.

**Condition 2: it never becomes a real district's home.**

- **Partly enforced** [V]: the record writer will not overwrite the demo record, and the people writer only ever targets this id.
- **Trusted** [R]: nobody hand-edits the demo record into a real district. Nothing in code would object.

| Option | If condition 1 is broken | If condition 2 is broken |
|---|---|---|
| (a) | real data could be deleted with no wait; the export holds it | the district keeps 0 days until someone changes it by hand |
| (b) | the same | the flag keeps skipping the wait until removed by hand |
| (c) | the same, only when asked for | the same, only when asked for |
| (d1) | 30 days to notice | 30 days still apply |
| (d2) | no wait | no wait (as for any district today) |

So (a), (b) and (c) **trust** both conditions for the wait. None of them checks that the data is made up. What they all keep is the export.

## 4. Recommendation and your questions

**Recommendation: (a)**, built and merged before the last release ahead of 15 January, with (d2) as the fallback if it is missed. It is the smallest change, it leaves the deletion tools untouched, the record stays truthful, and it cannot be given to a real district through any tool.

**Costs:** one small build and review; your yes to open and to merge it; the demo district loses the 30-day chance to notice a mistaken end mark; if the record is written first, the change does nothing for it.

**Questions, each yes or no:**

1. **Should the demo district, and only it, get a 0-day wait, written when its record is created?** Recommended: yes.
2. **If that is not in place in time, may the demo district (only) be emptied by typing an end date 31 or more days back?** Recommended: yes.
3. **For the demo district only, may the step that deletes sign-in accounts and stored files be used?** (Your open decision 4 covers that step in general.) It removes training teachers' sign-ins too, so for a simple reset you would skip it. Recommended: yes.
4. **Should the end-mark tool ask for a second, written confirmation when the end date typed is more than a week old, so a real district's wait cannot be skipped by one typed date?** This is separate from the demo, and would also apply to way (d2). Recommended: yes, as its own change after January.

## 5. The build, if you say yes to question 1

**Files** [R]:
- `scripts/lib/districtRecordWriter.mjs`: the rule in `districtRecordWrites`; the demo district's id moves here (this file does not import the people writer, so no cycle).
- `scripts/lib/demoPeopleWriter.mjs`: import the id; correct the two `purge-students` sentences (1.6, item 5).
- `scripts/write-district-record.mjs`: one comment line.
- `docs/plans/2026-12-19-people-writer-and-its-way-back.md` and the demo commands page, section 3: the new way back.
- Nothing under `functions/` or `src/`, so no switch-ledger entry and no release of its own.

**Tests** [R]:
- Platform (`tests/platform/districtRecords.test.mjs` or `demoPeopleWriter.test.mjs`): `mathmaster-demo` with `demo: true` gets 0; `mathmaster-demo` without it gets 30; `example-isd` with `demo: true` gets 30; the first district's two documents are byte for byte as before.
- Emulator, `demoPeopleWayBack.test.mjs`: it asserts 30 days and a refused purge today (`:252`, `:257-286`). That is an intended change: the demo district is marked ended with today's date and purged the same day. The refusal it covered moves to a district that is not the demo: ended today, both purges refuse.

**Mutations that must go red** [R]; this is the proof that a real district cannot take the short path:
1. Remove the id check: the `example-isd` case fails.
2. Remove the `demo` check: the plain `mathmaster-demo` case fails.
3. Give every record 0: the first-district case fails.
4. Make `purgeAllowedByRecord` ignore the wait: the other district's refusal fails.

**Suites:** `test:platform`, `test:demo-people-writer:emulator`, `test:district-end-mark:emulator`, `test:district-export-purge:emulator`, `test:district-records:emulator`, lint.

**Where it falls in January** [R; the dates are from the break calendar, D]:
- The record is written **Fri 15 January** at the earliest; R7 releases **Thu 14 January**.
- The people writer runs only from the exact commit the deployed functions run (`demoPeopleWriter.mjs:356-367`) [V]. So the change should be on `main` **before the R7 release is cut**, so that one checkout writes the record and runs the writer. Aim to merge by **Fri 8 January**. It changes no switch, so the 5 to 8 January freeze on switch changes does not cover it [R].
- It must be merged before the record is written. It is not needed by anything earlier.

## 6. What I could not settle

- Whether 0 days for the demo district needs counsel's eye. The 30-day promise is made to districts in agreements; the demo district has no agreement [R].
- A full reset, then filling the district again (end mark undo, people writer again) has **never been rehearsed**; the way-back page says the same [D]. Worth adding to the build.
- Stored files were never tested, because the demo's made-up people made none [D].
- Whether database backups keep demo data: backup settings on the live project are still to be looked up [D].
- Every path by which a training teacher could put a real person into the demo district (section 3).
- The refusal in 1.5 with R7 on and Q88 off: taken from the lane's report, not run.
- Nothing here was run against a real project.
