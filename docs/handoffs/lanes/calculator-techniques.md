# Lane: calculator techniques

Branch `claude/lane-calculator-techniques`. The work is the five patches in `slice-patches/` (T1, T2, T4, T5, T3) on `main` `51c80e807`, which is design section 10, items 1 to 6, of `docs/plans/2026-12-17-staar-calculator-technique-trainings.md` (approved by the owner on 2026-12-19). `slice-patches/README.md` has everything else: what each patch does, its sha256, head and tree, the byte proof, the first-load bytes, G9's data statement, the decisions as built, and the turn-on list.

Everything sits behind `CALCULATOR_TECHNIQUES` (`functions/shared/learningDesignSwitches.mjs`), which is **off as shipped**. Nothing is deployed, nothing runs against production, and there is no pull request.

## Where the lane stands (2026-12-19, evening)

**Base and heads.** On the lead's word, the final cut is on `main` `51c80e8074d5ad65c8b10d0bb28322efdca321f0`. The five commits were replayed on it; only the patch files are pushed.

| Patch | Head |
| --- | --- |
| T1 | `398d0371d800330a5e2698454f765bc630227668` |
| T2 | `8fb26cdf5e9ed8b8e0652b08bca6a4fedd032a93` |
| T4 | `97e9372ad535849403f297c4d27761eba0c0b15e` |
| T5 | `efe6a1412003661b076421feb99aae91cc34f872` |
| T3 | `07872b2db13357a04b0820ed123e4c51a77f8f38` |

One full gate per final head is running. On the final T3 so far:
- the fixed-identity build is all 779 files equal to `main`'s;
- the first-load bytes equal `main`'s (signIn 136,887 / studentHome 707,127 / teacherHome 820,827);
- the callable isolation suite passes 5 of 5;
- the ledger has 55 hunks, 54 box b and 1 box c.

**What the gates found, and how each was fixed. No test was loosened and no ratchet was raised; the lead accepted each fix.**
- T2, the draft sweep (`toolDraftRestoreSweep.test.mjs`, the lead's ruling (4)):
  - The test file is unchanged.
  - Its renderer opens a scene that names a build switch (`TOOL_DRAFT_SWITCHED_SCENES`) in a second Vite server built with that switch on.
  - The item's record restores through `restoreTechniqueRecord`.
- T5:
  - `singleClassGuard` (a ratchet): `rosterMembership.mjs` gains `studentsOfClassFilter`, and the count stays at 4. **The audit should look hardest at this one.**
  - `firstLoadTeacherHome`: the panel is defined in `gradebookTabView.jsx`, and `teacherPanels.js` is `main`'s.
  - `workedExampleTeacherView`: the worked-examples line is `main`'s. The panel is drawn by the student-view expression when no student is chosen.
  - `tenancyInventory`: the function was added to the list.
  - `districtWrappedGrading`: 42 callables. The new one is proved with its switch on around its own calls, and again as shipped.
  - The callable now asks for a sign-in before it reads its input.
  - `districtRequestCoverage`: 243 → 244 on the new `main`.
  - The ledger entries are in key order.

**Next:**
1. When every gate is green: export the patches again, update the README, and push.
2. Send the heads to the audit lane (`session_01CM3eFmJk14XnGoiouhy4mT`). Its queue is LESSON-IMPORT-A, then this lane.
3. After the audit, tell the lead the heads, trees and sha256.

## How the gates are run here

Each head is checked out, detached, in its own worktree (`/home/user/wt-g-<patch>`), and one script runs every step once, one whole suite at a time:
- lint, ledger, the tools tests, the fixed-identity build compared file by file with `slice-patches/main-build.sha256`, first load, both builds, the functions manifest against `origin/main`;
- every audit of the CI job "Tool tests, audits, builds and lint";
- `test:rules`, then `test:platform`.

Each gate takes about an hour on this machine. The browser journeys run against a switch-off dev server, and against a switch-on one using `tests/browser/calculatorTechniqueOn.vite.config.mjs`.
