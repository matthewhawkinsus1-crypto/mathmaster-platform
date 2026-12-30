# "Practice", not "practise"

Two patches on `d2f9ed119`, in this order. The owner asked for it on 29 December 2026. It is a visible change, and **he said yes to both on 30 December (Q700)**, to ship with the launch releases. **Audit eight: take, with one test made stricter. That is done here; only the test changed.**

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `PRACTICE-SPELLING.patch` | `4809cc16d95e02cc30d3043910f9e6c27da7f7321d0824cbca274ed589e71b4c` | `8ae2e035fb85d622194990fd3c91a758ba4a59e6` |
| `PRACTICE-SPELLING-2-TEACHER.patch` | `5ea8449adb66508573481206a49e432375416126351732c402ab50feab9cbece` | `8872a90e2f8b8b755b3443f759bd0cc4a9bdbd75` |

The first: 42 words in 24 files; no other change to the product. "Practised" became "practiced" too, though he named only the other two: it stands on the same screens.
The second: the four sentences only a teacher or an author reads, listed in `docs/plans/switch-ledger/notes/practice-spelling.md`. **Not audited yet.** Only two keys that nobody sees keep the "s".

- **First load**, by `measure.mjs` (sign-in, student Home, teacher Home): 0, 5 fewer, 5 fewer gzip bytes.
- **Tests:** the student path, recovery, test and progress tests pass; the ones that pin the words changed with them. A new test reads every
  string of `src/` and `functions/` and fails on a new British one. Ledger exit 0, lint, the hosting build and the budget pass.
- **On the tip `8fc1afd0b`:** the code joins by itself. Two ledger record files clash (`weeklyPathGrade.mjs.json`, `progressPresentation.js.json`): keep both sides, in key order.
- **With the goal-setting patches and their switch:** joins with no clash.
- **Whole platform and tools suites on the pair:** running as this is written.
