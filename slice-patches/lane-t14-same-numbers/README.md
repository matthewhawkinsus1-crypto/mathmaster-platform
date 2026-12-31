# Track 14: three pieces and two follow-ups, all switched off

They go on the launch line's tip `ad2e1ba374aa` with trial 02 to 60 of `slice-patches/launch-trial-other-side/` (without 01, already on the line, and the pair 26 and 27): tree `49ded93b210f`. In this order, `git apply --index`.

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `6eb687277e71e4a10761d5f766c7ce2e1fe106424bcdfb02feefd52cfea9a0d5` | `49ded93b210f` | `6e849c67fbe9` |
| `01b-LINES-GIVEN-IN-WORDS.patch` | `53155c73c516cb041f7d5c18dbf7d092d84287280d65cb32186aab05405ef402` | `6e849c67fbe9` | `135d7059f56c` |
| `01c-PROMPTS-INSIDE-A-QUESTION.patch` | `bde20251f905b61f367ca563ae1d20e34dc962c9363902efc54a754c571832b4` | `135d7059f56c` | `52720b9c1d95` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `257b9ad3ea29db3e3841e18cfffc2d6e1e52b8e11d0f8d18ce6b9ddb7313f233` | `52720b9c1d95` | `616e2661134e` |
| `03-OWNER-GATED-PRACTICE-KEEPS-CLEAR.patch` | `3dc48b8b9093d85c7a3e0075e4a40dfd6f8c7bb1918d6de874997bf25042cc32` | `616e2661134e` | `6a026d90d06a` |
| `04-OWNER-GATED-ONE-SPELLING-AND-WRITTEN-EXAMPLES.patch` | `1394eabd466a5c528c6fc730f13a9b913f355f9a7f203d7541fef59e096a7506` | `6a026d90d06a` | `6e2c1057efa8` |
| `05-OWNER-GATED-MULTIPLES.patch` | `08a9b67c7257e0bc64b41b3f5d7b28e7e771b9ef3d4ba2fe4a2e5083c0341512` | `6e2c1057efa8` | `f9171cf34381` |

**01**, switch `NOTES_FIXED_EXAMPLE`. What it is, the counts, the line the integrator would add, and the proposal to choose once and save: `docs/plans/2026-12-30-same-numbers-for-watch-it.md`, in the patch.

**01b**, the same switch: a line another question gives only in words (two points, a slope or an intercept, a row of x and a row of y, a story's amount and rate) now counts as stated. With it 67 questions become 95, not 96. A line given in any other way is still not seen. Put it on with 01, before any screen asks for these examples.

**01c**, the same switch: the same reading for a prompt inside a question (a source, a part). No example in the lesson files changes.

**02 and 03**, one switch, `EXAMPLES_KEEP_CLEAR`. **OWNER-GATED (WI6), NOT APPLIED.** On, a worked example (02), or a problem drawn by "Practice one like this" (03), is never one of the student's own questions. Where a lesson wrote the only example there is, that question then offers none. How many, in which lessons, and what is left open: with the owner. **Limit, accepted by the lanes lead:** with the switch on, on a machine slowed six times, the first example of a lesson takes 105 to 320 ms longer to come (the auditor, on this cut and in one lesson: 0 to 0.4 s, on about 3 s), once for each load of the page, and only where the page opens straight on a question whose example opens by itself. 02 needs 01, 01b and 01c under it, and 03 needs 02. Anything more: detail with the owner.

**04**, the same switch, on top of 03. **OWNER-GATED (WI6), NOT APPLIED. It is owed before this switch goes on at all, and so is 05; 02 to 04 may be placed switched off without 05.** It compares more carefully what 02 and 03 compare; it lets track 13's written moving examples stand beside them (switch `MOVING_EXPLANATIONS`), once the condition agreed with that lane is on their side; and it fills five gaps in the tests. One file of the app, `clearOfOwn.js`. The switch ledger's records are right for 02, 03 and 04 taken together. Anything more: detail with the owner.

**05**, the same switch, on top of 04. **OWNER-GATED (WI6), NOT APPLIED.** It sees a few more of a student's own problems when they are written another way. One file of the app, `clearOfOwn.js`; nothing else changes. Withdrawn: `d75418e05f6a` (an auditor asked for a change) and `07728769e19e` (the lane found that it held back too much). The switch ledger's records are right for 02 to 05 taken together. Anything more: detail with the owner.

**`with-track-13/JOIN-05-AND-MOVING-EXAMPLES.patch`** (`428978f80d48bd25b008d8abfa50285874eaad68b4c5222a97871c108557a1eb`) is NOT one of the numbered patches: do not apply it with them. It is how the two lanes' lines go together in `src/QuestionEngine.jsx`, the lines in `clearOfOwn.js` that ask past the written examples (`withoutWritten`, track 13's file), one test of the two, and the switch ledger for that tree. **It is for track 13's 01 to 27 (27 is `d020b0dc89d6`), where the written examples have their own switch, `WRITTEN_EXAMPLES`.** It stands on 05 plus those files, applied without `src/QuestionEngine.jsx` and without `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`: tree `4b5ebaf9e128` to `ade4fcb5b594`. Patches 01 to 05 are as they were: nothing of them was cut again. The list the example on offer is built from holds BOTH lanes' entries when both switches are on; `tests/platform/examplesKeepClearJoined.test.mjs` reads that list for every setting of the switches, and fails when either side's are missing. The join before it, `303e5885c5e3` for their 01 to 25, is withdrawn: it follows the older switch name.

| Shared file | 02 | 03 |
| --- | --- | --- |
| `src/QuestionEngine.jsx` | one import, the `similarExample` memo | one import, one line before `practiceLikeThis` |
| `src/app/student/assignmentWorkspaceView.jsx` | one import, one block | nothing |
| `src/platform/supports/workedExample/PracticeLikeThis.jsx` | nothing | one import, the line that draws the problem |

**The switch ledger's records are right for 02 and 03 taken together**, in one step from the line or from 01. Counted from 02 alone, 03's records need writing again.

No server function, rule, index or stored record. **Withdrawn:** 01 as `e75443871e21` and `75c3fcdc6c22`, 02 as `896e1bfd6e5f` (their switches had no row in the switch table); 02 as `ce95df562566`, `bbe121256747`, `adb7a51f54cf`, `da8b71079e47`, `aabdaa16e564`, `bb83316bfe91`, `f90fbfb44e18` and `1e1ec9b9de8f`, 03 as `22069e2e46ad`, `d3620071b322`, `2bb2555ee06a`, `16ce62bae610`, `db21bd52fdd8`, `c35029dee346`, `39ebe78f5f65` and `b5ab88c67f06` (the auditors asked for changes).
