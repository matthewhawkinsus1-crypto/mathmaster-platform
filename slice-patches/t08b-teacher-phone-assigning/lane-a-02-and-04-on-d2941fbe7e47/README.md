# Lane A's 02 and 04, so that they apply by plain `git am` on the integrator's end `d2941fbe7e47`

Cut by lane B on the lanes lead's word, lane A being idle. **For that end only;** elsewhere take lane A's own files. The added and removed lines are lane A's, every one; only the lines around one ledger record (`GradebookGrid.jsx.json`) differ, because that end has a record there already. Nothing was joined by hand.

| Order | File | From lane A's | sha256 here | Tree after |
| --- | --- | --- | --- | --- |
| 1 | lane A's 01, as it is | `02726bd12ccc` | the same | `c81cd33c1aea` |
| 2 | `02-CLASS-GRID` here | `f915a0f54431` | `393d0c83111c` | `d5d26ad5e721` |
| 3 | lane A's 03, as it is | `8d007dfcff5e` | the same | `4ce2cb1afe1c` |
| 4 | `04-CLASS-GRID-AFTER-AUDIT` here | `6e8ad6933665` | `284634c01e32` | `a8aef32b1fa0` |
| 5 | lane A's 05, as it is | `8da7ffdc22a7` | the same | `f0a8766036c9` |

Then lane B's, all as they are: 06 `dd5ccaaf5ee3`, 07 `5ffd39cd3998`, 08 `1446eacdcf57`, 09 `24b0b430c995`, 10 `0d8b351191f6`, 11 `b9c0571f91d6`, 12 `be17cbe24cc3`, 12b `2ce481917c30`, 12c `77363118f503`, 13 `9175674fb4de`. Ledger 0 in one step from that end, the phone unit tests and `switchLedger` 22 of 22. No whole suite and no browser check was run there.
