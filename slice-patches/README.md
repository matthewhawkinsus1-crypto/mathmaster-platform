# Two patches from the secure Test squeeze lane

Both change what students see, so both **wait for the owner's yes**. Open them in this order, on main `5f52032a5c5c`.

| | 1. `TEST-TOOLS-ROOM-REMEASURED` | 2. `TEST-QUESTION-KEEPS-READABLE-WIDTH` |
| --- | --- | --- |
| Base | main `5f52032a5c5c` | the tree after patch 1 |
| sha256 | `b5e6b8a6ec24baec352e374d0b4067e6860c9f5f39879a94d597c59fbd1aa9a1` | `82723d9050e93d9cb779f7c8f64636a0641bead295d3789438ff9c76009fe041` |
| Tree after | `1120cf39c5e7fb2174fb37dee022021690c2c1db` | `da083d7fcf6c66424dd64388d7c9087f3b2f689d` |
| Files under `src/` | `components/assessment/examToolDrawerHooks.js` | that file, `platform/assessment/examToolLayout.js`, `SatReferenceSheet.jsx`, `AssignmentReferenceSheet.jsx`, and 3 lines of `GraphingCalculatorPanel.jsx` |
| Server functions | none | none |
| First load, by content | 0 bytes on all three pages | 0 bytes on all three pages (measured with both on) |
| Ledger against its base | exit 0, box d | exit 0, box d |

## 1. The room is measured again when the page widens

A tool with a wide layout widens the whole page from 1400 pixels up. The open calculator and reference sheet were not told. At 1440, the calculator lay 139 pixels over the question, and going back left a 170-pixel question between the two tools.

**Nobody was found who can meet it today:** no built-in SAT practice item uses a tool, and a teacher's own Test sits in a frame that does not widen. It is a safeguard.

## 2. The question keeps a readable width

**The number: 360 pixels, times the student's text size** (540 at 150%, 720 at 200%). 360 is a phone's width, which every question already fits, and it was the app's own least width with two tools open. It grows with the text so a line keeps about as many words.

| Window | Before | After |
| --- | --- | --- |
| Under 720 | tools slide up from the bottom | the same |
| 720 to 839 | the tool sits beside a question 239 to 359 wide | the tool slides up from the bottom |
| 840 to 1279 | one tool at a time | the same |
| 1280 and wider | both tools | the same |
| 1366, text at 150% or 200% | both tools, question 446 wide | one tool at a time |
| 1024, text at 200% | one tool, question 543 wide | the tool slides up from the bottom |

A teacher's own Test has blank space beside its frame, which is measured and taken off. There, at 150% text, the tool sits beside the question from about 1,200 wide.

**What a student keeps when one tool closes the other:** the calculator's lines, zoom, undo and graph, as before. The reference sheet's scroll place, which was lost before, on tests and on ordinary assignments. If the window shrinks with both open, the one being used stays.

**It is not only the Test.** The reference sheet on an ordinary assignment follows the same rule. The floating calculator there still floats from 720.

**Question for the owner:** on an upright tablet, and for students using large text, should a tool take turns with the question instead of squeezing it? This also changes the reference sheet on ordinary assignments. The cost: on an upright tablet the calculator then covers the whole question until the student closes it. **Recommendation:** yes for large text on a Chromebook, where the question simply gets wider. On a tablet it is a closer call: today's thin question can still be read beside the calculator. [Before and after, tablet then large text](../docs/handoffs/lanes/secure-test-squeeze/shots/08-before-after.jpg)

## What ran

| Check | Main | With the patches |
| --- | --- | --- |
| `secureExamWideTool.mjs` (new): 12 moves at 1366, 1440, 1920 | 5 right | 12 right; 12 over row 33 |
| `secureExamToolRoom.mjs` (new): 15 screens in a practice test, 6 on an assignment | 57 misses | 354 passed, 0 missed; the same over row 33 |
| A teacher's own Test, emulators, 768 to 1920, and 150% text from 1024 to 1366 | question 271 at 768 | never under its number; nothing covered |
| `secureExamToolFocus.mjs`: Tab order, Escape, timer in sight | not run | 86 passed |
| `secureExamNavigation.mjs`: the secure Test's journeys | one journey stops early at both sizes (below) | the same stop, and every other check passes (562). With the stop worked round, that journey passes too (74) |
| Lint | not run | exit 0 |
| Full platform suite, four shards, alone, on the final tree | not run | 22,126 run, 22,124 passed, 0 failed, 2 skipped; all four exit 0 |

**The journey that stops** (`backtrack`) resizes the window while the test is full screen, which this container's browser refuses, on main as well. A scratch copy that resizes by the browser's own emulation ran it to the end with the patches on.

**The two skipped tests** are the two "real callable" tests of approved grades, which skipped themselves here.

The full suite ran once, on both patches together, not on patch 1 alone. Both browser checks are run by hand: putting them in CI means `.github/`, which is not this lane's.

**Mutations, each caught:** the column not watched; docking from 720 again; the text size ignored; the frame ignored, in the rule and where it is measured; the scroll place not kept; both tools left open when the window shrinks.

**The Test's security does not change.** Full screen, leaving and returning, what is stored and which calculator is offered are in files neither patch touches.

## With other patches

- **Row 33** (`7611b7ad67c4`, then `17ef8ebfccd1`): applies before, after or between, always to tree `37bef069d326`.
- **`STAAR-REFERENCES-WINDOW-FITS-ALONE`** (`8fc692281bf8`): applies before or after, always to tree `790a417be056`.
- **`05-A-question-frame-and-tools-sheet`**: conflicts with patch 2 in one ledger record only. Keep both entries.
- **The "Larger text" lane:** no file that sets text size is touched. `examToolDrawerHooks.js` reads the size the page publishes (`--mm-text-scale`), so if that name changes, a test here goes red.

## Not checked

A real Chromebook or tablet, Safari, Firefox, dark mode and forced colours with the patches on.
