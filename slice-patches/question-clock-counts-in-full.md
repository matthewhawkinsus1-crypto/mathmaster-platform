# question-clock-counts-in-full.patch

From lane `claude/lane-ci-repair`, 23 December 2026, at the integrator's ask. The fault was found by
the accessibility lane (`docs/handoffs/lanes/accessibility-fixes.md` on its branch) and confirmed
by audit eight. Nothing here is applied to main or deployed.

## Correction, 23 December 2026: not seen on a production build of main

**Read this first.** I reported that on the real student screen main saved 1 or 2 seconds for a
first answer. That was true only on the dev server. Built the way production is built
(`tests/browser/teacherWorkflow/vite.production.config.mjs`), main `5f52032a5` saved the full
time in 4 of 4 runs (15 s saved for 15.4 s on the question). Audit eleven could not see the
fault on plain main either, and was right.

What happened on my dev server: opening a lesson makes an entry of empty records for it, one
object kept from draw to draw, so the clock is not put back. In the runs that lost the time,
the sign-in load ran a second time about a second after the lesson opened, with the same
account, and replaced the student's records with the server's, which has no entry for the
lesson yet. An effect running again with nothing changed is what a dev server's hot reload
does; I did not find anything in the product that does it, and a production build never did
it in my runs.

So, as far as I can show:

- The weakness in the clock is real (the hook test is red on main): if the app ever holds no
  entry for the open lesson, every redraw puts the clock back to 0.
- I have **not** shown a way for a student to get there in production. Opening from Home and
  opening by the lesson's address both saved the full time on main.
- I do not know how audit eight took its reading (8 s, then 1, 2, 3, 1); if it was on a dev
  server it may be the same artifact.
- The sentence I wrote for the owner said saved times "were being saved too short". I can no
  longer stand behind that as a statement about real classes, and I have withdrawn it.

The patch still does no harm and closes the weakness. Whether that is worth a change to a
stored figure's meaning and about 167 gzip bytes is the integrator's and the owner's call; my
own view is that it should not go to the owner as a fix for wrong saved times unless someone
shows the fault on a production build.

The sections below are as first written, with the dev-server runs marked.

