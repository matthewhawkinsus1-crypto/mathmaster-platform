# A former teacher keeps access to some of a student's records

Three patches, the first part of the fix. Nothing here is merged, released or live.

## The gate: before a second teacher account is ever added

**The complete fix must be live before a second teacher account is added:**

1. these three patches;
2. patch 3T (a Test under way when a student changes teacher) and patch 4 (records that name a whole class);
3. the database rules patch;
4. the browser-copy patch;
5. the change to records already stored, after a dry run with counts and the owner's own yes;
6. the owner's answer on archived classes, built.

Each merge, each release and each rules deploy needs the owner's yes of its own. Patches 1 to 4 are released together.

## Apply in this order

Base: `main` `c9734b4b6bbe8f636b7e0d7e190248f4752cd60f`. Check each with `sha256sum`, then `git apply --index`, then `git write-tree`.

| # | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `FT-1-who-teaches-a-student-now.patch` | `458def4c574f5e0e1418f494a2c66ce2c8d094bc6158bba081934411d2c5a636` | `5b73118ef02180f5ad3ed147edfd4fcc8b655164` |
| 2 | `FT-2-a-change-of-teacher-finishes.patch` | `ed58ff19974b88858d2742bea4c986d8efee601aaba2699c353dd8987f053373` | `0caa5eaa82f6d0b514a2e39b9010661a5bf00d63` |
| 3 | `FT-3-the-server-asks-first.patch` | `7a83f3fa090d5f3f49bb1c5b3c05daca0c9e99f1728144c2ad07bf7f59b4c165` | `8829a2c339acfc34eba3185680f2913d5fbda625` |

On `main` 5083a3cd6, 1 and 2 apply as they are; 3 stops at one switch-ledger record and its code applies. The planted-fault counts of 1 and 2 came from an earlier, weaker script.

## What each one does

1. **One answer to "who teaches this student now".** One shared function gives the student's current teacher, and new records about a
   student name that teacher alone. Where a record was made is kept as history.
2. **A change of teacher finishes what it starts.** The student's records follow them to the new teacher. If that stops part-way, a
   scheduled job finishes it. A student in a class gets their teacher from the class.
3. **The server asks first.** Before a server call names a student, changes a record about them, or sends their grade or a message, it
   reads who teaches them now. The student's teacher now can close a reward request made in an earlier class, and it says which class.

An archived class behaves exactly as today; the one place that would change is marked in the code.

## Checked

| Patch | Platform suite | Integration suite | Planted faults caught |
| --- | --- | --- | --- |
| 1 | 22,178 passed, 0 failed | 701 | 16 |
| 2 | 22,233 passed, 0 failed, 2 skipped | 714 | 25 |
| 3 | 22,234 passed, 0 failed, 2 skipped | 725 | 34 of 34 |

On 3: lint 0, switch ledger 0, database rules tests 453. Emulator and made-up people only; no live data was read. First load on 3 is no
larger than that `main`. Not audited yet.
