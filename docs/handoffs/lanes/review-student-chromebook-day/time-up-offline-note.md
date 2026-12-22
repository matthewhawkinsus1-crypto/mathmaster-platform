# Finding 19: a timed Test runs out before the last answer is saved

Design and measurements only. No patch. `main` `c874fbe1`; `SecureExamContainer.jsx` and `testCycleFunctions.js` were read,
not changed.

## What is lost, and when

The answer on screen is lost when its save had not reached the server before the deadline. Every answer on the questions before
it is safe: a Test does not let a student leave a question whose answer is unsaved, so **at most one answer is lost**. That
holds only while finding 4 stands. If students could move on while offline, several answers would be lost the same way, so
this comes first.

## Counts

`rig/timeUpLoss.mjs`: the real build, rules and functions on the emulators, a 60-second Test (longer for the student with
extra time), one answer typed. "Kept" is read from the server's record.

| Connection | Typed before the end | Back | Kept |
| --- | --- | --- | --- |
| Online | 10 s, 4 s, 2 s and about 1 s | | 10 of 10 |
| Offline, back before the end | 25 s | 10 s before | 2 of 2 |
| **Offline, back after the end** | 25 s | 5 s after | **0 of 4** |
| **Offline, back after the end** | 25 s | 30 s after | **0 of 2** |
| Online, the save held 4 s on its way | 6 s | | 1 of 1 |
| **Online, the save held 4 s on its way** | 3 s | | **0 of 1** |

The last row matters: **the student need not be offline.** On a slow connection an answer finished in the last seconds is
lost the same way, and nothing on the screen says so ("You answered 0 of 3 questions."). One run of each; the delay was
made by the driver. Two earlier runs of `t1.mjs` (offline, back after the end) also lost the answer. A first round whose
driver could not read the deadline is left out.

## Why

1. Offline, the save fails and the answer waits in the page and on the device.
2. At time up the page tries the save once more, then asks the server to finish the Test, every 5 s until it answers
   (`SecureExamContainer.jsx:988-1034`).
3. Back online, the server refuses that save because the time is up (`testCycleFunctions.js:122`, `assertExamInProgress`),
   and accepts the finish, which grades what was saved.
4. The page ignores the refused save at time up (line 999), then **deletes the device's copy** (`clearLocalDrafts`, line
   1005). After that the answer exists nowhere, and neither the student nor the teacher is told.

A student who never comes back is finished by the server two minutes after the deadline (`AUTO_FINALIZE_GRACE_MS`), from the
same saved answers.

## What the student is told

| When | The words | True offline? |
| --- | --- | --- |
| The last two minutes | "When time ends, your test is turned in with the answers you have entered." (`timeLeftAlerts.js:71`) | No |
| While offline | "Offline — your answer is kept on this device and will save when you reconnect." | Only before time ends |
| At time up | "Time is up. Reconnect to the internet so your test can be turned in — your saved answers are kept." | Yes, but not that the one on screen is not among them |
| After | "Your saved answers were turned in when time ran out. You answered 1 of 3 questions." | Yes; the count is the only clue |

## Three ways to go

**A. Say it (words only).** At time up with an unsaved answer: "Time is up. The answer on this screen had not reached
MathMaster, so it will not count. Reconnect so the rest can be turned in, and tell your teacher." The same after the finish.
The two promises above are made true for a lost or slow connection. Nothing is kept. `SecureExamContainer.jsx` loads with a Test;
`timeLeftAlerts.js` needs checking against the first load before its line is touched.

**B. Say it, and give the teacher the answer, ungraded.** When the finish is sent, send the refused answer beside it. The
server stores it apart from the graded answers, marked as arrived late, with its own arrival time. It never touches the
score; the teacher sees it and decides. The device's copy goes only when the server says it has it. This matches what the
exit ticket already does (`recovered-after-close`).

**C. Accept it for a short time after the deadline.** The two minutes the server already waits would cover most dropouts. But
the server cannot tell an answer typed before the deadline from one typed after it: the only evidence is the device's own
clock, which a student can change. It would give two more minutes to anyone who turns the Wi-Fi off.

