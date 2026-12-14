# A roster import for a second district: the design

**Date:** 2026-12-13. **By:** the connectors lane, for the lead, before anything is built (the break rehearsal's KG15, item 3: no tool imports a roster, and the administrator's own tools put a second district's people in the first).
**Status:** DESIGN ONLY. Nothing here is built.

## What the district hands over

The same two forms the `roster-file` connector already reads (`docs/plans/2026-12-10-rostering-and-gradebook-connectors.md`, 3.6), through the same reader, into the same snapshot (`functions/shared/rosterContract.mjs`, version 2):

1. **A bundle in the standard's layout** (OneRoster 1.1 or 1.2: `manifest.csv`, `orgs.csv`, `users.csv`, `classes.csv`, `enrollments.csv`, `academicSessions.csv`, `courses.csv`). It must be a **full** file: every list `bulk`. A change file is refused, because an import starts from nothing.
2. **The simple spreadsheet**, one row per student per class: the student's number, last and first name, class, teacher's email, and optionally the period, school and the student's Google email.

Beside it, from a person and never guessed: **a course map**, one line per outside course, naming a MathMaster course and level (3.3). An outside course with no line is refused.

## What it creates, in this order, each record carrying the district from its first write

| Order | What | From | How |
| --- | --- | --- | --- |
| 1 | Schools | `orgs` of type school, **optional** | As school records (`schools as records`, slice 1). A file with none: one school record made from the district's name (the lead, 2026-12-13); never required. |
| 2 | Teachers | users with role teacher, and a primary enrolment | A teacher directory entry, by email, with the district. |
| 3 | Classes | classes with one primary teacher | Name, course and level through the map, period, teacher of record, school, district. |
| 4 | Students | users with role student, each in exactly one class in scope | The roster row (`grades/{id}`): names, district number, class, district. The student directory and aliases are written as the platform's own creation path writes them. |
| 5 | Outside ids | every `sourcedId` | Entries in the outside-ids lookup (slice 1's store), so a later feed matches by id. |
| 6 | Sign-in | per student | **PIN students:** the import makes NO PIN and writes no PIN file (the owner, 2026-12-13: no list of students' PINs may exist as a file, an email or a shared-drive item). It creates the student with no credential, exactly as a student the teacher adds today: at the first sign-in the student types their student id and class code and chooses their own PIN, which is stored only as a salted hash that nobody can read back. The teacher hands out the class code and resets a PIN for their own classes, in the app. **Google students:** no account is made. The Google email is recorded, and the account links at the first sign-in (needs KG14's fix). |

Every write goes through the **server's own creation functions**, not documents written by hand. Today those functions take the district from the caller, and that is why the admin tools put district B's people in district A. So the first piece of work is theirs: each creation function takes the district **explicitly** and refuses a district it does not know. That is a change under `functions/`, its own commit, boxed in the switch ledger.

## Plan, run, receipt: as the purge

- **The plan:** reads the file, the map and the database, and writes nothing. On screen: counts only. In a new private `--out`: the named list of every record it would create, with its sha256, and the reasons for anything refused or held.
- **`--execute --plan <sha256>`:** only with the reviewed plan typed back, `--project` typed twice, the operator named, and the district's record present and **not yet active** (being set up). The database must be as the plan found it. A journal records each record created; `--resume` finishes a run that was cut off and never creates anything twice.
- **The receipt:** created counts, by collection, in the plan's own names. It equals the plan literally (the lesson of the purge's KG5), and it names nobody. The named list of what was created stays in `--out` (0600), for the undo.

## What it refuses (all before the first write)

- A district not in the program's own list, a district with no record, or an active one.
- **Anyone already in another district:** a student whose district number, outside id or Google email matches a student anywhere, or a teacher whose email is already a teacher anywhere. It never moves a person between districts. How staff reach a second district is the owner's decision 40, not a tool's.
- A student in more than one class in scope, or a class with no primary teacher or with several (the gap in 3.4: MathMaster holds one class per student and one teacher per class).
- Unreadable rows, a list promised but missing, an unmapped course, or two people with one number.

Nothing is dropped quietly: each refused or held record is a line in the plan.

## How it is undone

`--undo <receipt dir>`: a plan, then `--execute` with its sha256, as above. It removes exactly what the run created, and only what is unchanged since:
- **Students** through the deletion rule (`permanentlyDeleteStudents`), so whatever they did since goes too.
- **Classes and teacher entries** only if nothing was made under them. A class with an assignment, or a teacher with content, is listed and left.
- **Outside-id entries** with their students (there are no PINs to undo: the import makes none).

## What must come first (from KG14 and KG15)

1. KG14's fix points: a new teacher's and a new Google student's first sign-in.
2. `knownDistrictsFromRecords` on, so the second district is known.
3. `listClasses` scoped to the caller's district (the two-district rehearsal's 4a).
4. The creation functions taking the district explicitly (above).
5. **The deletion rule learning the outside-ids lookup before this tool writes the first entry.** The purge would otherwise leave those entries (KG3's condition 1).

## Proof before use

- An emulator suite with two districts: the import into B, the refusals (A's teacher, A's student number, a change file, an unmapped course), `--resume`, the undo, and A's records byte for byte after each.
- A step in the two-district rehearsal: B onboarded by the import, B's PIN student and teacher signing in to B, and nothing of A visible.

## Decided (the lead, 2026-12-13)

- ~~Should the PIN file go to the district's administrator, or to each teacher for their own classes?~~ **Answered by the owner, 2026-12-13: neither; no PIN file at all** (decision 71). Written into row 6 by the lead. What is left to build for it, later and not part of the import: a district administrator resetting any student's PIN in their district (no such role exists yet; today the teacher of the class and the root administrator can).
- Schools: optional in the file. A district with none in it gets one school record, made from the district's name (the lead, 2026-12-13).
- Not to be built until the lead says so.
