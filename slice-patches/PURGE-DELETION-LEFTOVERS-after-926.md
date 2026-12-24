# The deletion fix, on main after #964, #925 and #926

The same fix as `PURGE-DELETION-LEFTOVERS.patch` (`60a7cf7d0799`, tree `2f1f8237f919` on main `5083a3cd6aac`), cut for the main it will meet.

| | |
|---|---|
| Main it is for | `5083a3cd6aac` with #964 (`1c57276be9a9`), #925 (`4d98568f4bc8`) and #926 (`5b741a6d9f5f`) merged in that order: tree `74a92766b67d2017054c57452a3e8820ce5b85d5` |
| Patch | `PURGE-DELETION-LEFTOVERS-after-926.patch`, sha256 `348d31e63c22b1cc030cd74b78e2dc9434787b1ed119bded19cfb77c05d300a3` |
| Apply | `git apply --index slice-patches/PURGE-DELETION-LEFTOVERS-after-926.patch` (a plain diff) |
| Tree | `5a33825bfdab766d7dd659841053b90ca5452679` |

**The one stop.** Merging the first patch's tree stops git in `docs/plans/switch-ledger/src/SignInAccess.jsx.json` only: both sides add the file. Keep every row of both sides, sorted by `key`: four rows from #925 and #926, two from the fix, six in all. Nothing else is joined by hand.

**What differs from the first patch.** It changes the same files. In every file but that ledger file, the lines added and removed are the same. Afterwards every file it touches is the same as in tree `2f1f8237f919`, except that ledger file and `src/SignInAccess.jsx`, which also has what #925 and #926 change in it; git joins that one by itself.

If a head above changes, or anything else merges first, this must be cut again.
