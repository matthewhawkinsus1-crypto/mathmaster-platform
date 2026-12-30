# Audit for track 13: moving examples

**Lane:** its branch is `claude/lane-polish-fixes-question-screen`, read at `5e69da4e9`. No track 13 piece is on it yet.
**Status, 30 December 2026: ready, and waiting for the lane's first piece. No verdict is given on anything yet.**

## What I have done

- Read the brief, the TWENTY TRACKS rules, and the README of `launch-trial-other-side`.
- Launch line fetched: `ad2e1ba374aa` (tree `e0e6a530627c`). `npm ci` done there, at the root and in `functions/`.
- Sealed rig (`8590bdb9345e`) brought up once on that tree. Its last line: `chromium 159.0.8154.112: proved`. Stopped again.
- Read: the lane's design page (`docs/plans/2026-12-30-more-moving-examples-design.md`), `examplePlayer.js`, `stepAlgebraReplay.js`, `movingPlan.js`, `movingStage.js`, `similarProblem.js`, `authoredExampleGuard.js`; part of `MovingBoard.jsx`; the head of `workedExampleMathsAudit.test.mjs` and of `measure.mjs`.

## Not done

- No test suite, build comparison, first-load measurement or browser walk of an example. There is nothing to compare yet.
- None of the design page's sample problems or counts has been checked by me.

## What I will do with each example

1. Take the problem alone and solve it myself, before I open the lane's steps.
2. Compare each step, each number and the final answer with mine.
3. Read the question it is offered on, and every other question on that assignment. The example must not show an answer that will be marked.
4. Draw it again with other seeds, because the numbers are made fresh each time.
5. Check that it never shows on an exit ticket, quiz or test.
