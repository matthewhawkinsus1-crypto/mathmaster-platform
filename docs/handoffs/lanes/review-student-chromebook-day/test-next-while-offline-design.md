# Design: moving through a Test while the connection is down (finding 4)

**A design, not a patch, and why.** Two different things hide under "Next does nothing offline", and only one of them can be
done on the device.

1. **A question not opened yet** is not on the device. The server makes each question when the student first reaches it
   (`functions/lib/secureExamNavigation.js`: "An item is issued only when the student first reaches it ... the plan is still
   not handed to the browser"). Reaching it offline means sending questions ahead of time. That changes what the server
   gives out during a Test, which is a security decision, and it is in the Test Cycle callables this lane may not touch.
2. **A question already opened** has been on the device. Going back to it offline needs no server decision, but it
   does need the screen to hold more than one unsaved answer. Today it holds one
   (`pendingDraftRef` in `src/components/assessment/SecureExamContainer.jsx`), and refusing to move is what keeps that one
   safe. Changing it touches the save path of every Test, so it should not be a small patch either.

## What stays true whatever is built

- The server alone marks, once, at submit. Nothing here grades or decides what is open.
- One answer per question reaches the server: the newest. The server already refuses an older save from the same page
  (`staleDraftWrite`, per question), and that stays the guard.
- Submit waits until every answer is saved, or says which are not. It never submits past an unsaved one.
- A paused or finished Test, or one whose time has run out, stops exactly as now.

## Step A, proposed first: move among questions already opened

- Keep one unsaved answer **per question** (a map by question id) in place of the single one. The device copy per question
  exists already (`mm-secure-draft:`, each marked synced or not).
- Keep the questions this page has opened in memory, so Previous and the question list can show them again offline. Memory
  only: after a refresh offline the Test does not open, as now.
- Next to an unopened question, offline: stay, and say it: "You are offline. You can go back to questions you have
  already opened. The next question opens when you are back online."
- Back online: send every unsaved answer, one at a time, newest per question, through the same serial saver; only then ask
  for a new question. Any that fails stays marked unsaved.
- The header shows how many are waiting: "2 answers waiting to save".

Risk to weigh: today at most **one** answer is lost if time runs out offline (finding 19). With step A it could be several,
because the student goes on changing answers offline. So step A should follow the owner's decision on findings 2 and 19,
or be limited to untimed Tests.

## Step B, only if the owner wants it: fetch one question ahead

The server issues the next question while the student is on this one, marked "sent early, not reached". One ahead covers a
short dropout. Costs: a question is seen, in the browser's memory, before it is reached; "reached" must be told apart from
"issued" everywhere a count or a review list is made; Digital SAT module ends must never be fetched across; the extra read
and write happen for every student on every question. Not recommended for a first pilot.

## How it would be proved

On the rig, real rules and functions: answer three questions, drop the connection, change all three, come back; close the
tab in the middle and reopen; two tabs; the server's reply lost for the second save; pause and finish from the teacher's
side while offline; Submit with one still unsaved. After each: the server holds exactly the newest answer for each question,
marked once. The present checks (`j1`, `j2`, `p1`, `t1`) must give the same results as today for a Test that never drops.

## Recommendation

Do the words now (findings 4, 5, 16 and 19 on the review page), hold step A until the owner has decided what a late answer
is worth, and leave step B.
