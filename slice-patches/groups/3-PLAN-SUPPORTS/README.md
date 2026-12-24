# Group 3: one commit per fix

Base: the last tree of group 2 in `../2-STUDENT-SCREENS`, `f11c885eca226f197cc2f59509d5cee5a062b3b9`. Apply these in order, one commit each; or `../A11Y-GROUP-3-PLAN-SUPPORTS.patch` for all of them at once. Both give tree `4c770121009fb0bd52cd02877c4459b481df3392`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `112062bee0e0df788fd4aababf1d99e73fd54077185544fc8c2b541f09c032e9`.

**Cut again on 24 December, a third time, on main after set A.** Every changed line outside the ledger is the same as in the cut on #954's tree, which audit eight read (`80609b81dd52`), but for `04` (Q):

- `WeeklyPathGoalPanel.jsx`, joined by hand. Set A lets a weekly session say "Practice for this skill is being prepared. Your teacher can see when it is ready." in the place of its reason, and offers no Start. "Decluttered interface" hides the reason; **it does not hide that sentence**, which is why there is no Start.
- Its case F41: the made-up school publishes no practice, so on this main no weekly card had a Start to find. The case now publishes practice for every skill but the week's first, and checks that the sentence stays. It is red when the sentence is hidden.

The two cuts before it, on #928's merge and on #954's tree, differ from each other in ledger files only. Results below marked with those are from them.

**Against the first cut of all:** The changed lines in `src/` and `functions/` are the same as in the cut the audits read, on main `32a5b9bb4`, but for one join by hand in `04`: `WeeklyPathGoalPanel.jsx`. Main now has a sentence there for a teacher. It is kept whole; the decluttered screen hides the same student words as before.

| Check, with groups 1, 2 and 3 on | Result |
| --- | --- |
| On main after set A: ledger, at each commit | exit 0 |
| On main after set A: accessibility cases, CI job commands, full platform suite, groups 2 and 3 | 57 of 57; 21 of 21 exit 0; suite running |
| On main after set A: first load as written, both groups | sign-in +1,066; a student's Home +3,514; a teacher's Home +3,514. Six more bytes on each Home than before, for the sentence kept in Q. With #928's own, measured on its merge: 1,502 / 3,964 / 4,804, inside the ceilings of 1,520 / 3,983 / 4,824 |
| On #954: ledger | exit 0 |
| On main after #954 (`45f9341d7`, same tree): accessibility cases, CI job commands, full platform suite, groups 2 and 3 together | 57 of 57; 21 of 21 exit 0; 23,004 pass, 0 fail, 2 skipped |
| On #928: ledger, lint, build | exit 0 |
| On #928: `accessibilityFixes.mjs` | all 57 pass: 54 in one run, and F13, F37-tools and F40 in a second one. In the first run those three were sent to a server that does not serve their pages |
| On #928: first load, CI's check | within its baseline. A student's Home has 1,218 compressed bytes left (494 over on main `44403d0d1`) |
| On #928: the commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | every command exits 0 |
| On #928: full platform suite | 22,899 pass, 0 fail, 2 skipped |
| Audit of this cut | audit eight: TAKE, once the full suite is clean. It agrees with the join in Q and ran 57 of 57 cases. When Q is next cut, add the reason line to F41's "hidden" list (raised, not owed); read Q again when #934 moves |
| Audit of the cut on #954's tree | audit eight: TAKE, with the owner's yes (given, Q476); M alone too. M and N in one release |

First load as written, added by groups 1, 2 and 3 with group 1's fix, over main `df50a21a8`:

| | Sign-in | A student's Home | A teacher's Home |
| --- | --- | --- | --- |
| Added | 1,502 | 3,958 | 4,798 |
| The owner's ceilings (Q256, Q390) | 1,520 | 3,983 | 4,824 |

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Larger text grows every word, not only the buttons | `01-A11Y-M-LARGER-TEXT.patch` | `8ed8bca361249f84601ed8b3eae10e763e97f5302b2154db8f68187d5a89ce29` | 40291 | `4766a2a4ca3139b0dc46cf7f7eb86a09da46e902` |
| 2 | A new record of larger text says the whole question grew | `02-A11Y-N-LARGER-TEXT-RECORD.patch` | `b967de1e58edcd0433a4e8345821b3054bc53eeeef49d6076778d1460a3fa371` | 11106 | `6877e02f5589c5a8ba54446cb563704ed7223101` |
| 3 | High contrast: edges that can be seen in the dark theme | `03-A11Y-O-HIGH-CONTRAST.patch` | `f905e9f3799131fffc8dc5ecbaa16a0b491a311a93e1f62e4e7b93af1f65cd11` | 7027 | `a4d1be55811edd9323ecc6ac987b7e657d53e088` |
| 4 | Decluttered interface hides its list, and a new record says so | `04-A11Y-Q-DECLUTTER.patch` | `ea77c86c2f1391fd96f2fb6a495f848821c30d8f4cc0c691ff7670f2045d06c3` | 62930 | `2aa05d28d7f19f46c0fc5ebf44c6731c4d4ea924` |
| 5 | Earlier records of three supports say what they gave | `05-A11Y-R-EARLIER-RECORDS.patch` | `af7b9132b736275504b2f273b2ed8f36c30f18b47fc34a32d2c81668a3300444` | 29804 | `e66a0622b7c2f3d985148f3ccd9f7b7ab7e0ee4d` |
| 6 | A notice with large text leaves the page room | `06-A11Y-V-NOTICE-ROOM.patch` | `fecaf24513234f8531d807eb9e36011f555a9a94a55a6f41d10439a6bca4e225` | 5123 | `4c770121009fb0bd52cd02877c4459b481df3392` |
