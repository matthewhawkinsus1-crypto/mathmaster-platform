# The last cut, 30 December: PR-10 to PR-12, and the grade 6 to 8 hints

**What reaches students:** nothing from PR-10 to PR-12, because every new question is switched off. The hints reach students only when the question bank is next published. That publish is the owner's yes.

**The owner's yes to merge:** PR-10 to PR-12, Q717, once audited and clean. The hints: Q820, after the Q717 set.

**Base:** `694dccb80` on `claude/lane-after-release-set`. It holds main `23f5bdcca7`, with the question mends, and row 36.

| File | On | Commit | Tree after it | Course Path release id | sha256 |
|---|---|---|---|---|---|
| `1-PR-10-VERSION-OFF-MARK` | base | `cb5036abc` | `e69ee75d9` | `course-path-v2-eb4e6c92e8d0a58f`, as on the line | `f25a2ce4f3a941254c83042a3f2c0a4e8f7f307ed39075e8bd89f7ecfbf308f7` |
| `2-PR-11-ALGEBRA-2-BASES` | 1 | `96147a428` | `a781cb593` | `course-path-v2-efe93fed4d572b4d` | `d9976a1388e0596e7fe564e9739ae44f2c82d3fa2c6aa8dcf1685dffe97ff7f7` |
| `3-PR-12-ALGEBRA-1-PARTS` | 2 | `6f4f100df` | `8ed47dbad` | `course-path-v2-91ce4df9ffbeedcd` | `bf0644b647835dec3f52b3db872a4a9e6e4780df6b049231a0cb48c4864ab363` |
| `PR-10-11-12-TOGETHER` | base | `0160d2051` | `a4706dc73` | `course-path-v2-91ce4df9ffbeedcd` | `9e2eca4b9a61f6c64dcd8a07e91f2437aec0b858698df6af78c6108bd3bd295e` |
| `HINTS-GRADES-6-TO-8-AFTER-PR-10-11-12` | TOGETHER | `4053ba708` | `6d2c82de1` | `course-path-v2-0d41894362598de1` | `0514c70c58a16427d5ff81d98060a310fdca25d11649a00cf1dbe11769eed41e` |
| `HINTS-GRADES-6-TO-8` | base | `e97e79c1b` | `3a952e3d3` | `course-path-v2-51ca71cb121480d2` | `c9c482e066013a855216e7ee8fa10086dc25b8498c95085769676bdb2ef0b129` |

- **To land both, in order:** `PR-10-11-12-TOGETHER`, then `HINTS-GRADES-6-TO-8-AFTER-PR-10-11-12`.
- **To land the hints without PR-10 to PR-12:** `HINTS-GRADES-6-TO-8`. The hints are the same; only the release identity and its record differ.
- The files numbered 1 to 3 are the TOGETHER file in reading order.
- **Whoever changes a question bank next must rebuild the release identity** (`npm run release:path:build`).

## What changed since audit eight's first read (`74ef54e9805f`)

1. **Sixteen hints,** all read again by audit eight: [CHANGED-AFTER-AUDIT-EIGHT.md](CHANGED-AFTER-AUDIT-EIGHT.md).
2. **One version number.** The question mends had already raised `mm_gen_7_7_11B_candidate-table` to 4, so with its hint it is now 5. Its hint fits the mended question.
3. **One test of row 36's,** `pathRegressionUsesEveryPoint.test.mjs`. It took every version of the family `linear-regression-error-two-points` to be the regression tool. PR-12 adds a switched-off version there that is fitted by hand and answered in ordinary boxes. The test now names that one version and checks that no other leaves the tool. Every version it held before, it still holds.
4. **Two fingerprints** in `pathSolutionReviewSpecific_grade67.test.mjs`, for two of the reworded hints.
5. **The release identity and ledger records,** built again on this base.

Row 36's three tolerances sit on that family, so I tested whether they reach the version fitted by hand. They do not. On 60 draws, through the server's own grader, both right forms are taken, and all four wrong answers are refused: a slope 0.02 off, an intercept 0.04 off, an estimate 0.1 off, and the wrong pair of points. The regression tool would let the first three through.

## Raised only

In `own-d2b3-fit-by-hand`, a bare `3x+2` with no "y =" is refused. The question asks for the form y = mx + b. Audit eight's note; nothing changed.

## Gates

- **Live questions:** 8,652 draws of the live Algebra I and II questions are the same before and after PR-10 to PR-12.
- **The hints:** in both copies of the bank, exactly 649 questions differ from the base, only in the hint and a version number one higher.
- **Tests near the change:** all pass. The integration record `answerFormKeyServerUnchanged` was made again and came out the same.
- **Switch ledger:** 0 for files 1 to 3 on their own bases, and 0 from `694dccb80` for each of the two sets and for both together. The AFTER file is measured from `694dccb80`. If PR-10 to PR-12 reach main by themselves first, two release identity records must be measured again.
- **Release verify:** passes on every tree.
- **Audit eight: TAKE both,** and the hints alone too (`docs/handoffs/lanes/audit-eight.md` at `7462dd92b1` on `claude/lane-audit-eight`).
- **Full suite** on the tree with both sets (`6d2c82de1`): 25,758 tests, 25,756 passed, 0 failed, 2 skipped. Lint, build and writing check pass. First load is within its baseline.
- **On the line's later tip `0de022c30`,** both files still apply in order. Nothing there changes a question bank or the release identity.
- **On that same tree, all green:** the 59 `polish-screens` commands, the tools job (2,165 of 2,165, with its audits and builds) and every emulator test.
- **Still applies:** both files to land apply cleanly, in order, on the launch line's later tip `eb49e40c0b`; nothing added there since the base touches a question bank or the release identity.
- **On the cut before this one,** the `polish-screens` commands, the tools job and the emulator tests had no failure of these sets' making. The two they had fail on the old base too and pass on the line.
