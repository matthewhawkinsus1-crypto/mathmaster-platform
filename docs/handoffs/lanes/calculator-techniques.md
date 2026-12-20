STATE: half done (re-cut on main e281c2f33 on the integrator's ruling; gates running; see slice-patches/README.md for the new heads)

# Lane: calculator techniques

**Branch:** `claude/lane-calculator-techniques`. The head commit is the one that adds this file; see `git log -1` on the branch.

**The work.** Design section 10, items 1 to 6, of `docs/plans/2026-12-17-staar-calculator-technique-trainings.md`, approved by the owner on 2026-12-19. It is delivered as five patch files in `slice-patches/`, for `main` `51c80e8074d5ad65c8b10d0bb28322efdca321f0`, applied in this order: T1, T2, T4, T5, T3. `slice-patches/README.md` has the full account: what each patch does, the byte proof, the first-load bytes, G9's data statement, the decisions as built, and the turn-on list.

Everything sits behind `CALCULATOR_TECHNIQUES` (`functions/shared/learningDesignSwitches.mjs`), which is **off as shipped**. Nothing is deployed, nothing runs against production, there is no pull request, and nothing has been audited yet.

## The patches (base `main` `51c80e8074d5ad65c8b10d0bb28322efdca321f0`)

| Patch | Commit | Tree | sha256 of the patch file | Gate |
| --- | --- | --- | --- | --- |
| T1 | `398d0371d800330a5e2698454f765bc630227668` | `a73e90c758132f098b08afcbd9c68eed6c94b95a` | `30752b20c9f8eb75bab2847d2a7459dc8f9bc81c37c2657688132403a4d6974d` | green |
| T2 | `8fb26cdf5e9ed8b8e0652b08bca6a4fedd032a93` | `3241696be0cb98a085e2e1375ec06ed0ee2c45b9` | `8d79972457d962b7738a673d9cf98a223c7e111cffa75daf355b5d049f60768e` | green |
| T4 | `97e9372ad535849403f297c4d27761eba0c0b15e` | `974f769174586b80a8253407d969f2062a3fe5d2` | `e70a2294583e98d0810bcfe4ec9a493538082130e8e52c0c2c390b203bed68d4` | green |
| T5 | `efe6a1412003661b076421feb99aae91cc34f872` | `9de9f2a73960682da52c9f19b9c4f407661c4669` | `93ad942c7ccd211d92e2f3d5692ce0e3d835e680e7fcfcf932efe97794058823` | 1 test fails (open item 1) |
| T3 | `07872b2db13357a04b0820ed123e4c51a77f8f38` | `1146a08866f1bd9520711fe79a0a2b48962c3613` | `766a3839b67033657e310e0faa6570e81c338ac33b55af94bbf04bc11bdecc7b` | 2 tests fail (open items 1 and 2) |

The commits exist only as these patch files: the branch carries the files, not the commits.

## What ran, and the results

One full gate per head, each in its own worktree checked out at that commit. The steps:
- lint, `ledger:switches`, `node --test tests/tools/*.test.mjs`;
- the fixed-identity build compared file by file with `slice-patches/main-build.sha256`, which is `main` `51c80e807`'s build;
- `check:first-load`, `build`, `build:firebase`, `functions-manifest --compare origin/main`;
- every audit of the CI job "Tool tests, audits, builds and lint";
- `test:rules`, then `test:platform`.

The results:
- **Every step passed on every head**, except `test:platform` on T5 (1 failure) and T3 (2 failures), and the manifest compare. The compare exits 1 by design, because the lists differ: the one addition is `listClassTechniqueStages`, the function the owner approved.
- The build is byte for byte `main`'s on every head: 779 files, list sha256 `6b207d17289cca4290141f0036956dce7f584c526cf3149571f7c5b923dab53a`.
- The first load is the same exact bytes as `main`'s: signIn 136,887, studentHome 707,127, teacherHome 820,827.
- `test:platform`: T1 21,530 pass; T2 21,572; T4 21,577; T5 21,586 pass and 1 fail; T3 21,595 pass and 2 fail. Each has 2 skipped, which are skipped on `main` too.
- The callable isolation suite on T3 passes, 5 of 5.
- The browser journeys and the mutation runs were done on the earlier base (`0e2ed7cd5`), and all pass (README, "Browser journeys"). They were not repeated on `51c80e807`.

## The ruling this lane is waiting for (from the integrator)

1. **Two gate tests conflict** (T5, and so T3). `tests/platform/gradesIndexExemptions.test.mjs` wants every grades query to name its field as a literal. `tests/platform/singleClassGuard.test.mjs` (a ratchet: `gradingFunctions.js` is pinned at 4 such queries) forbids a new literal `classId` query. So `listClassTechniqueStages` asks `rosterMembership.mjs` `studentsOfClassFilter(classId)` and spreads it into `where(...)`, which the index test rejects. The options sent to the lead:
   - (a) Recommended: the index test resolves the shared filter's field and checks it against the indexed fields.
   - (b) Move `getStudentPersistenceRecoveryReport`'s literal query into one helper that both callables use.

   No gate test has been changed. The previous lead passed the question to the owner for the integrator.
2. **T3 only, and mechanical:** `switchLedger.test.mjs` needs `docs/plans/switch-ledger/src/QuestionEngine.jsx.json` in key order. It merges `main`'s entries with this lane's and is unsorted. Sort its entries by `key` in T3. Not done yet.

## What is owed next

1. Apply the ruling on item 1 in T5, and sort the ledger file in T3. Then rebuild T5 and replay T3: same commit messages, author `Claude <noreply@anthropic.com>`, no attribution lines.
2. Run one full gate on the new T5 and the new T3. T1, T2 and T4 are green and need no new gate.
3. Re-export the five patches, update `slice-patches/README.md` (its table and its "Open" section), and push.
4. Send the heads to the audit lane. Its queue was LESSON-IMPORT-A, then this lane.
5. After the audit, tell the integrator the heads, trees and sha256.

## How to resume, from nothing

```
git fetch origin main claude/lane-calculator-techniques
git worktree add --detach ../wt-ct 51c80e8074d5ad65c8b10d0bb28322efdca321f0
cd ../wt-ct && npm ci && (cd functions && npm ci)
git -c user.name=Claude -c user.email=noreply@anthropic.com am \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T1.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T2.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T4.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T5.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T3.patch)
git rev-parse HEAD^{tree}   # expect 1146a08866f1bd9520711fe79a0a2b48962c3613
node --test tests/platform/gradesIndexExemptions.test.mjs tests/platform/switchLedger.test.mjs   # the 3 known failures
```

Never run `tests/rules/*.test.mjs` with plain `node --test`: use `npm run test:rules`. Run one whole suite at a time.
