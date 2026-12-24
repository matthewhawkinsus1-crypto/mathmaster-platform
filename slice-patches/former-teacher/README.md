# A former teacher keeps access to some of a student's records

Eleven files, one stack, to be merged as one pull request. Nothing here is merged, released or live. **None of them is released without all of 1 to 4, 7 and 8.**

## The gate: before a second teacher account is ever added

**The complete fix must be live before a second teacher account is added:**

1. these eleven files;
2. the database rules patch;
3. the browser-copy patch;
4. the change to records already stored (patch 6 is its tool), after a dry run with counts and the owner's own yes;
5. the owner's answer on archived classes, built.

Each merge, each release and each rules deploy needs the owner's yes of its own. Patches 1 to 4, 7 and 8 are released together, after the two database indexes they need.

## Apply in this order

Base: `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`. Check each with `sha256sum`, then `git apply --index`, then `git write-tree`.
This replaces every earlier cut.

**What changed beyond the move to this `main`: one thing, in patch 4.** The list of answers waiting for the teacher after the close
(`reviewLateAnswers`, action `list`, in `functions/gradingFunctions.js`), new on `main`, names only students the caller teaches now. Its
test is the last lines of "only the class's own teacher sees or decides them" in `tests/integration/callableBoundaries/lateArrivals.test.mjs`.
Every other added or removed line in the ten files is the same as in the cut before; only the switch-ledger records were joined again.

| # | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `FT-1-who-teaches-a-student-now.patch` | `80ab07568499a373d5b0ab7a779392e991abe5ed53f489c69fa0176937c1eb5c` | `39ab78b584532f83a40e1965738d914e41914d9f` |
| 2 | `FT-2-a-change-of-teacher-finishes.patch` | `3a1f2c58118f40bbce5c10c284ff5daec438b6d8ad32ab10935459d6da596c97` | `27ff325c8e612e9f98f78056b2370a48b1ebcd12` |
| 3 | `FT-3-the-server-asks-first.patch` | `e94a3598cbc8af9c7fd343870ccb025869b3e42ce7673dc3996b0186afe92aaa` | `a62ec3b8665079a00b1500654653989369e60510` |
| 3T | `FT-3T-a-test-goes-with-the-student.patch` | `35548d79039e151e4b9b684e5dc9b70317468546adf1e1ba589e76d77111cbc0` | `b30073d290a907f0b1e462f178a35474971b5909` |
| 4 | `FT-4-records-that-name-a-class.patch` | `616da53a8c92ed67a124d44c9efe4fe3d0918657ba5a39d636ef88ac5671357e` | `e92b9bcf21475be0e9957c997b135576766abc4f` |
| 5 | `FT-5-count-the-stored-records.patch` | `f393a655b5bdf63be1054b197f96c2ccbdc91d58f5085aba9816491339767066` | `ebd149be0364dd9875b9841f76ccaf3807096611` |
| 6 | `FT-6-put-stored-records-right.patch` | `d6dbbc45d7e8b59cb08c25cb3d034d83f4ab1366f92af0e392f34df4ac8db667` | `48801c22871460b354b5b2129bd509f8f9494e5f` |
| 7 | `FT-7-what-the-audit-found.patch` | `60f1372737d86996deadd49638b47a222104a53008ed729b8de28ee6f817b9d6` | `baa6f41d886813516c58eb85cf5f787f312313d9` |
| 8 | `FT-8-a-student-the-administrator-added.patch` | `ad0411f3805e3277733531838dc262e8131a8a61bb7130ff9ccf5fd5e378a139` | `bb828af1758d5c137c249500fe9edb0245341c30` |
| 9 | `FT-9-records-for-one-pull-request.patch` | `4197b3a38577f1d1e84746316ea44beb0b4e10b8068c8997e88c747b1518951f` | `b679dce0442ea0dcedff12937fe07627dc487624` |
| 10 | `FT-10-the-rewards-check-loads-again.patch` | `4cad6816ca86241cf4d9d3c0d0184fd16be41e322b45017aeea2f19436e87670` | `eaa5bac82b590d124265a54f9bf013c97a16ef5a` |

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
10. **The class rewards browser check loads again.** One line, test support only. The check swaps the rewards client for a stand-in that
   lists the real functions by name; patch 3 added one and the stand-in did not have it, so the page did not load. The app itself was
   never affected.

