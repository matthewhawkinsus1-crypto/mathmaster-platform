# The keyboard gate names the panel that stayed open

`KEYBOARD-GATE-NAMES-THE-OPEN-PANEL.patch`: sha256 `4b21ea2627eb2484dd7e10c3f8ee2a7be767df36701f41489b6723ac7af43b94`, on main `5083a3cd6`; with it, tree `0e68cf50ad37366e3c13284e438a19b71cbdc726`. Tests only: the sweep, its gate, and the gate's test. No product code, so no switch-ledger row. What fails and what passes is the same as before.

**Why:** #945's job "browser-keyboard-sweep (chromebook 3/3)" said only "literal:typed: cannotClose 1". Which panel it was is in the report, and the report could not be opened.

**Now the log also says,** for example (Escape taken out of the calculator on purpose):

> "Calculator" (floating-panel: div Calculator) stayed open: seen open 490 ms after it was pressed, Escape at 704 ms with focus on math-field Calculator expression, still open at 1116 ms; a control then closed it

The times are counted from the key press that opens the panel; "seen open" is when the sweep first looked.

**Checked:** the third Chromebook shard, 19 scenes, passes; with the calculator's Escape taken out, literal:typed fails and names the calculator. The gate's test fails if the sweep stops writing one of the times.

## What the red job most likely saw: a small fault in the product

`src/components/CalculatorPanel.jsx` closes on Escape only while focus is inside it, and focus goes in a moment after it opens: about 0.1 s here, 0.3 to 0.9 s with the page slowed 6 to 12 times. An Escape in that moment is lost and the calculator stays open; the next one closes it. It is the same on main `5083a3cd6` and on #945's head. A slow moment on CI's machine would give exactly the red job's line. That the panel was the calculator is not proved: the log did not say.

Not fixed here. The fix is in the product (Escape on the button that opened the calculator closes it too), so it needs the owner's yes.
