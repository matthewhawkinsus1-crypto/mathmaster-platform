# Schools as records

**Date:** 2026-12-10
**Status:** design, **decided by the lead, 2026-12-10** (S1, S2, S4 and S6 as below; the rest stands as recommended). **The first slice is built (2026-12-11, below): the collection's rules block, inventory entry and store, its switch OFF and nothing calling it.** No school record is written, no record carries a school. **Nothing in it changes what the current district sees.**

## Decided by the lead, 2026-12-10

| # | Decision | Reason | The option not taken, and its cost |
| --- | --- | --- | --- |
| S1 | `schools` is a **top-level collection of scope `district`**, stamped like any other; not under `districts/{id}` | The purge keeps `districts/{id}` and everything under it; a district's data should not need an exception to its deletion | Under the district's record: export and purge taught the new subcollection, and the purge's promise re-argued (about a day) |
| S2, S4 | **Field names `school` (class, student) and `schools` (teacher); ids opaque, `sch-` and 12 lowercase letters and digits** | Pairs with `district` (R9); an id that means nothing never has to change | The state's campus number as the id (an outside id as our key, one state's numbering in our data); `schoolId` (a name unlike its partner `district`) |
| S6 | **The stamping switch is not held for schools.** The decision log's "from the day stamping starts" is met in substance: every existing record needs a school pass anyway. **The school pass is its own run, after the district backfill, never folded into it, with its own go-ahead** | Holding stamping delays the owner's accepted step for a field nothing reads; folding the pass into the backfill changes a reviewed tool for a field nothing reads | Holding stamping: about four working days' delay to the first production step. Folding: half the trigger starts on `grades`, at the price of re-reviewing the backfill |
## Decided by the lead, 2026-12-11 (the first slice: the store, nothing calling it)

| # | Decision |
| --- | --- |
| S-Q1 | The store (`functions/lib/schoolStore.js`) reads one school, lists a district's, and creates one. **No rename and no close yet**: they come with their caller (a person or a roster, S3). |
| S-Q2 | **The caller brings the id**, made beforehand by `newSchoolId()` (`functions/shared/schools.mjs`: `sch-` and 12 characters, each drawn evenly from the 36). A create at an id already held is refused, so a dry run can show the id, the write use the same one, and a retried write never makes a second school. |
| S-Q3 | **A second school of the same district with the same non-empty state campus number is refused**, checked in the create's transaction. **The number is compared as text, exactly as given, and never interpreted**: no format, no state, no taking apart; the same digits written another way are another number. An empty number is never compared. Two districts may each hold the same number. |
| S-Q4 | A new school's checks, in the pure module: name required, at most 100 characters; short name optional, at most 20; the state campus number text, at most 20, may be empty, no format checked; grades a list with no repeats from the rostering standard's codes (1EdTech OneRoster's grade levels, from the CEDS option set), may be empty; nothing is trimmed or cleaned (a value that would need it is refused); always created `active`. |
| S-Q5 | **One audit line** (`adminAuditLog`, action `schoolCreated`) in the same transaction, through the stamp, naming the school's id and not its name. |
| S-Q6 | **`SCHOOL_SWITCHES = { records: false }`** in the store; off, read returns null, list returns nothing and create refuses, reading nothing. The readiness report lists it and `--expect records=…` judges it. It may follow `refuseInactiveDistrict` into `DISTRICT_TENANCY` later. |
| S-Q7 | **A school is a kind the outside-ids store may link to** (`school` → `schools`), with the same checks in the link's transaction (the school exists, carries a district, the same one), and **only while school records are on**: off, a link to a school is refused as a kind with no record, before anything is read (fails closed). |
| S-Q8 | **Not in the first slice:** the dry-run script that writes the current district's schools (the campus list and the go-ahead are the owner's), the `school` / `schools` fields on classes, students and teachers (S6 step 3), and any callable. |

