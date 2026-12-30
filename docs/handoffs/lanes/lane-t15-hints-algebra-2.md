# Track 15: hints, Algebra II

**Base:** `225bf1b91d64` (tree `73912a073639`), the tip of `claude/lane-after-release-set` on 30 December. Nothing a student sees has changed. Four patches are cut, owner-gated and not applied: [README](../../../slice-patches/lane-t15-hints-algebra-2/README.md).

## Patches

| Patch, in `slice-patches/lane-t15-hints-algebra-2/` | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-2-FIRST-TWELVE` | `a75bb2fce811c0f82d8f264a95f92aed8bb156db4d38a1c64087ba23b7ba7ef9` | `73912a073639` | `854e88dc2589` | with the auditor |
| `2-HINTS-ALGEBRA-2-FLAGGED` | `7836f377b8e1c97425388f45f44ce85a9e3be2e083cd2730db2a9809cf13b3f3` | `854e88dc2589` | `b41746b3cab3` | with the auditor |
| `3-HINTS-ALGEBRA-2-READ-BY-HAND` | `5a83f3bda3128d37de14a55095f4b3f5031c9740e4585db41664c8b29e620bdf` | `b41746b3cab3` | `93bbc33e758e` | with the auditor |
| `4-HINTS-ALGEBRA-2-LESSON-2-DAY-2` | `d33f796dbb1e3bda7dd89b17e918048cbdced41c84f15dd86712417eb05dc76e` | `d12908b94e72` | `a6a31b2c2014` | with the auditor |

Patch 4's tree before is patches 1 to 3 with the Algebra I lesson patch on top.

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

**In work:** the whole unit suite, on all the patches with the release files rebuilt.

**Not run yet:** the full lint, the build, the first-load figures, the switch ledger, and the browser jobs and emulator suites the planner chooses. No page was opened in a browser, so the fit on a Chromebook rests on the length limits, not on a picture.

## For the first lane

Its lesson patch leaves `assignmentKeyExposureReport.test.mjs` red: Lesson 3 adds 2 hints on Classwork and 1 on Practice to that count. My patch 4 writes the totals for both. Sent to it by message.

## Questions for the owner

1. May the new Algebra II hints go in, once their audit has passed? Recommendation: yes. They reach students only when the question bank is published.
