# Audit of track 18's third cut: the counts and dry-run clean-ups for readiness lines 12, 19 and 22

By the auditor for track 3, asked by the lanes lead. 30 December 2026. **Read:** `claude/lane-t17-shared-graders` at `d2e9394a0`, `slice-patches/t18-readiness-counts-third-cut`. Patch sha256 `25c9c8cb3989`, base `ad2e1ba374aa`, tree `141c516f1dde` (rebuilt from the file, equal to the lane's).

**This cut is withdrawn.** The lane has cut a fourth, which it says has the change asked for below. Another auditor judges it, on the lanes lead's ruling; I have not read it.

## Verdict: TAKE WITH CHANGES, one small one

**An error's code must come from a fixed list, with a test.** The screen shows an error's code when it has the shape of one: up to three digits, capitals beginning with E, or `auth/` and small letters. Some ids have that shape, and when I let every code through, every test stayed green. No library in use puts an id in a code, and I found no real way to it: I had to forge the error. But the ruling is "in every case". Wanted: the names and numbers themselves in a list, anything else "none", and a test that fails without it.

**All else holds, and the changes earlier audits asked for are in.** No other error put an id, an address or a name on a screen. Nothing is written without `--execute` and everything typed with it.

## What was run, on the emulators and on made-up records only

Ids of twelve shapes: short, long, lettered, dashed, with a dot, with one and two underscores, an address, a first name, all capitals, three digits.

| What | Result |
| --- | --- |
| The count, the dry runs and their lists, with the reading failing in ten ways at each place it reads | 141 runs. Nothing in the database changed. An id was on the screen only in the 11 runs where I had forged it into the error's code |
| Runs with `--execute`, and undos, failing at each write, each reading before a write, the journal and the receipt | 60 cases, 160 commands. No id, address or name on any screen. Each stopped with code 1. The folder and its receipt were the owner's alone, and the database's own message was in the receipt wherever the receipt could still be written and the error had one |
| Breaks by my own hand | 22: 21 red. The green one is the change above. An unbroken copy was green |
| The tool's emulator file; its unit file with the `operatorTool*` files | all pass; 32 of 32, none skipped |
| Lint; switch ledger from the base in one step | 0; 0 |
| Private words, model names, skipped or loosened tests | none. Three operator tests gain the new tools' names |

**Not run by me:** the whole platform suite, `tests/tools` and the rest of the district-readiness suite on this cut (the lane still owes the first two), and CI's other jobs. Nothing was run against anything real.

**A note, not owed:** a run that stops leaves a student's record locked in the emulator for about a minute, because the command ends before the database is told to let go. Running it again at once may wait.