**Where it lives:** `functions/shared/schools.mjs` (the checks), `functions/lib/schoolStore.js` (the store), `tests/rules/schoolsRules.test.mjs` (the rules block), `tests/platform/schools.test.mjs` and `tests/platform/schoolStore.test.mjs`, and the emulator suite `tests/integration/schools/` (`npm run test:schools:emulator`).

**Reads with:** the decision log Q6 ("no campus admin in version 1, but every class and student carries its school from the day stamping starts") and Q10, Q12 (ids are labels; no state in logic); the tenancy design section 2.1 (which first proposed schools under the district's record); the outside-ids design of the same date (`2026-12-10-outside-ids-lookup-design.md`), whose O1 argument applies here too; the connectors design section 3.3 (a roster's `orgs` of type `school`).

## The question

A district is made of schools. MathMaster today has no idea of a school at all: a class has a name, a course, a period and a teacher; a student has a class. The decision log asked that every class and student carry its school, so that a campus-level admin, campus reports and per-campus rostering can be added later without going back over old records. This design says where a school lives, what its id looks like, how a class and a student point at one, where the current district's list comes from, what happens to the records that exist today, and what must not be built yet.

## What exists today (checked 2026-12-10, at `2f46d89d`)

- **No field anywhere names a school.** A search of `functions/` and `src/` for `schoolId` finds nothing; "campus" appears only in the discipline tracker's wording.
- **A class** is `classes/{classId}`: `classId`, `name`, `course`, `courseLevel`, `period`, `teacherOfRecord` (an email), `status`.
- **A student** is `grades/{studentId}`: among much else, `classId`, `classPeriod` and `assignedTeacherEmail`, which are written together from the class by one function (`membershipFieldsFor` in `functions/shared/classModel.mjs`).
- **A teacher** is `teacherDirectory/{email}`.
- **The roster reader already reads schools:** a OneRoster bundle's `orgs.csv` rows of type `school` are in the snapshot, and the report counts them. Nothing is done with them.
- **The district's record** (`functions/shared/districtRecord.mjs`, not yet written to the database) has no schools.

## Decisions this design asks for

| # | Question | Recommendation |
| --- | --- | --- |
| S1 | Where a school lives | Its own top-level collection, `schools`, a district's |
| S2 | Its id | Opaque, made by the platform: `sch-` and 12 lowercase letters and digits |
| S3 | What a school record holds | Its name, short name, the state's campus number as a field, status, grade span |
| S4 | How a class and a student point at a school | One field, `school`, holding the school's id. A teacher gets `schools`, a list |
| S5 | Where the current district's list comes from | The owner says which campuses use MathMaster; names and numbers from the state's campus directory; later, from the roster |
| S6 | What happens to records that exist today | They get their school in the same pass that gives them their district, or one after it; a record with no school means "not yet known", never "no school" |
| S7 | What must not be built yet | Listed at the end: campus admins, campus filters, school pickers, school in sign-in, per-school settings |

---

## S1. Where a school lives

| | Option | For | Against |
| --- | --- | --- | --- |
| a | Under the district's record: `districts/{id}/schools/{schoolId}` (the tenancy design's first idea) | Reads naturally; a school is part of a district. | The purge keeps `districts/{id}` and everything under it, saying it "holds no student or teacher data"; a school list is not student data, but it is the district's, and a promise to delete a district's data should not need an exception. The export knows only `districts/settings` under the record and would need teaching. The record is the platform's to write (D7), and a roster sync would write here. |
| b | A list on the district's record (`schools: [{ id, name, … }]`) | One document; a district has a few to a few hundred schools, well under the document size limit. | Every school change rewrites the district's record, which also holds the switches and capabilities, the platform's most sensitive settings. A school cannot get an outside-id entry that points at a record of its own. |
| c | **Its own top-level collection `schools`, scope `district`, each record carrying `district`** (recommended) | Everything built for district collections works on it unchanged: the stamp, the export and purge walk, the server guard, the data map. A school is a record with an id that an outside-id entry can point at (`{ kind: 'school', id }`, a kind the outside-ids module already lists). | One more top-level name; one more rules block. |

