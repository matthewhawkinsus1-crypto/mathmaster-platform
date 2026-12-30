# On the launch line, 30 December: PR-10 to PR-12, and the grade 6 to 8 hints

**What reaches students:** nothing from PR-10 to PR-12, because every new question is switched off. The hints reach students only when the question bank is next published. The merges and that publish each need the owner's yes.

**Base:** `c24eba13a3` on `claude/lane-after-release-set`.

| File | On | Commit | Tree after it | Course Path release id | sha256 |
|---|---|---|---|---|---|
| `1-PR-10-VERSION-OFF-MARK` | base | `d60f72e29` | `24a42d89c` | `course-path-v2-65a44afd38ab611f`, as published | `0253320ff6782b6b2f6f0d0a2f024252b854295c7f536c9abc82742e68345773` |
| `2-PR-11-ALGEBRA-2-BASES` | 1 | `fa51e4ff7` | `7eb43fe44` | `course-path-v2-490d00a03b26f3bd` | `d5ca94f597619d9ab7a807a6f094498d4f5570279bad6d3082561fe9bea0be69` |
| `3-PR-12-ALGEBRA-1-PARTS` | 2 | `e62c6c26a` | `8ef4001ba` | `course-path-v2-af32701c4323e654` | `eb6febf529272999b3a8191efd4d41bd8e3bee62239ea0126f2620e14f75cc1f` |
| **`PR-10-11-12-TOGETHER`** | base | `5d9b48bc0` | `91cce13b5` | `course-path-v2-af32701c4323e654` | `0ed11facb2c3b682af5d8d77d1cd9c0abb8593c224c1ddca2d9fc86b72ad399b` |
| **`HINTS-GRADES-6-TO-8`** | base | `d11697798` | `6d6f3a2d6` | `course-path-v2-738e8600dafd7f0f` | `fbac8b99dd07972e4cb09b9acdf7c83d0c2bbc1e24813851ff917ddc01d245da` |
| `HINTS-GRADES-6-TO-8-AFTER-PR-10-11-12` | TOGETHER | `75beb099e` | `f0c7b1525` | `course-path-v2-e7514eb6a6aa455d` | `1faf91545e6f5764cf84134f0916a3c6e808df06ab291cca5d76991d9006b078` |

- **To land PR-10 to PR-12,** use the TOGETHER file. The three small ones are the same change in reading order, each with its own switch-ledger records.
- **To land the hints,** use the first file if they go in alone, or the AFTER file if PR-10 to PR-12 are already in. The hints are the same. Only the release identity and its record differ.
- **Whoever changes a question bank next must rebuild the release identity** (`npm run release:path:build`).

## Not final: both will be cut once more

Audit eight has read both sets and found no wrong mathematics and no wrong key. Sixteen hints change in the last cut: [CHANGED-AFTER-AUDIT-EIGHT.md](CHANGED-AFTER-AUDIT-EIGHT.md).

The integrator's order for whatever rebuilds the release identity: the question mends 01 to 04 on main, then row 36 (`PATH-BANK-REGRESSION-TOLERANCE`) on the launch line, then PR-10 to PR-12, then the hints. Tried on the launch lane's trial with row 36 in (tree `25eb5b7f2513`): only the release identity and its ledger record clash. The hashes and release ids above will change. The questions and hints will not, unless a mend touches one of the 649 families.

**Tried on row 36 with the question mends of #1035 (`f7d585204101`) on top.** Every clash is in the release identity or a ledger record.

**One thing git joins wrongly without a clash:** the mends and the hints both raise `mm_gen_7_7_11B_candidate-table` from version 3 to 4. In the last cut it must be **5**, in both copies of the bank and in the draft. Its hint still fits the mended question. The other mended course question, `mm_gen_6_6_4B_compare-unit-rates`, is not one of the 649.

**The owner's yes:** PR-10 to PR-12, Q717, once audited and clean. The hints: not asked yet.

## Gates

On the tree that holds both sets (`f0c7b1525`), on 30 December:

- **Full suite:** 25,613 tests, 25,610 passed, 2 skipped, 1 failed. The failure is `recordsWithoutDistrict.test.mjs`, "every kind the server writes without a district is on the list". It fails the same way on the bare base `c24eba13a3`, and neither set touches it. The launch line mended it in `5e8730b0c`; it passes on the line's tip `6d31bab28`.
- Lint, build, writing check and first load pass. First load is within its baseline.
- **Switch ledger** passes for each file on its own base, and from the base over each set in one step.
- **`polish-screens`:** all 59 commands pass. Two failed at first because my script did not give them the address of the test page; with it, they pass.
- **Tools and audits job:** everything passes except the theme colour audit. It fails on the bare base too (`GoalEvidencePage.jsx`) and passes on the line's tip `c501c212b`.
- **Emulator tests:** all pass except the new-class journey. It fails the same way on the bare base and passes on the line's tip.

The last cut gets its own full run.
