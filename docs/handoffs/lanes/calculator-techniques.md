STATE: half done (T5 and T3 re-cut after the third audit broke the index test; their gates are running; see slice-patches/README.md)

# Lane: calculator techniques

**Branch:** `claude/lane-calculator-techniques`. The head commit is the one that last changed this file; see `git log -1` on the branch.

**The work.** Design section 10, items 1 to 6, of `docs/plans/2026-12-17-staar-calculator-technique-trainings.md`, approved by the owner on 2026-12-19. It is delivered as five patch files in `slice-patches/`, for `main` `e281c2f33c483529aae51ee86dcca6b5aaa9e33f`, applied in this order: T1, T2, T4, T5, T3. `slice-patches/README.md` has the full account: what each patch does, the byte proof, the first-load bytes, the index test change and its mutations, G9's data statement, the decisions as built, and the turn-on list.

Everything sits behind `CALCULATOR_TECHNIQUES` (`functions/shared/learningDesignSwitches.mjs`), which is **off as shipped**. Nothing is deployed, nothing runs against production, and there is no pull request.

## The patches (base `main` `e281c2f33c483529aae51ee86dcca6b5aaa9e33f`)

| Patch | Commit | Tree | sha256 of the patch file | Gate |
| --- | --- | --- | --- | --- |
| T1 | `57dcd1140bbf0360bb682625bcee1a1c4eff8b22` | `c973b8aa8dcebf83daf58c713ba1e92909629c32` | `68a77aa86ed4743688ba6092cef95a1827622fe9d2b0dbc4556d36d24ba97498` | green |
| T2 | `fe3d751c8007960ffe2bff6624a51deaf7be3dd2` | `e9ad62e867a92474019306a479c1212c4f6979e3` | `f9c183d8c1de5994d3ece884788494d52598bfb2453f950ff6a57fa8b021fbdb` | green |
| T4 | `a497ae9b6140fd36cd2d3426c8c32db158385d06` | `f340f5102520a6883cc1f72d0051a2f0124284de` | `3b585b365799022bceac78397cc9651abbecbe8e3f4a79e9c61ba60a8acc72a8` | green |
| T5 | `3d6f4c3872304ec019066c5eb0379768ea5ddedf` | `3b45b5f30d59e4400f7b33327260203ce3a42f24` | `4ca0976f7e653ecb9532e5f0319c758584de8e0f36af2ab9af5f5e5689969482` | green |
| T3 | `69649ba5749ab40d9cdb86e8f34e869eb4609528` | `d88d96f80c904d064ad55010b62ae44f0a8faced` | `bd559f8e332e0e672b14f9546160aed52a2ead2b5ca1b8078ba00b0121aeda56` | green |

The commits exist only as these patch files: the branch carries the files, not the commits. Applying the five with `git am` on `e281c2f33` gives tree `d88d96f80c904d064ad55010b62ae44f0a8faced` (checked).

## What changed in the re-cut (from `51c80e807`)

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
- the fixed-identity build compared file by file with `slice-patches/main-build.sha256`, which is `main` `e281c2f33`'s build;
- `check:first-load`, `build`, `build:firebase`, `functions-manifest --compare origin/main`;
- every audit of the CI job "Tool tests, audits, builds and lint";
- `test:rules`, then `test:platform`.

The results:
- **Every step passed on every head.** The manifest compare exits 1 on T5 and T3 by design: its one difference is `listClassTechniqueStages` added, the function the owner approved.
- The build is byte for byte `main`'s on every head: 780 files, list sha256 `751715baf7dafe3b586d5910ac6a0c53a1559fca7cbf72dedd2cbb89ff51cdaa`.
- The first load on T3 is the same exact bytes as `main`'s: signIn 136,887, studentHome 707,134, teacherHome 820,815.
- `test:platform`, 0 failures on each, with 2 skipped on each (those 2 are skipped on `main` too):

  | Head | Pass |
  | --- | --- |
  | T1 | 21,584 |
  | T2 | 21,626 |
  | T4 | 21,631 |
  | T5 | 21,641 |
  | T3 | 21,651 |

  T4's gate hit a 2-hour limit in its last step, so its `test:platform` was run again alone, on the same head.
- **Not repeated on this cut:**
  - the callable isolation emulator suite (5 of 5 on the earlier cut);
  - the browser journeys (run on `0e2ed7cd5`).

## What is owed next

1. Audit four (`session_01CM3eFmJk14XnGoiouhy4mT`) audits the five heads, the index test change first.
2. Answer the audit's findings, if any: re-cut, run one gate per changed head, push.
3. Nothing is waiting on a ruling.

## How to resume, from nothing

```
git fetch origin main claude/lane-calculator-techniques
git worktree add --detach ../wt-ct e281c2f33c483529aae51ee86dcca6b5aaa9e33f
cd ../wt-ct && npm ci && (cd functions && npm ci)
git -c user.name=Claude -c user.email=noreply@anthropic.com am \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T1.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T2.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T4.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T5.patch) \
  <(git show origin/claude/lane-calculator-techniques:slice-patches/T3.patch)
git rev-parse HEAD^{tree}   # expect d88d96f80c904d064ad55010b62ae44f0a8faced
node --test tests/platform/gradesIndexExemptions.test.mjs tests/platform/switchLedger.test.mjs   # both pass
```

Never run `tests/rules/*.test.mjs` with plain `node --test`: use `npm run test:rules`. Run one whole suite at a time.
