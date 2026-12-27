# The re-base on main `7205e19b49f0` (District R1), 26 December

The fourth set rejoined: tree `88e52fb3442d`. **No file of this lane changed for the new main.** Every patch keeps its sha256; only trees are new. "One step" is the ledger counted from main.

| What | Base | Files | Tree | Ledger |
| --- | --- | --- | --- | --- |
| The fourteen | the set | `restack-after-fourth-set/`, all as they are | `86893f65182b`; one step with the ALTERNATIVE records `1ea5dcd8d3be` | one step 0 |
| The fourteen | the set + the eleven `ffce9dddcbb5` (`e88fe3ab8316`) | the same, 5C from `fourteen-after-the-eleven/` `8c2226350bcb` | `11e5317e4471`; one step `901acab3968b` | one step 0 |
| The fourteen | the set + ANSWER-KEPT `721e2925d01f` + UNCHANGED `618d6dcd5456` + the eleven's `116dc19acbfa` (`eb89e197f13e`) | the same, 5C from `after-answer-kept-and-unchanged/` here, `2b6f77197ba5`, records only | one step `29aca529db4e` | one step 0 |
| Start over `0affa8e6c125` | the set | as it is | `2f6714c73ad3` | one step 0 |
| Start over `c4666131b80c` | the set + the eleven | as it is | `d0bf099d684c` | one step 0 |
| Row 711 `2ec3197a21fa` | the set | as it is | `0df31eec9ebb` | one step 0 |
| Row 102 `327e2ad0bfc5` | the set | as it is | `8eaf6be7ad63` | one step 0 |
| Row 483 `dc7621e31afd` | the set + the heights file `6793c52d6efd` (`fa2fad492999`) | as it is | `2da0a32d50f6` | on its own base 0; one step 1 |
| Row 99 `082c66a01124` | the set + the eleven | as it is | `f1874d3f1996` | on its own base 0; one step 1 |

**Why 1 in one step for rows 483 and 99:** their lines stand right beside lines of the heights file and of the eleven. Counted from main with those not merged, two neighbours are one hunk, and its record has another key. Landed after them, as they must be, the ledger is 0. If someone joins them in ONE pull request, the records are joined then.

`fourteen-after-answer-kept/` is VOID: it was cut on ANSWER-KEPT `86492909d063`, which its lane has withdrawn.

**Near tests, once, on everything together** (the set, the eleven, the fourteen, Start over, 99, 711, 102, the heights file, 483; tree `b1ca09ca3991`): 7,483 of 7,483 in 701 files, 0 skipped, 26 December, 23:07 UTC. No browser job and no emulator suite yet.

**Audit two, 23:09 UTC:** 5C `2b6f77197ba5` CONFIRMED, records only; its trees are the same. It holds while UNCHANGED is `618d6dcd5456`, which has no verdict yet. One pull request of the fourteen needs the ALTERNATIVE records file.

**27 December, 00:15 UTC: UNCHANGED has its final form, `a228a77881dc`** (`618d6dcd5456` is replaced). The order is now: main, ANSWER-KEPT `721e2925d01f`, UNCHANGED `a228a77881dc`, the fourth set, the eleven `116dc19acbfa`: tree `c925e7689171`. **5C `2b6f77197ba5` fits it as it is; no new cut.** The fourteen: `0b256c95e035`; in one step with the ALTERNATIVE records `d7c47530670e`, ledger 0 from main. With Start over, 99, 711, 102, the heights file and 483 on it: `3220a49746d9`. The 293 test files that read the question screen or the solver, and the new ones: 3,454 of 3,454 on that tree.

**Audit two, 27 December, 00:15 UTC:** CONFIRMED on this base too, 5C `2b6f77197ba5`, one step `d7c47530670e`, 306 tests, 0 fail. UNCHANGED `a228a77881dc` itself has no verdict yet.
