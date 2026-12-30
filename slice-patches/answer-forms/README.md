# Answer forms (track 16): one checker per patch, each behind a switch that is off

Base: `225bf1b91d64` (`claude/lane-after-release-set`, tree `69f365799b5a`). Apply with `git apply --index`. **Not applied anywhere.**
The list these answer: `docs/handoffs/lanes/answer-checker-survey-track16.md`. Which forms count is the owner's (AC1 to AC3).

| # | sha256 | Tree after | What |
| --- | --- | --- | --- |
| `01-A-SET-OR-A-POINT-WRITTEN-ANOTHER-WAY` | `ab4d7399d847a44b7ead7b433482cc723441d0e6da903cf81b98fe1b4c01e2d2` | `335cb22daca2b85a9c42a84dc7dbd5ab1841d54f` | W1 to W5 of the list |
| `01-….on-trial-3c48a26a` | `5e0f884b7efd36e2e535f5aa8a6c02d3b32e7d98846e75d1bb348c2f1d01e9a9` | `0d411d0630c5f35ef42ff21d39638e1229f7ebf6` | the same, over the integrator's trial |

**WITHDRAWN: `7b4b17288ed2` (tree `e3b166a97b8a`) and `fe52a8e51338` (tree `dada08604f83`).** They lacked the switch's row in
`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, so `switchLedger.test.mjs` failed. The two above are the same with that
one line added; no code or test line differs. The verdicts and the site build below were proved on the withdrawn trees.

## 01

**Switch:** `OTHER_WRITTEN_FORMS`, `functions/shared/otherWrittenFormsSwitch.mjs`, false.

**On:** `-8, -6`, `x = -8 or x = -6`, `x = -8, -6` and `-8 or -6` are {-8, -6}. `±5` is {-5, 5} and `2 ± √3` is its two numbers. `6, 1`
and `x = 6, y = 1` are (6, 1). A wrong, missing or extra value stays wrong. `x = -8 and x = -6` stays wrong: no number is both.
An interval box is never read this way, because (-2, 3) there is not a point.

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
- **Not run yet:** the browser jobs that type into a set or point box, and the challenge-finish and callable-boundaries emulator suites.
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
