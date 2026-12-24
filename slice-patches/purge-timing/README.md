# How the deletion's times are measured

`profile.mjs` writes made-up students into Google's emulator and runs the real batch deletion on them: first its dry run (the plan), then the deletion. Every call to the database is counted and made to wait a set time (75 ms in the figures). It never opens a real project.

**Two questions are answered by the harness and not by the emulator**, from the list of what it wrote. The set time is still waited, and the call still counted:

1. "Which collections lie under this record?"
2. "What is the name of everything under this record?" A deletion asks it for every record it deletes.

A real database reads one range of names for each. The emulator goes through everything it holds: with 284,619 records, 3 to 12 seconds each, so it and not the deletion was being timed. Everything else, every read and every write, is the emulator's.

**So the times are an ESTIMATE for a real database, not a measurement of one.** The rehearsal on the scratch copy is the measurement.

`INDEX=0` asks the emulator everything. To see that both ways leave the same records, counts and results, for 8 students:

```
bash slice-patches/purge-timing/run.sh same8 <checkout>
```

It ends with SAME or DIFFERENT. Run nothing else that uses ports 8302 and 9302 at the same time.

The check after a run (`--verify`), in a process of its own so that its memory is its own:

```
bash slice-patches/purge-timing/run.sh check <checkout> <students deleted> <students who stay> <wait in ms> <output>
```

It makes the plan and the run with the tool itself, then adds the students who stay, then times the check. For the check the harness also answers a third question, "What are the names in this collection?" (one wait for every 300 names).
