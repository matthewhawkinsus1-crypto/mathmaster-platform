# Submit with nothing entered spends no try (lane: blank submit)

Every hunk of BLANK-SUBMIT-SPENDS-NO-TRY is box **a**: it acts with every switch off, a student sees it, and it needs the owner's own yes before it merges. None has been given yet.

What a student sees that is new: an untouched tool's button reads "Submit — enter an answer first" and does nothing; the sign chart has the choice "No interval works", and the radical check "None of these is a solution". What changes underneath: the server records no attempt, grade or evidence for an empty response, from any device. An answer that is right as it stands is never refused. A secure Test is not changed.

Tests: `tests/platform/blankSubmitSpendsNoTry.test.mjs` (every tool, every mode, generated), `tests/integration/blankSubmitIngestion.test.mjs` and one case each in the Path, Live Challenge and Corrections suites (the real callables), `tests/browser/blankSubmit.mjs` (keyboard only, both student views and the teacher's preview).

# Tool feedback says what is true (same lane)

Every hunk of TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE is box **a**: with every switch off a student reads different words after a miss, in five tools. No mark, score or try changes. It needs the owner's own yes; none has been given. Tests: `tests/tools/toolFeedbackSaysWhatIsTrue.test.mjs` (the inverse lab: every combination of right, wrong and empty parts in every view).
