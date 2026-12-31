# Switch ledger notes: SERVER-DECIDES-EVERY-MARK

Box (d), a fix. On `main` the server keeps a device's verdict for some work on questions it can mark
itself. Now it decides those marks: work it cannot read is held, with no credit and no try spent, and a
step it cannot check earns nothing. Questions it has no grader or key for are unchanged. Going forward
only: nothing stored is graded again.

One setting stops mattering: `settings/serverGrading.requireStepWork` (off by default) chose whether a
step sent without its work earned nothing. It now always earns nothing.
