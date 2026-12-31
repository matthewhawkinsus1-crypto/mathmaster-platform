# A tap on an operation that is lost on a slow phone

Notes for the lane that mends it. No patch here.

**What a student sees.** On a slow phone they close the worked example and tap an operation at once. Nothing happens, and they tap again. No saved work is lost.

**What grows by 44 pixels.** `DIV.mathmaster-support-tray` (`[data-student-support-tray]`, in `.mathmaster-question-support-tray`), the row "Language tools: Vocabulary". It is not in the page when the example closes, and arrives afterwards. `SECTION.question-prompt-panel` goes from 90 to 134 pixels, and the row of operations from 378 to 422 pixels down the screen. Measured on main `39c9edb0c258`; the move is the same on the Monday candidate.

**Why the tap is lost.** The finger goes down on the button and comes up after the move, so the click lands on the panel around it.

## A run that lost the tap (candidate `ff3247690ee7`), milliseconds from the start of the page

| | |
|---|---|
| 4739 | click, Close on the example |
| 5044 | pointer down, on the button's own words |
| 5056 | pointer up, the same |
| 5083 | click, on `SECTION`, not the button |

Nothing is written to the draft after that (`armedTile` stays null). `lost-tap.png` is the screen 40 seconds later. This run did not record the positions; the runs below did.

## Runs that kept it: where the Divide button is, pixels from the top

| Run | Close pressed | 378 | 422 | Tap on Divide | 392 | 35, the box open |
|---|---|---|---|---|---|---|
| main | 3785 | 3828 | 4202 | 4026, before the move | 4241 | 4328 |
| main | 3832 | 3857 | 4673 | 4093, before | 4708 | 4831 |
| main | 4176 | 4224 | 4483 | 4811, after | 5407 | 5615 |
| candidate | 3015 | 3048 | 3316 | 3404, after | 3881 | 3963 |
| candidate | 4120 | 4146 | 4434 | 4690, after | 5265 | 5388 |

So the Vocabulary row comes about 0.25 to 0.8 seconds after the close at this speed, and a tap that spans it is lost.

## How it was run

- `tests/browser/teacherWorkflow/stepAlgebraOperandDraftJourneys.mjs`, journey `phone` (390 by 844), the operation "Divide by", processor slowed 4 times: `ONLY=phone THROTTLE=4 REPEAT=14`. The dev server (`tests/browser/teacherWorkflow/vite.config.mjs`), not a built copy.
- One browser at a time in the script; four processors, load about 11, other suites running beside it.
- Lost in 3 of 25 slowed phone runs on the candidate, and in none of 20 on main. That main can lose it too is inferred from the same move.
- The script then waits 240 seconds for the press and stops with a timeout.

`which-element-grows.py`, run from the repository root, writes `zz-op.mjs` beside the journeys. That copy prints each move of the button and what changed height with it.