**Recommendation: (c),** for the same reason as the outside-ids lookup: the place that looks tidiest is the one the deletion tool skips.

**Rules:** `match /schools/{schoolId} { allow read, write: if false; }` in version 1, with emulator cases, because **nothing in the browser needs to read a school yet** (S7). The first screen that shows a school's name adds its own read rule (a member of the same district may read), which needs the browser to carry its district (priorities item 10) and comes with the rules-enforcement work. Until then a screen that needs a school's name asks a callable. **Inventory:** `schools: 'district'`. **Data map note:** "The district's schools: each one's name, short name, the state's campus number and the grades it serves. No people."

## S2. The id

| | Option | For | Against |
| --- | --- | --- | --- |
| a | The state's campus number (Texas: nine digits) | Unique, already exists, recognisable to district staff. | It is an outside system's id used as our own key, which decision Q5 and the outside-ids rule forbid. It ties program data to one state's numbering (Q10). The state renumbers on mergers and splits; a new campus has no number until the state issues one. |
| b | A readable name (`desoto-hs`) | Readable in the console and in support. | Must be unique across the platform (strategy area 8: no id unique only inside one district), so it would need the district in it (`tx-desoto--desoto-hs`), which invites code to read meaning from the id. Campuses are renamed far more often than districts. |
| c | **Opaque, made by the platform: `sch-` and 12 lowercase letters and digits** (recommended) | Means nothing, never changes, unique across the platform, the same shape as new student ids (Q5). The campus number and the name are fields, correctable like any field. | Not readable by eye; every screen and report shows the school's name from its record. |

**Recommendation: (c).** Twelve characters is plenty for schools (36^12 is far beyond any number of campuses) and keeps a class or student record compact. The state's number is a field (S3), and a roster's id for the school is an entry in the outside-ids lookup, never the key.

## S3. What a school record holds

```
schools/sch-k3m9q2x7a1bz
  district            tx-desoto
  name                North Middle School     (a made-up example, as in the roster test fixtures)
  shortName           NMS                     what screens show where room is short
  stateCampusNumber   "…"                     text, as the state writes it; empty when unknown
  grades              ["06", "07", "08"]      the standard's grade codes; may be empty
  status              active | closed
  createdAt, createdBy
```

