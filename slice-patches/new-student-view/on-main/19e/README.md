# 19e: nothing lies on the graphing calculator's keys

The polish walk's row N130, mended. One patch, in the new student view only. **The owner's yes is not recorded yet.**

`19e-NOTHING-ON-THE-GRAPHING-KEYS.patch`, sha256 `d9029875567c8045a076ee5e12c7585b77705c36eca53b9ac146d3c6b4b0b696`

| On | Gives |
| --- | --- |
| the list's end tree `a709300a41d6` | `110a87e1db3c903f8e532355ef56a79907e0b4c9` |
| main `39d45ba78f23` (tree `6469ad86b0be`), alone | `144eff39e8d20d15d11facd61398203d93b6e752` |

20 to 22 go on after it unchanged, ending `acb1ba3694ed`.

**The fault, reproduced on main and on the end tree.** Beside a question at 1366 (and 1280) wide the calculator is 360 wide and a key 46; the resize button covers 28 of Enter's 46. A press in the middle of Enter lands on it and adds no line, at 768, 720, 650, 633, 600 and 560 tall.

**A second one beside it.** When a student moves the calculator in a window 650 tall or less, its last row of keys, seven with Enter, is out of sight.

**What a user sees change.** The keys leave 12 more pixels at their right edge and the resize button stands there, over nothing (`before-1366x768.png`, `after-1366x768.png`). Keys are 44 wide, were 46. The part of the button that takes a press is 32 wide, was 44; as tall as before, and it looks the same. A moved calculator keeps all its rows of keys in sight.

**How.** Three rules (one changed, two new) of `studentQuestion.css`, which today's view does not use. No line of script. First load: 434,927 bytes before and after. The question frame's own style sheet, loaded with a question, is 226 bytes longer (38 compressed).

**The check.** `newStudentViewQuestion`, "the graphing calculator's keys", now at 1366 by 768, 650, 633, 600, 560 and at 1100 by 700, as the keys come up and after the student has moved it: on each of the three key pages every key is in sight at its middle and near its four corners, and clear of the resize button; a mouse press in the middle of Enter adds a line. 48 of 48 with the mend. With the old style sheet 46 of them fail.

**Run on the end tree with it:** the question driver's frame part 214 of 214, tools 64 of 64, accessibility 6 of 6; 3,454 platform tests that read these files, the calculator or the browser checks; lint 0. Today's view measured with and without it, three window sizes, six states each: the same to the tenth of a pixel. Not run: the whole platform suite, and a real Chromebook.

**Not changed, seen on the way.** In today's view, on the ABC keys, the resize button begins at Enter's very middle; on the other two key pages the middle is clear. A calculator a student makes as narrow as it goes should have the same fault there, by its sizes; not tried.

**The switch ledger on the end tree, with or without 19e:** one change without a box and two records gone, all in `lessonLinksPreflight.js`. Not from here. 19e's own box is in the patch.
