# Track 15: hints, Algebra II

**Base:** `225bf1b91d64` (tree `73912a073639`), the tip of `claude/lane-after-release-set` on 30 December. Nothing a student sees has changed. Four patches are cut, owner-gated and not applied: [README](../../../slice-patches/lane-t15-hints-algebra-2/README.md).

## Patches

| Patch, in `slice-patches/lane-t15-hints-algebra-2/` | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-2-FIRST-TWELVE` | `a75bb2fce811c0f82d8f264a95f92aed8bb156db4d38a1c64087ba23b7ba7ef9` | `73912a073639` | `854e88dc2589` | with the auditor |
| `2-HINTS-ALGEBRA-2-FLAGGED` | `7836f377b8e1c97425388f45f44ce85a9e3be2e083cd2730db2a9809cf13b3f3` | `854e88dc2589` | `b41746b3cab3` | with the auditor |
| `3-HINTS-ALGEBRA-2-READ-BY-HAND` | `67b89b9f005499a924f12172f3fc1f37c4c80d6e4a0763c3f0d7e3443310788f` | `b41746b3cab3` | `1ad4bc09e300` | with the auditor |
| `4-HINTS-ALGEBRA-2-LESSON-2-DAY-2` | `39593a12608e618ab71c608a6651920dea46a43afbc2d12b0d18e60f8ad4e804` | `832b2567de4c` | `371daa18379e` | with the auditor |

Patch 4's tree before is patches 1 to 3 with the Algebra I lesson patch (`15a1e6f88350`) on top.

**Patches 3 and 4 were cut again.** The suite found a test that wanted the old hint of `2C_v2_unrestricted-quadratic-error`; the README says how that check moved. Patch 4 now sits on the Algebra I lane's new cut. Patch 3 now also carries a note for the switch ledger. No hint changed between the cuts. The trees above are without the rebuilt files; with them, the release id is `course-path-v2-60e6d4c113d18f7c`.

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

- The first lane's `rebuild.mjs`, on all four patches: the switch ledger is at 0.

**In work:** the whole unit suite and the full lint, on this cut with the release files rebuilt. A run on the first cut was stopped partway, with one failure, the one above.

**Not run yet:** the build, the first-load figures, and the browser jobs and emulator suites the planner chooses. No page was opened in a browser, so the fit on a Chromebook rests on the length limits, not on a picture.

## Questions for the owner

1. May the new Algebra II hints go in, once their audit has passed? Recommendation: yes. They reach students only when the question bank is published.
