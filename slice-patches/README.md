# Goal-setting build: slice patches

Each row: the patch, its base, the commit it was cut from, the tree `main` + patch gives, its sha256, what ran.
Every patch is cut with `git diff --binary <base> <commit> -- . ':(exclude)docs/handoffs/lanes' ':(exclude)slice-patches'`.

| Slice | Patch | Base (`main`) | Commit | Tree of base + patch | sha256 | Status |
| --- | --- | --- | --- | --- | --- | --- |
| GOALS-0, recut (the integrator's territory, a proposal) | `GOALS-0.patch` | `48dc73cc1079e6330abcd9dae1039b3589a83511` | `afde32c47ffc35d4f486ce084e3ee8352f76130e` | `dea3c2d986c61901378ff18d0820542239ca0b5b` | `8f22b7d201bd2df4be319279179824d0cbc2b1939261a1bded34038a3d22bebd` | ready for the integrator |
| GOALS-0, first cut (replaced by the recut) | (the patch above replaces it) | `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `1848b4447eabe36cf8facfb539900b1853f14ac6` | `ecf13f9d8c647905610206202d548ac991c7bde4` | `ff3c4ace4a644de86c6df0542111b5ef5e771c276d5867ad9015b96dab2b4f8a` | superseded |

## GOALS-0 recut, on `afde32c4` (`main` 48dc73cc merged in, never rebased)

The recut is the first cut plus `main`'s #848 and one sentence of the switch's ledger row. The integrator asked whether
`districtLaterScreens.js` could be left untouched until S3: it cannot without loosening tests. `districtLaterScreens.test.mjs`
requires every switch to sit in exactly one of the browser's two copies, and `districtProfile.test.mjs` requires every
switch in the later copy to be asked by a listed later screen; so the switch's copy and its two screens stay (tried, and
the second test went red).

- `npm run test:platform` on `afde32c4`: 21,568 tests, 21,565 passed, 0 failed, 3 skipped (existing).
- First load, exact gzip bytes, `main` 48dc73cc against the recut, both built with the fixed stamp: signIn 136,891 →
  136,894 (+3); studentHome 707,124 → 707,139 (+15); teacherHome 820,819 → 820,844 (+25). Normalised for content-hash
  names, every first-load file is identical; only two later-loaded files changed. For comparison, GOALS-0 without its
  `districtLaterScreens.js` hunks measured 136,882 / 707,096 / 820,797 (−9 / −28 / −22): the sign of the change is the
  hash characters' compressibility, not code.

## GOALS-0 first cut: what ran, on `1848b444`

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
