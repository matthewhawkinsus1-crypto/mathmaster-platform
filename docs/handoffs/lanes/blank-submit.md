# Lane: blank submit

**The owner said yes to the two empty-answer patches a student sees (Q522).** They are in the second pull request below.

**LATE-ANSWER-MOVES and HOME-SAYS-LATE-ANSWERS-WAIT are pull request #991.** The owner said yes to its merge (Q479, Q484).

**Ready to open, two pull requests:** [small decimals in eight tools, then empty answers](../../../slice-patches/place-7-second/README.md),
for main `bbd2fce5a9fd`. Audited; the owner's yes is Q522 to Q524.

Merged: [LATE-ANSWERS-ON-RESULTS](../../../slice-patches/LATE-ANSWERS-ON-RESULTS.md) (#994) and
[the first eight of place 7](../../../slice-patches/place-7/README.md) (#1004).

## Questions for the owner

Each is built and audited. 1 and 2 apply after the two above as cut. None merges before a yes.

1. May student Home and the Assignments lists say "Waiting for your teacher" too, while a late answer waits? They still
   say "Closed" or "Missing" where the results page (Q471) does not. It adds 249 bytes to student Home. The warning
   before "Practice anyway" (Q494) sits on top of it. I recommend yes.
   [LATE-ANSWERS-ON-LISTS](../../../slice-patches/LATE-ANSWERS-ON-LISTS.md),
   [PRACTICE-WHILE-LATE-ANSWERS-WAIT](../../../slice-patches/PRACTICE-WHILE-LATE-ANSWERS-WAIT.md). No full run yet.
2. May the two lessons replaced with our own questions merge? I recommend yes.
   [OWN-LESSON-QUESTIONS](../../../slice-patches/OWN-LESSON-QUESTIONS.md),
   [OWN-LESSON-EXAMPLES](../../../slice-patches/OWN-LESSON-EXAMPLES.md).
3. May the count of stored empty attempts (read only) and the secure Test rule (switch off) merge? No screen changes.
   I recommend yes. Patches 3 and 4 in [the older set](../../../slice-patches/after-polish-set-a/README.md); they need
   their ledger records joined again.
4. May five tools stop calling a part right after a miss when it was not marked right? No mark, score or try changes; the
   words do (last row of the table below). I recommend yes. TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE (`blank-submit/0001-…patch`,
   audit ten: take). It needs its ledger records joined after the two above; no program line clashes.

First load, downloaded, patch 1 over main `df50a21a8`: student Home 835 bytes less, teacher Home 850 less, sign in 12 more.

| | Before | After |
| --- | --- | --- |
| Submit on an untouched exit ticket or classwork tool | ![One press with nothing entered: the only try is gone](blank-submit/submit-before.png) | ![Submit says to enter an answer first, and does nothing](blank-submit/submit-after.png) |
| The inverse lab with the number box empty and the wrong side chosen | ![It says the arithmetic is right](blank-submit/words-before.png) | ![It says the number box is still empty](blank-submit/words-after.png) |

Branch `claude/lane-blank-submit`, base `53cb8403cfd7`. The same work as four patches, in the order
they apply, is in "Delivery" below.

## What is delivered

1. **TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE** (box a). No mark, score or try changes.
2. **BLANK-SUBMIT-SPENDS-NO-TRY** (box a).
   - *The most serious row first.* Step Algebra's "rewrite this line", submitted untouched, was
     recorded as 75% credit. It now records nothing. Its own test: "Step Algebra: a rewrite submitted
     untouched records nothing, where it used to earn 75%".
     **Stored results can already hold that credit.** Nothing here repairs one; patch 3 counts them.
   - One rule for each tool (`functions/shared/serverGrading/blankRules.mjs`, read by `blankWork.mjs` beside it) says
     what the screen fills by itself. A test fails for a tool without one, and a generated test opens every tool in
     every mode.
   - **Thirteen tools that grey their own Submit** kept the browser's `disabled`, so Tab skipped it. The
     question frame lane found it. `GREYED-SUBMIT-IS-REACHABLE` in `slice-patches/` fixes it, on top.
   - The screen: on every other tool the button stays reachable by keyboard. It reads "Submit — enter an answer first", does
     nothing, and answers a press aloud. The words are 5.4 : 1 on the button in light, 5.6 : 1 in dark.
     The Work View rail and Enter follow the same rule. It holds in today's student view, in the new
     one (`?studentView=new`) and in the teacher's "View as student".
   - The server refuses an empty response from any device: no try, grade or evidence. That is the
     assignment grader, My Math Path, Corrections, Live Challenge and Recovery Practice, each run
     through its real callable on the emulator. Recovery is tested through its action, in the new cut only:
     this page first said it had been run, and it had not.
   - Two answers that could not be told from "nothing" are now choices: "No interval works" in the
     sign chart, "None of these is a solution" in the radical check.
   - Work that is right as it stands is never refused.
3. **BLANK-ATTEMPTS-COUNT** (a read-only tool, no switch). For the owner's own terminal:
   `node scripts/count-blank-attempts.mjs --project <id> --confirm-project <id>`. It prints counts by
   district and kind of activity, and the untouched rewrites with credit; no name or id. Every number
   is a floor: only the last counted attempt is stored, My Math Path keeps typed answers only, and Live
   Challenge and Corrections keep nothing to count.
4. **TEST-BLANK-IS-UNANSWERED** (box b, `TEST_BLANK_ANSWER_SWITCHES.useToolRule`, off as shipped).
   See "A secure Test" below.

### An older Live Challenge screen that meets the refusal

It shows the server's sentence, "Nothing was entered, so no try was used. Enter an answer first.", and
keeps the empty answer locked. Pressing Retry clears it with "That round has closed", and the student
can answer again while the round runs. No try or points are spent. Read in the old screen's code, not
run on an old build. The screen in this patch simply unlocks.

### A secure Test

With the switch on, a tool the student never touched is "unanswered" by the tool's own rule. **No score
moves**, by test for every tool a Test can carry and through the callables with two students: 0 before,
0 after. Work that earns any credit is an answer whatever the rule says. **Going forward only**: no
stored label, count or evidence is rewritten or removed.

- Of the 27 tools, six can be on a Test. Three were called answered while untouched: the data modeling
  lab, the systems workspace and the mapping diagram (when it asks analysis fields). The question
  engine's own two Test screens (function graph, step solver) save nothing until a student acts, and
  are left as they are.
- Where the label or the count is read, and what changes there:

| Place | What it reads | Changes a grade or an entitlement? |
| --- | --- | --- |
| Review before submitting, question list, exam bar | "no answer yet", answered count | No |
| Teacher's live table and Test rows | "in progress, 3 of 25" | No |
| Released review (student and teacher) | left blank, or wrong | No: both are 0 |
| Teacher's question analysis | "left blank" instead of a wrong answer | No |
| Test record `answeredQuestions` | the count | No: score, pass and retest rules read the score |
| Corrections plan | which skills were missed | No: the same plan off and on, by test |
| Mastery evidence at release | an unanswered item writes none | It is no grade; an untouched tool stops counting against the skill |

### Tool feedback: the survey

Fixed: Inverse and Composition Lab (every combination of parts), Data Modeling Lab ("Everything else is
right" when nothing else was asked), Function Investigation (an empty asymptote box), Systems Workspace
(an empty coordinate or point), and the elimination steps (after a reload or Undo, a wrong combination
was told "The y term is correct").

Listed, not fixed:

- Number line, "The graph is right but…": it can be said where no graph was asked. The grades 6 to 8
  lane holds `IntervalNumberLine.jsx`.
- Systems Workspace, older inequality questions: "Neither part is right yet" when one part was asked.
  It praises nothing.

The other tools' messages were read and claim a part is right only after checking it.

## Files shared with other lanes

- Tool-sample lane: keeps its lines in `QuestionEngine`, `submissionIngestion`, `gradingFunctions` and
  the Recovery actions. The Recovery refusal here sits just below the grading statement.
- Question-frame lane: the button's name still starts with "Submit".
- Grades 6 to 8 lane: a new mode needs a question in `tests/platform/fixtures/blankOpeningScenes.mjs`.
- Accessibility-fixes lane: holds one line of `QuestionEngine.jsx` (the outcome's colour), untouched here.

## Delivery

**Use the new cut of patches 2, 3 and 4.** They follow the Geometry tool and are in `slice-patches/`, with
base, tree, sha256 and checks in `slice-patches/BLANK-SUBMIT-SPENDS-NO-TRY.md`. Patch 1 below still applies.
The table and gates that follow are the first cut's.


The patches are in `docs/handoffs/lanes/blank-submit/`, stated base `53cb8403cfd7`. They apply in this
order with `git apply --index`; patch 2's browser checks read patch 1's words. After all four the tree
is this branch's, apart from this page and its folder.

| Patch | Files | sha256 | Tree after it |
| --- | --- | --- | --- |
| `0001-TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE.patch` | 18 | `2e0be22b9f932fcb5186738f31ec118114796898439ca4d223f150e42b996921` | `34f0577f5b1b` |
| `0002-BLANK-SUBMIT-SPENDS-NO-TRY.patch` | 154 | `4ba689755f228789225ef716cc026546524e6602a48ada2ca8485351de7cf962` | `1e1a2eeeb1ce` |
| `0003-BLANK-ATTEMPTS-COUNT.patch` | 8 | `057fd609a7f34c8e2be5ea61e0959d5b02a9262d1ae68a65367cd2530e1790c7` | `fa1e52b06f5b` |
| `0004-TEST-BLANK-IS-UNANSWERED.patch` | 12 | `304cab1081fe77a16d7b01561774da56c108c759a0b44d7cde8bd5f6d6866448` | `0f677c595727` |

**Merging onto today's main (`32a5b9bb4`):** one conflict, in the ledger record
`docs/plans/switch-ledger/src/components/liveChallenge/LiveChallengeStudent.jsx.json`. Keep both sides'
lines, then run `node scripts/switch-ledger.mjs --base origin/main --head HEAD --write-pending` to put
them in order. Tried in a throwaway merge: the ledger and its 14 tests pass, and so do the Live
Challenge and blank-answer tests.

### Gates

- Full platform suite: 22,098 tests, 22,095 pass, 2 skipped, 1 failed. The failure is a time limit
  (the answer-only inventory, 90 s against 60 s while browsers ran); alone it passes, in 7.8 s.
  Run at `f0a500a06`; the one later change outside this page is a test in `tests/tools`.
- `tests/tools`: 2,032 of 2,032, after patch 1 alone and after all four.
- Emulator: 60 of 60 for the callables (assignment, Path, Corrections, Live Challenge, Recovery, secure
  Test, graph rush, line graph), My Math Path journey 12 of 12, count tool 2 of 2.
- Switch ledger exits 0 after each of the four patches. Lint exits 0. The build passes.
- First load, bytes as written / as downloaded:

| | Base | This branch |
| --- | --- | --- |
| Sign in | 431,517 / 136,908 | 431,517 / 136,914 |
| Student home | 2,173,760 / 707,610 | 2,176,917 / 709,054 |
| Teacher home | 2,520,352 / 821,342 | 2,523,509 / 822,764 |

- Browser: `tests/browser/blankSubmit.mjs` is keyboard only at 1366x768, in today's view, the new view
  and the teacher's "View as student". The drivers that touch these tools pass, among them the secure
  rich tool run (490 checks) and the Test lifecycle run (81).
- **One browser driver still fails here**: `secureExamNavigation`, "backtrackJourney", on a window
  resize the browser refuses. It fails the same way on the untouched base in this container.
- Planted faults turned the tests red for each patch.

## The server decides every mark it can

`slice-patches/SERVER-DECIDES-EVERY-MARK.md` (box d, a fix). The server decides the mark on every question it can
mark itself. **It needs a Functions
deploy.** A question the server has no grader or key for is unchanged: whether to change that is the owner's call.

### What the deploy must include

For #929 and SERVER-DECIDES-EVERY-MARK together, worked out with the release script's own import graph from main
`e9327740c`: these 57 functions. The script adds `platformBuildInfo` itself.

```
advanceSectionRecovery,allowLatePassAfterSolutions,applyWorkspaceDraftRecovery,assignTestCycleSessions,attachTestCycleContract,awardRewardGrant,checkLatePassUse,checkPracticePassUse,combineStudentAccounts,commitAssignmentContentUpgrade,commitRecoveryContentUpgrade,familyOutreach,finalizeAbandonedSecureExams,finalizeSecureExam,finalizeStudentResponseCheckpoints,finishLatePass,getClassTeamsOutlook,getLatePassClassSummary,getMyTeamsGrades,getStudentPersistenceRecoveryReport,getStudentRewards,getStudentSecureExamReview,getStudentTeamsGrades,gradeTestCyclePreviewItem,ingestStudentSubmissions,inspectStudentResponse,issueNextQuestion,issueSecureExamQuestion,issueTestCycleCorrectionQuestion,loadMyReviewWork,overrideStudentResponseGrade,preflightTestCycleAssignment,preflightTestCycleCandidate,previewAssignmentContentUpgrade,previewRecoveryContentUpgrade,previewTestCycleSecureItems,proctorExamAction,publishAssignmentToClassroom,publishAssignmentToClassrooms,recordClosedPractice,redeemPracticePass,resolveHeldSectionRecovery,resolveStudentPersistenceHold,reviewRetroactiveAccommodation,revokeRewardGrant,runTestCycleBulkAction,saveSecureExamDraft,setLatePassClassPolicy,submitPathResponse,submitSecureExamResponse,submitTestCycleCorrectionResponse,sweepStudentResponseCheckpoints,syncGradeToClassroom,syncSectionGradeToClassroom,undoLatePassUse,undoPracticePassRedemption,useLatePass
```

- #929 alone reaches 22 of them, all in the list. The one that records students' work is `ingestStudentSubmissions`.
- The release script also marks `functions:path-admin` and Hosting, because both carry the shared files.
- Checked again on main `c9734b4b6`: the same 57 for these two changes. Main has other server changes since, which reach
  more functions, and one changes a seed file, for which the script answers every function.
- The list covers only these two changes. If older merged work is still waiting to be deployed, run the script
  without `--functions` and it works out the list from what is live.
- DOL-QUIZ-SERVER-MARKED-ONLY adds no function; it goes live with Hosting.
- AUDIT-SERVER-MARKED-ONLY adds two: `commitFullAssignmentRepair` and `createAssignmentContentVersion`.

## A DOL and a Quiz hold only questions MathMaster marks (the owner's Q235)

![Assignment Review stops two DOL questions and says what to use instead](blank-submit/preflight-dol.png)

The two sentences a teacher can read:

- "Question 39 (DOL Q1) cannot be in a DOL: MathMaster cannot check its answer, so the score would come from
  the student's device. Use another question type, or move this question to Classwork or Practice."
- For a question written in the student's browser, the last sentence is "Use a Question Family, write one
  question with its answer, or move this question to Classwork or Practice."

**The owner said yes to both patches (Q295).** `DOL-QUIZ-SERVER-MARKED-ONLY` is open as #945;
`AUDIT-SERVER-MARKED-ONLY` follows it in its own pull request.

**What it costs:** a teacher who edits or republishes an older assignment that already holds such a question
is stopped until it is changed. None of the repository's 57 lesson files has one.

**For the owner (Q262):** a DOL or Quiz that is already published is left alone. Students keep working in it, it
keeps counting, and its grades do not change. The check runs only when a teacher publishes, edits or republishes.
It then names each question it stops, by number and section, and says why, in the words above.

Full Assignment Audit's two commits do not go through Pre-Flight, so the server refuses there, in the same
words (its own patch, on top).

**Known gaps, not built:**

| Route | What happens today | What closing it would take |
| --- | --- | --- |
| Repair from Library | Copies a Library question into an assignment without this check | The server check already written for Full Assignment Audit, called before that repair writes, with its own emulator test |
| Live content upgrade | Moves an assignment to newer content without this check | The same call before the upgrade writes, and a decision on an assignment that already holds such a question: refuse the upgrade, or leave that question as it is |

## Part (a): what happens on the base, before these patches, when Submit is pressed with nothing entered

How it was checked: 151 question scenes in the real question frame at 1366 x 768 as an exit
ticket (Submit read, pressed, and Enter pressed in the first empty box); the captured work of
every scene that sent something was then run through the server's own ingestion and Path grading
code; and one tool (inverse and composition) was driven through the whole app with the harness's
server ingestion on.

### Both faults are real

- **Fault 1, whole app:** the button reads "Submit — your only try" and is live. One press on the
  untouched exit ticket: receipt `accepted`, record `expired`, 1 try, 0%, marked by the server.
  The question closes with "Incorrect" and "That was your only try."
- **Fault 2, whole app:** a restriction question with the number box left empty and the wrong side
  chosen says "The arithmetic is right, but the domain restriction is not." The mark (0%) is right.

### Where it differs from the report

- **17 tools, not 14.** Also live when untouched: Transformations (match view, whose graph opens on
  a default), Representation Bridge (the linear board; the multiple representations board asks
  "parts are still empty" first, then offers "Submit anyway"), and the Systems Workspace
  inequality builder.
- **One blank earns marks.** Step Algebra's "rewrite this line" screen, submitted untouched, is
  recorded as **75% credit** and the try is spent.
- **Enter in an empty box sends nothing** in any scene that has a box. The stray press that costs a
  try is Enter, Space or a click on the Submit button itself.

### The 27 tools

"Live" means pressing it sent an attempt; the server then marked it wrong and counted the try.

| Tool | Submit when untouched | What is sent |
| --- | --- | --- |
| **stepAlgebra2** | live | **the rewrite view sends the opening equation and scores 75%**; the others send 0 steps |
| complexPlaneLab | live | empty boxes |
| exponentialLogBridge | live | empty boxes |
| functionInvestigation2 | live | empty boxes or choices |
| functionOperationsLab | live | empty boxes |
| intervalNumberLine | live | no intervals, empty boxes |
| inverseCompositionLab | live | empty boxes and the given `x`; the derivation view sends the opening equation, 0 steps |
| parabolaGeometryLab | live | empty boxes |
| polynomialWorkshop | live | empty boxes; two views add a `choicesOpenUnanswered` flag |
| regressionCalculator | live | empty table, no run, no choices |
| relationMapping | live | no points, arrows or text |
| representationBridge | live (linear); asks first (multiple representations) | empty boxes |
| representationMatch | live (context view); grey (graph view) | empty choices |
| sequenceExplorer | live | empty boxes, no points |
| signSolutionAnalyzer | live | nothing selected |
| systemsWorkspace | live (inequality builder); grey or no button in the other views | empty build with counters at 0 |
| transformationsLab | live (match); grey (identify) | the default graph, a = 1, h = 0, k = 0 |
| constraintFunctionBuilder, dataModelingLab, expressionMeaning, graphing2, linearTableWorkbench, matrixLab, openSortBoard, radicalWorkshop, responseFormats | grey | nothing |
| solutionReview2 | no Submit | nothing |

Not run, read only: other views of these tools that have no scene (Transformations point map,
describe and anchor, for example) also have no check on their button.

### Other answer types

Typed answers, tables, several-part answers, choices, ordered pairs, fractions, number lines, graph
questions, multi-step questions and the STAAR formats all keep Submit grey until complete. One
exception: a graph analysis question whose authored parts the screen cannot read opens as already
complete and can be sent blank. It was seen in a test scene, not in a lesson.

### The server, by activity

| Activity | Blank tool work | Blank typed answer |
| --- | --- | --- |
| Assignment, Practice, Warm-Up, exit ticket | accepted, marked wrong, try counted, grade written | not sent by today's app |
| Deadline | never turned in: only complete work is | same |
| My Math Path | counted and wrong for number line, mapping, regression, data modeling, function graph, several-part and the ordered-pair system; refused with no try for algebra, step algebra, systems workspace, graphing | counted and wrong |
| Corrections | same grader as the Path, so the same tools spend one of the three tries | counted and wrong |
| Live Challenge | same grader as the Path: the round is locked as answered wrong. The end-of-round send skips empty work | the lock button is grey until answered |
| Recovery Practice | recorded incorrect and the item is used up | refused, not recorded |
| A teacher's "View as student" | marked wrong on screen; nothing is recorded | the button is grey |

At this first look they were run at the grading function. The fix is proven through the callables.

### What a secure Test does today (nothing here is changed)

- The student moves freely. "Save answer" and the automatic save keep a draft; no try is spent.
- At the end, or when time runs out, each item is graded once from its draft. No work is recorded
  as `unanswered`, score 0, and is not mastery evidence.
- "No work" is a general reading, not a per-tool one. A number or yes/no setting that a tool opens
  with counts as work, so an untouched data modeling lab is recorded as **answered and wrong**
  instead of unanswered. The score is 0 either way; the answered count and the mastery evidence differ.

The ordered-pair system grader also reads two blank boxes as (0, 0), so a blank sent to it would be
**correct** on a question whose answer is the origin. Today's screen keeps Submit grey there.

The lead answered on 2026-12-22: use the same rule, as its own patch behind a new switch (above).

## Polish notes

Raised only.

- Exit ticket: after a miss the page says "Exit ticket (DOL) complete ✓ section milestone" directly
  under "That was your only try."
- After a miss in class, a closed tool's button changes from "Submit" to the tool's own words
  ("Check function reasoning"), greyed.
- After a miss the inverse lab shows "Not yet" with the same sentence twice (the second copy may be
  for screen readers; not checked).
- On a phone, the regression calculator's number pad stays open after Submit and covers the result until
  the student presses Done.

## Step credit for real progress

`slice-patches/STEP-CREDIT-FOR-PROGRESS.md` (box a; needs a Functions deploy). This is the second cut. The first
said every solve ended at the same credit; an auditor found honest solves that did not, and they do now.

**The owner said yes (Q283); it is open as #951.** In Step Algebra, a student who solves a usual way ends with the same step credit as today.
A few see less partway, so one who stops there can have less: in -3x + 6 = 3, dividing by 3 first shows 0 after that
move where it was 33, and 90 when solved. A correct step that leads nowhere no longer adds credit. One honest
habit still ends one step lower: writing x + 2x as 1x + 2x before adding (x + 2x = 9 ends at 67% where it was
83%). Final answers are marked as before, and no stored credit changes. The table is in the patch's note.

## Work that reaches the server late

The server trusts a time the device sends. Four patches on the newest main. `REOPENED-WARM-UP` lands first, on
its own:

| Patch | What it does | Owner's yes |
| --- | --- | --- |
| `COUNT-LATE-ARRIVALS` | A read-only count for the owner's own terminal. Run by nobody yet. | none needed to merge a tool; running it is the owner's |
| `REOPENED-WARM-UP` | A fix. When a teacher opens a Warm-Up again after the assignment closed, the server reads that from the assignment. | Q289, yes; merged as #948 |
| `ANSWERS-AFTER-SOLUTIONS` | After a student opens the solutions of closed work, a later answer for it is not counted. | Q278, yes; open in #958 |
| `LATE-ARRIVALS` | Work that arrives after the close waits for the teacher, unless the server saved the same answer before the close. | Q276, Q278 and Q307 (merge it third), yes; open in #958 |

The last three need a Functions deploy, before Hosting. `LATE-ARRIVALS` adds one function, `reviewLateAnswers`.
The count: `node scripts/count-late-arrivals.mjs --project <id> --confirm-project <id>`. It prints numbers only.

**The owner said yes (Q278):**

1. After a student has opened the solutions, an answer that arrives later is not counted. Work finished before the
   close still counts while the solutions are unopened. The page first waits for that device's own answers to be
   sent. A student whose answers sit on a second device that is offline loses them.
2. An answer that arrives within 10 minutes of the close counts by itself, for a slow connection.
3. Until the teacher decides, a waiting question stays unanswered in the gradebook.

**For the owner to know:** a try the teacher does not count uses up none of the student's tries. The lane chose this,
because the try is not recorded.

One step of a step-by-step question that arrives after the close always waits for the teacher: no saved draft holds it.

**The words.** A student reads "Your answer arrived after the assignment closed. Your teacher will decide if it
counts." Before the solutions, if answers are still on the device: "Your answers on this assignment are still being
sent. Wait a moment, then try again." A teacher reads "Answers that arrived after the close", with Count and Do not
count for each student and assignment.

### The new teacher view's Home says when late answers wait

**Needs the owner's yes. Nothing here is in #958.** In the new view, late answers show only in Grading, To review. A
teacher who does not open that screen is not told, and an answer nobody decides stays out of the grade. The
classic Home already shows them.

`HOME-SAYS-LATE-ANSWERS-WAIT` adds one row, first under "Needs you":

> **Answers that arrived after the close (2)** · Not in the grade until you count them  [Open To review]

| Laptop | Phone |
| --- | --- |
| ![Home with the row](blank-submit/home-late-1366-light.png) | ![The same on a phone](blank-submit/home-late-390-light.png) |

- The count is one for each student and assignment, as To review lists them. The words are To review's own heading.
- The button opens To review on all classes, because the count is of all this teacher's classes.
- No student is named: Home is often on the projector.
- With none waiting there is no row. While a class is in session nothing is asked and nothing is shown.
- If the server cannot be read: "Late answers could not be read. Try again".
- The Grading card counts them too: "Late answers: 2". **The card also changes for reviews and questions:** pressing it
  now opens To review on all classes, because its number counts all classes. Today it keeps the class chosen at the
  top, so it can say 2 and open a page that lists none. The cost: the press clears the class chosen at the top, so a
  teacher who goes on to the Gradebook chooses it again.

**Fourth cut, 24 December 2026, on LATE-ANSWER-MOVES.** An answer now follows its student, so Home asks as To review
asks: this teacher's classes, the students in them now, and for the administrator the students in no class. Without
this the count would leave out an answer that came from another class. The words and the look are the same.

- Base tree `3ba4f7794bd6` (main with #988, #954, #990 and LATE-ANSWER-MOVES), tree after `a41397f0590a`, sha256
  `7453e1fca5ec`. It lands after LATE-ANSWER-MOVES and not before.
- The owner's yes to the row: Q329. Audit nine's TAKE was on the third cut; this cut goes to audit seven.
- Run on this cut: the three platform files about it, 40 of 40; the four late-answer journeys on a laptop and a phone,
  light and dark, 16 of 16; lint and the switch ledger clean. The full suite has not been run on this cut.
- First load, downloaded: teacher Home 1 byte more, student Home 7 more, sign in 3 more. The program is fetched only in
  the new view, so this is only how the files compress.
