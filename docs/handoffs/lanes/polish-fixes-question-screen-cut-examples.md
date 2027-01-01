# Worked examples cut off on main today

1 January 2027, on main `39c9edb0c258`, with every switch as shipped. For the lanes lead's order of 04:09 UTC. **A count, no patch.**

## What is wrong

In a worked example, a formula in the problem, in a written step or in the answer is drawn in one piece. Where it is wider than the slide, its end is cut off and cannot be scrolled to. (Put right at 16:30 UTC: the problem kept in sight above the slide can be reached by moving the whole pop-up sideways; a step or an answer cannot.) It is not only large text: **on a phone at ordinary text some students cannot see the end of the answer.** On a Chromebook at 1366 by 768 and ordinary text nothing is cut.

## How many

The lessons hold 1,664 questions; 873 of them have a worked example. Each was made for five made-up students, three examples each, and every text with a formula was measured in the player's own styles and widths: 5,925 different texts.

| Screen width and text size | Questions with an example that is cut | In how many lessons (of 55 files) | Still too wide after a break at the equals sign |
| --- | --- | --- | --- |
| 1366 px, ordinary | 0 | 0 | 0 |
| 390 px, ordinary | 20 | 10 | 5 |
| 360 px, ordinary | 28 | 12 | 6 |
| 320 px, ordinary | 46 | 15 | 15 |
| 390 px, 150% | 108 | 20 | 35 |
| 360 px, 150% | 123 | 23 | 48 |
| 320 px, 150% | 172 | 26 | 94 |
| 390 px, 200% | 176 | 26 | 108 |
| 360 px, 200% | 180 | 28 | 134 |
| 320 px, 200% | 216 | 33 | 172 |
| 1366 px, 200% | 20 | 10 | 5 |

A question is counted if any of its fifteen made-up examples is cut, so one student may not meet it. By slide, at 390 px and ordinary text, in different texts: 34 written steps, 20 answers, 11 problems.

**Checked on the real question page**, one made-up student, 390 by 844, ordinary text. Of the 20 questions counted there, 18 opened an example and 15 were cut, by 13 to 276 px. Of 20 questions not counted, 19 opened one and none was cut. The measure reads about 10 px low against slides measured on the real page, so it leaves a few out rather than putting any in.

Picture: `polish-fixes-question-screen-pictures/examples-cut-390-ordinary-text.png`. The test had moved these slides 16 px sideways, which a student cannot do, so a student sees 16 px less of the end than is shown.

## What a mend would change

- **The break after the equals sign is not enough by itself.** It mends 15 of the 20 questions at 390 px and ordinary text. Long lists, such as the possible rational zeros, have no equals sign to break at. They need the scrolling line and the fade as well, as in `slice-patches/moving-step-wide-words/`.
- **The lines, in `src/platform/supports/workedExample/WorkedExamplePlayer.jsx` on main:** line 535, the problem kept in sight above the slide (`data-example-problem`); and lines 549 to 551, the problem, written step and answer (`data-example-show`). The rule itself would be a new file beside it, loaded only with the player.
- **The break needs a guard** for an equals sign inside `\\left( … \\right)` or a cases block, and for a price in the words (track 6's auditor).
- Where a formula fits today, nothing would move.

Not counted: the boards of the tool replays, which scroll already; examples in Spanish; iPads.
