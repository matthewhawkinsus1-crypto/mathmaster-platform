# Answer forms (track 16): one checker per patch, each behind a switch that is off

**On `main` `39d45ba78f`** (2 January), over the other two sets (tree `9f6226f00a8b`): trees `68b6d7f2eb2f`, `77909c83b87d`, `04176f25a0a7`, `c7e117697de4`. 01 is cut again, new sum `ea3869c83580`: one import line of `vite.config.js` stands beside a new one of `main`; no other line differs. 02 to 04 are the same files. Ledger as ONE merge: passes. Closest tests 2,906, 0 fail. With the switch off the built site is the one without these files, 878 of 878. The whole suite and the browser jobs below ran on `main` `39c9edb0c258` and were not run again on this one. For Monday's line: `on-monday-a709300a41d6/`.

Base: `225bf1b91d64` (`claude/lane-after-release-set`, tree `73912a073639`; an earlier version of this line named a wrong tree). Apply with `git apply --index`. **Not applied anywhere.**
The list these answer: `docs/handoffs/lanes/answer-checker-survey-track16.md`. Which forms count is the owner's (AC1 to AC3).

| # | sha256 | Tree after | What |
| --- | --- | --- | --- |
| `01-A-SET-OR-A-POINT-WRITTEN-ANOTHER-WAY` | `ab4d7399d847a44b7ead7b433482cc723441d0e6da903cf81b98fe1b4c01e2d2` | `335cb22daca2b85a9c42a84dc7dbd5ab1841d54f` | W1 to W5 of the list |
| `01-….on-trial-3c48a26a` | `5e0f884b7efd36e2e535f5aa8a6c02d3b32e7d98846e75d1bb348c2f1d01e9a9` | `0d411d0630c5f35ef42ff21d39638e1229f7ebf6` | the same, over the integrator's trial |
| `02-RADICAL-WORKSPACE-FORMS-WRITTEN-ANOTHER-WAY` | `383e8390786e8f22c423637401b5148cba44bd2a48a1e664bc6f6aee8e6e15f7` | `6900e8d26a67296d2e7bd44e643b6de59210fc21` | T1, T3, T6 of the list; on 01 |
| `02-….on-trial-78bd469b` | `86a10386d649bdda4c6096b67c9f6a05e52a2e8b9837945e66e8c270517d1304` | `c152a3f797b3ab4b6aa9188f6505d816311c2c14` | the same, over the newer trial and 01 |
| `03-SYNTHETIC-DIVISION-FORMS-WRITTEN-ANOTHER-WAY` | `57b0f2aacd09a347bd0bdab52fa7c31a43bcfab694c06c67d5978a83d887ad0d` | `d66d2ee672af0bab09e5d301dd184eb4b4e68899` | T3 and T6 of the list; on 02 |
| `03-….on-trial-78bd469b` | `d9c4bd165ae4929b00c365d5b92ed0ab8abb898b24c56968b77055721ffcfd82` | `75071cbef9c5326bcd9021908f058579b44139cb` | the same, over the newer trial, 01 and 02 |
| `04-BOARD-AND-MATRIX-LAB-FORMS-WRITTEN-ANOTHER-WAY` | `058c11fb604cebdacad53157cc4426cbee0048529eb4f44be9b5af57aacc19c3` | `15681af8623e5e6368338e5020b95d7eb96e0d34` | T2 and T7 of the list, in two tools; on 03 |
| `04-….on-trial-78bd469b` | `affbb571703138a0a234f18b880a6066218a6aa9ded66a72c0226a9d3fd01f70` | `19d0d3cb7c6b02f43c4f0b1145a8cb83497eedf6` | the same, over the newer trial, 01, 02 and 03 |

