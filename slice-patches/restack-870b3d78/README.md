# The solver as a support, on main `870b3d78159b`

Nine cuts, in the order of `ROWS.txt`. 0 to 5A are byte for byte the files the audit read in `restack-3c11bfce/`; 5B is cut again for its changes.

**Land them cut by cut.** Each cut's switch ledger exits 0 against its own parent. The nine squashed into one pull request exit 1, because 1B, 5A and 5B rewrite lines that 1, 2 and 4 recorded: the records would have to be written again.

5C, 5D and 5E are in `../wip/held-for-the-integrator-870b3d78/`.
