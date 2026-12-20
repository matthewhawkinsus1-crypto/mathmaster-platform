# RELATION-SQUARE-ROOT: the row

| Field | Value |
| --- | --- |
| Patch | `slice-patches/RELATION-SQUARE-ROOT.patch` (`git diff 0d98233 5eda0471`) |
| Base | `0d98233056b03db7fdeea55a601d1b518bde6fb8` (main) |
| Commit | `5eda0471` on `claude/lane-relation-square-root` (fix `64a878ae`, ledger `5eda0471`) |
| Tree | `a103e9e47e6185a609d27f3f8efe293f91f4be92` (the base with the patch applied gives this tree; checked in a clean worktree) |
| sha256 | `cb6f2f49b5012fb56e93f36514b2490c60e24d748981d1249ec6892e137b68c3` |
| Product change | 1 hunk: `functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs` `squareBase` (box d). No new server function, no switch, first load unchanged. |
| Live behaviour | Changes: "Take square root" now accepts a square whose exponent is the number 2 in brackets (`b^{2}` from LaTeX). Shown to the owner before any pull request. |

## What ran (on the patched tree unless it says main)

- `node --test tests/platform/relationSquareRootLatexExponent.test.mjs`: main 1 pass / 2 fail; patched 3 / 0. Mutations each red (accept >= 2, accept 2 or 3, evaluate the exponent, accept -2, no unwrapping).
- `tests/browser/relationSquareRoot.mjs` (Chromium, vite dev server): main 4 findings; released 33782fbd1 4 findings; patched 0.
- `npm run fuzz:graders`: identical output main vs patched. `npm run audit:grading-parity`: identical but for run time (its one finding is on both).
- 109 relation / radical / step-algebra / inequality / absolute-value / quadratic / Solver Race test files: 903 tests, identical verdicts test by test (main vs patched).
- `npm run lint`: exit 0, 0 errors. `npm run ledger:switches`: passes (1 hunk, box d).
- `npm run build` + `node scripts/check-first-load-budget.mjs --report`: within baseline; signIn 133.7, studentHome 690.6, teacherHome 801.6 KB gzip, identical main vs patched.
- `npm run test:platform` (alone, nothing else heavy running): 21,565 tests, 21,562 pass, 0 fail, 3 skipped, exit 0.
- Not run: `npm run test:rules` and `build:firebase` (no rules or functions-entry change), `node scripts/run-ci-plan-locally.mjs`.
