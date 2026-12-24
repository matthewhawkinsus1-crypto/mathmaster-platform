# A former teacher keeps access to some of a student's records

Eight patches, one stack. Nothing here is merged, released or live. **None of them is released without all of 1 to 4 and 7.**

## The gate: before a second teacher account is ever added

**The complete fix must be live before a second teacher account is added:**

1. these eight patches;
2. the database rules patch;
3. the browser-copy patch;
4. the change to records already stored (patch 6 is its tool), after a dry run with counts and the owner's own yes;
5. the owner's answer on archived classes, built.

Each merge, each release and each rules deploy needs the owner's yes of its own. Patches 1 to 4 and 7 are released together.

## Apply in this order

Base: `main` `498674247c569b94e9da6727ccc016f237c7aba6`. Check each with `sha256sum`, then `git apply --index`, then `git write-tree`.
The cut of 1 to 3 published before this one, on an older `main`, is replaced.

| # | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `FT-1-who-teaches-a-student-now.patch` | `20a33b16fd06d1bb571d6c26a4b32a8530968a9c61dd4f82380847d53b6e6174` | `472bb85e6d1c54d51ad2abd1cb14257e617b5056` |
| 2 | `FT-2-a-change-of-teacher-finishes.patch` | `317e339e7d4b47e44dc77518426cacf6f602b612e346ef942ae05fa676a7a8f6` | `2e6286fefce71ffb2c82a8224084702bf0886f47` |
| 3 | `FT-3-the-server-asks-first.patch` | `7c4e65dc5bf60c4abf57de86429dc5ee83186dce4b7396f52b8d1cce9e9974dd` | `25057a2c311eafc5176d6678e5554a7215f83501` |
| 3T | `FT-3T-a-test-goes-with-the-student.patch` | `1dc6d1a31d32afc30d26d561586533159e74d9ae4be6a8b7a5a2e9bce2cd00c2` | `2d033b0c870dd75d90910c61fda7f00916461895` |
| 4 | `FT-4-records-that-name-a-class.patch` | `02227ab75202dd0b48426fdbe6686fdf33a19a848cb270d247dcc0363b6a5b30` | `ce99f5c921574cefecdf04a44325fb8920edb917` |
| 5 | `FT-5-count-the-stored-records.patch` | `ad73056fd8dcedb5cf28f7d42b26ce0b189fce7f6c04832f2ebaf712404feabd` | `71beada0df32aa32abbda57ae6bbc29b06eadb2c` |
| 6 | `FT-6-put-stored-records-right.patch` | `3785d817c4a14931d62389423312b2b5564b07bf5e44ae4e4ca369db26820592` | `31178559a1eda0187246cf7a07e3df87aa08847f` |
| 7 | `FT-7-what-the-audit-found.patch` | `43e5a87fd640eda65887a58c6a9321674dbf32f8e7d83571d9194468f6ab1377` | `be0d3e0d31a85c3f4bab31d46a4dbb91aaeee858` |

**Joined by hand for this `main`:** in 3T, `updateTestCycleAvailability` in `functions/testCycleFunctions.js` keeps `main`'s refusal to open
a Test that is on hold beside the patch's own check of who the student's teacher is. Every other patch's code is the same as before the
move. In four patches a switch-ledger record file holds both sides' entries.

## What each one does

1. **One answer to "who teaches this student now".** One shared function gives the student's current teacher, and new records about a
   student name that teacher alone. Where a record was made is kept as history.
2. **A change of teacher finishes what it starts.** The student's records follow them to the new teacher. If that stops part-way, a
   scheduled job finishes it. A student in a class gets their teacher from the class.
3. **The server asks first.** Before a server call names a student, changes a record about them, or sends their grade or a message, it
   reads who teaches them now. The student's teacher now can close a reward request made in an earlier class, and it says which class.
3T. **A Test goes with the student.** A Test under way when a student changes teacher is their teacher's now.
4. **Records that name a class.** Answers about a whole class or game name only the students the caller teaches now.
5. **A count of stored records.** Read only, numbers only.
6. **The tool that puts stored records right.** A dry run, then a named confirmation. Running it is the owner's own yes.
7. **What the audit found in 1 to 3.** The gaps audit seven found, with a test for each.

An archived class behaves exactly as today; the one place that would change is marked in the code.

## Checked

On this cut: each patch applies in order and gives the tree above; the switch ledger exits 0 on each. On the whole stack: lint 0; the 893 closest
platform tests and 66 closest emulator tests pass. **The full run on this cut is not done yet**; its numbers will be added here.

Planted faults, on the older `main`: 16, 25 and 34 on patches 1 to 3, 12 on patch 6 and 19 on patch 7, all caught. Emulator and made-up
people only; no live data was read.

**Audit seven on 1 to 3, as first published:** the design and code are sound, but not a take on their own; they need patch 7. The audit of this
cut has not been done.
