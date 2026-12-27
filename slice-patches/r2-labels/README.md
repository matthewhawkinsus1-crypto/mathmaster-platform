# A student with no teacher or no class, once a second district exists

**For before the demo district's record. Not part of R2.** The patch applies on the join of R2, the promoted rules and the after-release set, `97fac40a0`: only its line 6 of the switch order and the ledger file's lines around its six records differ from the one made on `ec09c8711ee4`. Audit ten took the version before it (`3150fde561db`) with changes; they are in this one, and it took this one's code (27 December), asking only for the six records back.

Its switch-ledger boxes are against that commit, so land it only once that join is on main: measured from the join the ledger is clean, measured from a main without it, it is not.

| File | sha256 |
|---|---|
| `patch-1-a-label-settles-a-student-with-no-teacher.patch` | `b180f6720fc8f3ababeb261c1eaa51c640e5282e92935c5628437c7efedf056a` |

## Why

With R2, a student whose class is set to "No teacher yet", or who is in no class, can sign in only while one district is known. Once the demo is active, setting a real class to "No teacher yet" would lock its students out.

## What it does

While a second district is known and the rules' flag (`platformFlags/districtTenancy`) reads `enforced: true`:

- **Class with no teacher:** its students are in the class's district.
- **Student in no class:** they are in the district on their own record, unless it names a teacher of another district.
- **Student in no class with no district on their record:** still refused.

With the flag off or missing, all of them are refused beside a second district, as in R2. A flag turned off counts at the next sign-in; a session already open goes on for up to a minute.

Still refused beside a second district, flag on or not: a student whose row and class name different teachers, or of whom only one names a teacher, and one whose class was deleted.

With one district known, nothing changes and the flag is not read.

A lesson in no class is not covered: it is still refused once a second district is known.

## Why the district on the record can be trusted then

No browser writes a class. Under the promoted rules (`8377353cda84`), a browser can write a student record's district only when it creates the record, and only as its own district. The record can name no class, or only one its creator teaches in that district. No update changes any of these. Tried on the emulator as a teacher and as an administrator.

**The flag vouches only for what is written after it.** Before it, a teacher's browser could create a record in no class carrying any district, or a record in another district's class that has no teacher.

## The safe order

1. **Before the flag goes on:** a person looks at each student readiness lines 12 and 19 count.
2. **Turn the flag on.** Its tool refuses while any student in no class names another district, whatever line 12's status.
3. **Before the second district's record is written:** read both lines again. They still count the records older than the flag as last written: in no class (line 12, NOT READY where one names another district), and in a class with no teacher (line 19).

"Older" is the database's own creation time. Writing the flag again counts more records, never fewer. A database restored from an export gives every record a new creation time, so read both lines before the flag goes on again there.
