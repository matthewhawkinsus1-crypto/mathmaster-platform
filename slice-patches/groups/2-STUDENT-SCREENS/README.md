# Group 2: one commit per fix

Base: #954's branch after #928, commit `ae3003d92`, tree `91a552ff0ea13ee37342bb017966aa2f999ae92c` (main is to have this tree when #954 merges). Apply these in order, one commit each; or `../A11Y-GROUP-2-STUDENT-SCREENS.patch` for all of them at once. Both give tree `eff513fbc4b75d1ef04c49d32454df9a733c0f31`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `56185882ee3f05cd6739d00585045a1eaaa037e656e0312fa235864c87b4614e`.

**Cut again on 24 December, twice:** on #928's merge (commit `6dd58cbca`), which audit eight read, and then on #954. Between those two, only ledger files are joined differently; no changed line in `src/`, `functions/` or `tests/` differs. The results below marked #928 are from the first.

**Against the first cut of all:** The changed lines in `src/` and `functions/` are the same as in the cut the audits read, on main `32a5b9bb4`. Only ledger files needed joining.

| Check | Result |
| --- | --- |
| Ledger | exit 0 |
| First load, CI's check | not run on this group alone; passes with group 3 on top |
| On #954: full platform suite, this group alone | running |
| On #928: full platform suite, this group alone | 22,895 pass, 0 fail, 2 skipped |
| A fresh audit of this cut | audit eight: TAKE, with the owner's yes |

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Choose a question: an arrow key looks through the list and stays on the question | `01-A11Y-B-QUESTION-CHOOSER.patch` | `14fd0b3b0fb21a917ec908520d14f4c44ab06e6b96cf06e83f64e2632f0133d0` | 15368 | `32f2187d995dae06c2fdd702c31af0af6b3949bb` |
| 2 | My Math Path: a result is clear of the button on a short screen | `02-A11Y-C-MY-MATH-PATH.patch` | `c542721f04b1888e8d120130eb4fb2d2a80f21cf28ea1c8c1d5fe4fda462df65` | 7816 | `5fb9da91cd63a5a68057df82f4afb197d0b9b5cf` |
| 3 | Live Challenge: the last seconds, the result and the end are read aloud | `03-A11Y-G-LIVE-CHALLENGE.patch` | `fdcfe5115064741df26270f33a3223a0b45af37248222a61aef25ab871483821` | 24619 | `f3e03f0b343ab08670525e2860ef8fb5f9e1ee26` |
| 4 | The keyboard keeps its place when something closes or ends | `04-A11Y-H-FOCUS-AFTER.patch` | `d9e3640629be8f95a350b5463baa967fa4f41091301f5003b9cdc245a2b60a29` | 12978 | `c866404ebc301330f470d90d74babea14c6bca84` |
| 5 | The math answer box has an outline that can be seen | `05-A11Y-I-ANSWER-BOX.patch` | `9973d5e73699dbbdfb21f3a61670b40cb487a1e7e9f094efa4a3b3175e37eea1` | 9390 | `230e0c622ce65cf3b1c2af57e7ee7a27939698d3` |
| 6 | At 200% zoom, More is a whole word | `06-A11Y-J-ZOOM-200.patch` | `70cec431728afc580b8cfcd1444d3f42345402e05e40e0730ffa7c2791f8d96d` | 4055 | `8a4364fdbc1b806a111b27c72b290f50e1190036` |
| 7 | The edge of every text box and list can be seen | `07-A11Y-L-BOX-EDGES.patch` | `e8ef6c04e8ce8753781dd79b1527999b1b3bc2e598863f758a9d3ce36cbe3dc4` | 7100 | `5ac0525c2530109aca3bb58ef032a9b86de8ab11` |
| 8 | After a worked example, the keyboard lands on the heading of the work | `08-A11Y-P-YOUR-TURN.patch` | `5502f19155a98c19057bc3a81c1850e8204cf13ae33d590c22ac2e94bbaa2705` | 11959 | `ee55d48ae6e183a405957aa515a95c0e46f95482` |
| 9 | My Math Path: high contrast is dark on light throughout | `09-A11Y-S-PATH-HIGH-CONTRAST.patch` | `8bbfdb18bf925af73e3fe807e94bb184acbe269cad40d536a4c89d68d68ec290` | 3481 | `514ba5aa5b8cf24f03657202fc001226ac1e754b` |
| 10 | An open assignment has a main heading for a screen reader where its header is not drawn | `10-A11Y-T-ASSIGNMENT-HEADING.patch` | `6c3fe4cd1abb96458e5fd7ed4a13bedbd0eede452079300d94d8e7fd3743081a` | 9949 | `a9dddea94b7c386a17ad8e665cdbd05bd1987634` |
| 11 | The Warm-Up banner leaves the page room with large text | `11-A11Y-U-WARMUP-BANNER.patch` | `2284a5971c616a0317ff9ec05e1d261a14e295bd494735e7a39c97897a53b132` | 6527 | `eff513fbc4b75d1ef04c49d32454df9a733c0f31` |
