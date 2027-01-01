# The new student view, for every student

Box **a**: the owner's yes is Q926 (31 December 2026), for the release of Monday 4 January 2027, only if neither this lane nor the audit finds that it stops a student working, loses work or makes a grade wrong.

With the switch on, a device had to be opened once with `?studentView=new`. With this, every student has the new view from the next time the page loads. `?classic=1` in the address gives a student today's view on that device, and it stays until `?studentView=new` is opened there. Before, "never asked" and "sent back" were the same; now both choices are written down on the device.

- A crash in the new view's frame sends that student back to today's view on that device, as before. A file that did not download does not.
- A browser without the CSS rule `:has()` (Chrome before 105, Safari before 15.4, Firefox before 121) keeps today's view: on a laptop size the list of places would cover the answer box there. Found by audit six.
- A device on which storage is blocked draws the new view.
- A teacher's computer never downloads the new view early. A student's does from the second time.
- A teacher's preview of a student is today's view, as before.

Tests that hold the old default, and now the new one: `newStudentViewOptIn`, `newStudentViewGrades`, `studentFrameSlot`, `studentHomeOnDemand`, `studentNextScreens`, `studentNextTimeToHome`.

Two browser checks opened today's view with a plain address, which is the new view now: `newStudentViewPlaces` and `newStudentViewScreens` ask for it with `?classic=1`.
