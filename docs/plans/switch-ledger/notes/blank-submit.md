# Submit with nothing entered spends no try (lane: blank submit)

Every hunk of BLANK-SUBMIT-SPENDS-NO-TRY is box **a**, but for the moved code named at the end: it acts with every switch off, a student sees it. The owner said yes (Q522).

What a student sees that is new: an untouched tool's button reads "Submit — enter an answer first" and does nothing; the sign chart has the choice "No interval works", and the radical check "None of these is a solution". What changes underneath: the server records no attempt, grade or evidence for an empty response, from any device. An answer that is right as it stands is never refused. A secure Test is not changed.

Tests: `tests/platform/blankSubmitSpendsNoTry.test.mjs` (every tool, every mode, generated), `tests/integration/blankSubmitIngestion.test.mjs` and one case each in the Path, Live Challenge and Corrections suites (the real callables), `tests/browser/blankSubmit.mjs` (keyboard only, both student views and the teacher's preview).

## The save line after a refused blank

Box (a), with the rest of BLANK-SUBMIT. A page opened before this change can still queue an empty answer.
The server drops it, and the page used to say "This change was not accepted because the assignment is no
longer available", which is false. Once the new page is loaded, a queued blank is answered with "Nothing
was entered, so no try was used. Enter an answer first." Other refusals keep their words.

## An empty answer that arrives after the close

Box (a). Main holds a late answer until the teacher decides (`functions/shared/lateArrivals.mjs`). An empty one is refused as
empty instead, so no teacher is asked to decide on nothing. `tests/integration/callableBoundaries/lateArrivals.test.mjs`.
In the save line, waiting work is told before an empty answer when one tally has both.

## What loads with Home

Box (c). `bindToolGrader` moves from `toolGraderDefinition.mjs` to `toolGraderBinding.mjs`, and each tool's grader imports it from
there. The rules for what an empty answer is, `blankRules.mjs`, are a file of their own too. Both load with a question and
not with Home; `tests/platform/blankSubmitSpendsNoTry.test.mjs` holds that.

Box (c) too, for Plane Space (switch off). Its lane wrote its rule: the planes as the question opened them, or no moves.
`blankRules.mjs` holds that rule beside every other tool's; a browser build with the switch off drops it, and the server always
has it. `tests/tools/planeSpaceBlank.test.mjs` asks the rule and the bound grader.

# A Test reads an untouched tool as unanswered (same lane)

Every hunk of TEST-BLANK-IS-UNANSWERED is box **b**: behind `TEST_BLANK_ANSWER_SWITCHES.useToolRule` (`functions/lib/testBlankAnswer.js`), off as shipped. Off, `savedWorkIsAnswer` returns true before it reads anything, so the three places that ask it get exactly today's `payloadHasWork`. On, an untouched tool on a Test or Retest is unanswered: the "no answer yet" label, the answered count and the teacher's "left blank" follow, and the item writes no mastery evidence when the Test is released, as any unanswered item does today. **Going forward only:** no stored evidence, label or count is rewritten or removed. No score moves: work worth any credit is an answer whatever the rule says.

**The switch on, as a patch of its own (box a; Q913).** `useToolRule` goes to true. It needs a server release and no website or rule change. A Test already submitted keeps what it has; a Test open on the day is read by the new rule from its next save, and when it is handed in. To turn it back: the constant to false, and a server release.

Tests: `tests/platform/secureTestBlankAnswer.test.mjs` (every tool a Test can carry, off against on), `tests/integration/secureTestBlankAnswer.test.mjs` (two students through the real callables: score, grade and Corrections the same; label, count and evidence differ).

# Tool feedback says what is true (same lane)

Every hunk of TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE is box **a**: with every switch off a student reads different words after a miss, in five tools. No mark, score or try changes. It needs the owner's own yes; none has been given. Tests: `tests/tools/toolFeedbackSaysWhatIsTrue.test.mjs` (the inverse lab: every combination of right, wrong and empty parts in every view).
