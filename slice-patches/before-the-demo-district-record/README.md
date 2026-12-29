# Before the demo district's record is made: readiness lines 12, 19 and 22

Three lines of the readiness report (`scripts/district-readiness.mjs`) must read READY, or count none, before a second district's record is made. This page says what each counts, gives a read-only prompt that lists the records behind each count, and sets out the choices for clearing each kind. Nothing here writes. Nothing is written later without the owner's yes, by number.

File and line references are to the tools as they are at the end of the release chain (the sets in this directory's README, end commit `2e15628c9e26`). The demo district's record is made at the chain's end, never on `main` as it is today (the integrator's word). Where `main` `f151716d8ab1` reads differently today, it says so.

The live district holds a few made-up students today (the integrator's word), so lines 12 and 19 should be small.

Throughout, `<project-id>` and `<district-id>` stand for the live project and the current district's id. They are typed by the person running the command and are not written on this page.

## 1. What each line counts, and what makes it not ready

A "second district" for lines 12 and 19 is another district's record that is active or still being set up, or a second district in the program's own list (`scripts/lib/districtReadiness.mjs:676`). So the demo district's record counts from the moment it is written, before it is made active.

### Line 12: student records in no class

- **Counts** (`scripts/lib/districtReadiness.mjs:311-316`): every student record (`grades/{id}`) with no class, and every one whose class id names a class that no longer exists. The connection check's own document is left out. A disabled account is still counted.
- **Why it matters:** a student's district is taken from their class. With no class the server takes the student as the one known district's, and refuses them once a second district is known: they cannot sign in, and the grade triggers do not run for them.
- **READY** at none. **NOT READY** (`:680-696`) when a second district is known or being made, or when one of the records itself names another district. Otherwise NOTED with its count.

### Line 19: student records not naming their class's teacher

- **Counts** (`rowsNotNamingTheirClassTeacher`, `scripts/lib/districtReadiness.mjs:426`): student records in a class of this district (or a class carrying no district yet) where the teacher the record names is not the class's teacher of record. Each is counted once, by its first reason: the record names no teacher; the class has no teacher of record; the two differ. Records in no class are line 12's, and are not counted here.
- **Why it matters:** the server takes a student's district from their class only when the record and the class name the same teacher. Otherwise the student's sign-in is refused once a second district is known. One case is refused already with one district: the record or its class names a teacher whose staff record is another district's.
- **READY** at none. **NOT READY** (`:742-760`) when a second district is known or being made, or when any counted record involves a teacher on another district's staff. Otherwise NOTED.

### Line 22: assignments (lessons) in no class

- **Counts** (`assignmentsInNoClassCount`, `scripts/lib/districtReadiness.mjs:403`): every assignment whose list of class ids is empty or missing, and how many of those carry no district. That takes in a library item, a content release, one whose classes were all removed, and an older one assigned by period only. Archived ones are counted too: archiving does not change the count.
- **Why it matters:** with one district known, such an assignment is taken as that district's. Once a second is known it runs only as the district it carries itself, and only while the two-district rules read enforced; one carrying no district is refused by every trigger on it (it is never stamped, its answer-key shadow is not written, stale per-student fields are not moved to private storage, a release queues no Classroom passback).
- **At the end of the chain** (`:801-833`): **READY** at none in no class, or when every one in no class carries a district and the rules' flag reads enforced. **NOT READY** once a second district is known or being made, while any carries no district or the flag does not read enforced. Otherwise NOTED.
- **On `main` today** the switch `knownDistrictsFromRecords` is off, so the report run as the prompt runs it prints this line as NOTED with its count, not NOT READY. Run with `--expect knownDistrictsFromRecords=true`, today's `main` reads NOT READY for any assignment in no class, whether or not it carries a district. That stricter rule is not the one the record is made under: at the chain's end it is enough that each carries its district and the flag reads enforced. The count and the kinds are the same on both.

## 2. The read-only prompt

For the owner's terminal Claude, in a checkout of the repository with `functions/node_modules` installed and the owner's own Google credentials. Paste it whole.

````text
READ ONLY. Do not write, delete or change anything in any Firebase project, and do not run any command with
--execute, --apply or --i-understand-this-writes. Do not commit, push or deploy. If a step fails, stop and
show me the error; do not work around it.

I will give you two values when you ask: the project id and the district id. Ask me for them now, and use
them only as command arguments. Do not write them into any file.

1. Run the readiness report and show me only lines 12, 19 and 22, whole:
     node scripts/district-readiness.mjs --district <district-id> --project <project-id>
   It reads only. An exit code of 1 means some line is NOT READY; that is an answer, not a failure.

2. Get the listing script. It is on the branch claude/lane-last-three-switches, not on main. Put it in a new
   temporary directory OUTSIDE the repository, and check it is the file that was reviewed:
     LISTING=$(mktemp -d) && git fetch origin claude/lane-last-three-switches
     git show FETCH_HEAD:slice-patches/before-the-demo-district-record/list-lines-12-19-22.mjs > "$LISTING/list-lines-12-19-22.mjs"
     sha256sum "$LISTING/list-lines-12-19-22.mjs"       (on a Mac: shasum -a 256)
   The sha256 must be 322bbf44bdc377e82e3cf6fa1b79f7e4383aaad97c100aa3f84a266376b441b2. If it is not, stop.
   Do not check that branch out: stay on the checkout you are on. Then, from the repository's root:
     node "$LISTING/list-lines-12-19-22.mjs" --project <project-id> --district <district-id>
   Before you run it, read it and confirm to me that it only reads (get and select; no set, update, delete,
   add, batch or transaction). It first prints which backend it is on: that line must name the LIVE project
   I gave you. If it names anything else, stop.

3. Check the output is whole: its last line must be "Nothing was written.", the line before it says how
   many rows were listed, and that number must equal the three counts added together. If not, the output
   was cut short: run it again writing to a file in that temporary directory, and read the file.
   Show me its output whole. It lists each record by its path and its kind. It prints no name, no email and
   no student work, and neither should you: do not open any listed record to look inside it.

4. If the script says THE READINESS TOOL'S RULE COUNTS a different number, or its three counts differ from
   the report's in step 1, stop and tell me which.

5. Do not save the output in the repository. When we are done, delete that temporary directory. Student record ids are student numbers: treat the output as
   you would an export. Change nothing. Tell me the three counts, and for each line how many of each kind.
````

The script (`list-lines-12-19-22.mjs`, beside this page; sha256 `322bbf44bdc377e82e3cf6fa1b79f7e4383aaad97c100aa3f84a266376b441b2`) is run from outside the repository against the checkout's own modules. It opens Firestore alone through the repository's own opener (`scripts/lib/districtDataCli.mjs` `openDatabase`), makes four projected collection reads (classes, student records, staff records, assignments), and classifies each record with the same functions the readiness report uses. It checks its count for lines 19 and 22 against the report's own rule and says so if they differ. It closes the database and ends by itself, and its last two lines are the number of rows listed and "Nothing was written."

What it reads from each record, and nothing more: a student record's class id, named teacher (compared, never printed), district and account status; a class's district, teacher of record (compared, never printed) and status; a staff record's district; an assignment's class ids, periods (counted, never printed), district, archived and unpublished marks, and content release status. A district is printed only as "this district", "ANOTHER district" or "no district". An account status is printed only when it is `active` or `disabled`, and a release status only when it is `current` or `superseded`; anything else stored there prints as "another value".

The connection check's own document (`grades/test_connection`) is listed only if it carries a class id that no longer exists, as the report counts it; it is no student.

What a line of its output looks like:

```
grades/<id>  in no class; record carries this district; account active
grades/<id>  its class has no teacher of record; class id <class-id>; its class is ARCHIVED; account active
assignments/<id>  in no class and no period (a library item, or one whose classes were all removed); carries no district; not archived
```

Run here on the Firestore emulator only, with invented records of every kind, on the chain-end tree and on `main` `f151716d8ab1`: the counts and kinds came out as seeded, and no name or title that was seeded appeared, including a name stored where a status belongs. Audit four ran the earlier cut the same way on both trees: it changed no document, and its three counts equalled the report's own. NOT RUN: against any real project; by anyone but this lane.

## 3. The choices, by kind

"Reversible" means there is a way back that restores what was there; where the way back restores only part, the table says which part is lost. Every write below is the owner's yes, by number, per kind. The tools and server functions are named as they exist and described as their code reads; none has been run for this page, and which screen offers each server function was not checked here.

### Line 12

| Kind | Leave | Give a class | Archive / disable | Delete |
|---|---|---|---|---|
| In no class | Stays counted. The student is refused at sign-in once the demo record exists. Not a way to reach READY. | Put the student in a class: the server's `setStudentClass` (`functions/accountsFunctions.js:2075`, the administrator's roster action). The record then carries the class's teacher. It refuses an archived class. **Partly reversible**: taking them out again (`classId: null`) sets the record's teacher to none and its period to Unassigned, so a student in no class who had a teacher or a period named does not get those back; it also leaves a past-class entry and the joining time. It writes an audit entry each way. | Disabling the account (`setStudentAccountStatus`) does **not** clear the line: a disabled record in no class is still counted. | `scripts/purge-students.mjs` with `--students-file`: plan, then `--execute --plan <sha256>`. **Not reversible**; it asks for a managed export first. |
| Its class no longer exists | As above. | The same `setStudentClass`, into a class that exists. **Reversible** only to "in no class": the old class id cannot be put back by it. | As above: does not clear it. | As above. |
| Carries another district | NOT READY already with one district. | A class does not correct the record's own district. This one is a question for the integrator first: how did it come to name another district. | | |

