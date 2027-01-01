# A moving graph step's sentence scrolls when it is too wide

**Waits for the integrator's yes to `MovingBoard.jsx`. It lands nowhere without that.** Offered for the switch-on release; whether it goes in is the integrator's and the owner's to decide. It is not part of the series 01 to 28 in `slice-patches/moving-examples/`.

| | |
|---|---|
| Patch | `A-MOVING-STEPS-SENTENCE-SCROLLS.patch` |
| sha256 | `37d4c865a46eb93d08730c24f08991d03e1fa41b73fa48b823caaba1a3689356` |
| Base | main `39c9edb0c258` (tree `64c2a6711931`) |
| Tree after it | `b631f77f9a99d31e5b32ab1e6cbac2dbda149cf3` |
| Server functions | none |
| Switch | `MOVING_EXPLANATIONS`, off as shipped |

## What was wrong

With `MOVING_EXPLANATIONS` on, a step of a graph example puts its equation in the sentence above the picture. A formula does not wrap. On the point-slope example, steps 1 and 4 of 4, at 200% text, the sentence ran past the slide and was cut off, and the picture under it grew past the edge with it: about 50 px on a 320 px phone, 10 px on a 360 px one. With the switch off those steps fit.

## What the patch does

In `src/platform/supports/workedExample/MovingBoard.jsx`, graph steps only:

1. `StepWords`, a new small component: the sentence sits in a line of its own that scrolls sideways when it is too wide. Only then is it a Tab stop, named "This step in words, scrolls sideways". This is nearly the still board's rule (`BoardMath`), which also has a `MutationObserver`; this has only the `ResizeObserver` and three timed looks. No case was found where that matters.
2. `MovingPlane` draws its sentence in it.

**What a student still meets:** before they scroll, the end of a too-wide equation is out of sight, and nothing but the cut edge shows that there is more. At 320 px and 200% text the edge cuts the upright of the plus sign, so "(x + 2)" looks like "(x −" and can be read as another equation until it is scrolled (`pictures/320-200.png`, steps 1 and 4, after). Main shows the plus there but can never show the rest. The still board's long lines also scroll with no sign at the edge. A sign at the edge that there is more, on both boards, is a wish and is not in this patch. By touch it scrolls with a finger (tried by track 6's auditor with touch events on the rig, not on a real phone); by keyboard, with Tab and the arrow keys.

Two things differ from the plan sent to the lanes lead. The grid line on the outer box is not in the patch: the check is green without it. The scrolling line has 6 px of room above and below, taken back by its margin, because without it the line shaved the top off a fraction by about a pixel.

It also adds one browser check, `tests/browser/movingStepWideWords.mjs`, two rows in the ledger record for `MovingBoard.jsx`, and a line in the ledger note.

## What ran

All browser runs are on the shared sealed rig, in Chromium, on the test page `feedbackTeaches.html` (the real question engine, not the whole app), opened with "Try a similar one". Nothing outside was reached.

| Run | Result |
|---|---|
| The new check on main, switch on | red: 56 ok, 8 fail |
| The new check with the patch, switch on | green: 68 ok, 0 fail |
| Mutation: no role, Tab stop or name | red, 4 fail |
| Mutation: the Tab stop always there | red, 12 fail |
| Mutation: the line does not scroll | red, 4 fail |
| Mutation: nothing watches for a late formula | red, 1 fail |
| Mutation: no room above and below | red, 2 fail; only with CI's fonts, without them it stays green |
| CI's own moving checks with the patch (`stepAlgebraReplayMoving`, `planeReplayMoving`) | 70 ok, 0 fail |
| A scratch check of an inequality and a system with the patch: DOL, keyboard, Read aloud, 200% text, light, dark, forced colours | 478 ok, 0 fail |
| Platform tests near the change (41 files) | 532 pass, 0 fail, 0 skipped |
| Lint | exit 0 |
| Ledger, one step from `39c9edb0c258` | exit 0; 2 hunks, both box (b), none without a box |
| Built site, switch off, against main's | byte for byte the same, 830 files |
| First load, switch off | sign-in, student Home, teacher Home: 0, 0, 0 bytes |
| First load, switch on, against main with it on | 0, -1, -1 bytes; only the example player's own file changes |
| First-load budget check, switch off and on | within baseline |

**Nothing else in the steps moves at normal text.** At 1366 by 768, 390 by 844 and 320 by 640, in all four steps, the slide, sentence, picture, why, list and buttons have the same place and size before and after, to a tenth of a pixel. The largest difference in any pixel is 22 of 255, the smoothing of an edge. Pictures of all four steps, before over after, are in `pictures/`; the 200% text sizes are there too, where the change shows.

**Not run:** the whole suite on this patch; Safari and Firefox; a real phone or a screen reader; the patch together with 01 to 28. Track 6's auditor found that it applies cleanly on 01 to 27, on 28 and on the join with track 14.

## Audits

- Track 6's auditor, 1 January 2027: **TAKE**, with corrections to this README, now made. Their own run: 68 ok with the patch, 8 fail on main's file, four breaks red, 0 of 830 files different with the switch off, 249 of 249 near tests.
- Track 13's auditor: not in yet.

## For CI

The patch has no workflow line. To run the new check, `student-replays` in `.github/workflows/student-teacher-journeys.yml` would need it at the end of the step "Moving examples (Step Algebra and the plane, the switch on here only)", which already starts the right server on port 5198:

```
node tests/browser/stepAlgebraReplayMoving.mjs && node tests/browser/planeReplayMoving.mjs && node tests/browser/movingStepWideWords.mjs
```

It takes about a minute. That file is the integrator's.
