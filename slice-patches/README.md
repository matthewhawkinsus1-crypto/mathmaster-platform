# Review-operations fix wave

Apply in this order with `git am`, on main at `53cb8403cfd7`. Each patch needs
the ones above it. "On" is the commit the slice was cut on; "Tree" is the tree
after applying it. Base commits other than main's are replay commits; match the
trees.

| Order | Slice | Patch | On | Tree | Commits | sha256 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | SIGN-IN-GUIDE | `slice-patches/SIGN-IN-GUIDE.patch` | `53cb8403cfd7` | `5cca8d025ae0` | 1 | `d9f75ec008fb1fdd6d2f07d6dc43f41d1a0fe3ff0bc0866a83bc56c5960c0373` |
| 2 | LOGGER-MESSAGE-KEY | `slice-patches/LOGGER-MESSAGE-KEY.patch` | `fd1477911ec5` | `e7a130626772` | 5 | `69ea8207daf467984af507f8f8c03b1a74a160e5c60da16cbb8d8fed5d40a404` |
| 3 | WEEKLY-PATH-FAILS-LOUD | `slice-patches/WEEKLY-PATH-FAILS-LOUD.patch` | `cbfac039179e` | `eafb12f71507` | 5 | `849452c28abae50e22a26a13d65cdbba718713cfb4d5cd32e0256535c13a245a` |
| 4 | CLASSROOM-TOKEN-REVOKED | `slice-patches/CLASSROOM-TOKEN-REVOKED.patch` | `94b6b310c219` | `2ef2dd88cbbe` | 6 | `13c1ba1c2a2904850b7e8e0b475523d3b0a6f2333b5a72bff8b2c07f31b18538` |
| 5 | RUNBOOKS | `slice-patches/RUNBOOKS.patch` | `bfb21539b590` | `60b11109f6d6` | 3 | `1dab67c1d763792670d6f022a24aa9865e375fb58e7654f5b3de9550c0895284` |
| 6 | DESIGNS | `slice-patches/DESIGNS.patch` | `58cfa9419c82` | `d4c9fc46b9f9` | 1 | `d71cab9c44f5a91895e6f73aef879c83a9251c0dec75c58fd594ca35712d4b06` |

| Slice | Finding | What changes | Teacher or student sees |
| --- | --- | --- | --- |
| SIGN-IN-GUIDE | 13 | `docs/authentication.md` points at the release tool; staff address replaced by a placeholder | nothing |
| LOGGER-MESSAGE-KEY | 4 | server logger fields renamed `message` to `error`; a test holds it | nothing |
| WEEKLY-PATH-FAILS-LOUD | 5 | the Monday job fails, with one `weeklyPathPublishFailed` line, when a class failed; no retry turned on | nothing |
| CLASSROOM-TOKEN-REVOKED | 3 | `invalid_grant` on a push marks the connection `reconnect_required` | nothing today; a home notice needs the owner's yes (wording in the lane's ledger notes) |
| RUNBOOKS | 2, 8 | `docs/runbooks/`: restore one student, roll back, incidents; steps marked RUN or NOT RUN | nothing |
| DESIGNS | 6, 7, 9, 10, 12 | one-page options, no code | nothing |

## Gates

Run on the stack's last tree unless said.

- Lint clean. The switch ledger and its test pass at each slice.
- Full platform suite: 22,093 tests, 0 failed, 2 skipped. `tests/tools` passes.
- All 42 `test:*` scripts in `package.json` that start an emulator pass,
  `test:district-jobs:emulator` among them.
- Planted faults went red for SIGN-IN-GUIDE, LOGGER-MESSAGE-KEY,
  WEEKLY-PATH-FAILS-LOUD (four, two of them audit six's) and
  CLASSROOM-TOKEN-REVOKED. RUNBOOKS and DESIGNS are documents; the restore
  script was run on the Firestore emulator.

This replaces the cut at `4d3bab2ed`, which failed `test:district-jobs:emulator`,
`test:challenge-finish` and `test:callable-boundaries:emulator`: its gates had
not run the emulator suites.

## What changed in the re-cut

- LOGGER-MESSAGE-KEY: district jobs test 8 reads `error`.
- WEEKLY-PATH-FAILS-LOUD: district jobs pins updated (one labelled a known gap);
  a test for a report that fails without throwing, and one for a grade written
  but not returned.
- CLASSROOM-TOKEN-REVOKED: the library is called only for Google's
  `invalid_grant`, so no test stand-in needs the new function.
- RUNBOOKS: the restore script saves outside the clone and writes in one batch;
  the page says what is not restored and to close the assignment first; the
  rollback page names its raw rules command as the exception.
- SIGN-IN-GUIDE and DESIGNS: applied to newer main, content unchanged.
