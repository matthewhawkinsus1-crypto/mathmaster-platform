# The firm base, and the trees that led to it

**The firm base for every waiting cut is commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce`, tree `62ee00308b54f8d055a51159b085b55af858cb23`.**
It is on this branch: `git fetch origin claude/lane-blank-submit`, then `git checkout --detach 0ebb7031917e`. Nothing on it is released.

| After | Commit | Tree |
| --- | --- | --- |
| Main with #993 | `094994274` | `7bbe1e702889` |
| LATE-ANSWERS-ON-RESULTS (`770f174d30e3`, #994) | `966ef2650` | `8b7d8fd1b8eb` |
| #955 | `3df3ea5d8` | `7081d9e67ad8` |
| #960 | `9c02699c7` | `6595fe097495` |
| #962 | `2ceef6eba` | `7843204b6d1a` |
| Polish set A | `0ebb70319` | `62ee00308b54` |

It differs from the older tree `e583a335b045` below only by #993, which is tests only. The full platform run below was on that older tree.

## Before #993

Main `8397800f1`, then #990, #991 and #992, then LATE-ANSWERS-ON-RESULTS, the screens lane's three joins and polish
set A. Built here on 24 December 2026. No step needed a hand join. Each step's switch ledger is clean from the step before it.

| After | Tree |
| --- | --- |
| #990 and #991 | `970b418ca9c1e8f68db674cd800a79b8313aa440` |
| #992, TWO-GUARD-TESTS-BACK (`243a5f2aaab5`) | `e4e4a26f5046db1bc7fab5e472d38e0d1e42489e` |
| LATE-ANSWERS-ON-RESULTS (`770f174d30e3`) | `465e2491bbad203cf8a74a12eeee4d02e0ec160e` |
| #955 | `ddabccab81523bd4d1d8e32375fcfa0fbfcf6c69` |
| #960 | `a390ca5530400b602768a29bc836ddb9c2ca5721` |
| #962 | `dd508debc3b3df99d87e5b123bac2110128bf92c` |
| Polish set A (`52e2d22c9925`), the new main after set A | `e583a335b045875cc7761329a02ed67aa8c96029` |

LATE-ANSWERS-ON-RESULTS was cut again for three added checks (tests, and one row in the district query plan). The table before it ended in
`3641bbfb520f`; no line of the program differs between the two.

The three joins are the screens lane's own, the ones whose trees are in its `after-990/README.md`: each join's exact
change was carried onto the new main. If a join is made again as a merge, its tree must be the one above.

These apply on the last tree unchanged:

| Patch | Tree after it |
| --- | --- |
| The four empty-answer patches, one on the other | `e2dfff6359ee`, `017c7a97fe9e`, `b21392050444`, `81ec26247687` |
| AUDIT-SERVER-MARKED-ONLY (`531187fc7358`) alone | `7d99cdb9d8ee` |
| OWN-LESSON-QUESTIONS (`da32f97e0e21`) alone | `d328c4015ac5` |

Full platform suite on the last tree `e583a335b045`: 23,269 pass, 0 fail, 2 skipped.

[LATE-ANSWERS-ON-LISTS](../LATE-ANSWERS-ON-LISTS.md) (`8e8959e6b774`) comes after LATE-ANSWERS-ON-RESULTS. On the last tree it gives `87c24cf162cc`,
and the empty-answer patches and OWN-LESSON-QUESTIONS still apply after it.
