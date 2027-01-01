# A teacher's spent link counter goes, and an operator can clear one named counter

Asked by the integrator on 1 January 2027, after the launch-list lane found
the case. For after Monday's release; the owner's yes by number before it
merges. Not audited yet.

## The fault

A wrong guess at linking Google is counted under the account's own name
(`authThrottle`, `googleLink_<account>`), and only a successful link deleted
that counter. A teacher never links as a student, so a counter of an account
that is, or later becomes, a teacher's stayed for good. Where it carries no
district (a guess made while a second district is active), it is named for
one of the district's own people, and the export, and so the deletion, say
"not complete" beside it. No screen or script cleared it.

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
