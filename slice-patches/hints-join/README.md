# Every course's hints on one tree: the join

**READY, not applied.** The owner's yes to these pieces is recorded by the integrator in `docs/handoffs/priority-list.md` on `claude/district-platform-phase2` (Q862 to Q869). The merge and the publishing of the question bank are separate steps.

- **Base:** `main` at `39c9edb0c258`, tree `64c2a6711931`, release `course-path-v2-e92b856a1bb2b5d6`. The same files also apply to `06614a7ee2e2`, `666581f983f9` and `4c57c407a3e5`, as they are.
- **End tree:** `ab737109008c`. The switch ledger is at 0 from `main`, all 17 as one commit.
- **New release:** `course-path-v2-7060b26d689853a2`.

```
for f in slice-patches/hints-join/*.patch; do git apply --index "$f"; done
git write-tree    # ab737109008c...
```

Tried on a clean copy of the base.

| File | From | Tree after, on `39c9edb0c258` | On `06614a7ee2e2` | On `666581f983f9` | On `4c57c407a3e5` |
| --- | --- | --- | --- | --- | --- |
| `01-HINTS-ALGEBRA-1-PATH` | the Algebra I lane, as cut | `fd35a06e695a` | `a7299391d8ca` | `d916a44b5d79` | `4289eb5163d3` |
| `02-HINTS-ALGEBRA-1-LESSON-3` | the Algebra I lane, as cut | `10f0cb2fb9f2` | `cadbb7c0720b` | `fd8fe7b2a04b` | `eda54c530f6c` |
| `03-HINTS-ALGEBRA-2-FIRST-TWELVE` | the Algebra II lane, as cut | `c590fef1277d` | `0872e17bf356` | `66f9aae1a402` | `afb27febdc17` |
| `04-HINTS-ALGEBRA-2-FLAGGED` | the Algebra II lane, as cut | `b66a7cf8c901` | `9e0ae7395c39` | `ef244c602803` | `fc7e3fb7aaa6` |
| `05-HINTS-ALGEBRA-2-READ-BY-HAND` | the Algebra II lane, **fitted** (was `b22caa837942`) | `3ba45a2da2eb` | `1407a648c75e` | `7c4ebf4bb4b2` | `f11069a7d111` |
| `06-HINTS-ALGEBRA-2-LESSON-2-DAY-2` | the Algebra II lane, as cut | `c27d7512f188` | `7a164d710bf4` | `bc6a21a608e8` | `40ffc36d9117` |
| `07-HINTS-SAT-FLAGGED-AND-FIRST-40` | the exams lane, as cut | `ea7d66a5b06c` | `c45bd0829677` | `b109f46b7d52` | `83f890528892` |
| `08-HINTS-SAT-NEXT-41` | the exams lane, as cut | `78a11bf1c57d` | `c2f2f2b9049a` | `9d0f1a14ad40` | `c270f659d361` |
| `09-HINTS-SAT-NEXT-43` | the exams lane, as cut | `ab8b9fee3496` | `61328c6fdbeb` | `d46373971d8b` | `7b61b0668a38` |
| `10-HINTS-SAT-LAST-42` | the exams lane, as cut | `cc3b97fcaf78` | `d02c811a9559` | `684ed30a5906` | `59d2bdfadf8a` |
| `11-BUILT-FILES-AFTER-THE-HINTS` | written by `rebuild.mjs` (`492bff62d9db`) | `d76cd2d7ff2c` | `dd85b18cdaf1` | `2b55cb398f96` | `2175de4ad686` |
| `12-SAT-TABLES-PRINT-NO-CODE` | the exams lane, as cut | `dcdc53c046cf` | `83d401cc6119` | `d7186208bd96` | `1080d5e0137e` |
| `13-SAT-CIRCLE-FEEDBACK` | the exams lane, as cut | `fb7ca88b0c81` | `7aeb8481a161` | `834777d54a9a` | `b967cc22e170` |
| `14-PATH-DISTRIBUTION-TWO-TERMS` | the Algebra I lane, as cut | `f35f024d190b` | `855d80512857` | `d54ad13b32be` | `d192b5b83dc5` |
| `15-BUILT-FILES-AFTER-THE-THREE` | the release built again; 18 ledger boxes by hand | `b2fb6a51a521` | `f460fdd2538e` | `cfb75d37a7fd` | `fc9c1dd2e5a8` |
| `16-TOOL-HINT` | **fitted** (was `437aada71b86`); its switch is off | `0df4fd68d6c6` | `40c36ac85214` | `514effa46619` | `c5fbf567e098` |
| `17-RESULT-IN-VIEW-AFTER-TOOL-HINT` | **fitted** (was `45d1c3a46abd`); its switch is off | `ab737109008c` | `ee900e707cdf` | `3690d7cc368d` | `afcb9d8a6ec6` |

