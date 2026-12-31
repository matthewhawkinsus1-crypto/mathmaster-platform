# Typing on a small phone held sideways no longer loses the page (lane: accessibility review)

Box **d (a fix)**. No switch, and no word on the screen changes.

**What was wrong:** in a Test on a small phone held sideways (667 by 375, 640 by 360, 568 by 320), the toolbar and the calculator's keypad leave the graph no height. Drawing a line on a graph without height throws, and the throw took the whole page: the question, the timer and Submit. The same happened when a line was typed upright and the phone was then turned. In a lesson the same fault took the calculator away, and left the page, on a lower screen (667 by 280, 568 by 232). The saved answers and the running Test were not harmed.

**What changes:** nothing is drawn while the graph has no size. When it has one again, the lines are drawn, to the scale they had. The panel now gives the graph its size itself, at every size and on every screen. JSXGraph's own watch dropped the second of two quick changes, so after a turn, or after the calculator's corner was dragged on a Chromebook, the graph could be drawn for another size, with the line out of sight or too steep. Main has that today.

**What a student sees:** the Test, the keypad and the line they typed, where there was the error page. Held sideways there is still no room for the graph itself; that is a separate matter.

**What does not change:** the lines, the keypad, and what the student typed.

Held by `tests/platform/graphingCalculatorNoRoom.test.mjs` and, with real keys, by `tests/browser/secureExamNavigation.mjs` (CI runs it) and `tests/browser/graphingCalculatorNoRoom.mjs` (nine phone sizes, in a Test and in a lesson, and the corner dragged at 1366 by 768; no workflow runs it yet). All three are red without the change.
