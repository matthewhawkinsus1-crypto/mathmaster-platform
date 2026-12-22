# Design: the answer that arrives after a Test's time ran out (finding 19)

For the owner's yes to Q171 and Q172, as the lead passed them on: the teacher may see such an answer, marked late and
ungraded, and may give credit for it by hand, never automatically. **Nothing is cut.** Read on `main` `53cb8403`.

## Settled since, and the cut plan (22 December, evening)

**The owner said yes to all three questions (Q197):** credit on the Test's own page with today's form; 7 days for an unsent
copy; the teacher's row says "arrived", never "typed". The integrator gave a go-ahead by file, sent on by the lead. **Nothing
is cut yet:** it waits for the main that has the teacher-boundary pull requests, and for an answer on the two files below.

Reading the code closely changed four things in this design. Where they differ, this section is the one that holds.

1. **The switch goes in `districtServerFeatures.mjs`, not `districtFeatures.mjs`.** The second loads with every first load; the
   first is for switches only the server reads, which is what this is. The new callable must also be listed under it in
   `districtFeatureGate.mjs` (a test holds that). **Neither file is in the go-ahead;** the
   lead has asked the integrator for both by name, and until the answer nothing is written in them, scratch included.
2. **`functions/lib/secureExamItems.js` is not touched at all.** The rules for a late answer get a file of their own,
   `functions/lib/secureLateAnswer.js`, so nothing that grades is edited.
3. **One yes/no goes on the session**, `hasLateAnswer: true`; the answer itself stays on the question's record. Without it the
   teacher's list would have to open every student's Test to find the few. Two equal-to filters need no new index. The flag
   reaches that student's own browser, where it is what lets "Your last answer arrived late" survive a refresh. It is only true or absent:
   it carries no answer, nothing about right or wrong, and nothing about another student.
4. **Two more refusals:** an answer more than 7 days after the end, and a sitting the teacher has since replaced.

**All four slices are cut** (22 December, evening). What changed from this plan in the cutting:

- The page learns the switch from the **start's** reply (and the card's), not the finish's: a page that is offline when the time ends
  must already know. Both replies are as before with the switch off. `finalizeSecureExam` is not touched at all.
- An answer left by a page the student **closed** is sent by the Test's card when they come back to it: a finished Test is never
  opened again on the Test screen, so without this it would have waited for nothing. `TestCycleCard.jsx`, three small places.
- `move()` needed no change, and "back online" is in the new sending hook, not at line 853.
- The teacher's block shows a graph the question gave as its points and lines, in words. Drawing it would have split files of
  the student's first load.

### Slice 1, server: the switch, the callable, its refusals

| Where (`main` `4d3a1e29`) | What |
| --- | --- |
| `functions/testCycleFunctions.js`, a new block after `finalizeSecureExam` ends (line 1133) | `sendLateSecureExamAnswer`. It uses `sanitizeSecureExamDraft` (798), `assertStudentExamSession` and `courseTestSessionIsCurrent` (2053) as they are |
| the same file, the `require` lines at the top | One line |
| `functions/lib/secureLateAnswer.js` | New |
| `functions/shared/districtServerFeatures.mjs`, `functions/shared/districtFeatureGate.mjs` | One entry each |
| Tests that list every switch or every callable | The new name added, nothing loosened: `districtServerFeatures`, `districtFeatureGate`, `districtRequestCoverage`, `districtWrappedTestCycle`, `tenancy/tenancyInventory`, `switchLedger` if it asks, and the two callable-isolation records |

**What it writes:** `lateAnswer` on `examSessions/{session}/items/{question}`, and `hasLateAnswer` on the session.
**What it leaves alone:** the session's `status`, `responses`, `navigation`, `summary`, `submittedAt`, `feedbackReleased` and clock fields; the
question's `item` and `draftResponse`; `testCycleRecords`, correction and retest plans, `examSubmissions`, `grades`, and anything
for Classroom.

### Slice 2, the teacher's row

`listTeacherTestCycleRecords`: one query after the rows are built and one field on the rows that have one, only with the switch
on (rows at 3784, reply about 3888). `TestCycleControls.jsx`: the block in the student's Actions, above today's grade form.

