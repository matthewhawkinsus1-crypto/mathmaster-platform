# Step 3's one hand-placed edit

`57z8-AS-PLACED-ON-THE-LINE.patch` is the list's `57z8` as it goes on this branch's line, for audit ten to read.

- The list's own `57z8` does not apply there: main's comments moved a line in `tests/browser/stepAlgebraFirstOperand.mjs`, and main added the journey `refused` beside it.
- The edit is the same one line. Nothing else differs from the list's `57z8`.
- Tree before it `a1914d2d6b25`, after it `32d92b706c39`.

## Two more scripts get the stand-in: on the list as `57z9b`

Sent to audit ten as `57z10`, sha256 `cd6a83230b94`: TAKE, 31 December. Tests only, after `57z9`. The name changed so that the files sort in the order they apply.

- **Why:** a question whose numbers are missing (`57k`) reads one setting. On CI's stubbed server the database's stand-in points at an emulator that is not running there, so the Firebase SDK asks google.com whether the network is up, and `57z8`'s guard fails the run.
- **What:** `workViewOpenerCover.mjs` and `keyboardSweep.mjs` get `answerNothing`, as `studentShellLargeText.mjs` has it.
- **Tree** after it on `a4605273000f`: `3aae24212e70`.

## Who sees step 3's changes to the new student view

The release of Monday 4 January 2027 is planned to give every student the new view. Once it is live, **every change step 3 makes to the new student view reaches every student**, not nobody, as
when the list was made. Step 3 is run again with that release under it before it is put forward, and its page for the owner says so.

## 57z9c, on the list: the accommodation page's stand-in

`57z9c-LIST-14A-THE-ACCOMMODATION-PAGE-STAND-IN.patch`, sha256 `e72bc4f16b30d60b6cba5d7ef1d366a1293a6ebd59c2113809b01354bead3e32`. Tests only, after `57z9b`. Audit ten: TAKE, 1 January.
That audit also raised, older than this patch and not mended: the script checks that "Approved grade:" is gone once grades are hidden, and never that it was there before.

- **Why:** `accommodationReviewQa.mjs` passes every check, then the guard stops it: 4 tries at Google. The page looks for the emulator at port 8182; this script's emulator is at 8181.
- **What it does:** the page gets the stand-in the two scripts of `57z9b` got. Its records come from its own bridge, as before. It goes on the page, not the context: the script's own route on the page
  answers first.
- **With it:** the whole `accommodation-review` job passes, no try blocked. The other 63 jobs that were left in step 3's queue name no other script that does this.
