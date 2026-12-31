# Recovery turn-in: a Recovery turns its saved answers in when its time ends

A grading rule. This note stands alone for an audit that reads grading. Design: `docs/plans/2026-12-22-recovery-turn-in-design.md` on branch `claude/lane-recovery-turn-in-build`.

## The owner's decisions

- **Q196** (22 December 2026), as the decisions page has it: "a Recovery turns saved answers in when its time ends, as an exit ticket does, and shows its closing time; forward only, no stored Recovery regraded."
- **Q205** (22 December 2026): "a held Recovery given a replacement question turns in the answers to the questions the student now has, replacement included; Recoveries already open on release day close the old way; the wording table comes with pictures." **So no words in this change are approved yet.**

## The rule

At the student's own final submission date (extensions and extra time included), the server submits the answers saved by then, through the code the Submit button uses (`submitRecoveryAnswers`). The cap and "keep the higher score" are unchanged, so no score can go down.

| Case | What happens |
|---|---|
| A question with no saved answer | Counts as 0, as on Submit |
| No finished answer saved, or only tries used up | Nothing is written; the original stands. If a teacher gives more time, the new close counts (see "Time given again") |
| The original is missing | The saved answers count |
| Saved or changed after the close | Not counted: what was saved at the close is graded |
| The date moved, either way | Looked at within a minute, then at the new date |
| The student is out of the class, or the lesson is made secure | Nothing is written while that lasts; looked at again |
| MathMaster cannot grade enough of it | Held for the teacher, as on Submit |

## Which stored states it leaves alone

`practicing`, `unlocked`, `completed`, `held` with nothing for the student to answer, and **every Recovery whose record does not carry `savedAnswersTurnIn: true`**. Nothing stored before this carries it. It is written in two places only: when a student presses Start, and when a teacher issues a replacement question. So:

- a Recovery started before the release and still open closes the old way, and its page says "Submit before then. Saved answers are not turned in for you.";
- a held Recovery whose replacement question was issued before the release also closes the old way. One issued after it is turned in, even if the Recovery began before: the teacher's act is new.

No migration, no backfill. Original answers are never written.

## How it knows an answer was saved in time

The saved answers are a document the student's browser writes, with times from that device. Neither is proof. The server reads the document as Firestore held it at the closing moment (a read-only transaction with `readTime`; Firestore allows an hour, the code uses 50 minutes). If the job runs later than that, the document counts only if the server's own `updatedAt` is not after the close. Otherwise nothing is turned in, and a warning is logged. A read that fails is tried again the next minute.

## The row

`studentResponseCheckpoints/{student}__{assignment}__recovery-turn-in-{section}`, status `recovery-open`. It says only when to look. It is never `active`: `readPersistencePending` counts `active` rows as unfinished work and holds the student's Classroom grade. No new function, collection, rule or index: the index on `status` and `candidateFinalizeAt` exists, with its district twin. The row is stamped with its district, and the transaction that writes it reads it first, so a row stored under another district is refused.

A student may read the row but cannot change it (`tests/rules/sectionRecoveryTurnInRowRules.test.mjs`); no rule changed. If a student creates a document under that name first, Start writes over it.

## Time given again

A close that found nothing to turn in is not the end: the page promises a turn-in again as soon as a teacher gives more time. So a row is settled for good only when its Recovery no longer waits. Until then:

- **The lesson's dates change:** `expediteCheckpointsOnSectionClose` wakes the row at once, one already given up on included. This covers a new date for the class, and one student's date where the lesson keeps a copy of it. The turn-in then decides everything itself, and a finished Recovery is never opened.
- **One student's extension is kept only in their own document:** nothing on the lesson changes. The job looks again every 1 to 1.5 hours for two days, then every 1 to 1.5 days, and stops 30 days after the first look that found the time over. Each row's exact wait comes from its name, so a class that closed together is not looked at together.
- An extension longer than the wait is found while it is open, and closes to the minute. A shorter one is found after it closes, and then only answers the server had by that close count.

**Cost.** One look is 8 or 9 document reads. An unfinished Recovery is looked at 77 times at most, about 700 reads in all: at most 24 looks a day for two days (about 215 reads a day), then one a day (about 9). It stops earlier when the Recovery is finished or turned in. A Recovery on a lesson with no final date gets the same looks and the same end; a date set on the lesson wakes its row at any time. A lesson saved with no date changed asks for no rows.

## The minute job's time

The job gains one query: `recovery-open` rows whose time has come, oldest first, 200 at most. A settled row leaves it. Recoveries run before the exit tickets, so they may start work for 20 seconds of the run's 60 only; the rest are still due the next minute. A failure in either half does not stop the other. With `scopeJobWalks` on, each district's pass gets its own 20 seconds.

`tests/integration/districtJobs/offPathShapes.mjs` lists the job's exact queries, so it gains this one, once in each of the job's two passes. Reason: the query is how the job finds the Recoveries whose time has ended. The integrator allowed those two lines and nothing else in that folder: "a new query added to a pinned list loosens nothing". It uses the index the `active` query uses.

## Functions that change

`advanceSectionRecovery`, `resolveHeldSectionRecovery` (callables), `finalizeStudentResponseCheckpoints` (every minute), `expediteCheckpointsOnSectionClose` (on an assignment change). **Release `finalizeStudentResponseCheckpoints` first**, and all four before Hosting.

## Limits

- **A question for the owner, not decided here.** Today an unfinished Recovery opens again when the teacher moves the date later. With this rule, one saved answer of three is turned in at the close and the Recovery is complete, so a later extension does not open it again. No score goes down, but that student loses the chance to do better, while a student who saved nothing keeps it. No teacher action resets it.
- The grade changes up to about a minute after the date.
- A teacher's extension for one student, given more than 30 days after the close and kept only in that student's own document, is not found: the page would promise a turn-in that does not come.
- After five minutes with no result the page says only that none has reached it. It may be offline since the close, or its device's clock fast, and the answers turned in all the same. 
- The page's time-up sentences say "your original score stands" also to a student who never answered the original section, who has no such score.
- For an extension shorter than the wait above, the page says that no result has reached it, and that the original score stands for now, until the next look.
- A question the student's device could not show, which the server can rebuild, counts as not answered at the close. On Submit the same question goes to the teacher, because the page says so then.
- Two sections' Recoveries on one lesson share a saved-answers document. That matters only when the job is more than 50 minutes late: a save to one after its close would then stop the turn-in of the other.

## Tests

- `tests/platform/sectionRecoveryTurnIn.test.mjs`: the rule, the saved answers, the words, the wiring.
- `tests/integration/sectionRecoveryTurnIn.test.mjs`: the real callables, job and triggers on the Firestore emulator, including the Classroom grade sent once, the misconception record, two records left byte for byte, time given again, and a job hours late.
- `tests/rules/sectionRecoveryTurnInRowRules.test.mjs`: the real rules refuse a student every change to the row.
- 37 mutations of the first two, each red.
- **Where the closing line stands.** On the row of the question count, as plain text with close lines. In a box above the question it pushed the page's Submit button below a 1366 x 768 laptop's screen once an answer was saved, while the page said "submit". Measured with an answer saved, page not scrolled, Submit's lower edge inside the screen: question 1, `main` 41 px, now 26; question 2, `main` 20 px, now 5. The older, shorter closing line costs nothing. On a phone (390 x 844) Submit is below the screen on `main` too, and this adds 59 px.
