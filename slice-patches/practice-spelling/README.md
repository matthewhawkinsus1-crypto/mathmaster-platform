# "Practice", not "practise"

Two patches on `d2f9ed119`, in this order. The owner asked for it on 29 December 2026. It is a visible change, and **he said yes to both on 30 December (Q700)**, to ship with the launch releases. **Audit eight: take, with one test made stricter. That is done here.** **Cut again after that (audit to read the difference):** the whole platform suite showed one more test that pins these words, by a sha256 over 600 made-up students (`assignmentAverageSecureAtMost`). Its value was made again. Every changed letter is an "s" to a "c", in three sentences; the product is the same.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `PRACTICE-SPELLING.patch` | `683a54264c68e805269a4763bc567324ae147ddd999099ae13938597bc1969ce` | `3bf75616ba67d6e6f17ad9ad32adba9a1d90f48e` |
| `PRACTICE-SPELLING-2-TEACHER.patch` | `5ea8449adb66508573481206a49e432375416126351732c402ab50feab9cbece` | `93994c2ba334d8ea74f56c8f8ced9df674fafc88` |

The first: 42 words in 24 files; no other change to the product. "Practised" became "practiced" too, though he named only the other two: it stands on the same screens.
The second: the four sentences only a teacher or an author reads, listed in `docs/plans/switch-ledger/notes/practice-spelling.md`. **Audit eight: take.** Only two keys that nobody sees keep the "s".

- **First load**, by `measure.mjs` (sign-in, student Home, teacher Home): 0, 5 fewer, 5 fewer gzip bytes.
- **Tests:** the student path, recovery, test and progress tests pass; the ones that pin the words changed with them. A new test reads every
  string of `src/` and `functions/` and fails on a new British one. Ledger exit 0, lint, the hosting build and the budget pass.
- **On the tip `8fc1afd0b`:** the code joins by itself. Two ledger record files clash (`weeklyPathGrade.mjs.json`, `progressPresentation.js.json`): keep both sides, in key order.
- **With the goal-setting patches and their switch:** joins with no clash.
- **Whole platform and tools suites on the pair:** running as this is written.
