# Design note: large text, and the bars that stay on the screen

**For the lanes lead. Nothing is cut until it is answered.** Measured on 23 December on main `761c10b81`, in the usual student view of the made-up school, signed in as a made-up student, one question in Classwork, scrolled into the work. Text size was set as a student sets it in Chrome's own settings.

## The fault

Four bars stay on the screen while a student scrolls: their name, the question bar, the task card, and the tool bar with Submit. All four grow with the text, and the window does not.

What is left between them for the work, in pixels:

| Text size | Plain question, 768 high | Plain question, 633 high | Step solver and data lab, 768 high | Step solver and data lab, 633 high |
| --- | --- | --- | --- | --- |
| 100% | 227 | 227 | 480 and 520 | 345 and 385 |
| 125% | 250 | 250 | 469 and 509 | 374 |
| 150% | 270 | 250 | 439 | 304 |
| **200%** | **204** | **69** | **288** | **153** |

At 200% on a 633-high window the answer box is behind the tool bar until the student reaches the end of the page.

![Left, ordinary text; right, 200%, with the answer box hidden](shots/11-large-text-633.jpg)

## What I propose

**The question bar and the task card stop staying on the screen. They scroll away with the page, as the lesson card does.** Nothing shrinks, moves or is removed. The student's name and the tool bar with Submit stay.

| Window | From this text size | Room for the work now, at 200% | After, at 200% (worked out, not yet seen) |
| --- | --- | --- | --- |
| 1366 by 633 | about 132% | 69 to 153 | 359 to 443 |
| 1366 by 768 | 160% | 204 to 288 | 494 to 578 |

**The cost:** to read the task again, a student with large text scrolls up. Keeping the task card and letting only the question bar go would leave about 235 for a plain question at 633. I recommend letting both go.

## What a student at ordinary text size sees change: nothing

The rule applies only when the window is no taller than 30 lines of the student's own text size, **and** at least 481 pixels tall. At ordinary size 30 lines are 480 pixels, so no window can meet both. Zooming the whole page does not meet it either, because zoom does not change the size of text in the browser's own units.

A test would hold this: at 100%, in both windows, every bar is where it is today, to the pixel. In the measurements above, the condition was false at 100% and 125% in every window.

## Where it would go

- One style rule, in a sheet that loads with a question, not in `src/App.css`, which both Homes load. So nothing is added to the first load.
- One browser case in `assignmentChromeJourneys.mjs`.
- No file in the integrator's territory.

## What it does not cover

- **Claim 7 cannot go with it.** Claim 7 is a staged question at ordinary text size in a 633-high window. Any fix changes what a student at ordinary size sees, and this rule must not. I recommend it stays held as its own row, with its own yes from the owner.
- **A phone.** At 390 by 844 and 200% the usual student view keeps its room. The tool bar cut by a two-row menu, which the solver lane saw, was in the new student view. That is the integrator's territory and needs its go-ahead by file.
- **Not measured:** STAAR view, a secure Test, staged questions, and the new student view on a laptop.
