# First-load budget, held as written too

`FIRST-LOAD-BUDGET-AS-WRITTEN.patch`, sha256 `e1961229f299cbad0ebd4a5eb810be21f62f084f9180c116a1c57e75b037f1ba`, 14,921 bytes, on main `06dfdc163`; tree `9db25ac8658e9c7fa63cf4bc844fdb91d14651d1`. No product code. The owner's yes to ceilings as written is Q256.

**Why.** The check in CI read only compressed bytes. Each build puts its commit into the files, so the same code moves by tens of bytes compressed and by none as written.

**What changes.** The check reads both sizes and passes only when both do. The compressed check, its baseline and its allowance are not touched. `npm run budget:exact` prints the written size too.

| Path | Written baseline (main `06dfdc163`) |
| --- | --- |
| Sign-in | 431,517 |
| A student's Home | 2,176,830 |
| A teacher's Home | 2,524,143 |

**One number to agree:** a path may grow 24,576 bytes as written over its baseline. That is about the same room as today's 8,192 compressed. It is `writtenAllowanceBytes` in `scripts/first-load-baseline.json`.

**What it does not do.** It holds the total, for everyone's work. A ceiling on what one change adds, such as the three groups', is checked by building the tree before and after and comparing: that is not automatic.

**Checks.** Two new tests: growth as written fails, a missing written baseline fails, and the compressed check still fails by itself. No existing test is changed. The first-load, operator-tool and CI tests (325) pass; lint and ledger exit 0. Full suite queued.
