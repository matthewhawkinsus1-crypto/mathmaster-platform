# Place 4, the rest: My Math Path words, joining date steps 1 and 2a, sign-in off (server)

Base: main `d2dd8fd1da66`, tree `84ecd22acf8f`. In this order.

| Pull request | File | sha256 (first 16) | Tree after | The owner's yes to the change | Changed since it was audited |
|---|---|---|---|---|---|
| A, site only | `1-my-path-words.patch` | `4140f4b25e8648ee` | `c06824732914` | Q459 | one ledger record joined with the screens lane's; every code line the same |
| B, server only | `2-joining-date-steps-1-and-2a.patch` | `2cbfc54dbff14091` | `0b4cd2522493` | Q444, Q445 | nothing |
| B | `3-sign-in-off-server.patch` | `6a27bb1791a76cbe` | `e032b49a949d` | Q475 | nothing |
| B | `4-one-ledger-record.patch` | `0db690be1e13d5bd` | `21a2ca9f2010` | none needed: records only | new |

**A yes to merge is still to be asked.** Q459's record says "the first-load bytes and the merge come to him by number". Q444 says to build; sign-in off was built on the understanding that each merge and release is a later yes. No later yes to any of these merges is on the owner's page.

Ledger, whole set in one step from main: 0. A from main: 0. B from A: 0, with file 4; without it, 1, because 2 and 3 add neighbouring lines.

**Not in this set, on purpose:** step 2b, sign-in off's screen part (it needs 2b), and the two rules lines. The screens wait until B is released and the rules are live, and 2b still needs the owner's yes. Both screen files still apply after this set (`8be99f9ccfbf`, `e1363aec2c42`).

First load against main, all four, as written / as downloaded: sign-in 0 / 0, student Home 0 / 0, teacher Home -3 / -11. Lint 0. 2,170 related tests passed, 0 failed. No test removed.

The CI job polish-screens on the end tree `21a2ca9f2010`: 54 journeys, 0 failed. Audit eleven: TAKE for all four, trees confirmed, "as one pull request" (its hundred-and-third round). One or two pull requests both pass the ledger.
