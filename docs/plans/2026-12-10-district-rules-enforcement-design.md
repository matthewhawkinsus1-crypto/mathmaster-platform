# The database rules keep districts apart (priorities item 12): options and a recommendation

**Date:** 2026-12-10
**Status:** design. Nothing here is built. It is the last of the three enforcement layers and the only one that can **take access away** from a signed-in teacher or student on the day it is turned on, so it is the one to be most careful with.
**Reads with:** the tenancy design, section 3 and step 8 of section 6; priorities section 9; `tests/rules/districtStampRules.test.mjs`.

## The question

A browser talks to the database directly for much of what a teacher or student sees, and the only thing between a signed-in browser and a record is the rules file. Today the rules ask "is this a teacher?", "is this that student?". They must also ask "and is this record in that person's district?", for every record a browser can reach.

## The size of it, measured on 2026-12-10

| | |
| --- | --- |
| Rules file | 2,649 lines, 136 collection blocks, 84 helper functions |
| Permissions (`allow` lines) | 204, of which **123 already say "nobody"** (server-only collections) |
| Permissions that grant something, and so need the district check | **about 81** by `allow` line; counting read and write apart, the privacy lane's table (`2026-12-10-rules-permissions-sorted.md`, on its lane until merged) finds 252 permissions: 123 nobody, 24 owner-tied, 21 role-wide, 84 mixed. Only 7 role-wide reads are on district records, reached from **5 browser query sites** |
| Record reads a rule already makes to decide (`get`) | 49 (a rule may make only a limited number, and some are near it) |
| Rules that list exactly the keys a record may have | 31 uses; 4 on top-level records |
| Places the browser lists records / listens / writes | 51 queries, 43 listeners, 59 writes, in 60 files |

So this is about 81 permissions and about 50 browser queries, not "every rule".

## What makes it delicate

1. **A rule is not a filter.** Once a rule says "only your district's records", a browser query that does not itself ask for "my district's records" is refused outright, even if every record it would have returned is fine. So the browser must be asking the new way **before** the rule exists (item 10), and a browser tab left open from before would break. The platform already reloads stale tabs; the soak below is for the rest.
2. **A filtered query skips records with no stamp.** The day the browser asks for "my district's records", an unstamped record vanishes from a teacher's list. So the backfill must be complete, and the four collections the browser writes whole must be carrying the stamp, before the browser starts filtering.
3. **It cannot be run in a counting mode.** The server guard can count for weeks before it refuses. Rules either allow or refuse. The evidence has to come from elsewhere (below).

## A way to make the browser's part much smaller (to settle first when this is built)

Point 1 bites only where a rule lets someone **list** records by role alone ("any teacher may list the shared library"). Many list permissions are already tied to an owner: a student lists their own records, a teacher lists records that name them or their class. For those, the query is already narrowed to records that belong to one person or one class, and a person and a class belong to one district, so the browser does not have to ask by district as well, and no new database index is needed for them. The district check is still added to every **single-record** read and every write, where it costs the browser nothing.

So the first job of the build is to sort the 81 granting permissions into two piles: tied to an owner (the district follows from the owner) and open to a whole role (the district must be asked for and checked). Only the second pile changes a browser query, needs the browser to carry its district into the query, and can need an index. The browser already knows its district without any new download: it is on the sign-in (the claims design), which the app already reads. If the second pile is as small as it looks (the shared assignment library, the staff list, a few settings), item 10 shrinks from "every query" to a handful.

The owner-tied pile is safe only if nobody can write another district's person into a record's owner fields. Those fields are written by the server, or by rules that already pin them; the server guard and the "district is not being changed" check cover the rest. The generated matrix tests both piles the same way and does not care which pile a collection is in.

## Options for turning it on

| | A. A switch the rules read (**recommended**) | B. Two rules files, switched by a release | C. Lenient first: refuse a mismatch, allow a missing stamp |
| --- | --- | --- | --- |
| How | The rules hold both behaviours; a flag document chooses. This is the platform's own pattern (`platformFlags/assignmentReadScope`). | Today's rules and the strict rules are two files; turning it on is a rules deploy. | The check passes when the record or the sign-in has no district. Tightened later. |
| Going back | Seconds: flip the flag. | A redeploy: minutes, and open listeners can take longer to follow. | Not needed at first. |
| Cost | Each decision reads the flag: one more record read per request while the flag exists. | None. | None. |
| Weakness | Every permission is written twice (old behaviour or new) until the scaffolding is removed. | The slowest undo, on the one change that most needs a fast one. | Does not help lists at all (point 1 applies to it too), and a second district's users could read the first district's unstamped leftovers. Only useful for single-record reads. |

