# A moving graph step's equation is never cut off on a small phone

**Waits for the integrator's yes to `MovingBoard.jsx`. It lands nowhere without that.** Offered for the switch-on release; whether it goes in is the integrator's and the owner's to decide. It is not part of the series 01 to 28 in `slice-patches/moving-examples/`.

**It replaces `A-MOVING-STEPS-SENTENCE-SCROLLS.patch`, sha256 `37d4c865a46e`, which is withdrawn.** That one only made the line scroll. At rest its edge cut the plus in "(x + 2)" so that it read as a minus. Track 13's auditor did not take it for that reason.

| | |
|---|---|
| Patch | `A-MOVING-STEPS-EQUATION-IS-WHOLE.patch` |
| sha256 | `37f912f9e40f64c1a0a12cc4e609c82c65b96dc4cf4c3816dd5dd89c755dd128` |
| Base | main `39c9edb0c258` (tree `64c2a6711931`) |
| Tree after it | `116c50c8b67438a1203d54c0a900d9a463cdcc89` |
| Server functions | none |
| Switch | `MOVING_EXPLANATIONS`, off as shipped |

## What was wrong

With the switch on, a step of a graph example puts its equation in the sentence above the picture, in one piece that cannot wrap. In the point-slope example, steps 1 and 4 of 4, at 200% text, the equation ran past the slide and was cut off, and the picture and the why grew past the edge with it: about 50 px on a 320 px phone, 10 px on a 360 px one. With the switch off those steps fit.

## What the patch does

In `src/platform/supports/workedExample/MovingBoard.jsx`, graph steps only, in a new component, `StepWords`:

1. **Where an equation does not fit on its line, it goes on to a new line after its equals sign**, as on paper. Where it fits, the step is as it was.
2. **A screen reader is given the sentence whole**, each equation once and in one piece, from a hidden copy of its own. Breaking the line, or putting it back, changes no words in the slide's live region.
3. **What is still too wide scrolls inside its own line.** Only then is the line a Tab stop, named "This step in words, scrolls sideways". Each end of a formula that the edge cuts fades. The fade takes no room.

It adds one browser check, `tests/browser/movingStepWideWords.mjs`, two rows in the ledger record for `MovingBoard.jsx`, and a line in the ledger note.

## What to know about it

- **In forced colours the fade does not show** (tried by both auditors, light and dark). There a line that is still too wide rests cut with no sign of it: at 300% text and 320 px, "y > 2x + 2" is cut through the last 2.
- **For whoever writes new examples: the break looks for an equals sign outside braces, and knows nothing else.** In `\left(x = 2\right)` or a cases block it would make two halves that cannot be drawn, and a price in the words, as in "$5 when x = 2, and $3", can be taken for mathematics. The auditor ran it over the 202 graph steps written by tracks 13 and 13b: 4 have something to break, and all 4 are right. It wants a guard, or a line in the writers' guide, before such an example is written.
- **The check holds that the equation is in two pieces, not where it is broken.** A break before the equals sign would pass it.
- **The fade softens a cut sign; it does not put the rest of it back.** See `pictures/still-too-wide-320-300.png`. Among the eleven graph examples this was met only at 250% and 300% text at 320 px, never at the five sizes below.
- **If one formula in a sentence is too wide, every equation in that sentence may break after its equals sign.** In the eleven examples only the point-slope one breaks at the five sizes.
- It measures a formula by the element the maths library draws it in, as the still board does.

## Every graph example, at five sizes

Eleven graph examples on the test page, at 1366 by 768, 390 by 844 and 320 by 640 at normal text, and at 360 by 740 and 320 by 640 at 200% text.

| | Main, moving on | With the patch, moving on |
|---|---|---|
| Steps read | 335 | 335 |
| Steps with something past the slide | 4: point-slope steps 1 and 4, at 360 and at 320 px, 200% text | 0 |
| Steps whose equation is on two lines | none | those same 4 |
| Steps at normal text whose sentence changed height | | 0 |

**Slides that still rest cut, with moving off and on alike.** They are on main today, are not moving steps, and are not touched here:

| Example | Slide | Size, at 200% text | Cut by |
|---|---|---|---|
| Point-slope line | the problem | 360 px | 87 px, **through the plus sign, so it reads as a minus** |
| Point-slope line | the problem | 320 px | 127 px |
| Point-slope line | the answer | 360 px, 320 px | 119 px, 159 px |
| System of two lines | the problem | 320 px | 14 px, through the last number |

