# 19e: nothing lies on the graphing calculator's keys

The polish walk's row N130, mended. One patch, in the new student view only. The owner's yes: **Q1025**.

`19e-NOTHING-ON-THE-GRAPHING-KEYS.patch`, sha256 `2de92cd4d7f0dfdec9490f64eb4bf4660bee8f55c6a25875a0e11c6efd2858df`

| On | Gives |
| --- | --- |
| the list's end tree `a709300a41d6` | `261cd45ad920a154e0321ec15759303b69171236` |
| main `39d45ba78f23` (tree `6469ad86b0be`), alone | `8da728fbec127d65ab7575d6d8591a84ded52714` |

20 to 22 go on after it unchanged, ending `9223a5d7aeac`.

**The fault, reproduced on main and on the end tree.** Beside a question at 1366 (and 1280) wide the calculator is 360 wide and a key 46; the resize button covers 28 of Enter's 46. A press in the middle of Enter lands on it and adds no line, at 768, 720, 650, 633, 600 and 560 tall.

**A second one beside it.** When a student moves the calculator in a window 650 tall or less, its last row of keys, seven with Enter, is out of sight.

**What a user sees change.** The keys leave 12 more pixels at their right edge and the resize button stands there, over nothing (`before-1366x768.png`, `after-1366x768.png`). Keys are 44 wide, were 46. The part of the button that takes a press is 32 wide, was 44; as tall as before, and it looks the same. A calculator the student has moved keeps its last row of keys in sight, at the height it opened with. The narrower press area is the same on a touch tablet: 44 tall, clear of the keys, and the arrow keys work on it.

**How.** Three rules (one changed, two new) of `studentQuestion.css`, which today's view does not use. No line of script. First load: 434,927 bytes before and after. The question frame's own style sheet, loaded with a question, is 226 bytes longer (38 compressed).

**The check.** `newStudentViewQuestion`, "the graphing calculator's keys", now at 1366 by 768, 650, 633, 600, 560 and at 1100 by 700, as the keys come up and after the student has moved it: on each of the three key pages every key is in sight at its middle and near its four corners, and clear of the resize button; a mouse press in the middle of Enter adds a line. 48 of 48 with the mend. With the old style sheet 46 of them fail.

**Run on the end tree with it:** the question driver's frame part 214 of 214, tools 64 of 64, accessibility 6 of 6; 3,454 platform tests that read these files, the calculator or the browser checks; lint 0. Today's view measured with and without it, three window sizes, six states each: the same to the tenth of a pixel. The whole platform suite on the final cut, tree `261cd45ad920`: 25,260 tests, 25,258 pass, none fail, 2 skipped. Not run: a real Chromebook.

**Not changed, seen on the way.** In today's view, on the ABC keys, the resize button begins at Enter's very middle; on the other two key pages the middle is clear. A calculator a student makes as narrow as it goes should have the same fault there, by its sizes; not tried.

**Order:** it opens as set 7, after sets 3 to 6 are on main, so that the switch ledger measures it against the tree before it, where it is clean. (All the sets at once against a main without set 3 show one change without a box in `lessonLinksPreflight.js`; that is the measuring, not a fault.)

**Left as it was, or nearly (audit six's findings):** a student who makes the calculator shorter in a tall window still loses its last row of keys, as before. Moved to the window's very right edge, the round button loses about 3 pixels.

**Audit six, 2 January:** TAKE on the first cut (`d9029875567c`, the same code) and on this one. Each of the three rules is needed: with any one out the check is red.
