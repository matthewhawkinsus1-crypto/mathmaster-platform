# RESULT-IN-VIEW: My Math Path scrolls to the result of a try (H10)

**OWNER-GATED. NOT APPLIED.** One patch, behind `PATH_RESULT_IN_VIEW`, which is off.

After a try on a tool question the app scrolls to the result ("Check both the side you shaded..."). On a Chromebook the page did
not get there on a graph or a system workspace: a student who missed saw only that a try was gone. `before-1366.jpg` and
`after-1366.jpg` show the same miss, with a made-up student.

Two causes, both mended in `PathSessionPlayer.jsx`:

1. The effect that keeps the page from sliding sideways wrote `scrollLeft = 0` at every scroll. Chromium drops a smooth scroll for
   that, even when the value is already 0. It now writes only when the page has slid.
2. The page kept no room for its bar of buttons, so a scroll that finished left the result under it. The result box alone now has
   a bottom scroll margin of the bar's measured height. Not a scroll-padding on the page, which moved the page on an Undo (PR
   #454). On a phone the margin is 0.

## Apply

    git apply --index slice-patches/lane-t15-result-in-view/RESULT-IN-VIEW.patch

| On | Without TOOL-HINT: `RESULT-IN-VIEW.patch` | After TOOL-HINT: `RESULT-IN-VIEW-AFTER-TOOL-HINT.patch` |
|---|---|---|
| the base `225bf1b91d64` | tree `2ee01feac33e` | tree `106960734594` |
| the launch line `564ac79e69c6` | tree `b2a3ffefa40d` | tree `39fc194c8664` |

Use one of the two, never both: they make the same change. They differ only in one ledger record file, whose lines are neighbours.
The two switches are separate; either can be on without the other.

Files: `PathSessionPlayer.jsx`, the new `pathResultInViewSwitch.js`, two lines and a comment in `vite.config.js`, the switches
page, ledger boxes and a note, and the new `tests/platform/pathResultInView.test.mjs`. No functions file. To turn it on, change
one line in `pathResultInViewSwitch.js`; the first test holds it false and changes with it.

## Checked

How much of the result box can be seen after each of two misses, on the sealed rig (`8590bdb9345e`, "proved"), a real student
sign-in, Chromium, headless:

| | 1366x768 before | after | 1280x720 before | after |
|---|---|---|---|---|
| Graph (A2.2A) | 0%, 0% | 100%, 100% | 0%, 0% | 100%, 100% |
| System workspace (A2.3F) | 0%, 0% | 100%, 100% | 0%, 100% | 100%, 100% |
| Data lab (A2.8B) | 100%, 100% | 100%, 100% | 100%, 100% | 100%, 100% |
| Typed answer (A2.4F) | 100%, 100% | 100%, 100% | 100%, 100% | 100%, 100% |

- Reduced motion, 1366x768: 100% on all four.
- Undo after a miss moves the page by 0, before and after, on every tool and size.
- Typed answer: the same place to the pixel, before and after, at all three widths.
- Keyboard: 34 presses of Tab. The same number of stops under the bar before and after (one on the graph, one on the data lab, none
  elsewhere). The page stops at nearly the same places; where they differ, the question drawn had other words and another height.
- Phone, 390x844: as before. On the data lab and the system workspace with the number pad open, the pad covers the result, and
  after Done 7% to 38% of it shows. That is older, and this does not mend it.
- With TOOL-HINT on too, the "A hint is ready" line is in the result box, in view, at 1366x768, on all three tools, and so is not
  repeated in the bar.
- No page errors. No sideways slide was seen (`scrollX` 0 throughout); I did not find a case that slides, so putting the page back
  is held by the unit test alone.
- Switch off, the build is byte for byte the same as without the patch, on both bases (830 files on `225bf1b91d64`). So first load
  does not change with it off. First load with it on: change 0 / 0 / 0.
- The test: 5 tests, 4 red before the change (the fifth reads names in other files). 11 of 11 deliberate breaks red. Lint clean.
  Switch ledger 0 against `9c9f13f819e7`.
- **The whole unit suite,** on the base with this and `TOOL-HINT`: 27,747 tests, 27,745 pass, none fail, 2 skipped (they need the
  Firestore emulator).
- **Second audit: TAKE** on both cuts, once the owner says yes and the browser jobs are green. It pushed the page 400 px sideways and saw it
  put back, and it saw the same fault, mended, on the interval number line. A tool that shows its result inside itself is not covered: only
  the regression calculator does, and no question in the bank uses it.
- **Browser jobs and emulator suites:** run on the joined tree and green; the list, and what was not run, is in `slice-patches/hints-join/README.md`.

`walk/` holds the browser check: `publish.mjs`, `find.mjs`, `result.mjs`, each through the rig's `in.sh`.
