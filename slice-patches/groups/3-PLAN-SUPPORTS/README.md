# Group 3: one commit per fix

Base: the last tree of group 2 in `../2-STUDENT-SCREENS`, `6e1f6130b9e473c14557a4a91677fa7bc530ce19`. Apply these in order, one commit each; or `../A11Y-GROUP-3-PLAN-SUPPORTS.patch` for all of them at once. Both give tree `c66e076e03dfaabe75b80c6d67676c31d24f7ad1`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `09f4b59864949cf626b631274dc59da1fec1f02a0fd02d62429ba84fe40de751`.

**Cut again on 24 December.** The changed lines in `src/` and `functions/` are the same as in the cut the audits read, on main `32a5b9bb4`, but for one join by hand in `04`: `WeeklyPathGoalPanel.jsx`. Main now has a sentence there for a teacher. It is kept whole; the decluttered screen hides the same student words as before.

| Check, with groups 1, 2 and 3 on | Result |
| --- | --- |
| Ledger, lint, build | exit 0 |
| `accessibilityFixes.mjs` | all 57 pass: 54 in one run, and F13, F37-tools and F40 in a second one. In the first run those three were sent to a server that does not serve their pages |
| First load, CI's check | within its baseline. A student's Home has 1,218 compressed bytes left (494 over on main `44403d0d1`) |
| The commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | every command exits 0 |
| Full platform suite | 22,899 pass, 0 fail, 2 skipped |
| A fresh audit of this cut | audit eight: TAKE, with the owner's yes; M alone too. M and N in one release |

First load as written, added by groups 1, 2 and 3 with group 1's fix, over main `df50a21a8`:

| | Sign-in | A student's Home | A teacher's Home |
| --- | --- | --- | --- |
| Added | 1,502 | 3,958 | 4,798 |
| The owner's ceilings (Q256, Q390) | 1,520 | 3,983 | 4,824 |

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Larger text grows every word, not only the buttons | `01-A11Y-M-LARGER-TEXT.patch` | `9e4887f6378c9d06491c34c5f719c7409ecddf8e2a7c12fb3fa18e59a21d17a0` | 37403 | `f711f7b75b9a5ca90e58da806189fb95b997f304` |
| 2 | A new record of larger text says the whole question grew | `02-A11Y-N-LARGER-TEXT-RECORD.patch` | `b967de1e58edcd0433a4e8345821b3054bc53eeeef49d6076778d1460a3fa371` | 11106 | `6d3293199afb89839bcedbef4c84b8480d4eac87` |
| 3 | High contrast: edges that can be seen in the dark theme | `03-A11Y-O-HIGH-CONTRAST.patch` | `9e88f58b7f16189fb5bd970fe8e34ad065b628d242371090ef214e24aecc3e6c` | 6477 | `085be2001db23e36578ecf8a7447b988ae58a460` |
| 4 | Decluttered interface hides its list, and a new record says so | `04-A11Y-Q-DECLUTTER.patch` | `b66e462fe2501dbb33f7a484ccf67786b0fd1bdcb52c4df88e70e8c154d3be7c` | 59181 | `4b1560611b0f423d7592db8df044fe92f32214f4` |
| 5 | Earlier records of three supports say what they gave | `05-A11Y-R-EARLIER-RECORDS.patch` | `af7b9132b736275504b2f273b2ed8f36c30f18b47fc34a32d2c81668a3300444` | 29804 | `afc18b99d0a34379080bae85ec6981f55391bccf` |
| 6 | A notice with large text leaves the page room | `06-A11Y-V-NOTICE-ROOM.patch` | `fecaf24513234f8531d807eb9e36011f555a9a94a55a6f41d10439a6bca4e225` | 5123 | `c66e076e03dfaabe75b80c6d67676c31d24f7ad1` |
