# R7's switch ledger, measured on main

Records only: four files under `docs/plans/switch-ledger/functions/`. `functions/`, `src/`, `tests/` and `scripts/` are unchanged.

| Patch | Goes on | sha256 | Tree after | Tree merged with main `69f365799b5a` |
| --- | --- | --- | --- | --- |
| `R7-LEDGER-MEASURED-ON-MAIN.patch` | `e9cc70b5e780` | `7ac23f6e596dcad04c8eae01f665ba4a084be4703896d0b38544be4270299f21` | `11817218d8e4` | `c367b14effcb` |

`e9cc70b5e780` counted R5 and R7 in one step, from the line before R5. R5 is now on main, so its hunks are gone from the count and
R7's own have other keys. This puts back the records of `59ac2535a`, R7 measured on R5. The tree after is that commit's own.

On the merge, `npm run ledger:switches` ends 0: 4 files, 10 hunks, (a) 4, (c) 6, none without a box, none unexplained, none gone.
