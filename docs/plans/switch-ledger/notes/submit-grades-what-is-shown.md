# Lane review of a student's Chromebook day (finding 1, SUBMIT-GRADES-WHAT-IS-SHOWN): why each box

One change, in one source file, `src/QuestionEngine.jsx`. Every box is d (a fix to live behaviour, not behind a switch;
whether it opens is the integrator's decision).

On a page that has stalled, Submit and Enter acted before the last keys had been reported, so an earlier complete answer
was sent while the box showed the new one. `handleSubmit` now waits for the reports already on their way, then until the
answer state has held still for two renders, and only then acts, by the same checks as before. Nothing else that submits
is changed (the step algebra auto-submit keeps its own delay). No grading code, no server code, nothing in what the server
accepts: the same `onGrade` call is made with the same fields.

Proof: `tests/browser/teacherWorkflow/submitWhatIsShown.mjs`, three cases: over an earlier answer with Enter and with the
Submit button, and a first answer with Enter. Red 3 of 3 on main, green 3 of 3 here. It is run by hand; no workflow calls
it yet.

Which half does what. Without the timer (acting from the click itself) the driver stays green, but with the processor
slowed 8 and 12 times 8 of 40 tries graded a half-typed answer; with it, none of 40. Without the "held still for two
renders" wait nothing measured went wrong (40 of 40 right): it is kept by reading, for a composed question, whose stages
report through two effects, and it is not shown to be needed by any test here.

What a student may notice: a submit acts a few renders later than it did. A second press while it waits is ignored.
