# Track 10: patches on the launch line. NOT DELIVERED YET, not audited

Base: `225bf1b91d64` with the trial list 02 to 60 in name order, without 26 and 27: tree `0dfd339e0660`. Each applies alone there and all four together (`ea2fa3c6525c`), ledger 0 against that tree. Not checked yet on `225bf1b91d64` alone. No browser job and no whole suite has run on them.

| File | Tree, alone | How the fault is known | Gate |
|---|---|---|---|
| 1 | `df3c4e55d60f` | read only: Safari's documented habit | none |
| 2 | `95bf97c9fdcc` | read only: Safari's documented habit; Grab the Graph is new in it | none |
| 3 | `d07aa4545d69` | seen in Chromium at 390 wide | OWNER-GATED, not asked |
| 4 | `390273be927e` | seen in Chromium at 390 wide | OWNER-GATED, not asked |

Nobody has seen 1 or 2 in a real Safari. Before-and-after pictures follow.