**WITHDRAWN: `7b4b17288ed2` (tree `e3b166a97b8a`) and `fe52a8e51338` (tree `dada08604f83`).** They lacked the switch's row in
`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, so `switchLedger.test.mjs` failed. The two above are the same with that
one line added; no code or test line differs. The verdicts and the site build below were proved on the withdrawn trees.

## The newest cuts, on `main`: a Test takes a set or a point only as it is asked for

31 December 2026. On `main` `666581f983f9` with `slice-patches/fractions-as-typed/` and `slice-patches/unworked-answers/` (tree `af92767198d4`), in order. **Not applied anywhere.** Audits: all four
confirmed on these cuts, once the whole suite and the browser jobs are green. The rows further down are older cuts.

| # | sha256 | Tree after |
| --- | --- | --- |
| `01-A-SET-OR-A-POINT-WRITTEN-ANOTHER-WAY.on-main-4c57c407` | `ea3869c83580bba5938903d92f526510726cae15f7e6056abb9f1081ae6eb8d6` | `b0e4a896359b` |
| `02-RADICAL-WORKSPACE-FORMS-WRITTEN-ANOTHER-WAY.on-main-4c57c407` | `5e2d9710a9e3ca285d14f3456c306c591d57ea3e3765dbcefeaa017184ffee9b` | `d79ddf1749c5` |
| `03-SYNTHETIC-DIVISION-FORMS-WRITTEN-ANOTHER-WAY.on-main-4c57c407` | `6ffc0ad4b498ee51ff70a672ae942ab1150a0ed8b16cca53ab0153b09d782255` | `5b3dfd71b773` |
| `04-BOARD-AND-MATRIX-LAB-FORMS-WRITTEN-ANOTHER-WAY.on-main-4c57c407` | `3e361b9c0c8ad4596c0773a127c76f0379acbfa35a8e288718293173304a6636` | `cffb525cc490` |

**What is new is in 01 only.** With the switch on, a set without its braces or a point without its brackets is right in lessons, on My Math Path and in Live
Challenge. **On a Test and in its Corrections it stays wrong,** and earns no part credit, as today: there the form is part of what is tested. The lane and the
lead recommend this; the owner is asked (AC13). 02 to 04 are the same code carried over; of them only the switch's table row changed by hand.

- **Failing first and broken on purpose:** four breaks of the new rule, four seen. **Tests:** the eight answer-forms files and the ledger's test, 97, 0 fail.
- **Off, the built site is the one without these files, in every file and byte.** 01's cut before added 22 bytes to two files; audit two found it.
- **Ledger** 0 on each tree.

**Every answer marked with the switch off and on,** on `main` `39c9edb0c258`, end `e8899d5488cc`, against the tree without these files (`974c0b1a035e`):

| | Answers | Off: change | On: change | from right to wrong |
| --- | ---: | ---: | ---: | ---: |
| 01, sets and points (lessons, My Math Path, Tests) | 267,964 | 0 | 1,512 | 0 |
| of them on Tests | 97,498 | 0 | **0** | 0 |
| 02, the Radical Equation workspace | 131,612 | 0 | 4,301 | 0 |
| 03, synthetic division | 338,042 | 0 | 3,941 | 0 |
| 04, representations board and Matrix Lab | 119,369 | 0 | 18,980 | 25, as in 04's own section |

`verdicts.mjs` now marks a Test item as the server marks one; the older script did not, so its 6,981 counted Tests too. Each change of 01 to 03 was judged again by a reader of its own: all right. In 04
every form is marked as the same value written plainly is marked today, with 0 exceptions.

**Runs on `e8899d5488cc`, switch off:** whole unit suite 25,226 tests, 25,224 pass, 0 fail, 2 skipped; tools 2,165, 0 fail. Eleven browser jobs, all green: `student-runtime`, `student-runtime-4`,
`pass3-student-screens`, `pass3-student-screens-2`, `pass3-secure-screens`, `submit-and-finish`, `restored-draft-focus`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell`,
`radical-step-algebra/solves`, `teacher-case-review`. The built site is the one without these files in every one of 830 files. **Not run on this cut:** the
other jobs CI plans, the other emulator suites.

**Runs with the switch ON,** on a scratch copy of `e8899d5488cc` with the one line true (1 January, never pushed):

