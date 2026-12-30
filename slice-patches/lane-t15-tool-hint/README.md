# TOOL-HINT: the hint on a My Math Path question answered in a tool (H8)

**OWNER-GATED. NOT APPLIED.** One patch, behind `PATH_TOOL_HINTS`, which is off.

After the second miss the server sends one hint. A question with answer boxes offers it ("Show me something to think
about"). A question answered in a tool was sent the same hint and never showed it. That is 130 of the 1,178 My Math Path
questions in grade 6 to Algebra II.

With the switch on, the same button and the same box stand under the tool until the question closes. Pictures, with a
made-up student: `told-1366.jpg` and `told-390.jpg` when the hint arrives, `system-1366.jpg` and `graph-390.jpg` once it is
open (Chromebook, phone).

The button is under the tool, below the edge of a Chromebook screen, so the student is told and the page is not moved:

- a line, "A hint is ready: Show me something to think about", in the result of the try; where the result is off the screen,
  also in the bar of buttons at the foot. Pressing it goes to the button, which opens the hint.
- a screen reader hears "A hint is ready below." after the result.

The line stands in boxes `QuestionEngine.jsx` and the tools draw. It is put there from `PathSessionPlayer.jsx`, by the markers
those boxes already carry, and the test holds the markers.

## Apply

    git apply --index slice-patches/lane-t15-tool-hint/TOOL-HINT.patch

On the base `225bf1b91d64` the tree is `835c66dc1974`; on the launch line `564ac79e69c6`, `7dce8851df6c`; on the base with Algebra II
hint patches 1 to 3, `ad8a329faf32`. It shares no file with the hint patches. RESULT-IN-VIEW has a cut that goes after this one.

Files: `PathSessionPlayer.jsx`, the new `pathToolHintSwitch.js`, two lines and a comment in `vite.config.js`, the switch's
row on the switches page, three ledger boxes and a note, and the new `tests/platform/pathToolHint.test.mjs`. Not
`QuestionEngine.jsx`, no functions file, so no Functions deploy. To turn it on, change one line in
`pathToolHintSwitch.js`; the first test holds it false and changes with it.

## What it does not do

- **Read aloud and Translate do not reach this hint.** On a tool question they are inside `QuestionEngine.jsx`, which is
  not told of it. On a question with answer boxes they do.
- **It does not change what is recorded.** The server marks the next try as "hint used" because it sent the hint, whether
  or not the student opened it. Until this is on, a student at a tool is marked so for a hint no screen offered.
- On a phone with the number pad open, the pad covers the result and the line until the student presses Done.
- Some tools (the system workspace, the data lab) also have "Stuck? Show a hint", from the first try. That is the tool's
  general help, not the hint for this question. It stays, so on those tools a student sees both.

## An older fault this found

On a Chromebook the result of a try on a graph or a system workspace is itself off the screen; it is why the line is also in the
bar. Mended by `slice-patches/lane-t15-result-in-view/`, behind its own switch. With both on, the line is seen in the result.

## Checked

- Switch off, the build is byte for byte the base's: `diff -r` of two builds with a fixed stamp, 830 files, and on the launch line too. First load
  138,273 / 663,035 / 789,202, change 0 / 0 / 0, off and on. On, only the `PathSessionPlayer` chunk has other code, 2.7 kB more
  before compression; My Math Path loads it, not the first load. Nothing new loads late.
- The new test: 12 of 12, red before the change, but for the one that reads the markers in other files; 19 of 19 deliberate breaks turn it red. Lint clean. Putting the line on the page
  is held by the browser check, not by this test, which has no page.
- Switch ledger 0 against `9c9f13f819e7`.
- In Chromium on the sealed rig (`8590bdb9345e`, "proved"), switch on, together with the Algebra II hint patches: a graph
  (A2.2A), a data lab (A2.8B) and a system workspace (A2.3F), each at 1366x768 and 390x844, a real student sign-in and three
  misses each. After the second miss, at 1366 all three show the line in the bar, whole and uncovered. The only scroll is the
  engine's own. Enter on the line goes to the button, Enter there opens the hint, word for word what the server sent, and the
  focus goes to it. The log of live regions has the result, then "A hint is ready below.", once. After the third miss all of
  it is gone. No page errors; the one console error is the build stamp file the rig does not serve.
- The last cut moved two lines and gave the open hint 28 pixels of room below it, for mathematics that draws late on a phone. It was
  walked again, all three tools at both widths, with RESULT-IN-VIEW on beside it: the hint opens with that room.
- That log is what the page hands to a screen reader. No real screen reader was run.
- **The whole unit suite,** on the base with this and `RESULT-IN-VIEW`: 27,747 tests, 27,745 pass, none fail, 2 skipped (they need the
  Firestore emulator).
- **Browser jobs on the sealed rig.** Switch on: `browser-accessibility-keyboard-and-names` passes, 25 commands. Switch off: 14 of the 37
  jobs of `student-runtime-browser-gates` and `student-teacher-journeys` ran and pass. A time limit then stopped the run. The rest run on
  the joined tree, `slice-patches/hints-join/`.
- **Second audit: TAKE** on this cut, once the owner says yes and the suite and browser jobs are green.
- **Not run:** the other browser jobs CI would choose, and the emulator suites on this patch. Off, the site is the base's byte
  for byte, and no server file changes.

`walk/` holds the browser check: `publish.mjs`, `find.mjs`, then `tool.mjs`, each through the rig's `in.sh`, with `RIG_TREE` a
checkout that has the hint patches and this one, the switch set to true, and `HINTS` the path of
`slice-patches/lane-t15-hints-algebra-2/hints.mjs`.
