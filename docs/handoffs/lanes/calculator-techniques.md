# Lane: calculator techniques

Branch `claude/lane-calculator-techniques`. The work is the five patches in `slice-patches/` (T1, T2, T4, T5, T3) on `main` `0e2ed7cd5`, which is design section 10, items 1 to 6, of `docs/plans/2026-12-17-staar-calculator-technique-trainings.md` (approved by the owner on 2026-12-19). `slice-patches/README.md` has everything else: what each patch does, its sha256, head and tree, the byte proof, the first-load bytes, G9's data statement, the decisions as built, and the turn-on list.

Everything sits behind `CALCULATOR_TECHNIQUES` (`functions/shared/learningDesignSwitches.mjs`), which is **off as shipped**. Nothing is deployed, nothing runs against production, and there is no pull request.

## Where the lane stands (2026-12-19)

**Heads.** The commits are kept locally; only the patch files are pushed. T2 was rebuilt for the draft-sweep fix below, and T4, T5 and T3 were replayed on top of it unchanged.

| Patch | Head | Gate |
| --- | --- | --- |
| T1 | `f5c143f1a130052bf6c8d1aac8149e7627ab3cee` | green, every step (test:platform: 21,404 pass, 0 fail, 2 skipped as on main) |
| T2 | `990f0d3b805e4d72c0d88a223c1671bc73bdc1e5` | running |
| T4 | `67a834ce99c0cf36ff6347f1bcee0b13342a9724` | waiting |
| T5 | `0744ce1c94c0a00059cb199f7a2dc57be866083b` | waiting |
| T3 | `d3cb8278d283675e86e0eeba7588d31c7c3d3bf5` | waiting |

**The draft-sweep fix (the lead's ruling (4), 2026-12-19).** T2's first gate had 1 failure: `toolDraftRestoreSweep.test.mjs` found the G1 item's two draft fields with no scene. The sweep's renderer opened tools only through the registry as built, so with the switch off nothing could open the item.

The test file is unchanged. The fix:
- `tests/platform/helpers/toolDraftRender.mjs` opens a scene that names a build switch in a second Vite server built with that one switch on.
- The scene is `TOOL_DRAFT_SWITCHED_SCENES` in `tests/platform/fixtures/toolDraftScenes.mjs`. It is kept apart from the extra scenes, because the undo renderer opens those with the switches as built.
- A switched scene whose tool is in no registry of its server is an error, not a skip.
- The item's record got the draft normalize the sweep's second test requires: `restoreTechniqueRecord`, the record's own bounds.

Checked:
- Removing the scene turns test 1 red, and removing the normalize turns test 2 red.
- Every test that uses these helpers or fixtures passes, and so does the switched-on browser journey for the item.

**Still to do:**
1. When every gate is green, export the patches again (T2, T4, T5 and T3 change), update the README's table and results, and push.
2. Run the callable isolation suite once on the final tree.
3. Send the heads to the audit lane (`session_01CM3eFmJk14XnGoiouhy4mT`), and report to the lead.

## How the gates are run here

Each head is checked out, detached, in its own worktree (`/home/user/wt-g-<patch>`), and one script runs every step once, one whole suite at a time:
- lint, ledger, the tools tests, the fixed-identity build compared file by file with `slice-patches/main-build.sha256`, first load, both builds, the functions manifest against `origin/main`;
- every audit of the CI job "Tool tests, audits, builds and lint";
- `test:rules`, then `test:platform`.

Each gate takes about an hour on this machine. The browser journeys run against a switch-off dev server, and against a switch-on one using `tests/browser/calculatorTechniqueOn.vite.config.mjs`.