| | |
| --- | --- |
| Base commit | `5f52032a5c5c39744a0ab0a6c81463e450dfc3f5` (main, the merge of #920) |
| Base tree | `d9c2ff481b781b620cda274e1f22d0a88a454604` |
| Tree after | `efa1b4a0981bc68463f2174965a19872c4c08703` |
| Cut | second (the first was `82ea56b1…`, tree `3e29497fd…`) |
| sha256 of the patch | `a8a33341327b7e3be62d9b3f0af49587aec111c442fb2e8eab217f36ca9c83d9` |

```
sha256sum slice-patches/question-clock-counts-in-full.patch
git checkout 5f52032a5c5c39744a0ab0a6c81463e450dfc3f5
git apply --index slice-patches/question-clock-counts-in-full.patch
git write-tree          # efa1b4a0981bc68463f2174965a19872c4c08703
```

## The fault, reproduced on main

`src/app/student/useActiveTimeClock.js` set the clock to the question's stored time whenever the
lesson's records were a new object. With nothing saved yet in a lesson, `src/App.jsx` hands it
`tracker[activeAssignmentId] || {}`: a new empty object on every draw. So every redraw put the
clock back to 0.

Reproduced with the real hook, kept from draw to draw, on made-up data (a made-up student and
lesson; no browser, no stored data): sixteen seconds on a question, drawn again after 8, 1, 2
and 3 seconds. The clock read **8, 1, 2, 3, 2**. A first answer given then would have been saved
with **2 seconds**, not 16. The lesson's own count read 16 throughout: it was never wrong.

This is the same pattern audit eight saw in the product (8 s, then 1, 2, 3, 1 in a 16 second
visit).

## On the real student screen, in a browser (DEV SERVER ONLY: see the correction at the top)

Asked for by audit eleven and the integrator. The real App in Chromium, in the teacher-workflow
harness (`tests/browser/teacherWorkflow/`: a made-up school held in memory, every `firebase/*`
import replaced, the shared server ingestion with `?server=1`), from a local dev build: one vite
server on main `5f52032a5`, one on this patch. Local only: the browser was started so that it
can resolve no host but `127.0.0.1`, and every request was counted by host: 2,488 on main and
2,490 on the patch, all to the harness's own address, none to any other host.

Made-up student 910005, who has nothing saved in today's lesson. For each answer they think
(the pointer moves), type a first try, think 4 seconds, correct it, think 3 seconds, and press
Submit; then the seconds saved on the question's record are read from the store.

| | Time on the question | main saved | the patch saved |
| --- | --- | --- | --- |
| A. The first answer of the lesson | 19 to 21 s | **2 s** | **20 s** |
| B. A later answer (question 2, once question 1 is saved) | 17 s | 16 s | 16 s |
| C. Question 3: 14 s on it, the page reloaded, then 10 s more and Submit | 24 s in all | 9 s | 8 s |

**A** is the fault and the fix. On main the clock went back to 0 about a second after each
keystroke and again as Submit was pressed (logged on a scratch copy of main: 11 to 0, 4 to 0,
2 to 0), so only the last second or two were saved. Earlier single-answer runs gave the same:
1 s against 17 s, and 2 s against 35 s.

**B** shows the fault is only there while nothing is saved in the lesson: with one record saved,
main and the patch save the same. (The rarer form in "The fix", rule 3, did not occur in this
run.)

**C** is a limit this patch does not change. The clock lives in the page's memory, and nothing
is saved for a question until it is answered or left with Next. A reload before that loses the
seconds so far, on main and with the patch alike: 14 seconds were lost in both. Counting
across a reload would need the running count stored on the device; that is a separate change
and not in this patch.

**Main does not always show the fault.** In 6 of 7 plain runs main lost the time. Whenever I
intercepted the page's requests (my first try at the guard), main lost nothing in 5 of 5 runs:
the page started more slowly and came to hold an entry of six empty records for the lesson,
one object kept from draw to draw, so the clock was never put back. Which of the two a real
student gets is decided at load, and I did not trace what decides it. The patch gives the full
time either way.

The clock counts whole seconds while the page is active, so it reads a second or so under
the wall clock. The runs were on a busy machine, one full journey on each side. The script is
`slice-patches/question-clock-browser-run/savedSecondsJourney.mjs` (start the harness's vite
server, then `node … http://127.0.0.1:<port>`).

## The fix

New `src/app/student/activeTimeCarry.js`, one rule, asked on each draw:

1. Another question, another lesson or another student is on screen: its stored time.
2. The stored time for this question went down since the last draw: the record was started
   again, so the stored time. (A teacher's repair writes an empty record; the clock follows it.)
3. Otherwise the larger of the clock and the stored time. The seconds since the question was
   shown are kept.

`useActiveTimeClock.js` asks that rule in the same effect, which runs when it did. The interval
that counts, and its idle and hidden-tab checks, are untouched.

Rule 3 also covers a rarer form of the same fault: once something was saved, a new copy of the
records (another save, or the server's copy coming back) put the clock back to the stored time
and dropped the seconds since.

## The stored field whose meaning changes

**`grades/{studentId}.gradesByAssignment[assignmentId][questionIndex].timeSpent`**

- Was: the question's time, but short by every second counted before a redraw while nothing was
  saved in the lesson. In practice, for the first answer of a lesson, often only the last few
  seconds.
- Becomes: the active seconds on the question since it was first shown, added up over visits.
- New values are larger than or equal to what the old code would have saved, never smaller.
- **Nothing stored is repaired.** Old records keep their short times; there is no way to tell
  from a record how short it is.

The same figure is copied to two other places, which change in the same way:

- `studentResponseCheckpoints/{id}.clientMetadata.timeSpentSeconds` (read only by the deadline
  auto-submit, which keeps the larger time).
- `elapsedSeconds` on an answer-history entry (`studentAnswerHistory`), which is switched off
  today and has no reader.

Not changed: the lesson's own seconds (`assignmentActivity.totalTimeSeconds`, used by the
classwork completion rule and the support minutes) and the session's (`sessionActiveSeconds`).

## What reads it

| Reader | What it shows or decides | Effect of the fix |
| --- | --- | --- |
| Teacher gradebook, a student's assignment detail (`src/app/teacher/gradebookTabView.jsx`) | "Attempts: N · Time: …" per question | New times are longer and true. Old ones stay short, so a teacher comparing old and new work sees a step up. |
| "Rapid correct" count (`src/platform/teacher/rapidCorrectness.js`) | A correct, independent answer in 5, 8 or 12 seconds or less, by the question's demand | Fewer answers count as rapid. Before, a student who thought for a minute and was redrawn late could be counted as answering in 2 seconds. |
| "Unusual response pattern — review" in the live class monitor, the support dashboard and the student drawer (`studentSupportSignals.js`) | "N unusually fast independent correct responses"; needs focus loss or a profile mismatch as well, speed alone never raises it; adds to the Watch Practice score | Fewer false counts feed it. A review a teacher confirms can hold a TEAMS raise or a Late Pass, so this matters to students. |
| Case review "started" and "viewed" (`src/platform/caseReview/attemptAnalysis.js`) | A question with no attempt and a time above 0 is "viewed" | A question left at the moment of a redraw could be saved with 0 and read as not viewed. Now it reads as viewed. |
| The clock itself (`App.jsx`, `getModuleTime`) | Where a question's clock starts when it is opened again | Starts from the true time. |
| An older accommodation fingerprint (`functions/lib/retroactiveAccommodation.js`) | Includes the time, for approvals made under the old form | No new effect: any change of time already changed it. |

No reader was found in exports, parent views, IEP or support reports, or anything a student sees.
Classroom sync deliberately ignores the field. The map was made by search and reading, and the
main rows above were read line by line; a field read by a computed name could have been missed.

## First-load bytes

Audit eleven's exact count for the first cut, gzip bytes, main then the patch: sign-in 136,886
to 136,878; student 707,582 to 707,715 (**+133**); teacher 821,357 to 821,485 (**+128**). The
second cut adds one short expression to the same chunk and has not been counted exactly.

My own measure of the first cut with `npm run budget:exact -- --report`, which rounds:

- Sign-in: 133.7 KB gzip both ways.
- Student home: 691.0 to 691.1 KB gzip. Teacher home: 802.1 to 802.2 KB gzip.
- The one file that grows is the main `App` chunk: 298.28 to 298.61 kB raw, 95.91 to 96.05 kB
  gzip (**about +0.14 kB gzip, +0.33 kB raw**). The clock lives there, so the rule has to.
- 217 built files get new hashed names because they point at that chunk, so a returning user
  downloads them once more after a deploy. True of any change to `App`.

## Checks run, on a worktree of the base with the patch applied

| Check | Result |
| --- | --- |
| Patch applies to a pristine base | yes; tree `efa1b4a09…` |
| The reproduction on the unpatched base | fails as described: 8, 1, 2, 3, 2 |
| `tests/platform/studentQuestionClockKeepsCounting.test.mjs` (new, 8 tests) | 8 of 8 with the patch |
| Planted faults | 15 (the student left out of what tells questions apart, or out of when the effect runs, or the whole user object used for it; the old line put back; the larger-of rule, the reset rule, the question and the lesson in what tells questions apart, the remembered draw, each broken in turn), each turned at least one test red. Two first stayed green; a test was added and they are red now. |
| Tests that read the hook or App's hooks, and the ledger's own (695) | all pass |
| `node scripts/switch-ledger.mjs` | exit 0; 5 hunks, box (d) a fix; notes in `docs/plans/switch-ledger/notes/ci-repair-question-clock.md` |
| `npm run lint` | passed |
| On the real student screen, main against the patch | first answer 2 s against 20 s; later answer 16 s both; after a reload 9 s and 8 s (above) |
| `npm run test:platform`, tool tests | running on the second cut when this was committed; an earlier run on the first cut was killed by a restart at about 21,900 of 22,100 tests with no failure |

Not run: the emulator suites; anything deployed. Client only: no Functions or rules
change, so it takes effect when the web app is deployed.

## Second cut (audit eleven: take with changes)

- The browser run above: a first answer, a later answer and a reload, with the network recorded.
- The student is now part of what tells one question from another (and the effect runs when the
  student changes), so a sign-in that changes student with a lesson open cannot carry the last
  student's seconds. A test for it; three planted faults red.
- The ledger records for the changed hunks, re-boxed (5 hunks, box (d)).

## Two things to decide knowingly

A reload before a question is answered still loses the seconds so far (C above), as it does
today.


Times saved before and after the deploy do not mean the same thing, and no record says which it
is. Anything that compares a student's times across that date compares short with true.