### Slices 3 and 4, the student's page (`SecureExamContainer.jsx`, lines with pull request 916 in)

| Function | Lines | What |
| --- | --- | --- |
| draft copies on the device: `LOCAL_DRAFT_TTL_MS`, `readLocalDraft`, `clearLocalDrafts` | 122, 147-155, 171-180 | Leave the one unsent answer; delete any older than 7 days |
| the effect that sees a finished Test | 1020 | The same |
| `finish()` | 1023-1070; the save at 1032, the clearing at 1038-1040, `TIME_UP_OFFLINE` at 1056 | Keep the answer when that last save was refused; send it after the finish; the words |
| `move()` | 704 | Only when its save is refused because time ran out: keep the copy |
| "back online" | 853 | Send again |
| the finished screen | 1116 | Hand `finishedSummary` one fact |

Also `src/services/secureExamService.js` (one call and its sandbox), `secureExamNavigationModel.js` (`finishedSummary`), and in
`functions/testCycleFunctions.js` the last line of `finalizeSecureExam` (1132, after the transaction), which tells the page the
switch is on. **The Test's grader, the finalize transaction and `move()`'s wait are not touched.**

## In one paragraph

The Test finishes exactly as it does today, on the answers saved in time. If the last answer did not make it, the Chromebook
keeps it and sends it by a **separate** request once the Test is finished. The server puts it beside that question, apart
from the graded answer, with the time it arrived. The teacher sees it on that student's row of the Test, and can set the
grade with the "set grade" form that is already there. Nothing is graded and no score moves by itself.

## What the student is told

| When | Words |
| --- | --- |
| Time is up, last answer not saved, still offline | "Time is up. Your last answer had not reached MathMaster. Reconnect to the internet so your test can be turned in, and keep this page open." |
| Finished, the late answer has reached the server | "Your saved answers were turned in when time ran out. Your last answer arrived late, so it is not part of your score. Your teacher can see it." |
| Finished, it has not (yet) | "Your saved answers were turned in when time ran out. Your last answer has not reached MathMaster. Tell your teacher." |

