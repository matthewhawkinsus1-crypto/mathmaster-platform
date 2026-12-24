# Group 3: one commit per fix

Base: the last tree of group 2 in `../2-STUDENT-SCREENS`, `eff513fbc4b75d1ef04c49d32454df9a733c0f31`. Apply these in order, one commit each; or `../A11Y-GROUP-3-PLAN-SUPPORTS.patch` for all of them at once. Both give tree `f57dfe9b6a0d11f067ed4c53946e9187a1cd8088`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `80609b81dd525aca555a4019eda68d5971dccba75a3e5ef8ddea93ed471acc55`.

**Cut again on 24 December, twice:** on #928's merge (commit `6dd58cbca`), which audit eight read, and then on #954. Between those two, only ledger files are joined differently; no changed line in `src/`, `functions/` or `tests/` differs. The results below marked #928 are from the first.

**Against the first cut of all:** The changed lines in `src/` and `functions/` are the same as in the cut the audits read, on main `32a5b9bb4`, but for one join by hand in `04`: `WeeklyPathGoalPanel.jsx`. Main now has a sentence there for a teacher. It is kept whole; the decluttered screen hides the same student words as before.

| Check, with groups 1, 2 and 3 on | Result |
| --- | --- |
| On #954: ledger | exit 0 |
| On main after #954 (`45f9341d7`, same tree): accessibility cases, CI job commands, full platform suite, groups 2 and 3 together | 57 of 57; 21 of 21 exit 0; 23,004 pass, 0 fail, 2 skipped |
| On #928: ledger, lint, build | exit 0 |
| On #928: `accessibilityFixes.mjs` | all 57 pass: 54 in one run, and F13, F37-tools and F40 in a second one. In the first run those three were sent to a server that does not serve their pages |
| On #928: first load, CI's check | within its baseline. A student's Home has 1,218 compressed bytes left (494 over on main `44403d0d1`) |
| On #928: the commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | every command exits 0 |
| On #928: full platform suite | 22,899 pass, 0 fail, 2 skipped |
| A fresh audit of this cut | audit eight: TAKE, with the owner's yes; M alone too. M and N in one release |

First load as written, added by groups 1, 2 and 3 with group 1's fix, over main `df50a21a8`:

| | Sign-in | A student's Home | A teacher's Home |
| --- | --- | --- | --- |
| Added | 1,502 | 3,958 | 4,798 |
| The owner's ceilings (Q256, Q390) | 1,520 | 3,983 | 4,824 |

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Larger text grows every word, not only the buttons | `01-A11Y-M-LARGER-TEXT.patch` | `dab4f00cdb640b685de5aac379d88bddcf1b75a5628ad2cfd7cc5292ea9307dd` | 38883 | `b75e7e9a32423fce7041b3355be9cd98caf42872` |
| 2 | A new record of larger text says the whole question grew | `02-A11Y-N-LARGER-TEXT-RECORD.patch` | `b967de1e58edcd0433a4e8345821b3054bc53eeeef49d6076778d1460a3fa371` | 11106 | `6f6458e331801957c4f3248b1818a6e3c579d6be` |
| 3 | High contrast: edges that can be seen in the dark theme | `03-A11Y-O-HIGH-CONTRAST.patch` | `1fef51cf52acd077b6cf4150d52409a85edaacfabed944355db71d72653f5183` | 6702 | `cd1d5a4b0aeda41b1f067e703af6bd4566fa8091` |
| 4 | Decluttered interface hides its list, and a new record says so | `04-A11Y-Q-DECLUTTER.patch` | `205732398918dcc07561b0d8d36132f2bfa377da9512cdda0926831ae4b96fc1` | 59733 | `f02481778b55dcac7358f4cf524b1ba39d1d10c1` |
| 5 | Earlier records of three supports say what they gave | `05-A11Y-R-EARLIER-RECORDS.patch` | `af7b9132b736275504b2f273b2ed8f36c30f18b47fc34a32d2c81668a3300444` | 29804 | `0f132977a0d871ac7053a03ad299d48ed9add124` |
| 6 | A notice with large text leaves the page room | `06-A11Y-V-NOTICE-ROOM.patch` | `fecaf24513234f8531d807eb9e36011f555a9a94a55a6f41d10439a6bca4e225` | 5123 | `f57dfe9b6a0d11f067ed4c53946e9187a1cd8088` |
