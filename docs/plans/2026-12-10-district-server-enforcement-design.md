# The server keeps districts apart (priorities item 11): options and a recommendation

**Date:** 2026-12-10
**Status:** design. Nothing here is built. Decide before building: this is the largest single piece of the district work and the most expensive to get wrong.
**Reads with:** the tenancy design sections 2.2 and 6 (steps 6 and 7); `functions/shared/districtScope.mjs` (built, used by nothing); decision R6.

## The question

The server's code reaches the database with full rights: the database rules do not apply to it. So the server itself must make sure a request from one district never reads or changes another district's record. How is that made true for all of the server's code, including code written next year by someone who has never read this page?

## The size of it, measured on 2026-12-10

| | |
| --- | --- |
| Functions a browser can call | 244 |
| Places the code picks up the database | 272 |
| Places it names a district's collection directly | about 850, in 52 files |
| Transactions | 155 |
| Batched reads (`getAll`) / batched writes | 87 / 29 |
| Queries across every subcollection of one name | 1 |
| Scheduled jobs | 14 |

## Three ways to do it

### A. Rewrite every place the code reaches a district's data (the original plan)

Each of the 850 places is changed to go through `districtScope`: queries are filtered by district, each record loaded by id is checked.

- **For:** explicit; anyone reading a function sees the check. No cleverness.
- **Against:** 850 hand edits in 52 files that other work is changing every day. A missed place is silent: it must be caught by a count that "may only go down" reaching zero, and new code can still reach the database directly unless a test forbids it file by file. Filtering every query by district needs a new database index for every query that also sorts or ranges, and nobody has counted those (the tenancy design's unverified point 2). About a month of work, and most of the risk is in the editing, not in the idea.

### B. Hand each function a database that is already tied to the caller's district

A wrapper object with the same methods as the real database. The 272 places that pick up the database pick up the wrapper instead; the 850 places below them do not change.

- **For:** far fewer edits; the check is in one place.
- **Against:** the wrapper must imitate the whole database library faithfully (references, queries, transactions, batches), and anything that slips a real reference past it is unchecked. Still 272 edits, and still possible to forget one in new code.

### C. A guard underneath the database library, and a note of whose request is running (**recommended**)

One module, loaded once, sits under the database library's own read and write methods. Every function is started through one wrapper that notes the caller's district for the duration of that request (Node's `AsyncLocalStorage`, made for this). Whenever any code reads or writes a record of a district's collection, the guard sees the record's path and its `district` and compares it with the request's.

- **For:** no call site changes at all. Nothing can be forgotten, now or later: code that reaches the database is under the guard whether or not its author knew. It can run for weeks in a mode that only counts, and that count is the real evidence for turning enforcement on. It needs **no new index**, because it checks the records a query returned instead of changing the query.
- **Against:** it attaches to the library's methods, which is unusual and must be held by tests that run against the real library in the emulator, re-run whenever the library is upgraded. A reader of one function does not see the check. A guard that throws by mistake would break a request, so in counting mode it is written to never throw.
- **Checked on 2026-12-10 (a throwaway trial in the emulator, not committed):** with the guard attached to five read methods and the write methods, every single read, query result, transaction read, batched read, update, batched write and delete was seen with its path and its district; two requests running at the same moment were kept apart; nothing was seen outside a request.

## Recommendation

**C as the net, in counting mode first; A's `districtScope` only where a query must be filtered.**

1. **The net (C).** It answers, for every function by name: how many records it read that were the caller's district, another's, or unstamped; how many it wrote without having read them first; how many records under a parent it reached without the parent having been checked. In counting mode this changes nothing a user sees and writes nothing to the database (it writes one summary line per request to the server log, only when there is something to report). **The summary names collections and counts, never a record's id:** record ids here are student ids, and the server log is not a place for them. **Until records are stamped, every request has unstamped records to report,** so the guard is attached after stamping is on and the first collections are backfilled, or it reports a sample of requests; attaching it earlier would only fill the log.
2. **Scans are filtered explicitly (A, for a handful of places).** A scheduled job or an administrator's list that walks a whole collection must ask for one district's records, not read everyone's and throw. These are the places `districtScope.query` was built for. There are few (the 14 scheduled jobs and the roster scans the strategy document already lists), and a filter on district alone needs no new index. Scheduled jobs run once per district from the list of districts.
3. **Enforcement** is the same guard told to refuse instead of count, turned on per function family behind `DISTRICT_TENANCY`, after the count has been clean for a full school day.

Decision R6 (the count of direct database calls becomes "may only go down") is replaced under this recommendation: the 850 places stay as they are, and the number that must be zero is the net's count of records that were not the caller's.

## What the guard does in each case (enforcing)

| The code does | The guard |
| --- | --- |
| Reads a record of a district's collection by id | Refuses if it carries another district, or none. A record that does not exist is let through as "not there". |
| Runs a query | Checks every record that came back; one of another district refuses the request. (Not filtered: a function that legitimately spans a class or a teacher never sees another district's record anyway; one that does is a bug and should fail loudly.) |
| Reads a record under a parent (a student's answer detail under the student's record) | Needs the parent to have been checked in this request. If it was not, the guard reads the parent once and remembers. Counting mode says how often that extra read happens before anything depends on it. |
| Creates a record | Already stamped (item 7). The guard confirms the stamp is the caller's district. |
| Changes or deletes a record it has read in this request | Allowed. |
| Changes or deletes a record it has **not** read (a blind write by id) | The guard reads it first, once. Counting mode says how many of these there are; the busy ones get an explicit read in code. |
| Touches a platform collection, a fixed-name document, or a district's own record | Not the guard's: platform collections are for everyone; the district record is read by id through one function. |
| Runs with no caller (a trigger, a scheduled job) | A trigger takes the district from the record that woke it. A scheduled job names the district it is working on. A request with no district at all is refused before it reaches the database. |

## What it does not cover (each needs its own line of work)

- **Sign-in accounts** looked up by id or email (the account list is not the database). The record checks cover the cases that matter, because every account maps to a roster or staff record; the account-list script in the claims design covers the rest.
- **Calls to outside systems** (the gradebook, Google Classroom, the AI service). Per-district credentials are the connectors' job.
- **Platform staff entering a district** (owner's decision Q4): the guard treats a platform administrator like anyone else, tied to one district at a time. How they enter one is item 17.

## Order

| Step | Visible | Writes | Go-ahead |
| --- | --- | --- | --- |
| 1. The guard, counting only, with emulator tests against the real library; every function started through the one wrapper | No | No | The lead's. It is a change to how every function starts, so it ships alone and is watched for a day. |
| 2. Read the counts for a school day. Fix what they show (unstamped records mean the backfill is not done; another district's cannot happen with one district) | No | No | None |
| 3. Filter the scans; scheduled jobs per district | No | No | None |
| 4. Enforce, one function family at a time, each behind its switch | No | No | The lead's, after the backfill and the claims are complete and the count is zero |
| 5. A made-up second district proves it (item 22) | No | Test records | None for a made-up district |

Step 1 can be built now: it needs neither the backfill nor the claims. Steps 2 onward read better once records are stamped.

## Costs

- **Build:** the guard and its tests, about a week. The wrapper around every function's start is mechanical (a lane can do it once the guard exists). Against about a month for A.
- **Running cost:** counting adds no database reads. Enforcing adds one read for each blind write and each unchecked parent; the counting period gives the number before the choice is made.
- **Speed:** a comparison per record read. Not measurable beside a database call.
- **Risk carried:** dependence on the database library's method names. Held by emulator tests; the library version is pinned in `functions/package.json` and an upgrade re-runs them.

## If this recommendation is declined

A still works and `districtScope` is already built for it. The first change would be the "may only go down" limit of decision R6, then a module at a time, smallest first. Nothing built for C would be wasted: the counting guard is the best available check that A's rewrite missed nothing.
