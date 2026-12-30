# Audit, track 18, third and fourth cuts: counts and clean-ups for readiness lines 12, 19 and 22

## Fourth cut: TAKE (30 December 2026)

`01-READINESS-COUNTS-FOURTH-CUT.patch`, sha256 `f2cd1acd2c07`, on `claude/lane-t17-shared-graders`. From the file on `ad2e1ba374aa`: tree `57c2cb29a0aa`, the lane's. No change is owed. **READY.** The lane's counts on that tree, by its own run: `tests/platform` 25,571, of which 25,569 pass, 0 fail and 2 are skipped, as on the base; `tests/tools` 2,165 of 2,165. The base has 25,565 and the patch adds six tests, none skipped and none removed, so the count is right. Not run: CI's `real-rules-browser` job, the other emulator suites, and CI's release checks, audits and builds.

- All three changes asked of the third cut (below) are made, and nothing else moved in the tools.
- The same 463 commands: private words on the screen in 2 cases, where the third cut had 66. Both are a warning I made Node print by hand, which no library here is known to do. After all failed reads, first writes and undos, every record was as before.
- **The lanes lead's ruling is met** in every use and every error I could make, but for that warning.
- The lane's emulator suite 34 of 34; the unit file, operator-tool files and `switchLedger.test.mjs` 47 of 47; none skipped. Ledger 0 in one step from `9c9f13f819e7`. Lint: no error.
- Three breaks of the new lines, all red: the count's handler taken away, the undo no longer saying records may be changed, and any code shown.
- One limit, which the lane names: an error while Node is still loading the scripts comes before the handler. No record has been read by then.

# The third cut

30 December 2026. Made by the auditor of track 15's exams, at the lanes lead's request. The lane's commit `d2e9394a0` on `claude/lane-t17-shared-graders`. Earlier cuts: `audit-t18.md` on `claude/lane-audit-t19`, and audit one's page.

## Verdict: TAKE WITH CHANGES (three)

`01-READINESS-COUNTS-THIRD-CUT.patch`, sha256 `25c9c8cb3989`. From the file on `ad2e1ba374aa`, tree `141c516f1dde`, the lane's. Every line read.

**The safety holds. The ruling on the screen is met in every ordinary use, and in every error a tool waits for but one. It is not met in every case.**

### Changes needed

1. **An error nobody waited for is printed raw.** The three tools catch what they wait for. An error thrown from a timer, or a promise a library left alone, goes past them, and Node prints its own words and where it came from. I made that happen in each tool: the student's id was on the screen in 45 of 54 tries. The other 9 threw nothing that names a record. No such error has been seen by itself; the ruling says any error path. Wanted: one handler for each tool (`process.on('uncaughtException', …)`) that says the same fixed sentence, and, for a run or an undo, whether records may already be changed.
2. **A code can be an id.** `forScreen` shows any code of one to three digits, or of an E and 2 to 14 capital letters. A student id such as `EMMA` or `123` has that shape. Wanted: a list of the codes by name, the database's 0 to 16 and the machine's own (`os.constants.errno`), and "none" for the rest. **No test holds this line:** with every code shown as it is, the emulator suite and the unit file stay green.
3. **The undo repeats a word from the file.** "That run was for project …" prints the project written in the receipt. Only a receipt someone has edited could hold anything else, so this is small: say that the project is not the run's, without repeating it.

I tried 1 and 2 on a private copy: 18 lines added. The same commands then showed a private word in 3 cases in place of 66: change 3, and a warning I made Node print by hand, which no library here is known to do.

### What was run

- **463 commands on the emulators,** in a project of my own and a network with no way out. Ten student ids of every shape: short, all digits, all letters, with a dash, a dot, an underscore, and an address. Nine shapes of error, at each place that reads or writes: the lists, single records, the accounts, every step of a write, the folder, the file and the receipt. After all failed reads, all failed first writes and all failed undos, every record was as before.
- **The ordinary uses,** with those ids: the counts, the dry runs with and without a list, a run, the undo's dry run and the undo. No id, name, address or title on any screen. The undo put every field back.
- **Read-only unless told:** without `--execute` nothing is written but the list a person asks for. The lane's tests of each missing flag, a wrong count, a wrong code and records that moved on pass here, and I read the lines they hold. Nothing in the repository runs these tools but their tests.
- **The lane's tests:** the whole district-readiness emulator suite 32 of 32; the unit file, the operator-tool files and `switchLedger.test.mjs` 46 of 46. None skipped.
- **My breaks:** eight. Seven red: an error's own words shown, the raw reason when a run stops, the list on the screen, a combined account changed, the last typed flag not asked for, a list together with a run, and a changed record written anyway. The eighth is in change 2.
- Switch ledger from `9c9f13f819e7` in one step: 0 on base and end. Lint: no error.

### Not run

The whole unit suite, CI's other suites and its browser jobs. Nothing was run against anything real.
