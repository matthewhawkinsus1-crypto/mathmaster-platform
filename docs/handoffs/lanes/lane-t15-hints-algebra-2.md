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

**The cut in the table is newer than that verdict.** The auditor has read what moved and finds it sound; its TAKE waits for its own whole suite. Older tests went red on the audited cut: they record family versions, and one checks that a graph's hint holds no point to plot. So the recorded versions moved with the hints, and three families were reworded: both versions of `2A_v2_symmetry-family-graph` and both of `2A_v2_reciprocal-graph-attributes` hold no number now, and version 1 of `6E_v2_scaled-linear-inside` no longer speaks of an added number that can be 0. The trees above are without the rebuilt files; with them, the release id is `course-path-v2-653fd71d0f7b7182`.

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

- **Switch ledger: 0,** with the first lane's `rebuild.mjs` at sha256 `492bff62d9db`, the copy the auditor trusts, on tree `6e2f0f974fa9`. Release id `course-path-v2-653fd71d0f7b7182`.

- The 26 older tests that name a changed family, or record a version: all pass on this cut.

- **The whole unit suite on this cut: 25,570 tests, 0 failed, 2 skipped.** Both skipped tests are Live Challenge ones that need the emulator, not ours. The release files and the writing list were rebuilt; the ledger records were not in that tree.
- **Full lint:** exit 0.
- **Build, and first load:** 138,273 / 663,035 / 789,202 bytes (sign-in, student Home, teacher Home), the same as the base.
- **Emulator:** `test:path-release:emulator` 4 of 4, `test:my-path-journey:emulator` 54 of 54.

**Not run, by the lanes lead's ruling:** the browser jobs, because these patches change words in the bank and one lesson file, and no screen code. The other emulator suites were not run either. For these files the planner chooses `full-platform-suite`, `accessibility-certification`, `answer-acceptance-audit`, `interactive-capability-certification`, `live-challenge-option-b`, `student-pass3-emulator-journeys`, `student-runtime-browser-gates`, `student-teacher-journeys` and `theme-certification`. The walk below stands in for them.

## A fault the auditor found: hints that led to a form the box refuses

A box asking for the reduced quadratic refuses a true equation written another way: divided by 2, with every sign changed, or factored. My first hint for `3C_v2_no-real-solution` invited dividing, so a student who followed it was marked wrong. That hint is mended.

I then looked at the equation boxes in the 143 families and ran 52 likely answers for 25 boxes through the server's grader. Two more hints could lead to a changed sign (`3C_v2_factor-two-intersections` and `3C_v2_error-finish-ordered-pairs`), and both now say whose terms to move. The other forms I tried were accepted. This was a check of likely answers, not of every possible one.

**For the lanes lead:** the refusal itself was there before this work. Whether those boxes should accept a true equation in another form is a grading question, outside this track.

## Seen in the app

On the sealed rig (`8590bdb9345e`, ended in "proved"), with the final tree and the emulators. The bank was published with the app's own `refreshBuiltInCoursePathBank`: 1,178 questions accepted, none refused, and all 240 Algebra II families held the new hints and versions. Made-up students then signed in and missed twice.

| Family | From | 1366 x 768 | 390 x 844 |
| --- | --- | --- | --- |
| `4F_v2_multistep-square-root` | the twelve | hint word for word, nothing cut off | the same |
| `6B_v2_scaled-linear-radicand` | found by reading | hint word for word, nothing cut off | the same |
| `2A_v2_reciprocal-graph-attributes` | the graph questions | **sent by the server word for word, NOT shown** | **the same** |

No hint was offered after the first miss, and there was no page error in any of the six. The one console error is a missing `mathmaster-build.json`, which the rig does not serve. Pictures were looked at and not kept here.

**A fault in the app, older than this work: a question answered in a tool never shows its hint in My Math Path.** The server sends the hint after the second miss, and the screen for tool questions does not draw it (`PathSessionPlayer.jsx`: only the typed-answer screen uses `lastSupport`; `QuestionEngine.jsx` turns its own hints off when the server grades). By the server's own test of what is a tool question, that is 35 of 240 families in Algebra II, 66 of 245 in Algebra I, and 29 of 693 in grades 6 to 8. Of the 143 families changed here, 25 are among them: 1 of the twelve, 9 in patch 2 and 15 in patch 3. Their new hints are safe and correct, but no student sees them on that screen until the screen is mended. I changed no screen code.

## Questions for the owner