- **It reaches every test server** with no line added: where a server does not define the constant, the code asks the switch's own file. Proved in a browser on five servers, with the switch off as the control.
- **Fourteen browser jobs, all green:** `student-representations`, `pass3-student-screens`, `pass3-student-screens-2`, `pass3-student-journeys-2`, `student-runtime`, `student-runtime-2`, `response-formats`,
  `student-replays`, `submit-and-finish`, `pass3-live-challenge-shell`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`, `pass3-secure-screens`, `real-rules-browser`.
- **By hand on the lesson page,** because no check of CI types these: a radical equation and a synthetic division. New forms right, wrong values wrong; with the switch off the new forms are wrong.
- **A Test keeps its form on the screen:** the same entries are right on My Math Path, a lesson and Live Challenge, and wrong on a Test. The Test does not say that braces or brackets are missing, as today.
- **Emulator suites:** `test:challenge-finish` 870, `test:callable-boundaries:emulator` 168, 0 fail. **Tools** 2,165, 0 fail.
- **Whole unit suite: 10 fail, each because it says how the switch ships. They move with it:**
  - the four files that test it off, and the four that test it on (their helper, `otherWrittenFormsSwitchOn.mjs`, refuses once the file ships on);
  - `switchLedger.test.mjs`: the switch's row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`;
  - **one line of `setAnswerPlusMinus.test.mjs`,** a test of `main`: a full list of ± values without its braces "is still not a set". With the switch on it is right, which is what AC1 asks the owner. The other
    cases of that test hold: a missing, extra or unreadable value stays wrong.

**Trees on `main` `39c9edb0c258`** after 01, 02, 03, 04: `bd64284136b9`, `f3d4dbb281a0`, `cd3632aa09c0`, `e8899d5488cc`.

## 01

**Switch:** `OTHER_WRITTEN_FORMS`, `functions/shared/otherWrittenFormsSwitch.mjs`, false.

**On:** `-8, -6`, `x = -8 or x = -6`, `x = -8, -6` and `-8 or -6` are {-8, -6}. `±5` is {-5, 5} and `2 ± √3` is its two numbers. `6, 1`
and `x = 6, y = 1` are (6, 1). A wrong, missing or extra value stays wrong. `x = -8 and x = -6` stays wrong: no number is both.
An interval box is never read this way, because (-2, 3) there is not a point.

**It does not look at the question's words.** Where a question says "as a set", "in braces" or "as an ordered pair", the right numbers without
the braces or brackets become right too. Of the questions it changes: 33 of 37 with a set and 18 of 41 with a point in lessons, 10 of 12
and 7 of 39 on My Math Path, and all 16 of the test questions. Whether they should is the owner's (AC1, AC3). Also not read: `+-5`, which is how a school keyboard
types ±5; and three ordered-pair boxes of `mm_A_12C_v2_error-term-number-as-value`, which do not declare their kind.

**How:** one function puts the entry in the key's own brackets, and the comparison the box already has marks that. The lesson
grader, the My Math Path grader (it marks the tests too), the teacher's preview and a set's part credit ask it. It can only make
an answer right.

**Files:** `functions/shared/answerEquivalence.mjs` (99 lines at the end), `answerUtils.mjs`, `numericSetCredit.mjs`,
`functions/lib/mathPath.js`, `src/platform/simulation/teacherPathRuntime.js`, `vite.config.js`, two tests with their cases, the ledger.

**Proof**

- **Off:** 267,964 answers marked on the base and on this tree: not one verdict or credit differs. 158,000 of them are made up. The
  built site is the base's in every file, name and byte, so the first load moves by 0 / 0 / 0 bytes (138,273 / 663,035 / 789,202).
- **On:** 6,981 verdicts change, every one from wrong to right, every one in a set or a point box. `compare.py` judges each again
  from the key and the entry with a reader of its own: all 6,981 are right. None goes from right to wrong.
- **Failing first:** without the calls in the four graders, 28 of the first 62 tests failed.
- **Broken on purpose:** 24 breaks, 24 seen by the tests.
- **Whole unit suite:** 25,628 tests, 25,625 pass, 2 skipped (they need an emulator), 1 fail: `switchLedger.test.mjs`, the row the withdrawn
  cut lacked. It ran on the withdrawn tree `e3b166a97b8a`; the test passes on this one. **Tools tests:** 2,165, 0 fail.