An archived class behaves exactly as today; the one place that would change is marked in the code.

## Checked

**File 10:** `npm run test:class-rewards-browser`, three runs each: files 1 to 9, failed all three before the first check; `main`
`96734c77e` alone, 22 of 22 checks each time; files 1 to 10, 22 of 22 each time; files 1 to 10 on `main` `96734c77e` (tree
`30f9900ef0a8ba61d772e70515a282bdb4dc449c`), 22 of 22 each time. Every other stand-in in the browser checks was compared with `main`: no
other name is missing. Lint 0, ledger 0. The runs below were made before file 10.

**On files 1 to 9:** each patch applies in order and gives the tree above; the ledger exits 0 for the whole change; lint 0; the **full platform
suite: 22,930 tests, 22,928 passed, 0 failed, 2 skipped**. Emulator suites, all passed: integration 753, rules 481, student deletion 76,
purge 49, account merge 15, callable boundaries 132, callable isolation 5, district jobs 15, Classroom push 6, My Path 36.

**On `main` as it will be:** #988's head `9e2fbd236634` joined with `main` `45f9341d7` (after #928 and #954), tree
`e27e203183803cd03c9e0d183449ab699053570f`: full platform suite 23,035 tests, 23,033 passed, 0 failed, 2 skipped; the class rewards
browser check 22 of 22, three times; lint 0; switch ledger 0. The emulator suites were not run again here. If `main` moves again before the merge, the full run is done again.

Planted faults: 16, 25 and 34 on patches 1 to 3, 12 on patch 6, 19 on patch 7 and 16 on patch 8, and 1 on the late-answers list, all caught. Emulator and made-up people
only; no live data was read.

First load of the whole stack, as written / as downloaded, in bytes, before to after: sign-in 431,876 / 137,039 to 431,876 / 137,039;
student home 2,170,790 / 707,027 to 2,170,785 / 707,007; teacher home 2,519,860 / 821,721 to 2,519,901 / 821,724.

**Audit seven:** file 10, take, nothing owed (it also compared all 39 stand-ins). Files 1 to 9: take, all ten, as one pull request, nothing owed. Its own full platform run on this cut: 22,930 tests, 22,928 passed,
0 failed, 2 skipped; ten server suites, 1,568 passed, 0 failed. Pull request #988.

## After the merge: one test

Files 1 to 10 are on `main` with #988 (24 December 2026, the owner's Q470). Not released.

`FT-11-a-student-the-test-was-never-given-to.patch`, sha256 `d1fb328b64ea88a87c4de32a3d152a07d274d61cc649b75010848a8977c8fb91`, tests only, on `main` after #990 and #991
(`970b418ca9c1e8f68db674cd800a79b8313aa440`), tree after it `2fcb2aa4c0b1baabe811eb9cb9d2a41bef0636a1`. It also applies as it is on `main` today and after
polish set A, #961 and #974.

`teacherForStudentTest` refuses a student the Test was never given to; #988 took out an assertion on the older check and nothing took its
place. The test calls all five callables that use it (six calls: `updateTestCycleAvailability` has two actions for one student), as the
Test's teacher and as the administrator, for a student that teacher teaches now. Each is refused with that message and nothing is written.
The same calls go through for a student of the Test's class. Emulator: 15 of 15 in `studentMovedTest.test.mjs`. With the check turned off:
the new test fails, for each of the six calls alone too, and the other 14 pass. With only the administrator let past it: fails.