**Recommendation: A**, with the flag removed (and its extra read with it) once a full soak has passed. A fast undo on a school day is worth the temporary cost. C's one good idea is kept: single-record rules are written to fail closed on a missing district only in the strict branch.

## Options for writing the 81 permissions

| | 1. By hand, with a test that every permission names the district | 2. Generated from a table (**recommended, with 1's test**) |
| --- | --- | --- |
| How | Edit each permission; a coverage test fails on any that grants something without the district check. | The inventory already lists every collection and whose it is. A generator writes the isolation **tests** from it; the rules are still edited by hand, because each permission's own logic differs. |
| Risk | A reviewer's eye on 81 edits. | The same edits, but proven by a generated matrix nobody can forget to extend. |

The matrix is the real proof and is generated, not written: **for every collection in the inventory, a person of every kind from district B tries to read, list, create, change and delete a record of district A, and every one of those must be refused**; and the same people in district A must be able to do exactly what they can do today. A new collection is in the matrix the day it is in the inventory, and the inventory test already forces that.

## The design

1. **Three helper functions** carry the whole idea: the caller's district (empty means refuse), "this record is in the caller's district", and "the district on this record is not being changed". Every granting permission calls them.
2. **Create:** the new record's district must be the caller's. **Change:** the district must stay as it was. This closes the known gap (a teacher's browser can write `district` on a record today); the last test in `tests/rules/districtStampRules.test.mjs` fails that day, as intended, and is turned round.
3. **Records under a student's record** take their district from the student's record, which those rules already read to decide who the teacher is. No extra read, and no stamp on the child records.
4. **A student reaching their own record** needs no district check to be safe (their sign-in names one record), but gets one anyway so the test in the matrix has no exceptions.
5. **The administrator.** No identity in the rules reads every district, whichever way the owner answers Q4. An administrator is tied to one district at a time like anyone else.
6. **The four key-list rules** gain `district` as a permitted key, required to equal the caller's.
7. **The coverage test:** every `allow` that is not "nobody" must reach one of the three helpers, or be on a short reviewed list with its reason (the platform's own collections that every signed-in user reads).

## Order

| Step | Visible | Go-ahead |
| --- | --- | --- |
| 1. Before anything: the backfill is complete; every sign-in carries the district; the browser creates records with it and asks with it (item 10); the "records without a district" count has been zero for five school days | No | The owner's, for the backfill and the claims; none for the rest |
| 2. Write the rules with both behaviours behind `platformFlags/districtTenancy.enforced`; the generated matrix; the coverage test. Deploy with the flag **off** | No: with the flag off the rules decide exactly as today, and the existing rules tests prove that | The lead's; a rules deploy goes through the coordinator and the owner as every deploy does |
| 3. Rehearse: the full browser journeys (teacher and student, each kind of sign-in) against the emulator with the flag on and stamped records | No | None |
| 4. Turn the flag on outside school hours; sign in as each kind of person; watch refused requests through the first school day | No, if steps 1 to 3 held | **The owner's**: it is the one switch that can lock someone out. Undo is the same switch. |
| 5. After a soak: remove the flag and the old branch | No | The lead's |

## Where the evidence comes from, since rules cannot count

- **Before:** the generated matrix and the journeys in the emulator (steps 2 and 3).
- **Before:** the server guard's counting mode (the server-enforcement design) reports every unstamped record the server meets; zero there for a week is strong evidence the browser will meet none.
- **After:** refused requests are already counted by the platform's health reporting. A rise on the first morning is the signal to flip the flag back.

## Costs

- **Build:** two to three weeks: the 81 permissions, the generator, the matrix, the journeys with the flag on.
- **Running cost while the flag exists:** one extra record read per browser request that a rule decides. Removed in step 5.
- **Risk:** a legitimate request refused on the first morning. Limited by steps 1 to 3 and undone in seconds.

## What stays the owner's

Turning the flag on (step 4). Q4 shapes how a platform administrator **enters** a district (item 17); it does not change these rules, which never give anyone every district.