- **Browser jobs:** the five that type into a set or a point box are green with the switch off (tree `335cb22daca2`) and with it on
  (tree `2b5df6724d3b`, the same with the constant true). With it off, `pass3-student-screens` and `pass3-student-screens-2` were first
  red with timeouts, in a run in which this lane's own builds had used up the memory; run again alone, both are green.
- **Emulator suites, off and on:** `test:challenge-finish` 897 of 897, `test:callable-boundaries:emulator` 168 of 168, both times.
- **Audit two:** TAKE for 01, 02 and 03 (its page, `85471d8659`), once the owner says yes and the runs still owed are green.
- **Ledger** 0 in one step, `switchLedger.test.mjs` green on both trees. **Lint** 0.

`changes.jsonl` is the list of changes for My Math Path and the lessons (1,512). The tests' 5,469 are counted, not listed; the script
below prints them.

```
export TREE=<this tree, with node_modules> FORMS=docs/handoffs/lanes/answer-checker-survey-track16
node verdicts.mjs off.jsonl
node --import $TREE/tests/platform/helpers/otherWrittenFormsSwitchOn.mjs verdicts.mjs on.jsonl
python3 compare.py off.jsonl on.jsonl changes.jsonl
```

**Stored grades:** nothing marks a stored answer again when the switch is turned on. An answer that a teacher's tool or a repair marks
again later is marked by the rule then in force, so it could go up, never down.

**To turn it on:** the website and the functions together.

**Over the integrator's trial: `01-A-SET-OR-A-POINT-WRITTEN-ANOTHER-WAY.on-trial-3c48a26a.patch`.** On `3c48a26ae7e4` with
`launch-trial-other-side/` 02 to 61 applied in file-name order (85 files; 01 is on the line already), tree `c6e8e9b791d1`. The added
and removed lines are the first cut's; only one ledger record and the places in `vite.config.js` moved. On that tree: ledger 0 in one
step; own tests 63, 0 fail; off, 267,964 verdicts the same as without it; on, the same 6,981 changes, all from wrong to right.

## 02

**Goes on 01, behind 01's switch `OTHER_WRITTEN_FORMS`.** One tool: the Radical Equation workspace (`signSolutionAnalyzer`, mode
`radicalSolve`), 32 questions in the lessons. Which forms count is the owner's (AC12, and AC1 for braces).

**On:** `{-7, -2}` and `y = {-7, -2}` are the list `-7, -2`, in the candidates box and the solution box; the check rows then open for each
value. `x²` typed with the power key is `x^2`. `2,025` is 2025 in a box that takes one number or expression. In a list a comma still
separates two values, so `2,025` there is 2 and 25, as today. `(-7, -2)`, half a pair of braces and another letter stay unread.

**How:** each reading is tried only on an entry the box could not read at all, so no right answer can become wrong. "No real
solution" with a list still typed beside it is marked as today.

**Files:** `functions/shared/toolMath/signSolutionAnalyzer/signSolutionMath.mjs`, `functions/shared/serverGrading/tools/signSolutionAnalyzer.mjs`,
two tests with their cases, the switch's table row, the ledger.

**Proof, on both trees**

- **Off:** 131,612 answers (51 lesson equations, 400 made up) are marked as on 01: verdict, credit and completeness the same. The built
  site is 01's in every file and byte; first load moves by 0 / 0 / 0 bytes.
- **On:** 4,301 answers change, every one upward. `radical-compare.py` reads the key and the entry with a reader of its own: all 4,301
  are right. None goes down.
