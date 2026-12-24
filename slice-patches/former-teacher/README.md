# A former teacher keeps access to some of a student's records

Ten files, one stack, to be merged as one pull request. Nothing here is merged, released or live. **None of them is released without all of 1 to 4, 7 and 8.**

## The gate: before a second teacher account is ever added

**The complete fix must be live before a second teacher account is added:**

1. these ten files;
2. the database rules patch;
3. the browser-copy patch;
4. the change to records already stored (patch 6 is its tool), after a dry run with counts and the owner's own yes;
5. the owner's answer on archived classes, built.

Each merge, each release and each rules deploy needs the owner's yes of its own. Patches 1 to 4, 7 and 8 are released together, after the two database indexes they need.

## Apply in this order

Base: `main` `60a4f37aa6169f4d318b66ae6d9a402c39324525`. Check each with `sha256sum`, then `git apply --index`, then `git write-tree`.
This replaces every earlier cut. Since the last one, 1, 3, 3T, 4 and 5 are the same files; 2, 6 and 7 changed only in ledger records
and one line of the data map beside theirs, for #966. 8 and 9 were cut once more for the two things audit seven owed.

| # | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `FT-1-who-teaches-a-student-now.patch` | `20a33b16fd06d1bb571d6c26a4b32a8530968a9c61dd4f82380847d53b6e6174` | `6d7b03f44945d175f0c90a292b9a5848a32a4aa9` |
| 2 | `FT-2-a-change-of-teacher-finishes.patch` | `0350a0aec4cf3593638c66585b11082ae6bedc0f5a419088b84763d15e793236` | `70ecadecfca3644be7abc2a55f2a9118efb6c3b0` |
| 3 | `FT-3-the-server-asks-first.patch` | `7c4e65dc5bf60c4abf57de86429dc5ee83186dce4b7396f52b8d1cce9e9974dd` | `35662a8ab5209a86e4e3c5a84291450ab75f7e3b` |
| 3T | `FT-3T-a-test-goes-with-the-student.patch` | `1dc6d1a31d32afc30d26d561586533159e74d9ae4be6a8b7a5a2e9bce2cd00c2` | `a87079a87473745733e9a04b7f6031d02f2d8e0e` |
| 4 | `FT-4-records-that-name-a-class.patch` | `02227ab75202dd0b48426fdbe6686fdf33a19a848cb270d247dcc0363b6a5b30` | `09f2ec62a29afa947e967ebba6477f1a2960e6d5` |
| 5 | `FT-5-count-the-stored-records.patch` | `ad73056fd8dcedb5cf28f7d42b26ce0b189fce7f6c04832f2ebaf712404feabd` | `45371dfe36f987407eb34e76c5eb2164a439d66b` |
| 6 | `FT-6-put-stored-records-right.patch` | `bf7dceb22dfaf47cb3bb4195b2d008e3726f72408ef8c570e1cc6bb83f258c74` | `6606c3abd1ffcac7bbf75729cc4d5b396030162a` |
| 7 | `FT-7-what-the-audit-found.patch` | `13c0e0d81a70c1be5c73fb4b70919c824336fc6803b93252006b3a3c7ec4af2f` | `841265ff61fd620fde7b370b5f0c5be7f8466da3` |
| 8 | `FT-8-a-student-the-administrator-added.patch` | `ddbff4353d3c185e0433d71a4288cbf655283765b6ae5185e70396c83d33488f` | `48fa114d851f76c4f972f7bd0e741b2882b3320d` |
| 9 | `FT-9-records-for-one-pull-request.patch` | `0b6da0873576e58333da043c3034d4b6a66713576bcbaab96ec0053ff45ef5fd` | `687a044985b0ccaaabe8b0e3a8aef851f5da5a20` |

**Joined by hand:** in 3T, `updateTestCycleAvailability` in `functions/testCycleFunctions.js` keeps `main`'s refusal to open
a Test that is on hold beside the patch's own check of who the student's teacher is. Every other patch's code is the same as before the
move. In some patches a switch-ledger record file holds both sides' entries.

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
8. **A student the administrator added to a Test.** The Test's teacher keeps such a student only if they have never been the student's
   teacher, that day or since (the owner, 24 December 2026). One who had the student before that day, and to whose Test the administrator
   then adds them, does see them on that Test: that is the administrator's own decision. The job that moves a student's records remembers every teacher they have
   moved to since it began, so one who had them for a moment is known. A stored list that names the right teacher twice, or in capitals,
   is put right too. Deleting a student removes their waiting job, tested with #966.
9. **Records for one pull request.** Switch-ledger records only, no code and no test. With it the ledger exits 0 for the whole change
   from `main`. Patch by patch, it exits 0 for each of 1 to 8 against the one before it.

An archived class behaves exactly as today; the one place that would change is marked in the code.

## Checked

**On this cut:** each patch applies in order and gives the tree above; the ledger exits 0 for the whole change; lint 0; the **full platform
suite: 22,590 tests, 22,588 passed, 0 failed, 2 skipped**. The two emulator files of the last change, 30 tests, pass.

**The cut before it**, which differs only in how `commitRosterMove` is told the teacher and in one test, run by audit seven: integration
753, rules 481, student deletion 76, purge 49, account merge 15, callable boundaries 113, callable isolation 5, district jobs 15, Classroom
push 6, My Path 12, all passed. If `main` moves before the merge, the full run is done again.

Planted faults: 16, 25 and 34 on patches 1 to 3, 12 on patch 6, 19 on patch 7 and 16 on patch 8, all caught. Emulator and made-up people
only; no live data was read.

First load of the whole stack, as written / as downloaded, in bytes, before to after: sign-in 431,838 / 137,019 to 431,838 / 137,016;
student home 2,169,887 / 706,569 to 2,169,882 / 706,528; teacher home 2,518,584 / 821,140 to 2,518,625 / 821,101.

**Audit seven:** nothing owed on 1 to 7, 20 of 20 of its own planted faults caught. On 8 it owed two things, a failing guard test and a fault no
test caught; both are put right in this cut, which it has not read yet. This is not a take.