A student record in no class that belongs to a real student should get a class. One that is a leftover (a test account, a student who left) is the delete case. The listing shows only the account's status, so which is which is the owner's to say, by id.

### Line 19

| Kind | Leave | Correct | Delete |
|---|---|---|---|
| Names no teacher (class has one) | Stays counted; refused at sign-in once the demo record exists. | Move the student into their own class again with `setStudentClass`: it rewrites the record's teacher from the class. The earlier value was empty, so nothing is lost. If the listing says the class is ARCHIVED, this is refused: restore the class first (`setClassStatus`, `functions/accountsFunctions.js:1298`), or move the student to an active class. | Not called for. |
| Class has no teacher of record | As above. | Give the class its teacher: `saveClass` (`functions/accountsFunctions.js:1216`). It rewrites the named teacher on every record in the class and moves access with it; one save clears every record of that class. **Not reversible as it stands**: these records each name a teacher today, the save overwrites that name on every one, and saving the class with no teacher again clears it and does not bring the earlier names back. The earlier names would have to be written down first, by a read the owner agrees to. It writes an audit entry. | Not called for. |
| Names no teacher, and the class has none either | As above. | `saveClass`, as the row above. Here the records name no teacher, so nothing is overwritten. | Not called for. |
| Names a teacher other than the class's | As above. | Decide which is right. If the class is right: `setStudentClass` into the same class. If the record is right: the student is in the wrong class (`setStudentClass` to the right one), or the class's teacher is wrong (`saveClass`). Each overwrites the teacher the record names now; see the rows above for what the way back does not restore. An archived class refuses `setStudentClass`. `assignStudentToTeacher` cannot be used: it refuses a student who is in a class. | Not called for. |
| A teacher named is on another district's staff | NOT READY already. | The same corrections; ask the integrator first why another district's staff member is named. | |

