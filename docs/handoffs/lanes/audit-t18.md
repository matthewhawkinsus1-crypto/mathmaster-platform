# Audit, track 18: read-only counts and dry-run clean-ups for readiness lines 12, 19 and 22

By track 19's auditor, on the lanes lead's word (track 18's own auditor could not be started). On this branch for the same reason.

## Piece 1, first cut: TAKE WITH CHANGES (30 December 2026)

Lane commit `cd0ac4ff7992`; patch `01-READINESS-COUNTS.patch`, sha256 `673eaaaca09259e779e685bfbd0f87074d3248c7f6d8c49ed2779adc04aa2bbc` (checked). Applied from the file on `ad2e1ba374aa` (tree `e0e6a530627c`): tree `a280bb730800ef2e3d81916969d248221bfd6227`, the lane's. 13 files, every line read.

**The safety holds.** The count cannot write. The clean-up and the undo write nothing unless a person types `--execute` with the project twice, the count, the code, their name, a new folder and `--i-understand-this-writes`. Nothing in the repository runs them but their tests. The counts are right.

### Changes needed

1. **Student numbers are on the screen.** For lines 12 and 19 the clean-up's dry run prints one line for each student, by number, and so does the undo's. This track's brief says nothing private is printed, and the owner is asked to send back what the screen shows. The page warns about it for the clean-up and **not at all for the undo**. Wanted: counts and code only on the screen, and the list written to a private folder when it is asked for. If the lanes lead rules that the list may stay, the undo's own screen and the page's "To take it back" need the same warning.
2. **Line 19 would change a combined account.** Line 12 leaves an account that was combined into another one to a person; line 19 does not look. On the emulator, a combined account still in a class was given that class's teacher, whose list of students is asked for by that field alone. Rare, since combining takes the account out of its class, but it should be a person's, as in line 12.
3. **One count says something untrue.** `made-before-any-other-district` reads "no teacher is named", but an old assignment naming a teacher with no staff record is counted there too (seen on the emulator). Say that no teacher it names is known.
4. **Two tests are missing, both for the undo.** Each of these was taken out by hand and every test stayed green: the undo leaving a student whose own move is under way, and the queued job keeping the teachers an earlier job already listed.

**The lanes lead's ruling on 1 (16:49 UTC):** no student numbers on the screen in any dry run or the undo; counts and code only. The list goes only to a private folder outside the repository, when asked for with a flag of its own, readable by the owner only, with a warning on the owner's page for the list and for the undo.

**Asked by the lanes lead: can the server's follow-up job start from a dry run? No.** The job is a record in `accessMoves`, and the server works only on records it finds there. The tools write one in two places only, inside the transactions that change or put back a student's record (`applyOne`, `undoOne`), and those are reached only past `--execute` and its checks. The tools never call the job's own code. On the emulator, after every dry run and every refusal, no such record had been made and the traced calls were reads only.

### Notes, not owed

- While a run is writing, each record and its class are read again, but not the staff records or the other classes of the same period. A long run could miss a class opened meanwhile. The page already says to run it outside class hours.
- For line 19's "names a different teacher", the student keeps the My Path recommendation they have, where a move made in the app clears it. It is right for something that must be undone; the owner's page could say so.

### What was run

- **My own records on the emulators, in a project of my own:** 18 students and 10 assignments of another shape than the lane's. The counts of lines 12 and 22 were as I had planned them before the run. Line 19's 7 are the 7 records I made to disagree with their class.
- The count and the three dry runs, traced: `BatchGetDocuments` and `RunQuery` only, both reads.
- 28 sets of arguments with a piece missing or unknown: each exit 2. Another project, count or code, line 19's code given to line 22, a folder inside the repository, a folder already there: each refused. After all of these, every document with its times, and every account, was as before, and no folder was made.
- With everything typed, for each line: exactly the listed records changed, with the server's job for each student and nothing else. No address or student number was on that screen. The undo's dry run changed nothing; the undo put back every field, and touched only those records and jobs.
- The lane's emulator suite: 26 of 26. Its unit file with the four `operatorTool*` files: 32 of 32. No skip in either. Lint 0. Switch ledger against the base: 0.
- **31 breaks by my own hand: 28 red, 3 green.** Two are change 4. The third, a looser mode on the journal file, changes nothing: the command makes everything it writes private first. An unbroken copy was green.
- No test was skipped or loosened. Three existing operator tests gain the new tools' names.

### What was not run

- The whole platform suite and the tools tests on this patch (the lane reports 25,570 with 0 failed and 2 skipped, and 2,165 of 2,165), and the other emulator suites.
- The server's own job was seen queued, not run.
- Sealed rig, build comparison and first load: nothing under `src/`, `functions/` or `public/` is changed.
- Nothing was run against anything real.
