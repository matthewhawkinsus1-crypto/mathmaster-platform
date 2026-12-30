# Every course's hints on one tree: the join

**Not applied. The checks on the end tree are still running.** The owner's yes to these pieces is recorded by the integrator in `docs/handoffs/priority-list.md` on `claude/district-platform-phase2` (Q862 to Q869). The merge and the publishing of the question bank are separate steps.

- **Base:** `main` at `4c57c407a3e5`, tree `e5e4f47dbb7a`, release `course-path-v2-e92b856a1bb2b5d6`.
- **End tree:** `afcb9d8a6ec6`. The switch ledger is at 0 from `main`.
- **New release:** `course-path-v2-7060b26d689853a2`.

```
for f in slice-patches/hints-join/*.patch; do git apply --index "$f"; done
git write-tree    # afcb9d8a6ec6...
```

Tried on a clean copy of the base.

| File | From | Tree after |
| --- | --- | --- |
| `01-HINTS-ALGEBRA-1-PATH` | the Algebra I lane, as cut | `4289eb5163d3` |
| `02-HINTS-ALGEBRA-1-LESSON-3` | the Algebra I lane, as cut | `eda54c530f6c` |
| `03-HINTS-ALGEBRA-2-FIRST-TWELVE` | the Algebra II lane, as cut | `afb27febdc17` |
| `04-HINTS-ALGEBRA-2-FLAGGED` | the Algebra II lane, as cut | `fc7e3fb7aaa6` |
| `05-HINTS-ALGEBRA-2-READ-BY-HAND` | the Algebra II lane, **fitted** (was `b22caa837942`) | `f11069a7d111` |
| `06-HINTS-ALGEBRA-2-LESSON-2-DAY-2` | the Algebra II lane, as cut | `40ffc36d9117` |
| `07-HINTS-SAT-FLAGGED-AND-FIRST-40` | the exams lane, as cut | `83f890528892` |
| `08-HINTS-SAT-NEXT-41` | the exams lane, as cut | `c270f659d361` |
| `09-HINTS-SAT-NEXT-43` | the exams lane, as cut | `7b61b0668a38` |
| `10-HINTS-SAT-LAST-42` | the exams lane, as cut | `59d2bdfadf8a` |
| `11-BUILT-FILES-AFTER-THE-HINTS` | written by `rebuild.mjs` (`492bff62d9db`) | `2175de4ad686` |
| `12-SAT-TABLES-PRINT-NO-CODE` | the exams lane, as cut | `1080d5e0137e` |
| `13-SAT-CIRCLE-FEEDBACK` | the exams lane, as cut | `b967cc22e170` |
| `14-PATH-DISTRIBUTION-TWO-TERMS` | the Algebra I lane, as cut | `d192b5b83dc5` |
| `15-BUILT-FILES-AFTER-THE-THREE` | the release built again; 18 ledger boxes by hand | `fc9c1dd2e5a8` |
| `16-TOOL-HINT` | **fitted** (was `437aada71b86`); its switch is off | `c5fbf567e098` |
| `17-RESULT-IN-VIEW-AFTER-TOOL-HINT` | **fitted** (was `45d1c3a46abd`); its switch is off | `afcb9d8a6ec6` |

**The question bank is whole at 15.** 16 and 17 change no question and can wait or be left out.

**Why three are fitted.** Beside 05's lines, 01 has already changed two others in one test file. 16 and 17 were cut on the launch line, and `main` lacks some of the lines beside theirs. Every line the three add or take away is the audited one; only the lines around them are different. Compared by a script.

**05's auditor confirms it** with a program of its own: the same 1,562 lines in the same 48 files. It also applied all 17 files to a clean `main` and got the end tree above. 16 and 17 are with their auditor.

**Why `rebuild.mjs` is not the last step.** It refuses 12, 13 and 14 on purpose, because they change more than hints: six prompts, one line shown after a miss, and one question's number ranges. So it ran after 10, where only hints had moved. After 14, `npm run release:path:build` ran again and the boxes were written by hand, box (d).

**The files hold one build time.** Built again, the release has the same id and another time, so another tree. Compare the id.

The exams lane asks for four lesson files to be built again once the Algebra hints are in. That was done after 10 and after 14, and none of them changed.

## Checked

- 01 to 10: 286 families change (88 Algebra I, 143 Algebra II, 55 SAT). Only hints and versions move, each version by one, and every copy of a family agrees. Shown by `rebuild.mjs`, and by a second comparison that does not use it (140 files).
- 12 to 14: eight families change, only as their own READMEs say.
- Lint, and the test files nearest to these changes: pass.

## Running, or not run

- **Running on the end tree:** the whole unit suite with the tools tests, and the Algebra I certification.
- **After that:** the built site compared with the base (both switches off), the browser jobs and the emulator suites.
