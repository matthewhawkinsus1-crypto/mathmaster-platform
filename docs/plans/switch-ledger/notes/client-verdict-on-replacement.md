# Switch ledger notes: CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT

One hunk, box (d), a fix, in `functions/shared/submissionIngestion.mjs`.

A replacement delivery starts a new version of an expired question. When the server's own record does
not authorize that, the server's record now stands as it is and only the receipt is written. An honest
device sees no difference: what it sends then is a copy of work already delivered. Going forward only:
nothing stored is graded again or repaired.