1. May the new Algebra II hints go in, once their audit has passed? Recommendation: yes. They reach students only when the question bank is published.
2. A graph or other tool question in My Math Path never shows its hint. May a lane mend that screen? Recommendation: yes. It is a fault, and the hints are already written.

## The tool-screen mend (H8): its scope

By reading, 30 December 2026.

- Files: `src/components/student/PathSessionPlayer.jsx`, a new switch `src/platform/student/pathToolHintSwitch.js` (off),
  one line in `vite.config.js`, the switches page row, a ledger note, a new test. Not `QuestionEngine.jsx`, no file on the
  ask-first list, no functions file.
- The server records the third try as helped by a hint because the hint was sent, not because it was opened. So a right
  third try on a tool question is recorded as "hint used" though none was on the screen. The mend gives that record a
  reason; it changes no past record and not the rule.
- The same fault is on main. By reading, not in ordinary assignments, test corrections or the teacher's path simulator.
- Limit: Read aloud and Translate on a tool question sit inside `QuestionEngine.jsx` and would not reach this hint.
- Order: the two READY rows first, then this.

**Cut:** `slice-patches/lane-t15-tool-hint/`, owner-gated, not applied, `225bf1b91d64` -> tree `835c66dc1974` (sha256 `437aada71b86`; `a6bc82a5064f` and `5216d3ec26e2` are withdrawn). What was
checked, what is still running and what was not run: its README. The second auditor
said TAKE WITH CHANGES on `5216d3ec26e2`; both changes are in this cut.

**The four hint patches: the auditor says TAKE.** Ten more emulator suites passed on their end tree with none failed: path
choice report 5, challenge finish 897, Live Challenge launch 11, line graph launch 4, test-cycle certification 41, secure exam
auto-finalize 11, secure exam navigation 26, demo people writer 27, canonical persistence 35, grade authority 14. The
Firestore rules suite was stopped by a time limit, was run again from the start, and passed: 616.

**The result of a try comes into view (H10):** `slice-patches/lane-t15-result-in-view/`, owner-gated, not applied, `225bf1b91d64` ->
tree `2ee01feac33e` (sha256 `8d75f603b989`), and a cut that goes after TOOL-HINT (sha256 `45d1c3a46abd`). The second auditor says TAKE on this and on
TOOL-HINT, once the owner says yes and the suite and browser jobs are green. The whole unit suite is green with both: 27,747 tests,
none failed, 2 skipped.

## The join of the three hint lanes, 30 December 2026

`slice-patches/hints-join/`: all the hint patches of Algebra I, Algebra II and the SAT, the three small mends beside them, then TOOL-HINT and
RESULT-IN-VIEW with their switches off, on `main` at `06614a7ee2e2`. End tree `ee900e707cdf`, release `course-path-v2-7060b26d689853a2`,
ledger 0. **READY on 31 December, not applied.** The whole suite, the certification, the browser jobs and the emulator suites named in the
README there are green; the README also says what was not run. When `main` moves, the files are applied and checked again.

`slice-patches/lesson-hint-wording/`: the hints' wording, after the join. End tree `a0f8c947de44`, release `course-path-v2-bd339dc1554ce860`.
Audited, owner-gated, not applied.

## Light check on the next `main`, 31 December 2026

`main` moved to `39c9edb0c258` (tree `64c2a6711931`). Applied and checked there, nothing cut again:

| File set | Applies unchanged | End tree | Switch ledger in one step | Near tests |
| --- | --- | --- | --- | --- |
| `slice-patches/hints-join/`, 17 files | yes, in order | `ab737109008c` | 0 | 5,481 of 5,481 pass |
| `slice-patches/lesson-hint-wording/`, files 1 to 3 after the 17 | yes | `3b9364deea09` | 0 from the joined commit | with file 4, below |
| the same with file 4, all 21 in one step | yes | `b1ba58b652b6` | 0 | 5,484 of 5,484 pass |

First load: the 17 change it by 0 / 0 / 0 from this `main`. 
**The full set on it, after `main`'s own run was green. The join is READY on `39c9edb0c258` too:** the whole suite 27,295 tests, none
failed, 2 skipped; the Algebra I certification; 15 emulator suites; 37 browser jobs with both switches off and 12 with them on. The
list is in the join's README. The same set on the 21 files as one commit, `b1ba58b652b6`, is green too: 27,298 tests, none
failed, 2 skipped; the certification; 15 emulator suites; 37 and 12 browser jobs.
