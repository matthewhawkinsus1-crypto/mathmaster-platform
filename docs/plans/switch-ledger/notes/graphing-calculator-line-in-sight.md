# On a small phone, the line being typed in the graphing calculator is in sight (lane: accessibility review, P66)

Box **a (the owner's yes)**. HELD. It goes on top of `graphing-calculator-no-room.md`. No switch, and no word on the screen changes.

**What was wrong:** in a Test on a phone 360 or 375 wide, or on any phone here at 200% text, the graph kept 150px and the keypad its own height, and the list of lines had what was left: nothing. A student typed a line they could not see, and the keypad's own tabs and its "put away" button were covered.

**What changes:** with the keypad up, the list keeps its bar and one line, and the graph gives the room: 79px at 360 by 740, an 8px strip at 375 by 667 and 360 by 640. Put the keypad away and the graph is as tall as before.

**What does not:** a window with room for the keypad, the graph and a line (about 700px high or more in a Test at normal text); the graph moves there by 2px at most. A short window on a laptop does change: at 1366 by 640 the graph is 88px, not 150, and the line is in sight.

Held by `tests/platform/graphingCalculatorLineInSight.test.mjs` and three checks in `tests/browser/secureExamNavigation.mjs`, which CI runs (both red without the change).
