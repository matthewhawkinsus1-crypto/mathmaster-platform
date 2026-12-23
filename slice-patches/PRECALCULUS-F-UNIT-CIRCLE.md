# PRECALCULUS-F-UNIT-CIRCLE: delivery note

The first cut of piece F: the circle. Waves (P.2F to P.2I) come next, in a patch of their own. Behind `NEW_COURSES`, which ships **off**.

- **Base:** `bbd1feda08760addaed3579b7e981e0258debe4f` (the head of COURSES-FIRST-LOAD), tree `2c17d6a0d66965dcb5be94f0eebfcfb9bc1dd29d`.
- **Patch:** `slice-patches/PRECALCULUS-F-UNIT-CIRCLE.patch` (6 commits). `git am` on the base gives the same tree.
- **Head commit:** `5e97bb539adf5d45db1eda81634cda1f73aa4b34`; **tree:** `4274f311e60d04a30767877f818a0becb9cb1b7c`.
- **sha256:** `4a36f4319b9490ea0e7426838217470de459ea04432dc2ae0a1164be077149a0`.

**What a student does** (P.4A to P.4D). A circle with 24 marks, one every 15°.

- *Turn to an angle:* turns the terminal side with the arrow keys, by dragging, by pressing a mark, or with buttons for one mark and one whole turn, either way.
- *Mark every angle that fits:* where sin, cos, tan, csc, sec or cot has an exact value or is undefined, or where the reference angle is given.

The screen never names an angle: it says "10 marks counterclockwise". A prompt can describe a turn ("a wheel turns clockwise through one and a quarter turns"), and then naming the angle is the question.

**How it is marked**, by one grader on the screen, the server and My Math Path (new grading-manifest row `unitCircle`):

| Work | Verdict |
|---|---|
| 5π/6 asked, turned to 5π/6 | right |
| 5π/6 asked, turned to −7π/6 | wrong, 50: the side is right, the turn is not |
| 7π/4 asked, any coterminal angle allowed, turned to −π/4 | right |
| two angles asked, one marked | wrong, 50 |
| two angles asked, both and one more marked | wrong, 67 |
| two angles asked, all 24 marked | wrong, 8 |

It changes no verdict on any question that exists today. The server never sends the angle, or what the angles have in common, to My Math Path. A part sent back never names an angle the student did not mark.

**Also in it:** two studentActions for import (`turnToAngle`, `markAnglesOnCircle`), ten example questions, Pre-Flight refusals (an angle off the marks, labels that give the answer, a DOL, quiz or test), and items in three tiers for a Live Challenge round. No Live Challenge code is touched.

| Check | Result |
|---|---|
| Browser, `tests/browser/unitCircle.mjs` | 1366×768 and 390×844, authored and issued: keyboard, press and drag: all pass; added to the CI job |
| `planeFigures.mjs`, `proofBuilder.mjs`, `exactAnswers.mjs` | pass |
| Windows contrast themes | a marked angle is solid and an empty one a ring, told apart without colour; the browser check holds it. The first full run found the drawing had no contrast paint of its own |
| Planted faults | 25 of 25 red (one was green at first; its test now sees it) |
| Off build | all 783 files the same but Vite's own manifest |
| First load, courses on | 0.3 KB more than the base on a student's Home and on a teacher's: about 690.6 on main, limit 693.0 |
| Full platform suite | 22,316 tests, 22,314 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |

**Not in it:** the printed worksheet shows the prompt without a circle, and a key without its answer. That comes with the waves. The words on the screen are new, and the owner has not seen them.

**Lists of exceptions touched:** two platform tests list each drawing by file, and the circle is now in both, as the number line and the mastery wheel are: `forcedColorsStylesheet.test.mjs` (a drawing, not a coordinate plane) and `pxFontSizeRatchet.test.mjs` (its labels are SVG text, which scales with the drawing). Neither rule is loosened for anything else.