- **Closed, never deleted.** A school that closes keeps its record so old classes still say where they were taught.
- **No address, phone, principal or staff list.** Nothing MathMaster does needs them; a field is added the day a feature does (the connectors design's privacy position on roster fields, applied here).
- **`stateCampusNumber` is a field, not logic.** No code may read a state from it or take it apart (the same rule as the district id, Q12). Another state's number goes in the same field.

**Who writes a school:** the platform in version 1, by a dry-run-first script like the one for the district's record (`scripts/write-district-record.mjs`). Later, a roster apply step creates and renames schools from the roster's `orgs`, and a district admin may edit the name and short name (a policy-like fact, D7's second tier). No browser writes in version 1.

## S4. How a class, a student and a teacher point at a school

**The field is `school`,** holding the school's id. Not `schoolId`: the platform learned with `district` (R9) that a field name meaning one thing is worth more than matching a habit, and `district`/`school` read as a pair.

| Record | Field | Meaning | Written by |
| --- | --- | --- | --- |
| Class (`classes/{id}`) | `school` | Where the section is taught | `saveClass`, from the teacher's school when the teacher has one school; chosen by a person when the teacher has several |
| Student (`grades/{id}`) | `school` | The student's own campus: where they are enrolled | In version 1, copied from their class by `membershipFieldsFor`, the one function that already writes a student's class fields; later, from the roster's own statement of the student's school |
| Teacher (`teacherDirectory/{email}`) | `schools` | The campuses they teach at (a list: shared teachers exist) | `setTeacherAccess`; later, the roster |

**Why a student's school is its own field and not "their class's school":** they are different facts that are usually the same. A middle-school student taking Algebra I at the high school is enrolled at the middle school and taught at the high school. The standard keeps both (a class has a `schoolSourcedId`; a person has their roles at an org). Version 1 copies the class's school into the student's field because it has nothing better; the field is there for the day a roster says otherwise.

**When a student moves to a class at another school,** `membershipFieldsFor` rewrites `school` with `classId`, `classPeriod` and `assignedTeacherEmail` in the same write, as it does today for the three. Under memberships as records (the memberships design), a student in several classes keeps one `school`: their own campus, not a list.

**What reads `school` in version 1: nothing that changes behaviour.** No rule, no query, no screen. It is written and carried. That is the point of Q6: carry it now, use it later.

## S5. The current district's schools, and where the list comes from

**Which schools:** not known from the repository. The platform's records name teachers and classes, not campuses. Two facts are needed and only the owner has them: which of the district's campuses have teachers using MathMaster today, and which teacher teaches at which. (If it is one campus, everything below is one line.)

**Where names and numbers come from:** the state's public campus directory (in Texas, the Texas Education Agency's directory of districts and campuses), which gives each campus's official name and number. They are copied into the records by the script, with the source and the date in the script's report. **I have not looked them up for this design:** names and numbers are to be taken from the directory on the day, not from memory.

**Later, from the roster:** when the district sends a roster, its `orgs` of type `school` are matched to these records (by an outside-id entry made by a person, or by the state number if the roster carries it as the org's `identifier`), and the report says which campuses are in the roster and not in MathMaster.

**Only campuses with MathMaster users get a record.** A district has campuses that will never use a math platform (an early-childhood centre); a school record is made when it is needed. A roster may add the rest later.

## S6. What happens to the records that exist today

Every existing class and student has no `school`. Today that is every record.

| | Option | For | Against |
| --- | --- | --- | --- |
| a | **Hold the stamping switch until `school` is wired into the writers**, so new records carry it from the day stamping starts (Q6 read literally) | New records are complete from day one. | Delays the first production step the owner has already accepted (stamping, decision page item 11) for a field nothing reads. Existing records still need a pass. |
| b | **Stamp first; give every class and student its school in one pass afterwards** (recommended) | **Every record that exists today needs that pass whatever is chosen**, so records created between "stamping on" and "school wired in" add a few hundred records to a pass that already covers tens of thousands. No new kind of work. Stamping is not held up. | Q6's wording ("from the day stamping starts") is met in substance, not to the letter. |
| c | Never write it on old records; read "no school" as "the district's only school" | No pass at all. | A rule that is true only while a district has one campus, and silently wrong the day it has two. Code would have to remember the fallback forever. |

**Recommendation: (b),** in this order. **Decided by the lead, 2026-12-10:** (b), and the pass of step 4 is its own run after the district backfill of `classes` and `grades`, never folded into it, with its own go-ahead.

1. The `schools` collection, its rules, the inventory entry and the script, built and tested (no production write).
2. **The owner's go-ahead:** write the current district's school records (one per campus in use).
3. `membershipFieldsFor`, `saveClass` and `setTeacherAccess` write `school` (and `schools`) from then on, behind the stamping switch's own pattern: a switch, off as shipped.
4. **The owner's go-ahead:** one pass over `classes`, then `grades`, giving each its school. It is the backfill tool's shape (decisions B1 to B12: one collection per run, dry run first, a record that already has a different value stops the run), with one difference: the value comes from a mapping a person supplies (each class's school, from its teacher), not from "the one district". A class whose teacher teaches at two campuses is listed for a person, never guessed. A student takes their class's school; a student with no class is left without one and counted.
5. Until a record has it, **no `school` means "not yet known"**. Nothing may read it as "no school" or as "the main school".

**Cost of the pass:** one write per class and per student, the same order as the district backfill (a few dollars). The `grades` writes wake the same two triggers the district backfill measured; a field nothing reads changes nothing they do, and the same proof (the trigger test on a write that changes one inert field) is repeated for `school` before the pass. It could have been the same run as the district backfill of `classes` and `grades` (both fields in one write, halving the trigger starts); **the lead decided against that on 2026-12-10**, so the reviewed backfill is not changed for a field nothing reads.

## S7. What must NOT be built yet

| Not now | Why |
| --- | --- |
| **A campus admin role**, or any permission that depends on a school | Q6: not in version 1. A new kind of permission is the expensive part, and nobody has asked. |
| **Any rule or query that filters by `school`** | Authorization stays district, class and teacher. A school filter in a rule is the campus admin by another name. |
| **A school picker on any screen**, or a school's name on a teacher's or student's screen | Nothing visible changes for the current district. And a picker would read schools in the browser, which needs the read rule this design deliberately leaves out. |
| **`school` in the sign-in claims** | The tenancy design already put school membership on the directory, not the claim: it changes more often than the district and is not needed for isolation. |
| **Per-school settings** (bell schedule, calendar, grading periods) | Real in larger districts, but settings are moving to one per district first (priorities item 21). A school's settings are a layer on top of that, when a district asks. |
| **Reports by campus** | Wanted later by a district office; needs the field to be complete first (S6). |
| **Schools from a roster, automatically** | That is "applying a report", the owner's go-ahead (decision page item 30: report-only for now). |

## Costs

- **Build:** the collection, rules block with emulator cases, inventory and data-map entries, the record's checks and the dry-run script: about two days. Wiring `school` into the three writers behind a switch: a day, plus the four test shards (they are live functions). The pass over existing records: the backfill tool with a supplied mapping, about two days.
- **Running:** nothing measurable. A school is read when a class is saved.

## If this is declined

- **(a) of S1, under the district's record:** the export and purge must learn the new subcollection, and the purge's "keeps only a record that holds no student data" must be re-argued for a list of campuses. About a day.
- **(a) of S6, hold stamping:** the owner's accepted step waits for steps 1 to 3 above, about four working days.
- **Not carrying a school at all for now:** cheap today, and the decision log's reason stands: it is the one part of campus support that cannot be added later without going over every record. But that going-over is needed anyway (S6), so the real loss is small. The design would still recommend carrying it.

---

## Questions for the lead

**Answered by the lead on 2026-12-10** (see "Decided by the lead" at the top): 1 yes; 2 `school` / `schools`; 3 the reading is accepted, stamping is not held; 4 its own pass, after the district backfill, with its own go-ahead. Questions 5 and 6 were not answered and stay open, with the recommendations below.

1. **S1:** a top-level `schools` collection of scope `district`, not under `districts/{id}`, for the purge's reason. Agree?
2. **S4:** the field is `school` (a class's and a student's), `schools` (a teacher's), to pair with `district`. Agree, or keep the tenancy design's `schoolId`?
3. **S6:** Q6 says "from the day stamping starts". I recommend not holding the stamping switch for it, because existing records need the same pass anyway. Is that an acceptable reading of the decision, or should it go back to the owner?
4. **S6, step 4:** run the school pass as part of the district backfill of `classes` and `grades` (one write per record, both fields), or as its own pass after? One run halves the trigger starts on `grades`; two runs keep the backfill exactly as designed and reviewed (B1 to B12). I recommend **its own pass**, after the district backfill of those two collections, so the reviewed tool is not changed for a field nothing reads.
5. **A student's school:** version 1 copies it from the class. When memberships are records, a student in classes at two campuses keeps one `school`, their own campus. Agree that a student's school is never a list?
6. **The teacher's `schools` field lives on `teacherDirectory/{email}`**, a collection keyed by email. Adding a field is not keying anything new by email, so Q7 is kept. Confirm.

## What stays the owner's

- **Which campuses have MathMaster teachers today, and which teacher is at which.** Recommendation: a short list from the owner (campus and teacher), checked against the state's directory by whoever writes the records.
- **The go-ahead to write the school records,** and separately **the go-ahead for the pass over existing classes and students.** Recommendation: yes to both, after the district's record is written and stamping is on, in that order, each on its own day.
