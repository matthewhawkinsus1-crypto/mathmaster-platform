# Opened a lesson, then left it with no question finished: why each hunk has its box

Lane `claude/lane-new-teacher-first-day`, track 2 of Q691; polish walk row 108, what #995 left. **No switch: every teacher sees it, so box (a), and it needs the owner's yes.**

A student who opened a lesson in this class and left it with no question finished read "Not started", and the live room said to check the device and the sign-in, which had both worked. The server already keeps a record of each visit and Home already reads it. Such a student now reads "Opened, then left", with no advice and no "Not started" chip. The words claim no more than the record holds: a visit counts a question once it is right or out of tries, so a student with one wrong try and tries left has none counted, and "no answer" would be untrue of them.

Everything that counts is as before: red, in the "not started" number, in "need a look", with the same quick buttons and the same grace after the bell. Work from another time of day is still nothing.

In Walkthrough the same student's reason changes too, from "Not started" (or "Late arrival · not started") to "No assignment open", the words Walkthrough already uses for a student who worked and left (`walkthroughMonitor.js`). They are still under "needs a check".

Held by `tests/platform/leftTheLesson.test.mjs`, where one case of "still Not started" (a visit with nothing finished) moved to a test of its own.
