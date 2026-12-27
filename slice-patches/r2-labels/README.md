# A student with no teacher or no class, once a second district exists

**For before the demo district's record. Not part of R2.** The patch applies on the R2 join, `83efa68ee8c0`, and is not yet audited.

| File | sha256 |
|---|---|
| `patch-1-a-label-settles-a-student-with-no-teacher.patch` | `1f0416736b97e8cfe44e6af999d6fb57b79737885d08ff4a0453d89cf35e0a55` |

## Why

With R2, a student whose class is set to "No teacher yet", or who is in no class, can sign in only while one district is known. Once the demo is active, setting a real class to "No teacher yet" would lock its students out.

## What it does

While a second district is known and the rules' flag (`platformFlags/districtTenancy`) reads `enforced: true`:

- **Class with no teacher:** its students are in the class's district.
- **Student in no class:** they are in the district on their own record, unless it names a teacher of another district.
- **Student in no class with no district on their record:** still refused.

With the flag off or missing, all of them are refused beside a second district, as in R2. With one district known, nothing changes and the flag is not read.

A lesson in no class is not covered: it is still refused once a second district is known.

## Why the district on the record can be trusted then

No browser writes a class. Under the promoted rules (`8377353cda84`), a browser can write a student record's district only when it creates the record, and only as its own district. The record can name no class, or only one its creator teaches in that district. No update changes any of these. Tried on the emulator as a teacher and as an administrator.

**The flag vouches only for what is written after it.** Before it, a teacher's browser could create a record in no class carrying any district.

## The safe order

1. **Before the flag goes on:** readiness line 12 names no student in no class with another district, and a person has looked at each one it counts.
2. **Turn the flag on.**
3. **Before the second district's record is written:** read line 12 again. It still counts the records in no class that are older than the flag as last written, and is NOT READY where one names another district.

"Older" is the database's own creation time. Writing the flag again counts more records, never fewer. A database restored from an export gives every record a new creation time, so read line 12 before the flag goes on again there.
