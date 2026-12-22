# Lane: live-challenge-modes-design

Branch `claude/lane-live-challenge-modes-design`, on main `3c11bfcef`. Reports to the lanes lead. Design only; no product file is changed.

**The page:** [docs/plans/2026-12-22-live-challenge-click-and-compute-design.md](../../plans/2026-12-22-live-challenge-click-and-compute-design.md). Pictures: `docs/plans/assets/2026-12-22-live-challenge-click-and-compute/`.

## Newest first

**2026-12-22: the page is whole.** Three games: Move It (Geometry), Turn To It (Precalculus), Slide the Tangent (AP Calculus AB). Eight drawings: five student screens, setup, projector open and closed.

What ran, in scratch only, nothing committed:

| Check | Result |
|---|---|
| `GEOMETRY-A` and `A2` applied to `d542afea7`; 3,000 items made at each level | 2,999, 2,994 and 3,000 different |
| Move It's worked item 2, made and marked by that code | right answer right; the clockwise turn refused |
| The same maker with `NEW_COURSES` off | runs |
| Every value of sin, cos and tan in the exact table, and squares of sin and cos | all solutions fall on the 24 places; 27 answer sets |
| Slide the Tangent: 2,186 curves, exact fractions | 11,098 slope items; 6,578 find-the-point; 728 average-slope |
| The eight drawings, 1366 by 768 in Chromium | no text overlaps or runs off the page |

**Not run:** the test suite, a build, first-load bytes, emulators, any product screen. `node_modules` is not installed here.

## Verdicts and rulings received

**2026-12-22, from the lanes lead, a standing instruction from the owner for every lane:** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `## Polish notes`, one row each." The table below uses the shape the lead gave.

No verdict on the page yet.

## Questions for the owner

CC-1 to CC-6, at the end of the page, each with a recommendation.

## For the lanes lead

1. **Sound.** The brief says sound is off by default by the owner's decision. On main a student's sound starts **on**, unless the computer asks for less motion (`src/platform/liveChallenge/liveChallengePlayerSound.js`, `createPlayerSound`). The "off by default" I can find is Q211, about the lesson tools. The page changes nothing about sound. Which is right?
2. **Paths in the brief.** The think tank's page is `docs/plans/2026-12-22-tools-reimagined.md`, not `docs/handoffs/lanes/tools-think-tank.md`. `liveChallengeDraw.mjs` is not on main; it is new in LIVE-CHALLENGE-LEVEL-NOT-ASKED.
3. **The careful clock and guessing repair** are on `claude/lane-live-challenge-game-design` (LC-19 steps 1 and 2). This work would build after both.
4. **Before any build,** the integrator's go-ahead by file is needed for the class list in `LiveChallengeTeacher.jsx`. The full list of files is in part 3 of the page.

## Polish notes

Raised only, nothing fixed. Newest at the top. Both rows were read in the code of main `3c11bfcef`; no screen was opened.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Live Challenge results after a Rush or Graph the Line round (teacher: Live Challenge, create the game, play a round) | Two students with the same work and the same share right get different places, because the earlier finish wins. The accepted rule (LC-6) says they tie. It is on the game design page's build list, step 3, not started | no | student, teacher, visitor | `functions/shared/liveChallengeModes.mjs`, the `questionSet.round` ranking, `lastCorrectCompletionElapsedMs` | none: read in code |
| Student's first page after sign-in | Nothing to see. The page probably loads the server calls for the Rush and Graph the Line games before any game is opened. Not measured | no | student | `src/App.jsx:338`, `src/app/student/useLiveChallengeInvite.js:9`, `src/platform/liveChallenge/liveChallengeService.js` | none: read in code |

## To resume

Read the page, then this file. Next is the owner's answers, then a build lane takes step 1 of part 4.
