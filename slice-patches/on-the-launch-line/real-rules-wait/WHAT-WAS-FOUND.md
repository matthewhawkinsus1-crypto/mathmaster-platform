# Why a first draft save can find a draft already there, and a second fault found on the way

30 December. Read and tested only, in the real-rules browser; no patch.

## 1. The first save that finds a draft (409)

**In the shared-Chromebook journey: the test server only, not a student.** The app's
page sends two first saves itself. React's StrictMode, in development, runs the draft
effect of `src/App.jsx` twice when the lesson comes back from "Loading…". The first copy
stops and saves; the second had already read "no draft", so its own first save is
refused with 409, read again, and saved.

| Shared-Chromebook journey, after 61 | Restarts with nothing changed | 409s |
|---|---|---|
| As it is, 3 runs with the effect traced | 1 in each | 1, 1, 0 (the third was answered 403, see 2) |
| StrictMode taken out, 6 runs | 0 | 0 |

A recording of the wire in one more 409 shows one save in and one 409 out: there the
browser did not send it twice. StrictMode does this in development only; the built app
was not run.

**In the district journey: not proven.** Continuous integration has shown it there, for
student 910002. It did not come up here in 15 whole runs. The student's page reads the draft
twice before its first save in 12 of 17 openings, so the same cause is likely. Chromium
sending a save again on a dropped connection, seen in a test page, is not ruled out.

**For a student** the same refusal can still come when two Chromebooks open one lesson.
Firestore then reads again and merges; every forced one was saved within about 1.3 s.
Nothing to mend in the app for this. The test mend beside this page stands.

## 2. Log Out inside a lesson, right after typing: the last answer is not saved to the server

**On main `23f5bdcca` today, and after 61.** Drafts are sent 2.5 s after the last change.
Log Out sends what is left, but signs out without waiting, and the save fails. Log Out's
"You have work that hasn't been sent yet" does not come up: it does not look at drafts.

A student types an answer, does not submit, and presses Log Out in the lesson:

| Main `23f5bdcca` | On the server | On another Chromebook | On the same Chromebook |
|---|---|---|---|
| 0.3, 1.5 or 2 s after the last key (4 runs) | no | the box is empty | the answer is there |
| 3.5 s after (2 runs) | yes | there | there |
| Back to Home first, Log Out 1.5 s later (1 run) | yes | there | there |

After 61, pressed 0.3 s after the last key: 5 of 5 not on the server. Submitted answers
go another way and were not tested.

The answer is not destroyed: it stays on that Chromebook, and is sent once the student
opens the lesson there again and it is offered to the server (seen in 2 of the 4 runs,
within 4 s; not waited for longer). It is missing for a student who takes another
Chromebook next.

**Recommended:** Log Out waits for that last save, 2 s at most, then signs out as now.
A student would see at most that short wait. It touches `handleLogout` in `src/App.jsx`
and needs the owner's yes. Built since, waiting for it: [log-out-saves](../log-out-saves/README.md).
