# PRECALCULUS-F2-UNIT-CIRCLE-FIXES: delivery note

The four things audit eight asked for on PRECALCULUS-F-UNIT-CIRCLE before `NEW_COURSES` goes on, and its three questions decided. Behind that switch, which ships **off**.

- **Base:** `eba5131be4ee01213a51ebd4e4a6833e23d1f5ce` (the head of NEW-COURSES-LIVE-TITLES), tree `ef6f8e5e95214b91dae18b5c678e477f9fc5df88`.
- **Patch:** `slice-patches/PRECALCULUS-F2-UNIT-CIRCLE-FIXES.patch` (5 commits). `git am` on the base gives the same tree.
- **Head commit:** `5d537ebc6b1bb3bc9aedb65f45e083a15372115b`; **tree:** `5627e75442f4ffaf0d2489eb3f5576c4ff063aaa`.
- **sha256:** `d5f767485681b32c95808cdcd92d4226b666fcb142517a1e76f927a648528576`.

**Asked for**

1. **A swipe over the turning circle scrolls the page.** Only the terminal side and its dot can be dragged; a tap anywhere else still turns to that mark. While a finger holds the side, the tool refuses the scroll itself: in Chrome, `touch-action` on a shape inside the svg did not stop it.
2. **A second finger does nothing.** The tool follows the finger that took hold.
3. **The labels are read aloud:** "Mark 2 of 24, labeled π/6", and on the turning circle "10 marks counterclockwise, labeled 150°".
4. **The browser check sees where things are drawn, and the limit of three whole turns** by the arrow keys and by dragging.

**Audit ten asked for one test,** and it is here: a part for a missed angle is the same words whichever angle was missed. Red with the angle's place in the label.

**Found on the way:** a drag more than half a turn past the limit made the side leap back. The side now waits at the limit until the finger comes back.

**Decided**

- **90°, 180°, 270° (or π/2, π, 3π/2) with no labels chosen:** nothing is written on the circle, where the answer would have been. Asking for `quarters` with one of these is refused. The item maker's version goes to 2, since what it makes has changed. Nothing in the app calls it.
- **A press on the start mark, three marks clockwise:** goes back to the start. A press keeps the way the student is turning.
- **Home and End:** on the "mark every angle" circle they go to the first and last mark. On the turning circle they still do nothing: a slider's ends are three whole turns either way, which is almost never the answer.

| Check | Result |
|---|---|
| `tests/browser/unitCircle.mjs` | passes, 1366×768 and 390×844, authored and issued |
| Planted faults, in the browser | 9 of 9 red: drawn upside down, no limit on the keys, counting stops at the limit, the circle takes every swipe, a drag starts anywhere, any finger drags, the side lets the page scroll, labels not read, the start mark a whole turn |
| Off build | all 783 files the same but Vite's own manifest |
| Full platform suite | 22,317 tests, 22,315 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |

**Verdicts:** none changes. One kind of question is newly refused when it is authored: a quarter turn with `quarters` labels.

**Not checked:** a real phone, Safari, or a real screen reader. Touch is sent through Chromium.
