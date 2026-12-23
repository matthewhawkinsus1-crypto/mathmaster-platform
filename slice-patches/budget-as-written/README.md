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

**Checks.** Two new tests: growth as written fails, a missing written baseline fails, and the compressed check still fails by itself. No existing test is changed. The first-load, operator-tool and CI tests (325) pass; lint and ledger exit 0. Audit four: TAKE; its full suite with this patch on main `06dfdc163` had 22,313 pass, 0 fail, 2 skipped.

## Group 3 does not fit under the compressed limit on main `44403d0d1`

Compressed bytes left before CI's check fails, each build with the same stamp:

| Tree | A student's Home | A teacher's Home |
| --- | --- | --- |
| main `44403d0d1` | 989 | 5,929 |
| with #926, #928 and its fix | 764 | 5,483 |
| and group 2 | 260 | 5,000 |
| and group 3 | **494 over** | 4,238 |

Of what group 3 adds to a student's Home, 334 bytes are `largerText.js` and 228 are in `App.js`. The baseline is not to be raised, so something has to leave a student's first load before group 3 goes in.
