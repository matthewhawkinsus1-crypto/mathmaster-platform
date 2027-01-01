# A teacher's spent link counter goes, and an operator can clear one named counter

Asked by the integrator on 1 January 2027, after the launch-list lane found
the case. For after Monday's release; the owner's yes by number before it
merges. Not audited yet.

## The fault

A guess counter that can hold a district's deletion.

## Cut 3, on Monday's candidate, after audit four (TAKE WITH CHANGES on cut 1)

`a-teachers-link-counter-goes-3.patch`, sha256
`2d2aa142bd56a469a8bd36326366a68def8b5ffe91cc0182932914d72843c97e`, 78,004 bytes.
Base: the candidate, tree `7f01064137d2`. Tree after: `c81653bc24ec8ef2a99ec10fefe72780e461cf27`.
Take this one; cuts 1 and 2 are kept for the record.

What the audit asked, and what changed:

1. The operator could not learn the counter's name. The export's script now
   prints it on the operator's screen when such a counter holds the export;
   it goes in no file of the export (held by a test that reads every file).
2. The two call sites were held by a reading of the source. They are now run:
   the real sign-in and teacher-access functions over a stand-in database
   (`tests/platform/spentGuessCounter.test.mjs`) and against the emulator
   (`tests/integration/callableBoundaries/teachersLinkCounterGoes.test.mjs`).
3. The tool says the outcome first, whatever the receipt does: a receipt that
   cannot be written no longer hides that the counter is gone. A commit that
   failed and left the counter as it was is now said as "NOT CLEARED".
4. Tests for the four faults that stayed green (a record that cannot be read
   again; the pending receipt; the receipt that cannot be completed; records
   under the counter).
5. The export's words say a teacher's sign-in clears it 15 minutes or more
   after the last wrong guess.

Also, from the audit's "worth doing": taking teacher access away clears the
counter too (a teacher who has left never signs in again); the sign-in does
one plain read first and opens no transaction when there is nothing to clear;
a district of null or empty is "no district", as the export has it.

Run on it: the two unit files 17 of 17; eleven faults planted one at a time,
each red; `test:callable-boundaries:emulator` 170 of 170;
`test:district-export-purge:emulator` 7 of 7; lint 0; the ledger's own tests
14 of 14, and the ledger says of this set nothing new (the two hunks without
a box and the five gone that it lists are the candidate's own, the same
without this set). The full suite, four shards: 25,273 tests, 25,271 pass, 0 fail, 2
skipped (skips the candidate already has, none of this set's).

Audit four on cut 3: TAKE, on the owner's yes by number; nothing owed.

## Cut 2, on Monday's candidate

`a-teachers-link-counter-goes-2.patch`, sha256
`bdbb3eb480d762bf71ddd3f3bf139052a92259ee047b353da8761b2c79b16998`, 64,479 bytes.
Base: the candidate, tree `7f01064137d2` (main `39c9edb0c258` and the ordered
list in `claude/lane-support-records`,
`slice-patches/monday-candidate/PROVISIONAL-LIST.tsv`, rebuilt here with every
sum and tree checked). Tree after: `3b3ab33f02f94f4dcc1f028019d27f570b7ef22d`.

Beyond cut 1: a test of the two real callables against the emulator
(`tests/integration/callableBoundaries/teachersLinkCounterGoes.test.mjs`);
the sign-in's clearing moved to sit apart from the candidate's own change
there; the export's words in three short sentences. Two kinds of counter, as
the candidate has.

Run on it: `test:callable-boundaries:emulator` 170 of 170;
`test:district-export-purge:emulator` 7 of 7; lint 0; the ledger says of this
set nothing new (what it lists is the candidate's own). The full suite: being
run as this is written; its result follows here.

Cut 1 below is kept for the record; take cut 2.

## The patch

`a-teachers-link-counter-goes-1.patch`, sha256
`51c1edf5a194db4b5d34ec6d219375bea00359febf9dec6279fdd1ae5f26ce65`, 58,755 bytes.

Base: main `39c9edb0c2582c0b894734e84a6e5f164bf5177e` with the export's mend,
cut 4 (`slice-patches/export-complete-beside-a-wrong-guess/`, tree
`7c44656eaaaddf73fe715777e71ff27c47e920be`). Tree after:
`96791b136854d852196776f0aa7edeb54ad08963`.

**NOT YET ON THE CANDIDATE'S TREE.** The integrator asked for tree
`7f01064137d2`; this lane has not been told where it lives. Two things will
differ there: the candidate has a third kind of counter (`classSetup_`) and
its own list of kinds, which the tool should then read instead of its own
two.

1. **The server** (`functions/lib/auth.js`, `functions/accountsFunctions.js`).
   At a teacher's sign-in, and when an account that has signed in is given
   teacher access, that account's link counter is deleted, only when it is
   spent: nobody is locked out by it and its 15 minutes of counted guesses
   have passed. A counter still counting or locking is left as it is. No
   switch: a fix (ledger box d).
2. **The operator's step** (`scripts/clear-guess-counter.mjs`,
   `scripts/lib/guessCounterClear.mjs`). Dry run by default; then it deletes
   the one counter named, writes a receipt first and a log line. It refuses:
   a name that is not a guess counter's; no such record; a record that
   carries a district; records under it; a counter that is not spent; a
   record that is not what the dry run read.
3. **The export's words** for such a counter say each way it goes, by kind,
   and name the tool for when none can happen.

Nothing a teacher or a student sees changes.

## Run

- The two new test files and the changed one: 11 and the rest green; the
  related platform tests (operator tools, district tools, sign-in, ledger,
  tenancy): 1,318 of 1,318.
- `npm run test:district-export-purge:emulator`: 7 of 7, with the real tool
  clearing a real counter and the export then complete.
- Eight faults planted one at a time, each red.
- Ledger: every hunk boxed. Lint 0. Data map unchanged.
- NOT run: the full suite (not asked for by name); the teacher sign-in and
  teacher-access callables against an emulator (their two call sites are
  held by a source check and the helper by unit tests).

## For the owner's words

The export's sentence and the tool's messages are new words. No public page
is changed: `docs/commercial/data-export-and-deletion.md` does not yet name
the tool, and should, in approved words.
