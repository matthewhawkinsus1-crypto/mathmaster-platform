> **Superseded by `../restack-0d0883f2/`: 4 here no longer applies on the newest main. The other files are the same there.**

# The solver chain on main `474dd9eef5ed` (23 December 2026)

Main took #942 (the new student view's first screens) at 13:05 UTC. Twelve of the thirteen and the alternative records are the same files as in `../restack-c9734b4b/`. **One is cut again: 5C**, sha256 `55945eb1a877c2ee8b6f1b1948f36575028400ffb6bba4441e02a243cbd7882a`. Main reordered the imports in `vite.config.js` around the one line 5C adds there. Every line 5C adds or removes is the same as before; only the lines around that import, and two index hashes, differ. Audit three CONFIRMED it on this main at 13:26 UTC.

Order, landing forms, what each cut does and how to try it: `../restack-c9734b4b/README.md`, unchanged. Existing checks the cuts edit: `../restack-2e9ff54b/EDITED-CHECKS.md`, unchanged. Trees and hashes: `ROWS.txt`.

Last trees: thirteen `588190112fa2`; with the alternative records `e717b58c08d9`; the letter pair on the thirteen `0b0d87d90238`, on main alone `e483e04f93fc`. Switch ledger exit 0 at each step, and for the alternative form against main.

## Results on this main

| Check | The thirteen (`588190112fa2`) | The letter pair on main (`e483e04f93fc`) |
|---|---|---|
| Near tests, with main's new ones for the student view and held Tests | 367 pass, 0 fail | 144 pass, 0 fail |
| CI's tool-test job (`tests/tools`, plain checks, builds, lint) | 21 of 21 commands exit 0; `tests/tools` 2,031 of 2,031 | the same |
| First load by content, switch off | 0 files differ on all three pages, 0 raw bytes | the same |

The compressed sizes move by up to 47 bytes with no content change: only the hashes in file names differ.

**Not run here yet:** the 38 emulator suites, the browser jobs nearest our server changes, `pass3-secure-screens`, our own browser check in the new student view, and the full platform suite. The full browser lists run on `c9734b4b6bbe`.
