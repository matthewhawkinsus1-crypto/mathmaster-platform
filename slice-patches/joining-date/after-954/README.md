# The joining-date patches on main after #954

**Use these once #954 is on main.** One ledger record clashed (`functions/shared/classModel.mjs.json`: rows side by side, all kept). No code differs from the files one folder up.

| Order | File | sha256 (first 16) | Goes on | Tree after |
|---|---|---|---|---|
| #988 not yet on main | `step-1.patch` | `67594157fa9749d5` | `91a552ff0ea1` | `c7e22a6e199ecc9674e7c6d38a1ea71ea9108e3d` |
| | then `step-2a.patch` | `c37f3d42e281743c` | the tree above | `a41c7066f9b5a7a79f3b9a14959e3385f5898c2b` |
| #988 already on main | `after-988-steps-1-and-2a.patch` | `9e8b34ec12fd19f6` | `1429c922c794` | `dd7d279140b6fc1cf7bd36283365c209255b0532` |

With Home patches 1 to 4 there first: `837d84b6c268` (no #988), `99abf7e1293c` (with #988). After all eight, no #988: `72d3a36ebc53`.

`../rules-only-the-server-writes-past-classes.patch` applies as it is: `4e508dea24bd` on `91a552ff0ea1`, `4a4721ea5a02` on `1429c922c794`.

Checked: ledger 0 for each file, lint 0. Related tests: 432 passed on steps 1 and 2a, 395 on the #988 cut, 0 failed. **Full suite on steps 1 and 2a (tree `a41c7066f9b5`): 25,065 passed, 0 failed, 2 skipped.**

**#988 has gained one line since** (head `9e2fbd236`, a browser test's stand-in), so main after it will be `e27e20318380`. The #988 file applies there unchanged and gives `dfd38c80f9e367fab75ee3b417c5d594d4820c2c`: ledger 0; on the emulator, account merge 16 and student deletion 76 passed, 0 failed. **Its full suite: 25,098 passed, 0 failed, 2 skipped; lint 0. Audit eleven's condition for that cut is met: take.**
