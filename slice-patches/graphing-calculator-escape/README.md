# Escape closes the graphing calculator from the button that opened it

`GRAPHING-CALCULATOR-ESCAPE-FROM-ITS-BUTTON.patch`: sha256 `85092c2c0569f6436fa4c993ded313ca44dfe29da0905a0c5cfa4b1eacd6f1ac`, on `5083a3cd6`, tree `33be7111e1e610adfb5f9865466911cf4ae1a512`. It also applies to main `498674247`, tree `5382b2d6fa309d255f4dadaf7e4082985069d7b1`. And to main `53bbd182c`, tree `d39260c8fc2afdaf65ebfbad47f0529b76760cf5`. And to main `60a4f37aa`, which has the keypad calculator's fix, tree `03e07ea409faec4e304bc2d765eec098f41120ee`. WCAG 2.1.1. **It changes the product. The owner said yes (Q370), and audit eight: TAKE** (ledger: two rows (a), one (c)).

**Before:** on a question, an Escape pressed straight after opening the graphing calculator did nothing (`before-escape-at-once.png`).

**After:** Escape on the button that opened it closes it, and focus stays on that button (`after-escape-at-once.png`). With the calculator's settings open, Escape closes those first, as inside the panel. The panel now opens in the same drawing as the press, so the next key finds it open.

**A secure Test is unchanged.** Its toolbar button keeps its own Escape. An Escape that reaches the page neither leaves nor pauses the Test. In full screen the browser takes Escape itself: that is the separate prototype, `../exam-escape-key-prototype/`. The rule for grades 6 and 7 is not touched, and held when driven.

| Check, on `5083a3cd6` | Result |
|---|---|
| `assignmentGraphingCalculator.mjs`, with new cases: focus held back, and Escape 0 to 900 ms after opening, slowed 12 times | passes; the new cases fail on the old code |
| `secureExamNavigation.mjs` / `secureExamToolFocus.mjs` | 622 / 79 passed, 0 failed |
| STAAR screen, which opens this calculator | every check passed |
| Full platform suite | 22,483 pass, 0 fail, 2 skipped |
| CI's "Tool tests, audits, builds and lint" job, except `npm ci` | every command exits 0 |
| First load | unchanged: 133.8, 689.9, 801.8 KB |

On `498674247`: the ledger, `assignmentGraphingCalculator.mjs` and the secure Test's calculator journey pass. The full suite was not run there. On `53bbd182c` and `60a4f37aa`: the ledger and `assignmentGraphingCalculator.mjs` pass.

**Not checked:** an Escape while the calculator's own code is still downloading.
