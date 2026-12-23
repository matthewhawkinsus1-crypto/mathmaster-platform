# Escape closes the calculator from the button that opened it

`CALCULATOR-ESCAPE-FROM-ITS-BUTTON.patch`: sha256 `0613ca3df4694f7ec6ef3fb13899e6d87710c17b9bc34e2758d4ad35e3661588`, on main `5083a3cd6`; with it, tree `87778f602c4309b10bb0bf3826eb9d4e74d5c2eb`. WCAG 2.1.1. **It changes the product: it needs the owner's yes** (ledger box (a), one row).

**Before:** focus goes into the keypad calculator a moment after it opens, later on a slow device. An Escape in that moment did nothing, and the calculator stayed open (`before-escape-at-once.png`).

**After:** while the calculator is open, Escape on the button that opened it closes it (`after-escape-at-once.png`). Focus stays on that button, and nothing else on the page hears that Escape. This also holds later, if a student goes back to the button. Escape on any other control is as it was.

**Tests** in `tests/browser/calculatorKeyboard.mjs`, which CI already runs. On the old code the first fails, and the timed one, run by itself, fails at 0 to 120 ms:
- focus held back, on a question and over Work View (which stays open);
- Escape 0 to 900 ms after opening, the page slowed 12 times.

**Checked:** full platform suite 22,483 pass, 0 fail, 2 skipped; every command of CI's "Tool tests, audits, builds and lint" job except `npm ci`; the keyboard gate on literal:typed; the graphing calculator's browser test. First load is unchanged to 0.1 KB on all three screens; the file that holds the calculator grows 41 bytes compressed. The calculator rules (grades 6 and 7) are not touched: the patch changes only `CalculatorPanel.jsx`.

**Not checked in a browser:** My Math Path and the secure-test items that use this calculator with its own button.

**Work View and Scratchpad** do not have this fault: focus is inside them at once.

**The graphing calculator has it,** for a shorter time (Escape at once, before its first line has focus). `GraphingCalculatorPanel.jsx` also serves secure tests. Not changed here.
