# question-clock-counts-in-full.patch

From lane `claude/lane-ci-repair`, 23 December 2026, at the integrator's ask. The fault was found by
the accessibility lane (`docs/handoffs/lanes/accessibility-fixes.md` on its branch) and confirmed
by audit eight. Nothing here is applied to main or deployed.

**It needs the owner's yes.** One sentence for him:

> A student's time on a question was being saved too short, because the clock went back to zero
> each time the page redrew before the first save; this fix counts the whole time from when the
> question is first shown, so from now on the saved times are longer and true, fewer answers will
> be flagged "unusually fast", and nothing already saved is changed.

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

## On the real student screen, in a browser

Audit eleven asked for this (the first cut had only the hook). The real App in Chromium, in the
teacher-workflow harness (`tests/browser/teacherWorkflow/`: a made-up school in memory, and the
shared server ingestion with `?server=1`), one server on main and one on the patch. Made-up
student 910005, who has nothing saved in today's lesson. They open the lesson, think (the
pointer moves, nothing is typed), type a first try, think 4 seconds, correct it, think 3
seconds, press Submit. Then the seconds saved on the question's record are read from the store.

| Thinking before the first key | Submit pressed after | main saved | the patch saved |
| --- | --- | --- | --- |
| 10 s | 19 s from Start (17.5 s from the answer box appearing) | **1 s** | **17 s** |
| 25 s | 35 s from Start (33 s from the answer box appearing) | **2 s** | **35 s** |

So the redraws that lose the time are the student's own keystrokes: on main only the seconds
after the last key are saved. A student who only reads and then answers in one go loses nothing
on main (20 s waited, 20 s saved); the patch saved 22 s there, the clock having started when
the lesson opened, about 2 seconds before the answer box appeared.

The clock counts whole seconds while the page is active, so it can read a second or two under
the wall clock. One run each, on a busy machine. The script is
`slice-patches/question-clock-browser-run/firstAnswerAfterAWait.mjs`
(`node … <harness origin> <seconds to think>`, with the harness's vite server running).

The server keeps the largest time it is sent, so a time saved short stays short until a later,
larger one arrives.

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
| A first answer on the real student screen, main against the patch | 1 s against 17 s, and 2 s against 35 s (above) |
| `npm run test:platform`, tool tests | running on the second cut when this was committed; an earlier run on the first cut was killed by a restart at about 21,900 of 22,100 tests with no failure |

Not run: the emulator suites; anything deployed. Client only: no Functions or rules
change, so it takes effect when the web app is deployed.

## Second cut (audit eleven: take with changes)

- The browser run above.
- The student is now part of what tells one question from another (and the effect runs when the
  student changes), so a sign-in that changes student with a lesson open cannot carry the last
  student's seconds. A test for it; three planted faults red.
- The ledger records for the changed hunks, re-boxed (5 hunks, box (d)).

## One thing to decide knowingly

Times saved before and after the deploy do not mean the same thing, and no record says which it
is. Anything that compares a student's times across that date compares short with true.
