# Review-operations fix wave

Apply in this order with `git am`, on main at `dc3ce3280282`. Each patch needs
the ones above it. "On" is the commit the slice was cut on; "Tree" is the tree
after applying it. Base commits other than main's are replay commits; match the
trees.

| Order | Slice | Patch | On | Tree | Commits | sha256 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | SIGN-IN-GUIDE | `slice-patches/SIGN-IN-GUIDE.patch` | `dc3ce3280282` | `17aa1e21ae93` | 1 | `0d4b61818f6e388c758102cf12ef72d73208fb7834bbb47cc62453ccd2305db7` |
| 2 | LOGGER-MESSAGE-KEY | `slice-patches/LOGGER-MESSAGE-KEY.patch` | `0491ef15bbef` | `e62c26ef9d96` | 3 | `b3a2fc33ef4c39e6902abc43155784a407508c655cf7f8b2422506ee0362b0d3` |
| 3 | WEEKLY-PATH-FAILS-LOUD | `slice-patches/WEEKLY-PATH-FAILS-LOUD.patch` | `f2dffd1bc8d4` | `6dd97ad61e5c` | 2 | `e98b04f40dacb0b8cbb6e3ef2abbb01a5ba0f59a06698c5a842569ae63746d01` |
| 4 | CLASSROOM-TOKEN-REVOKED | `slice-patches/CLASSROOM-TOKEN-REVOKED.patch` | `3d440c6729ce` | `6aa9087df254` | 2 | `de8610e9a28e50dc4c762816df89c9bbdcbd630599431947be70f243889eec3e` |
| 5 | RUNBOOKS | `slice-patches/RUNBOOKS.patch` | `5838da7dc5fe` | `60219e76dd4f` | 1 | `457e0cb22b3de33e2e53e612bb9c2a446a57152cd82d35e2de62cd88bd8a3b88` |
| 6 | DESIGNS | `slice-patches/DESIGNS.patch` | `1014ace866bc` | `3ef5887497c3` | 1 | `9d8b134ef916cf3dfb09e897cc217cd6689c4406a6335612ce88e1cb6c836216` |

| Slice | Finding | What changes | Teacher or student sees |
| --- | --- | --- | --- |
| SIGN-IN-GUIDE | 13 | `docs/authentication.md` points at the release tool; staff address replaced by a placeholder | nothing |
| LOGGER-MESSAGE-KEY | 4 | server logger fields renamed `message` to `error`; a test holds it | nothing |
| WEEKLY-PATH-FAILS-LOUD | 5 | the Monday job fails, with one `weeklyPathPublishFailed` line, when a class failed; no retry turned on | nothing |
| CLASSROOM-TOKEN-REVOKED | 3 | `invalid_grant` on a push marks the connection `reconnect_required` | nothing today; a home notice needs the owner's yes (wording in the lane's ledger notes) |
| RUNBOOKS | 2, 8 | `docs/runbooks/`: restore one student, roll back, incidents; steps marked RUN or NOT RUN | nothing |
| DESIGNS | 6, 7, 9, 10, 12 | one-page options, no code | nothing |

## Gates

- Lint clean; switch ledger passes for each slice against its parent.
- Full platform suite once, on the stack (tree of DESIGNS): 22,052 tests, one
  failure, `testsAffected` "over past pull requests", caused by the shallow
  clone; after `git fetch --unshallow` that file passes 5 of 5. The other two
  tests not counted as passes are not failures. `tests/tools` passes.
- Planted faults went red for SIGN-IN-GUIDE, LOGGER-MESSAGE-KEY,
  WEEKLY-PATH-FAILS-LOUD and CLASSROOM-TOKEN-REVOKED. RUNBOOKS and DESIGNS are
  documents.
