# Every course's hints on one tree: the join

**Not applied. The checks on the end tree are still running.** The owner's yes to these pieces is recorded by the integrator in `docs/handoffs/priority-list.md` on `claude/district-platform-phase2` (Q862 to Q869). The merge and the publishing of the question bank are separate steps.

- **Base:** `main` at `666581f983f9`, tree `0d5191cb13bc`, release `course-path-v2-e92b856a1bb2b5d6`. The files were cut on `4c57c407a3e5` and apply to both as they are.
- **End tree:** `3690d7cc368d`. The switch ledger is at 0 from `main`.
- **New release:** `course-path-v2-7060b26d689853a2`.

```
for f in slice-patches/hints-join/*.patch; do git apply --index "$f"; done
git write-tree    # 3690d7cc368d...
```

Tried on a clean copy of the base.

| File | From | Tree after, on `666581f983f9` | Tree after, on `4c57c407a3e5` |
| --- | --- | --- | --- |
| `01-HINTS-ALGEBRA-1-PATH` | the Algebra I lane, as cut | `d916a44b5d79` | `4289eb5163d3` |
| `02-HINTS-ALGEBRA-1-LESSON-3` | the Algebra I lane, as cut | `fd8fe7b2a04b` | `eda54c530f6c` |
| `03-HINTS-ALGEBRA-2-FIRST-TWELVE` | the Algebra II lane, as cut | `66f9aae1a402` | `afb27febdc17` |
| `04-HINTS-ALGEBRA-2-FLAGGED` | the Algebra II lane, as cut | `ef244c602803` | `fc7e3fb7aaa6` |
| `05-HINTS-ALGEBRA-2-READ-BY-HAND` | the Algebra II lane, **fitted** (was `b22caa837942`) | `7c4ebf4bb4b2` | `f11069a7d111` |
| `06-HINTS-ALGEBRA-2-LESSON-2-DAY-2` | the Algebra II lane, as cut | `bc6a21a608e8` | `40ffc36d9117` |
| `07-HINTS-SAT-FLAGGED-AND-FIRST-40` | the exams lane, as cut | `b109f46b7d52` | `83f890528892` |
| `08-HINTS-SAT-NEXT-41` | the exams lane, as cut | `9d0f1a14ad40` | `c270f659d361` |
| `09-HINTS-SAT-NEXT-43` | the exams lane, as cut | `d46373971d8b` | `7b61b0668a38` |
| `10-HINTS-SAT-LAST-42` | the exams lane, as cut | `684ed30a5906` | `59d2bdfadf8a` |
| `11-BUILT-FILES-AFTER-THE-HINTS` | written by `rebuild.mjs` (`492bff62d9db`) | `2b55cb398f96` | `2175de4ad686` |
| `12-SAT-TABLES-PRINT-NO-CODE` | the exams lane, as cut | `d7186208bd96` | `1080d5e0137e` |
| `13-SAT-CIRCLE-FEEDBACK` | the exams lane, as cut | `834777d54a9a` | `b967cc22e170` |
| `14-PATH-DISTRIBUTION-TWO-TERMS` | the Algebra I lane, as cut | `d54ad13b32be` | `d192b5b83dc5` |
| `15-BUILT-FILES-AFTER-THE-THREE` | the release built again; 18 ledger boxes by hand | `cfb75d37a7fd` | `fc9c1dd2e5a8` |
| `16-TOOL-HINT` | **fitted** (was `437aada71b86`); its switch is off | `514effa46619` | `c5fbf567e098` |
| `17-RESULT-IN-VIEW-AFTER-TOOL-HINT` | **fitted** (was `45d1c3a46abd`); its switch is off | `3690d7cc368d` | `afcb9d8a6ec6` |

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

- **On `afcb9d8a6ec6`, the end tree on the older base:** the whole unit suite with the tools tests, 27,272 tests, 27,270 pass, none fail, 2 skipped (they need the Firestore emulator). The Algebra I certification, 57 of 57 tests, 0 findings. CI's `audits-and-builds`.
- **Both switches off,** the built site after 17 is the same as after 15. The auditor found all 830 files the same. I found 829; Vite's manifest differed only in the path of `node_modules`, a link in one of my folders.
- **First load** (sign-in, student Home, teacher Home): 137,745 / 667,381 / 788,058 bytes, change from `main` -1 / 0 / +1.

## Running, or not run

- **Running on `3690d7cc368d`:** the whole unit suite and the certification again, because the newer `main` changes a grader.
- **After that:** the browser jobs and the emulator suites.
