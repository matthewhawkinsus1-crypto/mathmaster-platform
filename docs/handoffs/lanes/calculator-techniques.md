STATE: finished (re-cut on main f3156b0b3 for the owner's approved pull request, conflicts only; every gate green; switched off)

# Lane: calculator techniques

**Branch:** `claude/lane-calculator-techniques`. The head commit is the one that last changed this file; see `git log -1` on the branch.

**The work.** Design section 10, items 1 to 6, of `docs/plans/2026-12-17-staar-calculator-technique-trainings.md`, approved by the owner on 2026-12-19. It is delivered as five patch files in `slice-patches/`, for `main` `f3156b0b3927023562dc2a7988ade0728235befc`, applied in this order: T1, T2, T4, T5, T3. `slice-patches/README.md` has the full account: what each patch does, the byte proof, the first-load bytes, the index test change and its mutations, G9's data statement, the decisions as built, and the turn-on list.

Everything sits behind `CALCULATOR_TECHNIQUES` (`functions/shared/learningDesignSwitches.mjs`), which is **off as shipped**. Nothing is deployed, nothing runs against production, and there is no pull request.

## The patches (base `main` `f3156b0b3927023562dc2a7988ade0728235befc`)

| Patch | Commit | Tree | sha256 of the patch file | Gate |
| --- | --- | --- | --- | --- |
| T1 | `306ffc00bd02c35c0df298e89dd5796f96677493` | `eb3f7dd70371cc610bc22d3ebc52fc8cd14bc9be` | `f3d59aad39c3fc378d3556d5e4baf4fa2ecd3e84a0c9465dc0a5571f2400a13e` | green |
| T2 | `60d7bb67d748d5fd8a6bcc6b134d2347cb5664cf` | `07cedc46a001d897246794304bde20d8d9307120` | `5559fb2b88454fa9159cd4319c33a2564f49f5008541ebc26212c59a9b6adfd3` | green |
| T4 | `4ce1c2e873d9a249248c9efd40f700041aea641f` | `6778b0d4b817174b41e1adbf5de81981018092b5` | `ddbc05ed9aa3eb436d183f2d24017af0d7ae041ef74fd52a3ad8f40992aed242` | green |
| T5 | `df141918f5621a8dfab412b7d09785b6d0f09a17` | `3d0456bdfb8941695cea1416e4b5eeee8b6bae2e` | `6f72736ae11ddd28235ded0791d7124e0c2b74b77f87e4a69a50be62f332632e` | green |
| T3 | `69e1c3d84dcd653250b64fedd304117f97c83bbe` | `ebe113abc3fa0526c95810605f0d7edc6ed49439` | `9a05ec60859cb15e46a5909164d8ba622977e08e61ed3381cb0b6a1453f024a5` | green |

The commits exist only as these patch files: the branch carries the files, not the commits. Applying the five with `git am` on `f3156b0b3` gives tree `ebe113abc3fa0526c95810605f0d7edc6ed49439` (checked).

## What changed in the re-cut on `f3156b0b3` (from `e281c2f33`)

Conflicts only; no behaviour changed. T1, T2, T4 and T5 add exactly the same lines as on `e281c2f33`.
- T1, `vite.config.js`: `main` added the `NEW_STUDENT_VIEW` switch's import and define in the same two places. Both are kept, `main`'s first.
- T3: `main` now has its own `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`. T3's two entries join `main`'s seven, in key order.

## What changed in the cut before (from `51c80e807`)

- **The index test** (T5). The integrator ruled option (a), on four conditions:
  - `gradesIndexExemptions.test.mjs` follows only `studentsOfClassFilter`, imported by that name from `functions/shared/rosterMembership.mjs`;
  - it calls that function and checks the field it answers like a literal;
  - `singleClassGuard` is untouched, and its count stays 4;
  - 12 mutations each turn it red, and the four cases the old test caught fail with the same message as on `main`.

  The mutations are listed in the README.
- **The ledger.** #847 moved `main`'s records to `on-main/`. This lane's files now hold only its own entries, which settles the old key-order failure in `QuestionEngine.jsx.json`. The totals are the same: 55 hunks, 54 box b and 1 box c.
- **The function count.** `districtRequestCoverage` callables go from 245 to 246, because `main` now has 245.

## What ran, and the results

One full gate per head, each in its own worktree checked out at that commit. The steps:
- lint, `ledger:switches`, `node --test tests/tools/*.test.mjs`;
- the fixed-identity build compared file by file with `slice-patches/main-build.sha256`, which is `main` `f3156b0b3`'s build;
- `check:first-load`, `build`, `build:firebase`, `functions-manifest --compare origin/main`;
- every audit of the CI job "Tool tests, audits, builds and lint";
- `test:rules`, then `test:platform`.

The results:
- **Every step passed on every head.** The manifest compare exits 1 on T5 and T3 by design: its one difference is `listClassTechniqueStages` added, the function the owner approved.
- The build is byte for byte `main`'s on every head: 781 files, list sha256 `bb6c9d731199d6bbc696c3a5789816b2b115733a79f458f2ac3ffc7529ba5f7a`.
- The first load on T3 is the same exact bytes as `main`'s: signIn 136,888, studentHome 707,580, teacherHome 821,294.
- `test:platform`, 0 failures on each, with 2 skipped on each (those 2 are skipped on `main` too):

  | Head | Pass |
  | --- | --- |
  | T1 | 21,683 |
  | T2 | 21,725 |
  | T4 | 21,730 |
  | T5 | 21,752 |
  | T3 | 21,762 |

- `test:rules`: 414 pass, 0 fail on each head. The ledger on T3: 55 hunks, none unexplained, exit 0.
- **Not repeated on this cut:**
  - the callable isolation emulator suite (5 of 5 on the earlier cut);
  - the browser journeys (run on `0e2ed7cd5`).

## Audit four's verdict on the first cut, and what answers it

Audit four's verdict (`5dd8a7669` on `claude/lane-audit-four`) was TAKE WITH CHANGES, and both changes are made, in T5:

1. **The index test could be bypassed.** It looked for an import line in the file's text, so a commented-out import, a shadowing parameter or a destructure from another object all passed. The integrator amended ruling (a) to the audit's fix:
   - an exact list of call sites, each a file and the exact clause text (today one, in `gradingFunctions.js`), each found exactly once;
   - the real filter's answer is still checked against the indexed fields;
   - the audit's P1, P2 and P3 and its control are permanent tests that must fail.
2. **Three mutations of the callable stayed green: K6, K7 and K8.** `calculatorTechniqueClassStagesCallable.test.mjs` now runs the callable and turns each red:
   - K6: an assignment of the wrong class is refused, without its title;
   - K7: a disabled student is not counted;
   - K8: `truncated` is false at 200 students and true at 201.

## Audit four's second look: TAKE, nothing owed

Audit four reviewed the change from the first cut (row at `c92adcdac` on `claude/lane-audit-four`). It reproduced trees `b5478a904` (T5) and `6ee640b2c` (T3), and found the change was tests and notes only. Its findings:
- 17 of 17 tests pass; lint and the ledger pass.
- 8 of its 9 mutations turned red. The ninth, Q8, puts a literal `classId` in place of the filter's answer, which behaves exactly the same.
- **Noted, not owed:** a shadowed filter that replaced the one listed clause inside `gradingFunctions.js` itself would still pass the index test. The class-stages test pins that file's import line exactly, but not against shadowing.

## What is owed next

Nothing. Merging, deploying and turning the switch on are the owner's decisions, not this lane's.

## How to resume, from nothing

```
git fetch origin main claude/lane-calculator-techniques
git worktree add --detach ../wt-ct f3156b0b3927023562dc2a7988ade0728235befc
cd ../wt-ct && npm ci && (cd functions && npm ci)
git -c user.name=Claude -c user.email=noreply@anthropic.com am \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T1.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T2.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T4.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T5.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T3.patch)
git rev-parse HEAD^{tree}   # expect ebe113abc3fa0526c95810605f0d7edc6ed49439
node --test tests/platform/gradesIndexExemptions.test.mjs tests/platform/switchLedger.test.mjs   # both pass
```

Never run `tests/rules/*.test.mjs` with plain `node --test`: use `npm run test:rules`. Run one whole suite at a time.