**The question bank is whole at 15.** 16 and 17 change no question and can wait or be left out.

**Why three are fitted.** Beside 05's lines, 01 has already changed two others in one test file. 16 and 17 were cut on the launch line, and `main` lacks some of the lines beside theirs. Every line the three add or take away is the audited one; only the lines around them are different. Compared by a script.

**05's auditor confirms it** with a program of its own: the same 1,562 lines in the same 48 files. It also applied all 17 files to a clean `main` and got `afcb9d8a6ec6`. **The auditor of 16 and 17 confirms those two** the same way, and found no line of `main` lost.

**Why `rebuild.mjs` is not the last step.** It refuses 12, 13 and 14 on purpose, because they change more than hints: six prompts, one line shown after a miss, and one question's number ranges. So it ran after 10, where only hints had moved. After 14, `npm run release:path:build` ran again and the boxes were written by hand, box (d).

**The files hold one build time.** Built again, the release has the same id and another time, so another tree. Compare the id.

The exams lane asks for four lesson files to be built again once the Algebra hints are in. That was done after 10 and after 14, and none of them changed.

## Checked

- 01 to 10: 286 families change (88 Algebra I, 143 Algebra II, 55 SAT). Only hints and versions move, each version by one, and every copy of a family agrees. Shown by `rebuild.mjs`, and by a second comparison that does not use it (140 files).
- 12 to 14: eight families change, only as their own READMEs say.
- Lint, and the test files nearest to these changes: pass.

**On `ab737109008c`, the end tree on today's `main`:**

- The whole unit suite with the tools tests: 27,295 tests, 27,293 pass, none fail, 2 skipped (they need the Firestore emulator). The Algebra I certification passes. The release check passes.
- **Both switches off,** the built site after 17 is the same as after 15: all 830 files, byte for byte.
- **First load** (sign-in, student Home, teacher Home): 137,746 / 667,382 / 788,058 bytes, change from `main` 0 / 0 / 0.
- **Browser, both switches off:** all 12 `student-runtime-browser-gates` jobs and all 25 `student-teacher-journeys` jobs pass.
- **Browser, both switches on:** `browser-accessibility-keyboard-and-names`, `browser-focus-not-obscured`, `student-runtime`, `student-runtime-3`, `student-runtime-4`, `pass3-student-screens-2`, `polish-screens`, `polish-screens-2`, `app-urls`, `student`, `student-teaching`, `pass3-student-journeys-2`: 12 of 12 pass.
- **Emulator suites, none fail:** path-release 4, my-path-journey 54 (and 54 with both switches on), path-choice-report 5, callable-boundaries 168, callable-isolation 5, live-challenge-launch 11, challenge-finish 870, line-graph-launch 4, test-cycle-certification 41, secure-exam-auto-finalize 11, secure-exam-navigation 26, demo-people-writer 27, canonical-persistence 35, grade-authority 14, Firestore rules 590.

**On `06614a7ee2e2`** the same checks were green, except that 33 of the switches-off browser jobs ran on the `main` before that. 16 and 17 were walked by hand on `ee900e707cdf`, both on: the hint on three tools at two widths, the result on four questions at three widths.

No browser job reached an address outside the machine.

## Not run

- CI's other browser jobs: the accessibility ratchet, contrast and targets, large text, the teacher sweeps, the keyboard sweep, the maths tools lab, the new teacher view, theme and readability, forced colours, the Work View stage 4 certification, live-challenge-option-b, student-pass3-emulator-journeys, interactive capability, and the real app with the real rules.
- The answer-acceptance audit and CI's other emulator suites.
- Safari, Firefox and a real screen reader.
