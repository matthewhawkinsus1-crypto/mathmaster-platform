# The landing order after #992: each tree

Main `8397800f1`, then #990, #991 and #992, then LATE-ANSWERS-ON-RESULTS, the screens lane's three joins and polish
set A. Built here on 24 December 2026. No step needed a hand join. Each step's switch ledger is clean from the step before it.

| After | Tree |
| --- | --- |
| #990 and #991 | `970b418ca9c1e8f68db674cd800a79b8313aa440` |
| #992, TWO-GUARD-TESTS-BACK (`243a5f2aaab5`) | `e4e4a26f5046db1bc7fab5e472d38e0d1e42489e` |
| LATE-ANSWERS-ON-RESULTS (`11ef2f871f7b`) | `edc9d1cfa7a85f298d805bfd5ddd40d2136ffc05` |
| #955 | `fce978c9d2b4c237d8d7bb3fa478adce9a5f8ddd` |
| #960 | `ed5eb5c84ab8606c855ef593d560534c40954acb` |
| #962 | `b2cea8fbc7a763f5a417ffeab10d1d6dc00f6cc7` |
| Polish set A (`52e2d22c9925`), the new main after set A | `3641bbfb520fb8cff0e87d966d0197e6cc8bc3b7` |

LATE-ANSWERS-ON-RESULTS is the same file as before, byte for byte. Only its base is new: #992 changes one test file it does not touch.

The three joins are the screens lane's own, the ones whose trees are in its `after-990/README.md`: each join's exact
change was carried onto the new main. If a join is made again as a merge, its tree must be the one above.

These apply on the last tree unchanged:

| Patch | Tree after it |
| --- | --- |
| The four empty-answer patches, one on the other | `4ce9c5f9579d`, `38d8f06665b1`, `54e1057396d6`, `a092c3dd66fc` |
| AUDIT-SERVER-MARKED-ONLY (`531187fc7358`) alone | `8b5904a663ee` |
| OWN-LESSON-QUESTIONS (`da32f97e0e21`) alone | `5774cc936561` |

Full platform suite on the last tree: queued.
