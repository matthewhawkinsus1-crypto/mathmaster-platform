# The new student view, switched on

Box **a**: the owner's yes is Q925 (31 December 2026), for the release of Monday 4 January 2027, once the whole suite, the audit and GitHub's checks are green.

`NEW_STUDENT_VIEW` goes from off to on. A student sees the new view only on a device where it was asked for (`?studentView=new`; `?classic=1` goes back). Every other student keeps today's screens. Their Home is then fetched as a file of its own instead of with the first load.

Five tests hold the switch off, and this changes each to hold it on: `newStudentViewFold`, `studentHomeOnDemand`, two in `lazyStudentScreens` (they compare today's screens to the letter, so they now ask for today's side by name), and the row in the list of switches that `switchLedger` reads.

A browser without the CSS rule `:has()` (Chrome before 105, Safari before 15.4, Firefox before 121) keeps today's view, even when the link asks for the new one, and is told nothing: on a laptop size the list of places would cover the answer box there. Found by audit six.