### Line 22

| Kind | Leave | Give a class | Stamp its district | Archive | Delete |
|---|---|---|---|---|---|
| Library item, or classes all removed | At the chain's end this is acceptable **if it carries a district** and the flag reads enforced. Carrying none: NOT READY once the demo record exists. | Assign it to a class, as a teacher does when assigning a lesson. It is then no longer counted. **Reversible** (unassign), but it shows the lesson to that class's students, so not for a library item nobody should see. | The district backfill for the `assignments` collection; see "The backfill" below before saying yes. **No way back while the platform runs as it does**: the undo tool (`scripts/undo-district-backfill.mjs`) refuses while stamping of new records is on, and the backfill runs only while it is on. Treat it as not reversible. | `manageAssignmentLifecycle` action `archive` (`functions/authoringFunctions.js`). **Reversible** (`unarchive`). It does **not** clear the line. | `manageAssignmentLifecycle` action `delete`: the title typed back, refused if any student has work on it. **Not reversible.** It is then no longer counted. |
| Content release | The same. A current release is what a later upgrade reads: deleting it removes that. | Not meant to be assigned. | The same. | The same. | The same; think twice for a `current` release. |
| Assigned by period only | Likely in live use: students of those periods may see it. | Assign it to the classes those periods became. **Reversible.** | The same. | The same. | Refused if any student has work. |
| Carries another district | Ask the integrator first. | | | | |

