# Lane review of a student's Chromebook day (finding 1, SUBMIT-GRADES-WHAT-IS-SHOWN): why each box

One change, in one source file, `src/QuestionEngine.jsx`. Every box is d (a fix to live behaviour, not behind a switch;
whether it opens is the integrator's decision).

On a page that has stalled, Submit and Enter acted before the last keys had been reported, so an earlier complete answer
was sent while the box showed the new one. `handleSubmit` now waits for the reports already on their way, then until the
answer state has held still for two renders, and only then acts, by the same checks as before. Nothing else that submits
is changed (the step algebra auto-submit keeps its own delay). No grading code, no server code, nothing in what the server
accepts: the same `onGrade` call is made with the same fields.

Proof: `tests/browser/teacherWorkflow/submitWhatIsShown.mjs`, six cases, each a change made in a stall: over an earlier
answer with Enter and with the Submit button; a first answer with Enter; the second part of a two-part question; the second
step of a composed question; an exit ticket with Enter twice (700 ms). Red 6 of 6 on main, green 6 of 6 here. It is run by
hand; no workflow calls it yet.

Which half does what: both are needed.

- Without the timer (acting from the click itself), with the processor slowed 8 and 12 times, 8 of 40 tries graded a
  half-typed answer; with it, none of 40.
- Without the "held still for two renders" wait, a composed question sends the answer its step held before the change: the
  composed case is red, the other five green (the audit saw the same 6 times of 6). Its steps report through one more
  effect than a box does.

What a student may notice: a submit acts a few renders later than it did. A second press while it waits is ignored.

Known cost: a tab closed or reloaded in the instant after Enter can lose that submit. The answer stays in the box, shown as
not submitted, so nothing is lost but the press.