The question is not shown again and cannot be changed. The last-two-minutes line ("turned in with the answers you have
entered") becomes "with the answers it has saved".

## What the teacher sees, and where

**On the Test's page, in the student's row** (`TestCycleControls.jsx`: Tests, the Test, the student's Actions):

> **1 answer arrived after time ran out.** Question 14 of 25: **77**. Arrived 10:52, 3 minutes after the end. Not graded.
> MathMaster cannot tell when it was typed. To give credit, set this student's grade.

The button opens today's form ("Set by teacher"), which already asks for a grade and a note, records who, when and what it
replaced, and can be undone. **So credit by hand needs no new code and no change to grading.** The page does not say whether
the late answer is right: that would mean grading it. The teacher reads the question and decides.

**One point for the owner.** Q172 says "on the student's Test in Grades". The form that sets a Test's grade is on the Test's
page, and Grades shows its result. This design keeps the form where it is. A line in Grades that opens the Test's page would be a
separate step, in a file that loads with the teacher's Home or near it.

## Which answers this must catch

Three ways the last answer misses the end, all to be driven: the device is offline; the save is held up on a slow line; and
**Next pressed within tens of milliseconds of the end.** Since the finding 22 fix a move waits for the box's last report before
it saves, so in that last moment the save leaves slightly later than it used to and may be refused. In that case the refused
save comes from a move, not from time running out, so the page must keep the copy there too, not only in `finish()`.

## Where it is stored

On the question's own server record, `examSessions/{session}/items/{question}`, in a new field `lateAnswer`: the answer, the
time the server received it, and the end time it missed.

- **Not on the session itself:** the server hands the session's fields to the student's browser unless each is left out by
  name, and that record is copied into the results.
- No browser can read or write that place today, so **the security rules do not change**.
- It goes when the student or the Test is deleted, because the session's records are deleted with it. The data map's row for
  it needs the new field named.

## The server still refuses it as a graded save

`saveSecureExamDraft` and `finalizeSecureExam` are **not touched**: a save after the end is refused as now. A new callable,
`sendLateSecureExamAnswer`, takes it only when all of these hold:

- it is the student's own Test, and that sitting ended because **time ran out** (not submitted, not ended by the teacher);
- the question was issued in that sitting, and what was saved for it is different;
- **the results are not released.** After that the answers are known, so it is refused;
- nothing is stored there yet: the first one stays. The same one sent twice is answered "stored" and changes nothing;
- it passes the same cleaning and size limits as a save.

It writes that one field and never the score, the answers graded, the Test's record or anything sent to Classroom.

## The device's copy

1. **Fixed at the moment time runs out.** Whatever is typed on an offline page after that is not kept or sent.
   It is kept when the last save at time up was refused or could not be sent. Every other copy goes, as today.
2. Sent after the finish is accepted, and again on "back online" while the page is open.
3. Deleted when the server says "stored", or refuses it for good.
4. If the page was closed, it is sent the next time **that student** opens that Test.
5. **Clean-up on a shared Chromebook:** the next Test screen opened on that device, by anyone, deletes any such copy older
   than **7 days**. Today's 12-hour limit would lose a Friday answer by Monday. Another student is never shown it: it is
   filed under the first student's sitting, and the server refuses it from anyone else.
6. **What is left over:** if no Test is ever opened on that Chromebook again, the copy stays until the browser's data is
   cleared. 7 days is this lane's suggestion; the owner may want less.

## The switch

It adds something to a screen, so it ships off: a district feature, `lateTestAnswers`, checked on the server as item analysis
is (`requireDistrictFeature`). Off, the callable refuses, the list says nothing, and the page deletes its copy as today. The
student's page learns it from the finish's reply, so the first load gains nothing.

## Every file

| File | Change | Needs the integrator's go-ahead |
| --- | --- | --- |
| `functions/testCycleFunctions.js` | The new callable; the late answer added to the teacher's list; one yes/no in the finish's reply | **Yes: callables.** The grading transaction in the same file is not touched, but the reply of `finalizeSecureExam` is |
| `functions/lib/secureExamItems.js` | Reads and writes the one field, in new functions | **Yes: this file also grades.** No existing function changes |
| `functions/functionsCommon.js`, `functions/platformEntry.js` (or wherever a new callable is listed) | Lists the callable | **Yes: callables** |
| `functions/shared/districtFeatures.mjs`, the list of district features | One name, off | **Yes: this lane may not edit those files at all** |
| `tests/integration/callableIsolation/*`, `tests/platform/tenancy/tenancyInventory.mjs`, `tests/platform/districtRequestCoverage.test.mjs` | The new callable's entries | Follows the callable |
| `src/services/secureExamService.js` | The call, and its sandbox version | No |
| `src/components/assessment/SecureExamContainer.jsx` | Keep, send, clean up, choose the words. Stacked on the Next fix | No (released to this lane) |
| `src/platform/assessment/secureExamNavigationModel.js` | The finished screen's sentences | No |
| `src/platform/student/timeLeftAlerts.js` | One line of words; pinned by a test; check the first load | No |
| `src/components/teacher/TestCycleControls.jsx` | The block in the student's row | No, if no other lane holds it |
| `docs/commercial/data-map.md`, `docs/commercial/data-export-and-deletion.md` | The new field; what stays on a device | The integrator's pages |

`firestore.rules`, the grading code and `adjustTestCycleGrade`: **no change.**

## How it would be proved

On the emulators: late answer stored, and the score, the graded answers and the Test's record byte for byte the same; refused
for a submitted Test, a released Test, another student, a question not issued; the reply lost and sent again stores one; the
server finishing the Test itself first, then the student returning; two students on one Chromebook; a copy of 8 days deleted
and one of 6 kept; switch off, all as today. The first cut is a course Test and Retest; practice tests are left out.

## Suggested order

1. The words and keeping the copy (page only). 2. The callable and storage. 3. The teacher's block. Each its own patch. The
words that promise "Your teacher can see it" ship only with 3.

## Questions left for the owner

1. The Test's page for the form, as today, with Grades showing the result: is that what Q172 means?
2. Is 7 days right for a copy on a shared Chromebook?
3. The page stops at the end time by the Chromebook's own clock, which a student who knows how can change. The teacher sees
   only when the answer arrived. Is that acceptable, since nothing counts without the teacher?
