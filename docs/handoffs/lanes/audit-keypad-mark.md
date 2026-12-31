# Audit: the phone keypad's mark is kept on a tool's number box

**Read:** 31 December 2026, 00:30 UTC. `KEEP-THE-KEYPAD-MARK.patch`, sha256 `af28d6324600`, on `claude/lane-polish-fixes-question-screen`, folder `slice-patches/phone-keypad-mark/`. Base: the launch line's posted end, `d2941fbe7e47`, rebuilt from the files. Tree after: `9e91f66743f4`, the lane's.

## Verdict: TAKE

No change is owed. **READY, but for the owner's yes** (31 December), by the lane's own runs on `9e91f66743f4`: the whole suite with `tests/tools`, 28,358 tests, 28,356 pass, 0 fail, 2 skipped as before; first load 0 / 0 / 0. I checked its 3,012 files against the tree: they are all there, the same as on the base, and the patch only adds one test. No switch: a student on a small tablet sees it at once, so it needs the owner's yes like any visible change.

## The two questions the lane asked

- **Does a box now keep a mark it should lose? No.** In the real app on the sealed rig, 768 by 1024 turned to 1024 by 768 and back, twice. Beside the question's eight fraction boxes I put three of my own: a number box, a decimal box and a plain text box. Turned wide, the eight that bring the mark have it. The number and decimal boxes lose it and get their own keyboard setting back. The plain one never has it. Only one place in the source gives a box the mark.
- **Can a kept mark open the keypad on a wide screen? No.** Wide, I tapped each of the nine marked and unmarked boxes, moved on by keyboard, and turned the screen with the keypad open: it closed, and stayed closed. Every way that opens it asks first if the screen is phone-sized.

Upright again, the keypad opens on all ten. Without the patch, in the same development build, it opens on none.

## What I ran

- 5,100 of 5,100 tests, none skipped, in the 462 files of `tests/platform` that name the frame, the number box or a student component. Lint: no error. Ledger 0, from main `23f5bdcca`.
- Two breaks, each red: the mark taken off every box, as today, and the mark kept on every box.
- `resizeLoopJourneys.mjs`, not changed by the patch: 3 of 3 keypads, all checks passed.

## Not run

By me: the whole suite, `tests/tools`, the first load, a built site (the lane has run all four). By nobody: Safari, Firefox, a real tablet.
