# Two patches for after #1013 (Q531, Q532)

On main `c87620a6588f`, where #1013 has merged with the same tree as its head `6a770f227557` ("The approved set of 25 December"), which holds the earlier main `6542e086487e`, #1003, #1005 and the four files of `after-997/` with the corrected test. In this order:

| File | sha256 | Tree after it |
| --- | --- | --- |
| `NOT-SENT-YET.patch` | `c05df88b6084a75b477368e0ab16c7f7cb0e98a7f4cb0b1621924e65f8508b53` | `544f092deccde073ea16c5c769585da115a33320` |
| `PRACTICE-NOT-CHECKED.patch` | `8e473babdff87a0c60a8cf8c8cf8795a5780038e9328aac257aa72c0b800e998` | `cb1e949614a71f757ae859605b493cdebfa0fc43` |

They replace the files of the same names in `after-997/`. The words were approved (Q531, Q532). Each merge is a separate yes, and so is the label "Not checked".

- What changed since audit nine's TAKE: the first applied by itself. In the second, one line of `WeeklyPathGoalPanel.jsx` was joined by hand: #1005's `data-clutter` and this file's sentence, both kept. Ledger records were made again for the new base. No other line changed.
- First load, gzip, over #1013: `NOT-SENT-YET` 0 at sign-in, +8 student Home, +159 teacher Home. `PRACTICE-NOT-CHECKED` +1, +41, +45. The first-load budget passes.
- Ledger over #1013's head: 0, for each and both. Lint 0, theme colors pass. Both browser journeys are clean on the end tree.
- On the cut before, all six together on main with #1003, tree `9311a0bee370`: 25,693 unit tests, 0 fail, 2 skipped; `polish-screens` 54 of 54.
- Audit nine on these two files: TAKE, nothing owed.
- On the end tree `cb1e949614a7`: 25,937 unit tests, `polish-screens` 58 steps. The full run ended with 6 unit tests and 2 screens red, all from this machine: the server package #1013 adds was not installed, and two new journeys read an address my script did not set. With both put right, those 6 tests and 2 journeys pass; the rest was clean in the full run. Not run here: the emulator suites.