The shortest path for line 22 is the backfill, before the demo record is written, then the report again: line 22 should then read 0 "with no district".

### The backfill (line 22's stamping), to read before saying yes

- It stamps **every** assignment that carries no district, not only those in no class. It cannot be told to do only some.
- Every write fires the assignment triggers on that assignment. The tool's own plan (`node scripts/backfill-district.mjs` with no arguments; `scripts/lib/districtBackfill.mjs:195-196`) says of this collection: "Has triggers that run on every write: run it outside class hours, after every other collection."
- It stops at the first assignment that names another district. If the listing shows any "carries ANOTHER district", those are settled first.
- It refuses unless stamping of new records is on, the district's own record is the only district record and says active (`scripts/backfill-district.mjs:18-23`). So it comes before the demo record in any status.
- **Its way back.** `scripts/undo-district-backfill.mjs` takes the district off the records a run stamped, each only while it is still exactly as the backfill left it. Its `--execute` refuses while stamping of new records is on (its header, `scripts/undo-district-backfill.mjs:15-16`), and the backfill refuses unless stamping is on. So there is no way back unless stamping (`stampNewWrites`) is first turned off, which is a release of its own. The undo's dry run is described as reading only.
- Its count, which reads only (`scripts/backfill-district.mjs:10-11`):
  `node scripts/backfill-district.mjs --count --project <project-id> --collection assignments --district <district-id>`
- Its write, whole (`scripts/backfill-district.mjs:18-20`):
  `node scripts/backfill-district.mjs --execute --project <project-id> --district <district-id> --collection assignments --operator "<your full name>" --out <new-directory> --i-understand-this-writes`
  with `[--batch-size <n>] [--pause-ms <ms>] [--browser-carries-district] [--resume]` as its header gives them.

### Deleting a student record (line 12), to read before saying yes

`scripts/purge-students.mjs` needs `--assume-current-district` for a student whose record carries no district, and refuses that flag once another district has a record (audit four's reading of the tool; not checked again here). So these deletions, too, come before the demo record.

## 4. Order

1. The prompt in section 2. It reads only.
2. The owner's yes, by number, for each kind that has records.
3. The writes, each with its own dry run first, by whoever the integrator names.
4. The readiness report again. Lines 12 and 19 read READY (none). Line 22 reads none without a district. All of steps 2 to 4 come before step 5: the backfill and the student deletion both refuse once another district has a record.
5. Only then is the demo district's record written. From that moment the operator tools that pass over the whole project need `--district` (see "An operator's run names one district" in this directory's README).
