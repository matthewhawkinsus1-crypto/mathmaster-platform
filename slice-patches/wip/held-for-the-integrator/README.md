# The Balance That Breaks: the whole build, held

**HELD: not for audit or taking until the integrator's go-ahead by file.**

These files keep the build from being lost. They are not applied to this branch. Base: main `870b3d78159bfaa05668ed6b359b1c62bd8dcd85`. Apply in order with `git apply --index`; `git write-tree` after each gives the tree shown (replayed and checked).

| # | File | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | `BALANCE-1-SWITCH-AND-ARITHMETIC.patch` | `0816e24dae44e61b41400fd4b8197a0d7442fd8d0661f664b8ebd177f656a7cb` | `c42597903491499f2078809f262419e5aa819273` |
| 2 | `BALANCE-2-GRADING.patch` | `ff16f03c8b71289de5a3b5b8b59ee76a074556e607496ddaea091ee95fd18dd6` | `b4d72a059a4da3ff593d281c0194e0bef01f5400` |
| 3 | `BALANCE-3-TOOL.patch` | `f62457f3573cba60d6a50bea4ee88f1f97c8cab4ac79d82e6cd2bca9113bb079` | `92dc7bef4e0e852d4db69a9a12d3bac9e620d16c` |
| 4 | `BALANCE-4-CI.patch` | `a7bbae3db57ad6bb8d2b488787bf6e88b09f4287cac482ca4f24f731ed66f8b4` | `2eebad01d76be9244b21192a4543d7e72210229f` |

- **1** is the switch (`BALANCE_THAT_BREAKS`, off), its line in `vite.config.js`, and the arithmetic. No file in the integrator's territory.
- **2 is the integrator's territory:** two new grading files, one switched line each in `gradingManifest.mjs` and `toolGraders.mjs`, and the hold in `submissionIngestion.mjs`.
- **3** is the screen, the registrations, the authoring block, Pre-Flight and View Student Work.
- **4 is the integrator's territory:** one step in `student-runtime-browser-gates.yml` and one path in `ciAreas.mjs`.

Each patch passes the switch ledger against the one before it. **The tool ships with no timer.** Results, and what was not checked: `docs/handoffs/lanes/build-balance.md`.
