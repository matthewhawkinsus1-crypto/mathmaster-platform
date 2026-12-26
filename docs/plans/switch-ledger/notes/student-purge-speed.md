# The student purge in less time: why each box

On top of `student-deletion-leftovers`. Every hunk is (d): no switch is involved, and only a permanent deletion and the check after a purge run this code.

The cause: one student after another, one document after another, each waiting for the database. The scratch rehearsal's plan took over 13 hours and its run over 22.

- **`functions/lib/severalAtOnce.js` (new)**: `severalAtOnce` runs work for many items, a few at a time; a failure starts nothing new, waits for what has started, and is thrown. `newGate` bounds single calls however deep they lie.
- **`functions/lib/dryRunWrites.js`**: a batch's dry runs write nothing between them, so what the students share is read once for all of them (`readOnce`). A real run never uses it: it reads the database as it is. A read that failed is not remembered.
- **`functions/lib/studentLiveChallengeErasure.js`**: several games at a time. Inside a game the order is as before: what the class saw, then the match's own records, then what ties a key to a student, so a stopped run is still finished by running it again. A document several students are in is rewritten once, in one transaction, for them all.
- **The other files**: documents of one kind, each on its own, several at a time. Where one kind must go before another, it still does.

What does not change: which documents are deleted and rewritten, what each says afterwards, and every count. Counts and lists are now said in a fixed order, because the order things finish in is no longer fixed.

Held by:

- `tests/integration/studentPurge` 46d: an id in a field that holds ids is still a FAIL of the check, in a list and in the owner's own row.
- `tests/integration/studentDeletion`, "a status list that keeps district numbers as numbers …": read in groups, a list of numbers is still kept as numbers.
- `tests/integration/studentDeletion`, "games with several private rounds …": the student leaves every one of them, whether or not the game had a result. "A deletion that failed after its audit entry …" also holds that the deletion's own entry is not counted as one of the student's.
- `tests/integration/studentDeletion`, "a permanent deletion of a student who used everything …": the answer and the audit entry name every collection cleared by the student's id, with the number that went.
- `tests/platform/liveChallengeRewards.test.mjs`: one rewards job that fails is thrown, once the others under way are written.
- `tests/platform/studentDeletionAtOnce.test.mjs`: the limits, what a failure does, what a dry run remembers, that a collection longer than one page is remembered page by page, and that the check after a purge looks at every record of a collection longer than one of its groups.
- Five platform test files read the deletion's source text, and follow its new wording: `liveChallengeStudentDeletion`, `preproductionReset`, `studentAssignmentOverrides`, `adminAuthority`, `deletedStudentResidue`. The order each one holds is the same (shared entries before the student's own records; award keys, then transactions, then accounts; the roster row last). Two now also hold that each step is waited for before the next.

## Measured

Made-up students in the emulator. **The times are an ESTIMATE for a real database, not a measurement of one**; the rehearsal on a scratch copy of the real database is the measurement. Two limits:

- Every call waits the same 75 ms. A real database's limits, its large reads, its retries, and many calls wanting the same document are not in it.
- Two questions ("which collections lie under this record?" and "what are the names of everything under it?") are answered from what was seeded, still waited for and still counted, because the emulator goes through all it holds for each. So a timing run can never show that nothing is left behind. The deletion and purge suites show that, and they ask the emulator itself.

- **Same result.** 40 students, 24,939 records, with and without this change: what was deleted, what was rewritten, every count, and each of the 2,406 records left are byte for byte the same. In both, the plan's counts are the run's.
- **Calls to the database, 40 students.** Plan: 140,565 before, 108,623 after. Run: 130,401 before, 101,207 after. Fewer calls is the smaller part; the larger is that they no longer wait for one another.
- **The rewards jobs, one transaction each** (`student-deletion-leftovers.md` says why): 40 students, 280 jobs, about 2 seconds of the run. In the plan for 200 students, 3,000 calls and 67 of 4,366 seconds, under 2 parts in 100.
- **200 students, 284,619 records, alone, 75 ms added to each call.** The plan: 4,092 seconds (68 minutes) and 848,433 calls, 737 MB of memory at most. The run's time is in the pull request's text: it is measured after this note. Without this change, on the scratch copy of the real database: the plan 13 h 40, the run 22 h 31.
