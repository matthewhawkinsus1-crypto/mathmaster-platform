# Audit: a moving graph step's equation is never cut off on a small phone

## The second cut, 1 January 2027, 05:10 UTC: TAKE

`A-MOVING-STEPS-EQUATION-IS-WHOLE.patch`, sha256 `37f912f9e40f`, at `ba3189a8dd`, on main `39c9edb0c258`. Tree after: `116c50c8b674`, rebuilt here, the lane's. **No change is owed.** It waits for the integrator's yes to `MovingBoard.jsx`.

**What changed.** An equation that does not fit goes on to a new line after its equals sign. So the plus is whole, and nothing has to be scrolled at 200% text.

- **The sign is right wherever a step rests.** All eleven graph examples, 355 steps, at 320, 360, 390 and 1366 px with 200% text and at 320 px with normal text: none is cut and none has to be scrolled. On main four are cut.
- **Nothing moves where the equation fits.** In the other 351 steps the slide, the sentence, the picture and the why have the same place and size as on main, to a tenth of a pixel.
- **It breaks where it must and nowhere else.** I asked main and the patch the same at 512 sizes and moments: 21 widths from 320 to 480 px, five text sizes, made larger and smaller with the step open, opened fresh, and with the mathematics' fonts five seconds late. In each, the equation stood on two lines if it did not fit, and in one piece if it did.
- **It is heard once in the step,** whole, and the same at every size, read from the browser's accessibility tree.
- **The check holds it:** 118 ok with the patch, 85 ok and 13 red on main, as the README says. Three breaks of mine, each red.
- **Switch off:** the built site is main's, byte for byte, 830 files. Switch on, only the example player's own file changes. The two older walks: 41 and 29 checks, all passed. 509 of 509 tests in the 36 files near the change. Lint: no error. Ledger 0.
- **With 01 to 28 of the moving examples:** it applies as it is, and the check, 167 near tests and the walks of Lessons 4 and 5 pass, 62 and 52 watches.

## To know

- **In forced colours the fade does not show.** The README says that it may not; I tried it, light and dark, and it does not. It matters only where a line is still too wide, which I met at 300% text only.
- **On main today, and not in this patch:** the page with the problem, before the first step, rests at "(x −" for "(x + 2)" at 360 px and 200% text. The README says so, and I saw it. The switch does not matter there. It wants a patch of its own.

**Not run:** the whole suite, the first load, Safari, Firefox, a real phone, a real screen reader.

# The first cut, `37d4c865a46e`, withdrawn

**Read:** 1 January 2027, 01:18 UTC. `A-MOVING-STEPS-SENTENCE-SCROLLS.patch`, sha256 `37d4c865a46e`, at `614983933e`, on main `39c9edb0c258`. Tree after: `b631f77f9a99`, rebuilt here, the lane's. It is no part of the series 01 to 28, and waits for the integrator's yes to `MovingBoard.jsx`.

## Verdict: DO NOT TAKE as it stands. One change, then TAKE

**The change.** On a 320 px phone at 200% text, step 1 now shows "(x −" where the equation says "(x + 2)". The line is cut in the middle of the plus sign, and its left half reads as a minus. Nothing shows that there is more to see. Before the patch the whole plus was seen. That step teaches how the sign gives the point, so a wrong sign there teaches the wrong rule. Let the end of the line fade while there is more to scroll, or show in another way that it goes on, so that no half of a sign can be read as another.

## What holds

- **It mends what it says.** By my own look at all eleven graph examples of the test page, 355 steps, at 320, 360, 390 and 1366 px with 200% text and at 320 px with normal text: without the patch four steps are cut, all on the point-slope example, by 50 and 10 px, as the README says. With it none is. The line is a Tab stop in those four and in no other.
- **It works** with movement on, seen late, turned wide and back, after Back, with the arrow keys, and by a finger's drag (made by the test browser, not a real phone).
- **The new check tests it:** 56 ok and 8 red on main, 68 ok with the patch, as the README says. Two breaks of mine, each red. It does not see the half sign.
- **Switch off:** the built site is main's, byte for byte, 830 files. Switch on, only the example player's own file changes.
- **The two older walks:** 41 and 29 checks, all passed. **Tests:** 509 of 509 in the 36 files near the change. Lint: no error. Ledger 0.
- **With 01 to 28 of the moving examples:** it applies as it is; 167 of 167 near tests, the new check and the written examples' walk pass.

## In the README

- **Missing:** the half sign. It says only that the end is out of sight.
- **Not quite true:** "the still board's own rule". The still board also watches for a formula that is drawn again, and this line does not. I found no case where it matters; add it, or say so.
- **Missing, small:** the "Why" beside the picture ran past the edge too, by 48 px, and is mended with it.

**Not run:** the whole suite, the first load, Safari, Firefox, a real phone, a screen reader.
