# The two pull requests to land

The lead's order, 24 December 2026: as few pull requests as can be. **Land these two, not the seven files beside them.** They hold the same program lines, one commit for each file, with the switch ledger's records written for each set as a whole. Apply with `git am`.

| File | sha256 | Base tree | Tree after it | When |
|---|---|---|---|---|
| `A-FILES-1-TO-4.patch`, 4 commits | `2f4f294b8803a8a5e18dcfe56fb99fb7f179a3ba032af7799f9c1da5d3cf7e97` | main after #928, `445bad634391742b8f6531410eb36d2df9c73d2a` | `e7b2076c871a7f7047bbeea4231dffbc6a412d1e` | Once #928 is on main |
| `B-FILES-5-TO-7.patch`, 3 commits | `dfdcc6c54d2af388f29236292c08f8a5508f35fac4e8a518bca287b2c87ed899` | A's tree | `619e9be18d8ce17aafd910241add2b43b3773f34` | Once A is on main, and the owner has said yes to each of 5, 6 and 7 and to file 7's words |

**What differs from the seven files.** Three ledger records, and nothing else: `PacingControls.jsx.json`, `StudentLearningProfileView.jsx.json` and `TeacherQuestionReviewPanel.jsx.json`. In each, two files of the set change the same place, so there is now one record for the two.

| Check | Result |
|---|---|
| Ledger, A from its base, and B from A | Exit 0 |
| Ledger, each of B's three commits | Exit 0 |
| Files changed against file 7's tree, outside the ledger's records | None |
| 66 tests that read the ledger, on B's tree | Pass |
| Full platform run on file 7's tree, `e1edfef2ee49`, by audit nine | Clean: 23,087 run, 23,085 pass, 0 fail, 2 skipped |

A's four commits do not each pass the ledger; the set does. If the owner turns one of 5, 6 or 7 down, B is cut again without it.
