# TOOL-HINT: the hint on a My Math Path question answered in a tool (H8)

**OWNER-GATED. NOT APPLIED.** One patch, behind `PATH_TOOL_HINTS`, which is off.

After the second miss the server sends one hint. A question with answer boxes offers it ("Show me something to think
about"). A question answered in a tool was sent the same hint and never showed it. That is 130 of the 1,178 My Math Path
questions in grade 6 to Algebra II.

With the switch on, the same button and the same box stand under the tool until the question closes. Pictures, with a
made-up student: `system-1366.jpg` (Chromebook), `graph-390.jpg` (phone).

## Apply

    git apply --index slice-patches/lane-t15-tool-hint/TOOL-HINT.patch

Base `225bf1b91d64`, tree `73912a073639` -> `ad32044236ca`. It shares no file with the hint patches; on top of Algebra II
patches 1 to 3 the tree is `7b99aec80c97`. On main (`23f5bdcca`) one hunk of `vite.config.js` does not fit, because the
switches beside it are not there yet; the same fault is on main.

Files: `PathSessionPlayer.jsx`, the new `pathToolHintSwitch.js`, two lines and a comment in `vite.config.js`, the switch's
row on the switches page, three ledger boxes and a note, and the new `tests/platform/pathToolHint.test.mjs`. Not
`QuestionEngine.jsx`, no functions file, so no Functions deploy. To turn it on, change one line in
`pathToolHintSwitch.js`; the first test holds it false and changes with it.

## What it does not do

- **Read aloud and Translate do not reach this hint.** On a tool question they are inside `QuestionEngine.jsx`, which is
  not told of it. On a question with answer boxes they do.
- **It does not change what is recorded.** The server marks the next try as "hint used" because it sent the hint, whether
  or not the student opened it. Until this is on, a student at a tool is marked so for a hint no screen offered.
- **The button is below the edge of a Chromebook screen** after the second miss (77 to 300 pixels below it), under the
  tool's own buttons. The student scrolls to it. On a phone its top edge shows.
- Some tools (the system workspace, the data lab) also have "Stuck? Show a hint", from the first try. That is the tool's
  general help, not the hint for this question. It stays, so on those tools a student sees both.

## Checked

- Switch off, the build is byte for byte the base's: `diff -r` of two builds with a fixed stamp, 830 files. First load
  138,273 / 663,035 / 789,202, change 0 / 0 / 0.
- Switch on, only the `PathSessionPlayer` chunk has other code, about 900 bytes more before compression; it is loaded by My
  Math Path, not at first load. Change 0 / 0 / -2. Nothing new loads late.
- The new test: 8 of 8, red before the change; 12 of 12 deliberate breaks turn it red. Lint clean.
- Switch ledger: this patch's three hunks are boxed. Four hunks with no box are the base's own, in three district files this
  patch does not touch.
- In a browser on the sealed rig (`8590bdb9345e`, "proved"), switch on, together with the Algebra II hint patches: a graph
  (A2.2A), a data lab (A2.8B) and a system workspace (A2.3F), each at 1366x768 and 390x844, a real student sign-in and three
  misses each. Nothing after the first miss; after the second the button, and by the keyboard the hint, word for word what
  the server sent, nothing covering it or cut off, and it takes the focus; gone after the third. No page errors; the one
  console error is the build stamp file the rig does not serve.
- **Still running: the whole unit suite.**
- **Not run:** the CI browser jobs and the emulator suites on this patch. With the switch off the site is the base's, byte
  for byte, and no server file changes.

`walk/` holds the browser check: `publish.mjs`, `find.mjs`, then `tool.mjs`, each through the rig's `in.sh`, with `RIG_TREE` a
checkout that has the hint patches and this one, the switch set to true, and `HINTS` the path of
`slice-patches/lane-t15-hints-algebra-2/hints.mjs`.
