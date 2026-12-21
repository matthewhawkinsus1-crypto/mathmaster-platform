# Integrator housekeeping lane: why its hunks have their boxes

## WORKED-EXAMPLE-LAZY (2026-12-20): every hunk (d) a fix

**`src/QuestionEngine.jsx`**

Before this change, every Step Algebra question built its worked example ("Try a similar one") by
playing the sibling equation move by move on the engine. That happened in the render that puts the
question on screen: about 200 parses and 0.15–0.3 s of one long task at 4× CPU, whether or not the
student ever opened the example (`docs/plans/2026-12-19-step-algebra-parse-count.md`).

Now the render builds the example unplayed, and plays it in the render that needs it:
- where it may open by itself;
- when the student opens it;
- once the question is closed;
- and from then on for that question.

This is a fix: for today's district it removes that wait from arriving on a Step Algebra question
whose example is on request. Nothing shown changes:
- Whether "Try a similar one" is offered is the same. The unplayed example is there exactly where the
  played one is, checked over every Step Algebra question in the repository at twelve seeds.
- The example shown is the same played example.
- An example that opens by itself (Classwork, the first questions on a skill) is still played on
  arrival, so its pop-up still arrives with the question.

One timing change, measured: pressing "Try a similar one" on a question whose example was not played
yet plays it in that press. The pop-up comes about 0.13 s later than before: 196–228 ms instead of
62–104 ms on the Chromebook and phone profiles. Nothing else is shown meanwhile.

No switch: it changes nothing a student or teacher sees, and the owner asked for it as a fix. The test
is `tests/platform/workedExamplePlayedWhenWanted.test.mjs` (mutation-checked).

**`src/platform/supports/workedExample/examplePlayer.js`**

`workedExampleFor` gains `playStepAlgebra`, true by default, so every other caller is unchanged.
`false` leaves only the Step Algebra family sibling unplayed.

**`src/platform/supports/workedExample/stepAlgebraReplay.js`**

`isSolvedEquation`'s answer and the read sibling equation are now kept, as the moves already were
(`playedMoves`). Writing the built-in moves and replaying them then works each answer out once: about
20 fewer parses an example. The output is byte for byte the same over 922 examples:
`tests/platform/stepAlgebraReplayOnce.test.mjs` compares each with its sha256 from main 870565b.