**Recommended: A first, then B.** A stops the false promise and is small. B is the real repair. Not C: it changes who gets
more time on a Test. A and B leave the rule that the server's clock decides exactly as it is.

## For whoever cuts B

- Send it with the finish call, not as another save: the finish is already retried until it lands.
- One answer, for a question of this Test, at most once, cleaned by the same function as a save
  (`sanitizeSecureExamDraft`); refused when the server already holds that same answer.
- The server finishing the Test itself must not close the door: a student who returns after two minutes finds the Test
  finished, and the late answer must still be stored.
- It is a write to a student's Test record by a new path, so it needs the rules and district review this lane may not do.
- Tests: late answer stored and score unchanged; the reply lost and sent again stores one; the device's copy kept until the
  server confirms; a second student on the same Chromebook never sends the first one's answer.

## The smallest safe step: keep the device's copy

**Yes, it can be done alone.** Today the copy goes at two places in `SecureExamContainer.jsx`: `finish()` after the server
accepts the finish (about line 1005), and the effect that sees a finished Test (line 985). Keeping it means: at time up, when
the last save was refused or could not be sent, leave that one question's copy and remove the rest. The effect must leave
it too, or it removes it a moment later.

- **What it does for anyone:** nothing visible. No screen reads it, and no teacher can. It only stops the last copy being
  destroyed while the owner decides on B.
- **What B would need besides:** the copy's own age limit is 12 hours (`LOCAL_DRAFT_TTL_MS`, checked when it is read), so a
  Test on Friday is out of reach on Monday unless that is changed for this copy. The limit does not delete
  anything by itself: unread, the copy stays on the Chromebook until the browser's data is cleared.
- **What it leaves behind:** one typed answer on a shared Chromebook, under the Test session's own id. Another student is
  never shown it. Nothing would ever remove it, so it needs a clean-up rule, as the My Math Path copies did.
- **Not in the Next fix.** That patch changes when an answer is saved; this one changes what is deleted, and is about shared
  devices. Its own patch, stacked on the Next fix because it is the same file.

## The words, exactly (option A)

**Does the page have to act on the server's refusal? Yes, so this is a small behaviour change, not only words.** At time up
the page already gets the result of the last save and ignores it (line 999). It must keep that one fact to choose the
sentence. Nothing it sends changes.

| Where the student reads it | Now | Proposed |
| --- | --- | --- |
| Red box over the question, time up and still offline (`TIME_UP_OFFLINE`), only when the last answer is unsaved | "Time is up. Reconnect to the internet so your test can be turned in — your saved answers are kept." | "Time is up. The answer on this screen had not reached MathMaster, so it will not count. Reconnect to the internet so the rest can be turned in, and tell your teacher." |
| The finished screen, "Time is up", only when the last answer was refused | "Your saved answers were turned in when time ran out. You answered 1 of 3 questions. ..." | "Your saved answers were turned in when time ran out. Your last answer had not reached MathMaster, so it was not turned in. Tell your teacher. You answered 1 of 3 questions. ..." |
| The last-two-minutes alert (`timeLeftAlerts.js:71`), every student | "When time ends, your test is turned in with the answers you have entered." | "When time ends, your test is turned in with the answers it has saved." |

The first two show only on the page that saw it: after a refresh the finished screen says what it says today. The third
needs its file checked against the first load before it is cut; it is no longer than today's.

## Questions for the owner

1. May the teacher see an answer that arrived after a Test's time ran out, marked as late and not graded?
2. If so, may the teacher give credit for it, and by which screen?

## Not covered

A tab closed while offline and opened again after the end: the driver reached the sign-in page and stopped there, with nothing
of the answer on the server. Also a Test of more than one module, a Test under a teacher's pause when the time runs out, tool questions (graph, table) and
their stored drawings, and a power cut. A real Chromebook's own reconnect time was not measured.