## What ran

All browser runs are on the shared sealed rig, in Chromium, on the test page `feedbackTeaches.html` (the real question engine, not the whole app). Nothing outside was reached.

| Run | Result |
|---|---|
| The new check on main, switch on | red: 85 ok, 13 fail |
| The new check with the patch, switch on | green: 118 ok, 0 fail |
| Mutation: the equation never breaks | red, 9 fail |
| Mutation: it breaks where it fits | red, 11 fail |
| Mutation: it is not put back when it fits again | red, 1 fail |
| Mutation: the spoken copy breaks too | red, 1 fail |
| Mutation: the drawn words are read out as well | red, 2 fail |
| Mutation: no fade | red, 12 fail |
| Mutation: a fade on the first cut formula only | red, 8 fail |
| Mutation: no role, Tab stop or name | red, 8 fail |
| Mutation: no room above and below for a fraction | red, 4 fail |
| Mutation: nothing watches for a formula drawn late | red, 15 fail |
| CI's own moving checks with the patch (`stepAlgebraReplayMoving`, `planeReplayMoving`) | 70 ok, 0 fail |
| A scratch check of an inequality and a system with the patch: DOL, keyboard, Read aloud, 200% text, light, dark, forced colours | 478 ok, 0 fail |
| Every slide of the eleven examples, still and moving, five sizes | 440 slides each; the table above |
| Platform tests near the change (41 files) | 532 pass, 0 fail, 0 skipped |
| Lint | exit 0 |
| Ledger, one step from `39c9edb0c258` | exit 0; 2 hunks, both box (b), none without a box |
| Built site, switch off, against main's | byte for byte the same, 830 files |
| First load, switch off | sign-in, student Home, teacher Home: 0, 0, 0 bytes |
| First load, switch on, against main with it on | 0, -1, -1 bytes; only the example player's own file changes |
| First-load budget check, switch off and on | within baseline |

**Nothing moves at normal text.** In all four point-slope steps at 1366, 390 and 320 px, the slide, sentence, picture, why, list and buttons have the same place and size as on main, to a tenth of a pixel. The largest difference in any pixel is 32 of 255, the smoothing of an edge. Before-and-after pictures are in `pictures/`, with the 200% text sizes.

**The whole suite, later the same day:** run on this patch together with EX3 (`slice-patches/examples-whole-on-a-phone/`) on main: 27,251 tests: 27,249 pass, 0 fail, 2 skipped; lint exit 0. Not run on this patch alone.

**Not run:** Safari and Firefox; touch on a real phone; a real screen reader (what it is given was read from the browser's accessibility tree).

Run by track 13's auditor, not by this lane: this patch together with 01 to 28.

## For CI

The patch has no workflow line. To run the new check, `student-replays` in `.github/workflows/student-teacher-journeys.yml` would need it at the end of the step "Moving examples (Step Algebra and the plane, the switch on here only)", which already starts the right server on port 5198:

```
node tests/browser/stepAlgebraReplayMoving.mjs && node tests/browser/planeReplayMoving.mjs && node tests/browser/movingStepWideWords.mjs
```

It takes about two minutes. That file is the integrator's. The mutation about room for a fraction was seen red only with CI's fonts on the first cut.

## Audits

- **Track 6's auditor, 1 January 2027: TAKE**, on this patch. Their own runs: 232 steps of ten examples where the equation fits, nothing moved; text size changed twelve times with a step open, and the screen turned, never cut; 118 ok with the patch and 13 fail on main's file; 0 of 830 files different with the switch off; 249 of 249 near tests; touch events scroll a line that is too wide, started on the fade itself. It applies cleanly on 01 to 28 and on the join with track 14; they did not run it there.
- **Track 13's auditor, 1 January 2027: TAKE**, on this patch, no change owed. Their own runs: 355 steps of eleven examples, none cut; 351 steps where the equation fits, nothing moved; 512 comparisons with main from 320 to 480 px at five text sizes, no mismatch; 118 ok with the patch and 13 fail on main; 0 of 830 files different with the switch off; 509 of 509 near tests. **Together with 01 to 28:** this check 118 ok, and the written examples of Lessons 4 and 5 walked, 62 and 52, all passed.