- **Failing first:** 3 of the first 5 tests failed before the change. **Broken on purpose:** 20 breaks, 20 seen.
- **Near tests:** 85, 0 fail (`switchLedger.test.mjs`, both patches' tests, `radicalSolveStageRows.test.mjs`). **Lint** 0.
- **Ledger** 0 in one step from `9c9f13f819e7` on all six trees: the base, 01, 02, and the newer trial bare, with 01 and with both.

```
export TREE=<this tree, with node_modules>
node radical-verdicts.mjs off.jsonl      # and once on 01's tree, to compare
node --import $TREE/tests/platform/helpers/otherWrittenFormsSwitchOn.mjs radical-verdicts.mjs on.jsonl
python3 radical-compare.py off.jsonl on.jsonl
```

**Over the trial:** `78bd469b42b6` with `launch-trial-other-side/` 02 to the end in file-name order (89 files), tree `69e988a3885d`. 01's
trial cut applies there unchanged (tree `4a3cf494ddae`), then this one. Joined by hand with `57m`, which changed the same lines so that a
rounded candidate stands for its exact value: both are kept.

**The first counts, 142,904 and 4,807, came from a poor random draw** (almost no made-up equation had the letter on both sides). They were
true, and are replaced by the ones above, from a sound draw, on both trees.

**Wider near tests** (419 files) on 02's tree: 5,576, 0 fail. **Whole unit suite,** on 03's tree, which holds this one: 25,640 tests, 25,638 pass, 0 fail, 2 skipped; tools 2,165, 0 fail. **Not run yet:** a browser. **Stored grades:** as for 01.

## 03

**Goes on 02, behind the same switch.** One tool: the Polynomial Workshop's synthetic division, 10 lesson questions for `x²` and one for
`2,460`. Which forms count is the owner's (AC12).

**On:** `x²+7x+6` in the quotient is `x^2+7x+6`, and `2,460` in one of the workshop's number boxes is 2460. A box that takes a list of
coefficients is untouched: `1,200` there is still 1 and 200. `x2`, `24,60` and `2,461` stay wrong.

**How:** the two readers of 02 move to `functions/shared/toolMath/shared/toolMath.mjs`, so both tools use one copy; the radical workspace marks
every answer as it did under 02, off and on.

**Files:** that file, `functions/shared/serverGrading/tools/polynomialWorkshop.mjs`, one line of `signSolutionMath.mjs`, two tests with their
cases, the switch's table row, the ledger.

**Proof, on both trees**

- **Off:** 338,042 answers (87 lesson questions, 500 made up) are marked as on 02. The built site is the same in every file and byte; first
  load moves by 0 / 0 / 0 bytes.
- **On:** 3,941 answers change, every one upward, and `synthetic-compare.py` judges all of them right with a reader of its own.
- **Failing first:** the test of the right forms failed before the change. **Broken on purpose:** 11 breaks, 11 seen.
- **Ledger** 0 in one step from `9c9f13f819e7`. **Lint** 0. **Near tests:** 98 on the trial, 0 fail.
- **On the trial** only the ledger's records differ from the first cut; no code or test line does.

**Whole unit suite,** on this tree `d66d2ee672af`: 25,640 tests, 25,638 pass, 0 fail, 2 skipped (they need an emulator); tools 2,165, 0 fail. **Not run yet:** a browser. **Stored grades:** as for 01.

## 04

**Goes on 03, behind the same switch.** The Representations board (worksheet boxes and Process Mode) and the Matrix Lab. Which forms count is
the owner's (AC12, AC14).

**On:** both tools read a mixed number, and the board reads a point written `x = 6, y = 1`, in either order.

**Proof, on both trees**

- **Off:** 119,369 answers (20 lesson boards, 35 matrix questions, 700 made up) are marked as on 03.
- **On:** 18,980 answers change. The rule: every form of a value is marked exactly as that value written plainly is marked today. 0 exceptions.
- **Right to wrong:** 25 entries that passed only because the board misread them (lesson 1, made up 24). Another 2,200 wrong entries lose some
  partial credit, as the same value written plainly does today (lesson 1). The lead ruled both acceptable; the owner is asked (AC14).
- **Failing first:** 5 of the 7 tests failed before the change. **Broken on purpose:** 30 breaks, 30 seen.
- **Ledger** 0 in one step from `9c9f13f819e7`. The answer-forms and ledger tests: 96, 0 fail.

**Not run yet:** the comparison of the built site, the wider near tests, the whole unit suite, a browser, and an audit.
Scripts: `board-matrix-verdicts.mjs`, `board-matrix-compare.py`.
