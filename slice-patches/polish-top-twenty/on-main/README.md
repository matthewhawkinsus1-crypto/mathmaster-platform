# On main `e621c17f0d0d`, 28 December

The contacts set and rows 34 to 36 are in `../on-fourth-set/`. Here are the two rows that wait for the owner. In each the app's code lines are those the audit read before; the ledger's records are new.

| Patch | sha256 | Stands on | Tree | Owner |
| --- | --- | --- | --- | --- |
| `graded-means-finished.patch`, row 374 | `ed79b8c9c8091b8d0717553a48b05f9e9b56dcab421e90ef87c0a1b190993d75` | main | `ac1772f369ba82d6b2df0b67d6f912ed44a6c244` | OWNER-GATED |
| `reset-pin-looks-off.patch`, row 471 | `e592740dbfb275f4c1c4c99ea9656145202f50c08ba60c9351eea81e52271440` | main | `263db60293a4ac7bb1e965eb9037a39a16295494` | OWNER-GATED |

Each: ledger exit 0 on what it stands on; `switchLedger.test.mjs` and its own tests green.

- **Already on main:** rows 339, 320, 321, 143, 152, 160, 153, 162.
- **Not recut:** row 159 (`classes-before-repairs`): main changed the lines beside its own in two files. Rows 203 and 423 and `google-sign-in-blocked` (473) still apply as they were.
