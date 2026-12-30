# Track 15: hints, Algebra II

**Base:** `225bf1b91d64` (tree `73912a073639`), the tip of `claude/lane-after-release-set` on 30 December. Nothing a student sees has changed. Four patches are cut, owner-gated and not applied: [README](../../../slice-patches/lane-t15-hints-algebra-2/README.md).

## Patches

| Patch, in `slice-patches/lane-t15-hints-algebra-2/` | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-2-FIRST-TWELVE` | `5df636e833ff9fd68991c3c9904ee391ee47412211154c997fa7537aab6166f3` | `73912a073639` | `9b26bf12889d` | with the auditor again |
| `2-HINTS-ALGEBRA-2-FLAGGED` | `3df68afeae9bbecded366cf843c41710e91aa6976d00fa3939c43ced8f7ac76b` | `9b26bf12889d` | `c785d5fd185d` | with the auditor |
| `3-HINTS-ALGEBRA-2-READ-BY-HAND` | `b22caa837942ed71177d2c5ab2c63ad6f5107d2490c8c28a54b70de03e65997f` | `c785d5fd185d` | `6a1798475916` | with the auditor |
| `4-HINTS-ALGEBRA-2-LESSON-2-DAY-2` | `39593a12608e618ab71c608a6651920dea46a43afbc2d12b0d18e60f8ad4e804` | `a98df8152217` | `6e2f0f974fa9` | with the auditor again |

**Withdrawn sums, not to be used:** patch 1 `a75bb2fce811`; patch 2 `7836f377b8e1` and `522f42b7244f`; patch 3 `5a83f3bda312`, `01765d1dff17`, `67b89b9f0054` and `0ac90342712c`; patch 4 `d33f796dbb1e`.

Patch 4's tree before is patches 1 to 3 with the Algebra I lesson patch (`299b1f388243`) on top.

**Patches 3 and 4 were cut again.** The suite found a test that wanted the old hint of `2C_v2_unrestricted-quadratic-error`; the README says how that check moved. Patch 4 now sits on the Algebra I lane's new cut. Patch 3 now also carries a note for the switch ledger. A later cut made the auditor's four changes and two more like the first of them (below), and the auditor said TAKE to all four patches.

**The cut in the table is newer than that verdict.** Older tests went red on the audited cut: they record family versions, and one checks that a graph's hint holds no point to plot. So the recorded versions moved with the hints, and three families were reworded: both versions of `2A_v2_symmetry-family-graph` and both of `2A_v2_reciprocal-graph-attributes` hold no number now, and version 1 of `6E_v2_scaled-linear-inside` no longer speaks of an added number that can be 0. The auditor has still to read these. The trees above are without the rebuilt files; with them, the release id is `course-path-v2-653fd71d0f7b7182`.

## What reading the whole course shows

| Families | Read | Hint changed |
| --- | --- | --- |
| Flagged by the program | 71 | 71 |
| Not flagged | 169 | 72 (43%) |

Of the 72 that no program saw:

- **49 gave an answer, a part of it, or the reason a box asks for.** One said "Every coefficient in Q changes sign" where the student must find that mistake.
- **15 gave no first move,** or only repeated the question.
- **8 used a letter or a word the question does not explain.**

None of the 169 was untrue. This is my reading, and the auditor has not judged it yet. In the sample first asked for (60 families, every fourth and then every fourth again from the third), 23 changed.

The first lane's newer check, which also reads what a graph asks for, flags 72 families. The extra one, `5A_v2_exponential-reflected-graph-attributes`, is in patch 3. After the patches it flags none.

## Run

- By hand: every family's question at one draw or more for each version, before its hint was judged. The typed and picked answers I worked for the 71 agree with their keys. For the 169 I read each key beside the question and did not work every one through.
- The new test `pathHintsAlgebra2.test.mjs`: 3 of 3 on each patch, and red on the base for each patch's list. It makes 30 draws of each version and asks both leak guards. It also compares with the spaces taken out, and reads a graph's points and features. **13 breaks of 13 turn it red.**
- What that test cannot see: an answer given in words. Only a reader can.
- `hintsThatFit.test.mjs` 12 of 12 and `assignmentKeyExposureReport.test.mjs` 14 of 14, with patch 4.
- Apart from hints and `familyVersion`, the 240 families are the same as the base, compared by a script.
- On top of PR-10 to PR-12: see the README.

- Patch 4's new lesson test: 4 breaks of 4 turn it red.

- **Switch ledger: 0, UNCONFIRMED.** Run with the first lane's mended `rebuild.mjs` (sha256 `1d471c27b1be`), which its auditor has not passed yet. The count is made again after that. The release id is `course-path-v2-653fd71d0f7b7182`, also from the repository's own release build. The suite's tree does not hold the ledger records.

- The 26 older tests that name a changed family, or record a version: all pass on this cut.

**In work:** the whole unit suite and the full lint, on this cut. No earlier run was finished.

**Not run yet:** the build, the first-load figures, and the browser jobs and emulator suites the planner chooses. No page was opened in a browser, so the fit on a Chromebook rests on the length limits, not on a picture.

## A fault the auditor found: hints that led to a form the box refuses

A box asking for the reduced quadratic refuses a true equation written another way: divided by 2, with every sign changed, or factored. My first hint for `3C_v2_no-real-solution` invited dividing, so a student who followed it was marked wrong. That hint is mended.

I then looked at the equation boxes in the 143 families and ran 52 likely answers for 25 boxes through the server's grader. Two more hints could lead to a changed sign (`3C_v2_factor-two-intersections` and `3C_v2_error-finish-ordered-pairs`), and both now say whose terms to move. The other forms I tried were accepted. This was a check of likely answers, not of every possible one.

**For the lanes lead:** the refusal itself was there before this work. Whether those boxes should accept a true equation in another form is a grading question, outside this track.

## Questions for the owner

1. May the new Algebra II hints go in, once their audit has passed? Recommendation: yes. They reach students only when the question bank is published.
