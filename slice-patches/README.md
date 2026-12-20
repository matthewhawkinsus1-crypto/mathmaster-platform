# Goal-setting build: slice patches

Each row: the patch, its base, the commit it was cut from, the tree `main` + patch gives, its sha256, what ran.
Every patch is cut with `git diff --binary <base> <commit> -- . ':(exclude)docs/handoffs/lanes' ':(exclude)slice-patches'`.

| Slice | Patch | Base (`main`) | Commit | Tree of base + patch | sha256 | Status |
| --- | --- | --- | --- | --- | --- | --- |
| GOALS-0 (the integrator's territory, a proposal) | `GOALS-0.patch` | `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `1848b4447eabe36cf8facfb539900b1853f14ac6` | `ecf13f9d8c647905610206202d548ac991c7bde4` | `ff3c4ace4a644de86c6df0542111b5ef5e771c276d5867ad9015b96dab2b4f8a` | ready for the integrator |

## GOALS-0: what ran, on `1848b444`

- `npm run test:platform`: 21,567 tests, 21,564 passed, 0 failed, 3 skipped (the suite's existing skips).
- `npm run test:rules`: `tests/firestore-rules.test.mjs` 258 of 258; `node --test tests/rules/*.test.mjs` 414 of 414.
- `npm run test:district-readiness:emulator` 8 of 8; `npm run test:two-district-rehearsal:emulator` 28 of 28.
- `node scripts/run-ci-plan-locally.mjs --base origin/main --only <job>` for audits-and-builds, switch-ledger and the four Firestore certifications: every step passed; the two guarded steps it does not run here (`test:rules`, the two-district rehearsal) were run directly, above. The browser jobs the plan lists (a file under `src/` changed) were not run.
- `npm run lint` 0; `npm run build` 0; `npm run build:firebase` 0; `npm run ledger:switches`: 7 hunks, none unexplained.
- First load, exact gzip bytes, `main` against this commit, both built with the fixed stamp: signIn 136,888 → 136,890; studentHome 707,089 → 707,116; teacherHome 820,773 → 820,819. With content-hash names normalised, every first-load file is identical; only two later-loaded files changed (`districtProfile` 11 KB, `assignmentAiService`), and the growth is their new names in first-load import lists. The first-load `districtProfile` chunk (657 bytes) is byte-identical. `check-first-load-budget`: within baseline (not raised).
- Isolation matrix (both tables): every existing collection's entry identical; the three new collections added, every cell refused.
- Rules draft manifest: 3 statements gained, 0 lost. Rules permissions table: 3 rows gained (all NOBODY), 0 lost.

Mutations, each turned its test red, then restored:
- deleting each of the three blocks, in each rules file (`studentGoalsRulesBlocks.test.mjs`);
- `if false` → `if true` on `studentGoalWords`, in each rules file (`tests/rules/studentGoalsRules.test.mjs`, in the emulator);
- `studentGoalOwnWords` default true; its boolean check removed; its needs-goals check removed (`districtProfile.test.mjs`);
- the later screens' copy `studentGoals: true` (`districtLaterScreens.test.mjs`);
- readiness line 14 accepting CREATING; never judging; the reader always saying ACTIVE; the reader ignoring "no reader" (`districtReadiness.test.mjs`).
