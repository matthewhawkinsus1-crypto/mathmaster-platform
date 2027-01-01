# Audit: a worked example's long equation is never cut off on a phone (EX3)

## The recut, 1 January 2027, 20:03 UTC: TAKE still stands

Take **this** file: `EXAMPLES-ARE-WHOLE-ON-A-PHONE.patch`, sha256 `f4cdbb6f4472`, at `5c7cf3bc2`. Tree after: `8d317838b262`. For the posted series after 01 to 28: `edab794bbae3`, tree `316789289bd9`. Both trees rebuilt here, the lane's.

- **The only difference from the cut below,** in both files: four lines in `tests/platform/reducedMotionSites.test.mjs`. What a student gets is the same, byte for byte, so the findings below hold.
- **Why it was needed:** that test reads every source file for movement, and was red on the first cut. I had not run it: it does not name the changed files, so my list of tests missed it.
- **Nothing is loosened.** The new file is listed with its reason, as four others are, and a check that it only ever turns movement off. With a real movement put in, the test is red.
- **Run here:** the 282 unit test files that read folders of source, or name the changed files: 2,902 of 2,902, none skipped. The test files that need the emulators were not run.
- **The README** now says the three things asked for below.

# The first cut, `99845493ff55`, replaced

**1 January 2027, 16:25 UTC.** `EXAMPLES-ARE-WHOLE-ON-A-PHONE.patch`, sha256 `99845493ff55`, at `1e403f301`, on main `39c9edb0c258`. Tree after: `076ffaeb2df7`, rebuilt here, the lane's.

## Verdict: TAKE

No change is owed before it lands. One gap is left for a later patch, below. It has **no switch**: students see it when it is deployed. It waits for the integrator's yes to `WorkedExamplePlayer.jsx`, the owner's yes (EX3), and the lane's own final checks, which were still running when I read it.

## What holds

I built the examples of all 1,729 questions in our lesson files, two draws each: 952 different examples. I opened those with a long formula, slide by slide, on main and with the patch.

| Screen | Examples opened | With a formula past the edge, main | With the patch |
|---|---|---|---|
| 390 px | 118 | 20 | 0 |
| 320 px | 118 | 45 | 0 |
| 320 px, 200% text | 73 (one in four) | 52 | 0 |
| 360 px, 200% text | 73 (the same) | 46 | 0 |
| 1366 px | 119 (one in eight) | 0 | 0 |

In main's column a problem that could be reached by moving the whole pop-up sideways is not counted, so it is a little lower than the lane's count.

- **Where a line still scrolls,** it is a Tab stop, and every cut end fades. No exception in 3,270 phone slides.
- **Where everything fits, nothing moves.** 3,467 slides have the same sizes as on main. Two more, with a graph, differed by 8 px in the sweep; looked at again, both trees give the same height.
- **Every width from 300 to 470 px,** made narrower and wider with the slide open, on four slides: it comes to rest at each. At one width of one slide (420 px) the two directions rest differently, by design, and both are whole.
- **Late mathematics:** fonts five seconds late, text made larger and smaller with the slide open, the slide hidden and shown again, formulas below the screen. Right each time.
- **Heard as before.** The paragraph a screen reader reads keeps the same words as on main on all 4,178 slides I compared. The lane's check, which I read and ran, finds the live region is told nothing when the drawing changes.
- **Awkward words:** twelve of mine, with prices, sums, matrices, function notation, "not equal" and chains. None was broken in a wrong place.
- **The lane's browser check:** 73 ok with the patch, 43 ok and 28 red on main, as it says. Six breaks of mine, each red.
- **The older walks that open an example,** eight of them: all passed, 2,496 checks.
- **Tests:** 514 of 514 in the 37 files near the change. In five older tests one name is added to a list of allowed imports; each list is still exact. Lint: no error. Ledger 0.
- **The build:** only the example player's own file changes, 19,270 to 24,155 bytes, and the manifest that names it. The first page a student loads is untouched.
- **Joined:** with the moving step's mend `37f912f9e40f`, either order gives the same tree (`f66bce11dcee`). On the posted series after 01 to 28: `bed1954fb3d1`, then with the moving mend `bdea599af2b8`, the lane's. There, 142 of 142 near tests pass and it builds.

## Left for a later patch

**A long formula in the "Why" box would still be cut, and would cut the step above it too.** The box widens the whole slide, so the step believes it has more room than the screen shows. With an example I made up, at 320 px and 200% text, the step's equation loses its equals sign at the edge, with no fade and no way to scroll.

No student meets this today: of the 1,201 "Why" texts in the 952 examples none has a marked formula, and the 60 I opened all fit at every phone size. It is the same on main. It could come with an example a teacher writes. Until it is mended, the README should not say "never" for the "Why".

## To know

- **In forced colours the fade does not show,** as with the moving step's mend. There a plus cut at the edge of a line that scrolls can read as a minus. I saw it at 320 px and 200% text. The line can still be scrolled.
- **The README should say** that on main a long problem kept above the steps can be reached by moving the whole pop-up sideways. What cannot be reached at all is what stands in the slide.

**Not run:** the whole suite, CI's other browser jobs, the emulators, Safari, Firefox, a real phone, a real screen reader. The sweep took the long formulas and a part of the rest, as the table says, not all 952 at every size. The written examples of the posted series were not swept in a browser with this patch.
